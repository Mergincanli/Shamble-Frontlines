//! The trigger's recording fires where its script says (what `walk_reaches.rs` is to the movement recordings): a
//! recording is compared on every target, and it proves nothing about the gun unless the fire button really reaches
//! it. Everything here is read in his row, his weapon's ten bytes, his flags, the tick's shots and (the dummy and the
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
    Bodies, STOP_FLOOR, STOP_REACH, STOP_SHAPE, STOP_SOLDIER, Shot, ShotStop, damage_at, shot_path,
};
use sim::soldiers::{AIMING, ALIVE, GROUNDED, OCCUPIED, SPRINTING, Soldier};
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

/// The yard's dummy: the match's second soldier (slot 1, the first after his own), standing at its spawn, target_yard.
const DUMMY: u16 = 1;
const DUMMY_AT: [f32; 3] = [22.0, 0.0, 1.0];

/// The route's named parts, in the route's order: each is read by the test below.
const READ: [&str; 23] = [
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
        // the shot reaches the aimed point the line ends there and the shot runs on.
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
                his.aim_cm,
                SMG.range_m,
            )
            .expect("a path");
            // A shot that met a body names its soldier, as it stood, and does the gun's damage at the distance from
            // its start to the point it hit; any other meets no one and does none.
            let (named, done) = match path.stop {
                ShotStop::Soldier(body) => (
                    SoldierId {
                        slot: body,
                        generation: met[usize::from(body)].generation,
                    },
                    damage_at(&SMG, (path.stop_m - path.start).length_sq().sqrt()),
                ),
                _ => (SoldierId::NONE, 0),
            };
            assert_eq!((*hit, *damage), (named, done), "step {step}");
            if *hit != SoldierId::NONE {
                hits.push((step - 1, *hit, *damage));
            }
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
        // Nobody else has a gun that moves; the match holds him and the yard's dummy and no one else.
        let others = rows.iter().enumerate();
        let mut others = others.filter(|(slot, _)| *slot != usize::from(sim::PLAYER_SLOT));
        assert!(
            others.all(|(_, row)| row.weapon == Weapon::NONE),
            "step {step}"
        );
        let held: Vec<usize> = (0..rows.len())
            .filter(|slot| rows[*slot].flags & OCCUPIED != 0)
            .collect();
        assert_eq!(
            held,
            [usize::from(sim::PLAYER_SLOT), usize::from(DUMMY)],
            "step {step}"
        );
        every.push(his);
        dummy.push(rows[usize::from(DUMMY)]);
    }
    assert_eq!(every.len(), 1_396);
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
    let hit_steps: Vec<usize> = hits.iter().map(|(at, _, _)| at - firing).collect();
    assert_eq!(hit_steps, rhythm[..13]);
    let felled = SoldierId {
        slot: DUMMY,
        generation: 1,
    };
    assert!(
        hits.iter()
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
    // It stands again on the 120th tick after its fall (4 s), on step 6 of the last stretch (counted from 0): a new
    // generation at its spawn with its full health; his aim is on its body again; no shot, so it stays whole.
    assert_eq!(back - fall, 120);
    assert_eq!(back, span("the dummy stands again").0 + 6);
    let again = dummy[back];
    assert_eq!(
        (again.generation, again.position.to_array(), again.health),
        (2, DUMMY_AT, whole)
    );
    assert!(
        dummy[back..]
            .iter()
            .all(|row| *row == again && standing_dummy(row))
    );
    assert_eq!(end("the dummy stands again").aim_cm, aim(2200, 150, 130));
    assert_eq!(fired("the dummy stands again"), none);

    // Over the whole route: the shots of the named parts and no other, thirteen of them hits, all on the dummy.
    let all = shots(&every, 0, every.len());
    assert_eq!(
        all.len(),
        1 + 14 + 2 + 2 + 14 + 7 + 1 + 9 + 14 + 3 + 278 + 19
    );
    assert_eq!(hits.len(), 13);
    // The tick's lists list exactly those shots: one on each step the gap shows, none on any other.
    let on: Vec<usize> = (0..listed.len()).filter(|at| listed[*at] == 1).collect();
    assert_eq!(on, all);
    // The tie held on all 364: 321 fired standing (the first shot at the dummy left on the last tick of his easing to
    // a stop), the rest walking, in the air or after a sprint. Every shot runs on past the point its line ends at:
    // the 345 before the dummy, whose aims are spots on the floor (the street, the grass), and the six that pass
    // where it lies, to their reach; and the thirteen hits by a hair, stopping on its round, which in 32 bits lies
    // five micrometres past the centimetre his aim on it holds (t 1.0000006).
    assert_eq!((standing, ran_on), (321, 364));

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
