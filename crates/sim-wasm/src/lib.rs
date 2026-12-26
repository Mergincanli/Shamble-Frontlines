//! The wasm-bindgen bindings the Worker loads, and nothing else (ADR 0002 parts 3 and 5): the small control API over
//! local play's one step (`local_match`). The page never calls it. Per tick the Worker's host makes two calls,
//! `input` and `step`; both take and return plain numbers, so neither makes the glue call back into JavaScript. A
//! replay of a recorded match also reads `shared_hash`, one plain number; no live tick does.
//!
//! What crosses this boundary is kept this small on purpose. Mustafa, 2026-11-18, on WB-HEALTH: "Keep what crosses
//! it as small as the plan has it (one type, plain numbers on every tick): that keeps a later move off it cheap."
//! The checks live in plain Rust (`Sim::create`), tested natively; the bindings below are a thin wrapper, because
//! the glue's own types only work inside Wasm.

pub mod local_match;
pub mod panic;

use client_endpoint::post::Post;
use content::weapon::{Weapon, checked};
use local_match::{LocalMatch, loopback};
use sim::collision::{StaticWorld, WorldError};
use sim::rules::{Rules, RulesError};
use sim::soldiers::{spawn_points, target_spawns};
use sim::weapon::{Gun, GunError};
use sim::{MatchSetup, SEED_BYTES, SpawnPoint, TICK_HZ};
use wasm_bindgen::prelude::*;

/// Local play: the client endpoint and a local server in one Worker (ADR 0002 part 6), his soldier alone.
pub const MODE_LOCAL: u32 = 0;

/// Local play with the map's targets (the dummy and the hit; DUMMY-SPAWN (c), a default for his veto): as `MODE_LOCAL`,
/// and a dummy stands at each spawn whose id begins `target_` but his own (the first by byte order), on a team of its own
/// (`sim::soldiers::target_spawns`). A map with no such spawn plays as `MODE_LOCAL` does: this mode refuses nothing that
/// one takes.
pub const MODE_LOCAL_TARGETS: u32 = 1;

/// The map a local match is played on, by its id in the content: the one map the game's content holds so far (the
/// first recording's header names the same id). A mode that names its map comes with a later change-set.
pub const LOCAL_MAP: &str = "test-scene";

/// The gun his soldier starts with, by its id in the content, when the content holds two: rank 0, and the other one is
/// rank 1. By name, never by the files' order: the rifle's file comes before the SMG's. The page reads the content by
/// the same rule (`packages/client/src/app/content.ts`).
pub const START_GUN: &str = "smg";

/// Ticks per second, for the host's readout: the simulation's own build-time constant, asked once.
#[wasm_bindgen]
#[must_use]
pub fn tick_hz() -> u32 {
    TICK_HZ
}

/// Why a `Sim` was not created.
#[derive(Debug, Clone, PartialEq)]
pub enum CreateError {
    /// The seed is not `SEED_BYTES` long; it holds this many bytes.
    SeedLength(usize),
    /// A mode that does not exist yet.
    Mode(u32),
    /// The content bundle is not one the game's loader takes: its refusal, with the file and the place in it.
    Content(content::Error),
    /// The content holds no map with the id `LOCAL_MAP`.
    MapMissing,
    /// The content holds this many movement documents, and a local match plays exactly one: its soldier's.
    Soldier { found: usize },
    /// The content holds this many weapon documents, and a local match plays one or two: its soldier's guns.
    Weapon { found: usize },
    /// The content holds two weapon documents, and neither is `START_GUN`.
    StartGun,
    /// The map makes no static collision world: why.
    World(WorldError),
    /// The movement document makes no rules a match can play: why.
    Rules(RulesError),
    /// The weapon document of this id makes no gun a match can play: why.
    Gun(String, GunError),
    /// More padding than the block writer takes.
    PadBytes(u32),
}

impl CreateError {
    /// The reason in plain words, for the Worker's error message. It never holds the seed.
    #[must_use]
    pub fn message(&self) -> String {
        match self {
            Self::SeedLength(found) => {
                format!("the match seed must be {SEED_BYTES} bytes and is {found}")
            }
            Self::Mode(mode) => {
                format!(
                    "mode {mode} does not exist: only local play ({MODE_LOCAL}) and local play with the \
                     map's targets ({MODE_LOCAL_TARGETS})"
                )
            }
            // The loader's own sentence, whole: it begins "the content is refused: " and is at most 512 bytes.
            Self::Content(error) => error.message(),
            Self::MapMissing => {
                format!(
                    "the content holds no map \"{LOCAL_MAP}\", the map a local match is played on"
                )
            }
            Self::Soldier { found } => {
                format!(
                    "the content holds {found} movement documents, and a local match plays exactly one, its soldier's"
                )
            }
            Self::Weapon { found } => {
                format!(
                    "the content holds {found} weapon documents, and a local match plays one or two, its soldier's guns"
                )
            }
            Self::StartGun => {
                format!(
                    "the content holds two weapon documents and neither is \"{START_GUN}\", the gun his soldier starts with"
                )
            }
            Self::World(error) => {
                format!(
                    "the map \"{LOCAL_MAP}\" makes no collision world: {}",
                    error.message()
                )
            }
            Self::Rules(error) => {
                format!(
                    "the content's movement document makes no rules a match can play: {}",
                    error.message()
                )
            }
            Self::Gun(id, error) => {
                format!(
                    "the content's weapon \"{id}\" makes no gun a match can play: {}",
                    error.message()
                )
            }
            Self::PadBytes(pad) => {
                format!("{pad} bytes of block padding is above the writer's cap")
            }
        }
    }
}

/// The weapon documents of the match's guns, by rank.
type Documents = [Option<Weapon>; 2];

/// What a local match is made of, from the content the loader took, each once and checked in this order: its map
/// (`LOCAL_MAP`), its one movement document, its one or two weapon documents (`guns`), the map's static collision
/// world, the movement document's rules, the weapon documents' guns, and the map's spawn table; with `targets`, the map's
/// target spawns (`MODE_LOCAL_TARGETS`), which refuse nothing. A mode that names its soldier comes with the change-set
/// that brings a second movement document, as one that names its map does. None of it is the match's state: the world's
/// start reads the rules and the table, the room keeps the static world, and the match's rules carry its guns and its
/// targets.
///
/// The guns' documents come back too, by rank: a development build's gun panel tunes them (`Sim::tune_gun`).
fn local_constants(
    set: &content::ContentSet,
    targets: bool,
) -> Result<(Rules, StaticWorld, Vec<SpawnPoint>, Documents), CreateError> {
    let map = set.map(LOCAL_MAP).ok_or(CreateError::MapMissing)?;
    let [movement] = set.movements() else {
        let found = set.movements().len();
        return Err(CreateError::Soldier { found });
    };
    let (weapon, second) = guns(set.weapons())?;
    let statics = StaticWorld::build(map).map_err(CreateError::World)?;
    let rules = Rules::take(movement).map_err(CreateError::Rules)?;
    let take =
        |weapon: &Weapon| Gun::take(weapon).map_err(|why| CreateError::Gun(weapon.id.clone(), why));
    let rules = Rules {
        gun: Some(take(weapon)?),
        second: second.map(take).transpose()?,
        targets: if targets {
            target_spawns(map)
        } else {
            rules.targets
        },
        ..rules
    };
    let documents = [Some(weapon.clone()), second.cloned()];
    Ok((rules, statics, spawn_points(map), documents))
}

/// His soldier's guns, the one he starts with first: the content's one gun, whatever its name, or its two, of which one
/// is `START_GUN`.
fn guns(weapons: &[Weapon]) -> Result<(&Weapon, Option<&Weapon>), CreateError> {
    match weapons {
        [only] => Ok((only, None)),
        [first, second] if first.id == START_GUN => Ok((first, Some(second))),
        [first, second] if second.id == START_GUN => Ok((second, Some(first))),
        [_, _] => Err(CreateError::StartGun),
        _ => Err(CreateError::Weapon {
            found: weapons.len(),
        }),
    }
}

/// One local match in the Worker. Its state is the local match's (`local_match`): the client endpoint, the local
/// server and the loopback between them; this type is the bindings around it.
#[wasm_bindgen]
pub struct Sim {
    local: LocalMatch,
    /// The documents of the match's guns by rank, as the content holds them: what `tune_gun` puts its four numbers into.
    weapons: Documents,
}

impl Sim {
    /// Checks what the host passed and builds the match at tick 0, its join already on its way. The block is whole
    /// from the start; the host's first `rebase` says when the first tick is due. `bundle` is the match's content
    /// (`content.json`): it crosses once, here, and the game's own loader judges it. No call swaps it mid-match; the
    /// one thing of it a later call changes is four numbers of a gun, between two steps (`tune_gun`, which a
    /// development build's gun panel alone calls).
    /// The match is made on the content's map `LOCAL_MAP`, its one movement document and its one or two weapon documents
    /// (`local_constants`): the room
    /// keeps the map's static world, whose bounds hold each command's aim (the endpoint casts the cursor's ray against
    /// a copy of it), and the world's start puts his soldier at
    /// the map's first spawn by id with that document's stamina. The content enters the match's state only through that
    /// start; no step reads a rule yet (the movement comes later in change-set 4c).
    ///
    /// # Errors
    /// A seed of the wrong length, a mode that does not exist, a bundle the loader refuses, a bundle without the map,
    /// a bundle without exactly one movement document, a bundle with no weapon document, with more than two or with two
    /// of which neither is `START_GUN`, a map that makes no world, a movement document that makes no rules, a weapon document that makes no gun, or too much padding,
    /// checked in that order.
    pub fn create(
        seed: &[u8],
        mode: u32,
        pad_bytes: u32,
        bundle: &[u8],
    ) -> Result<Self, CreateError> {
        let seed =
            <[u8; SEED_BYTES]>::try_from(seed).map_err(|_| CreateError::SeedLength(seed.len()))?;
        if mode != MODE_LOCAL && mode != MODE_LOCAL_TARGETS {
            return Err(CreateError::Mode(mode));
        }
        let set = content::load(bundle).map_err(CreateError::Content)?;
        let (rules, statics, spawns, weapons) = local_constants(&set, mode == MODE_LOCAL_TARGETS)?;
        let setup = MatchSetup {
            seed,
            start_tick: 0,
        };
        let local = LocalMatch::new(&setup, 0, pad_bytes, loopback(), rules, statics, &spawns);
        local
            .map(|local| Self { local, weapons })
            .ok_or(CreateError::PadBytes(pad_bytes))
    }

    /// The local match, for native tests; the Worker reads only the block.
    #[must_use]
    pub const fn local(&self) -> &LocalMatch {
        &self.local
    }
}

#[wasm_bindgen]
impl Sim {
    /// Creates the match. `seed` is 32 bytes the Worker drew; `mode` is `MODE_LOCAL` (a `u32`: a whole number below
    /// 2^32 arrives as the host passed it, and JavaScript turns anything else into one first, so the host passes the
    /// constant); `pad_bytes` pads the block for the hand-off readings (the game passes 0); `bundle` is the content
    /// the page fetched, which the Worker has already held to its size limit.
    ///
    /// # Errors
    /// As `Sim::create`, as a JavaScript `Error` with the reason in plain words.
    #[wasm_bindgen(constructor)]
    pub fn new(seed: &[u8], mode: u32, pad_bytes: u32, bundle: &[u8]) -> Result<Sim, JsError> {
        Self::create(seed, mode, pad_bytes, bundle).map_err(|error| JsError::new(&error.message()))
    }

    /// Where the block lies in linear memory. The buffer never moves, so the host asks once.
    #[must_use]
    pub fn block_ptr(&self) -> *const u8 {
        self.local.block().as_ptr()
    }

    /// The block's length in bytes; it never changes.
    #[must_use]
    pub fn block_len(&self) -> u32 {
        self.local.block_len()
    }

    /// The page's newest input, once per tick before `step`, as 15 plain numbers: the post's number; the held
    /// buttons in the low 16 bits; the 16 running press counts packed four to a word (button `k` in byte `k % 4` of
    /// word `k / 4`); the move in the low 16 bits of one word (x in bits 0 to 7 and y in bits 8 to 15, each a signed
    /// byte: the wish across the map, held to a length of 127 where it enters); the cursor's ray, in metres:
    /// its origin's x, y and z, then its direction's (six zeros: no ray this post); and the view time of the frame the
    /// ray was made from: the tick of the older of the two blocks it was drawn between, and how far toward the next,
    /// in 65,536ths of a tick (two zeros: none, and the ray is cast among the others as they stand). Any 15 numbers
    /// are taken: nothing here can panic on what the page sent, and six ray numbers of which one is not finite are
    /// counted and aim at nothing. The post handed in last before a step is the one that step uses, whatever its
    /// number: keeping the newest by number is the host's work (`packages/sim-worker/src/host.ts`).
    #[allow(
        clippy::too_many_arguments,
        reason = "one call of plain numbers per tick: the boundary's rule (no object, no buffer)"
    )]
    pub fn input(
        &mut self,
        post: u32,
        held: u32,
        p0: u32,
        p1: u32,
        p2: u32,
        p3: u32,
        movement: u32,
        ox: f32,
        oy: f32,
        oz: f32,
        dx: f32,
        dy: f32,
        dz: f32,
        view_tick: u32,
        view_fraction: u32,
    ) {
        let counts = [p0, p1, p2, p3];
        let ray = [ox, oy, oz, dx, dy, dz];
        let view = [view_tick, view_fraction];
        self.local
            .set_post(Post::from_numbers(post, held, counts, movement, ray, view));
    }

    /// Runs one tick, writes its block, and returns the time (the host's milliseconds) at which the next tick is
    /// due. `now_ms` is the host's time now.
    pub fn step(&mut self, now_ms: f64) -> f64 {
        self.local.step(now_ms)
    }

    /// Drops the time up to `now_ms` (at the start, after a pause, or after a stall longer than one wake may catch
    /// up) and returns when the next tick is due: one tick period later.
    pub fn rebase(&mut self, now_ms: f64) -> f64 {
        self.local.rebase(now_ms)
    }

    /// Puts four numbers into the match's gun of rank `gun` (0 the one he starts with, 1 the second) from the next step on:
    /// the time between two shots and the wait after a sprint or a swap, in seconds, and the two spreads, in radians. Every
    /// other number stays the content's, so the content's own four give back the gun the match began with. Each is held to
    /// the content's own range, and the whole to what a match can play (`Gun::take`): refused as one, with `false`, the
    /// match keeps the gun it has. So is a rank the match has no gun of, before anything else.
    ///
    /// Only a development build's gun panel calls it (his order of 11 December: the gun's numbers tuned live), and only
    /// in local play: no message of the protocol leads here, and no code of a production build calls it.
    pub fn tune_gun(
        &mut self,
        gun: u32,
        fire_interval_s: f64,
        spread_rest_rad: f64,
        spread_rest_ads_rad: f64,
        sprint_to_fire_delay_s: f64,
    ) -> bool {
        let rank = u8::try_from(gun).unwrap_or(u8::MAX);
        let Some(Some(document)) = self.weapons.get(usize::from(rank)) else {
            return false;
        };
        let tuned = Weapon {
            fire_interval_s,
            spread_rest_rad,
            spread_rest_ads_rad,
            sprint_to_fire_delay_s,
            ..document.clone()
        };
        if !checked(&tuned) {
            return false;
        }
        let Ok(gun) = Gun::take(&tuned) else {
            return false;
        };
        self.local.set_gun(rank, gun);
        true
    }

    /// The hash of the shared state as it stands, as one plain number (a JavaScript `BigInt`): what a replay of a
    /// recorded match compares tick by tick, the same natively and in WebAssembly. It covers no byte of the match
    /// seed, changes nothing and hands out no buffer. Only a replay calls it: a live tick stays at its two calls,
    /// `input` and `step`.
    #[must_use]
    pub fn shared_hash(&self) -> u64 {
        self.local.shared_hash()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use client_endpoint::layout::{BLOCK_BYTES, LAYOUT_HASH, section_offset};
    use sim::aim::AimCm;
    use sim::ids::SoldierId;

    const SEED: [u8; SEED_BYTES] = [7; SEED_BYTES];

    /// The test bundle (`content::bundle::test_bundle`): the content every test match here is made on.
    fn bundle() -> Vec<u8> {
        content::bundle::test_bundle().into_bytes()
    }

    /// The six numbers of the buttons, handed in with no move and no ray.
    fn keys(sim: &mut Sim, post: u32, held: u32, [p0, p1, p2, p3]: [u32; 4]) {
        sim.input(
            post, held, p0, p1, p2, p3, 0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0, 0,
        );
    }

    /// The block's words, four bytes each.
    fn words(sim: &Sim) -> Vec<u32> {
        let fours = sim.local().block().as_chunks::<4>().0;
        fours.iter().map(|four| u32::from_le_bytes(*four)).collect()
    }

    /// The first words of a section of the block, found by its name in the layout.
    fn section_words(sim: &Sim, name: &str, count: usize) -> Vec<u32> {
        let start = section_offset(name).expect("the layout names the section") as usize / 4;
        words(sim)[start..start + count].to_vec()
    }

    #[test]
    fn a_new_match_holds_a_valid_block_at_tick_zero() {
        let sim = Sim::create(&SEED, MODE_LOCAL, 0, &bundle()).expect("a good seed and mode");
        assert_eq!((sim.block_len(), BLOCK_BYTES), (4_112, 4_112));
        // The tick, the layout's hash, no soldier and no shot yet; the echo's five words and the link's four, all
        // zero; the owner's soldier, all ones while there is none; and nothing else in the owner's part, in any
        // soldier's row or in any shot's row.
        let head = [&[0, LAYOUT_HASH, 0, 0][..], &[0; 9], &[u32::MAX]].concat();
        let all = words(&sim);
        assert_eq!(all.len(), 1_028);
        assert_eq!(all[..14], head);
        assert!(all[14..].iter().all(|word| *word == 0));
        assert_eq!(sim.block_ptr(), sim.local().block().as_ptr());
        assert_eq!(tick_hz(), 30);
    }

    #[test]
    fn each_step_is_one_tick_in_the_block_and_gives_the_next_due_time() {
        let mut sim = Sim::create(&SEED, MODE_LOCAL, 0, &bundle()).expect("a good seed and mode");
        let place = sim.block_ptr();
        let period = 1000.0 / f64::from(TICK_HZ);
        assert_eq!(sim.rebase(1000.0), 1000.0 + period);
        assert_eq!(sim.step(1000.0 + period), 1000.0 + 2.0 * period);
        assert_eq!(words(&sim)[..2], [1, LAYOUT_HASH]);
        assert_eq!(sim.step(1000.0 + 2.0 * period), 1000.0 + 3.0 * period);
        assert_eq!(words(&sim)[..2], [2, LAYOUT_HASH]);
        assert_eq!(sim.block_ptr(), place);
        // A rebase drops the gap and keeps the tick.
        assert_eq!(sim.rebase(60_000.0), 60_000.0 + period);
        sim.step(60_000.0 + period);
        assert_eq!(words(&sim)[0], 3);
    }

    /// The first six numbers of `input` reach the local server and come back in the block: each button's count in
    /// its own byte, and only the low 16 held bits.
    #[test]
    fn what_the_page_posts_comes_back_in_the_block_s_echo() {
        let mut sim = Sim::create(&SEED, MODE_LOCAL, 0, &bundle()).expect("a good seed and mode");
        sim.step(0.0);
        for button in 0..16u32 {
            // One press of this button, on top of the ones before it, with only its own bit held.
            let pressed = |word: u32| match (button / 4).cmp(&word) {
                std::cmp::Ordering::Greater => 0x0101_0101,
                std::cmp::Ordering::Equal => 0x0101_0101 >> (8 * (3 - button % 4)),
                std::cmp::Ordering::Less => 0,
            };
            let presses = [0, 1, 2, 3].map(pressed);
            keys(&mut sim, button + 1, 0xFFFF_0000 | 1 << button, presses);
            sim.step(0.0);
            let echo = [&[1 << button][..], &presses].concat();
            assert_eq!(section_words(&sim, "echo", 5), echo, "button {button}");
            // Sent and received climb with the ticks, nothing is refused, and the post used is this step's.
            let link = [button + 1, button + 2, 0, button + 1];
            assert_eq!(section_words(&sim, "link", 4), link);
        }
    }

    /// Netcode-architect's T2-9: the other seven numbers of `input` reach the endpoint and, through the real
    /// messages, the local server's soldier. The move's word holds x below y, each with its sign (0x259C is
    /// (-100, 37): the same number the Worker's tests pack); a ray onto the test map's step is his aim, in whole
    /// centimetres; a move past the reach is held to it where it enters, so the room refuses nothing; six ray
    /// numbers of which one is not finite are counted, never cast, and leave his aim; any 13 numbers are taken.
    #[test]
    fn the_move_and_the_ray_reach_the_local_server_s_soldier() {
        let mut sim = Sim::create(&SEED, MODE_LOCAL, 0, &bundle()).expect("a good seed and mode");
        sim.step(0.0);
        let row = |sim: &Sim| sim.local().room().world().soldiers().rows()[0];
        assert_eq!(
            (row(&sim).held_move, row(&sim).aim_cm),
            ([0, 0], AimCm::NONE)
        );
        // Straight down onto the step (x and z from 0 to 1 m, 0.55 m high).
        sim.input(
            1, 0, 0, 0, 0, 0, 0x259C, 0.5, 10.0, 0.25, 0.0, -1.0, 0.0, 0, 0,
        );
        sim.step(0.0);
        let on_the_step = AimCm {
            x: 50,
            y: 55,
            z: 25,
        };
        assert_eq!(
            (row(&sim).held_move, row(&sim).aim_cm),
            ([-100, 37], on_the_step)
        );
        // (-128, -128) with spare bits above it, and a ray past the step onto the floor.
        sim.input(
            2,
            0,
            0,
            0,
            0,
            0,
            0xFFFF_8080,
            3.0,
            10.0,
            -4.0,
            0.0,
            -2.0,
            0.0,
            0,
            0,
        );
        sim.step(0.0);
        let on_the_floor = AimCm {
            x: 300,
            y: 0,
            z: -400,
        };
        assert_eq!(
            (row(&sim).held_move, row(&sim).aim_cm),
            ([-89, -89], on_the_floor)
        );
        // A number that is none in the ray, then the largest numbers there are: no trap, and his aim stays.
        sim.input(
            3,
            0,
            0,
            0,
            0,
            0,
            0,
            3.0,
            f32::NAN,
            -4.0,
            0.0,
            -2.0,
            0.0,
            0,
            0,
        );
        sim.step(0.0);
        let most = u32::MAX;
        sim.input(
            4,
            most,
            most,
            most,
            most,
            most,
            most,
            f32::MAX,
            f32::MAX,
            f32::MAX,
            f32::MIN,
            f32::MIN,
            f32::MIN,
            most,
            most,
        );
        sim.step(0.0);
        assert_eq!(
            (row(&sim).held_move, row(&sim).aim_cm),
            ([-1, -1], on_the_floor)
        );
        let readout = sim.local().endpoint().readout();
        assert_eq!((readout.rays_refused, readout.rays_missed), (1, 1));
        let counters = sim.local().room().counters();
        assert_eq!((counters.refused(), counters.commands_run), (0, 4));
    }

    /// Netcode-architect's S3 through the real messages: after a step the block's row of the player's slot is the
    /// local server's soldier, each float bit for bit, the header counts him, and the owner's part names him by his
    /// row's id and holds his aim in metres. Before the first step the block holds no soldier.
    #[test]
    fn the_block_s_row_is_the_local_server_s_soldier_after_every_step() {
        let mut sim = Sim::create(&SEED, MODE_LOCAL, 0, &bundle()).expect("a good seed and mode");
        assert_eq!(section_words(&sim, "header", 3)[2], 0);
        assert_eq!(section_words(&sim, "own", 1), [u32::MAX]);
        sim.step(0.0);
        for number in 1..=40 {
            // Walking, with a ray down onto the test map's step (its top is 0.55 m up); from post 21 on with the
            // aiming button held (button 6 of the post's held buttons).
            let aiming = number > 20;
            let held = u32::from(aiming) << sim::BUTTON_AIM;
            sim.input(
                number, held, 0, 0, 0, 0, 0x259C, 0.5, 10.0, 0.25, 0.0, -1.0, 0.0, 0, 0,
            );
            sim.step(0.0);
            let room = sim.local().room().world().soldiers().rows()[0];
            let id = SoldierId {
                slot: 0,
                generation: room.generation,
            };
            let row = section_words(&sim, "soldiers", 11);
            let floats = (room
                .position
                .to_array()
                .into_iter()
                .chain(room.velocity.to_array()))
            .chain(room.facing)
            .map(f32::to_bits);
            assert_eq!(row[0], id.to_bits());
            assert_eq!(row[1..9], floats.collect::<Vec<u32>>(), "step {number}");
            // The five flags a row shows (the lock of his sprint, 16, is none of them) and his team; `ready` is 1
            // (he walks, so his gun is up on every tick) and the spare byte 0.
            assert_eq!(row[9].to_le_bytes(), [room.flags & 47, room.team, 1, 0]);
            // His health, the row's last word: the room's.
            assert_eq!(row[10], u32::from(room.health), "step {number}");
            // The row shows "he aims down the sights" (32) from the step that ran the first post that held the
            // button, and the server's echo of the held buttons holds it too.
            assert_eq!(row[9] & 32 != 0, aiming, "step {number}");
            assert_eq!(section_words(&sim, "echo", 1), [held], "step {number}");
            assert_eq!(section_words(&sim, "header", 3)[2], 1);
            let own = section_words(&sim, "own", 5);
            let aim = [0.5_f32, 0.55, 0.25].map(f32::to_bits);
            assert_eq!((own[0], &own[2..]), (id.to_bits(), &aim[..]));
            // The team the join gave, a full bar (he walks, he does not sprint), an aim held, and the first gun.
            assert_eq!(own[1].to_le_bytes(), [0, 255, 2, 0]);
        }
        // He walked: the row is not the spawn's any more.
        let spawn = [0.0_f32, 0.0, -5.0].map(f32::to_bits);
        assert_ne!(section_words(&sim, "soldiers", 4)[1..], spawn);
        // Every other row is zero.
        let rows = section_offset("soldiers").expect("the section") as usize / 4;
        assert!(words(&sim)[rows + 11..].iter().all(|word| *word == 0));
    }

    /// The owner's part shows his rounds, what is left of his reload and its used try as the room holds them, on every
    /// step of a match in which he holds the fire button: the gun runs dry and reloads by itself, the reload button is
    /// pressed too early in the first reload and in the band of the second (the test gun's: 60 rounds, 45 ticks, and
    /// 2,250 to 2,925 units).
    #[test]
    fn the_owner_s_part_shows_his_rounds_and_his_reload_as_the_room_holds_them() {
        let mut sim = Sim::create(&SEED, MODE_LOCAL, 0, &bundle()).expect("a good seed and mode");
        let his = |sim: &Sim| sim.local().room().world().soldiers().rows()[0].weapon;
        sim.step(0.0);
        // How long each reload took, in steps; the presses so far.
        let (mut took, mut under_way, mut presses) = (Vec::new(), 0, 0);
        for number in 1..=480 {
            // In the first reload with 4,100 units left (its fifth tick: too early), in the second with 2,000 left (its
            // 26th: 2,600 units in, inside the band).
            let left = his(&sim).reload;
            presses += u32::from(left == if took.is_empty() { 4_100 } else { 2_000 });
            keys(&mut sim, number, 1 << sim::BUTTON_FIRE, [0, 0, presses, 0]);
            sim.step(0.0);
            let weapon = his(&sim);
            let own = section_words(&sim, "own", 7);
            let shown = [weapon.ammo, weapon.reload].map(u32::from);
            assert_eq!(own[5..], shown, "step {number}");
            let tried = weapon.flags & sim::weapon::RELOAD_TRIED != 0;
            assert_eq!(own[1] >> 16 & 0xFF, u32::from(tried) * 4, "step {number}");
            if weapon.reload > 0 {
                under_way += 1;
            } else if under_way > 0 {
                took.push(under_way);
                under_way = 0;
            }
        }
        assert_eq!((took, presses), (vec![45, 26], 2));
        assert_eq!(sim.local().room().counters().refused(), 0);
    }

    /// The one number a replay reads is the local server's shared hash: two matches whose seeds differ agree on it
    /// tick by tick, and one button held differently makes it differ.
    #[test]
    fn the_shared_hash_is_the_local_server_s_and_covers_no_seed() {
        let mut a = Sim::create(&SEED, MODE_LOCAL, 0, &bundle()).expect("a good seed and mode");
        let mut b =
            Sim::create(&[9; SEED_BYTES], MODE_LOCAL, 0, &bundle()).expect("a good seed and mode");
        let mut held_otherwise =
            Sim::create(&SEED, MODE_LOCAL, 0, &bundle()).expect("a good seed and mode");
        for tick in 0..20u32 {
            let hash = a.shared_hash();
            assert_eq!(hash, b.shared_hash());
            let world = a.local().room().world();
            assert_eq!(hash, world.shared_hash());
            // Button 0 is pressed once per tick; the third match also holds button 4 on the last tick.
            let last = u32::from(tick == 19);
            keys(&mut a, tick + 1, tick % 4, [tick + 1, 0, 0, 0]);
            keys(&mut b, tick + 1, tick % 4, [tick + 1, 0, 0, 0]);
            let held = (tick % 4) | (last << 4);
            keys(&mut held_otherwise, tick + 1, held, [tick + 1, 0, 0, 0]);
            a.step(0.0);
            b.step(0.0);
            held_otherwise.step(0.0);
            assert_eq!(held_otherwise.shared_hash() == a.shared_hash(), tick < 19);
        }
        for sim in [&a, &b, &held_otherwise] {
            assert_eq!(sim.local().room().counters().refused(), 0);
        }
    }

    #[test]
    fn padding_makes_the_block_longer_and_stays_zero() {
        let mut sim =
            Sim::create(&SEED, MODE_LOCAL, 4096, &bundle()).expect("4 KiB of padding is allowed");
        assert_eq!(sim.block_len(), BLOCK_BYTES + 4096);
        keys(&mut sim, 1, 0xFFFF, [u32::MAX; 4]);
        sim.step(0.0);
        sim.step(0.0);
        let padding = &sim.local().block()[BLOCK_BYTES as usize..];
        assert_eq!(padding.len(), 4096);
        assert!(padding.iter().all(|byte| *byte == 0));
    }

    #[test]
    fn a_bad_seed_mode_or_padding_is_refused_with_a_plain_reason() {
        let refused = |seed: &[u8], mode, pad| Sim::create(seed, mode, pad, &bundle()).err();
        assert_eq!(
            refused(&[7; 31], MODE_LOCAL, 0),
            Some(CreateError::SeedLength(31))
        );
        assert_eq!(
            refused(&[7; 33], MODE_LOCAL, 0),
            Some(CreateError::SeedLength(33))
        );
        assert_eq!(
            refused(&[], MODE_LOCAL, 0),
            Some(CreateError::SeedLength(0))
        );
        assert_eq!(refused(&SEED, 2, 0), Some(CreateError::Mode(2)));
        // The mode is compared as the whole number the host passed: 256 and 257 are no local play.
        assert_eq!(refused(&SEED, 256, 0), Some(CreateError::Mode(256)));
        assert_eq!(refused(&SEED, 257, 0), Some(CreateError::Mode(257)));
        assert_eq!(
            refused(&SEED, MODE_LOCAL, u32::MAX),
            Some(CreateError::PadBytes(u32::MAX))
        );
        assert_eq!(
            CreateError::SeedLength(31).message(),
            "the match seed must be 32 bytes and is 31"
        );
        assert!(
            CreateError::Mode(2)
                .message()
                .contains("only local play (0) and local play with the map's targets (1)")
        );
        // No reason quotes the seed's bytes.
        for error in [
            CreateError::SeedLength(31),
            CreateError::Mode(2),
            CreateError::PadBytes(9),
        ] {
            assert!(!error.message().contains("7, 7"));
        }
    }

    /// One spawn of a map file, in the file's own form.
    fn spawn_text(id: &str, at: [i32; 3], facing: i32) -> String {
        let [x, y, z] = at;
        format!(
            "    {{\n      \"at\": [\n        {x},\n        {y},\n        {z}\n      ],\n      \"facing_deg\": \
             {facing},\n      \"id\": \"{id}\"\n    }}"
        )
    }

    /// The test bundle with these spawns in place of its map's one, `a` at (0, 0, -5).
    fn bundle_with_spawns(spawns: &[String]) -> Vec<u8> {
        let one = spawn_text("a", [0, 0, -5], 90);
        let map = content::map::TEST_TEXT.replace(&one, &spawns.join(",\n"));
        assert_ne!(map, content::map::TEST_TEXT);
        content::bundle::write(&[
            ("maps/test-scene.json", &map),
            ("movement/test-soldier.json", content::movement::TEST_TEXT),
            ("weapons/test-smg.json", content::weapon::TEST_TEXT),
        ])
        .into_bytes()
    }

    /// The game's own content: the committed map, soldier and gun.
    fn game_bundle() -> Vec<u8> {
        content::bundle::write(&[
            (
                "maps/test-scene.json",
                include_str!("../../../content/maps/test-scene.json"),
            ),
            (
                "movement/soldier.json",
                include_str!("../../../content/movement/soldier.json"),
            ),
            (
                "weapons/smg.json",
                include_str!("../../../content/weapons/smg.json"),
            ),
        ])
        .into_bytes()
    }

    /// DUMMY-SPAWN (c), a default for his veto: in local play with the map's targets a dummy stands at each `target_`
    /// spawn but his own, slots 1 onward, on the dummies' team, and the block holds every one of them from the first
    /// snapshot; local play alone on the same map holds him alone. The game's own scene holds three: one stands at
    /// `target_yard`, and two walk, one east along the lane and one south across the yard (`sim::walkers`).
    #[test]
    fn local_play_with_the_map_s_targets_holds_a_dummy_at_each_target_spawn() {
        let bundle = bundle_with_spawns(&[
            spawn_text("a", [0, 0, -5], 90),
            spawn_text("target_one", [5, 0, 0], 270),
            spawn_text("target_two", [-5, 0, 5], 90),
        ]);
        let period = 1000.0 / f64::from(TICK_HZ);
        let first_block = |mode: u32, bundle: &[u8]| {
            let mut sim =
                Sim::create(&SEED, mode, 0, bundle).expect("a good seed, mode and bundle");
            sim.rebase(1000.0);
            sim.step(1000.0 + period);
            sim
        };
        let alone = first_block(MODE_LOCAL, &bundle);
        assert_eq!(section_words(&alone, "header", 3)[2], 1);
        let with = first_block(MODE_LOCAL_TARGETS, &bundle);
        assert_eq!(section_words(&with, "header", 3)[2], 3);
        let rows = with.local().room().world().soldiers().rows();
        for (slot, at) in [(1_usize, [5.0_f32, 0.0, 0.0]), (2, [-5.0, 0.0, 5.0])] {
            let row = rows[slot];
            assert_eq!(row.position.to_array(), at, "{slot}");
            assert_eq!(
                (row.team, row.flags & sim::soldiers::ALIVE),
                (sim::soldiers::TARGET_TEAM, sim::soldiers::ALIVE)
            );
        }
        let game = first_block(MODE_LOCAL_TARGETS, &game_bundle());
        assert_eq!(section_words(&game, "header", 3)[2], 4);
        let rows = game.local().room().world().soldiers().rows();
        assert_eq!(rows[1].position.to_array(), [22.0, 0.0, 1.0]);
        let ways = [1, 2, 3].map(|slot| rows[slot].held_move);
        assert_eq!(ways, [[0, 0], [127, 0], [0, 127]]);
    }

    /// Local play with the map's targets refuses nothing local play takes, and takes nothing it refuses (the level
    /// tool's check runs local play alone): over the game's own content, the test bundle, maps with target spawns, a map
    /// whose only spawn is a target (his own: no dummy), and bundles the checks refuse.
    #[test]
    fn local_play_with_the_map_s_targets_refuses_nothing_local_play_takes() {
        let only_target = bundle_with_spawns(&[spawn_text("target_a", [0, 0, -5], 90)]);
        let mapless =
            content::bundle::write(&[("movement/test-soldier.json", content::movement::TEST_TEXT)]);
        let bundles = [
            game_bundle(),
            bundle(),
            bundle_with_spawns(&[
                spawn_text("a", [0, 0, -5], 90),
                spawn_text("target_one", [5, 0, 0], 270),
            ]),
            only_target.clone(),
            b"{}".to_vec(),
            mapless.into_bytes(),
        ];
        for bundle in &bundles {
            let outcome = |mode| Sim::create(&SEED, mode, 0, bundle).err();
            assert_eq!(outcome(MODE_LOCAL_TARGETS), outcome(MODE_LOCAL));
        }
        let alone = Sim::create(&SEED, MODE_LOCAL_TARGETS, 0, &only_target).expect("it plays");
        let rows = alone.local().room().world().soldiers().rows();
        assert_eq!(
            rows.iter()
                .filter(|row| row.flags & sim::soldiers::OCCUPIED != 0)
                .count(),
            1
        );
    }

    /// The content crosses here once, and the game's own loader judges it: a bundle it refuses makes no match, and
    /// the reason is the loader's own sentence, with the file and the place in it.
    #[test]
    fn a_bundle_the_loader_refuses_makes_no_match_and_says_the_loader_s_words() {
        let refused = |bundle: &[u8]| Sim::create(&SEED, MODE_LOCAL, 0, bundle).err();
        for bundle in [&b""[..], b"{}", b"not a bundle", &[0xff, 0xfe]] {
            let error = refused(bundle).expect("refused");
            let CreateError::Content(why) = &error else {
                panic!("{error:?}");
            };
            assert_eq!(error.message(), why.message());
            assert!(error.message().starts_with("the content is refused: "));
        }
        // A movement file that is not in canonical form, inside a bundle the writer made: named by its file.
        let text = content::movement::TEST_TEXT.replace(": 100,", ": 100.0,");
        let unformed = content::bundle::write(&[("movement/test-soldier.json", &text)]);
        let message = refused(unformed.as_bytes()).expect("refused").message();
        assert!(message.contains("movement/test-soldier.json"), "{message}");
        assert!(refused(&bundle()).is_none());
    }

    /// The ten checks run in a fixed order, seed, mode, content, map, soldier, weapon documents, world, rules, gun,
    /// padding: each case below fails all the ones after its own, and only its own is named. (No map a test makes
    /// here reaches the world's check: the world's own tests make its refusals, and its sentence is held below.)
    #[test]
    fn the_checks_run_in_the_order_seed_mode_content_map_soldier_weapon_rules_gun_padding() {
        let bad = b"{}";
        let first = |seed: &[u8], mode, pad, bundle: &[u8]| {
            Sim::create(seed, mode, pad, bundle)
                .err()
                .map(|error| std::mem::discriminant(&error))
        };
        let kind = |error: CreateError| Some(std::mem::discriminant(&error));
        assert_eq!(
            first(&[7; 31], 2, u32::MAX, bad),
            kind(CreateError::SeedLength(0))
        );
        assert_eq!(first(&SEED, 2, u32::MAX, bad), kind(CreateError::Mode(0)));
        let loaded = content::load(bad).expect_err("refused");
        assert_eq!(
            first(&SEED, MODE_LOCAL, u32::MAX, bad),
            kind(CreateError::Content(loaded))
        );
        // A bundle the loader takes, with no map: the map's check comes before the padding's. (The world's check
        // stands between the two; no map made here reaches it: the world's own tests make its refusals.)
        let mapless =
            content::bundle::write(&[("movement/test-soldier.json", content::movement::TEST_TEXT)]);
        assert_eq!(
            first(&SEED, MODE_LOCAL, u32::MAX, mapless.as_bytes()),
            kind(CreateError::MapMissing)
        );
        // The map with no movement document, and with two of which one makes no rules: the soldier's check comes
        // before the rules' and the padding's.
        let map = ("maps/test-scene.json", content::map::TEST_TEXT);
        let unplayable = content::movement::TEST_TEXT
            .replace("\"jump_reach_m\": 3,", "\"jump_reach_m\": 0.25,")
            .replace("\"test-soldier\"", "\"second\"");
        for files in [
            vec![map],
            vec![
                map,
                ("movement/second.json", unplayable.as_str()),
                ("movement/test-soldier.json", content::movement::TEST_TEXT),
            ],
        ] {
            let bundle = content::bundle::write(&files);
            assert_eq!(
                first(&SEED, MODE_LOCAL, u32::MAX, bundle.as_bytes()),
                kind(CreateError::Soldier { found: 0 })
            );
        }
        // The map and one movement document that makes no rules, with no weapon document and with two of other names: the
        // guns' check comes after the soldier's and before the rules' and the padding's.
        let low =
            content::movement::TEST_TEXT.replace("\"jump_reach_m\": 3,", "\"jump_reach_m\": 0.25,");
        let low = ("movement/test-soldier.json", low.as_str());
        let second_gun = content::weapon::TEST_TEXT.replace("\"test-smg\"", "\"second\"");
        assert_ne!(second_gun, content::weapon::TEST_TEXT);
        let two = vec![
            map,
            low,
            ("weapons/second.json", second_gun.as_str()),
            ("weapons/test-smg.json", content::weapon::TEST_TEXT),
        ];
        for (files, why) in [
            (vec![map, low], CreateError::Weapon { found: 0 }),
            (two, CreateError::StartGun),
        ] {
            let bundle = content::bundle::write(&files);
            assert_eq!(
                first(&SEED, MODE_LOCAL, u32::MAX, bundle.as_bytes()),
                kind(why)
            );
        }
        // With its one gun the same bundle reaches the rules' check, still before the padding's.
        let gun = ("weapons/test-smg.json", content::weapon::TEST_TEXT);
        let with_gun = content::bundle::write(&[map, low, gun]);
        let set = content::load(with_gun.as_bytes()).expect("the loader takes it");
        let why = Rules::take(&set.movements()[0]).expect_err("no rules");
        assert_eq!(
            first(&SEED, MODE_LOCAL, u32::MAX, with_gun.as_bytes()),
            kind(CreateError::Rules(why))
        );
        // A weapon document that makes no gun (an interval under one tick): beside the movement document that makes
        // no rules the rules' check is named, and beside one that plays the gun's check is, before the padding's.
        let fast = content::weapon::TEST_TEXT
            .replace("\"fire_interval_s\": 0.09,", "\"fire_interval_s\": 0.02,");
        assert_ne!(fast, content::weapon::TEST_TEXT);
        let fast = ("weapons/test-smg.json", fast.as_str());
        let neither = content::bundle::write(&[map, low, fast]);
        assert_eq!(
            first(&SEED, MODE_LOCAL, u32::MAX, neither.as_bytes()),
            kind(CreateError::Rules(why))
        );
        let movement = ("movement/test-soldier.json", content::movement::TEST_TEXT);
        let gunless = content::bundle::write(&[map, movement, fast]);
        assert_eq!(
            first(&SEED, MODE_LOCAL, u32::MAX, gunless.as_bytes()),
            kind(CreateError::Gun(
                String::new(),
                GunError::IntervalUnderATick(0)
            ))
        );
        assert_eq!(
            first(&SEED, MODE_LOCAL, u32::MAX, &bundle()),
            kind(CreateError::PadBytes(0))
        );
    }

    /// The match's room holds the static world of the content's map `LOCAL_MAP`: the same world the map builds on its
    /// own, its bounds in whole centimetres included.
    #[test]
    fn the_match_holds_the_static_world_of_the_local_map() {
        let sim = Sim::create(&SEED, MODE_LOCAL, 0, &bundle()).expect("a good seed and mode");
        let set = content::load(&bundle()).expect("the test bundle loads");
        let built =
            StaticWorld::build(set.map(LOCAL_MAP).expect("the test map")).expect("it builds");
        let held = sim.local().room().statics();
        assert_eq!(held.solids().len(), built.solids().len());
        assert_eq!(held.tree_depth(), built.tree_depth());
        assert_eq!(held.tree_bytes(), built.tree_bytes());
        assert_eq!(held.bounds_cm(), built.bounds_cm());
        assert!(!held.solids().is_empty() && held.bounds_cm().is_some());
    }

    /// The match plays the bundle's one movement document: a bundle with none or with two is refused, saying how many
    /// it found; one whose document makes no rules is refused with the rules' own reason.
    #[test]
    fn a_bundle_without_exactly_one_movement_document_or_with_one_that_does_not_play_makes_no_match()
     {
        let map = ("maps/test-scene.json", content::map::TEST_TEXT);
        let movement = ("movement/test-soldier.json", content::movement::TEST_TEXT);
        let second_text = content::movement::TEST_TEXT.replace("\"test-soldier\"", "\"second\"");
        assert_ne!(second_text, content::movement::TEST_TEXT);
        let second = ("movement/second.json", second_text.as_str());
        for (files, found) in [(vec![map], 0), (vec![map, movement, second], 2)] {
            let bundle = content::bundle::write(&files);
            assert!(content::load(bundle.as_bytes()).is_ok(), "{found}");
            let error = Sim::create(&SEED, MODE_LOCAL, 0, bundle.as_bytes()).err();
            assert_eq!(error, Some(CreateError::Soldier { found }));
        }
        assert_eq!(
            CreateError::Soldier { found: 2 }.message(),
            "the content holds 2 movement documents, and a local match plays exactly one, its soldier's"
        );
        // A jump that reaches lower than the step-up: every value inside its range, and no rules.
        let low =
            content::movement::TEST_TEXT.replace("\"jump_reach_m\": 3,", "\"jump_reach_m\": 0.25,");
        assert_ne!(low, content::movement::TEST_TEXT);
        let gun = ("weapons/test-smg.json", content::weapon::TEST_TEXT);
        let bundle = content::bundle::write(&[map, ("movement/test-soldier.json", &low), gun]);
        let set = content::load(bundle.as_bytes()).expect("the loader takes it");
        let why = Rules::take(&set.movements()[0]).expect_err("no rules");
        let error = Sim::create(&SEED, MODE_LOCAL, 0, bundle.as_bytes()).err();
        assert_eq!(error, Some(CreateError::Rules(why)));
        assert_eq!(
            CreateError::Rules(why).message(),
            format!(
                "the content's movement document makes no rules a match can play: {}",
                why.message()
            )
        );
    }

    /// The match plays the bundle's one gun, whatever its name, or its two: the one named `START_GUN` is rank 0 whichever
    /// file comes first, and the other is rank 1, both full when he starts. None, three, or two without that name make no
    /// match, and the refusal says which.
    #[test]
    fn the_guns_are_ranked_by_name_and_none_three_or_two_without_the_first_make_no_match() {
        let map = ("maps/test-scene.json", content::map::TEST_TEXT);
        let movement = ("movement/test-soldier.json", content::movement::TEST_TEXT);
        // The test gun by another name and with a magazine of its own: which gun is which shows in his rounds.
        let named = |name: &str, rounds: u32| {
            let text = content::weapon::TEST_TEXT.replace("\"test-smg\"", &format!("\"{name}\""));
            let other = text.replace("\"magazine\": 60,", &format!("\"magazine\": {rounds},"));
            assert!(text != content::weapon::TEST_TEXT && other != text);
            (format!("weapons/{name}.json"), other)
        };
        let made = |guns: &[(String, String)]| {
            let guns = guns
                .iter()
                .map(|(path, text)| (path.as_str(), text.as_str()));
            let files: Vec<_> = [map, movement].into_iter().chain(guns).collect();
            let bundle = content::bundle::write(&files);
            assert!(content::load(bundle.as_bytes()).is_ok());
            Sim::create(&SEED, MODE_LOCAL, 0, bundle.as_bytes()).map(|mut sim| {
                sim.step(0.0);
                let his = sim.local().room().world().soldiers().rows()[0].weapon;
                (his.gun, his.ammo, his.stowed)
            })
        };
        let (first, late, early) = (named(START_GUN, 36), named("z", 7), named("a", 5));
        assert_eq!(made(&[first.clone(), late.clone()]), Ok((0, 36, 7)));
        assert_eq!(made(&[early.clone(), first.clone()]), Ok((0, 36, 5)));
        assert_eq!(made(core::slice::from_ref(&late)), Ok((0, 7, 0)));
        assert_eq!(made(core::slice::from_ref(&first)), Ok((0, 36, 0)));
        let refused = [
            made(&[]),
            made(&[early.clone(), first, late.clone()]),
            made(&[early, late]),
        ];
        assert_eq!(
            refused.map(|made| made.map_err(|error| error.message())),
            [
                "the content holds 0 weapon documents, and a local match plays one or two, its soldier's guns",
                "the content holds 3 weapon documents, and a local match plays one or two, its soldier's guns",
                "the content holds two weapon documents and neither is \"smg\", the gun his soldier starts with",
            ]
            .map(|text| Err(text.to_owned()))
        );
    }

    /// The match plays the gun of the bundle's one weapon document, through the real messages: the test gun waits
    /// 0.2 s after a sprint, 600 units and the sprint's last tick, so a sprinting tick leaves the wait at 700 in
    /// his row and each tick after the sprint takes 100 of it; and its 0.09 s between shots is 270 units, the gap
    /// a held fire button starts. A weapon document whose every value is inside its range and whose interval is
    /// under one tick makes no match, with the gun's own reason.
    #[test]
    fn the_match_plays_the_gun_of_the_bundle_s_weapon_document() {
        use sim::soldiers::SPRINTING;
        use sim::weapon::Weapon;
        let mut sim = Sim::create(&SEED, MODE_LOCAL, 0, &bundle()).expect("a good seed and mode");
        sim.step(0.0);
        let his = |sim: &Sim| sim.local().room().world().soldiers().rows()[0];
        // A post with these buttons held and the move to the right at full reach.
        let mut post = 0;
        let mut held = |sim: &mut Sim, buttons: u32| {
            post += 1;
            sim.input(
                post, buttons, 0, 0, 0, 0, 0x7F, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0, 0,
            );
            sim.step(0.0);
        };
        for _ in 0..20 {
            held(&mut sim, 1 << sim::BUTTON_SPRINT);
        }
        // The test gun's 60 rounds, nothing waiting.
        let rest = Weapon {
            ammo: 60,
            ..Weapon::NONE
        };
        let sprinting = Weapon { raise: 700, ..rest };
        assert!(his(&sim).flags & SPRINTING != 0);
        assert_eq!(his(&sim).weapon, sprinting);
        // The sprint key let go: the wait runs down from the first tick he does not sprint on.
        let mut waits = Vec::new();
        for _ in 0..12 {
            held(&mut sim, 0);
            if his(&sim).flags & SPRINTING == 0 {
                waits.push(his(&sim).weapon.raise);
            }
        }
        assert_eq!(waits[..8], [600, 500, 400, 300, 200, 100, 0, 0]);
        assert_eq!(his(&sim).weapon, rest);
        // The fire button held: the first shot starts the test gun's gap.
        let mut gaps = Vec::new();
        for _ in 0..6 {
            held(&mut sim, 1 << sim::BUTTON_FIRE);
            gaps.push(his(&sim).weapon.cooldown);
        }
        assert!(gaps.contains(&270), "{gaps:?}");
        assert_eq!(sim.local().room().counters().refused(), 0);

        let map = ("maps/test-scene.json", content::map::TEST_TEXT);
        let movement = ("movement/test-soldier.json", content::movement::TEST_TEXT);
        let fast = content::weapon::TEST_TEXT
            .replace("\"fire_interval_s\": 0.09,", "\"fire_interval_s\": 0.02,");
        let bundle = content::bundle::write(&[map, movement, ("weapons/test-smg.json", &fast)]);
        assert!(content::load(bundle.as_bytes()).is_ok());
        let why = GunError::IntervalUnderATick(60);
        assert_eq!(
            Sim::create(&SEED, MODE_LOCAL, 0, bundle.as_bytes()).err(),
            Some(CreateError::Gun("test-smg".to_owned(), why))
        );
        // Of two guns the refusal names the one that is wrong, first in his hand or not.
        let second = fast.replace("\"id\": \"test-smg\"", "\"id\": \"second\"");
        let first = content::weapon::TEST_TEXT.replace("\"id\": \"test-smg\"", "\"id\": \"smg\"");
        let guns = [
            ("weapons/second.json", second.as_str()),
            ("weapons/smg.json", &first),
        ];
        let bundle = content::bundle::write(&[map, movement, guns[0], guns[1]]);
        assert_eq!(
            Sim::create(&SEED, MODE_LOCAL, 0, bundle.as_bytes())
                .err()
                .map(|refused| refused.message()),
            Some(format!(
                "the content's weapon \"second\" makes no gun a match can play: {}",
                why.message()
            ))
        );
    }

    /// A bundle whose maps have other ids makes no match, and says which map it looked for; a map that makes no
    /// world says the world's own reason.
    #[test]
    fn a_bundle_without_the_local_map_makes_no_match() {
        let other = content::map::TEST_TEXT.replace("\"id\": \"test-scene\"", "\"id\": \"other\"");
        assert_ne!(other, content::map::TEST_TEXT);
        let bundle = content::bundle::write(&[
            ("maps/other.json", &other),
            ("movement/test-soldier.json", content::movement::TEST_TEXT),
        ]);
        assert!(content::load(bundle.as_bytes()).is_ok());
        assert_eq!(
            Sim::create(&SEED, MODE_LOCAL, 0, bundle.as_bytes()).err(),
            Some(CreateError::MapMissing)
        );
        assert_eq!(
            CreateError::MapMissing.message(),
            "the content holds no map \"test-scene\", the map a local match is played on"
        );
        let deep = WorldError::TooDeep(32);
        assert_eq!(
            CreateError::World(deep).message(),
            format!(
                "the map \"test-scene\" makes no collision world: {}",
                deep.message()
            )
        );
    }
}
