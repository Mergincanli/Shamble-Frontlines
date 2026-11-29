//! The movement recordings walk where their scripts say (4B-QUERY-RECORDING; his FEATURE-COMPARE condition): a
//! recording is compared on every target, and it proves nothing about the world's queries unless its soldier really
//! meets the things its route names. So each committed route is replayed here natively, on its own frozen content,
//! and the soldier is read at the end of every stretch. A route whose moves were emptied would replay equal
//! everywhere and fail here.

use std::path::Path;

use devtools::files::frozen;
use devtools::replay::Replay;
use devtools::scripts::{Content, LANE_ROUTE, Stretch, lane_walk};
use sim::aim::AimCm;
use sim::soldiers::Soldier;

/// The recordings' folder.
fn folder() -> std::path::PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("recordings")
}

/// The one soldier of the local match, as the world holds him.
fn own(replay: &Replay<'_>) -> Soldier {
    let world = replay.sim().local().room().world();
    let mut all = world.soldiers().iter();
    let (_, soldier) = all.next().expect("the local match has its soldier");
    assert!(all.next().is_none(), "one soldier until change-set 5");
    *soldier
}

/// The soldier after the last step of each stretch of `route`, and after every step (for what holds all the way).
fn walked(
    name: &str,
    route: &[Stretch],
    script: fn(&Content) -> devtools::recording::Recording,
) -> (Vec<Soldier>, Vec<Soldier>) {
    let bundle = frozen(&folder(), name).expect("the frozen content");
    let recording = script(&Content::of(&bundle, "test-scene"));
    assert_eq!(
        recording.steps.len() as u32,
        route.iter().map(|stretch| stretch.steps).sum::<u32>()
    );
    let mut replay = Replay::new(&recording, &bundle).expect("it replays");
    let (mut ends, mut every) = (Vec::new(), Vec::new());
    for stretch in route {
        for _ in 0..stretch.steps {
            replay.next().expect("a step");
            every.push(own(&replay));
        }
        ends.push(own(&replay));
    }
    (ends, every)
}

/// His speed over the ground, in metres a second.
fn speed(soldier: &Soldier) -> f32 {
    soldier.velocity.x.hypot(soldier.velocity.z)
}

/// A point in metres as whole centimetres, the way an aim is held.
fn cm(point: [f32; 3]) -> AimCm {
    let part = |metres: f32| (metres * 100.0).round() as i16;
    AimCm {
        x: part(point[0]),
        y: part(point[1]) as u16,
        z: part(point[2]),
    }
}

#[test]
fn the_lane_recording_walks_to_the_lane_and_up_and_down_it_at_his_walking_speed() {
    let (ends, every) = walked("lane-walk", &LANE_ROUTE, lane_walk);
    assert_eq!((ends.len(), every.len()), (10, 1_200));
    // He starts at the match's spawn on the street, holding no aim yet, and stands there.
    let start = ends[0];
    assert_eq!(
        (start.position.x, start.position.y, start.position.z),
        (-20.0, 0.0, -0.9)
    );
    assert_eq!((speed(&start), start.aim_cm), (0.0, AimCm::NONE));
    // South to the lane's line, straight: x never moves, and he stands within a decimetre of z 18.
    assert!(every[..106].iter().all(|at| at.position.x == -20.0));
    assert!(
        (ends[2].position.z - 18.0).abs() < 0.1,
        "{}",
        ends[2].position.z
    );
    // From there on he is on the lane's line and on the ground, every step.
    for (step, at) in every.iter().enumerate().skip(106) {
        let on_line = (at.position.z - 18.0).abs() < 0.05 && at.position.y == 0.0;
        assert!(on_line, "step {step}: {:?}", at.position);
    }
    // Each walk ends at his walking speed, 6.3 m a second, and each stand has him nearly still.
    for walk in [1, 3, 5, 7, 9] {
        assert!(
            (speed(&ends[walk]) - 6.3).abs() < 1e-3,
            "stretch {walk}: {}",
            speed(&ends[walk])
        );
    }
    for stand in [2, 4, 6, 8] {
        assert!(
            speed(&ends[stand]) < 0.5,
            "stretch {stand}: {}",
            speed(&ends[stand])
        );
    }
    // The turns lie at the lane's two ends, x 75 and x 25, within 15 cm.
    for (turn, x) in [(4, 75.0), (6, 25.0), (8, 75.0)] {
        assert!(
            (ends[turn].position.x - x).abs() < 0.15,
            "stretch {turn}: {}",
            ends[turn].position.x
        );
    }
    // Up and down the lane the speed is constant: a second's walk covers 6.3 m, once he is up to speed.
    let mut first = 0;
    for (index, stretch) in LANE_ROUTE.iter().enumerate() {
        let steps = stretch.steps as usize;
        if [5, 7, 9].contains(&index) {
            for from in (first + 30..first + steps - 30).step_by(30) {
                let covered = (every[from + 30].position.x - every[from].position.x).abs();
                assert!(
                    (covered - 6.3).abs() < 2e-3,
                    "stretch {index} from step {from}: {covered}"
                );
            }
        }
        first += steps;
    }
    // The aim he holds is the point the stretch's ray came down on: on the ground, far ahead of him.
    for (stretch, at) in LANE_ROUTE.iter().zip(&ends) {
        if let Some(point) = stretch.aim {
            assert_eq!(at.aim_cm, cm(point));
        }
    }
}
