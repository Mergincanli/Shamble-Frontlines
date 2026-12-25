//! The reload's recording loads his gun where its script says (what `shoot_fires.rs` is to the trigger's): his weapon's
//! bytes are read after every step of the route, replayed natively on its frozen content. A recording is compared on
//! every target, and proves nothing about the reload unless its presses really reach the gun.

use std::path::Path;

use devtools::files::frozen;
use devtools::replay::Replay;
use devtools::scripts::{Content, RELOAD_ROUTE, reload};
use sim::soldiers::SPRINTING;
use sim::weapon::{RELOAD_TRIED, Weapon};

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

#[test]
fn the_reload_recording_loads_his_gun_where_its_route_says() {
    let folder = Path::new(env!("CARGO_MANIFEST_DIR")).join("recordings");
    let bundle = frozen(&folder, "reload").expect("the frozen content");
    let recording = reload(&Content::of(&bundle, "test-scene"));
    let mut replay = Replay::new(&recording, &bundle).expect("it replays");
    // After each step his weapon, whether he sprints and whether a shot left.
    let mut every: Vec<(Weapon, bool, bool)> = Vec::new();
    while replay.next().is_some() {
        let world = replay.sim().local().room().world();
        let his = world.soldiers().rows()[usize::from(sim::PLAYER_SLOT)];
        let sprints = his.flags & SPRINTING != 0;
        every.push((his.weapon, sprints, !world.shots().is_empty()));
    }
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
        let fired = steps.clone().filter(|step| every[*step].2);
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
            assert_eq!(every[step].0.ammo + u16::from(every[step].2), 36, "{name}");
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
