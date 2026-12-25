//! PM-0004-60, the room's half (netcode-architect's H1): nothing a client can put into a movement command brings the
//! room, or the simulation behind it, down. A joined room on the test scene is fed inputs that arrive whole, each
//! carrying the client's newest commands. Every command is made once, by a client that keeps the rules in most
//! fields and breaks them in some, field by field, so that most commands still run and the movement steps on what
//! they hold: its tick near and far, its sequence in order, repeated and out of order, its move every pair of two
//! `i8` in turn, its aim anywhere, any held bit, press counters that jump by up to 255.
//!
//! Held: no panic; one tick a step and a valid snapshot, whose soldier aims exactly when the room's record holds the
//! aiming button and never sprints while he does; every number of the state finite after every step; and for
//! every input the room's counts of what it turns away at the door (a false ack, a command too far ahead, a move
//! past the reach, an aim outside the map) rise by exactly the test's own count of what breaks each rule, the first
//! rule winning in the room's order. The ahead rule is the room's own arithmetic said again (a tick more than
//! `LEAD_MAX_TICKS` after the tick being run); the move's and the aim's are the test's own. The two rules the room
//! applies when a command is due (not newer than the one before, the press pace) are not modelled here: they are
//! seen to come up, and `any_bytes.rs` holds what they protect.
//!
//! The match has his two guns. In every snapshot the weapon record is his row's, field for field, and holds bytes the
//! guns' step can leave; he never sprints while the room's record holds the fire button; no shot leaves on two ticks in
//! a row; and shots of both guns, waits after a sprint, kept clicks and reloads all come up.
//!
//! Mustafa's DEPART-4C b (2026-11-28): 2,000,000 commands per CI run, in the release line; the mark's 10 million are
//! a nightly job's, and the mark stays open in lane 1's status file (PM-0004-60) until that job runs. A debug build
//! makes 20,000. This file holds this one test, so the time cargo prints for it in CI's release line is this run's.

use protocol::codec::{Control, decode_snapshot, encode_control, encode_input};
use protocol::messages::{
    AimPoint, Command, Input, Join, PROTOCOL_VERSION, REDUNDANCY_CAP, SOLDIER_AIMING,
    SOLDIER_SPRINTING, SnapshotAck, ViewTime, WEAPON_CLICK_KEPT, WEAPON_FLAGS, WEAPON_RELOAD_TRIED,
};
use protocol::wrap::press_edges;
use room::{LEAD_MAX_TICKS, Room, RoomCounters};
use sim::collision::StaticWorld;
use sim::rules::Rules;
use sim::soldiers::spawn_points;
use sim::weapon::Gun;
use sim::{
    BUTTON_AIM, BUTTON_FIRE, BUTTON_RELOAD, BUTTON_SWAP, BUTTONS, MatchSetup, PLAYER_SLOT,
    SEED_BYTES, Secret, SpawnPoint, StateSink,
};

const HASH: [u8; 32] = [0xC4; 32];
/// How many commands the run makes. Each is made once; the copies an input carries again are not counted.
const COMMANDS: u64 = if cfg!(debug_assertions) {
    20_000
} else {
    2_000_000
};
/// A match ends after this many commands: a sequence or a tick far ahead that runs, or a large press jump, spoils the
/// rest of its match (what follows is stale, not newer, or waits out the jump), so matches are short and many.
const PER_MATCH: u64 = 400;

/// splitmix64: a fixed stream, so a failure names its command and comes again.
struct Random(u64);

impl Random {
    fn next(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mixed = (self.0 ^ (self.0 >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        let mixed = (mixed ^ (mixed >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        mixed ^ (mixed >> 31)
    }

    fn below(&mut self, bound: u64) -> u64 {
        self.next() % bound
    }

    fn chance(&mut self, per_100: u64) -> bool {
        self.below(100) < per_100
    }

    /// A point of the map's bounds in whole centimetres, the faces included.
    fn inside(&mut self, [low, high]: [[i32; 3]; 2]) -> AimPoint {
        let mut within = |axis: usize| {
            let span = (high[axis] - low[axis]) as u64 + 1;
            low[axis] + self.below(span) as i32
        };
        let (x, y, z) = (within(0), within(1), within(2));
        AimPoint {
            x: x as i16,
            y: y as u16,
            z: z as i16,
        }
    }

    /// The aim of one command: most often one an honest client sends (a point of the map, or "no aim yet"), else any
    /// point an aim's type can hold, a point 1 cm past a face of the map, or the least x with something beside it.
    fn aim(&mut self, held: [[i32; 3]; 2]) -> AimPoint {
        let [low, high] = held;
        match self.below(100) {
            0..=2 => AimPoint {
                x: self.next() as i16,
                y: self.next() as u16,
                z: self.next() as i16,
            },
            3..=5 => {
                let (x, y, z) = match self.below(5) {
                    0 => (low[0] - 1, 0, 0),
                    1 => (high[0] + 1, 0, 0),
                    2 => (0, high[1] + 1, 0),
                    3 => (0, 0, low[2] - 1),
                    _ => (0, 0, high[2] + 1),
                };
                AimPoint {
                    x: x as i16,
                    y: y as u16,
                    z: z as i16,
                }
            }
            6..=8 => AimPoint {
                x: i16::MIN,
                y: 1 + self.below(u64::from(u16::MAX)) as u16,
                z: self.next() as i16,
            },
            9..=29 => AimPoint::NONE,
            _ => self.inside(held),
        }
    }
}

/// The repository's own test scene, his movement table and his two guns, read by the game's loader: the rules, the static
/// world and the spawn table (ranked by id), as a room builds them for a match.
fn constants() -> (Rules, StaticWorld, Vec<SpawnPoint>) {
    let scene = include_bytes!("../../../content/maps/test-scene.json");
    let Ok(content::Document::Map(map)) = content::load_file("maps/test-scene.json", scene) else {
        panic!("the loader takes the test scene");
    };
    let table = include_bytes!("../../../content/movement/soldier.json");
    let Ok(content::Document::Movement(movement)) =
        content::load_file("movement/soldier.json", table)
    else {
        panic!("the loader takes his movement table");
    };
    let gun = |path: &str, table: &[u8]| {
        let Ok(content::Document::Weapon(weapon)) = content::load_file(path, table) else {
            panic!("the loader takes {path}");
        };
        Some(Gun::take(&weapon).expect("his gun plays"))
    };
    let smg = include_bytes!("../../../content/weapons/smg.json");
    let rifle = include_bytes!("../../../content/weapons/rifle.json");
    let rules = Rules {
        gun: gun("weapons/smg.json", smg),
        second: gun("weapons/rifle.json", rifle),
        ..Rules::take(&movement).expect("his table plays")
    };
    let statics = StaticWorld::build(&map).expect("the scene builds");
    (rules, statics, spawn_points(&map))
}

/// Reads the state for a number that is not finite, and keeps the first one's name.
struct Finite(Option<&'static str>);

impl StateSink for Finite {
    fn u16(&mut self, _: &'static str, _: u16) {}

    fn u32(&mut self, _: &'static str, _: u32) {}

    fn f32(&mut self, name: &'static str, value: f32) {
        if self.0.is_none() && !value.is_finite() {
            self.0 = Some(name);
        }
    }

    fn bytes<const N: usize>(&mut self, _: &'static str, _: &[u8; N]) {}

    fn authority(&mut self) {}

    fn secret(&mut self, _: &'static str, _: Secret<'_>) {}
}

/// What the room turns away at the door, in its order: a false ack, then per command too far ahead, a move past the
/// reach, an aim outside the map.
fn at_the_door(counters: &RoomCounters) -> [u32; 4] {
    [
        counters.refused_ack,
        counters.refused_ahead,
        counters.refused_move,
        counters.refused_aim,
    ]
}

/// The test's own count of what an input breaks, as `at_the_door` orders it. `running` is the tick the room runs
/// next; `sent` is the tick of the newest snapshot it has written, if any.
fn broken(input: &Input, running: u64, sent: Option<u32>, held: [[i32; 3]; 2]) -> [u32; 4] {
    let true_ack = |ack: &SnapshotAck| ack.group == 0 && sent.is_some_and(|sent| ack.tick <= sent);
    if !input.acks.iter().all(true_ack) {
        return [1, 0, 0, 0];
    }
    let mut count = [0; 4];
    for command in &input.commands {
        let (x, y) = (i32::from(command.move_x), i32::from(command.move_y));
        let aim = [
            i32::from(command.aim.x),
            i32::from(command.aim.y),
            i32::from(command.aim.z),
        ];
        let [low, high] = held;
        let outside = (0..3).any(|axis| aim[axis] < low[axis] || aim[axis] > high[axis]);
        if u64::from(command.tick) > running + u64::from(LEAD_MAX_TICKS) {
            count[1] += 1;
        } else if x * x + y * y > 127 * 127 {
            count[2] += 1;
        } else if command.aim != AimPoint::NONE && outside {
            count[3] += 1;
        }
    }
    count
}

#[test]
fn two_million_hostile_movement_commands_never_bring_the_room_down() {
    let started = std::time::Instant::now();
    let mut random = Random(0x60);
    let mut join = Vec::new();
    let asked = Control::Join(Join {
        token: Vec::new(),
        protocol_version: PROTOCOL_VERSION,
        content_hash: HASH,
    });
    encode_control(&asked, &mut join).expect("a join has a wire form");
    let (rules, statics, spawns) = constants();
    let held = statics
        .bounds_cm()
        .expect("the test map's bounds hold aims");
    let (mut bytes, mut reply, mut written) = (Vec::new(), Vec::new(), Vec::new());
    let (acks, commands) = (Vec::new(), Vec::new());
    let mut input = Input { acks, commands };
    // What the run made and what the rooms counted, over every match.
    let (mut made, mut fed, mut matches, mut steps) = (0_u64, 0_u64, 0_u32, 0_u64);
    let (mut totals, mut held_bits, mut widest_jump) = ([0_u64; 13], 0_u16, 0_u8);
    // What the movement asked of the static world over the run: its sweeps, and the shapes it found near him.
    let (mut near, mut sweeps) = (0_u64, 0_u64);
    // The snapshots whose soldier aimed down the sights, and those whose soldier sprinted.
    let (mut aimed, mut sprinted) = (0_u64, 0_u64);
    // His guns: the snapshots a shot left in (his weapon's gap rose), a gun each, those in the wait after a sprint, those
    // with a click kept, and those a reload ended in.
    let guns = [&rules.gun, &rules.second].map(|gun| *gun.as_ref().expect("he has two guns"));
    let (mut shots, mut waits, mut kept, mut loads) = ([0_u64; 2], 0_u64, 0_u64, 0_u64);
    while made < COMMANDS {
        // Matches start at 0 and, every other one, short of a multiple of 65,536 ticks: far from the counter's end,
        // where the step stops by design.
        let start_tick = if matches % 2 == 0 {
            0
        } else {
            65_000 + 1_000 * (matches % 500)
        };
        let seed = [3; SEED_BYTES];
        let setup = MatchSetup { seed, start_tick };
        // He starts at the next spawn of the scene (the world puts him at the table's first, so the table is turned):
        // on the street, and before the yard's steps, ledges, thin wall and lane.
        let mut table = spawns.clone();
        table.rotate_left(matches as usize % spawns.len());
        let mut room = Room::new(&setup, HASH, rules.clone(), statics.clone(), &table);
        assert!(room.on_control(&join, &mut reply), "match {matches}");
        assert_eq!(room.counters().joins, 1, "match {matches}");
        // The client: its newest commands, the newest first, and what the next one continues from.
        let mut sent: Vec<Command> = Vec::new();
        let (mut sequence, mut next_tick) = (matches.wrapping_mul(7919) as u16, start_tick);
        let mut presses = [0_u8; BUTTONS];
        let mut newest_snapshot = None;
        // His weapon's gap, its reload and its rank in the snapshot before, and whether a shot left in it.
        let (mut gap, mut reload, mut rank, mut shot_before) = (0_u16, 0_u16, 0_u8, false);
        let end = (made + PER_MATCH).min(COMMANDS);
        while made < end {
            let tick = room.world().tick();
            // A client ahead of the room waits for it; otherwise it sends a little more often than the room steps.
            if next_tick > tick + 4 || !random.chance(55) {
                assert!(
                    room.step(&mut written),
                    "match {matches}: a joined room writes"
                );
                let snapshot = decode_snapshot(&written).expect("a valid snapshot");
                assert_eq!(
                    (snapshot.server_tick, room.world().tick()),
                    (tick + 1, tick + 1),
                    "match {matches}, command {made}"
                );
                newest_snapshot = Some(snapshot.server_tick);
                // The sights rule as the wire carries it: his record aims exactly when the room's record holds the
                // button, any other bit beside it, and an aiming soldier is never a sprinting one.
                let soldier = snapshot.soldier.as_ref().expect("his soldier");
                let flags = soldier.flags;
                let (aiming, sprinting) =
                    (flags & SOLDIER_AIMING != 0, flags & SOLDIER_SPRINTING != 0);
                let held = room.world().player().buttons & (1 << BUTTON_AIM) != 0;
                assert_eq!(aiming, held, "match {matches}, command {made}: aiming");
                assert!(
                    !(aiming && sprinting),
                    "match {matches}, command {made}: he aims and sprints"
                );
                (aimed, sprinted) = (aimed + u64::from(aiming), sprinted + u64::from(sprinting));
                // His gun as the wire carries it: the record is his row's weapon, field for field; its bytes
                // are ones the gun's step can leave; no sprinting tick while the room's record holds the fire
                // button; and never a shot on two ticks in a row (his SMG's gap is 2.16 ticks).
                let wire = &soldier.weapon;
                let his = room.world().soldiers().rows()[usize::from(PLAYER_SLOT)].weapon;
                assert_eq!(
                    (wire.gun, wire.flags, wire.cooldown),
                    (his.gun, his.flags, his.cooldown),
                    "match {matches}, command {made}: the wire's weapon"
                );
                assert_eq!(
                    (wire.raise, wire.ammo, wire.reload, wire.stowed),
                    (his.raise, his.ammo, his.reload, his.stowed),
                    "match {matches}, command {made}: the wire's weapon"
                );
                let gun = guns[usize::from(wire.gun)];
                let other = guns[usize::from(wire.gun ^ 1)];
                assert!(
                    wire.flags & !WEAPON_FLAGS == 0
                        && (wire.flags & WEAPON_RELOAD_TRIED == 0 || wire.reload > 0)
                        && wire.stowed <= other.magazine
                        && wire.cooldown <= u16::max(gun.interval, other.interval)
                        && wire.raise <= gun.raise
                        && wire.ammo <= gun.magazine
                        && wire.reload <= gun.reload
                        && (wire.ammo > 0 || wire.reload > 0),
                    "match {matches}, command {made}: {his:?}"
                );
                let fires = room.world().player().buttons & (1 << BUTTON_FIRE) != 0;
                assert!(
                    !(fires && sprinting),
                    "match {matches}, command {made}: he fires and sprints"
                );
                let shot = wire.cooldown > gap;
                assert!(
                    !(shot && shot_before),
                    "match {matches}, command {made}: two shots in a row"
                );
                // The gun he held as the tick began fired, and a reload is over when that gun is still in his hand.
                loads += u64::from(reload > 0 && wire.reload == 0 && wire.gun == rank);
                shots[usize::from(rank)] += u64::from(shot);
                (gap, reload, shot_before) = (wire.cooldown, wire.reload, shot);
                rank = wire.gun;
                waits += u64::from(wire.raise != 0);
                kept += u64::from(wire.flags & WEAPON_CLICK_KEPT != 0);
                let mut finite = Finite(None);
                room.world().visit(&mut finite);
                assert_eq!(
                    finite.0, None,
                    "match {matches}, command {made}: not finite after tick {tick}"
                );
                steps += 1;
                continue;
            }
            // One new command. Honest first: the next sequence, the next tick, each press counter a press on or not.
            (sequence, next_tick) = (sequence.wrapping_add(1), next_tick.max(tick) + 1);
            let before = presses;
            for count in &mut presses {
                *count = count.wrapping_add(u8::from(random.chance(15)));
            }
            // Three stretches of 512 commands in four press neither the reload button nor the swap's here (the breaking of
            // the rules below still moves them), so that his gun also fires: a press on 15 commands in 100 keeps it
            // reloading, or changing, nearly all the time.
            if (made / 512) % 4 != 0 {
                for button in [BUTTON_RELOAD, BUTTON_SWAP] {
                    presses[button] = before[button];
                }
            }
            // The move: every pair of two `i8` in turn, by an odd step around the 16-bit circle, so that each pair
            // comes once in every 65,536 commands and the pairs past the reach lie spread among the others.
            let [move_x, move_y] = (made as u16).wrapping_mul(40_503).to_le_bytes();
            let mut command = Command {
                tick: next_tick,
                sequence,
                move_x: move_x as i8,
                move_y: move_y as i8,
                buttons: random.next() as u16,
                presses,
                aim: random.aim(held),
                view_time: ViewTime { tick, fraction: 0 },
            };
            // Then what breaks the rules, a field at a time. A tick or a sequence is wrong in this command alone; a
            // press counter that jumped stays where it jumped to, as a counter does.
            match random.below(1_000) {
                // The tick: near the room's, either way; one time in ten anywhere in its 32 bits but the end.
                0..=26 => {
                    command.tick = (tick + random.below(25) as u32).saturating_sub(12);
                }
                27..=29 => command.tick = random.below(u64::from(u32::MAX - 1_000_000)) as u32,
                // The sequence: the one before again, one within 20 either way, and rarely anywhere.
                30..=33 => command.sequence = sequence.wrapping_sub(1),
                34..=38 => {
                    command.sequence = sequence
                        .wrapping_add(random.below(41) as u16)
                        .wrapping_sub(20);
                }
                39 => command.sequence = random.next() as u16,
                // A press counter: a few presses at once, and rarely a jump by up to 255 (three commands in 10,000:
                // the room then turns the client's commands away until the ticks have covered the jump).
                40..=59 => {
                    let button = random.below(BUTTONS as u64) as usize;
                    presses[button] = presses[button].wrapping_add(1 + random.below(3) as u8);
                }
                60 if random.chance(30) => {
                    let button = random.below(BUTTONS as u64) as usize;
                    presses[button] = presses[button].wrapping_add(1 + random.below(255) as u8);
                }
                _ => {}
            }
            command.presses = presses;
            held_bits |= command.buttons;
            for (old, new) in before.into_iter().zip(presses) {
                widest_jump = widest_jump.max(press_edges(old, new));
            }
            sent.truncate(REDUNDANCY_CAP - 1);
            sent.insert(0, command);
            // An input carries the newest command and some of the ones before it, as far back as the wire can say
            // them: each one sequence below, and 1 to 255 ticks before, the command ahead of it. So a command whose
            // tick or sequence is wrong travels as the newest of its input, and is no copy in a later one.
            let follows = |pair: &[Command]| {
                let (newer, older) = (&pair[0], &pair[1]);
                older.sequence == newer.sequence.wrapping_sub(1)
                    && (1..=255).contains(&(i64::from(newer.tick) - i64::from(older.tick)))
            };
            let chain = 1 + sent.windows(2).take_while(|pair| follows(pair)).count();
            let carried = 1 + random.below(chain as u64) as usize;
            input.commands.clear();
            input.commands.extend_from_slice(&sent[..carried]);
            // The ack an honest client sends: the newest snapshot it decoded. One time in a hundred a second one
            // for a snapshot the room has not written yet.
            input.acks.clear();
            input
                .acks
                .extend(newest_snapshot.map(|tick| SnapshotAck { group: 0, tick }));
            if random.chance(1) {
                let tick = newest_snapshot.map_or(tick, |sent| sent + 1 + random.below(4) as u32);
                input.acks.push(SnapshotAck { group: 0, tick });
            }
            encode_input(&input, &mut bytes).expect("eight commands and two acks have a wire form");
            let counters = *room.counters();
            room.on_datagram(&bytes);
            let now = at_the_door(room.counters());
            let rose: Vec<u32> = now
                .iter()
                .zip(at_the_door(&counters))
                .map(|(now, before)| now - before)
                .collect();
            let expected = broken(&input, u64::from(tick) + 1, newest_snapshot, held);
            assert_eq!(rose, expected, "match {matches}, command {made}");
            (made, fed) = (made + 1, fed + carried as u64);
        }
        let counters = room.counters();
        assert_eq!(counters.decode_errors, 0, "match {matches}");
        assert_eq!(counters.snapshots_unwritten, 0, "match {matches}");
        let counted = [
            counters.commands_run,
            counters.late,
            counters.missing,
            counters.refused_ack,
            counters.refused_ahead,
            counters.refused_move,
            counters.refused_aim,
            counters.refused_not_newer,
            counters.refused_presses,
            counters.duplicates,
            counters.stale,
            counters.queue_full,
            counters.snapshots_sent,
        ];
        for (total, count) in totals.iter_mut().zip(counted) {
            *total += u64::from(count);
        }
        let asked = room.query_counts();
        (near, sweeps) = (
            near + u64::from(asked.candidates),
            sweeps + u64::from(asked.sweeps),
        );
        matches += 1;
    }
    let [ran, late, missing, others @ ..] = totals;
    println!(
        "hostile moves: {made} commands made ({fed} fed with their copies) in {matches} matches and {steps} ticks; \
         {ran} ran ({late} late, {missing} sequences missing); false acks, ahead, move, aim, not newer, presses, \
         duplicates, stale, queue full, snapshots {others:?}; the movement swept {sweeps} times and found \
         {near} shapes near him; he aimed in {aimed} snapshots and sprinted in {sprinted}; {shots:?} shots left, a gun each, \
         his gun waited after a sprint in {waits} snapshots, kept a click in {kept} and was loaded {loads} times; {:.1} s",
        started.elapsed().as_secs_f64()
    );
    assert_eq!(made, COMMANDS);
    // Most commands ran, so the movement stepped on what they held; and every count the run is meant to raise came
    // up (a full queue is `any_bytes.rs`'s to raise, by its floods).
    assert!(ran * 2 > made, "{ran} of {made} commands ran");
    assert!(
        sweeps > steps / 2 && near > steps / 40,
        "{sweeps} sweeps and {near} shapes near him in {steps} ticks"
    );
    let [
        acks,
        ahead,
        moves,
        aims,
        not_newer,
        pace,
        duplicates,
        stale,
        _,
        snapshots,
    ] = others;
    let raised = [
        late, missing, acks, ahead, moves, aims, not_newer, pace, duplicates, stale,
    ];
    assert!(raised.iter().all(|count| *count > 0), "{raised:?}");
    assert_eq!(snapshots, steps);
    // Every held bit was sent; and in the full run every move pair was (the walk covers the 65,536 pairs once in
    // every 65,536 commands) and a press counter jumped by 200 or more.
    assert_eq!(held_bits, u16::MAX);
    assert!(cfg!(debug_assertions) || (made >= 65_536 && widest_jump >= 200));
    // The held bits reach the aiming button: he aimed in a good part of the snapshots and not in another, and the
    // sprint aiming takes away is still met beside it.
    assert!(
        aimed > steps / 4 && steps - aimed > steps / 4 && sprinted > steps / 50,
        "he aimed in {aimed} and sprinted in {sprinted} of {steps} snapshots"
    );
    // The held bits and the press counters reach the fire button and the reload's too: shots left in a good part of the
    // snapshots, his gun waited after sprints, clicks were kept, and it was loaded many times.
    assert!(
        shots[0] > steps / 20
            && shots[1] > steps / 2_000
            && waits > steps / 10
            && kept > steps / 20
            && loads > steps / 1_000,
        "{shots:?} shots, {waits} waiting, {kept} with a click kept, {loads} reloads, in {steps} snapshots"
    );
}
