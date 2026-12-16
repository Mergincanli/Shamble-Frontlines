//! The trigger's recording fires where its script says (what `walk_reaches.rs` is to the movement recordings): a
//! recording is compared on every target, and it proves nothing about the gun unless the fire button really reaches
//! it. No shot leaves a trace of its own until the shot's pull request, so everything here is read in his row, his
//! weapon's ten bytes and his flags, after every step of the route replayed natively on its frozen content. A route
//! whose clicks were emptied would replay equal everywhere and fail here.

use std::path::Path;

use devtools::files::frozen;
use devtools::replay::Replay;
use devtools::scripts::{Content, SHOOT_ROUTE, shoot};
use sim::aim::AimCm;
use sim::rules::Rules;
use sim::shot::{
    Bodies, STOP_FLOOR, STOP_REACH, STOP_SHAPE, STOP_SOLDIER, Shot, ShotStop, shot_path,
};
use sim::soldiers::{AIMING, GROUNDED, SPRINTING, Soldier};
use sim::vec::V3;
use sim::weapon::{ALL_FLAGS, CLICK_KEPT, Gun, Weapon};

/// His SMG, as the recording's frozen content gives it: 0.072 s between two shots; 0.15 s after a sprint and the
/// tick that sets it; a click kept within 0.15 s; 55 m; no spread from the hip, and none at the sights; 8 points a
/// hit, full to 15 m, down to a fifth at 35 m.
const SMG: Gun = Gun {
    interval: 216,
    raise: 550,
    click_keep: 450,
    range_m: 55.0,
    spread_tan: 0.0,
    spread_tan_sights: 0.0,
    damage: 8.0,
    falloff_start: 15.0,
    falloff_end: 35.0,
    falloff_min: 0.2,
};

/// The route's named parts, in the route's order: each is read by the test below.
const READ: [&str; 19] = [
    "at rest",
    "one click",
    "held for a second",
    "a double click",
    "ten clicks at once",
    "a count that went backwards",
    "firing at a walk",
    "a sprint",
    "the wait after a sprint",
    "fire held in a sprint",
    "the sprint comes back",
    "a click in a sprint",
    "firing in the sights",
    "firing in a jump",
    "a click with a ray that is no number",
    "a click with a ray to an infinity",
    "a click with a ray of no direction",
    "held for twenty seconds",
    "at rest again",
];

/// Where the part named `name` lies in the route: the index of its first step and how many it has.
fn span(name: &str) -> (usize, usize) {
    let mut first = 0;
    for stretch in SHOOT_ROUTE {
        let steps = stretch.steps as usize;
        if stretch.name == name {
            return (first, steps);
        }
        first += steps;
    }
    panic!("the shoot route has no part named {name:?}");
}

/// The steps on which a shot left, out of the steps `first..end` of `every`: his weapon's gap rose there. A shot
/// sets the gap to the interval less what the shot was late by, 116 units or more; before a shot it is a tick or
/// less.
fn shots(every: &[Soldier], first: usize, end: usize) -> Vec<usize> {
    let gap = |at: usize| every[at].weapon.cooldown;
    (first..end)
        .filter(|at| gap(*at) > at.checked_sub(1).map_or(0, gap))
        .map(|at| at - first)
        .collect()
}

/// His speed over the ground, in metres a second.
fn speed(soldier: &Soldier) -> f32 {
    soldier.velocity.x.hypot(soldier.velocity.z)
}

#[test]
fn the_shoot_recording_fires_where_its_route_says() {
    let folder = Path::new(env!("CARGO_MANIFEST_DIR")).join("recordings");
    let bundle = frozen(&folder, "shoot").expect("the frozen content");
    // The gun of the recording's match is his SMG.
    let set = content::bundle::load(&bundle).expect("the frozen bundle loads");
    let [table] = set.weapons() else {
        panic!("the frozen bundle holds one weapon document");
    };
    assert_eq!(Gun::take(table), Ok(SMG));
    // The match's movement rules, as the room takes them from the same frozen bundle.
    let rules = Rules::take(&set.movements()[0]).expect("its movement table plays");
    let recording = shoot(&Content::of(&bundle, "test-scene"));
    let mut replay = Replay::new(&recording, &bundle).expect("it replays");
    let (mut every, mut listed) = (Vec::new(), Vec::new());
    let (mut standing, mut ran_on) = (0_usize, 0_usize);
    while replay.next().is_some() {
        let step = every.len() + 1;
        let room = replay.sim().local().room();
        let rows = room.world().soldiers().rows();
        let his = rows[usize::from(sim::PLAYER_SLOT)];
        // The tick's list (the shot's pull request): at most his one shot. With no spread each shot is the aim
        // line's path at the gun's range from where the tick left him, his feet, facing and aim after the tick:
        // start and stop by their bits, and what stopped it (PM-0004-54's tie, read on every shot of the route; on
        // his standing shots the page's line is drawn from that same place). Where the shot reaches the aimed
        // point the line ends there and the shot runs on.
        let shots = room.world().shots();
        assert!(shots.len() <= 1, "step {step}: {} shots", shots.len());
        if let Some(Shot {
            slot,
            generation,
            gun,
            stop,
            start,
            end,
            hit,
            damage,
        }) = shots.first()
        {
            assert_eq!(
                (*slot, *generation, *gun),
                (sim::PLAYER_SLOT, his.generation, 0)
            );
            // He is alone on this route: no shot meets a body or does damage.
            assert_eq!((*hit, *damage), (sim::ids::SoldierId::NONE, 0));
            let path = shot_path(
                room.statics(),
                &Bodies::NONE,
                &rules,
                his.position,
                his.facing,
                his.aim_cm,
                SMG.range_m,
            )
            .expect("a path");
            let bits = |point: V3| point.to_array().map(f32::to_bits);
            let kind = match path.stop {
                ShotStop::Reach => STOP_REACH,
                ShotStop::Floor => STOP_FLOOR,
                ShotStop::Shape(_) => STOP_SHAPE,
                ShotStop::Soldier(_) => STOP_SOLDIER,
            };
            assert_eq!(
                (bits(*start), bits(*end), *stop),
                (bits(path.start), bits(path.stop_m), kind),
                "step {step}"
            );
            standing += usize::from(his.velocity == V3::new(0.0, 0.0, 0.0));
            ran_on += usize::from(path.t > 1.0);
        }
        listed.push(shots.len());
        // On every step: the gun there is, no flag bit but the kept click's, both timers inside the gun's own
        // numbers, and the magazine and the reload at 0 (their room is in the state, their rules are not yet).
        let weapon = his.weapon;
        assert_eq!(
            (
                weapon.gun,
                weapon.flags & !ALL_FLAGS,
                weapon.ammo,
                weapon.reload
            ),
            (0, 0, 0, 0),
            "step {step}"
        );
        assert!(
            weapon.cooldown <= SMG.interval && weapon.raise <= SMG.raise,
            "step {step}: {weapon:?}"
        );
        // Nobody else has a gun that moves.
        let others = rows.iter().enumerate();
        let mut others = others.filter(|(slot, _)| *slot != usize::from(sim::PLAYER_SLOT));
        assert!(
            others.all(|(_, row)| row.weapon == Weapon::NONE),
            "step {step}"
        );
        every.push(his);
    }
    assert_eq!(every.len(), 983);
    // What the endpoint turned away of the page's clicks: eight of the ten made at once, and the count that went
    // backwards on each of the ten steps that held it.
    let pacer = replay.sim().local().endpoint().pacer();
    assert_eq!(pacer.refused(), (8, 10));

    // Every part the route names is one this test reads below, by its name.
    let named: Vec<&str> = SHOOT_ROUTE
        .iter()
        .map(|stretch| stretch.name)
        .filter(|name| !name.is_empty())
        .collect();
    assert_eq!(named, READ);
    let steps = |name: &str| {
        let (first, count) = span(name);
        &every[first..first + count]
    };
    let end = |name: &str| *steps(name).last().expect("a stretch has steps");
    let before = |name: &str| every[span(name).0 - 1];
    let fired = |name: &str| {
        let (first, count) = span(name);
        shots(&every, first, first + count)
    };
    let none: [usize; 0] = [];
    let sprinting = |soldier: &Soldier| soldier.flags & SPRINTING != 0;
    let kept = |soldier: &Soldier| soldier.weapon.flags & CLICK_KEPT != 0;
    let aim = |x: i16, y: u16, z: i16| AimCm { x, y, z };

    // At rest: no shot, and his weapon's ten bytes are zeros.
    assert_eq!(fired("at rest"), none);
    assert_eq!(end("at rest").weapon, Weapon::NONE);
    // One click: one shot, on the click's own step; the gap has run out by the stretch's end. His aim is the ray's
    // point on the street.
    assert_eq!(fired("one click"), [0]);
    let clicked = end("one click");
    assert_eq!(
        (clicked.weapon, clicked.aim_cm),
        (Weapon::NONE, aim(-1500, 0, 0))
    );
    // Held for a second: fourteen shots, the first eight on the ticks his SMG's own test names
    // (`crates/sim/src/weapon.rs`), and no click kept: a held button keeps none.
    let held = [0, 3, 5, 7, 9, 11, 13, 16, 18, 20, 22, 24, 26, 29];
    assert_eq!(fired("held for a second"), held);
    assert!(!steps("held for a second").iter().any(kept));
    // A double click inside one tick: two shots three ticks apart, the second click kept on the two steps between.
    // Ten clicks at once: the same two shots and no more, and the gun at rest long before the stretch ends.
    for name in ["a double click", "ten clicks at once"] {
        assert_eq!(fired(name), [0, 3], "{name}");
        let waiting: Vec<bool> = steps(name).iter().map(kept).collect();
        assert_eq!(waiting[..4], [false, true, true, false], "{name}");
        assert!(!waiting[4..].iter().any(|kept| *kept), "{name}");
        assert_eq!(end(name).weapon, Weapon::NONE, "{name}");
    }
    assert_eq!(fired("a count that went backwards"), none);
    // Firing at a walk: the shots of the held second, and he walks at his walking speed, 6.3 m a second.
    assert_eq!(fired("firing at a walk"), held);
    let walking = end("firing at a walk");
    assert!(
        (speed(&walking) - 6.3).abs() < 1e-3 && !sprinting(&walking),
        "{}",
        speed(&walking)
    );
    // A sprint: he sprints on every step of it, faster than a walk at its end, and each step sets the gun's wait
    // to its start. No shot.
    let sprint = steps("a sprint");
    assert!(
        sprint
            .iter()
            .all(|at| sprinting(at) && at.weapon.raise == SMG.raise)
    );
    assert!(speed(&end("a sprint")) > 9.0, "{}", speed(&end("a sprint")));
    assert_eq!(fired("a sprint"), none);
    // Shift let go: the wait runs down over five steps and the gun is up on the sixth, with no shot.
    let wait = steps("the wait after a sprint");
    assert_eq!(
        wait.iter().map(|at| at.weapon.raise).collect::<Vec<_>>(),
        [450, 350, 250, 150, 50, 0, 0, 0, 0, 0]
    );
    assert!(!wait.iter().any(sprinting));
    assert_eq!(fired("the wait after a sprint"), none);
    // The fire button in a sprint, Shift still held: he sprinted the step before, and on no step of the stretch;
    // the press is kept through the five steps of the wait; the first shot leaves on the sixth, and the next on
    // the ticks his SMG's own test names for a sprint's end.
    assert!(sprinting(&before("fire held in a sprint")));
    let in_sprint = steps("fire held in a sprint");
    assert!(!in_sprint.iter().any(sprinting));
    assert!(in_sprint[..5].iter().all(kept) && !in_sprint[5..].iter().any(kept));
    assert_eq!(fired("fire held in a sprint"), [5, 7, 9, 11, 14, 16, 18]);
    let slowed = end("fire held in a sprint");
    assert!((speed(&slowed) - 6.3).abs() < 1e-3, "{}", speed(&slowed));
    // The button let go with Shift still held: he sprints again from the first step, and the gun is down.
    let back = steps("the sprint comes back");
    assert!(
        back.iter()
            .all(|at| sprinting(at) && at.weapon.raise == SMG.raise)
    );
    assert_eq!(fired("the sprint comes back"), none);
    // One click in a sprint: the sprint breaks for six steps, the click kept on the first five; its shot leaves on
    // the sixth; and he sprints on the fourteen after it.
    let click = steps("a click in a sprint");
    assert!(sprinting(&before("a click in a sprint")));
    assert!(!click[..6].iter().any(sprinting) && click[6..].iter().all(sprinting));
    assert!(click[..5].iter().all(kept) && !click[5..].iter().any(kept));
    assert_eq!(fired("a click in a sprint"), [5]);
    // In the sights: he aims on every step, at the ray's point on the grass, and the held button's shots leave as
    // out of the sights.
    let sights = steps("firing in the sights");
    assert!(sights.iter().all(|at| at.flags & AIMING != 0));
    assert_eq!(end("firing in the sights").aim_cm, aim(-2000, 0, 1200));
    assert_eq!(fired("firing in the sights"), held[..9]);
    // The aiming button let go and a jump, the fire button held all the while: the shots go on in the same
    // rhythm (twenty ticks further into it), with no click kept and so no new press; and they leave while he is
    // in the air as while he stands: thirteen of the fourteen with his feet off the ground.
    let rhythm: Vec<usize> = (9..23_usize)
        .map(|shot| (216 * shot).div_ceil(100) - 20)
        .collect();
    assert_eq!(fired("firing in a jump"), rhythm);
    let jump = steps("firing in a jump");
    assert!(!jump.iter().any(kept));
    let in_air = |at: &usize| jump[*at].flags & GROUNDED == 0;
    assert_eq!(rhythm.iter().filter(|at| in_air(at)).count(), 13);
    assert!(end("firing in a jump").flags & GROUNDED != 0);
    // Three clicks, each with a ray that is no ray: each is one shot on its own step, and the aim he held before
    // them stays.
    for name in [
        "a click with a ray that is no number",
        "a click with a ray to an infinity",
        "a click with a ray of no direction",
    ] {
        assert_eq!(fired(name), [0], "{name}");
        assert_eq!(end(name).aim_cm, aim(-2000, 0, 1200), "{name}");
    }
    // Held for twenty seconds: 278 shots, each on the first tick at or after 2.16 ticks times its number (216
    // units a shot, 100 a tick), so what is left of a tick is carried from gap to gap all the way.
    let long: Vec<usize> = (0..278_usize)
        .map(|shot| (216 * shot).div_ceil(100))
        .collect();
    assert_eq!(long.last(), Some(&599));
    assert_eq!(fired("held for twenty seconds"), long);
    // At rest again: no shot, and the ten bytes are zeros when it ends.
    assert_eq!(fired("at rest again"), none);
    assert_eq!(end("at rest again").weapon, Weapon::NONE);
    // Over the whole route: the shots of the named parts and no other.
    let all = shots(&every, 0, every.len());
    assert_eq!(all.len(), 1 + 14 + 2 + 2 + 14 + 7 + 1 + 9 + 14 + 3 + 278);
    // The tick's lists list exactly those shots: one on each step the gap shows, none on any other.
    let on: Vec<usize> = (0..listed.len()).filter(|at| listed[*at] == 1).collect();
    assert_eq!(on, all);
    // The tie held on all 345: 303 fired standing, the rest walking, in the air or after a sprint. Every aim of the
    // route is a spot on the floor (the street, the grass), so every shot runs on past the point its line ends at;
    // a point on a shape, a shot stopped short and a kept facing are `sim::shot`'s own four cases.
    assert_eq!((standing, ran_on), (303, 345));
}
