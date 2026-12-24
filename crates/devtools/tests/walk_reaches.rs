//! The movement recordings walk where their scripts say (4B-QUERY-RECORDING; his FEATURE-COMPARE condition): a
//! recording is compared on every target, and it proves nothing about the world's queries unless its soldier really
//! meets the things its route names. So each committed route is replayed here natively, on its own frozen content,
//! and the soldier is read at the end of every stretch. A route whose moves were emptied would replay equal
//! everywhere and fail here.

use std::path::Path;

use devtools::files::frozen;
use devtools::replay::Replay;
use devtools::scripts::{
    Aim, Content, LANE_ROUTE, Stretch, WALK_ROUTE, WALK_STEPS_BEFORE_SIGHTS,
    WALK_STEPS_BEFORE_SLOPES, lane_walk, walk,
};
use sim::aim::AimCm;
use sim::soldiers::{AIMING, GROUNDED, SPRINT_LOCKED, SPRINTING, Soldier};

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
        if let Aim::At(point) = stretch.aim {
            assert_eq!(at.aim_cm, cm(point));
        }
    }
}

/// The soldier over one named stretch of the walk route: at the step before it, and after each of its steps.
struct Part<'a> {
    before: Soldier,
    steps: &'a [Soldier],
}

impl Part<'_> {
    /// The soldier after the stretch's last step.
    fn end(&self) -> Soldier {
        *self.steps.last().expect("a stretch has steps")
    }

    /// How many jumps began in the stretch: a step on the ground followed by one in the air, rising.
    fn jumps(&self) -> usize {
        let all: Vec<Soldier> = std::iter::once(self.before)
            .chain(self.steps.iter().copied())
            .collect();
        let began = |pair: &&[Soldier]| {
            pair[0].flags & GROUNDED != 0
                && pair[1].flags & GROUNDED == 0
                && pair[1].velocity.y > 0.0
        };
        all.windows(2).filter(began).count()
    }

    /// The highest his feet were in the stretch.
    fn top(&self) -> f32 {
        self.steps
            .iter()
            .map(|at| at.position.y)
            .fold(f32::MIN, f32::max)
    }

    /// Whether he stood on the ground after every step of the stretch.
    fn grounded(&self) -> bool {
        self.steps.iter().all(|at| at.flags & GROUNDED != 0)
    }
}

/// The part of the walk route named `name`, out of the soldier after every step.
fn part<'a>(every: &'a [Soldier], name: &str) -> Part<'a> {
    let mut first = 0usize;
    for stretch in WALK_ROUTE {
        let steps = stretch.steps as usize;
        if stretch.name == name {
            return Part {
                // The route's first stretch has no step before it: he stands as he stood, so its first step serves.
                before: every[first.saturating_sub(1)],
                steps: &every[first..first + steps],
            };
        }
        first += steps;
    }
    panic!("the walk route has no part named {name:?}");
}

/// The walk route's named parts, in the route's order: each is read by the test below.
const READ: [&str; 48] = [
    "at the spawn",
    "after the directions",
    "the sprint locked",
    "at the map's south edge",
    "at the cover wall's west end",
    "on the cover wall",
    "at the cover wall's east end",
    "against house B",
    "at the alley's mouth",
    "through the alley",
    "sliding along house B",
    "on the 0.55 m step",
    "stopped by the 0.56 m step",
    "over the 3.05 m ledge",
    "refused by the 3.10 m ledge",
    "at the 2.90 m ledge's west face",
    "on the 2.90 m ledge",
    "sprinting at the thin wall",
    "on the gentle platform",
    "down the gentle ramp",
    "on the steep platform",
    "down the steep ramp",
    "Space held",
    "six taps at once",
    "a count that went backwards",
    "one tap",
    "after the rays that meet nothing",
    "held to the map's box",
    "on a half centimetre",
    "after the hostile rays",
    "at the map's east edge",
    "the last walk",
    "the aimed walk",
    "Shift held in the sights",
    "the sprint after the sights",
    "a jump in the sights",
    "the sights let go",
    "before the window",
    "aiming through the window",
    "stopped at the slide's foot",
    "on the slide's platform",
    "down the slide",
    "on the slide's platform again",
    "over the slide at a sprint",
    "back on the street",
    "against house B again",
    "over house B's roof",
    "north of house B",
];

/// A length in whole millimetres: where a wall stops him is its face less his radius in `f32`, which a decimal
/// written here need not be to the last bit.
fn mm(metres: f32) -> i32 {
    (metres * 1000.0).round() as i32
}

/// An aim in whole centimetres.
const fn aim(x: i16, y: u16, z: i16) -> AimCm {
    AimCm { x, y, z }
}

#[test]
fn the_walk_recording_meets_everything_its_route_names() {
    let (_, every) = walked("walk", WALK_ROUTE, walk);
    assert_eq!(every.len(), 3_521);
    let at = |name: &str| part(&every, name).end();
    let place = |soldier: Soldier| (soldier.position.x, soldier.position.y, soldier.position.z);
    let standing = |soldier: Soldier| soldier.flags & GROUNDED != 0;
    // Every part the route names is one this test reads below, by its name: a part added to the route and not
    // added here (and read) fails.
    let named: Vec<&str> = WALK_ROUTE
        .iter()
        .map(|stretch| stretch.name)
        .filter(|name| !name.is_empty())
        .collect();
    assert_eq!(named, READ);

    // The spawn: where the match put him, no aim yet.
    let spawn = at("at the spawn");
    assert_eq!(
        (place(spawn), spawn.aim_cm),
        ((-20.0, 0.0, -0.9), AimCm::NONE)
    );
    // The eight directions and the four other angles bring him back near the spawn, the aim on the street.
    let turned = at("after the directions");
    assert!(
        (turned.position.x + 20.0).hypot(turned.position.z + 0.9) < 0.5,
        "{:?}",
        turned.position
    );
    assert_eq!(turned.aim_cm, aim(-1500, 0, 0));
    // The sprint: 9.576 m a second while it lasts, then locked, walking at 6.3 with Shift still held.
    let sprint = part(&every, "the sprint locked");
    assert!(
        (speed(&sprint.before) - 9.576).abs() < 1e-3,
        "{}",
        speed(&sprint.before)
    );
    let locked = sprint.end();
    assert!(locked.flags & SPRINT_LOCKED != 0 && locked.flags & SPRINTING == 0);
    assert!((speed(&locked) - 6.3).abs() < 1e-3, "{}", speed(&locked));
    // The map's edge stops him, 0.4 m (his radius) inside it; then the cover wall's west end does.
    let edge = at("at the map's south edge");
    assert!(
        mm(edge.position.z) == 23_600 && speed(&edge) < 1e-3,
        "{:?}",
        edge.position
    );
    assert_eq!(mm(at("at the cover wall's west end").position.x), -6_400);
    // A jump puts him on the cover wall's top (1.0 m), standing.
    let on_wall = at("on the cover wall");
    assert!(
        standing(on_wall) && on_wall.position.y == 1.0,
        "{:?}",
        on_wall.position
    );
    assert!(
        on_wall.position.x > -6.0
            && on_wall.position.x < -2.9
            && (on_wall.position.z - 3.225).abs() < 0.375
    );
    let east_end = at("at the cover wall's east end");
    assert_eq!(
        (mm(east_end.position.x), east_end.position.y),
        (-2_500, 0.0)
    );
    // House B's south wall stops him, and the ray's point is on that wall, 1.5 m up.
    let house = at("against house B");
    assert_eq!(
        (mm(house.position.z), house.aim_cm),
        (-3_200, aim(-200, 150, -360))
    );
    // The alley is 1.5 m wide (x -5.9 to -4.4) and he is 0.8: he walks its whole length and touches neither side.
    let alley = part(&every, "through the alley");
    let x = at("at the alley's mouth").position.x;
    assert!(x > -5.5 && x < -4.8, "{x}");
    assert!(
        alley
            .steps
            .iter()
            .all(|step| (step.position.x - alley.before.position.x).abs() < 0.01)
    );
    assert!(
        alley.before.position.z > -3.6 && alley.end().position.z < -8.0,
        "{:?}",
        alley.end().position
    );
    // Into house B's north wall at an angle: he slides along it, and the speed into the wall is lost.
    let slide = part(&every, "sliding along house B");
    assert_eq!(mm(slide.end().position.z), -7_800);
    assert!(slide.end().position.x > slide.before.position.x + 2.0);
    assert!(
        (speed(&slide.end()) - 6.3 * 89.0 / (2.0_f32 * 89.0 * 89.0).sqrt()).abs() < 0.01,
        "{}",
        speed(&slide.end())
    );
    // The 0.55 m step is walked onto without a jump; the 0.56 m one stops him, met from the floor.
    let step = part(&every, "on the 0.55 m step");
    assert!(step.grounded() && step.jumps() == 0);
    assert!(
        step.end().position.y == 0.55
            && step.end().position.x > 30.0
            && step.end().position.x < 32.0,
        "{:?}",
        step.end().position
    );
    let stopped = part(&every, "stopped by the 0.56 m step");
    assert!(
        stopped.before.position.y == 0.0 && stopped.steps.iter().all(|step| step.position.y == 0.0)
    );
    assert_eq!(mm(stopped.end().position.x), 33_600);
    // The ledges: a running jump lands him on the 3.05 m one, and he walks across it; the 3.10 m one is never
    // gained (his feet stay under it, and he comes down where he went up); the 2.90 m one is.
    let over = part(&every, "over the 3.05 m ledge");
    let on_ledge = |step: &Soldier| {
        step.flags & GROUNDED != 0
            && step.position.y == 3.05
            && step.position.x > 35.0
            && step.position.x < 38.0
    };
    assert!(over.jumps() == 1 && over.steps.iter().filter(|step| on_ledge(step)).count() > 5);
    assert_eq!(mm(over.end().position.x), 39_600);
    let refused = part(&every, "refused by the 3.10 m ledge");
    assert!(
        refused.jumps() == 1 && refused.top() > 2.5 && refused.top() < 2.53,
        "{}",
        refused.top()
    );
    assert!(
        refused
            .steps
            .iter()
            .all(|step| mm(step.position.x) <= 39_600
                && (step.flags & GROUNDED == 0 || step.position.y == 0.0))
    );
    assert_eq!(mm(refused.end().position.x), 39_600);
    assert_eq!(mm(at("at the 2.90 m ledge's west face").position.x), 29_600);
    let ledge = at("on the 2.90 m ledge");
    assert!(
        standing(ledge)
            && ledge.position.y == 2.9
            && ledge.position.x > 30.0
            && ledge.position.x < 33.0,
        "{:?}",
        ledge.position
    );
    // The thin wall (0.2 m, x 30 to 30.2) stops a sprint: he is never past it.
    let thin = part(&every, "sprinting at the thin wall");
    assert!(
        thin.steps
            .iter()
            .any(|step| step.flags & SPRINTING != 0 && speed(step) > 9.0)
    );
    assert!(thin.steps.iter().all(|step| mm(step.position.x) <= 29_600));
    assert_eq!(mm(thin.end().position.x), 29_600);
    // Both ramps are walked up onto their platforms and down again without leaving the ground; the ray's point is
    // on the platform's top going up and on the ramp's face going down, each at its height.
    for (up, down, height) in [
        ("on the gentle platform", "down the gentle ramp", 1.0),
        ("on the steep platform", "down the steep ramp", 1.5),
    ] {
        let (up, down) = (part(&every, up), part(&every, down));
        assert!(up.grounded() && down.grounded(), "{height}");
        assert!(
            up.end().position.y == height
                && up.end().position.x > 45.0
                && up.end().position.x < 49.0,
            "{:?}",
            up.end().position
        );
        assert_eq!((down.end().position.y, down.top()), (0.0, height));
    }
    assert_eq!(at("on the gentle platform").aim_cm, aim(4700, 100, 600));
    assert_eq!(at("down the gentle ramp").aim_cm, aim(4300, 50, 600));
    // The jumps: Space held jumps again at each landing; six taps in one post make one jump; a count that went
    // backwards makes none; one tap makes one.
    assert!(part(&every, "Space held").jumps() >= 2);
    for (name, jumps) in [
        ("six taps at once", 1),
        ("a count that went backwards", 0),
        ("one tap", 1),
    ] {
        let taps = part(&every, name);
        assert_eq!(taps.jumps(), jumps, "{name}");
        assert!(
            standing(taps.end()) && taps.end().position.y == 0.0,
            "{name}"
        );
    }
    // The rays: one that meets nothing leaves the aim he holds; a floor crossing far outside the map is held to
    // the map's box; a half centimetre rounds away from zero; and no hostile ray changes anything.
    assert_eq!(
        at("after the rays that meet nothing").aim_cm,
        at("down the gentle ramp").aim_cm
    );
    assert_eq!(at("held to the map's box").aim_cm, aim(8000, 0, 0));
    assert_eq!(at("on a half centimetre").aim_cm, aim(13, 0, 38));
    assert_eq!(at("after the hostile rays").aim_cm, aim(13, 0, 38));
    // The map's east edge stops a sprint; and on the last walk the ray's point is the top of a lane post.
    assert_eq!(mm(at("at the map's east edge").position.x), 79_600);
    assert_eq!(at("the last walk").aim_cm, aim(4510, 150, 2010));
    // The sights (change-set 4d): the game's table has the aimed walk at 0.55 of his 6.3 m a second, 3.465.
    let aiming = |step: &Soldier| step.flags & AIMING != 0;
    let sprinting = |step: &Soldier| step.flags & SPRINTING != 0;
    let at_aimed_walk = |step: &Soldier| (speed(step) - 3.465).abs() < 1e-3;
    // No step before the sights' stretches aims: the walk up to there is the walk as it was.
    assert!(
        every[..WALK_STEPS_BEFORE_SIGHTS]
            .iter()
            .all(|step| !aiming(step))
    );
    // The aimed walk: from his walking speed he slows, step by step and never below it, to the aimed walk, aiming
    // after every step and never sprinting.
    let aimed = part(&every, "the aimed walk");
    assert!(!aiming(&aimed.before) && (speed(&aimed.before) - 6.3).abs() < 1e-3);
    assert!(
        aimed
            .steps
            .iter()
            .all(|step| aiming(step) && !sprinting(step) && speed(step) > 3.464)
    );
    assert!(speed(&aimed.steps[0]) < speed(&aimed.before));
    assert!(
        aimed
            .steps
            .windows(2)
            .all(|pair| speed(&pair[1]) <= speed(&pair[0]))
    );
    assert!(at_aimed_walk(&aimed.end()), "{}", speed(&aimed.end()));
    // Shift held in the sights starts no sprint: the aimed walk all the way (30 steps of it are 3.465 m), and no
    // stamina is spent.
    let held = part(&every, "Shift held in the sights");
    assert!(
        held.steps
            .iter()
            .all(|step| aiming(step) && !sprinting(step) && at_aimed_walk(step))
    );
    let covered = held.before.position.x - held.end().position.x;
    assert!((covered - 3.465).abs() < 2e-3, "{covered}");
    assert!(held.end().stamina >= held.before.stamina);
    // The aiming button let go with Shift still held: the sprint starts on that very step, reaches 9.576 m a second
    // and spends stamina.
    let sprint = part(&every, "the sprint after the sights");
    assert!(
        sprint
            .steps
            .iter()
            .all(|step| !aiming(step) && sprinting(step))
    );
    assert!(
        (speed(&sprint.end()) - 9.576).abs() < 1e-3,
        "{}",
        speed(&sprint.end())
    );
    assert!(sprint.end().stamina < sprint.before.stamina);
    // A jump in the sights: the sprint ends on its first step; one jump begins, to the height a jump without the
    // sights reaches; he lands and stands, aiming after every step, at the aimed walk's speed.
    let jump = part(&every, "a jump in the sights");
    assert!(
        jump.steps
            .iter()
            .all(|step| aiming(step) && !sprinting(step))
    );
    assert_eq!(jump.jumps(), 1);
    assert_eq!(jump.top(), part(&every, "one tap").top());
    assert!(standing(jump.end()) && jump.end().position.y == 0.0);
    assert!(at_aimed_walk(&jump.end()), "{}", speed(&jump.end()));
    // The button let go: he aims no more from its first step on, starts no sprint, and comes to a stand.
    let let_go = part(&every, "the sights let go");
    assert!(
        let_go
            .steps
            .iter()
            .all(|step| !aiming(step) && !sprinting(step))
    );
    assert!(speed(&let_go.end()) < 0.5, "{}", speed(&let_go.end()));
    // All of it west along the lane's line, more than 20 m; and from the sights' first step to the slopes' first his z
    // never moves.
    let line = aimed.before.position.z;
    assert!((line - 18.0).abs() < 0.2, "{line}");
    assert!(
        every[WALK_STEPS_BEFORE_SIGHTS..WALK_STEPS_BEFORE_SLOPES]
            .iter()
            .all(|step| step.position.z == line)
    );
    let west = aimed.before.position.x - let_go.end().position.x;
    assert!(
        west > 20.0 && let_go.end().position.x > 25.0,
        "{west}: {:?}",
        let_go.end().position
    );
    // The window wall (the aim line): back east along the lane he comes to a stand before the window's hole, where a
    // level shot passes it (x 65.6 to 66.4), holding the aim he held and the button not yet.
    let before = at("before the window");
    assert!(
        speed(&before) == 0.0 && before.position.x > 65.6 && before.position.x < 66.4,
        "{:?}",
        before.position
    );
    assert!(standing(before) && !aiming(&before));
    assert_eq!(before.aim_cm, let_go.end().aim_cm);
    // The aiming button, with the ray coming down through the hole: its point is the floor beyond the wall (the
    // sill's top would be 90 cm up and the lintel's 250), and from the first step he aims, stands where he stood
    // and faces the hole, north.
    let window = part(&every, "aiming through the window");
    assert!(window.steps.iter().all(|step| {
        aiming(step) && step.aim_cm == aim(6600, 0, 1220) && place(*step) == place(before)
    }));
    let faces = window.end().facing;
    assert!(faces[1] < -0.999 && faces[0].abs() < 0.02, "{faces:?}");
    // The slopes. Walked at, the piece that is too steep stops his body at its foot (x 57) and never lifts him; the
    // ray's point is on its platform's top.
    let foot = part(&every, "stopped at the slide's foot");
    assert!(foot.grounded() && foot.top() == 0.0);
    assert!(mm(foot.end().position.x) == 56_600 && speed(&foot.end()) < 1e-3);
    assert_eq!(foot.end().aim_cm, aim(6050, 150, 850));
    // A jump gains the platform. Walked off slowly, he leaves the ground without a jump, falls onto the slope and slides
    // down it: never past the line it holds him to (1.4 m along for 1.5 m down, to his body's place at the foot), on
    // that line for some ticks, never standing on it, and onto the floor by the foot.
    for name in ["on the slide's platform", "on the slide's platform again"] {
        let top = at(name);
        let on = top.position.x > 58.0 && top.position.x < 61.0;
        assert!(standing(top) && on && top.position.y == 1.5, "{name}");
    }
    let slide = part(&every, "down the slide");
    let landed = |part: &Part<'_>| part.steps.iter().position(|step| step.position.y == 0.0);
    let floor = landed(&slide).expect("he reaches the floor");
    let line = |step: &Soldier| 58.0 - (1.5 - step.position.y) * (1.4 / 1.5);
    let mut sliding = 0;
    for step in slide.steps[..floor]
        .iter()
        .filter(|step| step.position.y < 1.5)
    {
        let off = step.position.x - line(step);
        assert!(!standing(*step) && off < 1e-3, "{off}: {:?}", step.position);
        sliding += u32::from(off > -1e-3);
    }
    assert!(slide.jumps() == 0 && sliding >= 3, "{sliding}");
    let lands = slide.steps[floor].position.x;
    assert!(lands <= 56.601 && lands > 56.5, "{lands}");
    // At a sprint he runs over the slope and lands beyond its foot, more than 1.5 m on.
    let over = part(&every, "over the slide at a sprint");
    let floor = landed(&over).expect("he reaches the floor");
    assert!(over.jumps() == 0 && over.steps[floor].flags & SPRINTING != 0);
    assert!(
        over.steps[floor].position.x < 57.0 - 1.5,
        "{:?}",
        over.steps[floor].position
    );
    // House B's roof: from the street a jump at a sprint lands him on its south half; he runs up it, still gaining
    // speed, over the ridge (4.3 m at z -5.5) with every step near it longer than the one before (the rule of before
    // the slopes held one to 0.18 m there), down the north half, and off its edge to the grass.
    let street = part(&every, "back on the street");
    assert!(street.grounded() && street.end().position.x > -4.4 && street.end().position.x < 0.2);
    assert_eq!(mm(at("against house B again").position.z), -3_200);
    let roof = part(&every, "over house B's roof");
    let on_roof = |step: &Soldier| standing(*step) && step.position.y > 2.6;
    let walked_on = roof
        .steps
        .windows(2)
        .filter(|pair| pair.iter().all(on_roof));
    let (mut halves, mut last) = ([0, 0], 0.0);
    for pair in walked_on {
        halves[usize::from(pair[1].position.z < -5.5)] += 1;
        let (by, z) = (pair[0].position.z - pair[1].position.z, pair[1].position.z);
        assert!(
            (z + 5.5).abs() > 1.0 || by > last,
            "{by} after {last}, z {z}"
        );
        last = by;
    }
    assert!(halves.iter().all(|half| *half >= 5), "{halves:?}");
    assert!(roof.jumps() == 1 && roof.top() == 4.3, "{}", roof.top());
    let north = at("north of house B");
    assert!(standing(north) && north.position.y == 0.0 && north.position.z < -7.8);
    assert!(speed(&north) < 0.01, "{}", speed(&north));
    // The close aim (0.3 m, his Export's `aim_dead_zone_m`): the walk passes nearer his aim than that in seven
    // places, 32 steps in all, the first of them step 378. On each of them he keeps the facing of the step before,
    // which is not the direction to his aim; on every other step that holds an aim he faces it.
    let to_aim = |step: &Soldier| {
        let dx = f32::from(step.aim_cm.x) / 100.0 - step.position.x;
        let dz = f32::from(step.aim_cm.z) / 100.0 - step.position.z;
        (dx, dz, (dx * dx + dz * dz).sqrt())
    };
    let mut kept = Vec::new();
    for (index, step) in every.iter().enumerate() {
        let (dx, dz, distance) = to_aim(step);
        let toward = [dx / distance, dz / distance];
        if step.aim_cm == AimCm::NONE {
            continue;
        } else if distance < 0.3 {
            kept.push(index + 1);
            assert_eq!(step.facing, every[index - 1].facing, "step {}", index + 1);
            assert_ne!(step.facing, toward, "step {}", index + 1);
        } else {
            assert_eq!(step.facing, toward, "step {}", index + 1);
        }
    }
    assert_eq!((kept.len(), kept[0]), (32, 378));
    assert_eq!(
        kept.windows(2)
            .filter(|pair| pair[1] != pair[0] + 1)
            .count(),
        6
    );
    // He never left the map's box, and never the ground but by a jump, a step down or a ledge's edge.
    let inside = |step: &Soldier| {
        let (x, z) = (mm(step.position.x), mm(step.position.z));
        (-31_600..=79_600).contains(&x) && (-23_600..=23_600).contains(&z)
    };
    assert!(every.iter().all(inside));
    assert!(
        every
            .iter()
            .all(|step| step.position.y >= 0.0 && step.position.y < 5.6)
    );
}
