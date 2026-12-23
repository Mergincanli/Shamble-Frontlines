//! The made gun's turned shots, the same bits natively and in WebAssembly (the advisor agent's condition 12 for the
//! shot): the content crate's test bundle, whose made gun spreads 0.05 rad from the hip and 0.02 at the sights, played
//! by the players' own `Sim` on a public test seed, step by step from one script, and each block's shots read from
//! the block's shots section and written as text. The committed text (`crates/devtools/vectors/spread-shots.txt`,
//! the bundle beside it as `spread-shots.content.json`) is this build's: the Node boundary test
//! (`packages/sim-worker/boundary/spread-shots.test.mjs`) and the browser's determinism spec run the built players'
//! file on the same steps and must give every line. `SHAMBLE_WRITE_SPREAD=1` writes both files again.

use std::fs;
use std::path::{Path, PathBuf};

use client_endpoint::layout::{field, section, section_offset};
use sim::collision::StaticWorld;
use sim::rules::Rules;
use sim::shot;
use sim::weapon::Gun;
use sim_wasm::{MODE_LOCAL, Sim};

const TEXT: &str = "spread-shots.txt";
const BUNDLE: &str = "spread-shots.content.json";
const FIRST_LINE: &str = "shamble-spread-shots 1";
/// A public test seed: it starts with the mark a live match refuses (C3).
const SEED: [u8; 32] = *b"TESTSEED-the-made-gun-s-spread!!";
/// The fire button's and the aiming button's bits in the held word.
const FIRE: u32 = 1 << sim::BUTTON_FIRE;
const AIM: u32 = 1 << sim::BUTTON_AIM;
/// The script's steps: two to join, then fire held from the hip, then fire held in the sights.
const STEPS: u32 = 122;
const SIGHTS_FROM: u32 = 62;

fn folder() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../devtools/vectors")
}

/// A committed file's bytes, when it is a plain file (a link or anything else is refused).
fn read_plain(name: &str) -> Vec<u8> {
    let path = folder().join(name);
    let kind = fs::symlink_metadata(&path).map(|meta| meta.file_type());
    assert!(
        kind.is_ok_and(|kind| kind.is_file()),
        "{name} is not a plain file"
    );
    fs::read(&path).unwrap_or_else(|why| panic!("{name}: {why}"))
}

/// Step `step`'s input, as the page posts it: the held buttons and the cursor's ray. From the second step on the ray
/// comes down onto the test map's one shape, the step from (0, 0, 0) to (1, 0.55, 1), at (0.5, 0.5): 5.5 m along +z
/// and 0.5 m along +x from his spawn at (0, 0, -5). His shots leave at a slant across the map, so the spread's turn
/// multiplies and adds numbers no f32 holds exactly, where a fused multiply-add would round otherwise (the shot's
/// review, M1: along +x from that spawn every product was exact); each stops on the step.
fn input(step: u32) -> (u32, [f32; 6]) {
    let held = match step {
        0..2 => 0,
        2..SIGHTS_FROM => FIRE,
        _ => FIRE | AIM,
    };
    let ray = if step == 0 {
        [0.0; 6]
    } else {
        [0.5, 20.0, 0.5, 0.0, -1.0, 0.0]
    };
    (held, ray)
}

/// A little-endian word of the block.
fn word(block: &[u8], at: usize) -> u32 {
    u32::from_le_bytes([block[at], block[at + 1], block[at + 2], block[at + 3]])
}

/// The block's shots as one line's answer: their count, then each shot's shooter, its six floats' bits, its gun and
/// what stopped it.
fn shots_of(block: &[u8]) -> (usize, String) {
    let count_at = field("header", "shot_count").expect("the count").offset as usize;
    let rows = section_offset("shots").expect("the shots' section") as usize;
    let stride = section("shots").expect("the shots' section").stride as usize;
    let at = |name: &str| field("shots", name).expect("the field").offset as usize;
    let count = word(block, count_at) as usize;
    let mut answer = count.to_string();
    for row in (rows..).step_by(stride).take(count) {
        answer.push_str(&format!(" {:08x}", word(block, row + at("shooter"))));
        for name in ["start_x", "start_y", "start_z", "end_x", "end_y", "end_z"] {
            answer.push_str(&format!(" {:08x}", word(block, row + at(name))));
        }
        let (gun, stop) = (block[row + at("gun")], block[row + at("stop")]);
        answer.push_str(&format!(" {gun} {stop}"));
    }
    (count, answer)
}

/// The text this build gives on `bundle`: the first line, the seed, then one line a step: the post's number, the held
/// word, the four words of press counts and the move (all 0 here), the ray's six numbers by their bits, and after
/// " -> " the block's shots. Also the count of shots from the hip and at the sights, and how many shots the spread
/// turned: each shot of the world's list against the same shot with no turn.
fn made(bundle: &[u8]) -> (String, [usize; 2], usize) {
    let set = content::load(bundle).expect("the bundle loads");
    let map = set.map(sim_wasm::LOCAL_MAP).expect("its map");
    let statics = StaticWorld::build(map).expect("it builds");
    let gun = Gun::take(&set.weapons()[0]).expect("the made gun plays");
    let rules = Rules {
        gun: Some(gun),
        ..Rules::take(&set.movements()[0]).expect("its movement table plays")
    };
    let mut sim = Sim::create(&SEED, MODE_LOCAL, 0, bundle).expect("the made gun's match");
    let seed: String = SEED.iter().map(|byte| format!("{byte:02x}")).collect();
    let mut text = format!("{FIRST_LINE}\nseed {seed}\n");
    let (mut fired, mut turned) = ([0, 0], 0);
    for step in 0..STEPS {
        let (held, ray) = input(step);
        let post = step + 1;
        sim.input(
            post, held, 0, 0, 0, 0, 0, ray[0], ray[1], ray[2], ray[3], ray[4], ray[5], 0, 0,
        );
        sim.step(0.0);
        let (count, answer) = shots_of(sim.local().block());
        let bits: Vec<String> = ray
            .iter()
            .map(|part| format!("{:08x}", part.to_bits()))
            .collect();
        text.push_str(&format!(
            "step {post} {held} 0 0 0 0 0 {} -> {answer}\n",
            bits.join(" ")
        ));
        fired[usize::from(held & AIM != 0)] += count;
        let world = sim.local().room().world();
        for listed in world.shots() {
            let his = world.soldiers().rows()[usize::from(listed.slot)];
            let aiming = his.flags & sim::soldiers::AIMING != 0;
            let straight = shot::fire(
                &statics,
                &shot::Bodies::NONE,
                &rules,
                &gun,
                his.position,
                his.facing,
                his.aim_cm,
                aiming,
                1 << 31,
            );
            turned += usize::from(listed.end != straight.1);
        }
    }
    (text, fired, turned)
}

#[test]
fn the_made_gun_s_turned_shots_are_the_committed_ones() {
    let bundle = content::bundle::test_bundle();
    if std::env::var("SHAMBLE_WRITE_SPREAD").as_deref() == Ok("1") {
        let (text, _, _) = made(bundle.as_bytes());
        fs::write(folder().join(BUNDLE), bundle.as_bytes()).expect("the bundle's file");
        fs::write(folder().join(TEXT), text).expect("the shots' file");
    }
    // The committed bundle is the content crate's test bundle, byte for byte.
    assert_eq!(read_plain(BUNDLE), bundle.as_bytes());
    let committed = String::from_utf8(read_plain(TEXT)).expect("text");
    let (text, fired, turned) = made(bundle.as_bytes());
    assert_eq!(
        text, committed,
        "this build's shots differ from the committed text"
    );
    // The script did its work: shots from the hip and at the sights, each turned by the spread.
    assert_eq!(fired, [22, 23]);
    assert_eq!(turned, 45);
    assert_eq!(committed.lines().count(), 2 + STEPS as usize);
}
