//! The dummies that walk: a scripted stand-in for players who move, so that a moving target can be aimed at before
//! there are bots (Shoot's first half). It goes with Slice 2's bots. A walker is a dummy like any other
//! (`soldiers::target_spawns`) whose spawn's id also ends with [`WALK_SUFFIX`]: from its spawn it walks [`WALK_M`]
//! metres the way the spawn faces and back again, at the player's walking pace, for ever.
//!
//! Each tick it gives one [`PlayerCommand`], which its row takes as his takes his own (`world::take`). The command is
//! worked out from the row alone, its place and the move it holds, so a walker adds nothing to the state and draws no
//! random number: pushed aside it walks to its line's end from there, and after a fall it starts again from its spawn.

use crate::aim::{AimCm, nearest, whole_cm};
use crate::soldiers::{Soldier, SpawnPoint};
use crate::world::{MOVE_REACH, PlayerCommand, move_in_reach};

/// A target spawn whose id ends with this holds a dummy that walks.
pub const WALK_SUFFIX: &str = "_walk";
/// How far a walker walks before it turns back, in metres (a development number).
pub const WALK_M: f32 = 8.0;
/// How near an end of its line, along the line, a walker turns, in metres (a development number).
pub const TURN_M: f32 = 0.3;

/// This tick's command of the walker that stood at `spawn`, now in `row`: the full move toward one end of its line,
/// its aim that end's spot so that it faces its way, and no button. Outward to begin with (a fresh row holds no
/// move), then the way its held move goes, until it is within [`TURN_M`] of that end or past it. `bounds` is the
/// map's box in centimetres (`StaticWorld::bounds_cm`), which holds the aim; on a world with none it aims nowhere.
#[must_use]
pub fn command(spawn: &SpawnPoint, row: &Soldier, bounds: Option<[[i32; 3]; 2]>) -> PlayerCommand {
    let ([way_x, way_z], [held_x, held_z]) = (spawn.facing, row.held_move);
    let along = |x: f32, z: f32| x * way_x + z * way_z;
    let gone = along(row.position.x - spawn.at.x, row.position.z - spawn.at.z);
    let outward = gone <= TURN_M
        || (gone < WALK_M - TURN_M && along(f32::from(held_x), f32::from(held_z)) >= 0.0);
    let reach = if outward { WALK_M } else { 0.0 };
    let (end_x, end_z) = (spawn.at.x + way_x * reach, spawn.at.z + way_z * reach);
    let (x, z) = (end_x - row.position.x, end_z - row.position.z);
    let length = (x * x + z * z).sqrt();
    let (move_x, move_y) = full_move(x / length, z / length);
    let end = bounds.and_then(|[low, high]| {
        let at = [whole_cm(end_x)?, whole_cm(spawn.at.y)?, whole_cm(end_z)?];
        let held = |axis: usize| i32::clamp(at[axis], low[axis], high[axis]);
        Some(AimCm {
            x: i16::try_from(held(0)).ok()?,
            y: u16::try_from(held(1)).ok()?,
            z: i16::try_from(held(2)).ok()?,
        })
    });
    PlayerCommand {
        move_x,
        move_y,
        aim: end.unwrap_or(AimCm::NONE),
        ..PlayerCommand::NONE
    }
}

/// The full move along a way of length 1 across the map: the nearest whole numbers, the longer one a step shorter
/// where they reach past what a command holds (`world::move_in_reach`). It counts as full length whichever way it goes
/// (`world::FULL_MOVE_SQ`; the tests ask every tenth of a degree).
fn full_move(x: f32, z: f32) -> (i8, i8) {
    const REACH: f32 = MOVE_REACH as f32;
    let part = |share: f32| i8::try_from(nearest(share * REACH)).unwrap_or(0);
    let (x, z) = (part(x), part(z));
    if move_in_reach(x, z) {
        (x, z)
    } else if x.unsigned_abs() >= z.unsigned_abs() {
        (x - i8::signum(x), z)
    } else {
        (x, z - i8::signum(z))
    }
}

#[cfg(test)]
mod tests {
    use content::bundle::{Document, load_file};
    use content::map::{Bounds, Form, MapDocument, Shape, Spawn};

    use super::*;
    use crate::body::QueryCounts;
    use crate::collision::StaticWorld;
    use crate::fmath::{facing_of, max_f32};
    use crate::movement_yard::his;
    use crate::rules::Rules;
    use crate::soldiers::{ALIVE, spawn_points, target_spawns};
    use crate::vec::V3;
    use crate::weapon::{Gun, SMG};
    use crate::world::{BUTTON_FIRE, FULL_MOVE_SQ, MatchSetup, SEED_BYTES, TICK_HZ, World};

    /// A match on `map` with his SMG and his dummies' numbers, stepped with one command held.
    struct Match {
        rules: Rules,
        statics: StaticWorld,
        world: World,
    }

    impl Match {
        fn on(map: &MapDocument) -> Self {
            let rules = Rules {
                targets: target_spawns(map),
                gun: Some(SMG),
                ..his()
            };
            let setup = MatchSetup {
                seed: [7; SEED_BYTES],
                start_tick: 0,
            };
            Self {
                statics: StaticWorld::build(map).expect("the map builds"),
                world: World::new(&setup, &rules, &spawn_points(map)),
                rules,
            }
        }

        fn step(&mut self, command: PlayerCommand) {
            let (rules, statics) = (&self.rules, &self.statics);
            let counts = &mut QueryCounts::default();
            self.world
                .authority_step(rules, statics, counts, &[command]);
        }

        fn row(&self, slot: usize) -> Soldier {
            self.world.soldiers().rows()[slot]
        }

        /// How far the walker in `slot` is along its line, and how far beside it, in metres.
        fn on_line(&self, slot: u16) -> [f32; 2] {
            let spawn = self.rules.targets.walker(slot).expect("a walker");
            let ([way_x, way_z], at) = (spawn.facing, self.row(slot.into()).position);
            let (x, z) = (at.x - spawn.at.x, at.z - spawn.at.z);
            [x * way_x + z * way_z, z * way_x - x * way_z]
        }

        /// Runs `ticks` ticks with `command` held and gives how often the walker in slot 1 turned at an end of its line,
        /// and the farthest it was beside it.
        fn turns(&mut self, ticks: u32, command: PlayerCommand) -> (u32, f32) {
            let (mut turns, mut beside, mut outward) = (0, 0.0_f32, true);
            for _ in 0..ticks {
                self.step(command);
                let [along, off] = self.on_line(1);
                assert!(along.is_finite() && off.is_finite());
                beside = max_f32(beside, off.abs());
                if (outward && along >= WALK_M - TURN_M) || (!outward && along <= TURN_M) {
                    turns += 1;
                    outward = !outward;
                }
            }
            (turns, beside)
        }
    }

    /// An open yard with his spawn `a` and these targets, each at (x, z) with its facing.
    fn yard(
        his_at: [f64; 2],
        targets: &[(&str, [f64; 2], f64)],
        shapes: Vec<Shape>,
    ) -> MapDocument {
        let spawn = |id: &str, [x, z]: [f64; 2], facing_deg: f64| Spawn {
            id: id.to_owned(),
            at: [x, 0.0, z],
            facing_deg,
        };
        let walkers = targets.iter().map(|(id, at, deg)| spawn(id, *at, *deg));
        MapDocument {
            id: "yard".to_owned(),
            bounds: Bounds {
                min: [-40.0, 0.0, -40.0],
                max: [40.0, 20.0, 40.0],
            },
            spawns: [spawn("a", his_at, 90.0)]
                .into_iter()
                .chain(walkers)
                .collect(),
            shapes,
            regions: Vec::new(),
        }
    }

    /// The advisor agent's condition 5: whichever way a walker goes, in tenths of a degree, its move is one a command
    /// may hold, counts as full length, and points within 0.6 degrees of that way
    /// (which the next tick's command, made anew from where it is, takes back).
    #[test]
    fn a_walker_s_move_is_full_and_in_reach_whichever_way_it_goes() {
        for tenth in 0..3_600 {
            let [x, z] = facing_of(f64::from(tenth) / 10.0);
            let (move_x, move_y) = full_move(x, z);
            let (a, b) = (i32::from(move_x), i32::from(move_y));
            assert!(move_in_reach(move_x, move_y), "{tenth}: {a} {b}");
            assert!(a * a + b * b >= FULL_MOVE_SQ, "{tenth}: {a} {b}");
            let across = f32::from(move_x) * z - f32::from(move_y) * x;
            assert!(across.abs() < 0.0105 * 127.0, "{tenth}: {a} {b}");
        }
    }

    /// The game's own two walkers and one on a slanted line, ten minutes: each turns at both ends again and again, at
    /// the walking pace on its way, never more than a few centimetres off its line, facing the way it goes; and its row
    /// holds, tick by tick, the very command `command` gave, as his row holds his. The dummy at `target_yard` stands.
    #[test]
    fn a_walker_walks_its_line_to_and_fro_for_ten_minutes() {
        let text = include_str!("../../../content/maps/test-scene.json");
        let Ok(Document::Map(scene)) = load_file("maps/test-scene.json", text.as_bytes()) else {
            panic!("the test scene");
        };
        let slanted = yard(
            [-30.0, -30.0],
            &[("target_x_walk", [1.0, -2.0], 33.7)],
            vec![],
        );
        for (map, walkers) in [(&scene, 2..=3), (&slanted, 1..=1)] {
            let mut game = Match::on(map);
            let standing = game.row(1).position;
            let mut turns = [0_u32; 4];
            for _ in 0..10 * 60 * TICK_HZ {
                let before = game.world.soldiers().rows().to_vec();
                game.step(PlayerCommand::NONE);
                for slot in walkers.clone() {
                    let (at, spawn) = (usize::from(slot), game.rules.targets.walker(slot));
                    let given = command(spawn.expect("one"), &before[at], game.statics.bounds_cm());
                    let row = game.row(at);
                    assert_eq!(
                        (row.held_move, row.aim_cm),
                        ([given.move_x, given.move_y], given.aim)
                    );
                    let [along, beside] = game.on_line(slot);
                    assert!(beside.abs() < 0.05, "{slot}: {beside} m beside its line");
                    assert!((-0.5..WALK_M + 0.5).contains(&along), "{slot}: {along}");
                    let [was, is] =
                        [before[at].held_move, row.held_move].map(|way| way.map(i32::from));
                    turns[at] += u32::from(was[0] * is[0] + was[1] * is[1] < 0);
                    if (3.0..WALK_M - 3.0).contains(&along) {
                        let speed = row.velocity.length_sq().sqrt();
                        assert!(
                            (speed - game.rules.walk).abs() < 0.01,
                            "{slot}: {speed} m/s"
                        );
                        let forward =
                            row.velocity.x * row.facing[0] + row.velocity.z * row.facing[1];
                        assert!(forward > 0.999 * speed, "{slot}: it faces its way");
                    }
                }
            }
            for slot in walkers {
                assert!(turns[usize::from(slot)] > 400, "{slot}: {turns:?}");
            }
            if map.id == "test-scene" {
                assert_eq!(
                    (game.row(1).position, game.row(4)),
                    (standing, Soldier::EMPTY)
                );
            }
        }
    }

    /// Where a walker turns: 0.3 m before either end of its 8 m line, and nowhere between ([`TURN_M`] and [`WALK_M`],
    /// written out here, since every other test reads them and would follow a change). It starts outward.
    #[test]
    fn a_walker_turns_30_cm_before_each_end_of_its_line() {
        let line = &[("target_x_walk", [0.0, 0.0], 90.0)];
        let game = Match::on(&yard([-20.0, 0.0], line, vec![]));
        let spawn = game.rules.targets.walker(1).expect("a walker");
        for (along, held, goes) in [
            (0.0, 0, 127),
            (0.29, -127, 127),
            (0.31, -127, -127),
            (4.0, 127, 127),
            (4.0, -127, -127),
            (7.69, 127, 127),
            (7.71, 127, -127),
        ] {
            let mut row = game.row(1);
            (row.position.x, row.held_move) = (along, [held, 0]);
            let given = command(spawn, &row, game.statics.bounds_cm());
            assert_eq!((given.move_x, given.move_y), (goes, 0), "{along} m, {held}");
        }
    }

    /// The advisor agent's condition 5, what stands in its way: him on its line's end, who is pushed aside and never
    /// stops it for good; a wall across the line, which it walks against and nothing more; him crossing its line, who
    /// pushes it off, and it is back on the line within a few lengths.
    #[test]
    fn a_walker_goes_on_past_him_stops_at_a_wall_and_finds_its_line_again() {
        let line = &[("target_x_walk", [0.0, 0.0], 90.0)];
        let mut on_its_end = Match::on(&yard([8.0, 0.0], line, vec![]));
        let (turns, _) = on_its_end.turns(30 * TICK_HZ, PlayerCommand::NONE);
        assert!(turns > 15, "{turns} turns with him on its end");

        let wall = Shape {
            id: "wall".to_owned(),
            min: [4.0, 0.0, -2.0],
            max: [4.5, 3.0, 2.0],
            form: Form::Box,
        };
        let mut walled = Match::on(&yard([-20.0, 0.0], line, vec![wall]));
        assert_eq!(walled.turns(10 * TICK_HZ, PlayerCommand::NONE).0, 0);
        let ([along, _], row) = (walled.on_line(1), walled.row(1));
        assert!(
            (3.5..4.0).contains(&along) && row.flags & ALIVE != 0,
            "{along}"
        );

        let mut crossed = Match::on(&yard([4.0, -4.0], line, vec![]));
        let across = |move_y| PlayerCommand {
            move_y,
            ..PlayerCommand::NONE
        };
        let mut pushed = 0.0_f32;
        for way in [127, -127, 127, -127, 127, -127] {
            pushed = max_f32(pushed, crossed.turns(TICK_HZ, across(way)).1);
        }
        assert!(pushed > 0.1, "he pushed it {pushed} m off its line");
        let _ = crossed.turns(6 * TICK_HZ, PlayerCommand::NONE);
        let (turns, beside) = crossed.turns(10 * TICK_HZ, PlayerCommand::NONE);
        assert!(
            turns >= 5 && beside < 0.02,
            "{turns} turns, {beside} m beside it"
        );
    }

    /// A walker shot down as it comes at him lies where it fell, does not move for its down time, stands again at its
    /// spawn as the next generation (his COME-BACK (a)) and walks its line from there.
    #[test]
    fn a_felled_walker_lies_still_and_walks_again_from_its_spawn() {
        let line = &[("target_x_walk", [0.0, 0.0], 90.0)];
        let mut game = Match::on(&yard([-10.0, 0.0], line, vec![]));
        let fire = PlayerCommand {
            buttons: 1 << BUTTON_FIRE,
            ..PlayerCommand::NONE
        };
        while game.row(1).flags & ALIVE != 0 {
            assert!(game.world.tick() < 300, "it falls within ten seconds");
            game.step(fire);
        }
        let felled = game.row(1);
        assert_ne!(felled.position, V3::new(0.0, 0.0, 0.0));
        for _ in 1..120 {
            game.step(PlayerCommand::NONE);
            assert_eq!(game.row(1), felled);
        }
        game.step(PlayerCommand::NONE);
        let back = game.row(1);
        assert_eq!((back.generation, back.held_move), (2, [127, 0]));
        assert!(game.on_line(1)[0] < 0.25, "from its spawn");
        assert!(game.turns(10 * TICK_HZ, PlayerCommand::NONE).0 >= 5);
    }

    /// A shot at any spot of a body that moves meets that body (`aim::carried`, in a whole match): the trigger held, the
    /// aim put each tick on the target as it stands then, from 5 cm inside one edge of what he sees of it to 5 cm
    /// inside the other. It walks across his view and turns, runs into another walker and pushes it, and walks off a
    /// ledge and falls. Without the carry 207 of these 577 shots miss: a tick takes a walker 21 cm.
    #[test]
    fn a_shot_at_any_spot_of_a_moving_body_meets_it() {
        let ledge = Shape {
            id: "ledge".to_owned(),
            min: [-1.0, 0.0, -1.0],
            max: [3.0, 1.0, 1.0],
            form: Form::Box,
        };
        let (east, west) = (
            ("target_a_walk", [0.0, 0.0], 90.0),
            ("target_b_walk", [8.0, 0.1], 270.0),
        );
        let mut on_ledge = yard([4.0, -7.0], &[east], vec![ledge]);
        on_ledge.spawns[1].at[1] = 1.0;
        for (map, ticks) in [
            (yard([4.0, -7.0], &[east], vec![]), 600),
            (yard([4.0, -7.0], &[east, west], vec![]), 600),
            (on_ledge, 45),
        ] {
            let mut game = Match::on(&map);
            // A reload of one unit is over before his next shot is due: his trigger never waits for it.
            game.rules.gun = Some(Gun {
                damage: 0.01,
                reload: 1,
                ..SMG
            });
            let (mut shots, mut falling, mut pushed) = (0, 0, 0.0_f32);
            for tick in 0..ticks {
                let (him, body) = (game.row(0).position, game.row(1));
                let (dx, dz) = (body.position.x - him.x, body.position.z - him.z);
                let far = (dx * dx + dz * dz).sqrt();
                // The spot on its near side, `aside` of its middle as he sees it.
                let aside = [-0.25, -0.12, 0.0, 0.12, 0.25][tick % 5];
                let radius = game.rules.hit_radius;
                let near = (radius * radius - aside * aside).sqrt();
                let spot = |middle: f32, along: f32, across: f32| {
                    nearest((middle - along / far * near + across / far * aside) * 100.0) as i16
                };
                let aim = AimCm {
                    x: spot(body.position.x, dx, dz),
                    y: nearest((body.position.y + 1.1) * 100.0) as u16,
                    z: spot(body.position.z, dz, -dx),
                };
                game.step(PlayerCommand {
                    buttons: 1 << BUTTON_FIRE,
                    aim,
                    ..PlayerCommand::NONE
                });
                falling += i32::from(game.row(1).position.y < body.position.y);
                for shot in game.world.shots() {
                    shots += 1;
                    assert_eq!(shot.hit.slot, 1, "{tick}: {aim:?} {shot:?}");
                }
                pushed = max_f32(pushed, game.on_line(1)[1].abs());
            }
            assert!(shots * 3 > ticks as i32, "{shots} shots");
            assert_eq!(falling > 5, map.shapes.len() == 1, "{falling} falling");
            assert_eq!(pushed > 0.05, map.spawns.len() == 3, "{pushed} m pushed");
        }
    }
}
