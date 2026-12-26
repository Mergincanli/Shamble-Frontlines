//! Head, body and legs: what he points at is what he hits (the plan of 26 December 2026, section 3; the advisor
//! agent's C1 and D3). Each case is a match's own tick: the shot leaves by a command, the world says the part and takes
//! the damage. On his movement table and his guns' numbers. One who is off the ground hangs in the air for his one tick
//! and falls 13 mm in it, as a walker moves in his: the part is asked where he stood as the tick began.

use content::map::{Form, MapDocument, Shape};
use sim::aim::{AimCm, aim_point};
use sim::collision::StaticWorld;
use sim::rules::Rules;
use sim::shot::{Bodies, STOP_HEAD, STOP_LEGS, STOP_SOLDIER, Shot, stop_is_soldier};
use sim::soldiers::{spawn_points, target_spawns};
use sim::vec::V3;
use sim::weapon::Gun;
use sim::{BUTTON_FIRE, MatchSetup, PlayerCommand, SEED_BYTES, World, body::QueryCounts};

/// His guns as the content holds them, and each with no spread from the hip: a shot then goes where he aims.
fn guns() -> [Gun; 2] {
    let smg = include_bytes!("../../../content/weapons/smg.json");
    let rifle = include_bytes!("../../../content/weapons/rifle.json");
    [("smg", &smg[..]), ("rifle", &rifle[..])].map(|(name, text)| {
        match content::load_file(&format!("weapons/{name}.json"), text) {
            Ok(content::Document::Weapon(table)) => Gun::take(&table).expect("his gun plays"),
            other => panic!("{name}: {other:?}"),
        }
    })
}

fn with_no_spread() -> [Gun; 2] {
    guns().map(|gun| Gun {
        spread_tan: 0.0,
        ..gun
    })
}

/// A match on open ground: he is at `him`, a dummy at each of `them`.
struct Range {
    rules: Rules,
    statics: StaticWorld,
    world: World,
}

fn range(gun: Gun, seed: u16, him: [f64; 3], them: &[[f64; 3]]) -> Range {
    range_on(false, gun, seed, him, them)
}

/// The same, with `posts` each on a post where he is off the ground, narrower than he is.
fn range_on(posts: bool, gun: Gun, seed: u16, him: [f64; 3], them: &[[f64; 3]]) -> Range {
    let table = include_bytes!("../../../content/movement/soldier.json");
    let Ok(content::Document::Movement(table)) = content::load_file("movement/soldier.json", table)
    else {
        panic!("his movement table");
    };
    let text = r#"{"bounds": {"max": [60, 20, 60], "min": [-60, 0, -60]}, "format": "shamble-map", "id": "range", "regions": [], "shapes": [], "spawns": [{"at": [0, 0, 0], "facing_deg": 90, "id": "a"}], "version": 1}"#;
    let tree = content::json::parse(text.as_bytes()).expect("a map's text");
    let mut map: MapDocument = content::map::read(&tree).expect("a map");
    for (index, at) in them.iter().enumerate() {
        let mut spawn = map.spawns[0].clone();
        (spawn.id, spawn.at) = (format!("target_{index}"), *at);
        map.spawns.push(spawn);
    }
    map.spawns[0].at = him;
    for spawn in map.spawns.iter().filter(|spawn| posts && spawn.at[1] > 0.0) {
        let [x, y, z] = spawn.at;
        map.shapes.push(Shape {
            id: format!("post_{}", spawn.id),
            min: [x - 0.18, 0.0, z - 0.18],
            max: [x + 0.18, y, z + 0.18],
            form: Form::Box,
        });
    }
    let rules = Rules {
        gun: Some(gun),
        targets: target_spawns(&map),
        ..Rules::take(&table).expect("his table plays")
    };
    let mut setup = MatchSetup {
        seed: [0; SEED_BYTES],
        start_tick: 0,
    };
    setup.seed[..2].copy_from_slice(&seed.to_le_bytes());
    let world = World::new(&setup, &rules, &spawn_points(&map));
    let statics = StaticWorld::build(&map).expect("it builds");
    Range {
        rules,
        statics,
        world,
    }
}

impl Range {
    /// One tick with the trigger held at `aim`: the shot, where one left.
    fn fire(&mut self, aim: AimCm) -> Option<Shot> {
        let command = PlayerCommand {
            buttons: 1 << BUTTON_FIRE,
            aim,
            ..PlayerCommand::NONE
        };
        let mut counts = QueryCounts::default();
        self.world
            .authority_step(&self.rules, &self.statics, &mut counts, &[command]);
        self.world.shots().first().copied()
    }

    fn feet(&self, slot: usize) -> V3 {
        self.world.soldiers().rows()[slot].position
    }

    /// The aim of a cursor on the drawn dummy in slot 1: `up` its feet and `front` before its middle, seen by the
    /// follow camera, which looks along +x (42 m off, 33.9 degrees down).
    fn cursor(&self, up: f32, front: f32) -> AimCm {
        let (down, along) = 33.9_f32.to_radians().sin_cos();
        let way = V3::new(along, -down, 0.0);
        let spot = self.feet(1) + V3::new(-front, up, 0.0);
        let bodies = Bodies::aimed_at(self.world.soldiers().rows(), 0, &self.rules);
        let met = aim_point(&self.statics, &bodies, spot - way.scale(42.0), way);
        met.expect("the cursor is on the dummy").0
    }
}

const fn cm(x: i16, y: u16, z: i16) -> AimCm {
    AimCm { x, y, z }
}

/// The part by the height the shot went in at: what the rule would say if it did not ask the aim.
fn by_the_entry(shot: &Shot, feet: V3) -> u8 {
    match shot.end.y - feet.y {
        up if up >= 1.6 => STOP_HEAD,
        up if up < 0.45 => STOP_LEGS,
        _ => STOP_SOLDIER,
    }
}

/// C1: the cursor on the chin, the face, the chest and the boots as they are drawn; he stands near, beside and on the
/// far side, 1, 2 and 5 m off, on the level and up to 2 m above or below. Every shot hits, and hits what he points at.
/// By the height it goes in at a good share of them would be another part: the reason for the rule.
#[test]
fn what_he_points_at_is_what_he_hits_from_every_side_and_height() {
    let spots = [
        (1.75, 0.1, STOP_HEAD),
        (1.52, 0.1, STOP_HEAD),
        (1.42, 0.12, STOP_SOLDIER),
        (0.2, 0.14, STOP_LEGS),
    ];
    let [smg, _] = with_no_spread();
    let (mut shots, mut otherwise) = (0, 0);
    for ((up, front, part), side) in spots
        .iter()
        .flat_map(|spot| [0.0_f64, 45.0, 90.0, 135.0, 180.0].map(|side| (*spot, side)))
    {
        for away in [1.0, 2.0, 5.0] {
            for [his, its] in [[0.0, 0.0], [1.0, 0.0], [2.0, 0.0], [0.0, 1.0], [0.0, 2.0]] {
                // The camera looks along +x; at 0 he stands on its side of the dummy, at 180 on the far side.
                let turn = side.to_radians();
                let him = [-away * turn.cos(), his, away * turn.sin()];
                let mut range = range(smg, 0, him, &[[0.0, its, 0.0]]);
                let shot = range.fire(range.cursor(up, front)).expect("a shot");
                let case =
                    format!("{up} m up, {side} degrees round, {away} m off, {his} and {its}");
                assert_eq!((shot.hit.slot, shot.stop), (1, part), "{case}: {shot:?}");
                shots += 1;
                otherwise += u32::from(by_the_entry(&shot, range.feet(1)) != part);
            }
        }
    }
    println!("{shots} shots, {otherwise} of them another part by where they went in");
    assert_eq!(shots, 300);
    assert!(otherwise > 30, "{otherwise}");
}

/// The two heights, a centimetre to each side, and the damage each part takes from the SMG's 8 points.
#[test]
fn the_head_begins_at_1_60_m_and_the_legs_end_under_0_45_m() {
    let [smg, _] = with_no_spread();
    for (up, part, damage) in [
        (180, STOP_HEAD, 2_080),
        (160, STOP_HEAD, 2_080),
        (159, STOP_SOLDIER, 800),
        (45, STOP_SOLDIER, 800),
        (44, STOP_LEGS, 520),
        (1, STOP_LEGS, 520),
    ] {
        let mut range = range(smg, 0, [0.0; 3], &[[5.0, 0.0, 0.0]]);
        let shot = range.fire(cm(470, up, 0)).expect("a shot");
        assert_eq!((shot.stop, shot.damage), (part, damage), "{up} cm");
        let health = range.world.soldiers().rows()[1].health;
        assert_eq!(health, 10_000 - damage, "{up} cm");
    }
}

/// D3's three: an aim on him at exactly the gun's height leaves level by chance, and the aim still decides; a shot at
/// the floor, or with no aim, is a body hit however high the gun is over his feet; and a slanted shot that starts
/// inside him, aimed elsewhere, takes the gun's own height, though it starts and ends at one height.
#[test]
fn a_level_shot_is_a_body_hit_unless_the_aim_lies_on_him() {
    let [smg, _] = with_no_spread();
    let one = |his: f64, its: f64, aim| {
        let mut range = range_on(true, smg, 0, [0.0, his, 0.0], &[[5.0, its, 0.0]]);
        let shot = range.fire(aim).expect("a shot");
        assert_eq!((shot.start.y, shot.hit.slot), (shot.end.y, 1), "{aim:?}");
        shot.stop
    };
    // The gun is 1.36 m over his feet: 1.64 m over the dummy's, then 0.36 m.
    assert_eq!(one(0.28, 0.0, cm(470, 164, 0)), STOP_HEAD);
    assert_eq!(one(0.0, 1.0, cm(470, 136, 0)), STOP_LEGS);
    // A floor spot far behind the dummy, one right at its boots (on its round, but on the floor), and no aim at all.
    for aim in [cm(3_000, 0, 0), cm(470, 0, 0), AimCm::NONE] {
        for (his, its) in [(0.28, 0.0), (0.5, 0.0), (1.0, 0.0), (0.0, 0.5), (0.0, 1.0)] {
            assert_eq!(one(his, its, aim), STOP_SOLDIER, "{his} and {its}: {aim:?}");
        }
    }
    // The dummy's feet are 1 m up, his gun 0.36 m over them.
    let mut range = range(smg, 0, [0.0; 3], &[[0.05, 1.0, 0.0]]);
    let inside = range.fire(cm(1_000, 300, 0)).expect("a shot");
    assert_eq!((inside.start, inside.stop), (inside.end, STOP_LEGS));
}

/// Aimed at one soldier, another stands in the way: the one hit takes the part where the shot goes in, whatever part of
/// the other he pointed at.
#[test]
fn one_who_stands_in_the_way_takes_the_part_where_the_shot_goes_in() {
    let [smg, _] = with_no_spread();
    // The way to the far one's face (1.75 m, 9.7 m off) is 1.52 m up at the near one, 1.71 m at one just before it.
    for (near, part) in [
        ([4.3, 0.0, 0.0], STOP_SOLDIER),
        ([9.0, 0.0, 0.0], STOP_HEAD),
        ([4.3, 1.3, 0.0], STOP_LEGS),
    ] {
        let mut range = range(smg, 0, [0.0; 3], &[[10.0, 0.0, 0.0], near]);
        let shot = range.fire(cm(970, 175, 0)).expect("a shot");
        assert_eq!((shot.hit.slot, shot.stop), (2, part), "{near:?}");
        assert_eq!(shot.stop, by_the_entry(&shot, range.feet(2)));
    }
}

/// The rifle from the hip, 3 m up and 13 m off, the aim 2 cm inside the head: its spread turns the shot aside, so it
/// goes in higher or lower than he aims. Over 1,001 draws every one that hits is a head hit, and by where it goes in
/// some would not be.
#[test]
fn a_spread_that_turns_a_shot_aside_never_turns_a_head_into_a_body() {
    let [_, rifle] = guns();
    let (mut hits, mut otherwise) = (0, 0);
    for seed in 0..1_001 {
        let mut range = range(rifle, seed, [0.0, 3.0, 0.0], &[[13.0, 0.0, 0.0]]);
        let shot = range.fire(cm(1_270, 162, 0)).expect("a shot");
        if stop_is_soldier(shot.stop) {
            assert_eq!(shot.stop, STOP_HEAD, "seed {seed}");
            hits += 1;
            otherwise += u32::from(by_the_entry(&shot, range.feet(1)) != STOP_HEAD);
        }
    }
    println!("{hits} of 1,001 hit, {otherwise} of them no head by where they went in");
    assert_eq!(hits, 1_001);
    assert!(otherwise > 20, "{otherwise}");
}

/// The shots it takes to fell a dummy of 100 points 5 m off, by gun and by part, and each shot's damage: the old game's
/// numbers. The trigger is held, so the rifle reloads between its shots.
#[test]
fn the_shots_to_fall_by_gun_and_by_part() {
    let [smg, rifle] = with_no_spread();
    for (gun, up, part, damage, shots) in [
        (smg, 170, STOP_HEAD, 2_080, 5),
        (smg, 100, STOP_SOLDIER, 800, 13),
        (smg, 20, STOP_LEGS, 520, 20),
        (rifle, 170, STOP_HEAD, 8_840, 2),
        (rifle, 100, STOP_SOLDIER, 3_400, 3),
        (rifle, 20, STOP_LEGS, 2_210, 5),
    ] {
        let mut range = range(gun, 0, [0.0; 3], &[[5.0, 0.0, 0.0]]);
        let (mut health, mut count) = (10_000_u16, 0);
        for _ in 0..600 {
            if health == 0 {
                break;
            }
            if let Some(shot) = range.fire(cm(470, up, 0)) {
                assert_eq!((shot.stop, shot.damage), (part, damage));
                health = health.saturating_sub(damage);
                count += 1;
            }
            let its = range.world.soldiers().rows()[1];
            assert_eq!(its.health, health, "after {count} shots");
        }
        assert_eq!((health, count), (0, shots), "{up} cm, {damage} a shot");
    }
}
