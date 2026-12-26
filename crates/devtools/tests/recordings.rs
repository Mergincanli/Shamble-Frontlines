//! The committed recordings, natively (ADR 0004's milestone and its foundation line; PM-0004-19): every file is
//! what its script makes from the frozen content beside it, and every recording replays on that content to its
//! hashes file, in both columns. The same check is `make_recordings --check`. The files are read from disk when the
//! test runs, never built into the program.

use std::path::{Path, PathBuf};

use devtools::compare::{Column, first_difference};
use devtools::files::{
    MANIFEST, check, counts_line, frozen, frozen_name, made, read_plain, vector_text, write,
};
use devtools::recording::{MODE_ALONE, Recording, TickHashes, hashes_text, parse_hashes};
use devtools::replay::{Replay, counts_text};
use devtools::scripts::{RECORDINGS, SHOOT_ROUTE, VECTOR_TICK, WALK_STEPS_BEFORE_SLOPES};
use devtools::sha256::{hex, sha256};
use sim::state_hash::Fnv1a64;
use sim::weapon::Weapon;
use sim::{Secret, StateSink};

fn folder() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("recordings")
}

fn read(name: &str) -> Vec<u8> {
    read_plain(&folder(), name).unwrap_or_else(|why| panic!("{why}"))
}

/// The least each recording's replay must ask of the static world: queries of the tree, shapes found, sweeps, and the
/// found shapes the step had no answer for, which must be none (PM-0004-35). Each of the others is half of what the
/// first run that committed the counts gave (change-set 4c-2, step 6-iii; for `shoot`, the trigger's step 6; for
/// `reload` and `rifle`, their own), rounded down; a zero stands where the recording asks nothing of that kind (in `first-loop` he
/// never moves; the lane holds no shape near him, and neither do the grass `shoot` crosses and the street of the last two),
/// and is held as "none", exactly. A route edited so that it stops going near the shapes, or stops moving, fails here
/// and is not committed as the new truth.
const COUNTS_AT_LEAST: [(&str, [u32; 4]); 6] = [
    ("first-loop", [900, 0, 0, 0]),
    ("lane-walk", [600, 0, 595, 0]),
    ("walk", [1_200, 430, 1_073, 0]),
    ("shoot", [491, 0, 91, 0]),
    ("reload", [456, 0, 34, 0]),
    ("rifle", [460, 0, 36, 0]),
];

#[test]
fn every_committed_file_is_what_its_script_makes() {
    assert_eq!(check(&folder()), Ok(()));
}

#[test]
fn every_recording_replays_to_its_hashes() {
    let manifest = String::from_utf8(read(MANIFEST)).expect("the manifest is text");
    for (name, map_id, _) in RECORDINGS {
        // The manifest lists the recording's frozen content and its three files.
        // (By the line's start: one recording's name can end another's, as "walk" ends "lane-walk".)
        for suffix in ["content.json", "rec", "hashes", "vector.txt"] {
            let line = format!("{name}.{suffix}: bytes ");
            let listed = manifest.lines().filter(|listed| listed.starts_with(&line));
            assert_eq!(listed.count(), 1, "{line}");
        }
        let bytes = read(&format!("{name}.rec"));
        let recording = Recording::decode(&bytes).expect("a committed recording reads");
        // Its header names the frozen content beside it, by its sha256, and the map it is played on.
        let content = frozen(&folder(), name).unwrap_or_else(|why| panic!("{why}"));
        assert_eq!(recording.header.content_hash, sha256(&content));
        assert_eq!(recording.header.map_id, map_id);
        let hashes = String::from_utf8(read(&format!("{name}.hashes"))).expect("text");
        let expected = parse_hashes(&bytes, &hashes).expect("its hashes file reads");
        assert_eq!(expected.len(), recording.steps.len());
        let mut replay = Replay::new(&recording, &content).expect("this build replays it");
        let got: Vec<_> = replay.by_ref().collect();
        for column in [Column::Shared, Column::Whole] {
            let difference = first_difference(&expected, &got, column);
            assert_eq!(difference, None, "{name}, {column:?}");
        }
        // The loop stayed clean to its end: nothing refused, late or missing, no aim taken as none (NC-6: every aim
        // the scripts' rays gave lies on a floor, a face or a body), and a command ran in every step after the one
        // that carried the join.
        let counters = *replay.sim().local().room().counters();
        let unwritten = counters.snapshots_unwritten;
        let unclean = [
            counters.refused(),
            counters.late,
            counters.missing,
            unwritten,
            counters.aims_dropped,
        ];
        assert_eq!(unclean, [0; 5], "{name}: {counters:?}");
        assert_eq!(counters.commands_run as usize, recording.steps.len() - 1);
        assert_eq!(
            counters.duplicates + counters.stale + counters.queue_full,
            0
        );
        // What the replay asked of the static world is the manifest's counts line (which the test-only module's
        // replay gives again in WebAssembly: replay.test.mjs), and no less than the recording must ask.
        let counts = replay.sim().local().room().query_counts();
        let line = counts_line(name, &counts_text(counts));
        let listed = manifest
            .lines()
            .filter(|listed| listed.starts_with(&format!("{name} counts: ")));
        assert_eq!(listed.collect::<Vec<_>>(), [line.trim_end()], "{name}");
        let (_, least) = COUNTS_AT_LEAST
            .into_iter()
            .find(|(recorded, _)| *recorded == name)
            .unwrap_or_else(|| panic!("{name}: no minimum for its counts"));
        let got = [
            counts.queries,
            counts.candidates,
            counts.sweeps,
            counts.unhandled,
        ];
        for (got, least) in got.into_iter().zip(least) {
            let holds = if least == 0 { got == 0 } else { got >= least };
            assert!(holds, "{name}: {counts:?}, and at least {least}");
        }
        // The word-size vector: the shared bytes at its tick, the same on every target.
        let vector = String::from_utf8(read(&format!("{name}.vector.txt"))).expect("text");
        assert_eq!(vector_text(&recording, &content, VECTOR_TICK), Ok(vector));
    }
}

/// The three recordings' hashes as they stood before the weapon joined the soldier's row: the sha256 of each hashes
/// file below its first line, taken from git before the files were made anew for the wider row. (`shoot` came with
/// the weapon: it has no hashes of before.)
const BEFORE_THE_WEAPON: [(&str, &str); 3] = [
    (
        "first-loop",
        "3946e85c67b2abe01b34d2e1e0d0cdc610428d62f4f12b481f02f49726582a38",
    ),
    (
        "lane-walk",
        "d7554ab050040f420cb6b7e293fe1da876940f6b247714e896b3d9b379e11da3",
    ),
    (
        "walk",
        "e3ea426e6acb478eefd7f59c290f73ccecaac010dbbf0167be8218520e2bef35",
    ),
];

/// The four recordings' hashes as they stood before the shot joined the authority's part of the state (main
/// 4ba45194): the sha256 of each hashes file below its first line, taken before the files were made anew.
const BEFORE_THE_SHOT: [(&str, &str); 4] = [
    (
        "first-loop",
        "02d5bce2c2f313c500810afc7c5d16e732450b95ebd7f58cd9cd93296e37dd47",
    ),
    (
        "lane-walk",
        "39f402c33115780321c17ed48b133240cc9bde7b3b2a55a0f6e03309bfdd249c",
    ),
    (
        "shoot",
        "e31fe5a217324f574badbe169e48a9599169c8b3039b591dab1cba82d1bea5ed",
    ),
    (
        "walk",
        "0d696486f9946b7253c758bced091080caf59b468f3cb8f467dd013d5696178d",
    ),
];

/// The four recordings' hashes as they stood before the walkers (main 5890fdc2): the sha256 of each hashes file below
/// its first line, taken from git.
const BEFORE_THE_WALKERS: [(&str, &str); 4] = [
    (
        "first-loop",
        "e077e013b3adc6faa2039f4889a90def03fb7370bf22dc01d2b36a1feea1d3e2",
    ),
    (
        "lane-walk",
        "629834b40f51f4d96d314816a4963d85b4f250c9330177b92dfdb52cd7ab65c0",
    ),
    (
        "shoot",
        "a2659a0e600e14a4441d7910c91c9d506361104200d50491b49d400108417d51",
    ),
    (
        "walk",
        "3e9e04e689c46a98b9aef2b65a5426fab83bde2de17475c6107116d9504a20ed",
    ),
];

/// The five recordings' hashes as they stood before the rifle (main 6a138847): the sha256 of each hashes file below its
/// first line, taken from git.
const BEFORE_THE_RIFLE: [(&str, &str); 5] = [
    (
        "first-loop",
        "5951810be62cd0b0b362a85b286ef2249ce0b456819c5dcce4841e9d13f8508b",
    ),
    (
        "lane-walk",
        "6c17d2a463ca984104a15392b00a390ec0a6bc87e0dcc48f15cdc8f7dc1e7400",
    ),
    (
        "walk",
        "c696c1376de14b41339b3b05323043c9b6dc505d6240b37f543a95e61cdc24f1",
    ),
    (
        "shoot",
        "1a4bab12eaa9bfe3643ed918be6fc8a8a634df562759318d088eac9054aa5f0d",
    ),
    (
        "reload",
        "8fb5403ce093d25700fbad5e804c7e80dc072a92036f1f600ad62119e8f80ab3",
    ),
];

/// The shot's fields of the state: the spread stream's place, the tick's count of shots and each shot's fields (its
/// hit and its damage since the dummy).
fn the_shot(name: &str) -> bool {
    name == "spread.position" || name == "shots.count" || name.starts_with("shot.")
}

/// The dummy's fields of the state: each row's health, and each slot's count down to a return.
fn the_dummy(name: &str) -> bool {
    name == "soldier.health" || name.starts_with("down.")
}

/// The shot's fields and the dummy's.
fn the_shot_or_the_dummy(name: &str) -> bool {
    the_shot(name) || the_dummy(name)
}

/// The weapon's fields of the soldier's row, the shot's and the dummy's.
fn the_weapon_the_shot_or_the_dummy(name: &str) -> bool {
    name.starts_with("soldier.weapon.") || the_shot_or_the_dummy(name)
}

/// A reader of the state that hashes its canonical bytes less the fields `leave` names, counting those it leaves
/// out, noting whether one of them held a byte that is not zero, and counting the bytes it keeps: `shared` is the
/// hash where the authority's part begins, and `hash` at the end the whole state's. The rounds, which the state had room
/// for before there were any, it takes as the 0 they were, unless told to read them (`rounds`). The rounds of a second gun,
/// which no state of before had, it leaves out of every reading and holds to 0: these recordings have one gun. The seed comes as a `Secret`,
/// which it folds in without seeing it (E2-3).
struct Less {
    leave: fn(&str) -> bool,
    rounds: bool,
    hash: Fnv1a64,
    bytes: usize,
    shared: u64,
    left_out: usize,
    left_not_zero: bool,
}

impl Less {
    fn new(leave: fn(&str) -> bool) -> Self {
        Self {
            leave,
            rounds: false,
            hash: Fnv1a64::start(),
            bytes: 0,
            shared: 0,
            left_out: 0,
            left_not_zero: false,
        }
    }

    fn put(&mut self, name: &str, bytes: &[u8]) {
        if name == "soldier.weapon.stowed" {
            assert!(bytes.iter().all(|byte| *byte == 0), "a second gun's rounds");
        } else if (self.leave)(name) {
            self.left_out += 1;
            self.left_not_zero |= bytes.iter().any(|byte| *byte != 0);
        } else {
            let none = name == "soldier.weapon.ammo" && !self.rounds;
            self.hash.write(if none { &[0, 0] } else { bytes });
            self.bytes += bytes.len();
        }
    }
}

impl StateSink for Less {
    fn u16(&mut self, name: &'static str, value: u16) {
        self.put(name, &value.to_le_bytes());
    }

    fn u32(&mut self, name: &'static str, value: u32) {
        self.put(name, &value.to_le_bytes());
    }

    fn f32(&mut self, name: &'static str, value: f32) {
        self.put(name, &value.to_bits().to_le_bytes());
    }

    fn bytes<const N: usize>(&mut self, name: &'static str, value: &[u8; N]) {
        self.put(name, value);
    }

    fn authority(&mut self) {
        self.shared = self.hash.finish();
    }

    fn secret(&mut self, _: &'static str, value: Secret<'_>) {
        value.hash_into(&mut self.hash);
        self.bytes += value.len();
    }
}

/// The committed recording `name` as the hashes of before have it: `walk` ends where its slopes' stretches begin, which
/// came after them all, and the reload button is never pressed.
fn before_the_slopes(name: &str) -> Recording {
    let bytes = read(&format!("{name}.rec"));
    let mut recording = Recording::decode(&bytes).expect("a committed recording reads");
    assert_eq!((sim::BUTTON_RELOAD / 4, sim::BUTTON_RELOAD % 4), (2, 0));
    for step in &mut recording.steps {
        step.presses[2] &= !0xFF;
    }
    if name == "walk" {
        assert!(recording.steps.len() > WALK_STEPS_BEFORE_SLOPES);
        recording.steps.truncate(WALK_STEPS_BEFORE_SLOPES);
    }
    recording
}

/// A frozen content with a magazine no recording empties, 1,000 rounds for its 36: the gun of before the reload.
fn bottomless(frozen: Vec<u8>) -> Vec<u8> {
    let text = String::from_utf8(frozen).expect("the frozen content is text");
    let magazine = "\\\"magazine\\\": 36";
    assert_eq!(text.matches(magazine).count(), 1);
    text.replace(magazine, "\\\"magazine\\\": 1000")
        .into_bytes()
}

/// The trigger made the soldier's row ten bytes longer and changed nothing a recording of before can see: no
/// script of theirs touches the fire button. So with the weapon's six fields left out of the canonical bytes (and,
/// since the shot, the shot's fields of the authority's part, which no shot of theirs fills; since the dummy, each
/// row's health and each slot's count down, which a match alone never counts), every tick's two hashes are those of
/// before, for all three recordings. And the fields left out did not stay zero: where a script sprints, the gun's
/// wait runs.
#[test]
fn the_hashes_of_before_the_weapon_come_back_with_its_fields_left_out() {
    let mut waits = Vec::new();
    for (name, before) in BEFORE_THE_WEAPON {
        let bytes = read(&format!("{name}.rec"));
        let recording = before_the_slopes(name);
        let content = frozen(&folder(), name).unwrap_or_else(|why| panic!("{why}"));
        let mut replay = Replay::new(&recording, &content).expect("this build replays it");
        let (mut lines, mut waiting) = (Vec::new(), 0_usize);
        while let Some(with) = replay.next() {
            let world = replay.sim().local().room().world();
            let mut less = Less::new(the_weapon_the_shot_or_the_dummy);
            world.visit(&mut less);
            // The weapon's six fields a row and its health, each slot's six of its count down, and the stream's
            // place and the count of shots: no shot is listed.
            assert_eq!(less.left_out, 13 * sim::soldiers::MAX_SOLDIERS + 2);
            // What is kept is the state of before, byte for byte in length: fourteen bytes less a row.
            assert_eq!(
                less.bytes,
                sim::SHARED_STATE_BYTES + sim::SEED_BYTES - 14 * sim::soldiers::MAX_SOLDIERS
            );
            lines.push(TickHashes {
                tick: with.tick,
                shared: less.shared,
                whole: less.hash.finish(),
            });
            let his = world.soldiers().rows()[usize::from(sim::PLAYER_SLOT)];
            let full = Weapon {
                ammo: 36,
                ..Weapon::NONE
            };
            waiting += usize::from(his.weapon != full);
        }
        assert_eq!(lines.len(), recording.steps.len());
        let text = hashes_text(&bytes, &lines);
        let (_, below) = text.split_once('\n').expect("a first line");
        assert_eq!(hex(&sha256(below.as_bytes())), before, "{name}");
        waits.push((name, waiting));
    }
    // The ticks on which his gun was not at rest and full: he sprints only in `walk`.
    assert_eq!(waits, [("first-loop", 0), ("lane-walk", 0), ("walk", 409)]);
}

/// The shot joined the authority's part of the state (the spread stream's place, the tick's count of shots and its
/// shots) and changed nothing else a recording can see (the advisor agent's condition 6 for the shot): with those
/// fields left out, and the dummy's (each row's health and each slot's count down, which no recording alone
/// counts), every tick's two hashes are main's of before (4ba45194), for all four recordings, so every shared column
/// is main's byte for byte; `shoot` by its route of before played alone, as it now plays on with the yard's dummy
/// (read part by part in `shoot_fires.rs`). So the magazine and the reload changed no shot while there are rounds: the
/// gun here has more than the route fires (`bottomless`). And in `shoot` the shot's fields left out did not stay zero: its 345
/// shots are the tick's lists' 345 rows, one a tick at most, and the stream's place counts them.
#[test]
fn the_hashes_of_before_the_shot_come_back_with_its_fields_left_out() {
    // Since the dummy and the hit `shoot` plays with the map's targets and goes on to the yard's dummy: its route up
    // to "at rest again", played alone, is the trigger's recording of before, step for step.
    let mut old_route = 0;
    for stretch in SHOOT_ROUTE {
        old_route += stretch.steps as usize;
        if stretch.name == "at rest again" {
            break;
        }
    }
    assert_eq!(old_route, 983);
    let mut fired = Vec::new();
    for (name, before) in BEFORE_THE_SHOT {
        let bytes = read(&format!("{name}.rec"));
        let mut recording = before_the_slopes(name);
        if name == "shoot" {
            recording.header.mode = MODE_ALONE;
            recording.steps.truncate(old_route);
        }
        let content = bottomless(frozen(&folder(), name).unwrap_or_else(|why| panic!("{why}")));
        recording.header.content_hash = sha256(&content);
        let mut replay = Replay::new(&recording, &content).expect("this build replays it");
        let (mut lines, mut not_zero, mut rows) = (Vec::new(), 0_usize, 0_usize);
        while let Some(with) = replay.next() {
            let world = replay.sim().local().room().world();
            let mut less = Less::new(the_shot_or_the_dummy);
            world.visit(&mut less);
            let listed = world.shots().len();
            assert!(listed <= 1, "{name}: {listed} shots in one tick");
            // The shot's: the stream's place, the count and each shot's 13 fields; the dummy's: each row's health
            // and each slot's six of its count down.
            assert_eq!(
                less.left_out,
                2 + 13 * listed + 7 * sim::soldiers::MAX_SOLDIERS
            );
            assert_eq!(
                less.bytes,
                sim::SHARED_STATE_BYTES + sim::SEED_BYTES - 4 * sim::soldiers::MAX_SOLDIERS,
                "{name}: the state of before, byte for byte in length"
            );
            lines.push(TickHashes {
                tick: with.tick,
                shared: less.shared,
                whole: less.hash.finish(),
            });
            // Whether the shot's fields held more than zeros (his health, the dummy's, always does: read apart).
            let mut shot_only = Less::new(the_shot);
            world.visit(&mut shot_only);
            not_zero += usize::from(shot_only.left_not_zero);
            rows += listed;
        }
        assert_eq!(lines.len(), recording.steps.len());
        let text = hashes_text(&bytes, &lines);
        let (_, below) = text.split_once('\n').expect("a first line");
        assert_eq!(hex(&sha256(below.as_bytes())), before, "{name}");
        fired.push((name, rows, not_zero > 0));
    }
    assert_eq!(
        fired,
        [
            ("first-loop", 0, false),
            ("lane-walk", 0, false),
            ("shoot", 345, true),
            ("walk", 0, false)
        ]
    );
}

/// The frozen content of `first-loop` with the yard's two walkers taken out of its map: each one's spawn, whole, which
/// must stand there once.
fn without_the_walkers() -> Vec<u8> {
    let frozen = frozen(&folder(), "first-loop").unwrap_or_else(|why| panic!("{why}"));
    let mut text = String::from_utf8(frozen).expect("the frozen content is text");
    for ([x, y, z], facing, id) in [
        (["30", "0", "18"], 90, "target_yard_a_walk"),
        (["24.5", "0", "-7"], 0, "target_yard_b_walk"),
    ] {
        let spawn = format!(
            "    {{\n      \"at\": [\n        {x},\n        {y},\n        {z}\n      ],\n      \
             \"facing_deg\": {facing},\n      \"id\": \"{id}\"\n    }},\n"
        );
        // The map is a string inside the bundle: its quotes and its line ends are written escaped.
        let written = spawn.replace('"', "\\\"").replace('\n', "\\n");
        assert_eq!(text.matches(&written).count(), 1, "{id}");
        text = text.replace(&written, "");
    }
    text.into_bytes()
}

/// The walkers, the aim taken along with a body and the view time changed no match of before: on the content without
/// the walkers every tick's two hashes are main's, with nothing left out, for the three recordings with nobody else in
/// them (`walk` up to its slopes) and for `shoot` up to its last part, the yard's dummy hit, felled and back among
/// them. Nor did the slope limit, nor the numbers for head, body and legs: the table is version 7 here, and every hash
/// is still that of before. Nor the magazine and the reload while there are rounds: the gun's magazine is one no route
/// empties, and the rounds are read as 0.
#[test]
fn the_hashes_of_before_the_walkers_come_back() {
    let before_them = bottomless(without_the_walkers());
    for (name, before) in BEFORE_THE_WALKERS {
        let bytes = read(&format!("{name}.rec"));
        let mut recording = before_the_slopes(name);
        recording.header.content_hash = sha256(&before_them);
        if name == "shoot" {
            recording.steps.truncate(1_396);
        }
        let mut replay = Replay::new(&recording, &before_them).expect("this build replays it");
        let mut lines = Vec::new();
        while let Some(with) = replay.next() {
            let mut whole = Less::new(|_| false);
            replay.sim().local().room().world().visit(&mut whole);
            lines.push(TickHashes {
                tick: with.tick,
                shared: whole.shared,
                whole: whole.hash.finish(),
            });
        }
        assert_eq!(lines.len(), recording.steps.len());
        let text = hashes_text(&bytes, &lines);
        let (_, below) = text.split_once('\n').expect("a first line");
        assert_eq!(hex(&sha256(below.as_bytes())), before, "{name}");
    }
}

/// The rifle made the soldier's row two bytes longer (the rounds of the gun he put away) and changed nothing else in a
/// match with one gun: with those two bytes left out, every tick's two hashes are main's of before (6a138847), for all
/// five recordings as they were then, reloads and all: `shoot` up to its shots at the dummy's boots and head.
#[test]
fn the_hashes_of_before_the_rifle_come_back_with_the_second_gun_s_rounds_left_out() {
    for (name, before) in BEFORE_THE_RIFLE {
        let bytes = read(&format!("{name}.rec"));
        let mut recording = Recording::decode(&bytes).expect("a committed recording reads");
        if name == "shoot" {
            recording.steps.truncate(1_496);
        }
        let content = frozen(&folder(), name).unwrap_or_else(|why| panic!("{why}"));
        let mut replay = Replay::new(&recording, &content).expect("this build replays it");
        let mut lines = Vec::new();
        while let Some(with) = replay.next() {
            let mut less = Less {
                rounds: true,
                ..Less::new(|_| false)
            };
            replay.sim().local().room().world().visit(&mut less);
            lines.push(TickHashes {
                tick: with.tick,
                shared: less.shared,
                whole: less.hash.finish(),
            });
        }
        assert_eq!(lines.len(), recording.steps.len());
        let text = hashes_text(&bytes, &lines);
        let (_, below) = text.split_once('\n').expect("a first line");
        assert_eq!(hex(&sha256(below.as_bytes())), before, "{name}");
    }
}

/// A copy of the recordings' folder with one thing done to it, in the test run's own scratch folder: the frozen
/// content as it is committed, and every file the scripts make from it.
fn changed(case: &str, change: impl Fn(&Path)) -> Result<(), String> {
    let copy = Path::new(env!("CARGO_TARGET_TMPDIR")).join(format!("recordings-{case}"));
    let _ = std::fs::remove_dir_all(&copy);
    std::fs::create_dir_all(&copy).expect("a scratch folder");
    for (name, _, _) in RECORDINGS {
        let content = frozen(&folder(), name).unwrap_or_else(|why| panic!("{why}"));
        std::fs::write(copy.join(frozen_name(name)), content).expect("a scratch file");
    }
    for (name, bytes) in made(&folder()).expect("the scripts make their files") {
        std::fs::write(copy.join(name), bytes).expect("a scratch file");
    }
    change(&copy);
    let result = check(&copy);
    std::fs::remove_dir_all(&copy).expect("the scratch folder goes");
    result
}

/// The check fails, naming the file, on each way a folder can differ from what the scripts make; for a hashes file
/// it names the step.
#[test]
fn the_check_names_each_file_that_differs_is_missing_or_is_not_listed() {
    assert_eq!(changed("untouched", |_| ()), Ok(()));
    let flip = |name: &'static str, at: usize| {
        move |folder: &Path| {
            let mut bytes = std::fs::read(folder.join(name)).expect("the file");
            bytes[at] ^= 1;
            std::fs::write(folder.join(name), bytes).expect("the file");
        }
    };
    // One bit of one step's input: the header's length is the file's less its 1,800 steps of 68 bytes.
    let header = read("first-loop.rec").len() - 1_800 * 68;
    let rec =
        changed("rec", flip("first-loop.rec", header + 900 * 68 + 9)).expect_err("a changed .rec");
    assert_eq!(rec, "first-loop.rec differs");
    // The frozen content gone, or one bit of it changed: the scripts cannot make the recording on it, by name.
    let gone = changed("content-gone", |folder| {
        std::fs::remove_file(folder.join("first-loop.content.json")).expect("the file goes");
    })
    .expect_err("no frozen content");
    assert!(
        gone.starts_with("first-loop: its frozen content: first-loop.content.json: "),
        "{gone}"
    );
    let content = changed("content", flip("first-loop.content.json", 40))
        .expect_err("a changed frozen content");
    assert!(
        content.starts_with("first-loop: the content is not the recording's: "),
        "{content}"
    );
    // One hex digit of the shared hash of step 900: the line is "900 <16 hex> <16 hex>\n".
    let hashes = String::from_utf8(read("first-loop.hashes")).expect("text");
    let line = hashes.find("\n900 ").expect("step 900's line") + 1;
    let digit = changed("hashes", |folder| {
        let mut bytes = std::fs::read(folder.join("first-loop.hashes")).expect("the file");
        bytes[line + 4] = if bytes[line + 4] == b'0' { b'1' } else { b'0' };
        std::fs::write(folder.join("first-loop.hashes"), bytes).expect("the file");
    })
    .expect_err("a changed digit");
    assert!(
        digit.starts_with(
            "first-loop.hashes differs: the file against this build, step 900: expected tick 900 "
        ),
        "{digit}"
    );
    // A file gone, and a file nobody makes.
    let gone = changed("gone", |folder| {
        std::fs::remove_file(folder.join("first-loop.vector.txt")).expect("the file goes");
    });
    assert!(
        gone.expect_err("a missing file")
            .starts_with("first-loop.vector.txt: ")
    );
    let extra = changed("extra", |folder| {
        std::fs::write(folder.join("stray.rec"), b"SHMBLREC").expect("a scratch file");
    });
    assert_eq!(
        extra.expect_err("an unlisted file"),
        "\"stray.rec\" is in the folder and no script makes it"
    );
    // A link in a file's place is refused by the check and by the writer, which writes nothing through it.
    #[cfg(unix)]
    {
        let outside = Path::new(env!("CARGO_TARGET_TMPDIR")).join("recordings-outside.txt");
        std::fs::write(&outside, b"not to be touched").expect("a scratch file");
        let link = changed("link", |folder| {
            std::fs::remove_file(folder.join("first-loop.rec")).expect("the file goes");
            std::os::unix::fs::symlink(&outside, folder.join("first-loop.rec")).expect("a link");
            let written = write(folder).expect_err("the writer refuses a link");
            assert!(
                written.ends_with("first-loop.rec\" is a link or not a plain file"),
                "{written}"
            );
        });
        let refused = link.expect_err("a link in a file's place");
        assert!(
            refused.contains("first-loop.rec\" is a link or not a plain file"),
            "{refused}"
        );
        assert_eq!(
            std::fs::read(&outside).expect("the scratch file"),
            b"not to be touched"
        );
        std::fs::remove_file(&outside).expect("the scratch file goes");
    }
    // The manifest itself is checked like every other file.
    let manifest = changed("manifest", flip(MANIFEST, 30)).expect_err("a changed manifest");
    assert_eq!(manifest, "manifest.txt differs");
}

/// Mustafa's LINKS-CHECK (c), 2026-11-26: the tests that read the recordings refuse anything that is not a plain
/// file. The links are planted in a scratch folder; no file they point at is opened.
#[cfg(unix)]
#[test]
fn the_plain_read_refuses_a_link_a_folder_and_a_name_that_is_a_path() {
    let scratch = Path::new(env!("CARGO_TARGET_TMPDIR")).join("plain-read");
    let _ = std::fs::remove_dir_all(&scratch);
    let folder = scratch.join("recordings");
    std::fs::create_dir_all(folder.join("sub.rec")).expect("scratch folders");
    std::fs::write(folder.join("a.rec"), b"the recording").expect("a scratch file");
    std::fs::write(scratch.join("outside.txt"), b"not a recording").expect("a scratch file");
    let link = |to: &Path, at: PathBuf| std::os::unix::fs::symlink(to, at).expect("a link");
    link(&scratch.join("outside.txt"), folder.join("link.rec"));
    link(Path::new("/dev/zero"), folder.join("zero.rec"));
    link(&folder, scratch.join("linked"));
    assert_eq!(read_plain(&folder, "a.rec"), Ok(b"the recording".to_vec()));
    let refused = |folder: &Path, name: &str| read_plain(folder, name).expect_err(name);
    // A link to a file outside, and a link to a file that never ends: refused unopened.
    for name in ["link.rec", "zero.rec", "sub.rec"] {
        let why = refused(&folder, name);
        assert!(
            why.ends_with(&format!("{name}\" is a link or not a plain file")),
            "{why}"
        );
    }
    assert!(refused(&folder, "missing.rec").starts_with("missing.rec: "));
    for name in ["", ".", "..", "../outside.txt", "sub.rec/a", "a\\b"] {
        assert!(
            refused(&folder, name).ends_with("is not a file's name"),
            "{name}"
        );
    }
    // The same file through a folder that is a link, with and without a separator at the path's end.
    for linked in ["linked", "linked/"] {
        let why = refused(&scratch.join(linked), "a.rec");
        assert!(
            why.ends_with("is a link or not a plain folder"),
            "{linked}: {why}"
        );
    }
    std::fs::remove_dir_all(&scratch).expect("the scratch folder goes");
}

/// No reader of a committed recording goes around the plain read: the two tests that only read make no file-system
/// call of their own; this file reads the committed folder (`folder()`) through `read_plain` alone; the library opens
/// a file in one place; and the two readers under Node go through their own helper, every other read there being of
/// a WebAssembly file. A text scan, so it holds what the sources say, not what a new reader elsewhere might do.
#[test]
fn the_committed_recordings_are_read_only_through_the_plain_read() {
    let root = Path::new(env!("CARGO_MANIFEST_DIR"));
    let source =
        |path: &str| String::from_utf8(std::fs::read(root.join(path)).expect(path)).expect(path);
    // The words looked for are put together here, so that this test does not find itself.
    let (call, read, committed) = (
        ["fs", "::"].concat(),
        ["fs", "::read"].concat(),
        ["folder", "()"].concat(),
    );
    for path in ["tests/two_instances.rs", "tests/two_processes.rs"] {
        let text = source(path);
        assert!(
            !text.contains(&call) && text.contains("read_plain(&folder, "),
            "{path}"
        );
    }
    let own = source("tests/recordings.rs");
    let around = own
        .lines()
        .find(|line| line.contains(&read) && line.contains(&committed));
    assert_eq!(around, None);
    assert!(own.contains("read_plain(&folder(), name)"));
    let library = source("src/files.rs");
    // `read_plain` is one call of `read_plain_within` with the folder's own cap; the open is in the second.
    let wrapper = library
        .split_once("pub fn read_plain(")
        .and_then(|(_, rest)| rest.split_once("\n}\n"));
    assert!(wrapper.is_some_and(|(body, _)| {
        body.trim_end()
            .ends_with("read_plain_within(folder, name, MAX_READ_BYTES)")
    }));
    let plain_read = library
        .split_once("pub fn read_plain_within(")
        .and_then(|(_, rest)| rest.split_once("\n}\n"));
    // One place opens a file to read it, inside `read_plain_within`; nothing reads a path whole, or opens one
    // another way. One place makes a file, and only under a name that is not there yet (`replace_plain`).
    let (open, whole) = (["File", "::open("].concat(), format!("{read}("));
    let made = ["File", "::options()"].concat();
    assert_eq!(library.matches(&made).count(), 1);
    assert!(
        library.split_once(&made).is_some_and(
            |(_, rest)| rest.contains(".create_new(true)") && !rest.contains(".read(true)")
        ),
        "a file made any other way than new"
    );
    let others = [
        ["read_to", "_string"].concat(),
        ["Open", "Options"].concat(),
    ];
    assert!(
        others.iter().all(|way| !library.contains(way)),
        "{others:?}"
    );
    let opened = plain_read.map(|(body, _)| body.matches(&open).count());
    let counts = (
        library.matches(&open).count(),
        library.matches(&whole).count(),
    );
    assert_eq!((counts, opened), ((1, 0), Some(1)));
    for path in [
        "../../packages/sim-worker/boundary/replay.test.mjs",
        "../../packages/e2e/tests/replay/determinism.spec.ts",
    ] {
        let text = source(path);
        assert!(text.contains("readPlainFile(recordings, "), "{path}");
        for line in text.lines().filter(|line| line.contains("readFileSync(")) {
            assert!(
                line.contains(".wasm"),
                "{path} reads a file that is no WebAssembly file: {line}"
            );
        }
    }
}

/// T-D (rust-reviewer's 11.7 row 30): the bundle decides the match's rules. The first recording is driven through
/// `Sim::create`, as its replay drives it, on its frozen bundle X and on Y, the same bundle with its movement's jump
/// reach alone changed (3.071 m to 2.5 m): the shared hashes agree on every step before his first jump, part on the
/// step that jump is taken (he is rising in X there), and stay apart while he is in the air.
#[test]
fn the_bundle_decides_the_jump() {
    use sim_wasm::Sim;
    let name = "first-loop";
    let recording =
        Recording::decode(&read(&format!("{name}.rec"))).expect("a committed recording reads");
    let x = frozen(&folder(), name).unwrap_or_else(|why| panic!("{why}"));
    let text = String::from_utf8(x.clone()).expect("the bundle is text");
    let reach = "\\\"jump_reach_m\\\": 3.071";
    assert_eq!(
        text.matches(reach).count(),
        1,
        "the frozen bundle's jump reach"
    );
    let y = text
        .replace(reach, "\\\"jump_reach_m\\\": 2.5")
        .into_bytes();
    let run = |bundle: &[u8]| {
        let mut sim = Sim::create(
            &recording.header.seed,
            u32::from(recording.header.mode),
            0,
            bundle,
        )
        .expect("the bundle plays");
        if let Some(first) = recording.steps.first() {
            sim.rebase(first.host_ms);
        }
        let mut ticks = Vec::new();
        for step in &recording.steps {
            devtools::replay::input(&mut sim, step);
            sim.step(step.host_ms);
            let row = sim.local().room().world().soldiers().rows()[0];
            ticks.push((sim.shared_hash(), row.velocity.y));
        }
        ticks
    };
    let (in_x, in_y) = (run(&x), run(&y));
    let parted = in_x
        .iter()
        .zip(&in_y)
        .position(|(a, b)| a.0 != b.0)
        .expect("the two bundles' matches part");
    assert!(parted > 0, "they agree before his first jump");
    assert!(
        in_x[parted].1 > 0.0,
        "on the step they part he is rising in X: {:?}",
        in_x[parted]
    );
    let apart = in_x[parted..]
        .iter()
        .zip(&in_y[parted..])
        .take_while(|(a, b)| a.0 != b.0)
        .count();
    assert!(
        apart >= 20,
        "they stay apart while he is in the air: {apart} steps"
    );
}
