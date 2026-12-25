//! The gun tuned in a running local match (the gun tuning panel; GUN-LIVE (a), a default for his veto): `Sim::tune_gun`
//! changes four numbers of one of the match's guns between two steps, and nothing else. Held here, on the game's own
//! content, his two guns, and on the test bundle, whose one gun has both spreads above 0:
//!
//! - the content's own four numbers give back the very gun the match began with, bit for bit, and the match then runs
//!   tick for tick as one that was never tuned: that is the panel's reset, and it is what a match with no panel is;
//! - each of the four is the one the next shots go by, and every other number of the gun stays the content's, and so does
//!   his other gun; a rank with no gun is refused;
//! - numbers no gun can have are refused as one, the gun unchanged, and nothing panics;
//! - a tune in the middle of a gap or of the wait after a sprint, to a longer or a shorter one, runs on.
//!
//! The shared hash covers no rule, so the gun is compared by its own bits beside it.

use sim::weapon::Gun;
use sim::{BUTTON_FIRE, BUTTON_SPRINT, PLAYER_SLOT, SEED_BYTES};
use sim_wasm::{MODE_LOCAL_TARGETS, Sim};

const FIRE: u32 = 1 << BUTTON_FIRE;
const SPRINT: u32 = 1 << BUTTON_SPRINT;
/// A walk along +x, as the post's move word.
const EAST: u32 = 127;
/// The SMG's four numbers, as his content holds them.
const SMG: [f64; 4] = [0.072, 0.0, 0.0, 0.15];
/// The rifle's.
const RIFLE: [f64; 4] = [0.2, 0.022, 0.006, 0.25];
/// The test bundle's.
const MADE: [f64; 4] = [0.09, 0.05, 0.02, 0.2];

/// The game's own content, as a local match is made on it.
fn game() -> Vec<u8> {
    let map = include_str!("../../../content/maps/test-scene.json");
    let soldier = include_str!("../../../content/movement/soldier.json");
    let smg = include_str!("../../../content/weapons/smg.json");
    let rifle = include_str!("../../../content/weapons/rifle.json");
    content::bundle::write(&[
        ("maps/test-scene.json", map),
        ("movement/soldier.json", soldier),
        ("weapons/rifle.json", rifle),
        ("weapons/smg.json", smg),
    ])
    .into_bytes()
}

/// The same with a magazine no test here empties.
fn deep() -> Vec<u8> {
    let text = String::from_utf8(game()).expect("text");
    let deep = text.replace(r#"\"magazine\": 36"#, r#"\"magazine\": 1000"#);
    assert_ne!(text, deep);
    deep.into_bytes()
}

fn a_match(bundle: &[u8]) -> Sim {
    Sim::create(&[7; SEED_BYTES], MODE_LOCAL_TARGETS, 0, bundle).expect("a local match")
}

fn tune_of(sim: &mut Sim, rank: u32, [interval, rest, sights, wait]: [f64; 4]) -> bool {
    sim.tune_gun(rank, interval, rest, sights, wait)
}

/// The same for the gun he starts with.
fn tune(sim: &mut Sim, four: [f64; 4]) -> bool {
    tune_of(sim, 0, four)
}

fn gun_of(sim: &Sim, rank: u8) -> Gun {
    *sim.local().room().gun(rank).expect("the match has the gun")
}

fn gun(sim: &Sim) -> Gun {
    gun_of(sim, 0)
}

/// Every number of a gun, the floats by their bits.
fn bits(gun: &Gun) -> [u32; 14] {
    let counts = [
        gun.interval,
        gun.raise,
        gun.click_keep,
        gun.magazine,
        gun.reload,
        gun.band_from,
        gun.band_to,
    ]
    .map(u32::from);
    let floats = [
        gun.range_m,
        gun.spread_tan,
        gun.spread_tan_sights,
        gun.damage,
        gun.falloff_start,
        gun.falloff_end,
        gun.falloff_min,
    ]
    .map(f32::to_bits);
    let mut all = [0; 14];
    all[..7].copy_from_slice(&counts);
    all[7..].copy_from_slice(&floats);
    all
}

/// One step on a post with these held buttons, this many clicks of fire and presses of Q so far, this move and a ray
/// onto the floor beside him, and whether a shot of his left on it.
fn posted(sim: &mut Sim, number: u32, held: u32, [clicks, swaps]: [u32; 2], movement: u32) -> bool {
    let (p1, p2) = (clicks << 24, swaps << 8);
    sim.input(
        number, held, 0, p1, p2, 0, movement, 4.0, 12.0, 3.0, 0.1, -1.0, 0.05, 0, 0,
    );
    sim.step(f64::from(number));
    !sim.local().room().world().shots().is_empty()
}

/// The same with no press: the buttons are held.
fn step(sim: &mut Sim, number: u32, held: u32, movement: u32) -> bool {
    posted(sim, number, held, [0, 0], movement)
}

/// The steps from 1 to `steps` on which a shot leaves while the fire button is held on every one.
fn held_fire(sim: &mut Sim, from: u32, steps: u32) -> Vec<u32> {
    (from..from + steps)
        .filter(|number| step(sim, *number, FIRE, 0))
        .collect()
}

#[test]
fn the_content_s_own_numbers_are_the_gun_the_match_began_with_and_every_tick_is_as_if_never_tuned()
{
    let test = content::bundle::test_bundle().into_bytes();
    for (bundle, own) in [(game(), vec![SMG, RIFLE]), (test, vec![MADE])] {
        let (mut plain, mut tuned) = (a_match(&bundle), a_match(&bundle));
        let mut fired = [0; 2];
        for number in 1..=1_800 {
            // He walks, sprints and fires in turns, and swaps, so the gap and the waits all run; the second match is
            // given the content's own numbers of each gun again and again, in the middle of each.
            let (held, movement) = match number / 45 % 4 {
                0 => (FIRE, 0),
                1 => (SPRINT, EAST),
                2 => (FIRE, EAST),
                _ => (0, 0),
            };
            for (rank, four) in (0..).zip(&own).filter(|_| number % 7 == 0) {
                assert!(tune_of(&mut tuned, u32::from(rank), *four));
                let guns = [&plain, &tuned].map(|sim| bits(&gun_of(sim, rank)));
                assert_eq!(guns[0], guns[1], "step {number}, gun {rank}");
            }
            let swaps = [0, number / 200];
            if posted(&mut plain, number, held, swaps, movement) {
                fired[usize::from(plain.local().room().world().shots()[0].gun)] += 1;
            }
            posted(&mut tuned, number, held, swaps, movement);
            let worlds = [&plain, &tuned].map(|sim| sim.local().room().world());
            assert_eq!(
                worlds[0].state_hash(),
                worlds[1].state_hash(),
                "step {number}"
            );
            assert_eq!(plain.shared_hash(), tuned.shared_hash(), "step {number}");
            assert_eq!(
                plain.local().block(),
                tuned.local().block(),
                "step {number}"
            );
        }
        assert!(fired[0] > 100, "{fired:?} shots");
        assert_eq!(fired[1] > 2, own.len() == 2, "{fired:?} shots");
    }
}

#[test]
fn each_of_the_four_numbers_is_the_one_the_next_shots_go_by_and_nothing_else_of_the_gun_moves() {
    let mut sim = a_match(&deep());
    let began = gun(&sim);
    // The SMG's pace: 2.16 ticks a shot.
    let shots = held_fire(&mut sim, 1, 60);
    assert!(
        shots
            .windows(2)
            .all(|two| two[1] - two[0] == 2 || two[1] - two[0] == 3)
    );
    // A shot every 0.2 s is one every six ticks; the gap that was running when the number changed runs out as it was.
    assert!(tune(&mut sim, [0.2, 0.05, 0.02, 0.5]));
    let shots = held_fire(&mut sim, 61, 120);
    assert!(
        shots.windows(2).skip(1).all(|two| two[1] - two[0] == 6),
        "{shots:?}"
    );
    // The spreads are the test gun's own: their tangents are the ones the content's reading gives.
    let made = a_match(content::bundle::test_bundle().as_bytes());
    let now = gun(&sim);
    assert_eq!(
        [now.spread_tan, now.spread_tan_sights].map(f32::to_bits),
        [gun(&made).spread_tan, gun(&made).spread_tan_sights].map(f32::to_bits)
    );
    assert!(now.spread_tan > now.spread_tan_sights && now.spread_tan_sights > 0.0);
    let rest = Gun {
        interval: began.interval,
        raise: began.raise,
        spread_tan: began.spread_tan,
        spread_tan_sights: began.spread_tan_sights,
        ..now
    };
    assert_eq!(bits(&rest), bits(&began));
    // The wait after a sprint: 0.5 s is 15 ticks from the last sprinting one; then the content's 0.15 s, 5 at most.
    let mut waits = Vec::new();
    let mut number = 181;
    for wait in [0.5, 0.15] {
        assert!(tune(&mut sim, [0.072, 0.0, 0.0, wait]));
        for _ in 0..30 {
            step(&mut sim, number, SPRINT, EAST);
            number += 1;
        }
        let first = held_fire(&mut sim, number, 40)[0] - number;
        waits.push(first);
        number += 40;
    }
    assert_eq!(waits, [15, 5], "ticks from the last sprinting one");
}

#[test]
fn a_tune_of_one_gun_leaves_his_other_and_a_rank_with_no_gun_is_refused() {
    let mut sim = a_match(&game());
    let guns = |sim: &Sim| [0, 1].map(|rank| bits(&gun_of(sim, rank)));
    let (own, four) = (guns(&sim), [0.5, 0.05, 0.02, 1.0]);
    for (rank, content) in [(0, SMG), (1, RIFLE)] {
        assert!(tune_of(&mut sim, rank, four));
        // Of that gun its interval, its wait and its two spreads have moved, of the other nothing.
        let (now, rank_at) = (guns(&sim), usize::try_from(rank).expect("a rank"));
        let moved: Vec<usize> = (0..14)
            .filter(|at| now[rank_at][*at] != own[rank_at][*at])
            .collect();
        assert_eq!(moved, [0, 1, 8, 9], "gun {rank}");
        assert_eq!(now[1 - rank_at], own[1 - rank_at], "beside gun {rank}");
        assert!(tune_of(&mut sim, rank, content));
        assert_eq!(guns(&sim), own, "gun {rank} back");
    }
    // No third gun, and no rank that comes round to one of the two in fewer bits.
    for rank in [2, 255, 256, 257, 1 << 16, u32::MAX] {
        assert!(!tune_of(&mut sim, rank, four), "rank {rank}");
        assert_eq!(guns(&sim), own, "rank {rank}");
    }
    // A match with one gun gets no second one.
    let mut one = a_match(content::bundle::test_bundle().as_bytes());
    let began = bits(&gun(&one));
    assert!(!tune_of(&mut one, 1, four));
    assert!(one.local().room().gun(1).is_none());
    assert_eq!(bits(&gun(&one)), began);
}

/// Q, then fire held: the wait is the tuned number of the gun he takes up. And the gap of the gun he put away runs on
/// under it, however long it was tuned: the later of the two rules his first shot.
#[test]
fn the_wait_after_a_swap_is_the_tuned_one_and_the_gap_of_the_gun_put_away_runs_on() {
    for (wait, ticks) in [(0.25, 9), (1.0, 31)] {
        let mut sim = a_match(&game());
        assert!(tune_of(&mut sim, 1, [0.2, 0.022, 0.006, wait]));
        // Q is on step 5.
        let first = (1..=60).find(|number| {
            let held = if *number > 5 { FIRE } else { 0 };
            posted(&mut sim, *number, held, [0, u32::from(*number >= 5)], 0)
        });
        assert_eq!(first, Some(5 + ticks), "a wait of {wait} s");
    }
    for (interval, ticks) in [(0.2, 6), (0.5, 14)] {
        let mut sim = a_match(&game());
        assert!(tune_of(&mut sim, 1, [interval, 0.022, 0.006, 0.25]));
        // The rifle in his hand; its one shot on step 30, Q on step 31, then the SMG held.
        let shots: Vec<u32> = (1..=60)
            .filter(|number| {
                let held = if *number > 31 { FIRE } else { 0 };
                let counts = [u32::from(*number >= 30), 1 + u32::from(*number >= 31)];
                posted(&mut sim, *number, held, counts, 0)
            })
            .take(2)
            .collect();
        assert_eq!(shots, [30, 31 + ticks], "a gap of {interval} s");
    }
}

#[test]
fn numbers_no_gun_can_have_are_refused_as_one_and_the_match_keeps_its_gun() {
    let mut sim = a_match(&game());
    assert!(tune(&mut sim, [0.1, 0.03, 0.01, 0.3]));
    let kept = bits(&gun(&sim));
    let hostile = [
        f64::NAN,
        -f64::NAN,
        f64::INFINITY,
        f64::NEG_INFINITY,
        f64::MAX,
        f64::MIN,
        -0.0,
        -1e-300,
        -1.0,
        10.000_001,
    ];
    let mut refused = 0;
    for place in 0..4 {
        for number in hostile {
            let mut four = [0.1, 0.03, 0.01, 0.3];
            four[place] = number;
            assert!(!tune(&mut sim, four), "{number} in place {place}");
            assert_eq!(bits(&gun(&sim)), kept, "{number} in place {place}");
            refused += 1;
        }
    }
    // Inside the content's range and still no gun: more than one shot a tick; and a spread past its own range.
    for four in [
        [0.033, 0.0, 0.0, 0.15],
        [1e-9, 0.0, 0.0, 0.15],
        [0.0, 0.0, 0.0, 0.15],
        [0.1, 1.500_001, 0.0, 0.15],
        [0.1, 0.0, 1.500_001, 0.15],
    ] {
        assert!(!tune(&mut sim, four), "{four:?}");
        assert_eq!(bits(&gun(&sim)), kept, "{four:?}");
    }
    assert_eq!(refused, 40);
    // The ends themselves are guns, and a match fires with each: every tick, and once in the ten seconds.
    for (four, shots) in [
        ([1.0 / 30.0, 0.0, 0.0, 0.0], 29),
        ([10.0, 1.5, 1.5, 10.0], 1),
    ] {
        let mut sim = a_match(&game());
        assert!(tune(&mut sim, four), "{four:?}");
        assert_eq!(held_fire(&mut sim, 1, 30).len(), shots, "{four:?}");
    }
}

/// His weapon's timers run on as they stand: a gap, a wait after a sprint and a kept click that ran when the gun was
/// tuned end as they would have, neither cut to the new gun's nor started over; the new numbers rule the next ones.
#[test]
fn a_gap_a_wait_and_a_kept_click_that_run_at_a_tune_end_as_they_were() {
    let (fast, slow) = ([1.0 / 30.0, 0.0, 0.0, 0.0], [1.0, 0.0, 0.0, 1.0]);
    for (before, after, shots) in [
        (slow, fast, vec![32, 33, 34, 35]),
        ([0.2, 0.0, 0.0, 0.0], slow, vec![8]),
    ] {
        // The first shot leaves on step 2; the tune falls after step 4, inside its gap.
        let mut sim = a_match(&game());
        assert!(tune(&mut sim, before));
        assert_eq!(held_fire(&mut sim, 1, 4), [2]);
        assert!(tune(&mut sim, after));
        assert_eq!(held_fire(&mut sim, 5, 31), shots, "the gap of {before:?}");
        // The wait: he sprints on the old gun and holds fire; the tune falls after his first step of holding it.
        let mut sim = a_match(&game());
        assert!(tune(&mut sim, before));
        for number in 1..=30 {
            step(&mut sim, number, SPRINT, EAST);
        }
        let wait = if before == slow { 30 } else { 0 };
        let mut first = held_fire(&mut sim, 31, 1);
        assert!(tune(&mut sim, after));
        first.extend(held_fire(&mut sim, 32, 40));
        assert_eq!(first[0], 31 + wait, "the wait of {before:?}");
    }
    // A click kept in a gap of six steps leaves at that gap's end, though the gun is then one of a shot a second.
    let mut sim = a_match(&game());
    assert!(tune(&mut sim, [0.2, 0.0, 0.0, 0.0]));
    assert_eq!(held_fire(&mut sim, 1, 4), [2]);
    let tapped = |sim: &mut Sim, number| posted(sim, number, 0, [1, 0], 0);
    assert!(!tapped(&mut sim, 5) && tune(&mut sim, slow));
    let left: Vec<u32> = (6..=40)
        .filter(|number| tapped(&mut sim, *number))
        .collect();
    assert_eq!(left, [8]);
}

/// The timers the old gun set are longer than the new gun's own, or shorter: the step takes either. Every tune here
/// falls at another place of the gap and of the wait after a sprint.
#[test]
fn a_tune_in_the_middle_of_a_gap_or_a_wait_runs_on() {
    let mut sim = a_match(&game());
    let guns = [
        [10.0, 0.0, 0.0, 10.0],
        [1.0 / 30.0, 0.05, 0.02, 0.0],
        [0.5, 0.0, 0.0, 1.0],
        SMG,
    ];
    let mut shots = 0;
    for number in 1..=6_000_u32 {
        if number % 11 == 0 {
            assert!(tune(&mut sim, guns[number as usize / 11 % guns.len()]));
        }
        let (held, movement) = if number % 97 < 20 {
            (SPRINT, EAST)
        } else {
            (FIRE, 0)
        };
        shots += u32::from(step(&mut sim, number, held, movement));
        let weapon = sim.local().room().world().soldiers().rows()[usize::from(PLAYER_SLOT)].weapon;
        assert!(weapon.cooldown <= 30_000 && weapon.raise <= 30_100);
    }
    assert!(shots > 100, "{shots} shots");
    assert_eq!(sim.local().room().counters().refused(), 0);
}
