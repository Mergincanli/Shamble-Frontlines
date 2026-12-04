//! PM-0004-39: `f32` holds at the far edge of a 2 km map (ADR 0004 part 7's bound). The test scene's shapes and
//! spawns (`content/maps/test-scene.json`, read by the game's loader) are moved to the far corner of a map 2,000 m
//! on a side, built in code: no loader takes such a map, for a playable map stays within the aim's reach (327.67 m).
//! The map's origin is at its corner (0, 0, 0), so the scene's own far corner (80, 24) lies at (2,000, 2,000): the
//! offset is (1,920, 0, 1,976), added to the document's own `f64` corners, each narrowed once by the world's builder.
//! Out there an `f32` steps by 2^-13 m (0.12 mm); the movement's skin is 2 mm.
//!
//! The mark's own sentence (ADR 0004's table): "with the greybox at the far corner of a 2 km map (part 7's bound;
//! proposed reading of "the largest planned map", whose size LOOP_V2 §9 leaves open; where the map format puts the
//! origin is recorded), PM-0004-30's parity marks and PM-0004-37's tunnelling mark still hold, and a scripted soldier
//! walking a fixed 10-minute route covers the same distance per second as at the origin within 0.1 %".
//!
//! Every script runs twice, on the scene where the loader puts it and on the scene at the corner, and each mark is
//! held at both against its own stated value:
//! - PM-0004-30's parity marks: the 0.55 m step is gained and the 0.56 m one stops him; a running jump catches the
//!   3.05 m ledge and never the 3.10 m one; a standing jump tops out at the height his table gives, within 1 mm; and
//!   of 10,000 seeded starts and headings at the 0.2 m wall at 13.27 m/s (0.44 m a tick), none ends past its
//!   mid-plane.
//! - The route: a soldier commanded for 10 minutes (18,000 ticks: the yard's walls, the gap between its ramps, up the
//!   gentle ramp, off its platform, a sprint, and into the map's corner) covers second by second what he covers on
//!   the scene at the origin, within 0.1 %, by the reading the route's test states.
//!
//! Not here: PM-0004-37's own tunnelling mark is for projectiles, which come with the weapons; its half of this mark
//! is open until they exist. And the simulation alone: a command's aim cannot name a point out there (whole
//! centimetres in an `i16`), so the route's commands hold no aim, which the movement does not read.

use content::map::{Bounds, MapDocument};
use sim::body::QueryCounts;
use sim::collision::{MAX_SHAPES, StaticWorld};
use sim::movement::{Intent, step_soldier};
use sim::rules::Rules;
use sim::soldiers::{ALIVE, GROUNDED, OCCUPIED, Soldier, spawn_points};
use sim::vec::V3;
use sim::{BUTTON_SPRINT, MatchSetup, PLAYER_SLOT, PlayerCommand, SEED_BYTES, World};

/// Where the scene's own origin lies on the 2 km map: its far corner (80, 24) at (2,000, 2,000).
const CORNER: (f64, f64) = (1_920.0, 1_976.0);
/// The side of the map, in metres.
const SIDE: f64 = 2_000.0;
/// The three speeds the parity marks are run at: his walk, his sprint, and the old game's fastest soldier.
const SPEEDS: [f32; 3] = [6.3, 9.576, 13.27];
/// A millimetre: eight steps of an `f32` at 2 km.
const MM: f32 = 0.001;

/// His movement table, as the repository's content holds it.
fn his() -> Rules {
    let table = include_bytes!("../../../content/movement/soldier.json");
    let Ok(content::Document::Movement(movement)) =
        content::load_file("movement/soldier.json", table)
    else {
        panic!("the loader takes his movement table");
    };
    Rules::take(&movement).expect("his table plays")
}

/// The test scene as the loader gives it.
fn scene() -> MapDocument {
    let text = include_bytes!("../../../content/maps/test-scene.json");
    let Ok(content::Document::Map(map)) = content::load_file("maps/test-scene.json", text) else {
        panic!("the loader takes the test scene");
    };
    map
}

/// The scene moved by `by` on x and z, inside a map from the origin to `SIDE` on both: its shapes and its spawns, each
/// corner moved in `f64`. The scene's own bounds become the map's, so its east and south sides stay walls (they lie
/// on the map's far sides) and its west and north sides are open ground.
fn moved(by: (f64, f64)) -> MapDocument {
    let mut map = scene();
    for shape in &mut map.shapes {
        for corner in [&mut shape.min, &mut shape.max] {
            corner[0] += by.0;
            corner[2] += by.1;
        }
    }
    for spawn in &mut map.spawns {
        spawn.at[0] += by.0;
        spawn.at[2] += by.1;
    }
    assert_eq!(
        (map.bounds.max[0] + by.0, map.bounds.max[2] + by.1),
        (SIDE, SIDE)
    );
    map.bounds = Bounds {
        min: [0.0, map.bounds.min[1], 0.0],
        max: [SIDE, map.bounds.max[1], SIDE],
    };
    map.regions.clear();
    map
}

/// One place the scripts run at: the static world, and how far its scene lies from where the loader puts it.
struct Place {
    name: &'static str,
    statics: StaticWorld,
    map: MapDocument,
    by: (f64, f64),
}

impl Place {
    /// The scene where the loader puts it, and the scene at the far corner.
    fn both() -> [Self; 2] {
        let (origin, corner) = (scene(), moved(CORNER));
        [
            ("the origin", origin, (0.0, 0.0)),
            ("the far corner", corner, CORNER),
        ]
        .map(|(name, map, by)| Self {
            name,
            statics: StaticWorld::build(&map).expect("the scene builds"),
            map,
            by,
        })
    }

    /// A point of the scene, by its own x or z, at this place.
    fn x(&self, scene: f32) -> f32 {
        (f64::from(scene) + self.by.0) as f32
    }

    fn z(&self, scene: f32) -> f32 {
        (f64::from(scene) + self.by.1) as f32
    }
}

/// One soldier through a script, driven as the movement's own cases drive him (`sim`'s `movement_yard.rs`): his speed
/// across the map is set to his wish times his walk at each tick's start, so the easing holds it.
struct Runner {
    row: Soldier,
    /// Falls that began while he stood, without a jump.
    falls: u32,
    counts: QueryCounts,
    found: [u32; MAX_SHAPES],
}

impl Runner {
    /// Standing at rest at (x, z) with his feet on the ground.
    fn standing(rules: &Rules, x: f32, z: f32) -> Self {
        Self {
            row: Soldier {
                generation: 1,
                flags: OCCUPIED | ALIVE | GROUNDED,
                position: V3::new(x, 0.0, z),
                stamina: rules.stamina_full,
                facing: [1.0, 0.0],
                ..Soldier::EMPTY
            },
            falls: 0,
            counts: QueryCounts::default(),
            found: [0; MAX_SHAPES],
        }
    }

    fn grounded(&self) -> bool {
        self.row.flags & GROUNDED != 0
    }

    fn tick(&mut self, place: &Place, rules: &Rules, wish: (f32, f32), jump: bool) {
        self.row.velocity.x = wish.0 * rules.walk;
        self.row.velocity.z = wish.1 * rules.walk;
        let stood = self.grounded();
        let intent = Intent {
            wish,
            sprint: false,
            jump,
            aim: false,
        };
        step_soldier(
            rules,
            &place.statics,
            &mut self.counts,
            &mut self.found,
            &mut self.row,
            intent,
        );
        self.falls += u32::from(stood && !self.grounded() && !jump);
    }
}

/// PM-0004-30's parity marks and the thin wall, at the origin and at the far corner.
#[test]
fn the_steps_the_ledges_the_jump_and_the_thin_wall_hold_at_the_far_corner() {
    for place in Place::both() {
        let at = place.name;
        // The 0.55 m step is gained and the 0.56 m one stops him, from three starts at three speeds.
        for (face, top) in [(30.0_f32, 0.55_f32), (34.0, 0.56)] {
            for speed in SPEEDS {
                let rules = Rules {
                    walk: speed,
                    ..his()
                };
                for d in [1.2_f32, 1.13, 1.07] {
                    let start = face - rules.radius - d;
                    let mut he = Runner::standing(&rules, place.x(start), place.z(-9.0));
                    let mut on_top = None;
                    for _ in 0..60 {
                        he.tick(&place, &rules, (1.0, 0.0), false);
                        if he.row.position.x >= place.x(face + 1.0) {
                            on_top = Some((he.row.position.y, he.grounded()));
                            break;
                        }
                    }
                    let (x, y) = (he.row.position.x, he.row.position.y);
                    let case = format!(
                        "{at}: the {top} m step at {speed} m/s from {d} m: x {x}, feet {y}"
                    );
                    assert_eq!(he.falls, 0, "{case}");
                    if top == 0.55 {
                        assert_eq!(on_top, Some((0.55, true)), "{case}");
                    } else {
                        // He stands on the ground at the step's face: his circle touching it, within a millimetre.
                        let touching = place.x(face) - rules.radius;
                        assert!(
                            on_top.is_none() && y == 0.0 && (x - touching).abs() <= MM,
                            "{case}: the face is at {touching}"
                        );
                    }
                }
            }
        }
        // A running jump catches the 3.05 m ledge and never stands on the 3.10 m one.
        for (face, top) in [(35.0_f32, 3.05_f32), (40.0, 3.1)] {
            for speed in SPEEDS {
                let rules = Rules {
                    walk: speed,
                    ..his()
                };
                for d in [0.3_f32, 0.8, 1.2] {
                    let start = face - rules.radius - d;
                    let mut he = Runner::standing(&rules, place.x(start), place.z(-2.5));
                    let mut stood_on_it = false;
                    for t in 0..90 {
                        he.tick(&place, &rules, (1.0, 0.0), t == 0);
                        stood_on_it |= he.grounded() && he.row.position.y == top;
                        if he.row.position.x >= place.x(face + 1.2) {
                            break;
                        }
                    }
                    let y = he.row.position.y;
                    let case = format!(
                        "{at}: the {top} m ledge at {speed} m/s, the jump {d} m out: feet {y}"
                    );
                    assert_eq!(he.falls, 0, "{case}");
                    let caught = y == top && he.grounded();
                    assert_eq!((caught, stood_on_it), (top == 3.05, top == 3.05), "{case}");
                }
            }
        }
        // A standing jump on open ground tops out at the height his table gives, within a millimetre.
        let rules = his();
        let table_top = rules.take_off * rules.take_off * rules.inv_two_g;
        let mut he = Runner::standing(&rules, place.x(20.0), place.z(0.0));
        let mut top = 0.0_f32;
        for t in 0..60 {
            he.tick(&place, &rules, (0.0, 0.0), t == 0);
            top = top.max(he.row.position.y);
        }
        assert!(
            he.grounded() && he.row.position.y == 0.0 && (top - table_top).abs() <= MM,
            "{at}: the jump's top {top}, and his table gives {table_top}"
        );
        // The thin wall (0.2 m) at 13.27 m/s: of 10,000 seeded starts and headings, none ends past its mid-plane.
        let rules = Rules {
            walk: 13.27,
            ..his()
        };
        let (mut seed, mut through, mut stopped) = (0x9e37_79b9_u32, 0, 0);
        for _ in 0..10_000 {
            let mut next = || {
                seed ^= seed << 13;
                seed ^= seed >> 17;
                seed ^= seed << 5;
                seed
            };
            let x = 29.0 + (next() % 600) as f32 / 1000.0;
            let z = 4.5 + (next() % 5000) as f32 / 1000.0;
            let side = (next() % 1000) as f32 / 1000.0 - 0.5;
            let length = (1.0 + side * side).sqrt();
            let mut he = Runner::standing(&rules, place.x(x), place.z(z));
            he.tick(&place, &rules, (1.0 / length, side / length), false);
            through += u32::from(he.row.position.x > place.x(30.1));
            // Stopped by it: he ends short of where the tick's whole move would have put him.
            stopped += u32::from(he.row.position.x < place.x(x) + 0.4 / length);
        }
        assert_eq!(through, 0, "{at}: through the thin wall");
        println!(
            "{at}: 18 runs at the two steps and 18 at the two ledges as stated; the jump's top {top} m (his table: \
             {table_top} m); the thin wall stopped {stopped} of 10,000 and let none through"
        );
        assert!(
            stopped > 5_000,
            "{at}: the wall stopped {stopped} of 10,000"
        );
    }
}

/// One stretch of the route: for so many ticks, this move, sprinting or not.
type Stretch = (u32, i8, i8, bool);

/// The route's loop, from the scene's far corner (its east and south walls, which are the map's own at both places)
/// and back into it, so every loop starts from the same spot: north along the east wall; west onto the gentle
/// platform's east face; south into the gap between the two ramps' platforms; west through the gap; north to the
/// gentle ramp's foot; east up the ramp, across its platform and off its end; east again at a sprint; south onto the
/// south wall; east into the corner.
const LOOP: [Stretch; 9] = [
    (80, 0, -127, false),
    (150, -127, 0, false),
    (12, 0, 127, false),
    (60, -127, 0, false),
    (15, 0, -127, false),
    (70, 127, 0, false),
    (100, 127, 0, true),
    (90, 0, 127, false),
    (45, 127, 0, false),
];

/// The route's ticks: ten minutes.
const ROUTE_TICKS: u32 = 18_000;

/// What a walk of the route gives: the metres he covered across the map in each second; where he stood at each
/// second's end and where each loop began, as the scene's own x and z.
struct Walked {
    metres: Vec<f64>,
    stood: Vec<(f64, f64)>,
    starts: Vec<(f64, f64)>,
}

/// Walks the route at a place.
fn walk(place: &Place) -> Walked {
    let rules = his();
    let setup = MatchSetup {
        seed: [9; SEED_BYTES],
        start_tick: 0,
    };
    let mut world = World::new(&setup, &rules, &spawn_points(&place.map));
    let mut counts = QueryCounts::default();
    let here = |world: &World| world.soldiers().rows()[usize::from(PLAYER_SLOT)].position;
    let command = |x: i8, y: i8, sprint: bool| PlayerCommand {
        buttons: u16::from(sprint) << BUTTON_SPRINT,
        move_x: x,
        move_y: y,
        ..PlayerCommand::NONE
    };
    // First into the corner from his spawn on the street: east along it, south, and east again along the south wall.
    for (ticks, x, y) in [(480, 127, 0), (130, 0, 127), (60, 127, 0)] {
        for _ in 0..ticks {
            world.authority_step(&rules, &place.statics, &mut counts, &[command(x, y, false)]);
        }
    }
    let (mut metres, mut stood, mut starts) = (Vec::new(), Vec::new(), Vec::new());
    let in_scene = |at: V3| (f64::from(at.x) - place.by.0, f64::from(at.z) - place.by.1);
    let (mut ticks, mut second) = (0, 0.0_f64);
    'route: loop {
        starts.push(in_scene(here(&world)));
        for (length, x, y, sprint) in LOOP {
            for _ in 0..length {
                let before = here(&world);
                world.authority_step(
                    &rules,
                    &place.statics,
                    &mut counts,
                    &[command(x, y, sprint)],
                );
                let after = here(&world);
                let (dx, dz) = (
                    f64::from(after.x) - f64::from(before.x),
                    f64::from(after.z) - f64::from(before.z),
                );
                second += (dx * dx + dz * dz).sqrt();
                ticks += 1;
                if ticks % 30 == 0 {
                    metres.push(second);
                    stood.push(in_scene(after));
                    second = 0.0;
                }
                if ticks == ROUTE_TICKS {
                    break 'route;
                }
            }
        }
    }
    Walked {
        metres,
        stood,
        starts,
    }
}

/// The 10-minute route. The mark: "a scripted soldier walking a fixed 10-minute route covers the same distance per
/// second as at the origin within 0.1 %".
///
/// What `f32` does to it, measured here: out there a walking step of 0.21 m is 1,720.32 steps of an `f32`, and every
/// tick rounds it to 1,720. So he walks 0.0186 % slower (1.2 mm a second), lies a few millimetres behind after a long
/// stretch, and makes that up in the one second in which a wall stops him.
///
/// A compare of every second against that second's own distance therefore cannot hold around a stop, at any
/// coordinate: the millimetres made up are divided by however little he covered. In this route the widest such second
/// is the one in which the gentle platform's face stops him after 30 m from the map's east wall: 4.7667 m against
/// 4.7619 m at the origin, 4.79 mm apart, which is 0.1007 % of its own distance; a second in which he arrived after
/// two ticks would show over 1 %.
///
/// The reading (the advisor agent's ruling of 2026-11-30, a reading of the mark and no change to it; STATUS names
/// it): the mark is held in two parts. A second in which he covers a second's walk or more: within 0.1 % of its own
/// distance. A second in which he covers less (he eases, is stopped, or arrives at a wall): within 0.1 % of a
/// second's walk, the walk speed of his movement table times one second (6.3 mm today; it follows the table). The
/// 0.1 % is the mark's in both. And the two walks never part: at every second's end he stands within a centimetre of
/// where he stands at the origin, and every loop starts within a millimetre of the corner at both places.
#[test]
fn a_ten_minute_route_covers_the_same_distance_each_second_at_the_far_corner() {
    let [origin, corner] = Place::both();
    let rules = his();
    let (here, there) = (walk(&origin), walk(&corner));
    assert_eq!((here.metres.len(), there.metres.len()), (600, 600));
    // The route is a route: every loop starts in the scene's far corner, his circle on both walls, at both places;
    // he covers ground in most seconds, at a walk and at a sprint, and stands against a wall in some.
    let in_the_corner = (
        f64::from(80.0 - rules.radius),
        f64::from(24.0 - rules.radius),
    );
    let mm = f64::from(MM);
    for (number, (x, z)) in here.starts.iter().chain(&there.starts).enumerate() {
        assert!(
            (x - in_the_corner.0).abs() <= mm && (z - in_the_corner.1).abs() <= mm,
            "loop {number} starts at ({x}, {z})"
        );
    }
    // A second's walk, in metres: his table's walk speed times one second.
    let (walk_metres, total) = (f64::from(rules.walk) * 1.0, here.metres.iter().sum::<f64>());
    let count = |from: f64, to: f64| {
        here.metres
            .iter()
            .filter(|metres| (from..to).contains(*metres))
            .count()
    };
    let (still, walking, sprinting) = (count(0.0, 0.01), count(6.0, 9.0), count(9.0, 99.0));
    println!(
        "the route at the origin: {total:.1} m in 600 s over {} loops; {walking} seconds at a walk, {sprinting} at a \
         sprint, {still} still",
        here.starts.len()
    );
    assert!(
        walking > 300 && sprinting > 30 && still > 10,
        "{walking} {sprinting} {still}"
    );
    // Second by second, in the two parts; the widest of each is kept for the print.
    let (mut steady, mut slower, mut parted) = ((0.0_f64, 0), (0.0_f64, 0), 0.0_f64);
    let mut slower_of_its_own = 0.0_f64;
    for (second, (origin_m, corner_m)) in here.metres.iter().zip(&there.metres).enumerate() {
        let apart = (origin_m - corner_m).abs();
        let case =
            format!("second {second}: {origin_m} m at the origin, {corner_m} m at the far corner");
        if *origin_m >= walk_metres {
            assert!(apart <= 0.001 * origin_m, "{case}");
            if apart / origin_m > steady.0 {
                steady = (apart / origin_m, second);
            }
        } else {
            assert!(apart <= 0.001 * walk_metres, "{case}");
            if apart > slower.0 {
                slower = (apart, second);
                slower_of_its_own = apart / origin_m;
            }
        }
        let ((x, z), (corner_x, corner_z)) = (here.stood[second], there.stood[second]);
        let gap = (x - corner_x).abs().max((z - corner_z).abs());
        assert!(
            gap <= 10.0 * mm,
            "{case}: he stands {gap} m from where he stands at the origin"
        );
        parted = parted.max(gap);
    }
    println!(
        "at the far corner: the widest second at a walk or faster is {:.4} % off (second {}); the widest slower \
         second is {:.2} mm off (second {}; {:.4} % of its own distance), of {:.1} mm allowed; the walks part by \
         {:.2} mm at most; the whole route is {:.4} % off",
        100.0 * steady.0,
        steady.1,
        1000.0 * slower.0,
        slower.1,
        100.0 * slower_of_its_own,
        1000.0 * 0.001 * walk_metres,
        1000.0 * parted,
        100.0 * (total - there.metres.iter().sum::<f64>()).abs() / total
    );
    // Both parts were met by seconds in number, so neither holds by being empty.
    let full = here
        .metres
        .iter()
        .filter(|metres| **metres >= walk_metres)
        .count();
    assert!(
        full > 100 && full < 500,
        "{full} seconds at a second's walk or more"
    );
}
