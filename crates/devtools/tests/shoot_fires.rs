//! The trigger's recording fires where its script says (what `walk_reaches.rs` is to the movement recordings): a
//! recording is compared on every target, and it proves nothing about the gun unless the fire button really reaches
//! it. Everything here is read in his row, his weapon's bytes, his flags, the tick's shots and (the dummy and the
//! hit) the yard dummy's row, after every step of the route replayed natively on its frozen content. A route whose
//! clicks were emptied would replay equal everywhere and fail here.

use std::path::Path;

use devtools::files::frozen;
use devtools::recording::{MODE_ALONE, MODE_TARGETS};
use devtools::replay::Replay;
use devtools::scripts::{Content, SHOOT_ROUTE, shoot};
use sim::aim::AimCm;
use sim::ids::SoldierId;
use sim::rules::Rules;
use sim::shot::{
    Bodies, STOP_FLOOR, STOP_HEAD, STOP_LEGS, STOP_REACH, STOP_SHAPE, Shot, ShotStop, body_part,
    damage_at, shot_path,
};
use sim::soldiers::{AIMING, ALIVE, GROUNDED, OCCUPIED, SPRINTING, Soldier};
use sim::vec::V3;
use sim::weapon::{ALL_FLAGS, CLICK_KEPT, Gun, Weapon};

/// His SMG, as the recording's frozen content gives it: 0.072 s between two shots; 0.15 s after a sprint and the
/// tick that sets it; a click kept within 0.15 s; 36 rounds and a reload of 1.9 s; 55 m; no spread from the hip, and
/// none at the sights; 8 points a hit, full to 15 m, down to a fifth at 35 m.
const SMG: Gun = Gun {
    interval: 216,
    raise: 550,
    click_keep: 450,
    magazine: 36,
    reload: 5_700,
    band_from: 2_280,
    band_to: 3_420,
    range_m: 55.0,
    spread_tan: 0.0,
    spread_tan_sights: 0.0,
    damage: 8.0,
    falloff_start: 15.0,
    falloff_end: 35.0,
    falloff_min: 0.2,
    pellets: 1,
    head_times: 2.6,
};

/// The yard's dummy: the match's second soldier (slot 1, the first after his own), standing at its spawn, target_yard.
const DUMMY: u16 = 1;
const DUMMY_AT: [f32; 3] = [22.0, 0.0, 1.0];
/// The yard's two walkers, the third and the fourth soldier. The first walks along z 18, the line the route's last
/// shots cross.
const WALKERS: [u16; 2] = [2, 3];

/// How high above his feet an aim lies on the round of a soldier who stands at `at`, where it does (`sim`'s
/// `Bodies::aimed_up`, worked out anew here).
fn aimed_up(aim: AimCm, at: V3) -> Option<f32> {
    let off = (f32::from(aim.x) / 100.0 - at.x).hypot(f32::from(aim.z) / 100.0 - at.z);
    (aim.y > 0 && (off - 0.3).abs() < 0.01).then(|| f32::from(aim.y) / 100.0 - at.y)
}

/// The aim of a shot at `aim` once the tick has moved the walker it lies on (`sim`'s `aim::carried`, worked out anew
/// here): along by the walker's way in whole centimetres; any other aim as it is.
fn along_with(aim: AimCm, before: &[Soldier], after: &[Soldier]) -> AimCm {
    let on = |slot: &&u16| aimed_up(aim, before[usize::from(**slot)].position).is_some();
    let Some(slot) = WALKERS.iter().find(on).map(|slot| usize::from(*slot)) else {
        return aim;
    };
    let way = after[slot].position - before[slot].position;
    let moved = |at: i16, way: f32| at + (way * 100.0).round() as i16;
    AimCm {
        x: moved(aim.x, way.x),
        z: moved(aim.z, way.z),
        ..aim
    }
}

/// The route's named parts, in the route's order: each is read by the test below.
const READ: [&str; 28] = [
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
    "eight metres south of the dummy",
    "firing at the dummy",
    "the dummy down",
    "the dummy stands again",
    "firing across a walker's line",
    "the walker walks on",
    "the gun full again",
    "firing at its boots",
    "firing at its head",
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
    // A match with the map's targets: the yard's dummy stands in it from the first tick.
    assert_eq!(recording.header.mode, MODE_TARGETS);
    let mut replay = Replay::new(&recording, &bundle).expect("it replays");
    let (mut every, mut listed, mut dummy, mut hits) =
        (Vec::new(), Vec::new(), Vec::new(), Vec::new());
    let (mut standing, mut ran_on, mut shared) = (0_usize, 0_usize, Vec::new());
    let mut walkers: Vec<[Soldier; 2]> = Vec::new();
    let mut stops = std::collections::BTreeMap::new();
    let mut before = replay
        .sim()
        .local()
        .room()
        .world()
        .soldiers()
        .rows()
        .to_vec();
    while let Some(with) = replay.next() {
        let step = every.len() + 1;
        shared.push(with.shared);
        let room = replay.sim().local().room();
        let rows = room.world().soldiers().rows();
        let his = rows[usize::from(sim::PLAYER_SLOT)];
        // The tick's list (the shot's pull request): at most his one shot. With no spread each shot is the aim
        // line's path at the gun's range from where the tick left him, his feet, facing and aim after the tick,
        // among the bodies the tick's shots met (`Bodies::of`: the rows as the tick left them, but the one a shot
        // felled stood when it met him): start and stop by their bits, and what stopped it (PM-0004-54's tie, read
        // on every shot of the route; on his standing shots the page's line is drawn from that same place). Where
        // the shot reaches the aimed point the line ends there and the shot runs on. An aim that lay on a walker as the
        // tick began went along with it.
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
            let mut met = rows.to_vec();
            if *hit != SoldierId::NONE {
                met[usize::from(hit.slot)].flags |= ALIVE;
            }
            let path = shot_path(
                room.statics(),
                &Bodies::of(&met, sim::PLAYER_SLOT, &rules),
                &rules,
                his.position,
                his.facing,
                along_with(his.aim_cm, &before, rows),
                SMG.range_m,
            )
            .expect("a path");
            // A shot that met a body names its soldier, as it stood, and the part of him the aim lay on as the tick
            // began, and does the gun's damage to that part at the distance from its start to the point it hit; any
            // other meets no one and does none.
            let (kind, named, done) = match path.stop {
                ShotStop::Soldier(body) => {
                    let (slot, at) = (body, usize::from(body));
                    let part = body_part(
                        &rules,
                        aimed_up(his.aim_cm, before[at].position),
                        path.direction.y == 0.0,
                        path.stop_m.y - met[at].position.y,
                    );
                    let generation = met[at].generation;
                    let distance = (path.stop_m - path.start).length_sq().sqrt();
                    let done = damage_at(&SMG, distance, rules.part_times(&SMG, part));
                    (part, SoldierId { slot, generation }, done)
                }
                ShotStop::Reach => (STOP_REACH, SoldierId::NONE, 0),
                ShotStop::Floor => (STOP_FLOOR, SoldierId::NONE, 0),
                ShotStop::Shape(_) => (STOP_SHAPE, SoldierId::NONE, 0),
            };
            assert_eq!((*hit, *damage), (named, done), "step {step}");
            if *hit != SoldierId::NONE {
                hits.push((step - 1, *hit, *damage));
                stops.insert(step - 1, *stop);
            }
            let bits = |point: V3| point.to_array().map(f32::to_bits);
            assert_eq!(
                (bits(*start), bits(*end), *stop),
                (bits(path.start), bits(path.stop_m), kind),
                "step {step}"
            );
            standing += usize::from(his.velocity == V3::new(0.0, 0.0, 0.0));
            ran_on += usize::from(path.t > 1.0);
        }
        listed.push(shots.len());
        // On every step: the gun there is, no flag bit no flag has, its timers inside the gun's own numbers, no more
        // rounds than its magazine, and never empty with no reload under way.
        let weapon = his.weapon;
        assert_eq!((weapon.gun, weapon.flags & !ALL_FLAGS), (0, 0));
        assert!(
            weapon.cooldown <= SMG.interval
                && weapon.raise <= SMG.raise
                && weapon.ammo <= SMG.magazine
                && weapon.reload <= SMG.reload
                && (weapon.ammo > 0 || weapon.reload > 0),
            "step {step}: {weapon:?}"
        );
        // Nobody else has a gun that moves; the match holds him, the yard's dummy, its two walkers and no one else.
        let others = rows.iter().enumerate();
        let mut others = others.filter(|(slot, _)| *slot != usize::from(sim::PLAYER_SLOT));
        assert!(
            others.all(|(_, row)| row.weapon == Weapon::NONE),
            "step {step}"
        );
        let held: Vec<usize> = (0..rows.len())
            .filter(|slot| rows[*slot].flags & OCCUPIED != 0)
            .collect();
        assert_eq!(held, [0, 1, 2, 3], "step {step}");
        every.push(his);
        dummy.push(rows[usize::from(DUMMY)]);
        walkers.push(WALKERS.map(|slot| rows[usize::from(slot)]));
        before = rows.to_vec();
    }
    assert_eq!(every.len(), 1_560);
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

    // His gun at rest with so many rounds in it.
    let rest = |ammo: u16| Weapon {
        ammo,
        ..Weapon::NONE
    };

    // At rest: no shot, and his gun is full.
    assert_eq!(fired("at rest"), none);
    assert_eq!(end("at rest").weapon, rest(36));
    // One click: one shot, on the click's own step; the gap has run out by the stretch's end. His aim is the ray's
    // point on the street.
    assert_eq!(fired("one click"), [0]);
    let clicked = end("one click");
    assert_eq!(
        (clicked.weapon, clicked.aim_cm),
        (rest(35), aim(-1500, 0, 0))
    );
    // Held for a second: fourteen shots, the first eight on the ticks his SMG's own test names
    // (`crates/sim/src/weapon.rs`), and no click kept: a held button keeps none.
    let held = [0, 3, 5, 7, 9, 11, 13, 16, 18, 20, 22, 24, 26, 29];
    assert_eq!(fired("held for a second"), held);
    assert!(!steps("held for a second").iter().any(kept));
    // A double click inside one tick: two shots three ticks apart, the second click kept on the two steps between.
    // Ten clicks at once: the same two shots and no more, and the gun at rest long before the stretch ends.
    for (name, left) in [("a double click", 19), ("ten clicks at once", 17)] {
        assert_eq!(fired(name), [0, 3], "{name}");
        let waiting: Vec<bool> = steps(name).iter().map(kept).collect();
        assert_eq!(waiting[..4], [false, true, true, false], "{name}");
        assert!(!waiting[4..].iter().any(|kept| *kept), "{name}");
        assert_eq!(end(name).weapon, rest(left), "{name}");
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
    // Shift let go: the wait runs down over five steps and the gun is up on the sixth, with no shot. The reload button
    // was pressed on the first step after the walk, 3 rounds left: the reload runs through the whole sprint and this wait
    // beside it, and the gun is full on the 57th step after that one, the tenth of the sprint back north.
    let wait = steps("the wait after a sprint");
    let pressed = span("a sprint").0 - 8;
    assert_eq!(
        (every[pressed].weapon.ammo, every[pressed].weapon.reload),
        (3, 5_700)
    );
    assert_eq!((wait[9].weapon.ammo, wait[9].weapon.reload), (3, 1_000));
    let full = pressed + 57;
    assert_eq!(full, span("fire held in a sprint").0 - 20 + 9);
    let (last, loaded) = (every[full - 1].weapon, every[full].weapon);
    assert_eq!((last.ammo, last.reload), (3, 100));
    assert_eq!((loaded.ammo, loaded.reload), (36, 0));
    assert!(sprinting(&every[full - 1]) && sprinting(&every[full]));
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
    // Held for twenty seconds, two rounds left: those two, then magazine after magazine, each starting on the 57th tick
    // after the last shot of the one before. In a magazine each shot is on the first tick at or after 2.16 ticks times its
    // number (216 units a shot, 100 a tick), so what is left of a tick is carried from gap to gap all the way.
    let magazine = |from: usize| (0..36_usize).map(move |shot| from + (216 * shot).div_ceil(100));
    let long: Vec<usize> = [0, 3]
        .into_iter()
        .chain([60, 193, 326, 459, 592].into_iter().flat_map(magazine))
        .filter(|at| *at < 600)
        .collect();
    assert_eq!(long.len(), 2 + 4 * 36 + 4);
    assert_eq!(fired("held for twenty seconds"), long);
    // At rest again: no shot, and the 32 rounds that are left.
    assert_eq!(fired("at rest again"), none);
    assert_eq!(end("at rest again").weapon, rest(32));

    // The dummy and the hit. Until he fires at it the yard's dummy stands at its spawn, whole, on every step: the
    // first generation, its row's place and health as the first tick gave them (none of the shots above met it).
    let firing = span("firing at the dummy").0;
    let first = dummy[0];
    let whole = 10_000_u16;
    assert_eq!(
        (first.generation, first.position.to_array(), first.health),
        (1, DUMMY_AT, whole)
    );
    let standing_dummy = |row: &Soldier| row.flags & (OCCUPIED | ALIVE) == (OCCUPIED | ALIVE);
    assert!(dummy[..firing].iter().all(|row| *row == first));
    assert!(standing_dummy(&first));
    // He stands eight metres south of it, on its line, his gun up: at rest but for the tail of his easing to a stop
    // (under a millimetre a second here; none from his second shot at it on).
    let south = end("eight metres south of the dummy");
    assert!(
        speed(&south) < 1e-3
            && (south.position.x - 22.0).abs() < 0.05
            && (south.position.z - 9.0).abs() < 0.05,
        "{:?} at {} m/s",
        south.position,
        speed(&south)
    );
    // Firing at it: the shots of a held button, nineteen in the forty steps. With the ray on its middle his aim is on
    // its body, on its side toward the ray (a point of its round), and the first thirteen shots hit it, 8 points each
    // (800 hundredths: he is inside the falloff's start), its health going down by that much a hit; the thirteenth
    // fells it, on the stretch's step 26 (counted from 0). The six after it meet no one: they pass where it lies, his
    // aim then the ray's spot on the floor behind it.
    let rhythm: Vec<usize> = (0..19_usize)
        .map(|shot| (216 * shot).div_ceil(100))
        .collect();
    assert_eq!(fired("firing at the dummy"), rhythm);
    let at_it = steps("firing at the dummy");
    assert_eq!(at_it[0].aim_cm, aim(2200, 150, 130));
    assert_eq!(at_it[30].aim_cm, aim(2200, 0, 40));
    let (at_the_dummy, later) = hits.split_at(13);
    let (at_a_walker, on_its_parts) = later.split_at(5);
    let hit_steps: Vec<usize> = at_the_dummy.iter().map(|(at, _, _)| at - firing).collect();
    assert_eq!(hit_steps, rhythm[..13]);
    let felled = SoldierId {
        slot: DUMMY,
        generation: 1,
    };
    assert!(
        at_the_dummy
            .iter()
            .all(|(_, hit, damage)| *hit == felled && *damage == 800)
    );
    let healths: Vec<u16> = dummy[firing..firing + 27]
        .iter()
        .map(|row| row.health)
        .collect();
    let mut expected = Vec::new();
    for at in 0..27_usize {
        let hits_so_far = rhythm.iter().filter(|shot| **shot <= at).count() as u16;
        expected.push(whole.saturating_sub(800 * hits_so_far));
    }
    assert_eq!(healths, expected);
    let fall = firing + 26;
    assert!(standing_dummy(&dummy[fall - 1]) && !standing_dummy(&dummy[fall]));
    assert_eq!(
        (
            dummy[fall].health,
            dummy[fall].velocity,
            dummy[fall].generation
        ),
        (0, V3::new(0.0, 0.0, 0.0), 1)
    );
    // Down where it fell, from its fall to its return, its health none; no shot after the button is let go.
    let back = dummy
        .iter()
        .position(|row| row.generation == 2)
        .expect("it stands again");
    assert!(
        dummy[fall..back].iter().all(|row| !standing_dummy(row)
            && row.position.to_array() == DUMMY_AT
            && row.health == 0)
    );
    assert_eq!(fired("the dummy down"), none);
    // It stands again on the 120th tick after its fall (4 s), on step 6 of the stretch named so (counted from 0): a new
    // generation at its spawn with its full health; his aim is on its body again; no shot, so it stays whole until the
    // last two stretches.
    assert_eq!(back - fall, 120);
    assert_eq!(back, span("the dummy stands again").0 + 6);
    let again = dummy[back];
    assert_eq!(
        (again.generation, again.position.to_array(), again.health),
        (2, DUMMY_AT, whole)
    );
    assert!(
        dummy[back..span("firing at its boots").0]
            .iter()
            .all(|row| *row == again && standing_dummy(row))
    );
    assert_eq!(end("the dummy stands again").aim_cm, aim(2200, 150, 130));
    assert_eq!(fired("the dummy stands again"), none);

    // Firing across a walker's line, the gun full again (the reload button on the first step the dummy was down): a held
    // button's 36 shots at a spot it walks through, there and back, and the reload that starts with the last. The two that
    // left while the ray lay on its body, as the posts' frames drew it, hit it; so did three whose aim was the floor
    // behind it and whose way it stood in. The first walker loses 8 points a hit, the second none, and both were
    // whole until then.
    let across = span("firing across a walker's line").0;
    assert_eq!(end("firing at the dummy").weapon.ammo, 32 - 19);
    assert_eq!(end("the dummy stands again").weapon, rest(36));
    let rhythm: Vec<usize> = magazine(0).collect();
    let crossing = fired("firing across a walker's line");
    assert_eq!(crossing, rhythm);
    let on_it = |at: &usize| every[across + at].aim_cm.y > 0;
    let on_it: Vec<usize> = crossing.into_iter().filter(on_it).collect();
    assert_eq!(on_it, [35, 57]);
    let walker_hits: Vec<usize> = at_a_walker.iter().map(|(at, _, _)| at - across).collect();
    assert_eq!(walker_hits, [29, 31, 35, 57, 59]);
    let walker = SoldierId {
        slot: WALKERS[0],
        generation: 1,
    };
    assert!(
        at_a_walker
            .iter()
            .all(|(_, hit, damage)| *hit == walker && *damage == 800)
    );
    let healths = |at: usize| walkers[at].map(|row| row.health);
    assert!((0..across + 29).all(|at| healths(at) == [whole, whole]));
    assert_eq!(healths(every.len() - 1), [whole - 5 * 800, whole]);
    assert_eq!(fired("the walker walks on"), none);
    let last = end("the walker walks on").weapon;
    assert_eq!((last.ammo, last.reload), (0, 5_700 - 100 * (99 - 76)));

    // Head and legs: his gun full again, the button held over both stretches in one rhythm. With the ray on its boots his
    // aim is on it 33 cm up, and each of the five shots is a leg hit of 5.2 points; with the ray over its face the aim is
    // 1.70 m up, and each a head hit of 20.8. The fourth of those fells it, and the two after it meet no one.
    let boots = span("firing at its boots").0;
    assert_eq!(end("the gun full again").weapon, rest(36));
    let shots_at_it: Vec<usize> = (0..11_usize)
        .map(|shot| (216 * shot).div_ceil(100))
        .collect();
    assert_eq!(shots(&every, boots, every.len()), shots_at_it);
    assert_eq!(end("firing at its boots").aim_cm, aim(2200, 33, 130));
    assert_eq!(steps("firing at its head")[0].aim_cm, aim(2200, 170, 130));
    let parts: Vec<(usize, SoldierId, u16, u8)> = on_its_parts
        .iter()
        .map(|(at, hit, damage)| (at - boots, *hit, *damage, stops[at]))
        .collect();
    let stands = SoldierId {
        slot: DUMMY,
        generation: 2,
    };
    let expected: Vec<(usize, SoldierId, u16, u8)> = shots_at_it[..9]
        .iter()
        .map(|at| match at {
            ..10 => (*at, stands, 520, STOP_LEGS),
            _ => (*at, stands, 2_080, STOP_HEAD),
        })
        .collect();
    assert_eq!(parts, expected);
    let healths = [boots + 9, boots + 16, boots + 18].map(|at| dummy[at].health);
    assert_eq!(healths, [7_400, 7_400 - 3 * 2_080, 0]);
    assert!(!standing_dummy(&dummy[boots + 18]));

    // Over the whole route: the shots of the named parts and no other, twenty-two hits on the dummy and five on the
    // walker.
    let all = shots(&every, 0, every.len());
    assert_eq!(
        all.len(),
        1 + 14 + 2 + 2 + 14 + 7 + 1 + 9 + 14 + 3 + 150 + 19 + 36 + 11
    );
    assert_eq!(hits.len(), 13 + 5 + 9);
    // The tick's lists list exactly those shots: one on each step the gap shows, none on any other.
    let on: Vec<usize> = (0..listed.len()).filter(|at| listed[*at] == 1).collect();
    assert_eq!(on, all);
    // The tie held on all 283: 240 fired standing (the first shot at the dummy left on the last tick of his easing to
    // a stop), the rest walking, in the air or after a sprint. The 217 before the dummy run on past the point their
    // line ends at (their aims are spots on the floor: the street, the grass), and so do the six that pass where it
    // lies, to their reach; the thirteen hits stop on its round, at the point his aim on it holds or before it. Of the
    // 36 across the walker's line the 31 that miss it run on, the three aimed at the floor meet it past their aim, and
    // of the two aimed at its body one stops before the aim and one a rounding to whole centimetres past it.
    // Of the last eleven the two that pass where it lies run on.
    assert_eq!((standing, ran_on), (240, 223 + 35 + 2));

    // The view times count: the same posts without them play the same match up to the walker's line and another one
    // on it, his aims then cast among the walkers as they stand and not as the frames drew them.
    let mut unseen = recording.clone();
    for step in &mut unseen.steps {
        assert_eq!(step.view_tick != 0, step.view_fraction != 0);
        (step.view_tick, step.view_fraction) = (0, 0);
    }
    let without: Vec<u64> = Replay::new(&unseen, &bundle)
        .expect("it replays")
        .map(|with| with.shared)
        .collect();
    let parted = (0..shared.len()).find(|at| without[*at] != shared[*at]);
    assert!(parted.is_some_and(|at| (across..across + 90).contains(&at)));

    // The same route alone (mode 0): his row is the same on every step before he turns to the dummy, bit for bit, so
    // the dummy changed nothing for him there; the shared hashes part from the first step, its row being in them.
    let mut alone = recording.clone();
    alone.header.mode = MODE_ALONE;
    let mut by_himself = Replay::new(&alone, &bundle).expect("it replays alone");
    let (mut his_alone, mut shared_alone) = (Vec::new(), Vec::new());
    while let Some(with) = by_himself.next() {
        shared_alone.push(with.shared);
        let rows = by_himself.sim().local().room().world().soldiers().rows();
        his_alone.push(rows[usize::from(sim::PLAYER_SLOT)]);
        assert!(rows.iter().skip(1).all(|row| row.flags & OCCUPIED == 0));
    }
    assert_eq!(his_alone[..firing], every[..firing]);
    assert_ne!(shared_alone[0], shared[0]);
}
