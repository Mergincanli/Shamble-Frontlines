//! The replay runner (ADR 0002 part 8; ADR 0004 part 9): it makes a recording's calls again, through the entry
//! points the players' file has (`Sim::create`, `rebase`, then per step `input` and `step`), and reads the state's
//! hashes after every step. It is plain Rust over `sim_wasm::Sim`, so the same code runs natively and inside the
//! test-only WebAssembly module; on the players' file itself the same calls are made from JavaScript, which can
//! read the shared hash only.

use std::fmt;

use sim::body::QueryCounts;
use sim::{Secret, StateSink, World};
use sim_wasm::{LOCAL_MAP, Sim};

use crate::recording::{Recording, Step, TEST_SEED_MARK, TickHashes};
use crate::sha256::sha256;

/// Why a recording is not replayed.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ReplayError {
    /// The recording holds something this build's entry points cannot take. It is refused whole: nothing that was
    /// recorded is ever silently left out of a replay.
    Cannot(&'static str),
    /// The bundle given is not the content the recording's header names, or not one this match can run on.
    Content(String),
    /// The match was not created.
    Create(String),
    /// A number of the state was not finite after the step that brought the world to `tick`: the first such field,
    /// by its name. No NaN and no infinity ever enters the state (PM-0004-24), in a release build too.
    NotFinite { tick: u32, field: String },
}

impl fmt::Display for ReplayError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Cannot(what) => write!(f, "this build cannot replay this recording's {what}"),
            Self::Content(why) => write!(f, "the content is not the recording's: {why}"),
            Self::Create(why) => write!(f, "the match was not created: {why}"),
            Self::NotFinite { tick, field } => {
                write!(
                    f,
                    "at tick {tick} the state's {field} is not a finite number"
                )
            }
        }
    }
}

/// Holds `bundle` to what the recording's header names, before any call: its sha256 is the header's content hash,
/// the game's loader takes it, and it holds the header's map.
fn check_content(recording: &Recording, bundle: &[u8]) -> Result<(), ReplayError> {
    let header = &recording.header;
    if sha256(bundle) != header.content_hash {
        return Err(ReplayError::Content(
            "its sha256 is not the content hash the header names".to_owned(),
        ));
    }
    let set = content::load(bundle).map_err(|error| ReplayError::Content(error.message()))?;
    if set.map(&header.map_id).is_none() {
        return Err(ReplayError::Content(format!(
            "it holds no map {:?}",
            header.map_id
        )));
    }
    Ok(())
}

/// What this build's entry points cannot take yet, checked before the first call.
fn check(recording: &Recording) -> Result<(), ReplayError> {
    let header = &recording.header;
    let cannot = [
        (
            !header.seed.starts_with(&TEST_SEED_MARK),
            "seed: a replay takes a public test seed only",
        ),
        (
            header.start_tick != 0,
            "start tick: a match starts at tick 0",
        ),
        (
            header.first_sequence != 0,
            "first command sequence: a match starts at sequence 0",
        ),
        (
            header.content_hash == [0; 32] || header.map_id.is_empty(),
            "content: its header names none (a match runs on content and a map)",
        ),
        (
            // A local match is made on one map (`sim_wasm::LOCAL_MAP`), whatever else the content holds.
            header.map_id != LOCAL_MAP,
            "map: a local match is played on test-scene alone",
        ),
        (
            recording
                .steps
                .iter()
                .any(|step| step.view_tick != 0 || step.view_fraction != 0),
            "view time: the input call does not take it yet",
        ),
    ];
    match cannot.into_iter().find(|(found, _)| *found) {
        Some((_, what)) => Err(ReplayError::Cannot(what)),
        None => Ok(()),
    }
}

/// One step's input call, as the live host makes it: the recorded numbers, the cursor ray's six from their bits.
pub fn input(sim: &mut Sim, step: &Step) {
    let [p0, p1, p2, p3] = step.presses;
    let [ox, oy, oz] = step.ray_origin.map(f32::from_bits);
    let [dx, dy, dz] = step.ray_direction.map(f32::from_bits);
    sim.input(
        step.post,
        step.held,
        p0,
        p1,
        p2,
        p3,
        step.movement,
        ox,
        oy,
        oz,
        dx,
        dy,
        dz,
    );
}

/// One replay under way: each `next` makes one step's calls and gives the hashes after it. After every step it
/// reads the whole state for a number that is not finite, and keeps the first it finds (`not_finite`).
pub struct Replay<'a> {
    sim: Sim,
    steps: std::slice::Iter<'a, Step>,
    not_finite: Option<(u32, String)>,
}

impl<'a> Replay<'a> {
    /// Creates the match from the recording's seed, on `bundle`, the content its header names, and drops the time
    /// before its first step.
    ///
    /// # Errors
    /// A recording this build cannot replay, by the name of what it cannot take; a bundle that is not the content
    /// the header names.
    pub fn new(recording: &'a Recording, bundle: &[u8]) -> Result<Self, ReplayError> {
        check(recording)?;
        check_content(recording, bundle)?;
        // The match is made in the mode the recording names: a dummy's match is never replayed alone.
        let mode = u32::from(recording.header.mode);
        let mut sim = Sim::create(&recording.header.seed, mode, 0, bundle)
            .map_err(|error| ReplayError::Create(error.message()))?;
        if let Some(first) = recording.steps.first() {
            sim.rebase(first.host_ms);
        }
        Ok(Self {
            sim,
            steps: recording.steps.iter(),
            not_finite: None,
        })
    }

    /// The first number of the state that was not finite after a step: the world's tick after that step, and the
    /// field's name. `None` while every number has been finite.
    #[must_use]
    pub fn not_finite(&self) -> Option<(u32, &str)> {
        self.not_finite
            .as_ref()
            .map(|(tick, field)| (*tick, field.as_str()))
    }

    /// The match as it stands.
    #[must_use]
    pub const fn sim(&self) -> &Sim {
        &self.sim
    }

    fn world(&self) -> &World {
        self.sim.local().room().world()
    }
}

impl Iterator for Replay<'_> {
    type Item = TickHashes;

    fn next(&mut self) -> Option<TickHashes> {
        let step = self.steps.next()?;
        input(&mut self.sim, step);
        self.sim.step(step.host_ms);
        let shared = self.sim.shared_hash();
        let world = self.sim.local().room().world();
        if self.not_finite.is_none() {
            self.not_finite = first_not_finite(world).map(|field| (world.tick(), field));
        }
        Some(TickHashes {
            tick: world.tick(),
            shared,
            whole: world.state_hash(),
        })
    }
}

/// Replays the whole recording on `bundle`: the hashes after each step.
///
/// # Errors
/// As `Replay::new`.
///
/// A state that held a number that is not finite after some step, by that step's tick and the field's name.
pub fn replay(recording: &Recording, bundle: &[u8]) -> Result<Vec<TickHashes>, ReplayError> {
    let mut replay = Replay::new(recording, bundle)?;
    let hashes = replay.by_ref().collect();
    match replay.not_finite() {
        Some((tick, field)) => Err(ReplayError::NotFinite {
            tick,
            field: field.to_owned(),
        }),
        None => Ok(hashes),
    }
}

/// What a whole replay of `recording` on `bundle` asked of the static world: the step's own tally of its queries of
/// the tree, the shapes they found and its sweeps. The tally is no part of the state and of no hash; two targets
/// that give the same counts ran the same queries, a second signal beside the hashes (4B-QUERY-RECORDING).
///
/// # Errors
/// As `Replay::new`.
pub fn replay_counts(recording: &Recording, bundle: &[u8]) -> Result<QueryCounts, ReplayError> {
    let mut replay = Replay::new(recording, bundle)?;
    replay.by_ref().for_each(drop);
    Ok(replay.sim().local().room().query_counts())
}

/// The counts as the recordings' manifest holds them, after the recording's name.
#[must_use]
pub fn counts_text(counts: QueryCounts) -> String {
    format!(
        "queries {}  candidates {}  sweeps {}",
        counts.queries, counts.candidates, counts.sweeps
    )
}

/// A reader of the state that keeps the name of the first `f32` field whose value is not finite, as `Lines` names
/// fields (`row <slot> <name>` inside the soldier table).
struct Finite {
    first: Option<String>,
    row: Option<u16>,
}

impl StateSink for Finite {
    fn u16(&mut self, _: &'static str, _: u16) {}

    fn u32(&mut self, _: &'static str, _: u32) {}

    fn f32(&mut self, name: &'static str, value: f32) {
        if self.first.is_none() && !value.is_finite() {
            self.first = Some(match self.row {
                Some(slot) => format!("row {slot} {name}"),
                None => name.to_owned(),
            });
        }
    }

    fn row(&mut self, slot: u16) {
        self.row = Some(slot);
    }

    fn bytes<const N: usize>(&mut self, _: &'static str, _: &[u8; N]) {}

    fn authority(&mut self) {
        self.row = None;
    }

    fn secret(&mut self, _: &'static str, _: Secret<'_>) {}
}

/// The name of the first number of the state that is not finite, in the state's own order, or `None`.
#[must_use]
pub fn first_not_finite(world: &World) -> Option<String> {
    let mut finite = Finite {
        first: None,
        row: None,
    };
    world.visit(&mut finite);
    finite.first
}

/// A reader of the state that writes one `name = value` line per field; a field of the soldier table's row `slot`
/// is named `row <slot> <name>`, so that every line's name is its own. The seed's bytes are never written.
struct Lines {
    text: String,
    row: Option<u16>,
}

impl Lines {
    fn line(&mut self, name: &str, value: fmt::Arguments<'_>) {
        use fmt::Write;
        // Writing into a `String` cannot fail.
        let _ = match self.row {
            Some(slot) => writeln!(self.text, "row {slot} {name} = {value}"),
            None => writeln!(self.text, "{name} = {value}"),
        };
    }
}

impl StateSink for Lines {
    fn u16(&mut self, name: &'static str, value: u16) {
        self.line(name, format_args!("{value}"));
    }

    fn u32(&mut self, name: &'static str, value: u32) {
        self.line(name, format_args!("{value}"));
    }

    /// The value as Rust writes it (the shortest decimal that reads back as the same `f32`) and its bits, which say
    /// what the decimal cannot: a zero's sign and a NaN's payload.
    fn f32(&mut self, name: &'static str, value: f32) {
        self.line(name, format_args!("{value} (bits {:08x})", value.to_bits()));
    }

    fn row(&mut self, slot: u16) {
        self.row = Some(slot);
    }

    fn bytes<const N: usize>(&mut self, name: &'static str, value: &[u8; N]) {
        self.line(name, format_args!("{value:?}"));
    }

    fn authority(&mut self) {
        self.row = None;
        self.text.push_str("-- the authority's part --\n");
    }

    fn secret(&mut self, name: &'static str, value: Secret<'_>) {
        self.line(name, format_args!("({} bytes, never shown)", value.len()));
    }
}

/// The state as lines, one field each, in the state's own order.
#[must_use]
pub fn state_lines(world: &World) -> String {
    let mut lines = Lines {
        text: String::new(),
        row: None,
    };
    world.visit(&mut lines);
    lines.text
}

/// Replays until the world is at `tick` and hands it to `read`; `None` when the recording never reaches that tick.
fn at<T>(
    recording: &Recording,
    bundle: &[u8],
    tick: u32,
    read: impl Fn(&World) -> T,
) -> Result<Option<T>, ReplayError> {
    let mut replay = Replay::new(recording, bundle)?;
    loop {
        if replay.world().tick() == tick {
            return Ok(Some(read(replay.world())));
        }
        if replay.next().is_none() {
            return Ok(None);
        }
    }
}

/// The state's lines when the world is at `tick` (0: before the first step).
///
/// # Errors
/// As `Replay::new`.
pub fn state_at(
    recording: &Recording,
    bundle: &[u8],
    tick: u32,
) -> Result<Option<String>, ReplayError> {
    at(recording, bundle, tick, state_lines)
}

/// The shared state's canonical bytes when the world is at `tick`: what the word-size vector pins.
///
/// # Errors
/// As `Replay::new`.
pub fn shared_bytes_at(
    recording: &Recording,
    bundle: &[u8],
    tick: u32,
) -> Result<Option<Vec<u8>>, ReplayError> {
    at(recording, bundle, tick, |world| {
        let mut bytes = Vec::new();
        world.write_shared_state(&mut bytes);
        bytes
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::compare::{Column, field_diff, first_difference};
    use crate::recording::Header;
    use crate::scripts::test_seed;

    /// The test bundle (`content::bundle::test_bundle`), the content the small recordings run on.
    fn bundle() -> Vec<u8> {
        content::bundle::test_bundle().into_bytes()
    }

    /// Twelve steps: button 0 held on the even ones, and pressed once on each; on the test bundle's map.
    fn small(name: &str) -> Recording {
        let step = |index: u32| Step {
            post: index + 1,
            held: (index + 1) % 2,
            presses: [index + 1, 0, 0, 0],
            ..Step::at(f64::from(index) * 33.0)
        };
        Recording {
            header: Header {
                seed: test_seed(name),
                start_tick: 0,
                first_sequence: 0,
                tick_rate: 30,
                content_hash: sha256(&bundle()),
                mode: crate::recording::MODE_ALONE,
                map_id: "test-scene".to_owned(),
            },
            steps: (0..12).map(step).collect(),
        }
    }

    /// The runner's finite read (PM-0004-24's release half): the reader names the first field that is not finite,
    /// with its row, and a replay whose state stays finite reports none. (No command can put such a number into
    /// the state, so the reader is fed by hand here; the planted NaN in the movement is the end of Walk's.)
    #[test]
    fn the_finite_read_names_the_first_field_that_is_not_a_finite_number() {
        let mut finite = Finite {
            first: None,
            row: None,
        };
        finite.u32("tick", u32::MAX);
        finite.f32("alone", 1.5);
        finite.row(3);
        finite.f32("position_x", -0.0);
        finite.f32("position_y", f32::MAX);
        assert_eq!(finite.first, None);
        finite.f32("velocity_z", f32::NAN);
        finite.f32("facing_x", f32::INFINITY);
        finite.row(4);
        finite.f32("position_x", f32::NEG_INFINITY);
        assert_eq!(finite.first.as_deref(), Some("row 3 velocity_z"));
        // Outside the soldier table a field is named by its own name; each kind of value that is no finite number.
        for value in [
            f32::NAN,
            f32::INFINITY,
            f32::NEG_INFINITY,
            f32::from_bits(0x7FA0_0000),
        ] {
            let mut finite = Finite {
                first: None,
                row: Some(9),
            };
            finite.authority();
            finite.f32("alone", value);
            assert_eq!(finite.first.as_deref(), Some("alone"), "{value}");
        }
        // A whole replay: every number finite after every step, so the runner reports none and gives its hashes.
        let recording = small("finite");
        let mut replay = Replay::new(&recording, &bundle()).expect("it replays");
        assert_eq!(replay.by_ref().count(), 12);
        assert_eq!(replay.not_finite(), None);
        assert_eq!(first_not_finite(replay.sim().local().room().world()), None);
        let error = ReplayError::NotFinite {
            tick: 600,
            field: "row 0 position_x".to_owned(),
        };
        assert_eq!(
            error.to_string(),
            "at tick 600 the state's row 0 position_x is not a finite number"
        );
    }

    #[test]
    fn a_replay_gives_the_same_hashes_every_time_and_the_seed_only_in_the_whole_column() {
        let (a, b) = (small("a"), small("b"));
        let first = replay(&a, &bundle()).expect("it replays");
        assert_eq!(first.len(), 12);
        assert!((1u32..).zip(&first).all(|(tick, line)| line.tick == tick));
        assert_eq!(replay(&a, &bundle()).as_ref(), Ok(&first));
        // Another seed: the same shared hashes, other whole hashes, from the first step on.
        let other = replay(&b, &bundle()).expect("it replays");
        assert_eq!(first_difference(&first, &other, Column::Shared), None);
        let whole = first_difference(&first, &other, Column::Whole).expect("the seeds differ");
        assert_eq!(whole.step, 1);
        // Step by step it is the same run, and the room refused nothing.
        let mut stepped = Replay::new(&a, &bundle()).expect("it replays");
        assert_eq!(stepped.next(), Some(first[0]));
        assert_eq!(stepped.by_ref().last(), Some(first[11]));
        // The first step carries the join, so the first command runs in the second.
        assert_eq!(stepped.sim().local().room().counters().refused(), 0);
        assert_eq!(stepped.sim().local().room().counters().commands_run, 11);
    }

    #[test]
    fn what_this_build_cannot_replay_is_refused_by_name_before_any_call() {
        let refused = |change: &dyn Fn(&mut Recording)| {
            let mut recording = small("a");
            change(&mut recording);
            Replay::new(&recording, &bundle())
                .err()
                .map(|error| error.to_string())
        };
        let cannot = |what: &str| Some(format!("this build cannot replay this recording's {what}"));
        assert_eq!(
            refused(&|r| r.header.start_tick = 1),
            cannot("start tick: a match starts at tick 0")
        );
        assert_eq!(
            refused(&|r| r.header.first_sequence = 1),
            cannot("first command sequence: a match starts at sequence 0")
        );
        let none = cannot("content: its header names none (a match runs on content and a map)");
        assert_eq!(refused(&|r| r.header.content_hash = [0; 32]), none);
        assert_eq!(refused(&|r| r.header.map_id = String::new()), none);
        // Another map's recording: the match would be made on test-scene, so it is refused before any call (its
        // words name the one map, as `LOCAL_MAP` does).
        let map = cannot("map: a local match is played on test-scene alone");
        assert!(map.as_deref().is_some_and(|said| said.contains(LOCAL_MAP)));
        assert_eq!(refused(&|r| r.header.map_id = "other".to_owned()), map);
        // A move and a cursor ray are replayed: the input call takes both from change-set 4c on.
        assert_eq!(refused(&|r| r.steps[11].movement = 1), None);
        assert_eq!(refused(&|r| r.steps[0].ray_origin[2] = 1), None);
        assert_eq!(refused(&|r| r.steps[5].ray_direction[0] = 1), None);
        let view = cannot("view time: the input call does not take it yet");
        assert_eq!(refused(&|r| r.steps[3].view_tick = 1), view);
        assert_eq!(refused(&|r| r.steps[3].view_fraction = 1), view);
        // A recording built in memory with a seed that is no test seed: refused like the bytes of one.
        assert_eq!(
            refused(&|r| r.header.seed = [7; 32]),
            cannot("seed: a replay takes a public test seed only")
        );
        assert_eq!(refused(&|_| ()), None);
    }

    /// A recorded move and a recorded cursor ray are replayed (netcode-architect's T2-14, the native half): from the
    /// step that first holds them the hashes part from the same recording without them, his row holds the move
    /// (the word 0x259C is (-100, 37)) and the point the ray gives on the test map's step, a second replay gives the
    /// same hashes, and the room refuses nothing. A ray whose bits are a number that is none is taken too: it is
    /// counted on the endpoint's side and leaves his aim.
    #[test]
    fn a_recorded_move_and_ray_reach_the_soldier_from_their_step_on() {
        let plain = small("a");
        let mut moved = small("a");
        for step in &mut moved.steps[4..] {
            step.movement = 0x259C;
            step.ray_origin = [0.5_f32, 10.0, 0.25].map(f32::to_bits);
            step.ray_direction = [0.0_f32, -1.0, 0.0].map(f32::to_bits);
        }
        moved.steps[11].ray_origin[1] = f32::NAN.to_bits();
        let without = replay(&plain, &bundle()).expect("it replays");
        let with = replay(&moved, &bundle()).expect("it replays");
        let parted = first_difference(&without, &with, Column::Shared).expect("they part");
        assert_eq!(parted.step, 5);
        assert_eq!(replay(&moved, &bundle()).as_ref(), Ok(&with));
        let mut stepped = Replay::new(&moved, &bundle()).expect("it replays");
        assert_eq!(stepped.by_ref().count(), 12);
        let local = stepped.sim().local();
        let row = local.room().world().soldiers().rows()[0];
        let on_the_step = sim::aim::AimCm {
            x: 50,
            y: 55,
            z: 25,
        };
        assert_eq!((row.held_move, row.aim_cm), ([-100, 37], on_the_step));
        let readout = local.endpoint().readout();
        assert_eq!((readout.rays_refused, readout.rays_missed), (1, 0));
        assert_eq!(local.room().counters().refused(), 0);
    }

    /// The bundle a replay is given is held to the header before the match is made: a valid bundle that differs in
    /// one value is refused by name, and so are one the loader refuses and one without the header's map.
    #[test]
    fn content_other_than_the_header_names_is_refused_by_name_before_the_match_is_made() {
        let recording = small("a");
        let refused = |bundle: &[u8], recording: &Recording| {
            Replay::new(recording, bundle)
                .err()
                .map(|error| error.to_string())
        };
        let walk = "\"walk_speed_m_per_s\": 6\n";
        assert_eq!(content::movement::TEST_TEXT.matches(walk).count(), 1);
        let other = content::bundle::write(&[
            ("maps/test-scene.json", content::map::TEST_TEXT),
            (
                "movement/test-soldier.json",
                &content::movement::TEST_TEXT.replace(walk, "\"walk_speed_m_per_s\": 6.5\n"),
            ),
        ]);
        assert!(content::load(other.as_bytes()).is_ok());
        assert_eq!(
            refused(other.as_bytes(), &recording),
            Some(
                "the content is not the recording's: its sha256 is not the content hash the header names"
                    .to_owned()
            )
        );
        // Bytes the loader refuses, and a bundle without the header's map, each named by the header's own hash.
        let named = |bundle: &[u8]| {
            let mut recording = small("a");
            recording.header.content_hash = sha256(bundle);
            recording
        };
        let broken = refused(b"{}", &named(b"{}")).expect("refused");
        assert!(
            broken.starts_with("the content is not the recording's: "),
            "{broken}"
        );
        let movement_only =
            content::bundle::write(&[("movement/test-soldier.json", content::movement::TEST_TEXT)]);
        assert_eq!(
            refused(movement_only.as_bytes(), &named(movement_only.as_bytes())),
            Some("the content is not the recording's: it holds no map \"test-scene\"".to_owned())
        );
        assert_eq!(refused(&bundle(), &recording), None);
    }

    /// The live host drops time when it starts, after a stall and on resume (`rebase`), and a recording holds none
    /// of those calls. That is sound only while a rebase moves the schedule and nothing of the state: with one
    /// before every step, every hash is the same.
    #[test]
    fn a_rebase_before_every_step_changes_no_hash() {
        let recording = small("a");
        let plain = replay(&recording, &bundle()).expect("it replays");
        let mut rebased = Replay::new(&recording, &bundle()).expect("it replays");
        let mut got = Vec::new();
        for step in &recording.steps {
            rebased.sim.rebase(step.host_ms + 5_000.0);
            got.extend(rebased.next());
        }
        assert_eq!(got, plain);
    }

    #[test]
    fn the_state_s_lines_name_every_field_and_never_show_the_seed() {
        let recording = small("a");
        let lines = state_at(&recording, &bundle(), 3)
            .expect("it replays")
            .expect("tick 3 is reached");
        // Two commands have run by tick 3 (the first step carried the join), each with one press of button 0. His
        // soldier stands in row 0 at the test map's one spawn, (0, 0, -5), facing +x (its 90 degrees), occupied,
        // alive and grounded (flags 7), with full stamina (the test movement's 8 s of sprint: 288,000,000 units,
        // 0x112a8800 in little-endian bytes), no move and no aim yet (x -32,768 by its bits), his gun at rest (he
        // has not sprinted and the fire button is not button 0), and his health whole (the test movement's dummy's
        // 150 points, his stand-in); the other 47 rows hold no soldier, and no slot counts down to a return.
        let row = |slot: usize, values: [&str; 25]| {
            #[rustfmt::skip]
            const NAMES: [&str; 25] = [
                "generation", "flags", "team", "position.x", "position.y", "position.z", "velocity.x", "velocity.y",
                "velocity.z", "stamina", "facing.x", "facing.z", "held_move", "aim_cm.x", "aim_cm.y", "aim_cm.z",
                "pull.x", "pull.z", "weapon.gun", "weapon.flags", "weapon.cooldown", "weapon.raise", "weapon.ammo",
                "weapon.reload", "health",
            ];
            let line = |(name, value)| format!("row {slot} soldier.{name} = {value}\n");
            NAMES.into_iter().zip(values).map(line).collect::<String>()
        };
        let zero = "0 (bits 00000000)";
        #[rustfmt::skip]
        let his = row(0, [
            "1", "[7]", "[0]", zero, zero, "-5 (bits c0a00000)", zero, zero, zero, "[0, 136, 42, 17, 0, 0, 0, 0]",
            "1 (bits 3f800000)", zero, "[0, 0]", "32768", "0", "0", zero, zero, "[0]", "[0]", "0", "0", "0", "0",
            "15000",
        ]);
        #[rustfmt::skip]
        let empty = [
            "0", "[0]", "[0]", zero, zero, zero, zero, zero, zero, "[0, 0, 0, 0, 0, 0, 0, 0]", zero, zero, "[0, 0]", "0",
            "0", "0", zero, zero, "[0]", "[0]", "0", "0", "0", "0", "0",
        ];
        let others: String = (1..48).map(|slot| row(slot, empty)).collect();
        let standing = [
            "down.at.x",
            "down.at.y",
            "down.at.z",
            "down.facing.x",
            "down.facing.z",
        ]
        .map(|name| format!("{name} = {zero}\n"))
        .concat();
        let downs = format!("down.units = 0\n{standing}").repeat(48);
        assert_eq!(
            lines,
            format!(
                "tick = 3\nplayer.buttons = 1\nplayer.presses = [2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]\n\
                 {his}{others}-- the authority's part --\nseed = (32 bytes, never shown)\n\
                 spread.position = [0, 0, 0, 0, 0, 0, 0, 0]\n{downs}shots.count = [0]\n"
            )
        );
        // No byte of the seed is in the text: not as letters, not as numbers.
        let seed_as_numbers = format!("{:?}", &TEST_SEED_MARK[..]);
        assert!(
            !lines.contains("TESTSEED")
                && !lines.contains(seed_as_numbers.trim_matches(['[', ']']))
        );
        // Before the first step, and past the last.
        let start = state_at(&recording, &bundle(), 0)
            .expect("it replays")
            .expect("the start");
        assert!(start.starts_with("tick = 0\nplayer.buttons = 0\n"));
        assert_eq!(state_at(&recording, &bundle(), 13), Ok(None));
        // The shared bytes: the tick, the buttons, the sixteen counts, then the 48 rows of 72 bytes, his first (ten
        // of his weapon's, at rest, then his health's two).
        let bytes = shared_bytes_at(&recording, &bundle(), 3)
            .expect("it replays")
            .expect("tick 3 is reached");
        assert_eq!(bytes.len(), sim::SHARED_STATE_BYTES);
        assert_eq!(bytes[..22], [&[3, 0, 0, 0, 1, 0, 2][..], &[0; 15]].concat());
        #[rustfmt::skip]
        let his_row = [
            &[1, 0, 7, 0][..], &[0; 8], &[0x00, 0x00, 0xa0, 0xc0], &[0; 12], &[0, 136, 42, 17, 0, 0, 0, 0],
            &[0x00, 0x00, 0x80, 0x3f], &[0; 4], &[0, 0], &[0x00, 0x80, 0, 0, 0, 0], &[0; 8], &[0; 10],
            &u16::to_le_bytes(15_000),
        ]
        .concat();
        assert_eq!(bytes[22..94], his_row);
        assert!(bytes[94..].iter().all(|byte| *byte == 0));
        // Two runs that differ in one held button differ in that field, by name.
        let mut other = small("a");
        other.steps[2].held = 3;
        let got = state_at(&other, &bundle(), 3)
            .expect("it replays")
            .expect("tick 3 is reached");
        assert_eq!(
            field_diff(&lines, &got),
            ["player.buttons: expected 1, got 3"]
        );
    }

    /// C2 (security-auditor's condition for the change-set whose random streams join the authority's part, change-set
    /// 4a's review, round 1): the streams' key and buffered words reach a reader only through `secret`. Its test, as
    /// its words have it: the state's lines (`state_lines`) of two worlds that differ only in their seed are equal at
    /// tick 0 and after equal draws, here a second of fire held, one draw of the spread's stream a shot, at no spread.
    /// Its stated limit: with a spread (the made test gun's) the lines differ in the shots' ends and stops alone, a
    /// draw's effect, which every client sees as the tracer.
    #[test]
    fn the_state_s_lines_of_two_seeds_are_equal_at_tick_0_and_after_equal_draws() {
        use sim::body::QueryCounts;
        use sim::collision::StaticWorld;
        use sim::rules::Rules;
        use sim::soldiers::spawn_points;
        use sim::weapon::Gun;
        use sim::{BUTTON_FIRE, MatchSetup, PlayerCommand, SEED_BYTES};

        let set = content::load(content::bundle::test_bundle().as_bytes())
            .expect("the test bundle loads");
        let map = set.map("test-scene").expect("its map");
        let (statics, spawns) = (
            StaticWorld::build(map).expect("the map builds"),
            spawn_points(map),
        );
        let movement = Rules::take(&set.movements()[0]).expect("its movement table plays");
        let made = Gun::take(&set.weapons()[0]).expect("the made gun plays");
        let still = Gun {
            spread_tan: 0.0,
            spread_tan_sights: 0.0,
            ..made
        };
        let fire = PlayerCommand {
            buttons: 1 << BUTTON_FIRE,
            ..PlayerCommand::NONE
        };
        let lines = |seed: u8, gun: Gun, ticks: usize| {
            let rules = Rules {
                gun: Some(gun),
                ..movement.clone()
            };
            let setup = MatchSetup {
                seed: [seed; SEED_BYTES],
                start_tick: 0,
            };
            let mut world = World::new(&setup, &rules, &spawns);
            for _ in 0..ticks {
                world.authority_step(&rules, &statics, &mut QueryCounts::default(), &[fire]);
            }
            state_lines(&world)
        };
        assert_eq!(lines(1, still, 0), lines(2, still, 0));
        // 28 ticks of fire held at 0.09 s: shots on ticks 0, 3, 6, 9, 11, 14, 17, 19, 22, 25 and 27, so 11 words
        // drawn, and the last tick fired one.
        let (one, two) = (lines(1, still, 28), lines(2, still, 28));
        assert_eq!(one, two);
        assert!(one.contains("spread.position = [11, 0, 0, 0, 0, 0, 0, 0]\ndown.units = 0\n"));
        assert!(one.contains("down.facing.z = 0 (bits 00000000)\nshots.count = [1]\n"));
        assert!(one.contains("seed = (32 bytes, never shown)\n"));
        // The limit: with the made spread the two seeds' lines differ in the shot's end (and may in its stop), only.
        let differing = field_diff(&lines(1, made, 28), &lines(2, made, 28));
        assert!(!differing.is_empty());
        assert!(
            differing
                .iter()
                .all(|line| line.starts_with("shot.end.") || line.starts_with("shot.stop:")),
            "{differing:?}"
        );
    }
}
