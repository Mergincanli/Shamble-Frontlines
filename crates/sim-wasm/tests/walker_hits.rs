//! He hits the walker he points at (MOVING-AIM (a); the advisor agent's condition 4): the shipped endpoint, room and
//! world, a whole local match, against a page that draws a tick in the past at 7 to 144 frames a second. The page
//! keeps the cursor on a spot of the walker as its last frame drew it and posts that ray with that frame's view time;
//! the bodies are drawn by `sim::shot::drawn_between`, which one list of cases ties to the page's own blend
//! (`crates/client-endpoint/src/seen_cases.txt`). The bar, from PM-0002-77: every spot at least 5 cm inside the
//! cylinder he sees is a hit (but, seen from the side, one at the gun's very height: a level shot gets no graze, and no
//! height here is that one). The scene's own two walkers, one across his view and one along it, on open ground.

use client_endpoint::post::{Post, PostRay, VIEW_PARTS};
use sim::collision::StaticWorld;
use sim::rules::Rules;
use sim::shot::{STOP_HEAD, STOP_LEGS, Stood, drawn_between, stood, stop_is_soldier};
use sim::soldiers::{spawn_points, target_spawns};
use sim::vec::V3;
use sim::weapon::Gun;
use sim::{BUTTON_FIRE, MatchSetup, PLAYER_SLOT, SEED_BYTES, TICK_HZ};
use sim_wasm::local_match::{LocalMatch, loopback};

/// A walker goes out and back in 76 ticks: five times each.
const STEPS: u32 = 400;
/// How long after its tick a block reaches the page, in ticks: 3 ms.
const LATE: f64 = 0.09;
/// The hit cylinder: the committed movement table's.
const HIT: [f32; 2] = [0.3, 1.8];
/// Where he stands for each dummy: the standing one is at (22, 1); walker a goes along x at z 18, walker b along z at
/// x 24.5.
const HIM: [[f32; 2]; 4] = [[0.0; 2], [19.0, -8.0], [34.0, 8.0], [27.0, 12.0]];

fn file(path: &str, text: &[u8]) -> content::Document {
    content::load_file(path, text).expect("it loads")
}

/// The scene's match on open ground, its walkers where they are, he at (`x`, `z`), and a gun that hardly hurts and is
/// loaded again before its next shot is due.
fn a_match([x, z]: [f32; 2]) -> LocalMatch {
    let scene = include_bytes!("../../../content/maps/test-scene.json");
    let table = include_bytes!("../../../content/movement/soldier.json");
    let gun = include_bytes!("../../../content/weapons/smg.json");
    let (
        content::Document::Map(mut map),
        content::Document::Movement(table),
        content::Document::Weapon(gun),
    ) = (
        file("maps/test-scene.json", scene),
        file("movement/soldier.json", table),
        file("weapons/smg.json", gun),
    )
    else {
        panic!("a map, his movement table and his gun");
    };
    map.shapes.clear();
    let his = map.spawns.iter_mut().find(|spawn| spawn.id == "street_1");
    his.expect("his spawn").at = [x.into(), 0.0, z.into()];
    let gun = Gun {
        damage: 0.01,
        reload: 1,
        ..Gun::take(&gun).expect("his gun plays")
    };
    let rules = Rules {
        gun: Some(gun),
        targets: target_spawns(&map),
        ..Rules::take(&table).expect("his movement table plays")
    };
    assert_eq!([rules.hit_radius, rules.hit_height], HIT);
    let setup = MatchSetup {
        seed: [7; SEED_BYTES],
        start_tick: 0,
    };
    let statics = StaticWorld::build(&map).expect("it builds");
    let spawns = spawn_points(&map);
    LocalMatch::new(&setup, 0, 0, loopback(), rules, statics, &spawns).expect("no padding")
}

/// How many shots left and how many of them met the dummy in `slot`, from where he stands (`him`), on a page of `fps`
/// frames a second whose first frame comes `phase` of a frame in, the trigger held; a shot another dummy stopped on its
/// way is not counted. `spot` is where the cursor's ray passes, from the drawn dummy's feet: it is given the post's
/// number, the level way from the camera to it, and the way it walks.
/// With `on_body` every spot lies on the body he sees, and the aim he then holds must be that spot of it. Without
/// `seen` the posts carry no view time, as they did before.
fn shots(
    place: (u16, [f32; 2]),
    frames: [f64; 2],
    how: [bool; 2],
    spot: &dyn Fn(u32, [f32; 2], [f32; 2]) -> V3,
) -> [u32; 2] {
    shots_at(place, frames, how, None, spot)
}

/// The same, where every shot that meets the dummy must hit `part` of it, when one is given.
fn shots_at(
    (slot, him): (u16, [f32; 2]),
    [fps, phase]: [f64; 2],
    [seen, on_body]: [bool; 2],
    part: Option<u8>,
    spot: &dyn Fn(u32, [f32; 2], [f32; 2]) -> V3,
) -> [u32; 2] {
    let mut pointed = V3::new(0.0, 0.0, 0.0);
    let mut local = a_match(him);
    let mut places: Vec<Stood> = vec![[None; 48]];
    let per_frame = f64::from(TICK_HZ) / fps;
    let (mut frame, mut drawn, mut number) = (phase * per_frame, None::<[u32; 2]>, 0);
    let mut counts = [0; 2];
    for step in 1..=STEPS {
        while frame < f64::from(step) {
            number += 1;
            if let Some(view) = drawn {
                let tick = view[0] as usize;
                let share = view[1] as f32 / VIEW_PARTS as f32;
                let rows = local.room().world().soldiers().rows();
                let body =
                    drawn_between(rows, &places[tick], &places[tick + 1], share)[usize::from(slot)];
                // The camera of the committed follow view: 34.7 m behind him and 24.5 m up, turned 64 degrees.
                let turn = 64.0_f32.to_radians();
                let eye = V3::new(him[0] - 34.7 * turn.sin(), 24.5, him[1] - 34.7 * turn.cos());
                let level = |x: f32, z: f32| {
                    let long = (x * x + z * z).sqrt();
                    if long > 0.0 {
                        [x / long, z / long]
                    } else {
                        [0.0; 2]
                    }
                };
                let to = body.position - eye;
                let walks = level(body.velocity.x, body.velocity.z);
                pointed = spot(number, level(to.x, to.z), walks);
                let at = body.position + pointed;
                local.set_post(Post {
                    number,
                    buttons: 1 << BUTTON_FIRE,
                    ray: PostRay::from_numbers([
                        eye.x,
                        eye.y,
                        eye.z,
                        at.x - eye.x,
                        at.y - eye.y,
                        at.z - eye.z,
                    ]),
                    view: if seen { view } else { [0; 2] },
                    ..Post::NONE
                });
            }
            // This frame draws one tick before the newest block's time, between two blocks the page holds.
            let time = frame - LATE - 1.0;
            if time > 2.0 {
                let part = (time.fract() * f64::from(VIEW_PARTS)) as u32;
                drawn = Some([time as u32, part.max(1)]);
            }
            frame += per_frame;
        }
        local.step(0.0);
        let world = local.room().world();
        assert_eq!(world.tick(), step);
        places.push(stood(world.soldiers().rows()));
        for shot in world.shots() {
            assert_eq!(shot.slot, PLAYER_SLOT);
            let rows = world.soldiers().rows();
            let met = shot.hit.slot == slot;
            counts[0] += u32::from(met || !stop_is_soldier(shot.stop));
            counts[1] += u32::from(met);
            if let (true, Some(part)) = (met, part) {
                assert_eq!(shot.stop, part, "tick {step}: {pointed:?}");
            }
            if on_body {
                // The aim he holds is that spot of the walker as the last snapshot before this tick had it.
                let (was, _) = places[step as usize - 1][usize::from(slot)].expect("it stands");
                let (aim, spot) = (rows[0].aim_cm, was + pointed);
                let cm = [f32::from(aim.x), f32::from(aim.y), f32::from(aim.z)];
                let near = |(cm, m): (f32, f32)| (cm - m * 100.0).abs() < 0.6;
                let mut parts = cm.into_iter().zip(spot.to_array());
                assert!(parts.all(near), "tick {step}: {aim:?}, not {spot:?}");
            }
        }
    }
    counts
}

/// A spot on the cylinder he sees, `inside` or more inside its edge: on its near side at five places across and four
/// heights, or on its top.
fn on_him(number: u32, inside: f32, way: [f32; 2]) -> V3 {
    let [radius, height] = HIT;
    let reach = radius - inside;
    let across = [-1.0, -0.5, 0.0, 0.5, 1.0][number as usize % 5] * reach;
    let (up, along) = match number / 5 % 5 {
        4 => (height, (reach * reach - across * across).max(0.0).sqrt()),
        row => (
            [inside, 0.6, 1.1, height - inside][row as usize],
            -(radius * radius - across * across).sqrt(),
        ),
    };
    let [x, z] = way;
    V3::new(x * along + z * across, up, z * along - x * across)
}

#[test]
fn a_shot_at_any_spot_of_a_walker_he_sees_hits_it_at_every_frame_rate() {
    for slot in [1, 2, 3] {
        for fps in [7.0, 20.0, 30.0, 60.0, 144.0] {
            let run = |inside: f32, how: [bool; 2]| {
                let mut all = [0; 2];
                for phase in [0.1, 0.5, 0.9] {
                    let place = (slot, HIM[usize::from(slot)]);
                    let some = shots(place, [fps, phase], how, &|number, way, _| {
                        on_him(number, inside, way)
                    });
                    all = std::array::from_fn(|at| all[at] + some[at]);
                }
                all
            };
            let [left, met] = run(0.05, [true, true]);
            let [edge, edge_met] = run(0.005, [true, false]);
            let [before, before_met] = run(0.05, [false, false]);
            println!(
                "dummy {slot}, {fps} frames a second: {met} of {left} shots hit; 5 mm inside its edge {edge_met} of \
                 {edge}; with no view time {before_met} of {before}"
            );
            assert!(left > 500, "{left} shots");
            assert_eq!(met, left, "dummy {slot} at {fps} frames a second");
            // The control: the standing one needs no view time, a walker does.
            assert_eq!(before_met * 10 > before * 9, slot == 1, "no view time");
        }
    }
}

/// Head, body and legs on one who walks (the advisor agent's C1): the cursor on his head, 2 cm over where it begins, and
/// on his boots, 2 cm under where the legs end, at each of the page's frame rates. He stands beyond the walker, on the
/// far side from the camera, where a shot goes in lower than the head it is aimed at. Every hit is the part pointed at.
#[test]
fn a_shot_at_a_walker_s_head_or_boots_hits_that_part_at_every_frame_rate() {
    for (slot, him) in [(2, [38.0, 23.0]), (3, [33.0, 4.0])] {
        for (up, part) in [(1.62, STOP_HEAD), (0.42, STOP_LEGS)] {
            let mut all = [0; 2];
            for fps in [7.0, 20.0, 30.0, 60.0, 144.0] {
                let place = (slot, him);
                let some = shots_at(place, [fps, 0.5], [true, true], Some(part), &|_, way, _| {
                    V3::new(-0.3 * way[0], up, -0.3 * way[1])
                });
                all = std::array::from_fn(|at| all[at] + some[at]);
            }
            println!(
                "dummy {slot}, {up} m up: {} of {} hit that part",
                all[1], all[0]
            );
            assert!(all[0] > 800 && all[0] == all[1], "{all:?}");
        }
    }
}

/// The standing dummy from all round, 8 m off: the spot under the cursor faces the camera, so from the side the gun sees
/// it at the body's very rim, where the aim's whole centimetres alone would take the shot past it (the review's
/// finding: 57 % of them hit in the worst ten degrees).
#[test]
fn a_shot_at_any_spot_of_a_dummy_hits_it_from_every_side() {
    let mut all = [0; 2];
    for degrees in (0..360_u16).step_by(10) {
        let turn = f32::from(degrees).to_radians();
        let him = [22.0 + 8.0 * turn.sin(), 1.0 + 8.0 * turn.cos()];
        let [left, met] = shots((1, him), [60.0, 0.5], [true, false], &|number, way, _| {
            on_him(number, 0.05, way)
        });
        assert_eq!(met, left, "{degrees} degrees round");
        all = [all[0] + left, all[1] + met];
    }
    println!("from all round: {} of {} shots hit", all[1], all[0]);
    assert!(all[0] > 5_000);
}

/// How far ahead of a walker that crosses his view a cursor on the ground still hits, or behind it: the shot flies
/// level over the point he aims at, and the walker is ahead of its picture by the time the shot leaves. A print for
/// the pull request's words, and that a cursor over half a metre behind it, or 0.8 m or more ahead, is a miss.
#[test]
fn a_cursor_on_the_ground_behind_a_walker_misses() {
    let mut line = String::new();
    for tenths in -15..=15_i16 {
        let ahead = f32::from(tenths) / 10.0;
        let place = (2, HIM[2]);
        let [left, met] = shots(place, [60.0, 0.5], [true, false], &|_, _, [x, z]| {
            V3::new(x * ahead, 0.0, z * ahead)
        });
        let share = met * 100 / left;
        line.push_str(&format!(" {ahead}: {share}"));
        assert!((-5..8).contains(&tenths) || share < 10, "{ahead}: {share}");
    }
    println!("metres ahead: % of shots that hit:{line}");
}
