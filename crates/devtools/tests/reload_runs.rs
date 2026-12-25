//! The reload's recording loads his gun, and the rifle's changes and loads his two, where their scripts say (what
//! `shoot_fires.rs` is to the trigger's): his weapon's bytes are read after every step of the route, replayed natively on
//! its frozen content. A recording is compared on every target, and proves nothing about the reload or the swap unless its
//! presses really reach the guns.

use std::path::Path;

use devtools::files::frozen;
use devtools::replay::Replay;
use devtools::scripts::{Content, RELOAD_ROUTE, RIFLE_ROUTE, Script, reload, rifle};
use sim::soldiers::SPRINTING;
use sim::weapon::{RELOAD_TRIED, STOWED_TRIED, Weapon};

/// The ticks a magazine's first `count` shots leave on, the first on tick `from`: 2.16 ticks apart.
fn magazine(from: usize, count: usize) -> impl Iterator<Item = usize> {
    (0..count).map(move |shot| from + (216 * shot).div_ceil(100))
}

/// Each part of the route: its name, the steps a shot leaves on, the steps on which a reload ends and the gun is full,
/// and at its end the rounds, what is left of a reload, and whether that reload's try is used up. All steps are counted
/// from the part's first.
type Part = (&'static str, Vec<usize>, Vec<usize>, u16, u16, bool);

/// The route's parts, in its order.
#[rustfmt::skip]
fn parts() -> Vec<Part> {
    vec![
        ("at rest", vec![], vec![], 36, 0, false),
        // The 36th shot on step 76 starts the reload, and the gun is full and fires again on the 57th step after it.
        ("the empty gun's own reload", magazine(0, 36).chain(magazine(133, 3)).collect(), vec![133], 33, 0, false),
        ("early, with rounds left", vec![], vec![57], 36, 0, false),
        ("five shots", vec![0, 3, 5, 7, 9], vec![], 31, 0, false),
        ("a reload up to the band", vec![], vec![], 31, 5_700 - 2_300, false),
        // Loaded on the press, and the held button's shot leaves on that very step.
        ("a hit", vec![0, 3, 5, 7, 9], vec![0], 31, 0, false),
        ("a reload short of the band", vec![], vec![], 31, 5_700 - 1_100, false),
        ("too early", vec![], vec![], 31, 5_700 - 2_700, true),
        ("a second press, in the band", vec![], vec![57 - 28], 36, 0, false),
        ("two shots", vec![0, 3], vec![], 34, 0, false),
        ("a reload past the band", vec![], vec![], 34, 5_700 - 3_900, false),
        ("too late", vec![], vec![57 - 40], 36, 0, false),
        ("two more", vec![0, 3], vec![], 34, 0, false),
        ("a reload in a sprint", vec![], vec![], 34, 5_700 - 2_500, false),
        ("a hit in the sprint", vec![], vec![0], 36, 0, false),
        // The wait after a sprint: five steps with no shot.
        ("fire after the sprint", vec![5, 7, 9], vec![], 33, 0, false),
        // The gun's gap goes on from the sprint's wait, half a tick into step 4 (4.5, and 2.16 more a shot): the 33 rounds
        // left leave until step 71, then a magazine every 133 steps; the last one's reload is nine ticks old at the end.
        ("magazine after magazine", (0..33_usize).map(|shot| (98 + 216 * shot).div_ceil(100)).chain([128, 261, 394].into_iter().flat_map(|from| magazine(from, 36))).collect(), vec![128, 261, 394], 0, 5_700 - 900, false),
    ]
}

/// After each step of a recording: his weapon, whether he sprints and the rank of the gun a shot left from.
fn steps_of(name: &str, script: Script) -> Vec<(Weapon, bool, Option<u8>)> {
    let folder = Path::new(env!("CARGO_MANIFEST_DIR")).join("recordings");
    let bundle = frozen(&folder, name).expect("the frozen content");
    let recording = script(&Content::of(&bundle, "test-scene"));
    let mut replay = Replay::new(&recording, &bundle).expect("it replays");
    let mut every = Vec::new();
    while replay.next().is_some() {
        let world = replay.sim().local().room().world();
        let his = world.soldiers().rows()[usize::from(sim::PLAYER_SLOT)];
        let fired = world.shots().first().map(|shot| shot.gun);
        every.push((his.weapon, his.flags & SPRINTING != 0, fired));
    }
    every
}

#[test]
fn the_reload_recording_loads_his_gun_where_its_route_says() {
    let every = steps_of("reload", reload);
    let parts = parts();
    assert_eq!(
        RELOAD_ROUTE
            .iter()
            .map(|part| part.name)
            .collect::<Vec<_>>(),
        parts.iter().map(|part| part.0).collect::<Vec<_>>()
    );
    let mut first = 0;
    for (stretch, (name, shots, full, rounds, left, tried)) in RELOAD_ROUTE.iter().zip(parts) {
        let steps = first..first + stretch.steps as usize;
        let fired = steps.clone().filter(|step| every[*step].2.is_some());
        assert_eq!(
            fired.map(|step| step - first).collect::<Vec<_>>(),
            shots,
            "{name}"
        );
        // A reload ends where one was under way and none is: the gun is full, but for the shot of that same step.
        let ended =
            |step: &usize| *step > 0 && every[step - 1].0.reload > 0 && every[*step].0.reload == 0;
        let ends: Vec<usize> = steps.clone().filter(ended).collect();
        assert_eq!(
            ends,
            full.iter().map(|step| first + step).collect::<Vec<_>>(),
            "{name}"
        );
        for step in ends {
            assert_eq!(
                every[step].0.ammo + u16::from(every[step].2.is_some()),
                36,
                "{name}"
            );
        }
        let (weapon, _, _) = every[steps.end - 1];
        assert_eq!(
            (weapon.ammo, weapon.reload, weapon.flags & RELOAD_TRIED != 0),
            (rounds, left, tried),
            "{name}"
        );
        // He sprints through the whole of the two parts a sprint's name is in, and in no other.
        let sprint = name.ends_with("in a sprint") || name.ends_with("in the sprint");
        assert!(steps.clone().all(|step| every[step].1 == sprint), "{name}");
        first = steps.end;
    }
    assert_eq!(first, every.len());
}

/// Each part of the rifle's route: its name, the steps a shot leaves on and its gun's rank, the steps on which the gun in
/// his hand is loaded, and at its end that gun's rank, its flags, its rounds, what is left of its reload, and the rounds of
/// the gun put away. All steps are counted from the part's first.
type Swaps = (
    &'static str,
    Vec<(usize, u8)>,
    Vec<usize>,
    (u8, u8),
    [u16; 3],
);

#[rustfmt::skip]
fn swaps() -> Vec<Swaps> {
    vec![
        ("at rest", vec![], vec![], (0, 0), [36, 0, 1]),
        ("two shots of the SMG", vec![(0, 0), (3, 0)], vec![], (0, 0), [34, 0, 1]),
        ("the rifle taken up", vec![], vec![], (1, 0), [1, 0, 34]),
        // Nine ticks after the press it is up.
        ("the rifle's one shot", vec![(4, 1)], vec![], (1, 0), [0, 10_500 - 4_500, 34]),
        ("a hit and a shot", vec![(0, 1)], vec![0], (1, 0), [0, 10_500 - 900, 34]),
        ("away in the reload", vec![], vec![], (0, 0), [34, 0, 0]),
        ("back to the empty rifle", vec![], vec![105], (1, 0), [1, 0, 34]),
        ("another shot", vec![(0, 1)], vec![], (1, 0), [0, 10_500 - 900, 34]),
        ("too early", vec![], vec![], (1, RELOAD_TRIED), [0, 10_500 - 1_400, 34]),
        ("away after the miss", vec![], vec![], (0, STOWED_TRIED), [34, 0, 0]),
        ("back after the miss", vec![], vec![], (1, RELOAD_TRIED), [0, 10_500 - 4_900, 34]),
        ("a second press, in the band", vec![], vec![105 - 50], (1, 0), [1, 0, 34]),
        ("a sprint with the rifle", vec![], vec![], (1, 0), [1, 0, 34]),
        ("a swap in the sprint", vec![], vec![], (0, 0), [34, 0, 1]),
        ("the SMG after the sprint", vec![(5, 0), (7, 0), (9, 0)], vec![], (0, 0), [31, 0, 1]),
        ("the rifle's own pace", (0..6).map(|shot| (9 + 105 * shot, 1)).collect(), (1..6).map(|shot| 9 + 105 * shot).collect(), (1, 0), [0, 10_500 - 500, 31]),
    ]
}

#[test]
fn the_rifle_recording_changes_and_loads_his_guns_where_its_route_says() {
    let every = steps_of("rifle", rifle);
    let parts = swaps();
    assert_eq!(parts.len(), RIFLE_ROUTE.len());
    let mut first = 0;
    for (stretch, (name, shots, full, (gun, flags), counts)) in RIFLE_ROUTE.iter().zip(parts) {
        assert_eq!(stretch.name, name);
        let steps = first..first + stretch.steps as usize;
        let fired = steps
            .clone()
            .filter_map(|step| every[step].2.map(|gun| (step - first, gun)));
        assert_eq!(fired.collect::<Vec<_>>(), shots, "{name}");
        // The gun he still holds has more rounds than before, its shot of the step counted.
        let loaded = steps.clone().skip(usize::from(first == 0)).filter(|step| {
            let (before, after) = (every[step - 1].0, every[*step].0);
            let rounds = after.ammo + u16::from(every[*step].2.is_some());
            before.gun == after.gun && rounds > before.ammo
        });
        let loaded: Vec<usize> = loaded.map(|step| step - first).collect();
        assert_eq!(loaded, full, "{name}");
        let (weapon, _, _) = every[steps.end - 1];
        assert_eq!((weapon.gun, weapon.flags), (gun, flags), "{name}");
        assert_eq!(
            [weapon.ammo, weapon.reload, weapon.stowed],
            counts,
            "{name}"
        );
        // He sprints through the whole of the two parts of a sprint, the swap's tick among them, and in no other.
        let sprint = name.ends_with("in the sprint") || name.starts_with("a sprint");
        assert!(steps.clone().all(|step| every[step].1 == sprint), "{name}");
        first = steps.end;
    }
    assert_eq!(first, every.len());
}
