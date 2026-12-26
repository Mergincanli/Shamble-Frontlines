//! The world: the whole state of one match, and the step that advances it (ADR 0004 parts 1, 3, 4, 8, 9 and 19). It
//! holds the tick counter, the one player's record, the soldier table, the match seed, the spread stream's place, the
//! tick's shots and the felled soldiers' counts down to their return. The step reads no clock and takes no time: one
//! call is one tick.

use crate::aim::{self, AimCm};
use crate::body::QueryCounts;
use crate::collision::{MAX_SHAPES, StaticWorld};
use crate::come_back::{ComeBack, come_back};
use crate::ids::SoldierId;
use crate::movement::{Intent, push_pass, step_soldier};
use crate::rng::{ChaCha8, SPREAD_STREAM};
use crate::rules::Rules;
use crate::shot::{self, Bodies, Met, Shot, Stood};
use crate::soldiers::{
    AIMING, ALIVE, GROUNDED, MAX_SOLDIERS, SPRINTING, Soldier, Soldiers, SpawnPoint, TARGET_TEAM,
};
use crate::state_hash::Fnv1a64;
use crate::time::UNITS_PER_TICK;
use crate::vec::V3;
use crate::walkers;
use crate::weapon::{self, Fire, Weapon};

/// Ticks per second: the one build-time constant, the same on the server and the client (ADR 0004 part 4; TICK-30).
pub const TICK_HZ: u32 = 30;

/// The length of a match seed in bytes.
pub const SEED_BYTES: usize = 32;

/// The buttons a player's command has room for.
pub const BUTTONS: usize = 16;

/// The buttons the step reads, by their place in the page's keyboard order (packages/client/src/input/keyboard.ts:
/// W 0, A 1, S 2, D 3, Space 4, Shift 5): the jump and the sprint (rust-reviewer's block 19, Q4). Aiming down the
/// sights is the next one, 6, a button of the page that is no key of its keyboard (his ROWS-6-7), the fire button the
/// one after it, 7, and the reload button 8 and the swap button 9, keys again.
pub const BUTTON_JUMP: usize = 4;
pub const BUTTON_SPRINT: usize = 5;
pub const BUTTON_AIM: usize = 6;
pub const BUTTON_FIRE: usize = 7;
pub const BUTTON_RELOAD: usize = 8;
pub const BUTTON_SWAP: usize = 9;
const _: () = assert!(
    BUTTON_JUMP < BUTTONS
        && BUTTON_SPRINT < BUTTONS
        && BUTTON_AIM < BUTTONS
        && BUTTON_FIRE < BUTTONS
        && BUTTON_RELOAD < BUTTONS
        && BUTTON_SWAP < BUTTONS
);

/// The one player's slot and team, in one home: read by `World::new`, which puts his soldier there, and by the room's
/// join answer (netcode-architect's block 9.2, condition 1).
pub const PLAYER_SLOT: u16 = 0;
pub const PLAYER_TEAM: u8 = 0;

/// The longest move a command may hold: the wire's pair of `i8`, of length at most 127, which is a whole step of the
/// wish (a room refuses a longer one: netcode-architect's block 9.3).
pub const MOVE_REACH: i32 = 127;

/// Whether a move pair is within `MOVE_REACH`: x squared plus y squared at most 127 squared, in whole numbers (the
/// squares of -128 fit an `i32`).
#[must_use]
pub const fn move_in_reach(x: i8, y: i8) -> bool {
    let (x, y) = (x as i32, y as i32);
    x * x + y * y <= MOVE_REACH * MOVE_REACH
}

/// The squared length, in the wire's whole numbers, from which a move counts as full length: the keyboard's diagonal
/// (89, 89), the longest whole-number diagonal inside `MOVE_REACH` ((90, 90) squares to 16,200, past 127 squared,
/// 16,129).
pub const FULL_MOVE_SQ: i32 = 2 * 89 * 89;

// The keyboard's diagonal is the band's lower edge: (89, 88) is below the line, and (90, 90) is past the reach.
const _: () = assert!(89 * 89 + 88 * 88 < FULL_MOVE_SQ && 2 * 90 * 90 > MOVE_REACH * MOVE_REACH);

/// A held move as his wish across the map, in the map's own axes: `move_x` along +x and `move_y` along +z, each over
/// `MOVE_REACH` (MOVE-AXES (a), the advisor agent's to rule; the page turns its keys by its camera, as his sandbox's
/// page does, be608cad's main.ts:250-269, so nothing here knows where a camera sits). No `i8` is negated.
///
/// DIAG-SPEED (b) (his answer of 2026-11-29: a keyboard diagonal walks at exactly full speed, as in his sandbox): a
/// move at least as long as the keyboard's diagonal counts as full length. The test is in whole numbers
/// (`FULL_MOVE_SQ`); inside that band the wish is divided by its own f32 length, the same exactly rounded steps on
/// every target, so its length is 1 to within rounding. A wish whose f32 length squared is already 1 or more is left
/// as it is: (127, 0) is exactly 1, and a move fed past the reach goes to the step's own cap as before.
fn wish_of([x, y]: [i8; 2]) -> (f32, f32) {
    const REACH: f32 = MOVE_REACH as f32;
    let wish = (f32::from(x) / REACH, f32::from(y) / REACH);
    let (whole_x, whole_y) = (i32::from(x), i32::from(y));
    let length_sq = wish.0 * wish.0 + wish.1 * wish.1;
    if whole_x * whole_x + whole_y * whole_y >= FULL_MOVE_SQ && length_sq < 1.0 {
        let length = length_sq.sqrt();
        (wish.0 / length, wish.1 / length)
    } else {
        wish
    }
}

/// The length of one soldier's row in the canonical bytes (rust-reviewer's block 11.2, then his weapon's twelve, then his
/// health's two).
pub const ROW_BYTES: usize = 74;

/// The length of the shared state's canonical bytes: the tick (4), the player's record (2 and 16), then the 48 rows
/// of the soldier table. It is the part a client holds too; what follows it is the authority's alone.
pub const SHARED_STATE_BYTES: usize = 4 + 2 + BUTTONS + MAX_SOLDIERS * ROW_BYTES;

/// The length of one shot of the tick's list in the canonical bytes (`visit_shot`).
pub const SHOT_BYTES: usize = 2 + 2 + 1 + 1 + 12 + 12 + 2 + 2 + 2;

/// The length of one slot's count down to his return in the canonical bytes (`visit_down`): the units, the point
/// and the facing.
pub const DOWN_BYTES: usize = 2 + 12 + 8;

/// The length of the whole state's canonical bytes in a tick with no shot: the shared state, then the authority's
/// part: the seed, the spread stream's place (8), the 48 slots' counts down (`DOWN_BYTES` each) and the count of the
/// tick's shots (1). Each shot adds `SHOT_BYTES`.
#[cfg(test)]
const STATE_BYTES: usize = SHARED_STATE_BYTES + SEED_BYTES + 8 + MAX_SOLDIERS * DOWN_BYTES + 1;

/// What the authority starts a match from. There is no `Debug`: the seed is never printed or logged (ADR 0004 part
/// 8).
pub struct MatchSetup {
    /// From whoever starts the match; the simulation draws none itself.
    pub seed: [u8; SEED_BYTES],
    /// The tick the match starts at: 0 in play, and near a counter's wrap in the tests of the wraps.
    pub start_tick: u32,
}

/// What the simulation reads of one player's command: the buttons held and a press counter per button, each
/// wrapping; the move held, as the wire carries it (a pair of `i8`, of length at most `MOVE_REACH`); and the aim in
/// whole centimetres, or `AimCm::NONE`. A command's view time joins when a system reads it.
///
/// The counters are running totals, so one command can bring many presses of one button at once: an honest client
/// after an outage of 255 ticks brings up to 255. A system that acts on presses applies at most what its own rule
/// allows per tick (one jump, one shot per cooldown) and never one action per press it finds.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PlayerCommand {
    pub buttons: u16,
    pub presses: [u8; BUTTONS],
    pub move_x: i8,
    pub move_y: i8,
    pub aim: AimCm,
}

impl PlayerCommand {
    /// Nothing held, no press yet, no move and no aim.
    pub const NONE: Self = Self {
        buttons: 0,
        presses: [0; BUTTONS],
        move_x: 0,
        move_y: 0,
        aim: AimCm::NONE,
    };
}

/// What the world keeps of the one player's commands: the newest one's buttons and press counters (engine-architect's
/// B1). His move and his aim live in his soldier's row.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PlayerRecord {
    pub buttons: u16,
    pub presses: [u8; BUTTONS],
}

impl PlayerRecord {
    /// Nothing held and no press yet: the record before the first command.
    pub const NONE: Self = Self {
        buttons: 0,
        presses: [0; BUTTONS],
    };
}

/// What reads the state field by field, in its one fixed order (ADR 0004 part 9). Every canonical writing of the
/// state goes through it: the bytes the hashes cover are one reader, and a dump that names each field (the replay
/// tools') is another, so a name and its bytes cannot drift apart. The snapshot and the block are no such writing:
/// they keep their own layouts.
pub trait StateSink {
    fn u16(&mut self, name: &'static str, value: u16);
    fn u32(&mut self, name: &'static str, value: u32);
    /// A float, by its bits (IEEE 754 binary32): the bytes never hold more or less than the value.
    fn f32(&mut self, name: &'static str, value: f32);
    /// The fields that follow, until the next call, are the soldier table's row `slot`. Nothing is written for it:
    /// a reader that names the fields may say which row they are.
    fn row(&mut self, slot: u16) {
        let _ = slot;
    }
    /// A field that is a run of bytes of a fixed length, each its own value (the press counters). A run whose length
    /// can vary is never handed over here: it is a count, then rows of a fixed width.
    fn bytes<const N: usize>(&mut self, name: &'static str, value: &[u8; N]);
    /// Everything before this call is the shared state; what follows is the authority's alone.
    fn authority(&mut self);
    /// Bytes that are never printed or logged: the match seed (ADR 0004 part 8). They come as a [`Secret`], which a
    /// reader outside this crate can only count or fold into the state hash's function (E2-3).
    fn secret(&mut self, name: &'static str, value: Secret<'_>);
}

/// Bytes of the state that are never printed or logged (ADR 0004 part 8): the match seed, and only through
/// [`StateSink::secret`]. Outside this crate they can be counted or folded into an [`Fnv1a64`] and nothing else, so
/// the seed rule is one the types keep (E2-3): `write_state` is test-only, and this is the one way seed bytes reach a
/// reader of the state.
#[derive(Clone, Copy)]
pub struct Secret<'a>(&'a [u8]);

impl Secret<'_> {
    /// How many bytes it holds.
    #[must_use]
    pub const fn len(self) -> usize {
        self.0.len()
    }

    /// Whether it holds none.
    #[must_use]
    pub const fn is_empty(self) -> bool {
        self.0.is_empty()
    }

    /// Writes its bytes into `hash`, in their order, as the state hash does.
    pub fn hash_into(self, hash: &mut Fnv1a64) {
        hash.write(self.0);
    }
}

/// Where the canonical bytes go: into a buffer, or straight into the hash, with no buffer between.
trait Bytes {
    fn put(&mut self, bytes: &[u8]);
}

impl Bytes for Vec<u8> {
    fn put(&mut self, bytes: &[u8]) {
        self.extend_from_slice(bytes);
    }
}

impl Bytes for Fnv1a64 {
    fn put(&mut self, bytes: &[u8]) {
        self.write(bytes);
    }
}

/// The canonical bytes: every integer at a fixed width and little-endian, no `usize`, nothing between the fields.
struct Canonical<'a, B>(&'a mut B);

impl<B: Bytes> StateSink for Canonical<'_, B> {
    // The path form on the integer's own type: the rule scan (tests/rules_scan.rs) reads text and cannot tell
    // `.to_le_bytes()` on a tick from the same call on a float, which part 7 does not allow.
    fn u16(&mut self, _: &'static str, value: u16) {
        self.0.put(&u16::to_le_bytes(value));
    }

    fn u32(&mut self, _: &'static str, value: u32) {
        self.0.put(&u32::to_le_bytes(value));
    }

    fn f32(&mut self, _: &'static str, value: f32) {
        self.0.put(&u32::to_le_bytes(f32::to_bits(value)));
    }

    fn bytes<const N: usize>(&mut self, _: &'static str, value: &[u8; N]) {
        self.0.put(value);
    }

    fn authority(&mut self) {}

    fn secret(&mut self, _: &'static str, value: Secret<'_>) {
        self.0.put(value.0);
    }
}

/// One row of the soldier table to `sink`, every field in rust-reviewer's 11.2 order, then his weapon's seven, then his
/// health, 74 bytes: the pattern names each field, so one added to `Soldier` or to `Weapon` later does not compile
/// until it is handed over here.
fn visit_row(row: &Soldier, sink: &mut impl StateSink) {
    let Soldier {
        generation,
        flags,
        team,
        position,
        velocity,
        stamina,
        facing,
        held_move,
        aim_cm,
        pull,
        weapon:
            Weapon {
                gun,
                flags: weapon_flags,
                cooldown,
                raise,
                ammo,
                reload,
                stowed,
            },
        health,
    } = row;
    let point = |sink: &mut _, names: [&'static str; 3], value: &V3| {
        let [x, y, z] = value.to_array();
        StateSink::f32(sink, names[0], x);
        StateSink::f32(sink, names[1], y);
        StateSink::f32(sink, names[2], z);
    };
    let ([facing_x, facing_z], [move_x, move_y], [pull_x, pull_z]) = (*facing, *held_move, *pull);
    sink.u16("soldier.generation", *generation);
    sink.bytes("soldier.flags", &[*flags]);
    sink.bytes("soldier.team", &[*team]);
    point(
        sink,
        [
            "soldier.position.x",
            "soldier.position.y",
            "soldier.position.z",
        ],
        position,
    );
    point(
        sink,
        [
            "soldier.velocity.x",
            "soldier.velocity.y",
            "soldier.velocity.z",
        ],
        velocity,
    );
    sink.bytes("soldier.stamina", &u64::to_le_bytes(*stamina));
    sink.f32("soldier.facing.x", facing_x);
    sink.f32("soldier.facing.z", facing_z);
    // An `i8` and an `i16` go by their two's-complement bits.
    sink.bytes("soldier.held_move", &[move_x as u8, move_y as u8]);
    sink.u16("soldier.aim_cm.x", aim_cm.x as u16);
    sink.u16("soldier.aim_cm.y", aim_cm.y);
    sink.u16("soldier.aim_cm.z", aim_cm.z as u16);
    sink.f32("soldier.pull.x", pull_x);
    sink.f32("soldier.pull.z", pull_z);
    sink.bytes("soldier.weapon.gun", &[*gun]);
    sink.bytes("soldier.weapon.flags", &[*weapon_flags]);
    sink.u16("soldier.weapon.cooldown", *cooldown);
    sink.u16("soldier.weapon.raise", *raise);
    sink.u16("soldier.weapon.ammo", *ammo);
    sink.u16("soldier.weapon.reload", *reload);
    sink.u16("soldier.weapon.stowed", *stowed);
    sink.u16("soldier.health", *health);
}

/// One slot's count down to his return to `sink`, 22 bytes (`DOWN_BYTES`): the units left, the point and the facing
/// he stands again at (`ComeBack`; all zeros while he stands). The pattern names each field.
fn visit_down(down: &ComeBack, sink: &mut impl StateSink) {
    let ComeBack {
        down: units,
        at,
        facing: [facing_x, facing_z],
    } = *down;
    sink.u16("down.units", units);
    for (name, value) in ["down.at.x", "down.at.y", "down.at.z"]
        .into_iter()
        .zip(at.to_array())
    {
        sink.f32(name, value);
    }
    sink.f32("down.facing.x", facing_x);
    sink.f32("down.facing.z", facing_z);
}

/// One shot of the tick's list to `sink`, every field, 36 bytes (`SHOT_BYTES`): the pattern names each field, so one
/// added to `Shot` later does not compile until it is handed over here (`tests/state_rule.rs` holds that too).
fn visit_shot(row: &Shot, sink: &mut impl StateSink) {
    let Shot {
        slot,
        generation,
        gun,
        stop,
        start,
        end,
        hit,
        damage,
    } = row;
    sink.u16("shot.slot", *slot);
    sink.u16("shot.generation", *generation);
    sink.bytes("shot.gun", &[*gun]);
    sink.bytes("shot.stop", &[*stop]);
    for (names, point) in [
        (["shot.start.x", "shot.start.y", "shot.start.z"], start),
        (["shot.end.x", "shot.end.y", "shot.end.z"], end),
    ] {
        for (name, value) in names.into_iter().zip(point.to_array()) {
            sink.f32(name, value);
        }
    }
    sink.u16("shot.hit.slot", hit.slot);
    sink.u16("shot.hit.generation", hit.generation);
    sink.u16("shot.damage", *damage);
}

/// The whole state of one match. There is no `Debug`: the seed is never printed or logged (ADR 0004 part 8). The
/// match's constants (its rules, its static world, its spawn table) are not state: the room owns them and lends them
/// to the step (engine-architect's block 7, F1).
pub struct World {
    tick: u32,
    /// The newest command's buttons and presses, for the one player there is so far.
    player: PlayerRecord,
    soldiers: Soldiers<MAX_SOLDIERS>,
    seed: [u8; SEED_BYTES],
    /// The spread stream's place: the index of its next word (`rng::SPREAD_STREAM`). The stream is made from the seed
    /// where the shots draw and dropped again, so the state holds this number and never a key or a word (C2).
    spread: u64,
    /// The tick's shots, the first `shot_count` of them, in slot order (ADR 0004 part 19's event list, the shots'
    /// part): emptied when a tick starts. At most one a soldier, so 48 rows hold any tick's.
    shots: [Shot; MAX_SOLDIERS],
    shot_count: u8,
    /// Each slot's count down to his return, by slot: `come_back`'s answer, kept from the tick he falls in and counted
    /// down from the next (`count_down`); `ComeBack::NONE` while he stands. The authority's alone (the advisor agent's
    /// condition 11): a client sees a felled soldier by his row's flags, never his count.
    down: [ComeBack; MAX_SOLDIERS],
}

/// A tick's units, as a felled soldier's count holds them.
const TICK: u16 = {
    assert!(UNITS_PER_TICK <= u16::MAX as u32);
    UNITS_PER_TICK as u16
};

/// Stands a soldier in `slot` at `spawn`, as a match's start does and a return does alike, so a returned row is a
/// fresh one in every field but its generation (the advisor agent's condition 10): the slot's next generation, alive
/// and standing (the spawn is the point on the ground between his feet; the tick's standing corrects a mismatch),
/// facing as the spawn says, on `team`, his stamina full and his health whole. Whole is a dummy's full health, his
/// own row's too: a stand-in that nothing lowers here, as no dummy shoots (condition 3). In a match with a gun the
/// player's soldier gets it loaded, nothing waiting, and the second gun full behind it; a dummy's row holds no round, as it never fires. Nothing where a
/// soldier holds the slot or the slot is past the table.
fn stand(
    soldiers: &mut Soldiers<MAX_SOLDIERS>,
    slot: u16,
    spawn: &SpawnPoint,
    rules: &Rules,
    team: u8,
) {
    if let Some(id) = soldiers.spawn(slot, spawn.at, spawn.facing)
        && let Some(row) = soldiers.resolve_mut(id)
    {
        row.flags |= GROUNDED;
        row.team = team;
        row.stamina = rules.stamina_full;
        row.health = rules.dummy_health;
        if let (PLAYER_SLOT, Some(gun)) = (slot, &rules.gun) {
            row.weapon = Weapon {
                stowed: rules.second.map_or(0, |second| second.magazine),
                ..Weapon::loaded(gun)
            };
        }
    }
}

/// A command's move and its real aim into the row of the soldier it is for: the move becomes his held move, the aim his
/// aim (`AimCm::NONE` leaves it). The one way a command reaches a row, the player's and a walker's alike.
fn take(row: &mut Soldier, command: &PlayerCommand) {
    row.held_move = [command.move_x, command.move_y];
    if command.aim != AimCm::NONE {
        row.aim_cm = command.aim;
    }
}

impl World {
    /// A new match at the setup's start tick, with nothing held, and the player's soldier in his slot at the spawn
    /// table's first point (the table ranked by id; a build default until the barracks: netcode-architect's block 9.2,
    /// B4 (a)): facing as the spawn says, stamina full, health whole, no move held, no aim yet, and standing (`stand`).
    /// A table with no point makes no soldier of his. Then a dummy at each of the rules' targets, in their order, each
    /// in the next slot after his and on the dummies' own team (`soldiers::target_spawns`; none in a match alone).
    #[must_use]
    pub fn new(setup: &MatchSetup, rules: &Rules, spawns: &[SpawnPoint]) -> Self {
        let mut soldiers = Soldiers::new();
        if let Some(first) = spawns.first() {
            stand(&mut soldiers, PLAYER_SLOT, first, rules, PLAYER_TEAM);
        }
        for (slot, spawn) in (PLAYER_SLOT + 1..=u16::MAX).zip(rules.targets.spawns()) {
            stand(&mut soldiers, slot, spawn, rules, TARGET_TEAM);
        }
        Self {
            tick: setup.start_tick,
            player: PlayerRecord::NONE,
            soldiers,
            seed: setup.seed,
            spread: 0,
            shots: [Shot::NONE; MAX_SOLDIERS],
            shot_count: 0,
            down: [ComeBack::NONE; MAX_SOLDIERS],
        }
    }

    /// The number of ticks run so far, counted from the start tick. It is the simulation's only clock: sim time is
    /// `tick / TICK_HZ` seconds.
    #[must_use]
    pub const fn tick(&self) -> u32 {
        self.tick
    }

    /// The player's record: the newest command's buttons and presses.
    #[must_use]
    pub const fn player(&self) -> &PlayerRecord {
        &self.player
    }

    /// The soldier table.
    #[must_use]
    pub const fn soldiers(&self) -> &Soldiers<MAX_SOLDIERS> {
        &self.soldiers
    }

    /// The shots of the last tick run, in slot order: none before the first tick and in a tick with none.
    #[must_use]
    pub fn shots(&self) -> &[Shot] {
        self.shots
            .get(..usize::from(self.shot_count))
            .unwrap_or(&[])
    }

    /// The fold of a tick's commands, the oldest first: the newest command's buttons and presses become the record;
    /// each command's move and real aim go into his soldier's row (`take`); with none all three hold, so a held button
    /// stays held, and a slot with no soldier takes the record and touches no row.
    ///
    /// It answers whether the jump was pressed since the record before the fold, and the tick's fire value: the
    /// button as the record holds it, whether its press counter moved since the record before the fold (a press,
    /// however far one command moved it), whether more than one command moved it (a second press: the room runs
    /// two commands in a tick when it catches up), whether the reload button's moved (one press, as the jump's, however
    /// many commands moved it), and the aim a shot of this tick takes. A press takes the aim of
    /// its own command: his row's right after the first command whose counter differs from the record before the
    /// fold, whatever the commands after it aim at. With no press it is his row's aim after the whole fold.
    ///
    /// Last, whether he swaps guns: when the swap button's counter moved by an odd number since the record before the
    /// fold. Two presses in one tick are none, or one command that brings both (the one before it lost) would leave
    /// him with the wrong gun. The room hands no command after one that swaps (its `step`).
    fn fold(&mut self, commands: &[PlayerCommand]) -> (bool, Fire, bool) {
        let before = self.player;
        let mut click = None;
        // The fire counter of the command before, and the commands that moved it.
        let (mut last, mut moves) = (before.presses[BUTTON_FIRE], 0_u32);
        for command in commands {
            moves = moves.saturating_add(u32::from(command.presses[BUTTON_FIRE] != last));
            last = command.presses[BUTTON_FIRE];
            if let Some(row) = self.soldiers.occupied_mut(PLAYER_SLOT) {
                take(row, command);
                if click.is_none() && command.presses[BUTTON_FIRE] != before.presses[BUTTON_FIRE] {
                    click = Some(row.aim_cm);
                }
            }
        }
        if let Some(newest) = commands.last() {
            self.player = PlayerRecord {
                buttons: newest.buttons,
                presses: newest.presses,
            };
        }
        let record = self.player;
        let count = |button: usize| record.presses[button].wrapping_sub(before.presses[button]);
        let pressed = |button: usize| count(button) != 0;
        let held_aim = self
            .soldiers
            .occupied_mut(PLAYER_SLOT)
            .map_or(AimCm::NONE, |row| row.aim_cm);
        let fire = Fire {
            held: record.buttons & (1 << BUTTON_FIRE) != 0,
            pressed: pressed(BUTTON_FIRE),
            again: pressed(BUTTON_FIRE) && moves > 1,
            aim: match click {
                Some(aim) if pressed(BUTTON_FIRE) => aim,
                _ => held_aim,
            },
            reload: pressed(BUTTON_RELOAD),
        };
        (pressed(BUTTON_JUMP), fire, count(BUTTON_SWAP) % 2 == 1)
    }

    /// Runs one tick of the authority's phases with the player's commands for it, the oldest first, on the match's
    /// constants the room lends (rust-reviewer's 11.1; engine-architect's block 7): (1) the fold (`fold`); (2) the
    /// felled soldiers' counts down, each standing again on the tick that empties it (`count_down`); (3) each living
    /// soldier's own step in slot order, a walking dummy's after it took its command (`walkers`): his movement's, the
    /// player's with his record's intent (the sprint held, unless he fires: in a match with a gun the fire button held,
    /// a press of it or a click his gun keeps ends the sprint; the aiming held, with no press count read: a tap that
    /// begins and ends between two commands never aims; a jump held, or pressed since the record before this tick's fold), then, in a match with a gun, his
    /// weapon's (`weapon::step`: the owner's part, handed this tick's sprint flag and, for the player, the fold's
    /// fire value), whose answer is kept by slot with the gun that gave it, and after it the player's swap
    /// (`weapon::take_up`); a felled soldier neither moves nor swaps nor does his weapon count; (4) the push
    /// between the living; (5) the shots (`shoot`: the authority's part, each from where the push left its shooter,
    /// each hit taken from its soldier's health); (6) the tick counter. `counts` tallies the queries, only rising.
    ///
    /// # Panics
    /// When the counter is at `u32::MAX`, which is 4.5 years at 30 Hz: it stops loudly and never wraps (ADR 0004 part
    /// 4: counters use explicit operations).
    pub fn authority_step(
        &mut self,
        rules: &Rules,
        statics: &StaticWorld,
        counts: &mut QueryCounts,
        commands: &[PlayerCommand],
    ) {
        self.shot_count = 0;
        // Where everyone alive stands as the tick begins: what this tick's aims were made on (`aim::carried`).
        let began = shot::stood(self.soldiers.rows());
        let (jump_pressed, fire, swap) = self.fold(commands);
        self.count_down(rules);
        let record = self.player;
        let held = |button: usize| record.buttons & (1 << button) != 0;
        let mut found = [0; MAX_SHAPES];
        // Each slot's shot of this tick, by the rank of the gun it leaves and with the aim it takes: the weapon's answer,
        // kept for the shots' phase. (The row's own gun may be the other one by then.)
        let mut fired = [None; MAX_SOLDIERS];
        for (slot, fires_now) in (0..=u16::MAX).zip(&mut fired) {
            let Some(row) = self.soldiers.occupied_mut(slot) else {
                continue;
            };
            if row.flags & ALIVE == 0 {
                continue;
            }
            if let Some(spawn) = rules.targets.walker(slot) {
                take(row, &walkers::command(spawn, row, statics.bounds_cm()));
            }
            let player = slot == PLAYER_SLOT;
            let fire = if player { fire } else { Fire::NONE };
            let fires = rules.gun.is_some() && weapon::ends_sprint(&row.weapon, fire);
            let intent = Intent {
                wish: wish_of(row.held_move),
                sprint: player && held(BUTTON_SPRINT) && !fires,
                jump: player && (held(BUTTON_JUMP) || jump_pressed),
                aim: player && held(BUTTON_AIM),
            };
            step_soldier(rules, statics, counts, &mut found, row, intent);
            let rank = row.weapon.gun;
            if let Some(gun) = rules.gun_of(rank) {
                *fires_now = weapon::step(gun, &mut row.weapon, row.flags & SPRINTING != 0, fire)
                    .map(|aim| (rank, aim));
                if player
                    && swap
                    && let Some(next) = rules.gun_of(rank ^ 1)
                {
                    weapon::take_up(next, &mut row.weapon);
                }
            }
        }
        push_pass(rules, statics, counts, &mut found, &mut self.soldiers);
        self.shoot(rules, statics, &began, &fired);
        self.tick = self
            .tick
            .checked_add(1)
            .expect("the tick counter is at u32::MAX and cannot advance");
    }

    /// The felled soldiers' counts, one tick on (the advisor agent's condition 11): each count goes down by a tick's
    /// units, as the weapon's timers do, so the tick a soldier falls in never counts; the soldier whose count this tick
    /// empties stands again where `come_back` said, as a fresh row on his own team (`stand`), and his count is
    /// `ComeBack::NONE` again. A down time of 4 s (12,000 units) stands him on the 120th tick after the one he fell
    /// in; one of 150 units, a tick and a half, on the second.
    fn count_down(&mut self, rules: &Rules) {
        for (slot, down) in (0..=u16::MAX).zip(&mut self.down) {
            if down.down == 0 {
                continue;
            }
            down.down = down.down.saturating_sub(TICK);
            if down.down > 0 {
                continue;
            }
            let back = SpawnPoint {
                at: down.at,
                facing: down.facing,
            };
            *down = ComeBack::NONE;
            if let Some(row) = self.soldiers.occupied_mut(slot) {
                let (team, felled) = (
                    row.team,
                    SoldierId {
                        slot,
                        generation: row.generation,
                    },
                );
                self.soldiers.despawn(felled);
                stand(&mut self.soldiers, slot, &back, rules, team);
            }
        }
    }

    /// A hit of `damage` hundredths on the soldier in `slot`: his health less the damage, never below 0. At 0 he falls,
    /// in this tick: no longer alive (so no shot meets him, he does not move and he pushes nothing), his speed 0, and
    /// his count down is `come_back`'s answer at his own spawn among the rules' targets (a soldier with none stays
    /// down: none can fall in this pull request but a dummy, as no dummy shoots). Gives the id the hit names.
    fn hurt(&mut self, slot: u16, damage: u16, rules: &Rules) -> SoldierId {
        let Some(row) = self.soldiers.occupied_mut(slot) else {
            return SoldierId::NONE;
        };
        let id = SoldierId {
            slot,
            generation: row.generation,
        };
        row.health = row.health.saturating_sub(damage);
        if row.health == 0 {
            row.flags &= !ALIVE;
            row.velocity = V3::new(0.0, 0.0, 0.0);
            if let (Some(spawn), Some(down)) = (
                rules.targets.of_slot(slot),
                self.down.get_mut(usize::from(slot)),
            ) {
                *down = come_back(slot, spawn, self.tick, rules);
            }
        }
        id
    }

    /// The shots' phase, after the push (the authority's part; ADR 0004 part 8): in slot order, each soldier whose
    /// weapon answered a shot this tick fires it, by the gun that answered, from where the tick leaves him, his feet and his facing after the
    /// push, with the aim the answer carries, taken along with the body it lay on as the tick began (`aim::carried`),
    /// and the spread of the sights while his row aims down them, among the bodies the one rule counts (`shot::fire`, `shot::Bodies`: every living soldier but him, read in place). Every
    /// shot draws exactly one word of the spread's stream, before its row is written, a shot the cast refuses too, so
    /// the stream's place counts the shots. The stream is made on the stack from the seed and its place, and only the
    /// place is kept (C2). A shot a body stops takes its damage from that soldier's health at once (`hurt`), at the
    /// distance from its start to the point it hit and by the part of him it hit (`shot::body_part`, `shot::damage_at`),
    /// so a later shot of the tick meets him as the earlier left him. Each shot is a row of the tick's list.
    fn shoot(
        &mut self,
        rules: &Rules,
        statics: &StaticWorld,
        began: &Stood,
        fired: &[Option<(u8, AimCm)>; MAX_SOLDIERS],
    ) {
        let mut stream: Option<ChaCha8> = None;
        for (slot, shot) in (0..=u16::MAX).zip(fired) {
            let Some((rank, aim)) = *shot else {
                continue;
            };
            let Some(gun) = rules.gun_of(rank) else {
                continue;
            };
            let Some(row) = self.soldiers.rows().get(usize::from(slot)).copied() else {
                continue;
            };
            let random = stream.get_or_insert_with(|| {
                let mut made = ChaCha8::new(&self.seed, SPREAD_STREAM);
                made.set_position(self.spread);
                made
            });
            let word = random.next_u32();
            let bodies = Bodies::of(self.soldiers.rows(), slot, rules);
            let (start, end, stop, met) = shot::fire(
                statics,
                &bodies,
                rules,
                gun,
                row.position,
                row.facing,
                aim::carried(statics, began, &bodies, aim),
                row.flags & AIMING != 0,
                word,
            );
            let (stop, hit, damage) = match met {
                Some(Met {
                    slot: target,
                    level,
                }) => {
                    // The aim as the tick began, on the soldier it hit, where he stood then.
                    let aimed_up = aim::point_aimed_at(statics, aim)
                        .and_then(|point| bodies.aimed_up(began, target, point));
                    let feet = self.soldiers.rows().get(usize::from(target));
                    let met_up = feet.map_or(0.0, |his| end.y - his.position.y);
                    let part = shot::body_part(rules, aimed_up, level, met_up);
                    let distance = (end - start).length_sq().sqrt();
                    let damage = shot::damage_at(gun, distance, rules.part_times(gun, part));
                    (part, self.hurt(target, damage, rules), damage)
                }
                None => (stop, SoldierId::NONE, 0),
            };
            if let Some(place) = self.shots.get_mut(usize::from(self.shot_count)) {
                *place = Shot {
                    slot,
                    generation: row.generation,
                    gun: rank,
                    stop,
                    start,
                    end,
                    hit,
                    damage,
                };
                self.shot_count = self.shot_count.saturating_add(1);
            }
        }
        if let Some(stream) = stream {
            self.spread = stream.position();
        }
    }

    /// Hands the whole state to `sink`, field by field in its one fixed order (ADR 0004 part 9). The shared state
    /// comes first (the tick, then the player's buttons and the 16 press counters, then the soldier table's 48 rows),
    /// then `authority()`, then the authority's own part: the seed, as a secret; the spread stream's place, 8 bytes
    /// little-endian; each slot's count down to his return, in slot order (`visit_down`); the count of the tick's
    /// shots, one byte, then that many shots (`visit_shot`), a run that varies handed over as a count and rows of a
    /// fixed width. Each field that joins the state joins here or in `visit_shared`, in the same change
    /// (`tests/state_rule.rs` holds that from the source).
    pub fn visit(&self, sink: &mut impl StateSink) {
        // Every field is named here too: one added to the struct later does not compile until it is handed over
        // here, or left to `visit_shared` in plain sight.
        let Self {
            tick: _,
            player: _,
            soldiers: _,
            seed,
            spread,
            shots,
            shot_count,
            down,
        } = self;
        self.visit_shared(sink);
        sink.authority();
        sink.secret("seed", Secret(seed));
        sink.bytes("spread.position", &u64::to_le_bytes(*spread));
        for slot in down {
            visit_down(slot, sink);
        }
        sink.bytes("shots.count", &[*shot_count]);
        for row in shots.iter().take(usize::from(*shot_count)) {
            visit_shot(row, sink);
        }
    }

    /// Hands the shared state to `sink` and nothing of the authority's part: it never touches the seed. After the
    /// tick and the record come the 48 rows in slot order, each field of each row (an empty row as zeros), floats by
    /// their bits, the signed fields by their two's-complement bits (rust-reviewer's 11.2).
    pub fn visit_shared(&self, sink: &mut impl StateSink) {
        // Every field is named in this pattern: one added to the struct later does not compile until it is handed
        // over here, or left to `visit` in plain sight.
        let Self {
            tick,
            player: PlayerRecord { buttons, presses },
            soldiers,
            seed: _,
            spread: _,
            shots: _,
            shot_count: _,
            down: _,
        } = self;
        sink.u32("tick", *tick);
        sink.u16("player.buttons", *buttons);
        sink.bytes("player.presses", presses);
        for (slot, row) in (0..=u16::MAX).zip(soldiers.rows()) {
            sink.row(slot);
            visit_row(row, sink);
        }
    }

    /// Writes the canonical bytes of the whole state into `out`, replacing what it held: the shared state's bytes,
    /// then the authority's, so the shared state is a prefix. For this file's tests only: nothing else is handed
    /// the seed's bytes.
    #[cfg(test)]
    pub fn write_state(&self, out: &mut Vec<u8>) {
        out.clear();
        out.reserve(STATE_BYTES + MAX_SOLDIERS * SHOT_BYTES);
        self.visit(&mut Canonical(out));
    }

    /// Writes the canonical bytes of the shared state into `out`, replacing what it held. No seed byte is ever
    /// written into `out`, so a caller that keeps or hands on the buffer keeps and hands on no seed.
    pub fn write_shared_state(&self, out: &mut Vec<u8>) {
        out.clear();
        out.reserve(SHARED_STATE_BYTES);
        self.visit_shared(&mut Canonical(out));
    }

    /// The state hash: FNV-1a 64 over the canonical bytes, each field fed straight into it. There is no buffer, so
    /// it takes no memory (counted in `tests/state_hash_alloc.rs`).
    #[must_use]
    pub fn state_hash(&self) -> u64 {
        let mut hash = Fnv1a64::start();
        self.visit(&mut Canonical(&mut hash));
        hash.finish()
    }

    /// The hash of the shared state only, which covers no seed byte (ADR 0004 part 9): the number a replay compares
    /// tick by tick across targets. It is never exchanged with a client: no state hash is (ADR 0001 part 6).
    #[must_use]
    pub fn shared_hash(&self) -> u64 {
        let mut hash = Fnv1a64::start();
        self.visit_shared(&mut Canonical(&mut hash));
        hash.finish()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::collision::StaticWorld;
    use crate::soldiers::{ALIVE, OCCUPIED, spawn_points};
    use content::map::{Bounds, MapDocument, Spawn};

    /// The seed 0, 1, ..., 31.
    fn counting_seed(first: u8) -> [u8; SEED_BYTES] {
        let mut seed = [0; SEED_BYTES];
        for (byte, value) in seed.iter_mut().zip(first..) {
            *byte = value;
        }
        seed
    }

    /// The test bundle's rules and static world, built once for the whole test module (both are the match's
    /// constants, never state).
    fn lent() -> &'static (Rules, StaticWorld) {
        static LENT: std::sync::OnceLock<(Rules, StaticWorld)> = std::sync::OnceLock::new();
        LENT.get_or_init(|| {
            let set = content::load(content::bundle::test_bundle().as_bytes())
                .expect("the test bundle loads");
            let rules = Rules::take(&set.movements()[0]).expect("its movement table plays");
            let statics = StaticWorld::build(set.map("test-scene").expect("its map"))
                .expect("the map builds");
            (rules, statics)
        })
    }

    /// One tick on the test bundle's constants, with a fresh tally of the queries.
    trait Step {
        fn step(&mut self, commands: &[PlayerCommand]);
    }

    impl Step for World {
        fn step(&mut self, commands: &[PlayerCommand]) {
            let (rules, statics) = lent();
            self.authority_step(rules, statics, &mut QueryCounts::default(), commands);
        }
    }

    /// The test bundle's rules and spawn table (content's made-up test texts: one spawn, "a", at (0, 0, -5) facing
    /// 90; 8 s of sprint and 4 s of refill).
    fn constants() -> (Rules, Vec<SpawnPoint>) {
        let set = content::load(content::bundle::test_bundle().as_bytes())
            .expect("the test bundle loads");
        let rules = Rules::take(&set.movements()[0]).expect("its movement table plays");
        let spawns = spawn_points(set.map("test-scene").expect("its map"));
        (rules, spawns)
    }

    fn setup(first: u8, start_tick: u32) -> MatchSetup {
        MatchSetup {
            seed: counting_seed(first),
            start_tick,
        }
    }

    fn world(first: u8, start_tick: u32) -> World {
        let (rules, spawns) = constants();
        World::new(&setup(first, start_tick), &rules, &spawns)
    }

    /// A match on `rules` at the same spawn: with a gun in them, his soldier has it loaded.
    fn world_on(rules: &Rules, first: u8) -> World {
        World::new(&setup(first, 0), rules, &constants().1)
    }

    /// A match that has a gun, his SMG (`armed`).
    fn armed_world(first: u8) -> World {
        world_on(armed(), first)
    }

    /// A match on a map with no spawn: no soldier.
    fn empty_world(first: u8, start_tick: u32) -> World {
        let (rules, _) = constants();
        World::new(&setup(first, start_tick), &rules, &[])
    }

    /// Buttons 0x8001 and the counters 1, 2, ..., 16; no move and no aim.
    fn pressed() -> PlayerCommand {
        let mut presses = [0; BUTTONS];
        for (counter, value) in presses.iter_mut().zip(1..) {
            *counter = value;
        }
        PlayerCommand {
            buttons: 0x8001,
            presses,
            ..PlayerCommand::NONE
        }
    }

    /// `pressed`, holding the move (127, -3) and the aim (100, 50, -200) cm.
    fn moved() -> PlayerCommand {
        PlayerCommand {
            move_x: 127,
            move_y: -3,
            aim: AimCm {
                x: 100,
                y: 50,
                z: -200,
            },
            ..pressed()
        }
    }

    fn row(world: &World, slot: usize) -> Soldier {
        world.soldiers().rows()[slot]
    }

    #[test]
    fn a_new_world_is_at_its_start_tick_and_each_step_is_one_tick() {
        let mut at_zero = world(0, 0);
        assert_eq!(at_zero.tick(), 0);
        assert_eq!(*at_zero.player(), PlayerRecord::NONE);
        at_zero.step(&[]);
        at_zero.step(&[]);
        assert_eq!(at_zero.tick(), 2);
        // A match can start anywhere, for the tests of the counters' wraps.
        let mut late = world(0, 131_069);
        late.step(&[]);
        assert_eq!(late.tick(), 131_070);
    }

    #[test]
    fn the_newest_command_of_a_tick_becomes_the_record_and_none_holds_it() {
        let mut world = world(0, 0);
        let older = PlayerCommand {
            buttons: 2,
            presses: [9; BUTTONS],
            ..PlayerCommand::NONE
        };
        let record = |command: PlayerCommand| PlayerRecord {
            buttons: command.buttons,
            presses: command.presses,
        };
        world.step(&[older, pressed()]);
        assert_eq!(*world.player(), record(pressed()));
        // No command this tick: what was held stays held, and no counter moves.
        world.step(&[]);
        assert_eq!(*world.player(), record(pressed()));
        world.step(&[older]);
        assert_eq!(*world.player(), record(older));
        assert_eq!(world.tick(), 3);
    }

    /// W-1 (netcode-architect's block 9.2): a fresh world on the test bundle holds his soldier in slot 0 at the table's
    /// first point by bits, facing (1, 0) by bits, stamina full, no move, no aim, standing, the generation a first
    /// spawn gives; the other 47 rows are empty.
    #[test]
    fn a_new_world_holds_his_soldier_at_the_first_spawn_and_nothing_else() {
        let (rules, spawns) = constants();
        let world = World::new(&setup(0, 0), &rules, &spawns);
        let soldier = row(&world, usize::from(PLAYER_SLOT));
        let bits = |v: V3| v.to_array().map(f32::to_bits);
        assert_eq!(bits(soldier.position), bits(spawns[0].at));
        assert_eq!(bits(soldier.position), [0, 0, (-5.0_f32).to_bits()]);
        assert_eq!(soldier.facing.map(f32::to_bits), [1.0_f32.to_bits(), 0]);
        assert_eq!(soldier.flags, OCCUPIED | ALIVE | GROUNDED);
        assert_eq!((soldier.team, soldier.generation), (PLAYER_TEAM, 1));
        assert_eq!(soldier.stamina, rules.stamina_full);
        assert_eq!((soldier.held_move, soldier.aim_cm), ([0, 0], AimCm::NONE));
        assert_eq!(bits(soldier.velocity), [0, 0, 0]);
        assert_eq!(soldier.pull, [0.0, 0.0]);
        for slot in 1..MAX_SOLDIERS {
            assert_eq!(row(&world, slot), Soldier::EMPTY, "row {slot}");
        }
    }

    /// The fold (rust-reviewer's 11.1 item 1; netcode-architect's N-1, the world's half): each command's move goes
    /// into the row, the newest last; a real aim sets the row's aim, NONE leaves it, so [A, NONE] keeps A and [NONE]
    /// alone keeps the earlier one; a tick with no command keeps all three.
    #[test]
    fn the_fold_puts_each_move_and_each_real_aim_in_his_row() {
        let mut world = world(0, 0);
        let aim_a = moved().aim;
        world.step(&[moved(), pressed()]);
        let soldier = row(&world, 0);
        assert_eq!(
            soldier.held_move,
            [0, 0],
            "the newest command's move is the one held"
        );
        assert_eq!(soldier.aim_cm, aim_a, "[A, NONE] keeps A");
        world.step(&[pressed()]);
        assert_eq!(
            row(&world, 0).aim_cm,
            aim_a,
            "[NONE] alone keeps the earlier aim"
        );
        world.step(&[moved()]);
        world.step(&[]);
        let soldier = row(&world, 0);
        assert_eq!(
            (soldier.held_move, soldier.aim_cm),
            ([127, -3], aim_a),
            "no command keeps them"
        );
        let other = AimCm { x: -7, y: 0, z: 9 };
        world.step(&[PlayerCommand {
            aim: other,
            ..moved()
        }]);
        assert_eq!(row(&world, 0).aim_cm, other);
    }

    /// W-4: a map with no spawn makes no soldier; 30 commands with a move and a real aim still give the record, and
    /// every row stays empty (the fold touches no row of an empty slot), with no panic.
    /// W-2's standing half (netcode-architect's 9.2): on a map built in code whose spawns are listed "c", "a", "b", his
    /// soldier stands at "a"; with "street_2" and "street_10", at "street_10": the ids are ranked by their bytes, not
    /// as numbers and not in the file's order.
    #[test]
    fn his_soldier_stands_at_the_first_spawn_by_id_whatever_the_file_s_order() {
        let (rules, _) = constants();
        let spawn = |id: &str, x: f64| Spawn {
            id: id.to_owned(),
            at: [x, 0.0, 1.0],
            facing_deg: 180.0,
        };
        let map = |spawns| MapDocument {
            id: "made".to_owned(),
            bounds: Bounds {
                min: [-10.0, 0.0, -10.0],
                max: [10.0, 5.0, 10.0],
            },
            spawns,
            shapes: Vec::new(),
            regions: Vec::new(),
        };
        let listed = [
            (
                vec![spawn("c", 3.0), spawn("a", 1.0), spawn("b", 2.0)],
                1.0_f32,
            ),
            (vec![spawn("street_2", 2.0), spawn("street_10", 10.0)], 10.0),
        ];
        for (spawns, x) in listed {
            let world = World::new(&setup(0, 0), &rules, &spawn_points(&map(spawns)));
            let his = row(&world, usize::from(PLAYER_SLOT));
            assert_eq!(his.position.to_array(), [x, 0.0, 1.0]);
            assert_eq!(his.facing, [0.0, -1.0]);
            assert_eq!(world.soldiers().iter().count(), 1);
        }
    }

    /// T-B (rust-reviewer's row 28): one bundle loaded and built twice gives the same match. The two loads' rules,
    /// spawn tables and static worlds are equal (the worlds by their tree's bytes and their bounds), and two worlds
    /// started from them and stepped with the same 300 commands (`route`) give the same hashes at every tick, the
    /// route standing on the scene's 0.55 m box on the way.
    #[test]
    fn one_bundle_loaded_and_built_twice_gives_the_same_match() {
        let build = || {
            let set = content::load(content::bundle::test_bundle().as_bytes())
                .expect("the test bundle loads");
            let map = set.map("test-scene").expect("its map");
            let rules = Rules::take(&set.movements()[0]).expect("its movement table plays");
            let statics = StaticWorld::build(map).expect("the map builds");
            (rules, spawn_points(map), statics)
        };
        let ((rules_a, spawns_a, statics_a), (rules_b, spawns_b, statics_b)) = (build(), build());
        assert_eq!(rules_a, rules_b);
        assert_eq!(format!("{rules_a:?}"), format!("{rules_b:?}"));
        assert_eq!(spawns_a, spawns_b);
        let bits = |spawns: &[SpawnPoint]| {
            let point = |spawn: &SpawnPoint| {
                let facing = spawn.facing.map(f32::to_bits);
                (spawn.at.to_array().map(f32::to_bits), facing)
            };
            spawns.iter().map(point).collect::<Vec<_>>()
        };
        assert_eq!(bits(&spawns_a), bits(&spawns_b));
        assert_eq!(statics_a.tree_bytes(), statics_b.tree_bytes());
        assert_eq!(statics_a.bounds_cm(), statics_b.bounds_cm());
        let mut a = World::new(&setup(5, 0), &rules_a, &spawns_a);
        let mut b = World::new(&setup(5, 0), &rules_b, &spawns_b);
        assert_eq!(a.state_hash(), b.state_hash());
        let (mut counts_a, mut counts_b) = (QueryCounts::default(), QueryCounts::default());
        let mut highest = 0.0_f32;
        for tick in 0..300u16 {
            let command = route(tick);
            a.authority_step(&rules_a, &statics_a, &mut counts_a, &[command]);
            b.authority_step(&rules_b, &statics_b, &mut counts_b, &[command]);
            assert_eq!(
                (a.state_hash(), a.shared_hash()),
                (b.state_hash(), b.shared_hash()),
                "tick {tick}"
            );
            if row(&a, 0).flags & GROUNDED != 0 {
                highest = crate::fmath::max_f32(highest, row(&a, 0).position.y);
            }
        }
        assert_eq!(row(&a, 0), row(&b, 0));
        assert_eq!(counts_a, counts_b);
        // From C5 (row 28, the advisor agent's G4): the route stands on the test scene's 0.55 m box.
        assert_eq!(highest, 0.55);
    }

    #[test]
    fn a_map_with_no_spawn_makes_no_soldier_and_the_fold_touches_no_row() {
        let mut world = empty_world(0, 0);
        for _ in 0..30 {
            world.step(&[moved()]);
        }
        assert_eq!(world.player().buttons, moved().buttons);
        assert_eq!(world.player().presses, moved().presses);
        for slot in 0..MAX_SOLDIERS {
            assert_eq!(row(&world, slot), Soldier::EMPTY, "row {slot}");
        }
        let mut bytes = Vec::new();
        world.write_shared_state(&mut bytes);
        assert!(bytes[22..].iter().all(|byte| *byte == 0));
    }

    /// S-1's spawn half (rust-reviewer's block 8): a spawn facing 90 is (1, 0) by bits, and stays so through 30 ticks
    /// with no command and 30 with NONE.
    #[test]
    fn the_spawn_facing_holds_its_bits_through_ticks_without_an_aim() {
        let mut world = world(0, 0);
        for step in 0..60 {
            let commands = [pressed()];
            world.step(if step < 30 { &[] } else { &commands[..] });
            assert_eq!(
                row(&world, 0).facing.map(f32::to_bits),
                [1.0_f32.to_bits(), 0],
                "tick {step}"
            );
        }
    }

    #[test]
    fn state_bytes_have_a_fixed_order_and_width() {
        let mut world = world(0, 0);
        for _ in 0..0x0101 {
            world.step(&[]);
        }
        world.step(&[moved()]);
        // What was in the buffer before does not survive.
        let mut bytes = vec![0xEE; 100];
        world.write_state(&mut bytes);
        assert_eq!(bytes.len(), STATE_BYTES);
        assert_eq!((SHARED_STATE_BYTES, bytes.len()), (3_574, 4_671));
        // The tick 0x0000_0102, little-endian; the buttons 0x8001; the counters.
        assert_eq!(bytes[..4], [0x02, 0x01, 0x00, 0x00]);
        assert_eq!(bytes[4..6], [0x01, 0x80]);
        assert_eq!(bytes[6..22], pressed().presses);
        // Row 0, 74 bytes, the first 60 in 11.2's order: generation 1; flags 3, occupied and alive but in the air (the
        // command's press counter of button 4 went 0 to 5: a jump); team 0; his feet, his speed and his facing toward
        // the aim after the tick, by the bits the second implementation gives (`world-known-answers-c5.py`'s
        // "moving": the same tick, 257 ticks later); stamina full; the move (127, -3); the aim (100, 50, -200); no
        // pull. Then his weapon's twelve, at rest: this match has no gun (`the_weapon_s_bytes_follow_the_pull`). Then
        // his health, whole: the test table's dummy's 150 points as 15,000 hundredths, his stand-in.
        let row = &bytes[22..96];
        assert_eq!(row[..4], [0x01, 0x00, 0x03, 0x00]);
        let feet = [0x3d58_8061_u32, 0x3ea4_fa50, 0xc0a0_0a3a];
        assert_eq!(row[4..16], *feet.map(u32::to_le_bytes).as_flattened());
        let speed = [0x3fca_f85a_u32, 0x4115_5555, 0xbd19_6d1e];
        assert_eq!(row[16..28], *speed.map(u32::to_le_bytes).as_flattened());
        assert_eq!(row[28..36], u64::to_le_bytes(24_000 * 12_000));
        let facing = [0x3e9a_166e_u32, 0x3f74_21b2];
        assert_eq!(row[36..44], *facing.map(u32::to_le_bytes).as_flattened());
        assert_eq!(row[44..46], [127, 0xFD]);
        assert_eq!(row[46..52], [100, 0, 50, 0, 0x38, 0xFF]);
        assert_eq!(row[52..60], [0; 8]);
        assert_eq!(row[60..72], [0; 12]);
        assert_eq!(row[72..74], u16::to_le_bytes(15_000));
        // The other 47 rows are zeros; then the seed as it was given, the spread stream's place (no shot has drawn:
        // this match has no gun), the 48 slots' counts down (no one has fallen) and the tick's count of shots, none.
        assert!(bytes[96..SHARED_STATE_BYTES].iter().all(|byte| *byte == 0));
        let (seed, rest) = bytes[SHARED_STATE_BYTES..].split_at(SEED_BYTES);
        assert_eq!(
            (seed, rest),
            (
                &counting_seed(0)[..],
                &[0; 8 + MAX_SOLDIERS * DOWN_BYTES + 1][..]
            )
        );
    }

    /// The numbers whose bytes, little-endian, count on: 1, 2, 3 and so on, from field to field.
    struct Counting(u8);

    impl Counting {
        fn bytes<const N: usize>(&mut self) -> [u8; N] {
            core::array::from_fn(|_| {
                self.0 += 1;
                self.0
            })
        }

        fn f32(&mut self) -> f32 {
            f32::from_bits(u32::from_le_bytes(self.bytes()))
        }

        fn point(&mut self) -> V3 {
            V3::new(self.f32(), self.f32(), self.f32())
        }
    }

    /// No known answer above has every field away from zero, so none would see two of them change places. Here each
    /// field of a row, the spread stream's place, a count down and a shot are made, in their written order, of bytes
    /// that count 1, 2, 3 and so on: the canonical bytes must count the same way.
    #[test]
    fn each_field_has_its_own_place_in_the_bytes() {
        let mut world = world(0, 0);
        let mut n = Counting(0);
        *world.soldiers.occupied_mut(0).expect("his row") = Soldier {
            generation: u16::from_le_bytes(n.bytes()),
            flags: n.bytes::<1>()[0],
            team: n.bytes::<1>()[0],
            position: n.point(),
            velocity: n.point(),
            stamina: u64::from_le_bytes(n.bytes()),
            facing: [n.f32(), n.f32()],
            held_move: n.bytes().map(|byte| i8::from_le_bytes([byte])),
            aim_cm: AimCm {
                x: i16::from_le_bytes(n.bytes()),
                y: u16::from_le_bytes(n.bytes()),
                z: i16::from_le_bytes(n.bytes()),
            },
            pull: [n.f32(), n.f32()],
            weapon: Weapon {
                gun: n.bytes::<1>()[0],
                flags: n.bytes::<1>()[0],
                cooldown: u16::from_le_bytes(n.bytes()),
                raise: u16::from_le_bytes(n.bytes()),
                ammo: u16::from_le_bytes(n.bytes()),
                reload: u16::from_le_bytes(n.bytes()),
                stowed: u16::from_le_bytes(n.bytes()),
            },
            health: u16::from_le_bytes(n.bytes()),
        };
        world.spread = u64::from_le_bytes(n.bytes());
        world.down[0] = ComeBack {
            down: u16::from_le_bytes(n.bytes()),
            at: n.point(),
            facing: [n.f32(), n.f32()],
        };
        world.shot_count = 1;
        world.shots[0] = Shot {
            slot: u16::from_le_bytes(n.bytes()),
            generation: u16::from_le_bytes(n.bytes()),
            gun: n.bytes::<1>()[0],
            stop: n.bytes::<1>()[0],
            start: n.point(),
            end: n.point(),
            hit: SoldierId {
                slot: u16::from_le_bytes(n.bytes()),
                generation: u16::from_le_bytes(n.bytes()),
            },
            damage: u16::from_le_bytes(n.bytes()),
        };
        let mut bytes = Vec::new();
        world.write_state(&mut bytes);
        let place = SHARED_STATE_BYTES + SEED_BYTES;
        let made = [
            &bytes[22..22 + ROW_BYTES],
            &bytes[place..place + 8 + DOWN_BYTES],
            &bytes[STATE_BYTES..],
        ]
        .concat();
        assert_eq!(made, (1..=n.0).collect::<Vec<u8>>());
        assert_eq!(usize::from(n.0), ROW_BYTES + 8 + DOWN_BYTES + SHOT_BYTES);
    }

    /// A reader that notes each field's name and width, each row's mark, and where the authority's part begins.
    #[derive(Default)]
    struct Names(Vec<(&'static str, usize)>);

    impl StateSink for Names {
        fn u16(&mut self, name: &'static str, _: u16) {
            self.0.push((name, 2));
        }

        fn u32(&mut self, name: &'static str, _: u32) {
            self.0.push((name, 4));
        }

        fn f32(&mut self, name: &'static str, _: f32) {
            self.0.push((name, 4));
        }

        fn row(&mut self, _: u16) {
            self.0.push(("row", 0));
        }

        fn bytes<const N: usize>(&mut self, name: &'static str, _: &[u8; N]) {
            self.0.push((name, N));
        }

        fn authority(&mut self) {
            self.0.push(("authority", 0));
        }

        fn secret(&mut self, name: &'static str, value: Secret<'_>) {
            self.0.push((name, value.len()));
        }
    }

    /// One row's fields, in 11.2's order, then his weapon's seven, then his health, with their widths: 74 bytes.
    #[rustfmt::skip]
    const ROW: [(&str, usize); 27] = [
        ("row", 0), ("soldier.generation", 2), ("soldier.flags", 1), ("soldier.team", 1),
        ("soldier.position.x", 4), ("soldier.position.y", 4), ("soldier.position.z", 4),
        ("soldier.velocity.x", 4), ("soldier.velocity.y", 4), ("soldier.velocity.z", 4), ("soldier.stamina", 8),
        ("soldier.facing.x", 4), ("soldier.facing.z", 4), ("soldier.held_move", 2), ("soldier.aim_cm.x", 2),
        ("soldier.aim_cm.y", 2), ("soldier.aim_cm.z", 2), ("soldier.pull.x", 4), ("soldier.pull.z", 4),
        ("soldier.weapon.gun", 1), ("soldier.weapon.flags", 1), ("soldier.weapon.cooldown", 2),
        ("soldier.weapon.raise", 2), ("soldier.weapon.ammo", 2), ("soldier.weapon.reload", 2),
        ("soldier.weapon.stowed", 2), ("soldier.health", 2),
    ];

    /// One shot's fields, with their widths: 36 bytes.
    #[rustfmt::skip]
    const SHOT: [(&str, usize); 13] = [
        ("shot.slot", 2), ("shot.generation", 2), ("shot.gun", 1), ("shot.stop", 1),
        ("shot.start.x", 4), ("shot.start.y", 4), ("shot.start.z", 4), ("shot.end.x", 4), ("shot.end.y", 4),
        ("shot.end.z", 4), ("shot.hit.slot", 2), ("shot.hit.generation", 2), ("shot.damage", 2),
    ];

    /// One slot's count down to his return, with its widths: 22 bytes.
    #[rustfmt::skip]
    const DOWN: [(&str, usize); 6] = [
        ("down.units", 2), ("down.at.x", 4), ("down.at.y", 4), ("down.at.z", 4), ("down.facing.x", 4),
        ("down.facing.z", 4),
    ];

    /// Row 25 (rust-reviewer's 11.7): every reader gets the same fields in the same order, each row's in 11.2's, then
    /// his weapon's, then his health, and the widths are the canonical lengths: 3,574 shared bytes, then the seed, the
    /// spread stream's place, the 48 slots' counts down and the count of the tick's shots, then each shot's 36
    /// (condition 11 of the shot's plan; the dummy's health, counts down and hit since).
    #[test]
    fn every_reader_of_the_state_gets_the_same_fields_in_the_same_order() {
        let mut world = armed_world(0);
        for shots in [0, 1] {
            let mut names = Names::default();
            world.visit(&mut names);
            let mut fields = vec![("tick", 4), ("player.buttons", 2), ("player.presses", 16)];
            for _ in 0..MAX_SOLDIERS {
                fields.extend(ROW);
            }
            let shared = fields.len();
            fields.extend([("authority", 0), ("seed", 32), ("spread.position", 8)]);
            for _ in 0..MAX_SOLDIERS {
                fields.extend(DOWN);
            }
            fields.push(("shots.count", 1));
            for _ in 0..shots {
                fields.extend(SHOT);
            }
            assert_eq!(names.0, fields);
            let width =
                |fields: &[(&str, usize)]| fields.iter().map(|field| field.1).sum::<usize>();
            assert_eq!(width(&ROW), ROW_BYTES);
            assert_eq!(width(&SHOT), SHOT_BYTES);
            assert_eq!(width(&DOWN), DOWN_BYTES);
            assert_eq!(width(&fields[..shared]), SHARED_STATE_BYTES);
            assert_eq!(width(&fields), STATE_BYTES + shots * SHOT_BYTES);
            let mut only_shared = Names::default();
            world.visit_shared(&mut only_shared);
            assert_eq!(only_shared.0, fields[..shared]);
            if shots == 0 {
                // Then one shot: a click in a match with a gun.
                armed_step(&mut world, &[buttons(0, counted(BUTTON_FIRE, 1))]);
                assert_eq!(world.shots().len(), 1);
            }
        }
    }

    /// A reader of the shared state that stops the test when it is handed anything of the authority's part.
    struct SharedOnly;

    impl StateSink for SharedOnly {
        fn u16(&mut self, _: &'static str, _: u16) {}

        fn u32(&mut self, _: &'static str, _: u32) {}

        fn f32(&mut self, _: &'static str, _: f32) {}

        fn bytes<const N: usize>(&mut self, _: &'static str, _: &[u8; N]) {}

        fn authority(&mut self) {
            panic!("the shared state's reader was handed the authority's part");
        }

        fn secret(&mut self, name: &'static str, _: Secret<'_>) {
            panic!("the shared state's reader was handed the secret {name}");
        }
    }

    /// The shared bytes are the whole state's first bytes, and writing them never puts the seed in the buffer. On a
    /// map with no soldier this seed's bytes, 0xA0 to 0xBF, are none of the shared bytes; with his soldier (whose
    /// floats hold any byte) the seed's 32 bytes are nowhere among them.
    #[test]
    fn the_shared_bytes_are_a_prefix_and_hold_no_seed_byte() {
        for mut world in [empty_world(0xA0, 7), world(0xA0, 7)] {
            world.step(&[moved()]);
            world.visit_shared(&mut SharedOnly);
            let (mut whole, mut shared) = (Vec::new(), vec![0xEE; 100]);
            world.write_state(&mut whole);
            world.write_shared_state(&mut shared);
            assert_eq!(shared.len(), SHARED_STATE_BYTES);
            assert_eq!(shared, whole[..SHARED_STATE_BYTES]);
            assert_eq!(
                whole[SHARED_STATE_BYTES..SHARED_STATE_BYTES + SEED_BYTES],
                counting_seed(0xA0)
            );
            // The hashes are fed field by field with no buffer: they are the function over exactly these bytes.
            let over = crate::state_hash::fnv1a_64;
            assert_eq!(
                (world.shared_hash(), world.state_hash()),
                (over(&shared), over(&whole))
            );
            assert!(
                !shared
                    .windows(SEED_BYTES)
                    .any(|window| window == counting_seed(0xA0))
            );
        }
        let mut empty = empty_world(0xA0, 7);
        empty.step(&[moved()]);
        let mut shared = Vec::new();
        empty.write_shared_state(&mut shared);
        assert!(shared.iter().all(|byte| !(0xA0..=0xBF).contains(byte)));
    }

    /// Known answers from a second implementation (`.checkpoints/cs4c-soldier/world-known-answers-c5.py`, a script
    /// that builds the bytes from 11.2's table and works the tick out in f32 for these open-ground cases, a jump in
    /// place and a capped move with a jump and an aim, after reproducing the answers the soldier table brought):
    /// they hold the byte order, the hash and the tick's arithmetic, on every target the tests run on.
    ///
    /// The script wrote rows of 60 bytes, as the row was before his weapon joined it. Its answers are held on the
    /// canonical bytes with each row's twelve weapon bytes and its health taken out (`before_the_weapon`, which also holds
    /// those twelve to zeros: these matches have no gun). Today's hashes, pinned beside them, are of the same bytes with
    /// the twelve zeros and his health in.
    #[test]
    fn state_hash_matches_known_answers() {
        // The whole state's hash: the second implementation's answer, then today's (since the shot, with the spread
        // stream's place and the tick's count of shots after the seed; since the dummy, the counts down too).
        let whole = |world: &World| (before_the_weapon(world).1, world.state_hash());
        let mut stepped = world(0, 0);
        assert_eq!(
            whole(&stepped),
            (0xfe5c_1b37_2be6_b04f, 0x012f_e6af_4c4d_c52f)
        );
        for _ in 0..3 {
            stepped.step(&[]);
        }
        assert_eq!(
            whole(&stepped),
            (0xed75_6338_8a8f_e700, 0xe92c_ebd6_456e_d8f2)
        );
        assert_eq!(
            whole(&world(1, 0)),
            (0x5e87_f5ee_6b99_ae0f, 0xee73_b901_d51f_78af)
        );
        assert_eq!(
            whole(&world(0, 131_069)),
            (0x356d_7029_9b57_4922, 0x27d2_fe87_3864_35f4)
        );
        assert_eq!(
            whole(&world(0, u32::MAX)),
            (0x7514_161d_05d9_e31b, 0xfe25_3217_40ea_2e23)
        );
        let mut played = world(0, 0);
        played.step(&[]);
        played.step(&[pressed()]);
        assert_eq!(
            whole(&played),
            (0x4ccc_3aae_48f2_dc64, 0x5005_a76b_fb48_0bce)
        );
        assert_eq!(
            (before_the_weapon(&played).0, played.shared_hash()),
            (0x168a_ff85_2b1d_6024, 0xe639_9c60_7d9a_a9ba)
        );
        let mut moving = world(0, 0);
        moving.step(&[moved()]);
        assert_eq!(
            whole(&moving),
            (0x1faa_3230_2bd7_b681, 0xb5c3_16f9_34c4_3401)
        );
        assert_eq!(
            whole(&empty_world(0, 0)),
            (0x4492_32b7_23f1_4ddd, 0xa4eb_37ba_6331_b267)
        );
    }

    /// The shared state's hash and the whole state's as they were before his weapon joined the row: over the
    /// canonical bytes with each row's twelve weapon bytes and its two of health taken out (health since the dummy), and
    /// of the authority's part the seed alone. It holds the weapon's twelve to zeros, and the spread stream's place, the
    /// counts down and the tick's count of shots after the seed to zeros, as in every match without a gun and without
    /// a fall: then today's bytes are the bytes of before with twelve zeros and his health closing each row and zeros
    /// after the seed, and nothing else.
    fn before_the_weapon(world: &World) -> (u64, u64) {
        let mut bytes = Vec::new();
        world.write_state(&mut bytes);
        let mut old = bytes[..22].to_vec();
        let (rows, rest) = bytes[22..SHARED_STATE_BYTES].as_chunks::<ROW_BYTES>();
        assert_eq!((rows.len(), rest.len()), (MAX_SOLDIERS, 0));
        for row in rows {
            let (before, after) = row.split_at(60);
            assert_eq!(after[..12], [0; 12]);
            old.extend_from_slice(before);
        }
        let shared = crate::state_hash::fnv1a_64(&old);
        let (seed, rest) = bytes[SHARED_STATE_BYTES..].split_at(SEED_BYTES);
        assert!(rest.iter().all(|byte| *byte == 0));
        old.extend_from_slice(seed);
        (shared, crate::state_hash::fnv1a_64(&old))
    }

    /// The shared hash covers the tick, the player's record and the rows and no seed byte: two matches with different
    /// seeds agree on it, and differ on the whole state's hash.
    #[test]
    fn the_shared_hash_covers_no_seed_byte() {
        let (mut a, mut b) = (world(0, 0), world(1, 0));
        // The answer of before his weapon joined the row (`before_the_weapon`), then today's.
        assert_eq!(
            (before_the_weapon(&a).0, a.shared_hash()),
            (0xfe9a_6ff7_b575_8ccf, 0xc6e6_640b_9937_13d5)
        );
        for step in 0..50 {
            let commands = [moved()];
            let commands = if step % 2 == 0 { &commands[..] } else { &[] };
            a.step(commands);
            b.step(commands);
            assert_eq!(a.shared_hash(), b.shared_hash());
            assert_ne!(a.state_hash(), b.state_hash());
        }
        // The tick and each part of the record and the row count.
        let base = a.shared_hash();
        a.step(&[]);
        assert_ne!(a.shared_hash(), base);
        let one = |command: PlayerCommand| {
            let mut world = world(0, 9);
            world.step(&[command]);
            world.shared_hash()
        };
        let plain = one(PlayerCommand::NONE);
        let mut presses = [0; BUTTONS];
        presses[BUTTONS - 1] = 1;
        for (what, command) in [
            (
                "a held button",
                PlayerCommand {
                    buttons: 1,
                    ..PlayerCommand::NONE
                },
            ),
            (
                "a press",
                PlayerCommand {
                    presses,
                    ..PlayerCommand::NONE
                },
            ),
            (
                "a move",
                PlayerCommand {
                    move_y: 1,
                    ..PlayerCommand::NONE
                },
            ),
            (
                "an aim",
                PlayerCommand {
                    aim: AimCm { x: 0, y: 0, z: 1 },
                    ..PlayerCommand::NONE
                },
            ),
        ] {
            assert_ne!(one(command), plain, "{what}");
        }
    }

    #[test]
    fn the_same_seed_gives_the_same_hashes_and_every_field_counts() {
        let mut a = world(7, 0);
        let mut b = world(7, 0);
        let mut other_seed = world(8, 0);
        let mut seen = Vec::new();
        for _ in 0..100 {
            let hash = a.state_hash();
            assert_eq!(hash, b.state_hash());
            assert_ne!(hash, other_seed.state_hash());
            assert!(!seen.contains(&hash), "each tick has its own hash");
            seen.push(hash);
            a.step(&[]);
            b.step(&[]);
            other_seed.step(&[]);
        }
    }

    #[test]
    #[should_panic(expected = "the tick counter is at u32::MAX")]
    fn the_tick_counter_stops_loudly_and_never_wraps() {
        world(0, u32::MAX).step(&[]);
    }

    /// A world rebuilt from the shared bytes alone, field by field in `visit_shared`'s order, with the seed from the
    /// setup (netcode-architect's restore, T-F: engine-architect's block 7 item 5.17, no constant taken). A test's
    /// tool, never change-set 7's reset.
    fn read_shared(bytes: &[u8], setup: &MatchSetup) -> World {
        assert_eq!(bytes.len(), SHARED_STATE_BYTES);
        let take = |at: usize, n: usize| &bytes[at..at + n];
        let u16_at = |at: usize| u16::from_le_bytes([bytes[at], bytes[at + 1]]);
        let u32_at = |at: usize| u32::from_le_bytes(take(at, 4).try_into().expect("4 bytes"));
        let f32_at = |at: usize| f32::from_bits(u32_at(at));
        let mut presses = [0; BUTTONS];
        presses.copy_from_slice(take(6, BUTTONS));
        let mut rows = [Soldier::EMPTY; MAX_SOLDIERS];
        for (slot, row) in rows.iter_mut().enumerate() {
            let at = 22 + slot * ROW_BYTES;
            *row = Soldier {
                generation: u16_at(at),
                flags: bytes[at + 2],
                team: bytes[at + 3],
                position: V3::new(f32_at(at + 4), f32_at(at + 8), f32_at(at + 12)),
                velocity: V3::new(f32_at(at + 16), f32_at(at + 20), f32_at(at + 24)),
                stamina: u64::from_le_bytes(take(at + 28, 8).try_into().expect("8 bytes")),
                facing: [f32_at(at + 36), f32_at(at + 40)],
                held_move: [
                    i8::from_le_bytes([bytes[at + 44]]),
                    i8::from_le_bytes([bytes[at + 45]]),
                ],
                aim_cm: AimCm {
                    x: i16::from_le_bytes([bytes[at + 46], bytes[at + 47]]),
                    y: u16_at(at + 48),
                    z: i16::from_le_bytes([bytes[at + 50], bytes[at + 51]]),
                },
                pull: [f32_at(at + 52), f32_at(at + 56)],
                weapon: Weapon {
                    gun: bytes[at + 60],
                    flags: bytes[at + 61],
                    cooldown: u16_at(at + 62),
                    raise: u16_at(at + 64),
                    ammo: u16_at(at + 66),
                    reload: u16_at(at + 68),
                    stowed: u16_at(at + 70),
                },
                health: u16_at(at + 72),
            };
        }
        World {
            tick: u32_at(0),
            player: PlayerRecord {
                buttons: u16_at(4),
                presses,
            },
            soldiers: Soldiers::from_rows(rows),
            seed: setup.seed,
            // The authority's part is not in the shared bytes: the stream at its start, no shot and no count down.
            spread: 0,
            shots: [Shot::NONE; MAX_SOLDIERS],
            shot_count: 0,
            down: [ComeBack::NONE; MAX_SOLDIERS],
        }
    }

    /// T-F, C4's half (netcode-architect's restore; S-3 with NONE in the row): copy A runs 30 ticks holding the move
    /// (127, -3) and a real aim, then 30 with no command; copy B is rebuilt from A's shared bytes after tick 30 and runs
    /// the same 30. Their shared bytes are equal at every tick, and B's row holds the move and the aim: the held move
    /// and the held aim live in the state, not outside it. Run again with NONE as the only aim: the row keeps NONE.
    #[test]
    fn a_world_restored_from_its_shared_bytes_runs_on_as_the_original() {
        for aim in [moved().aim, AimCm::NONE] {
            let command = PlayerCommand { aim, ..moved() };
            let mut a = world(3, 0);
            for _ in 0..30 {
                a.step(&[command]);
            }
            let mut bytes = Vec::new();
            a.write_shared_state(&mut bytes);
            let mut b = read_shared(&bytes, &setup(3, 0));
            assert_eq!(b.state_hash(), a.state_hash());
            let (mut bytes_a, mut bytes_b) = (Vec::new(), Vec::new());
            for tick in 31..=60 {
                a.step(&[]);
                b.step(&[]);
                a.write_shared_state(&mut bytes_a);
                b.write_shared_state(&mut bytes_b);
                assert_eq!(bytes_a, bytes_b, "tick {tick}");
            }
            assert_eq!(row(&b, 0), row(&a, 0));
            assert_eq!((row(&b, 0).held_move, row(&b, 0).aim_cm), ([127, -3], aim));
        }
    }

    /// A command holding these buttons and these press counters, no move and no aim.
    fn buttons(held: u16, presses: [u8; BUTTONS]) -> PlayerCommand {
        PlayerCommand {
            buttons: held,
            presses,
            ..PlayerCommand::NONE
        }
    }

    /// The press counters with button `button` at `count`.
    fn counted(button: usize, count: u8) -> [u8; BUTTONS] {
        let mut presses = [0; BUTTONS];
        presses[button] = count;
        presses
    }

    /// Whether this tick began a jump: he stood before it, and after it he is in the air rising.
    fn jumped(before: &Soldier, after: &Soldier) -> bool {
        before.flags & GROUNDED != 0 && after.flags & GROUNDED == 0 && after.velocity.y > 0.0
    }

    /// The jump's rule (rust-reviewer's row 26, J1 to J6; 3B-ONE-PER-TICK): 255 presses in one grounded command make
    /// one jump; a press in the air makes none and none is kept for the landing; Space held jumps again at each
    /// landing; two commands in one tick, each one press more, make one jump; a tap shorter than a tick (a press, the
    /// button no longer held) makes one jump; and on a tick with no command a held Space still jumps at a landing (the
    /// record keeps the held bit: J6, block 19's Q4).
    #[test]
    fn the_jump_takes_at_most_one_press_a_tick_and_only_standing() {
        let space = 1 << BUTTON_JUMP;
        let count_jumps = |world: &mut World, ticks: &[&[PlayerCommand]]| {
            let mut jumps = Vec::new();
            for (at, commands) in ticks.iter().enumerate() {
                let before = row(world, 0);
                world.step(commands);
                if jumped(&before, &row(world, 0)) {
                    jumps.push(at);
                }
            }
            jumps
        };
        // J1: 255 presses in one command, then nothing: one jump, on that tick.
        let mut world = world(0, 0);
        let mut ticks: Vec<&[PlayerCommand]> = vec![&[]; 90];
        let many = [buttons(0, counted(BUTTON_JUMP, 255))];
        ticks[0] = &many;
        assert_eq!(count_jumps(&mut world, &ticks), vec![0]);
        // J2: a jump, then a press while he is in the air (tick 5): no second jump, at the landing or after.
        let mut world = self::world(0, 0);
        let first = [buttons(0, counted(BUTTON_JUMP, 1))];
        let in_air = [buttons(0, counted(BUTTON_JUMP, 2))];
        let mut ticks: Vec<&[PlayerCommand]> = vec![&[]; 90];
        ticks[0] = &first;
        ticks[5] = &in_air;
        assert_eq!(count_jumps(&mut world, &ticks), vec![0]);
        // J3: Space held: a jump at each landing.
        let mut world = self::world(0, 0);
        let held = [buttons(space, [0; BUTTONS])];
        let ticks: Vec<&[PlayerCommand]> = vec![&held; 120];
        let jumps = count_jumps(&mut world, &ticks);
        assert!(jumps.len() >= 3 && jumps[0] == 0, "{jumps:?}");
        // J4: two commands in one tick, each one press more: one jump.
        let mut world = self::world(0, 0);
        let two = [
            buttons(0, counted(BUTTON_JUMP, 1)),
            buttons(0, counted(BUTTON_JUMP, 2)),
        ];
        let mut ticks: Vec<&[PlayerCommand]> = vec![&[]; 90];
        ticks[0] = &two;
        assert_eq!(count_jumps(&mut world, &ticks), vec![0]);
        // J5: a tap shorter than a tick: the press counted, the button no longer held.
        let mut world = self::world(0, 0);
        let tap = [buttons(0, counted(BUTTON_JUMP, 1))];
        let mut ticks: Vec<&[PlayerCommand]> = vec![&[]; 90];
        ticks[0] = &tap;
        assert_eq!(count_jumps(&mut world, &ticks), vec![0]);
        // J6: Space held in the last command, then no command at all: he jumps again at each landing.
        let mut world = self::world(0, 0);
        let mut ticks: Vec<&[PlayerCommand]> = vec![&[]; 120];
        ticks[0] = &held;
        let jumps = count_jumps(&mut world, &ticks);
        assert!(jumps.len() >= 3 && jumps[0] == 0, "{jumps:?}");
    }

    /// The sights rule through the fold (4d; rust-reviewer's read, test 7): his row's `AIMING` is set on exactly the
    /// ticks whose record holds the aiming button, a tick with no command among them (the record keeps the held bit).
    /// Standing still, two worlds that differ only in that button differ in the shared hash on exactly those ticks
    /// and agree again after them: aiming alone leaves no trace. Walking, they differ from the first aimed tick on,
    /// for he has walked less far. A press counted on the button aims nothing (the fold reads no press count of
    /// it); of two commands in one tick the newest one's button counts; and with Shift held too he never sprints
    /// until the aiming button is let go, on that very tick.
    #[test]
    fn aiming_is_the_held_button_tick_for_tick_and_the_shared_hash_holds_it() {
        use crate::soldiers::{AIMING, SPRINTING};
        let aim = 1 << BUTTON_AIM;
        let aiming = |world: &World| row(world, 0).flags & AIMING != 0;
        let cases: [(i8, Vec<u16>); 2] = [
            (0, (10..20).chain(30..32).collect()),
            (127, (10..60).collect()),
        ];
        for (move_x, want) in cases {
            let (mut aimed, mut plain) = (world(0, 0), world(0, 0));
            let mut differed = Vec::new();
            for tick in 0..60_u16 {
                // Held in the commands of ticks 10 to 19 and of tick 30; tick 31 has no command at all.
                let held = (10..20).contains(&tick) || tick == 30;
                let command = |buttons: u16| PlayerCommand {
                    buttons,
                    move_x,
                    ..PlayerCommand::NONE
                };
                if tick == 31 {
                    aimed.step(&[]);
                    plain.step(&[]);
                } else {
                    aimed.step(&[command(if held { aim } else { 0 })]);
                    plain.step(&[command(0)]);
                }
                assert_eq!(aiming(&aimed), held || tick == 31, "tick {tick}");
                assert_eq!(aiming(&aimed), aimed.player().buttons & aim != 0);
                assert!(!aiming(&plain), "tick {tick}");
                if aimed.shared_hash() != plain.shared_hash() {
                    differed.push(tick);
                }
            }
            assert_eq!(differed, want, "with the move ({move_x}, 0)");
            // What differs in the end is where he stands, when he walked: he is behind.
            let (behind, ahead) = (row(&aimed, 0).position.x, row(&plain, 0).position.x);
            assert_eq!(behind < ahead, move_x != 0, "{behind} and {ahead}");
        }

        // A press counted on the aiming button, the button itself not held: no aiming, however many presses.
        let mut world = world(0, 0);
        for count in [1, 2, 200] {
            world.step(&[buttons(0, counted(BUTTON_AIM, count))]);
            assert!(!aiming(&world), "{count} presses");
        }
        // Two commands in one tick: the newest one's button is the record's.
        world.step(&[buttons(aim, [0; BUTTONS]), buttons(0, [0; BUTTONS])]);
        assert!(!aiming(&world));
        world.step(&[buttons(0, [0; BUTTONS]), buttons(aim, [0; BUTTONS])]);
        assert!(aiming(&world));

        // Shift and the aiming button with a move: 30 ticks aiming and never a sprint; then the button is let go.
        let mut world = self::world(0, 0);
        let walking = |buttons: u16| PlayerCommand {
            buttons,
            move_x: 127,
            ..PlayerCommand::NONE
        };
        let full = row(&world, 0).stamina;
        for tick in 0..30 {
            world.step(&[walking(aim | 1 << BUTTON_SPRINT)]);
            let flags = row(&world, 0).flags;
            assert_eq!(flags & (AIMING | SPRINTING), AIMING, "tick {tick}");
        }
        assert_eq!(row(&world, 0).stamina, full);
        world.step(&[walking(1 << BUTTON_SPRINT)]);
        assert_eq!(row(&world, 0).flags & (AIMING | SPRINTING), SPRINTING);
        assert!(row(&world, 0).stamina < full);
    }

    /// The test bundle's rules with a gun of his SMG's numbers (`weapon::SMG`): a match that has a gun.
    fn armed() -> &'static Rules {
        static ARMED: std::sync::OnceLock<Rules> = std::sync::OnceLock::new();
        ARMED.get_or_init(|| Rules {
            gun: Some(weapon::SMG),
            ..lent().0.clone()
        })
    }

    /// One tick of a match that has a gun, on the test bundle's static world.
    fn armed_step(world: &mut World, commands: &[PlayerCommand]) {
        world.authority_step(armed(), &lent().1, &mut QueryCounts::default(), commands);
    }

    /// The fire button in the world, read from the weapon's bytes in his row (no shot leaves a trace of its own
    /// yet): a press with no hold fires; 200 presses in one command leave what one press leaves, and 30 commands
    /// each a press more what two leave, the shot and a kept click, never more; the counter's wrap from 255 to 0 is
    /// a press; the button held with no press fires. A shot shows as the gap it starts, the SMG's 216 units.
    #[test]
    fn a_press_or_a_hold_fires_and_many_presses_in_one_tick_are_at_most_two() {
        let fire = 1 << BUTTON_FIRE;
        let after = |ticks: &[Vec<PlayerCommand>]| {
            let mut world = armed_world(0);
            for commands in ticks {
                armed_step(&mut world, commands);
            }
            row(&world, 0).weapon
        };
        // The magazine's 36 rounds, less the shot's.
        let rest = Weapon::loaded(&weapon::SMG);
        let shot = Weapon {
            cooldown: 216,
            ammo: 35,
            ..rest
        };
        let press = |count: u8| buttons(0, counted(BUTTON_FIRE, count));
        assert_eq!(after(&[vec![press(1)]]), shot);
        assert_eq!(after(&[vec![press(200)]]), shot);
        let kept = Weapon {
            flags: weapon::CLICK_KEPT,
            ..shot
        };
        assert_eq!(after(&[(1..=30).map(press).collect()]), kept);
        assert_eq!(after(&[vec![buttons(fire, [0; BUTTONS])]]), shot);
        // Nothing held and nothing pressed: the gun is at rest.
        assert_eq!(after(&[vec![buttons(0, [0; BUTTONS])]]), rest);
        // The wrap: a press at 255, the gap run out over three ticks with no command, then the counter at 0 fires
        // again; with the counter still at 255 nothing does.
        let then = |last: u8| [vec![press(255)], vec![], vec![], vec![], vec![press(last)]];
        assert_eq!(after(&then(0)), Weapon { ammo: 34, ..shot });
        assert_eq!(after(&then(255)), Weapon { ammo: 35, ..rest });
    }

    /// A press in each of two commands every tick (the room catching up at its cap, tick after tick) fires at a
    /// hold's rate: on each of 76 ticks, a magazine less its last round, his gun's timers are the holder's and only the
    /// kept click's bit differs, so both fire the same shots.
    #[test]
    fn two_presses_every_tick_fire_at_a_hold_s_rate() {
        let (mut holds, mut presses) = (armed_world(0), armed_world(0));
        let held = buttons(1 << BUTTON_FIRE, [0; BUTTONS]);
        let (mut count, mut shots, mut kept) = (0_u8, [0_u32; 2], 0_u32);
        for tick in 0..76 {
            let gaps = [&holds, &presses].map(|it| row(it, 0).weapon.cooldown);
            let pair =
                [1, 2].map(|more| buttons(0, counted(BUTTON_FIRE, count.wrapping_add(more))));
            count = count.wrapping_add(2);
            armed_step(&mut holds, &[held]);
            armed_step(&mut presses, &pair);
            let (holder, presser) = (row(&holds, 0).weapon, row(&presses, 0).weapon);
            assert_eq!(
                Weapon {
                    flags: 0,
                    ..presser
                },
                holder,
                "tick {tick}"
            );
            kept += u32::from(presser.flags & weapon::CLICK_KEPT != 0);
            for ((shots, gap), now) in shots.iter_mut().zip(gaps).zip([holder, presser]) {
                *shots += u32::from(now.cooldown > gap);
            }
        }
        // Shot n on tick ceil(216 n / 100): 35 of the 76 ticks. The presser's click is kept on the 41 between, and
        // on tick 0 by its second press.
        assert_eq!((shots, kept), ([35, 35], 42));
    }

    /// A slot with no soldier has no gun to fire: on a map with no spawn, 30 ticks of fire held, a press more in
    /// each and the sprint held move no weapon byte of any row. And a match without a gun (`Rules::take` alone)
    /// moves none either, and its fire button ends no sprint.
    #[test]
    fn an_empty_slot_s_weapon_never_moves_and_a_match_without_a_gun_has_no_trigger() {
        let held = (1 << BUTTON_FIRE) | (1 << BUTTON_SPRINT);
        let command = |count: u8| PlayerCommand {
            move_x: 127,
            ..buttons(held, counted(BUTTON_FIRE, count))
        };
        let mut empty = empty_world(0, 0);
        for count in 1..=30 {
            armed_step(&mut empty, &[command(count)]);
        }
        assert_eq!(empty.player().buttons, held);
        for slot in 0..MAX_SOLDIERS {
            assert_eq!(row(&empty, slot), Soldier::EMPTY, "row {slot}");
        }
        let mut unarmed = world(0, 0);
        for count in 1..=30 {
            unarmed.step(&[command(count)]);
            let his = row(&unarmed, 0);
            assert_eq!(his.weapon, Weapon::NONE);
            assert!(his.flags & SPRINTING != 0, "press {count}");
        }
    }

    /// The sprint's end (his row's sprint flag and the weapon's bytes): the fire button held, a press, or a kept
    /// click turns the sprint off in that very tick, and the gun waits out the sprint's end before its shot. One
    /// tap with the sprint key held holds the sprint off for 6 ticks: the tap's own and the five its kept click
    /// waits; on the next he sprints again.
    #[test]
    fn firing_ends_a_sprint_and_one_tap_holds_it_off_for_six_ticks() {
        let (sprint, fire) = (1 << BUTTON_SPRINT, 1 << BUTTON_FIRE);
        let run = |held: u16, count: u8| PlayerCommand {
            move_x: 127,
            ..buttons(held, counted(BUTTON_FIRE, count))
        };
        // What a tick left: whether he sprints, then the weapon's wait, flags and gap.
        let seen = |world: &World| {
            let his = row(world, 0);
            let Weapon {
                raise,
                flags,
                cooldown,
                ..
            } = his.weapon;
            (his.flags & SPRINTING != 0, raise, flags, cooldown)
        };
        // The tap: ten ticks of sprint, one press on tick 10 with the sprint key held throughout.
        let mut world = armed_world(0);
        let mut ticks = Vec::new();
        for tick in 0..18 {
            armed_step(&mut world, &[run(sprint, u8::from(tick >= 10))]);
            ticks.push(seen(&world));
        }
        assert!(ticks[..10].iter().all(|tick| *tick == (true, 550, 0, 0)));
        let kept = weapon::CLICK_KEPT;
        assert_eq!(
            ticks[10..],
            [
                (false, 450, kept, 0),
                (false, 350, kept, 0),
                (false, 250, kept, 0),
                (false, 150, kept, 0),
                (false, 50, kept, 0),
                // The kept click's shot, 50 units late: the gap is shorter by them.
                (false, 0, 0, 166),
                (true, 550, 0, 66),
                (true, 550, 0, 0),
            ]
        );
        // The button held from tick 5 of a sprint: no sprint on any tick it is held, the first shot on tick 10
        // (five ticks after the sprint's end), and the sprint back on the tick the button is let go.
        let mut world = armed_world(0);
        let mut ticks = Vec::new();
        for tick in 0..16 {
            let held = if (5..14).contains(&tick) {
                sprint | fire
            } else {
                sprint
            };
            armed_step(&mut world, &[run(held, 0)]);
            ticks.push(seen(&world));
        }
        assert!(ticks[..5].iter().all(|tick| *tick == (true, 550, 0, 0)));
        assert!(ticks[5..14].iter().all(|tick| !tick.0), "{ticks:?}");
        assert_eq!(ticks[9], (false, 50, 0, 0));
        assert_eq!(ticks[10], (false, 0, 0, 166));
        assert_eq!(ticks[14], (true, 550, 0, 0));
    }

    /// The fold's fire value, case by case, read where the step is handed it. Each case starts from a record that
    /// holds a press count of 3 and a row that holds the aim A0. A press takes the aim of its own command: [a
    /// press with A1, then the same count with A2] gives A1 while the row holds A2. [Held from before, A1, A2]
    /// gives A2, the row's aim after the whole fold. [No press, then a press with A2] gives A2. [A press with no
    /// real aim] gives the held aim. Two presses in two commands are a press, with the first one's aim, and a
    /// second press; a counter that is where it was after the fold is no press; a slot with no soldier has no aim.
    #[test]
    fn a_press_takes_the_aim_of_its_own_command_and_a_hold_the_aim_after_the_fold() {
        let fire = 1 << BUTTON_FIRE;
        let a0 = AimCm { x: 9, y: 0, z: 9 };
        let a1 = AimCm { x: 1, y: 2, z: 3 };
        let a2 = AimCm { x: -4, y: 5, z: -6 };
        let command = |held: u16, count: u8, aim: AimCm| PlayerCommand {
            aim,
            ..buttons(held, counted(BUTTON_FIRE, count))
        };
        let folded = |before: PlayerCommand, commands: &[PlayerCommand]| {
            let mut world = world(0, 0);
            world.step(&[before]);
            let (_, handed, _) = world.fold(commands);
            (handed, row(&world, 0).aim_cm)
        };
        let value = |held: bool, pressed: bool, aim: AimCm| Fire {
            held,
            pressed,
            again: false,
            aim,
            reload: false,
        };
        // What the case is, the command before it, its commands, the fire value and the row's aim after the fold.
        let cases: [(&str, PlayerCommand, &[PlayerCommand], Fire, AimCm); 7] = [
            (
                "a press with A1, then the same count with A2",
                command(0, 3, a0),
                &[command(fire, 4, a1), command(fire, 4, a2)],
                value(true, true, a1),
                a2,
            ),
            (
                "held from before, A1, A2",
                command(fire, 3, a0),
                &[command(fire, 3, a1), command(fire, 3, a2)],
                value(true, false, a2),
                a2,
            ),
            (
                "no press, then a press with A2",
                command(0, 3, a0),
                &[command(0, 3, a1), command(fire, 4, a2)],
                value(true, true, a2),
                a2,
            ),
            (
                "a press with no real aim",
                command(0, 3, a0),
                &[command(0, 4, AimCm::NONE)],
                value(false, true, a0),
                a0,
            ),
            (
                "two presses in two commands",
                command(0, 3, a0),
                &[command(0, 4, a1), command(0, 5, a2)],
                Fire {
                    again: true,
                    ..value(false, true, a1)
                },
                a2,
            ),
            (
                "a counter that went and came back",
                command(0, 3, a0),
                &[command(0, 4, a1), command(0, 3, a2)],
                value(false, false, a2),
                a2,
            ),
            (
                "no command at all",
                command(fire, 3, a0),
                &[],
                value(true, false, a0),
                a0,
            ),
        ];
        for (what, before, commands, handed, row_aim) in cases {
            assert_eq!(folded(before, commands), (handed, row_aim), "{what}");
        }
        let mut empty = empty_world(0, 0);
        let (_, handed, _) = empty.fold(&[command(fire, 1, a1)]);
        assert_eq!(handed, value(true, true, AimCm::NONE));
    }

    /// The owner's part alone: `weapon::step`, handed the gun's rules, its own state, his row's sprint flag of the
    /// tick and the tick's fire value, leaves the weapon bytes the whole step leaves in his row, tick for tick,
    /// over 3,000 ticks that sprint, hold, tap, reload and stop. It is handed no world and no random stream.
    #[test]
    fn the_weapon_s_step_alone_leaves_the_weapon_bytes_the_whole_step_leaves() {
        let (sprint, fire) = (1 << BUTTON_SPRINT, 1 << BUTTON_FIRE);
        let mut world = armed_world(0);
        let mut alone = Weapon::loaded(&weapon::SMG);
        let mut random = crate::ChaCha8::new(&[3; SEED_BYTES], 0);
        let mut presses = [0_u8; BUTTONS];
        let (mut shots, mut sprinted, mut kept, mut loads) = (0_u32, 0_u32, 0_u32, 0_u32);
        // The reloads a press in the band ended, and those whose one try was used up.
        let (mut hits, mut misses) = (0_u32, 0_u32);
        for tick in 0..3_000_u32 {
            // A tap on one tick in 32: each holds a sprint off for six ticks, so more would leave him no sprint. And
            // the reload button on one in 64.
            let bits = random.next_u32();
            let (tap, reload) = (bits & 0b1_1111 == 0, bits >> 5 & 0b11_1111 == 0);
            presses[BUTTON_FIRE] = presses[BUTTON_FIRE].wrapping_add(u8::from(tap));
            presses[BUTTON_RELOAD] = presses[BUTTON_RELOAD].wrapping_add(u8::from(reload));
            let mut held = 0;
            if tick / 64 % 2 == 0 {
                held |= sprint;
            }
            if tick / 48 % 3 == 2 {
                held |= fire;
            }
            let command = PlayerCommand {
                move_x: 127,
                ..buttons(held, presses)
            };
            armed_step(&mut world, &[command]);
            let his = row(&world, 0);
            let sprinting = his.flags & SPRINTING != 0;
            let handed = Fire {
                held: held & fire != 0,
                pressed: tap,
                again: false,
                aim: AimCm::NONE,
                reload,
            };
            let before = alone;
            let answer = weapon::step(&weapon::SMG, &mut alone, sprinting, handed);
            assert_eq!(alone, his.weapon, "tick {tick}");
            shots += u32::from(answer.is_some());
            sprinted += u32::from(sprinting);
            kept += u32::from(alone.flags & weapon::CLICK_KEPT != 0);
            let (over, tried) = (alone.reload == 0, before.flags & weapon::RELOAD_TRIED != 0);
            loads += u32::from(before.reload > 0 && over);
            hits += u32::from(before.reload > 100 && over);
            misses += u32::from(tried && over);
        }
        // The script did its work: shots, sprinting ticks, ticks with a kept click and reloads, each many times, and some
        // of those hit in the band and some missed.
        assert_eq!((shots, sprinted, kept, loads), (277, 841, 129, 21));
        assert!(hits > 0 && misses > 0, "{hits} hits, {misses} misses");
    }

    /// The weapon's twelve bytes follow the pull, before his health, in their order: the gun (1), the flags (1), the gap
    /// (2), the wait (2), the rounds (2), the reload (2), the rounds of the gun put away (2: none, this match has one). A tap on tick 0 starts a gap of 216; a sprinting tick takes
    /// 100 of it and sets the wait to 550; a second tap, in the wait, is kept: flags 1, the gap at 16, the wait at 450.
    /// The shot leaves 35 rounds of 36, and a press of the reload button then drops the click and sets 5,700.
    #[test]
    fn the_weapon_s_bytes_follow_the_pull() {
        let sprint = 1 << BUTTON_SPRINT;
        let run = |count: u8| PlayerCommand {
            move_x: 127,
            ..buttons(sprint, counted(BUTTON_FIRE, count))
        };
        let mut world = armed_world(0);
        let mut bytes = Vec::new();
        let mut weapon_bytes = |world: &World| {
            world.write_shared_state(&mut bytes);
            <[u8; 12]>::try_from(&bytes[22 + 60..22 + 72]).expect("twelve bytes")
        };
        armed_step(&mut world, &[run(1)]);
        assert_eq!(
            weapon_bytes(&world),
            [0, 0, 216, 0, 0, 0, 35, 0, 0, 0, 0, 0]
        );
        armed_step(&mut world, &[run(1)]);
        assert_eq!(
            weapon_bytes(&world),
            [0, 0, 116, 0, 0x26, 0x02, 35, 0, 0, 0, 0, 0]
        );
        armed_step(&mut world, &[run(2)]);
        assert_eq!(
            weapon_bytes(&world),
            [0, 1, 16, 0, 0xC2, 0x01, 35, 0, 0, 0, 0, 0]
        );
        assert_eq!(
            row(&world, 0).weapon,
            Weapon {
                flags: weapon::CLICK_KEPT,
                cooldown: 16,
                raise: 450,
                ammo: 35,
                ..Weapon::NONE
            }
        );
        let mut presses = counted(BUTTON_FIRE, 2);
        presses[BUTTON_RELOAD] = 1;
        armed_step(&mut world, &[buttons(0, presses)]);
        assert_eq!(
            weapon_bytes(&world),
            [0, 0, 0, 0, 0x5E, 0x01, 35, 0, 0x44, 0x16, 0, 0]
        );
    }

    /// T-F for the weapon (netcode-architect's restore): a kept click and a wait under way live in the state. Copy A
    /// sprints ten ticks and taps on tick 10; copy B is rebuilt from A's shared bytes after tick 12, in the middle
    /// of the wait with the click kept. Both run on with no command, the sprint key held in the record, and are
    /// equal at every tick: the kept click's shot leaves on tick 15 in both, and both sprint again after it.
    #[test]
    fn a_world_restored_in_the_gun_s_wait_fires_the_kept_click_as_the_original() {
        let run = |count: u8| PlayerCommand {
            move_x: 127,
            ..buttons(1 << BUTTON_SPRINT, counted(BUTTON_FIRE, count))
        };
        let mut a = armed_world(3);
        for tick in 0..13 {
            armed_step(&mut a, &[run(u8::from(tick >= 10))]);
        }
        let waiting = Weapon {
            flags: weapon::CLICK_KEPT,
            raise: 250,
            ..Weapon::loaded(&weapon::SMG)
        };
        assert_eq!(row(&a, 0).weapon, waiting);
        let mut bytes = Vec::new();
        a.write_shared_state(&mut bytes);
        let mut b = read_shared(&bytes, &setup(3, 0));
        assert_eq!(b.state_hash(), a.state_hash());
        let (mut bytes_a, mut bytes_b) = (Vec::new(), Vec::new());
        let mut gaps = Vec::new();
        for tick in 13..20 {
            armed_step(&mut a, &[]);
            armed_step(&mut b, &[]);
            a.write_shared_state(&mut bytes_a);
            b.write_shared_state(&mut bytes_b);
            assert_eq!(bytes_a, bytes_b, "tick {tick}");
            gaps.push(row(&b, 0).weapon.cooldown);
        }
        assert_eq!(gaps, [0, 0, 166, 66, 0, 0, 0]);
        assert!(row(&b, 0).flags & SPRINTING != 0);
    }

    /// The reload button in the world: its press counter moved in a tick is one press, whether one command moved it or
    /// two, by one or by many; the button held with no press is none; and the press is not the fire button's. A reload
    /// shows as its 5,700 units.
    #[test]
    fn the_reload_button_s_counter_is_one_press_a_tick() {
        let command = |count: u8| buttons(0, counted(BUTTON_RELOAD, count));
        let shot = buttons(0, counted(BUTTON_FIRE, 1));
        let after = |commands: &[PlayerCommand]| {
            let mut world = armed_world(0);
            armed_step(&mut world, &[shot]);
            let fired = |mut it: PlayerCommand| {
                it.presses[BUTTON_FIRE] = 1;
                it
            };
            let commands: Vec<PlayerCommand> = commands.iter().copied().map(fired).collect();
            armed_step(&mut world, &commands);
            let Weapon { ammo, reload, .. } = row(&world, 0).weapon;
            (ammo, reload)
        };
        for one_press in [
            &[command(1)][..],
            &[command(200)],
            &[command(1), command(2)],
            &[command(1), command(1)],
        ] {
            assert_eq!(after(one_press), (35, 5_700), "{one_press:?}");
        }
        let held = buttons(1 << BUTTON_RELOAD, [0; BUTTONS]);
        for no_press in [&[][..], &[held], &[command(3), command(0)]] {
            assert_eq!(after(no_press), (35, 0), "{no_press:?}");
        }
    }

    /// T-F for the reload: what is left of it, the rounds and the kept click live in the state. Copy A fires a round,
    /// reloads and clicks in the reload's last part; copy B is rebuilt from A's shared bytes in the middle of the
    /// reload. Both are handed the same commands from there and are equal at every tick, to the kept click's shot and past
    /// it.
    #[test]
    fn a_world_restored_in_a_reload_ends_it_as_the_original() {
        let command = |fire: u8, reload: u8| {
            let mut presses = counted(BUTTON_FIRE, fire);
            presses[BUTTON_RELOAD] = reload;
            buttons(0, presses)
        };
        let mut a = armed_world(3);
        armed_step(&mut a, &[command(1, 0)]);
        armed_step(&mut a, &[command(1, 1)]);
        for _ in 0..30 {
            armed_step(&mut a, &[]);
        }
        let halfway = Weapon {
            ammo: 35,
            reload: 2_700,
            ..Weapon::NONE
        };
        assert_eq!(row(&a, 0).weapon, halfway);
        let mut bytes = Vec::new();
        a.write_shared_state(&mut bytes);
        let mut b = read_shared(&bytes, &setup(3, 0));
        let (mut bytes_a, mut bytes_b) = (Vec::new(), Vec::new());
        let mut seen = Vec::new();
        for tick in 1..=30 {
            let commands = [command(1 + u8::from(tick >= 24), 1)];
            armed_step(&mut a, &commands);
            armed_step(&mut b, &commands);
            a.write_shared_state(&mut bytes_a);
            b.write_shared_state(&mut bytes_b);
            assert_eq!(bytes_a, bytes_b, "tick {tick}");
            seen.push((row(&b, 0).weapon.ammo, row(&b, 0).weapon.reload));
        }
        assert_eq!(seen[25], (35, 100));
        assert_eq!(
            seen[26],
            (35, 0),
            "loaded, and the kept click's shot is out"
        );
    }

    /// Who gets a full gun (rules 7 and 8 of the reload's plan): the player's soldier, at the match's start and when he
    /// is stood up again. He cannot fall in play yet, so his return is shown on the soldiers' table alone. A dummy's row
    /// holds no round and starts no reload, whatever he presses; nor does his own in a match without a gun.
    #[test]
    fn the_player_s_soldier_stands_up_with_a_full_gun_and_nobody_else_has_one() {
        let rules = &yard().0;
        let loaded = Weapon::loaded(&weapon::SMG);
        let mut world = yard_world(rules);
        assert_eq!(row(&world, 0).weapon, loaded);
        for count in 1..=100 {
            let mut presses = [count; BUTTONS];
            presses[BUTTON_JUMP] = 0;
            yard_step(&mut world, rules, &[buttons(1 << BUTTON_FIRE, presses)]);
            for slot in 1..MAX_SOLDIERS {
                assert_eq!(row(&world, slot).weapon, Weapon::NONE, "row {slot}");
            }
        }
        assert_ne!(row(&world, 0).weapon, loaded);
        let felled = SoldierId {
            slot: PLAYER_SLOT,
            generation: 1,
        };
        assert!(world.soldiers.despawn(felled));
        let spawn = &yard().2[0];
        stand(&mut world.soldiers, PLAYER_SLOT, spawn, rules, PLAYER_TEAM);
        let back = row(&world, 0);
        assert_eq!((back.generation, back.weapon), (2, loaded));
        assert_eq!(row(&self::world(0, 0), 0).weapon, Weapon::NONE);
    }

    /// The test bundle's rules with its own made gun (0.05 rad of spread from the hip, 0.02 at the sights, 40 m).
    fn made() -> &'static Rules {
        static MADE: std::sync::OnceLock<Rules> = std::sync::OnceLock::new();
        MADE.get_or_init(|| {
            let set = content::load(content::bundle::test_bundle().as_bytes())
                .expect("the test bundle loads");
            let gun = weapon::Gun::take(&set.weapons()[0]).expect("the made gun plays");
            Rules {
                gun: Some(gun),
                ..lent().0.clone()
            }
        })
    }

    /// The shots of `ticks` ticks of fire held on `rules`, with the aiming button held or not, from the start of a
    /// match on `seed`: each tick's shots, in order, with the tick's row and the stream's place after it.
    fn burst(rules: &Rules, seed: u8, ticks: usize, aim: bool) -> Vec<(Shot, Soldier, u64)> {
        let held = (1 << BUTTON_FIRE) | if aim { 1 << BUTTON_AIM } else { 0 };
        let mut world = world_on(rules, seed);
        let mut seen = Vec::new();
        for _ in 0..ticks {
            let statics = &lent().1;
            world.authority_step(
                rules,
                statics,
                &mut QueryCounts::default(),
                &[buttons(held, [0; BUTTONS])],
            );
            for shot in world.shots() {
                seen.push((*shot, row(&world, 0), world.spread));
            }
        }
        seen
    }

    /// Condition 7 of the shot's plan: the shots leave after the push, from where the tick leaves each shooter. A
    /// soldier set 10 cm beside him is pushed apart from him in the tick, so his feet after the tick are not where the
    /// same tick leaves him alone; each shot starts at the gun's height over his feet after the tick, by its bits.
    #[test]
    fn a_shot_leaves_from_where_the_push_leaves_its_shooter() {
        let click = buttons(0, counted(BUTTON_FIRE, 1));
        let (mut alone, mut pushed) = (armed_world(0), armed_world(0));
        let his = row(&pushed, 0);
        let id = pushed
            .soldiers
            .spawn(1, his.position + V3::new(0.1, 0.0, 0.0), his.facing)
            .expect("slot 1 is free");
        if let Some(beside) = pushed.soldiers.resolve_mut(id) {
            beside.flags |= GROUNDED;
        }
        armed_step(&mut alone, &[click]);
        armed_step(&mut pushed, &[click]);
        let bits = |point: V3| point.to_array().map(f32::to_bits);
        assert_ne!(
            bits(row(&pushed, 0).position),
            bits(row(&alone, 0).position),
            "the push moved him"
        );
        for world in [&alone, &pushed] {
            let [shot] = world.shots() else {
                panic!("one shot");
            };
            let feet = row(world, 0).position;
            assert_eq!(bits(shot.start), bits(shot::shot_start(armed(), feet)));
            assert_eq!((shot.slot, shot.generation, shot.gun), (0, 1, 0));
        }
        // The soldier beside him has no player: he fires nothing.
        assert!(pushed.shots().iter().all(|shot| shot.slot == 0));
    }

    /// One word a shot: over a burst the spread stream's place is the count of shots so far, and a tick with no shot
    /// leaves the list empty (it is emptied when a tick starts). With his SMG (no spread) every shot is the unturned
    /// one, `shot::fire`'s with any word.
    #[test]
    fn every_shot_draws_one_word_and_a_tick_without_one_lists_none() {
        let shots = burst(armed(), 0, 60, false);
        assert_eq!(shots.len(), 28);
        for (count, (shot, his, place)) in (1_u64..).zip(&shots) {
            assert_eq!(*place, count);
            let unturned = shot::fire(
                &lent().1,
                &Bodies::NONE,
                armed(),
                &weapon::SMG,
                his.position,
                his.facing,
                his.aim_cm,
                false,
                0,
            );
            assert_eq!(
                (shot.start, shot.end, shot.stop, None),
                unturned,
                "shot {count}"
            );
        }
        let mut world = armed_world(0);
        armed_step(&mut world, &[buttons(1 << BUTTON_FIRE, [0; BUTTONS])]);
        assert_eq!(world.shots().len(), 1);
        armed_step(&mut world, &[buttons(0, [0; BUTTONS])]);
        assert!(world.shots().is_empty());
        assert_eq!(world.spread, 1);
    }

    /// The made gun's spread (0.05 rad from the hip, 0.02 at the sights): each shot is `shot::fire`'s with its own
    /// word of the stream, the hip's spread while he does not aim and the sights' while his row aims; one seed gives
    /// the same shots twice and another seed others; and the spread does turn them, sideways only.
    #[test]
    fn a_made_spread_turns_each_shot_by_its_own_word_and_one_seed_gives_the_same_shots() {
        let gun = made().gun.expect("a gun");
        for aim in [false, true] {
            // Shot n on tick ceil(270 n / 100): 17 in 45 ticks.
            let shots = burst(made(), 5, 45, aim);
            assert_eq!(shots.len(), 17, "aim {aim}");
            let mut words = ChaCha8::new(&counting_seed(5), SPREAD_STREAM);
            let mut turned = 0;
            for (shot, his, _) in &shots {
                assert_eq!(his.flags & AIMING != 0, aim);
                let word = words.next_u32();
                let expected = shot::fire(
                    &lent().1,
                    &Bodies::NONE,
                    made(),
                    &gun,
                    his.position,
                    his.facing,
                    his.aim_cm,
                    aim,
                    word,
                );
                assert_eq!((shot.start, shot.end, shot.stop, None), expected);
                let straight = shot::fire(
                    &lent().1,
                    &Bodies::NONE,
                    made(),
                    &gun,
                    his.position,
                    his.facing,
                    his.aim_cm,
                    aim,
                    1 << 31,
                );
                turned += usize::from(shot.end != straight.1);
                // Sideways only: the turn leaves the shot as high as it would be unturned.
                assert_eq!(
                    shot.end.to_array()[1].to_bits(),
                    straight.1.to_array()[1].to_bits()
                );
            }
            assert_eq!(turned, shots.len(), "every word turned its shot");
            let again = burst(made(), 5, 45, aim);
            assert_eq!(shots, again);
            let other = burst(made(), 6, 45, aim);
            assert_eq!(other.len(), shots.len());
            assert!(other.iter().zip(&shots).all(|(a, b)| a.0.end != b.0.end));
        }
    }

    /// A shot whose cast is refused (no number: here a facing of length 0 with no aim held) draws its word all the
    /// same, before its row is written: the row ends where it starts, stopped by nothing.
    #[test]
    fn a_refused_shot_draws_its_word_and_ends_where_it_starts() {
        let mut world = armed_world(0);
        if let Some(his) = world.soldiers.occupied_mut(PLAYER_SLOT) {
            his.facing = [0.0, 0.0];
        }
        armed_step(&mut world, &[buttons(0, counted(BUTTON_FIRE, 1))]);
        let [shot] = world.shots() else {
            panic!("one shot");
        };
        assert_eq!((shot.stop, shot.start), (shot::STOP_NONE, shot.end));
        assert_eq!(world.spread, 1);
    }

    /// MOVE-AXES (a), the advisor agent's ruling 1: the held move is on the map's ground plane in its own axes,
    /// `move_x` along +x and `move_y` along +z, so (127, 0) walks him along +x alone, (0, 127) along +z alone, and
    /// each negated pair the other way.
    #[test]
    fn the_held_move_is_in_the_map_s_own_axes() {
        for (move_x, move_y, toward) in [
            (127_i8, 0_i8, (1.0_f32, 0.0_f32)),
            (0, 127, (0.0, 1.0)),
            (-127, 0, (-1.0, 0.0)),
            (0, -127, (0.0, -1.0)),
        ] {
            let mut world = world(0, 0);
            let start = row(&world, 0).position;
            let command = PlayerCommand {
                move_x,
                move_y,
                ..PlayerCommand::NONE
            };
            for _ in 0..10 {
                world.step(&[command]);
            }
            let end = row(&world, 0).position;
            let (dx, dz) = (end.x - start.x, end.z - start.z);
            assert!(
                dx * toward.0 > 1.0 && dz == 0.0 || dz * toward.1 > 1.0 && dx == 0.0,
                "({move_x}, {move_y}): ({dx}, {dz})"
            );
            assert!(
                (dx * toward.0 + dz * toward.1) > 1.0,
                "({move_x}, {move_y}): ({dx}, {dz})"
            );
        }
    }

    /// Row 38's direct feed (block 15): a world fed a move longer than 127 directly, (-128, -128), which a room
    /// refuses, caps the wish at length 1, so he never moves faster than his walk.
    #[test]
    fn a_move_fed_past_the_reach_is_capped_at_his_speed() {
        let (rules, _) = lent();
        let mut world = world(0, 0);
        let command = PlayerCommand {
            move_x: -128,
            move_y: -128,
            ..PlayerCommand::NONE
        };
        for _ in 0..60 {
            world.step(&[command]);
            let v = row(&world, 0).velocity;
            assert!(
                (v.x * v.x + v.z * v.z).sqrt() <= rules.walk * (1.0 + 1e-6),
                "{v:?}"
            );
        }
        let v = row(&world, 0).velocity;
        assert!(
            (v.x * v.x + v.z * v.z).sqrt() > rules.walk * 0.99,
            "he walks at his speed: {v:?}"
        );
    }

    /// GROUND T1 (row 23; engine-architect's 5.2): on a map whose bounds start at y 2, a soldier spawned 1 m above
    /// that ground falls and lands at exactly 2; and the known edge (G9), pinned: grounded is set at the spawn and the
    /// jump comes before standing, so the same soldier pressing jump on tick 1 jumps from the air.
    #[test]
    fn the_ground_is_the_bounds_bottom_and_a_spawn_above_it_falls_onto_it() {
        let (rules, _) = lent();
        let map = MapDocument {
            id: "raised".to_owned(),
            bounds: Bounds {
                min: [-20.0, 2.0, -20.0],
                max: [20.0, 30.0, 20.0],
            },
            spawns: vec![Spawn {
                id: "a".to_owned(),
                at: [0.0, 3.0, 0.0],
                facing_deg: 0.0,
            }],
            shapes: Vec::new(),
            regions: Vec::new(),
        };
        let statics = StaticWorld::build(&map).expect("the map builds");
        let spawns = spawn_points(&map);
        for jump in [false, true] {
            let mut world = World::new(&setup(0, 0), rules, &spawns);
            let mut counts = QueryCounts::default();
            let first = if jump {
                vec![buttons(0, counted(BUTTON_JUMP, 1))]
            } else {
                Vec::new()
            };
            world.authority_step(rules, &statics, &mut counts, &first);
            let after = row(&world, 0);
            if jump {
                assert!(
                    after.velocity.y > 0.0 && after.position.y > 3.0,
                    "the tick-1 jump from the air: {after:?}"
                );
            } else {
                assert_eq!(
                    after.flags & GROUNDED,
                    0,
                    "a drop of 1 m is a fall, not a snap"
                );
            }
            for _ in 0..90 {
                world.authority_step(rules, &statics, &mut counts, &[]);
            }
            let end = row(&world, 0);
            assert_eq!(
                (end.position.y, end.flags & GROUNDED),
                (2.0, GROUNDED),
                "jump {jump}"
            );
        }
    }

    /// DIAG-SPEED (b): a move at least as long as the keyboard's diagonal is full length (the four diagonals, the four
    /// straights and a band move that is no diagonal), a shorter one keeps its own length, a move fed past the reach
    /// keeps the step's own cap, and no move inside the reach gives a wish longer than 1 by more than rounding; and a
    /// soldier walking the diagonal for 60 ticks, eased from rest through the step, goes as far as one walking
    /// straight (before the rule he went 0.9 % less far).
    #[test]
    fn a_move_as_long_as_the_keyboard_s_diagonal_is_full_speed() {
        let rounding = 2.0 * f32::EPSILON;
        let length_sq = |m: [i8; 2]| {
            let (x, z) = wish_of(m);
            x * x + z * z
        };
        #[rustfmt::skip]
        let full = [[89, 89], [89, -89], [-89, 89], [-89, -89], [127, 0], [-127, 0], [0, 127], [0, -127], [126, 12]];
        for m in full {
            assert!(
                (length_sq(m) - 1.0).abs() <= rounding,
                "{m:?}: {}",
                length_sq(m)
            );
        }
        assert_eq!(wish_of([89, 88]), (89.0 / 127.0, 88.0 / 127.0));
        assert_eq!(wish_of([127, -3]), (1.0, -3.0 / 127.0));
        let mut widest = 0.0_f32;
        for x in i8::MIN..=i8::MAX {
            for y in i8::MIN..=i8::MAX {
                if !move_in_reach(x, y) {
                    continue;
                }
                let (whole_x, whole_y) = (i32::from(x), i32::from(y));
                let at_full = whole_x * whole_x + whole_y * whole_y >= FULL_MOVE_SQ;
                let off = (length_sq([x, y]) - 1.0).abs();
                assert_eq!(
                    off <= rounding,
                    at_full,
                    "({x}, {y}): length squared {}",
                    length_sq([x, y])
                );
                if at_full && off > widest {
                    widest = off;
                }
            }
        }
        assert!(
            widest <= rounding,
            "the widest full move is {widest:e} off length 1"
        );
        let rules = crate::movement_yard::his();
        let open = crate::movement_yard::world_of(&[]);
        let walk = |m: [i8; 2]| {
            let mut s = crate::movement_yard::Walker::standing(&rules, 0.0, 0.0, 0.0);
            s.instant = false;
            for _ in 0..60 {
                s.tick(&open, &rules, wish_of(m), false);
            }
            (s.x(), s.z())
        };
        let ((dx, dz), (straight, _)) = (walk([89, 89]), walk([127, 0]));
        assert_eq!(dx.to_bits(), dz.to_bits());
        let diagonal = (dx * dx + dz * dz).sqrt();
        assert!(
            (diagonal - straight).abs() <= 1e-5,
            "the diagonal walker went {diagonal} m, the straight one {straight} m"
        );
    }

    /// T-C (row 29): on the test bundle's map, which holds no floating shape, the two HEADROOM-FEET modes (the game's, and
    /// his sandbox's test kept as a switch) give the same hash at every tick of a route that walks, jumps and climbs onto its one box; and Q-1 (row 40): a step lent
    /// a tally of queries near its end gives the same shared hashes as one lent a fresh tally, and never panics.
    #[test]
    fn the_headroom_mode_and_the_query_tally_change_nothing_here() {
        let (rules, statics) = lent();
        let sandbox = rules
            .clone()
            .with_headroom_feet(crate::rules::HeadroomFeet::SandboxTest);
        let (mut a, mut b, mut c) = (world(4, 0), world(4, 0), world(4, 0));
        let (mut counts_a, mut counts_b) = (QueryCounts::default(), QueryCounts::default());
        let mut counts_c = QueryCounts {
            queries: u32::MAX - 5,
            candidates: u32::MAX - 5,
            sweeps: u32::MAX - 5,
            unhandled: 0,
        };
        let mut highest = 0.0_f32;
        for tick in 0..300u16 {
            let command = route(tick);
            a.authority_step(rules, statics, &mut counts_a, &[command]);
            b.authority_step(&sandbox, statics, &mut counts_b, &[command]);
            c.authority_step(rules, statics, &mut counts_c, &[command]);
            assert_eq!(a.state_hash(), b.state_hash(), "T-C, tick {tick}");
            assert_eq!(a.shared_hash(), c.shared_hash(), "Q-1, tick {tick}");
            let soldier = row(&a, 0);
            if soldier.flags & GROUNDED != 0 {
                highest = crate::fmath::max_f32(highest, soldier.position.y);
            }
        }
        assert_eq!(highest, 0.55, "the route stands on the box's top");
        assert!(counts_c.queries < 1000, "the tally wrapped: {counts_c:?}");
    }

    /// A route on the test scene: 45 ticks walking straight up to the 0.55 m box's face (it stands at x 0 to 1, z 0 to
    /// 1; he starts at (0, 0, -5)), then 15 more with Space held (the test text's step is 0.5 m, so the box is a wall to
    /// walk into, and a jump at its face puts him on it), then T-B's scripted commands (moves, aims, presses of every
    /// button). (Until the corner-stall fix the route walked (20, 127): it slid along the face to the box's corner and
    /// was held there, the stall, until the jump; with the stall fixed he rounds the corner, so the route walks at the
    /// face itself.)
    fn route(tick: u16) -> PlayerCommand {
        if tick < 60 {
            let buttons = if tick >= 45 { 1 << BUTTON_JUMP } else { 0 };
            return PlayerCommand {
                buttons,
                move_x: 0,
                move_y: 127,
                ..PlayerCommand::NONE
            };
        }
        let [low, _] = u16::to_le_bytes(tick);
        let mut presses = [0u8; BUTTONS];
        let button = usize::from(low) % BUTTONS;
        presses[button] = low;
        let aim = if u16::is_multiple_of(tick, 3) {
            AimCm::NONE
        } else {
            AimCm {
                x: i16::from(low) - 100,
                y: tick,
                z: 7,
            }
        };
        PlayerCommand {
            buttons: tick,
            presses,
            move_x: (low % 120) as i8,
            move_y: -((low % 90) as i8),
            aim,
        }
    }

    /// S-1 and S-2 under the movement (row 22; rust-reviewer's block 8): walking with no aim yet, his facing keeps
    /// the spawn's bits tick after tick; after a real aim, ticks with NONE keep turning him toward the held aim as he
    /// walks past it.
    #[test]
    fn the_facing_holds_without_an_aim_and_follows_the_held_aim_while_he_walks() {
        let mut world = world(0, 0);
        let spawn = row(&world, 0).facing.map(f32::to_bits);
        let walking = PlayerCommand {
            move_x: 127,
            ..PlayerCommand::NONE
        };
        for _ in 0..30 {
            world.step(&[walking]);
            assert_eq!(row(&world, 0).facing.map(f32::to_bits), spawn);
        }
        let aim = AimCm {
            x: 1_000,
            y: 0,
            z: 0,
        };
        world.step(&[PlayerCommand { aim, ..walking }]);
        let mut turned = Vec::new();
        for _ in 0..60 {
            world.step(&[walking]);
            let soldier = row(&world, 0);
            assert_eq!(soldier.aim_cm, aim);
            let (dx, dz) = (10.0 - soldier.position.x, 0.0 - soldier.position.z);
            let length = (dx * dx + dz * dz).sqrt();
            if length > 0.02 {
                assert_eq!(soldier.facing, [dx / length, dz / length]);
            }
            turned.push(soldier.facing[0]);
        }
        assert!(
            turned.iter().any(|x| *x > 0.0) && turned.iter().any(|x| *x < 0.0),
            "he walked past the aim: {turned:?}"
        );
    }

    /// The close aim under the movement (Mustafa's AIM-CLOSE-WHERE (b); the test table's 0.4 m): walking east
    /// through a held aim he faces it until he is closer than 0.4 m, keeps that facing while he is, on both sides of
    /// it, and turns back toward it once he is 0.4 m past. The row's aim stays the command's all the way: the keep
    /// is where the aim is used, not in what is held.
    #[test]
    fn the_facing_keeps_inside_the_close_aim_and_turns_again_beyond_it() {
        let mut world = world(0, 0);
        let walking = PlayerCommand {
            move_x: 127,
            ..PlayerCommand::NONE
        };
        let aim = AimCm {
            x: 1_000,
            y: 0,
            z: -500,
        };
        world.step(&[PlayerCommand { aim, ..walking }]);
        let (mut toward, mut kept_past, mut back) = (0, 0, 0);
        for _ in 0..70 {
            world.step(&[walking]);
            let soldier = row(&world, 0);
            assert_eq!(soldier.aim_cm, aim);
            let (dx, dz) = (10.0 - soldier.position.x, -5.0 - soldier.position.z);
            let length = (dx * dx + dz * dz).sqrt();
            let east = soldier.facing == [1.0, 0.0];
            if length >= 0.4 && dx < 0.0 {
                assert_eq!(soldier.facing, [-1.0, 0.0], "{length} m past it");
                back += 1;
            } else {
                assert!(east, "{length} m from it, {dx} m to go");
                if dx < 0.0 {
                    kept_past += 1;
                } else {
                    toward += 1;
                }
            }
        }
        assert!(
            toward > 0 && kept_past > 0 && back > 0,
            "{toward} {kept_past} {back}"
        );
    }

    /// His yard for the dummy's tests (made up: no value of the game rests on it): open ground, his spawn `a` at the
    /// origin facing east; `target_near` 10 m east of it and `target_far` 25 m east and 3 m north, both facing west;
    /// and `zz`, which holds no dummy. His SMG, and his dummy's numbers (100 points, 4 s down) on the test table.
    fn yard() -> &'static (Rules, StaticWorld, Vec<SpawnPoint>) {
        static YARD: std::sync::OnceLock<(Rules, StaticWorld, Vec<SpawnPoint>)> =
            std::sync::OnceLock::new();
        YARD.get_or_init(|| {
            let text = r#"{"bounds": {"max": [60, 20, 60], "min": [-60, 0, -60]}, "format": "shamble-map", "id": "yard", "regions": [], "shapes": [], "spawns": [{"at": [0, 0, 0], "facing_deg": 90, "id": "a"}, {"at": [10, 0, 0], "facing_deg": 270, "id": "target_near"}, {"at": [25, 0, 3], "facing_deg": 270, "id": "target_far"}, {"at": [-20, 0, -20], "facing_deg": 0, "id": "zz"}], "version": 1}"#;
            let tree = content::json::parse(text.as_bytes()).expect("a map's text");
            let map = content::map::read(&tree).expect("a map");
            let rules = Rules {
                gun: Some(weapon::SMG),
                targets: crate::soldiers::target_spawns(&map),
                dummy_health: 10_000,
                dummy_down: 12_000,
                ..lent().0.clone()
            };
            let statics = StaticWorld::build(&map).expect("the yard builds");
            (rules, statics, spawn_points(&map))
        })
    }

    /// A match in the yard on `rules`, and one tick of it.
    fn yard_world(rules: &Rules) -> World {
        World::new(&setup(9, 0), rules, &yard().2)
    }

    fn yard_step(world: &mut World, rules: &Rules, commands: &[PlayerCommand]) {
        world.authority_step(rules, &yard().1, &mut QueryCounts::default(), commands);
    }

    /// The fire button held, along his facing (no aim): every shot goes east at the gun's height.
    fn held_fire() -> PlayerCommand {
        buttons(1 << BUTTON_FIRE, [0; BUTTONS])
    }

    /// Fires along his facing until `count` shots met a body, and gives each one's damage and the health it left.
    fn hits(world: &mut World, rules: &Rules, count: usize) -> Vec<(Shot, u16)> {
        let mut seen = Vec::new();
        while seen.len() < count {
            assert!(world.tick() < 200, "{count} hits within 200 ticks");
            yard_step(world, rules, &[held_fire()]);
            for shot in world.shots() {
                if let Some(target) = world.soldiers().resolve(shot.hit) {
                    seen.push((*shot, target.health));
                }
            }
        }
        seen
    }

    /// DUMMY-SPAWN (c) at a match's start (the advisor agent's condition 26): his soldier at the first spawn, then a
    /// dummy at each target spawn in their order, in the slots after his, alive and standing, on their own team, with
    /// full health and stamina; a match alone on the same map has his soldier only.
    #[test]
    fn a_match_with_dummies_stands_one_at_each_target_spawn_on_their_own_team() {
        let rules = &yard().0;
        let world = yard_world(rules);
        let his = row(&world, 0);
        assert_eq!(
            (his.team, his.health, his.position.to_array()),
            (PLAYER_TEAM, 10_000, [0.0; 3])
        );
        for (slot, at) in [(1, [25.0, 0.0, 3.0]), (2, [10.0, 0.0, 0.0])] {
            let dummy = row(&world, slot);
            assert_eq!(
                (dummy.generation, dummy.flags, dummy.team, dummy.health),
                (1, OCCUPIED | ALIVE | GROUNDED, TARGET_TEAM, 10_000),
                "slot {slot}"
            );
            assert_eq!(dummy.position.to_array(), at, "slot {slot}");
            assert_eq!(dummy.facing, crate::fmath::facing_of(270.0), "slot {slot}");
            assert_eq!(dummy.stamina, rules.stamina_full, "slot {slot}");
        }
        assert_eq!(row(&world, 3), Soldier::EMPTY);
        let alone = Rules {
            targets: crate::soldiers::Targets::NONE,
            ..rules.clone()
        };
        assert_eq!(row(&yard_world(&alone), 1), Soldier::EMPTY);
    }

    /// The hit and the fall (the advisor agent's conditions 11 and 12): his shots along his facing meet the near
    /// dummy's side 9.65 m off, each doing 800 hundredths (the 3D distance from its start to the point it hit, under
    /// the falloff's start); twelve leave 400 and the thirteenth fells it: no longer alive, its speed 0, its count down
    /// `come_back`'s at its spawn. From then on his shots pass where it lies. It stands again on the 120th tick after
    /// the one it fell in, not before (4 s, 12,000 units, exactly 120 ticks), as a new generation with full health.
    #[test]
    fn thirteen_hits_fell_a_dummy_which_stands_again_on_the_120th_tick_after() {
        let rules = &yard().0;
        let mut world = yard_world(rules);
        let seen = hits(&mut world, rules, 13);
        for (shot, _) in &seen {
            let near = SoldierId {
                slot: 2,
                generation: 1,
            };
            assert_eq!(
                (shot.stop, shot.hit, shot.damage),
                (shot::STOP_SOLDIER, near, 800)
            );
            let distance = (shot.end - shot.start).length_sq().sqrt();
            assert_eq!(shot.damage, shot::damage_at(&weapon::SMG, distance, 1.0));
            // On the near side of its 0.35 m round, to the f32 arithmetic's few millionths of a metre.
            assert!((shot.end.to_array()[0] - 9.65).abs() < 1e-5, "{shot:?}");
        }
        let left: Vec<u16> = seen.iter().map(|(_, health)| *health).collect();
        assert_eq!(left[11], 400);
        assert_eq!(left[12], 0);
        let felled = row(&world, 2);
        assert_eq!(
            (felled.flags & ALIVE, felled.velocity.to_array()),
            (0, [0.0; 3])
        );
        assert_eq!(
            world.down[2],
            ComeBack {
                down: 12_000,
                at: V3::new(10.0, 0.0, 0.0),
                facing: crate::fmath::facing_of(270.0),
            }
        );
        // The felled are not hit: his next shot runs on to his gun's reach.
        let mut passed = None;
        while passed.is_none() {
            yard_step(&mut world, rules, &[held_fire()]);
            passed = world.shots().first().copied();
        }
        let passed = passed.expect("a shot");
        assert_eq!(
            (passed.stop, passed.hit, passed.damage),
            (shot::STOP_REACH, SoldierId::NONE, 0)
        );
        // Counted from the tick it fell in: the shot after the fall took some ticks, so start the count again from
        // a fall with nothing held after it.
        let mut world = yard_world(rules);
        let _ = hits(&mut world, rules, 13);
        for after in 1..=120 {
            yard_step(&mut world, rules, &[buttons(0, [0; BUTTONS])]);
            let up = row(&world, 2).flags & ALIVE != 0;
            assert_eq!(up, after == 120, "tick {after} after the fall");
            if !up {
                assert_eq!(world.down[2].down, 12_000 - 100 * after, "tick {after}");
            }
        }
        let back = row(&world, 2);
        assert_eq!(
            (back.generation, back.health, back.team),
            (2, 10_000, TARGET_TEAM)
        );
        assert_eq!(back.position.to_array(), [10.0, 0.0, 0.0]);
        assert_eq!(world.down[2], ComeBack::NONE);
    }

    /// The seam's promise (the advisor agent's condition 10): the row a return stands is a fresh one at that spawn in
    /// every field but its generation: the slot's next. And a down time that is no whole number of ticks (150 units,
    /// a tick and a half) stands it on the second tick after the fall.
    #[test]
    fn a_returned_dummy_is_a_fresh_row_but_its_generation_and_a_tick_and_a_half_down_is_two_ticks()
    {
        let rules = &yard().0;
        let mut world = yard_world(rules);
        let _ = hits(&mut world, rules, 13);
        assert_eq!(row(&world, 2).flags & ALIVE, 0);
        world.down[2].down = 100;
        world.count_down(rules);
        let fresh = row(&yard_world(rules), 2);
        let returned = row(&world, 2);
        assert_eq!(returned.generation, fresh.generation + 1);
        assert_eq!(
            Soldier {
                generation: fresh.generation,
                ..returned
            },
            fresh
        );
        let quick = Rules {
            dummy_down: 150,
            ..rules.clone()
        };
        let mut world = yard_world(&quick);
        let _ = hits(&mut world, &quick, 13);
        yard_step(&mut world, &quick, &[]);
        assert_eq!((row(&world, 2).flags & ALIVE, world.down[2].down), (0, 50));
        yard_step(&mut world, &quick, &[]);
        assert_ne!(row(&world, 2).flags & ALIVE, 0);
    }

    /// The yard's rules with both his guns, the SMG in hand.
    fn two_guns() -> Rules {
        Rules {
            second: Some(weapon::RIFLE),
            ..yard().0.clone()
        }
    }

    /// The fire, reload and swap buttons' counts so far, and nothing held.
    fn counts(fire: u8, reload: u8, swap: u8) -> PlayerCommand {
        let mut presses = counted(BUTTON_FIRE, fire);
        presses[BUTTON_RELOAD] = reload;
        presses[BUTTON_SWAP] = swap;
        buttons(0, presses)
    }

    /// He comes back as he started, whatever he carried when he fell: the first gun in hand, both full, no try used.
    #[test]
    fn he_comes_back_with_his_first_gun_in_hand_and_both_full() {
        let rules = &two_guns();
        let mut world = yard_world(rules);
        let fresh = row(&world, 0);
        let his = world.soldiers.occupied_mut(PLAYER_SLOT).expect("him");
        his.flags &= !ALIVE;
        his.weapon = Weapon {
            gun: 1,
            flags: weapon::ALL_FLAGS,
            reload: 4_000,
            ..Weapon::NONE
        };
        world.down[0] = ComeBack {
            down: TICK,
            at: fresh.position,
            facing: fresh.facing,
        };
        world.count_down(rules);
        let generation = fresh.generation + 1;
        assert_eq!(
            row(&world, 0),
            Soldier {
                generation,
                ..fresh
            }
        );
    }

    /// The swap button in the world: he starts with both guns full and the first in hand, and an odd number of presses in
    /// a tick changes it, whichever commands brought them; an even number, or the button only held, does not. In a match
    /// with one gun, and while he is down, a press changes nothing at all.
    #[test]
    fn an_odd_number_of_swap_presses_in_a_tick_changes_his_gun_and_an_even_one_does_not() {
        let rules = &two_guns();
        let both = Weapon {
            stowed: 1,
            ..Weapon::loaded(&weapon::SMG)
        };
        let press = |count: u8| counts(0, 0, count);
        let held = buttons(1 << BUTTON_SWAP, [0; BUTTONS]);
        for (commands, gun) in [
            (&[press(1)][..], 1),
            (&[press(3)], 1),
            (&[press(255)], 1),
            (&[press(1), press(1)], 1),
            (&[press(2), press(3)], 1),
            (&[press(1), press(2)], 0),
            (&[press(200)], 0),
            (&[held], 0),
            (&[], 0),
        ] {
            let mut world = yard_world(rules);
            assert_eq!(row(&world, 0).weapon, both);
            yard_step(&mut world, rules, commands);
            assert_eq!(row(&world, 0).weapon.gun, gun, "{commands:?}");
            // The same record again is no press.
            yard_step(
                &mut world,
                rules,
                commands.last().map_or(&[], core::slice::from_ref),
            );
            assert_eq!(row(&world, 0).weapon.gun, gun, "{commands:?}, again");
        }
        let one = &yard().0;
        let mut world = yard_world(one);
        yard_step(&mut world, one, &[press(1)]);
        assert_eq!(row(&world, 0).weapon, Weapon::loaded(&weapon::SMG));
        let mut world = yard_world(rules);
        if let Some(his) = world.soldiers.occupied_mut(PLAYER_SLOT) {
            his.flags &= !ALIVE;
        }
        yard_step(&mut world, rules, &[press(1)]);
        assert_eq!(row(&world, 0).weapon, both);
    }

    /// The tick of a swap is the old gun's: a shot fired in it is that gun's by its rank and its damage, though his row
    /// holds the other one when the shot leaves; a press in the band fills it before it is put away; and one outside the
    /// band is a miss that waits for him: taken up again, the rifle's reload starts with its try used, and a press in the
    /// band then does nothing.
    #[test]
    fn the_tick_of_a_swap_is_the_old_gun_s_and_a_miss_waits_for_him() {
        let rules = &two_guns();
        let mut world = yard_world(rules);
        let fired = |world: &World| {
            let [shot] = world.shots() else {
                panic!("one shot, not {:?}", world.shots());
            };
            (shot.gun, shot.stop, shot.damage)
        };
        let weapon_of = |world: &World| row(world, 0).weapon;
        yard_step(&mut world, rules, &[counts(1, 0, 1)]);
        assert_eq!(fired(&world), (0, shot::STOP_SOLDIER, 800));
        assert_eq!((weapon_of(&world).gun, weapon_of(&world).stowed), (1, 35));
        for _ in 0..8 {
            yard_step(&mut world, rules, &[counts(1, 0, 1)]);
            assert!(world.shots().is_empty());
        }
        yard_step(&mut world, rules, &[counts(2, 0, 2)]);
        assert_eq!(fired(&world), (1, shot::STOP_SOLDIER, 3_400));
        assert_eq!(row(&world, 2).health, 10_000 - 800 - 3_400);
        let his = weapon_of(&world);
        assert_eq!((his.gun, his.ammo, his.stowed, his.reload), (0, 35, 0, 0));
        // Back to the empty rifle; R on the given tick of its reload, with a swap to the SMG in the same tick.
        for (on, stowed, flags) in [(50, 1, 0), (10, 0, weapon::STOWED_TRIED)] {
            let mut world = world_after(&world, rules, on);
            yard_step(&mut world, rules, &[counts(2, 1, 4)]);
            let his = weapon_of(&world);
            assert_eq!((his.gun, his.stowed, his.flags), (0, stowed, flags), "{on}");
            // And back: loaded after the hit; after the miss a whole reload, the press in its band without effect.
            yard_step(&mut world, rules, &[counts(2, 1, 5)]);
            let mut loaded_after = 0;
            while weapon_of(&world).ammo == 0 {
                loaded_after += 1;
                let reload = 1 + u8::from(loaded_after >= 50);
                yard_step(&mut world, rules, &[counts(2, reload, 5)]);
            }
            assert_eq!(loaded_after, if stowed == 1 { 0 } else { 105 }, "{on}");
        }
    }

    /// `world` (both guns, two shots and two swaps in) with a third swap, to the rifle, and this many ticks after it but one.
    fn world_after(world: &World, rules: &Rules, ticks: u32) -> World {
        let mut bytes = Vec::new();
        world.write_shared_state(&mut bytes);
        let mut copy = read_shared(&bytes, &setup(9, 0));
        for _ in 0..ticks {
            yard_step(&mut copy, rules, &[counts(2, 0, 3)]);
        }
        copy
    }

    /// T-F for the swap: the gun put away, its rounds and its miss live in the state. Copy A misses the rifle's reload
    /// and takes up the SMG; copy B is rebuilt from A's shared bytes in the middle of the wait after it. Both are handed
    /// the same commands, a swap back among them, and are equal at every tick until the rifle has fired again.
    #[test]
    fn a_world_restored_in_the_middle_of_a_swap_runs_on_as_the_original() {
        let rules = &two_guns();
        let mut a = yard_world(rules);
        for (ticks, command) in [
            (10, counts(0, 0, 1)),
            (4, counts(1, 0, 1)),
            (1, counts(1, 1, 1)),
            (3, counts(1, 1, 2)),
        ] {
            for _ in 0..ticks {
                yard_step(&mut a, rules, &[command]);
            }
        }
        let his = row(&a, 0).weapon;
        let waiting = (his.gun, his.flags, his.raise, his.ammo, his.stowed);
        assert_eq!(waiting, (0, weapon::STOWED_TRIED, 350, 36, 0));
        let mut bytes = Vec::new();
        a.write_shared_state(&mut bytes);
        let mut b = read_shared(&bytes, &setup(9, 0));
        let (mut bytes_a, mut bytes_b) = (Vec::new(), Vec::new());
        let mut shots = Vec::new();
        for tick in 0..120 {
            let command = counts(1 + u8::from(tick >= 111), 1, 2 + u8::from(tick >= 5));
            yard_step(&mut a, rules, &[command]);
            yard_step(&mut b, rules, &[command]);
            a.write_shared_state(&mut bytes_a);
            b.write_shared_state(&mut bytes_b);
            assert_eq!(bytes_a, bytes_b, "tick {tick}");
            shots.extend(b.shots().iter().map(|shot| (tick, shot.gun)));
        }
        assert_eq!(shots, [(111, 1)]);
    }

    /// The push and the felled (the advisor agent's condition 15): a felled dummy neither pushes nor is pushed, so his
    /// soldier stood on the spot where it lies stays there, and so does it; when it stands again there, on his very
    /// feet, the push between two soldiers on one spot parts them along x, the lower slot to -x, every number finite.
    #[test]
    fn the_felled_neither_push_nor_are_pushed_and_a_return_on_his_feet_parts_them_finitely() {
        let quick = Rules {
            dummy_down: 150,
            ..yard().0.clone()
        };
        let mut world = yard_world(&quick);
        let _ = hits(&mut world, &quick, 13);
        let spot = V3::new(10.0, 0.0, 0.0);
        if let Some(his) = world.soldiers.occupied_mut(PLAYER_SLOT) {
            his.position = spot;
            his.velocity = V3::new(0.0, 0.0, 0.0);
        }
        yard_step(&mut world, &quick, &[]);
        assert_eq!(row(&world, 2).flags & ALIVE, 0);
        assert_eq!(row(&world, 0).position, spot);
        assert_eq!(row(&world, 2).position, spot);
        yard_step(&mut world, &quick, &[]);
        let (his, it) = (row(&world, 0), row(&world, 2));
        assert_ne!(it.flags & ALIVE, 0);
        for part in his
            .position
            .to_array()
            .into_iter()
            .chain(it.position.to_array())
        {
            assert!(part.is_finite(), "{his:?} {it:?}");
        }
        assert!(
            his.position.x < 10.0 && it.position.x > 10.0,
            "{his:?} {it:?}"
        );
    }
}
