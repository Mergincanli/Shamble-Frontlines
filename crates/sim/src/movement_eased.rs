#![cfg(test)]
//! The eased runs' pins (the advisor agent's third ruling, 3: per-tick equality with the final-form prototype, plus
//! the printed counters). Each group of rust-reviewer's final-form run (block 22: block 21's form with C5's wish cap,
//! his sandbox's kept pull and the corner-stall fix; `.checkpoints/cs4c-soldier/rr22/`) is replayed in C5 in the
//! prototype's order, eased as its drive (b) starts a run (the speed set to the wish times the case's speed before tick
//! 0, then the step's own easing every tick), every tick stepped with the tree and with every shape (`Walker::tick`).
//! Each run is written in the prototype's trace form ("S" at its start, then "T speed x z feet", the bits, at the end
//! of each tick of each soldier), and the runs behind each printed line of the prototype's output are hashed
//! (`fnv1a_64`, the state hash's) against the digest `eased-digests-c5.py` took from the prototype's trace, never from
//! C5's output. On a difference the test names the printed line and prints C5's own trace of it.

use crate::body::QueryCounts;
use crate::collision::MAX_SHAPES;
use crate::collision::StaticWorld;
use crate::movement::{DT, Finder, Intent, push_pass_by, step_soldier_by};
use crate::movement_yard::{
    SPEEDS, Walker, at_walk, block, every, height_at, his, ramp, row_bits, tree, world_of, yard,
};
use crate::rules::Rules;
use crate::soldiers::{Soldier, Soldiers};
use crate::state_hash::fnv1a_64;
use crate::vec::V3;

/// One group's trace in the prototype's form, line by line: "S" at a run's start, "T speed x z feet" (the bits) at the
/// end of each tick of each soldier.
#[derive(Default)]
struct Runs(Vec<String>);

impl Runs {
    /// A run begins with his row as placed and, eased, his speed set to the wish times the case's speed, as the
    /// prototype's drive (b) starts a run.
    fn begin(&mut self, mut s: Walker, instant: bool, wish: (f32, f32), speed: f32) -> Walker {
        s.instant = instant;
        s.row.velocity.x = wish.0 * speed;
        s.row.velocity.z = wish.1 * speed;
        self.0.push(String::from("S\n"));
        s
    }

    /// One tick of his, written as the prototype's "T" line.
    fn tick(
        &mut self,
        s: &mut Walker,
        statics: &StaticWorld,
        rules: &Rules,
        (wish, jump): ((f32, f32), bool),
        speed: f32,
    ) {
        s.tick(statics, rules, wish, jump);
        self.0.push(format!(
            "T {speed} {:08x} {:08x} {:08x}\n",
            s.x().to_bits(),
            s.z().to_bits(),
            s.y().to_bits()
        ));
    }
}

/// A group's trace against the prototype's printed cases: (its printed line, its trace lines, their digest). A case
/// may begin inside a run (a group that prints a line a tick).
fn check(group: &str, runs: &Runs, cases: &[(u32, u32, u64)]) {
    let mut at = 0_usize;
    for &(line, count, digest) in cases {
        let next = at + count as usize;
        let text = runs
            .0
            .get(at..next)
            .map(<[String]>::concat)
            .unwrap_or_default();
        assert_eq!(
            fnv1a_64(text.as_bytes()),
            digest,
            "{group}, the prototype's printed line {line}: C5's {count} trace lines differ; C5's trace of them:\n{text}"
        );
        at = next;
    }
    assert_eq!(
        at,
        runs.0.len(),
        "{group}: C5 wrote {} trace lines, the printed cases hold {at}",
        runs.0.len()
    );
}

/// Block 12 (rust-reviewer's final-form prototype, its `block12`): test 7, a start exactly on a face walked into for 30
/// ticks; test 8, the raised ramp gained by a running jump at its edge.
fn b12(instant: bool) -> Runs {
    let mut runs = Runs::default();
    let face = world_of(&[block([40.0, 0.0, -4.0], [43.0, 3.1, -1.0])]);
    for speed in SPEEDS {
        let rules = at_walk(speed);
        let start = Walker::standing(&rules, 40.0 - rules.radius, -2.5, 0.0);
        let mut s = runs.begin(start, instant, (1.0, 0.0), speed);
        for _ in 0..30 {
            runs.tick(&mut s, &face, &rules, ((1.0, 0.0), false), speed);
        }
    }
    let raised = world_of(&[
        block([70.0, 0.0, -10.0], [76.0, 2.6, -4.0]),
        ramp([70.0, 2.6, -10.0], [76.0, 3.6, -6.0], 2, true),
    ]);
    for speed in SPEEDS {
        for d in [0.5_f32, 1.0, 1.5] {
            let rules = at_walk(speed);
            let start = Walker::standing(&rules, 73.0, -10.0 - rules.radius - d, 0.0);
            let mut s = runs.begin(start, instant, (0.0, 1.0), speed);
            for t in 0..60 {
                runs.tick(&mut s, &raised, &rules, ((0.0, 1.0), t == 0), speed);
                if s.z() >= -6.5 {
                    break;
                }
            }
        }
    }
    runs
}

/// Block 20 (the final-form prototype's `block20`): row 41's made maps, a start inside a wide block 0.2 m off its centre
/// line, with a wall of higher index off the face he leaves by, with a 0.3 m step abutting that face, and with the wall
/// first in index order; standing, walking -x and walking +z, eight ticks each.
fn b20(instant: bool) -> Runs {
    let mut runs = Runs::default();
    let wide = world_of(&[
        block([0.0, 0.0, -4.0], [6.0, 2.5, 4.0]),
        block([-2.0, 0.0, 0.2], [0.0, 2.5, 0.5]),
    ]);
    let step = world_of(&[
        block([0.0, 0.0, -4.0], [6.0, 2.5, 4.0]),
        block([-1.0, 0.0, -4.0], [0.0, 0.3, 4.0]),
    ]);
    let wall_first = world_of(&[
        block([-2.0, 0.0, 0.2], [0.0, 2.5, 0.5]),
        block([0.0, 0.0, -4.0], [6.0, 2.5, 4.0]),
    ]);
    for map in [&wide, &step, &wall_first] {
        for (wish, speed) in [
            ((0.0_f32, 0.0_f32), 0.0_f32),
            ((-1.0, 0.0), 6.3),
            ((0.0, 1.0), 6.3),
        ] {
            let case = Held {
                at: (2.8, -0.1, 0.0),
                falling: false,
                wish,
                speed,
                ticks: 8,
            };
            held(&mut runs, map, &case, instant, &|_| false);
        }
    }
    runs
}

/// One soldier of a pushed run: where he starts (standing), his wish and speed, and the tick he jumps on.
struct Mate {
    at: (f32, f32, f32),
    wish: (f32, f32),
    speed: f32,
    jump_on: Option<u32>,
}

/// A run of soldiers as the prototype's push runs go: each tick every soldier steps in slot order (each with his own
/// speed, written as his "T" line), then the push; on a table stepped with the tree and on one with every shape, the
/// two equal by bits after every tick.
fn pushed(runs: &mut Runs, statics: &StaticWorld, mates: &[Mate], ticks: u32, instant: bool) {
    let push_rules = his();
    let rules: Vec<Rules> = mates
        .iter()
        .map(|mate| {
            if mate.speed == 0.0 {
                his()
            } else {
                at_walk(mate.speed)
            }
        })
        .collect();
    let mut tables = [Soldiers::<3>::new(), Soldiers::<3>::new()];
    for table in &mut tables {
        for (slot, mate) in (0..).zip(mates) {
            let (x, z, feet) = mate.at;
            let walker = Walker::standing(&push_rules, x, z, feet);
            let id = table
                .spawn(slot, walker.row.position, walker.row.facing)
                .expect("a free slot");
            *table.resolve_mut(id).expect("just spawned") = Soldier {
                generation: id.generation,
                velocity: V3::new(mate.wish.0 * mate.speed, 0.0, mate.wish.1 * mate.speed),
                ..walker.row
            };
        }
    }
    for _ in mates {
        runs.0.push(String::from("S\n"));
    }
    let (mut counts, mut found) = (QueryCounts::default(), [0; MAX_SHAPES]);
    for tick in 0..ticks {
        for (written, (table, find)) in tables
            .iter_mut()
            .zip([tree as Finder, every as Finder])
            .enumerate()
        {
            for ((slot, mate), rules) in (0..).zip(mates).zip(&rules) {
                let row = table.occupied_mut(slot).expect("his slot");
                if instant {
                    row.velocity.x = mate.wish.0 * mate.speed;
                    row.velocity.z = mate.wish.1 * mate.speed;
                }
                let intent = Intent {
                    wish: mate.wish,
                    sprint: false,
                    jump: mate.jump_on == Some(tick),
                };
                step_soldier_by(find, rules, statics, &mut counts, &mut found, row, intent);
                if written == 0 {
                    let at = row.position;
                    runs.0.push(format!(
                        "T {} {:08x} {:08x} {:08x}\n",
                        mate.speed,
                        at.x.to_bits(),
                        at.z.to_bits(),
                        at.y.to_bits()
                    ));
                }
            }
            push_pass_by(find, &push_rules, statics, &mut counts, &mut found, table);
        }
        let [with_tree, with_every] = &tables;
        assert_eq!(
            with_tree.rows().map(|row| row_bits(&row)),
            with_every.rows().map(|row| row_bits(&row)),
            "the tree and every shape part ways on tick {tick}"
        );
    }
}

/// Block 21 (the final-form prototype's `block21`), C5's form only (its "sweep then wall pass", never "sweep alone"):
/// the wall-first case and the cap (ONE-PASS), the push up the 300 % ramp's slope with one and with two pushers over
/// 1,260 runs each, the traced three-on-one-spot case, and the steep ramps whose top a level box continues.
fn b21(instant: bool) -> Runs {
    let mut runs = Runs::default();
    let wall_first = world_of(&[
        block([-2.0, 0.0, 0.2], [0.0, 2.5, 0.5]),
        block([0.0, 0.0, -4.0], [6.0, 2.5, 4.0]),
    ]);
    for (wish, speed) in [
        ((0.0_f32, 0.0_f32), 0.0_f32),
        ((0.0, 1.0), 6.3),
        ((-1.0, 0.0), 6.3),
    ] {
        let case = Held {
            at: (2.8, -0.1, 0.0),
            falling: false,
            wish,
            speed,
            ticks: 9,
        };
        held(&mut runs, &wall_first, &case, instant, &|_| false);
    }
    let slot = world_of(&[
        block([-2.0, 0.0, -2.0], [0.0, 2.5, 0.0]),
        block([0.7, 0.0, -2.0], [2.7, 2.5, 0.0]),
    ]);
    for (wish, speed) in [((0.0_f32, 0.0_f32), 0.0_f32), ((0.0, -1.0), 6.3)] {
        let case = Held {
            at: (0.35, 0.1, 0.0),
            falling: false,
            wish,
            speed,
            ticks: 9,
        };
        held(&mut runs, &slot, &case, instant, &|_| false);
    }
    let steep = world_of(&[ramp([60.0, 0.0, 12.0], [61.0, 3.0, 14.0], 0, true)]);
    let slope = steep.solids()[0];
    let on = |x: f32, z: f32| {
        let feet = if (60.0..=61.0).contains(&x) {
            height_at(&slope, x, z)
        } else {
            0.0
        };
        (x, z, feet)
    };
    #[rustfmt::skip]
    let plays: [((f32, f32), f32, Option<u32>); 9] = [
        ((0.0, 0.0), 6.3, None), ((0.0, 0.0), 9.576, None), ((0.0, 0.0), 13.27, None), ((1.0, 0.0), 6.3, None),
        ((1.0, 0.0), 13.27, None), ((1.0, 0.0), 6.3, Some(0)), ((1.0, 0.0), 6.3, Some(2)), ((0.0, 0.0), 6.3, Some(0)),
        ((1.0, 0.0), 13.27, Some(0)),
    ];
    for pushers in [1_usize, 2] {
        for p0 in [
            59.9_f32, 60.0, 60.05, 60.1, 60.2, 60.3, 60.5, 60.7, 60.8, 60.85,
        ] {
            for dq in [0.0_f32, 0.05, 0.1, 0.2, 0.3, 0.5, 0.7] {
                for (wish, pushers_speed, jump_on) in plays {
                    for z in [12.5_f32, 13.0] {
                        let mut mates: Vec<Mate> = (0..pushers)
                            .map(|_| Mate {
                                at: on(p0 - dq, z),
                                wish: (1.0, 0.0),
                                speed: pushers_speed,
                                jump_on: None,
                            })
                            .collect();
                        mates.push(Mate {
                            at: on(p0, z),
                            wish,
                            speed: 6.3,
                            jump_on,
                        });
                        pushed(&mut runs, &steep, &mates, 30, instant);
                    }
                }
            }
        }
    }
    let three = [0, 1, 2].map(|_| Mate {
        at: on(60.1, 13.0),
        wish: (0.0, 0.0),
        speed: 0.0,
        jump_on: None,
    });
    pushed(&mut runs, &steep, &three, 4, instant);
    for length in [1.0_f32, 1.5] {
        let head = world_of(&[
            ramp([61.0 - length, 0.0, 12.0], [61.0, 3.0, 14.0], 0, true),
            block([61.0, 0.0, 12.0], [63.0, 3.0, 14.0]),
        ]);
        for speed in SPEEDS {
            let case = Held {
                at: (58.0, 13.0, 0.0),
                falling: false,
                wish: (1.0, 0.0),
                speed,
                ticks: 40,
            };
            held(&mut runs, &head, &case, instant, &|s| s.x() >= 62.0);
        }
    }
    runs
}

/// The walk route (the final-form prototype's `block21w`), its shapes-only form alone, C5's (FLOOR-CROSS (a), kept
/// provisionally: his FLOOR-CYCLE is open, and with the floor counted every run steps on once and falls once): block 9's
/// pull layout, a 0.55 m step 0.2 m deep before a 3 m wall, walked at from the ground at 15 distances and three speeds,
/// 150 ticks, from three starts. On the prototype's drive (b) its "un-eased" runs are eased from full speed too.
fn b21w(instant: bool) -> Runs {
    let mut runs = Runs::default();
    let pull = world_of(&[
        block([65.0, 0.0, -1.0], [65.2, 0.55, 1.0]),
        block([65.2, 0.0, -1.0], [66.0, 3.0, 1.0]),
    ]);
    let r = his().radius;
    #[rustfmt::skip]
    let distances = [0.0_f32, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 0.8, 1.07, 1.13, 1.2, 1.5, 2.0, 3.0, 5.0];
    for (set_each_tick, from_rest) in [(instant, false), (false, true), (false, false)] {
        for speed in SPEEDS {
            for d in distances {
                let rules = at_walk(speed);
                let placed = Walker::standing(&rules, 65.0 - r - d, 0.0, 0.0);
                let first = if from_rest { (0.0, 0.0) } else { (1.0, 0.0) };
                let mut s = runs.begin(placed, set_each_tick, first, speed);
                for _ in 0..150 {
                    runs.tick(&mut s, &pull, &rules, ((1.0, 0.0), false), speed);
                }
            }
        }
    }
    runs
}

/// The block 21 extra (the final-form prototype's `block21x`), its walked cases: the slot's mouth walked into from
/// three offsets at two speeds, and a fed start between two parallel faces 0.7 m apart (a known edge: he stays 0.1 m
/// inside the first wall). Its fed P cases move by the push alone, with no tick and so no trace line: the yard's 300 %
/// ramp test pins them.
fn b21x(instant: bool) -> Runs {
    let mut runs = Runs::default();
    let slot = world_of(&[
        block([-2.0, 0.0, -2.0], [0.0, 2.5, 0.0]),
        block([0.7, 0.0, -2.0], [2.7, 2.5, 0.0]),
    ]);
    for speed in [6.3_f32, 13.27] {
        for x0 in [0.35_f32, 0.30, 0.2] {
            let walk = Held {
                at: (x0, 1.0, 0.0),
                falling: false,
                wish: (0.0, -1.0),
                speed,
                ticks: 12,
            };
            held(&mut runs, &slot, &walk, instant, &|_| false);
        }
    }
    for (wish, speed) in [((0.0_f32, 0.0_f32), 0.0_f32), ((0.0, -1.0), 6.3)] {
        let fed = Held {
            at: (0.35, -0.5, 0.0),
            falling: false,
            wish,
            speed,
            ticks: 4,
        };
        held(&mut runs, &slot, &fed, instant, &|_| false);
    }
    runs
}

/// b12: 12 printed cases, 299 trace lines, from the trace of sha256 5ffd36ad46919a72...
#[rustfmt::skip]
const B12_EASED: [(u32, u32, u64); 12] = [
    (1, 31, 0x52b09b70b2ed32cc), (2, 31, 0x4362c194c9f83208), (3, 31, 0x9ed8b8c527349080),
    (4, 28, 0x8ffe863bf239c393), (5, 28, 0x67af7af7481a35ec), (6, 27, 0x8087c2c198af0fee),
    (7, 22, 0xb2f554ea4722bf7b), (8, 22, 0x294ac91eff13a269), (9, 22, 0x1b64250045d5d756),
    (10, 19, 0x35df00089fbd141a), (11, 19, 0x34044392b8c498ad), (12, 19, 0x81661f41c46ee923),
];

/// b20: 72 printed cases, 81 trace lines, from the trace of sha256 1d534250d849dea4...
#[rustfmt::skip]
const B20_EASED: [(u32, u32, u64); 72] = [
    (1, 2, 0x702a066214d1d189), (2, 1, 0x5c50fad906433802), (3, 1, 0x5c50fad906433802),
    (4, 1, 0x5c50fad906433802), (5, 1, 0x5c50fad906433802), (6, 1, 0x5c50fad906433802),
    (7, 1, 0x5c50fad906433802), (8, 1, 0x5c50fad906433802), (9, 2, 0x83655e32d839ea50),
    (10, 1, 0x3e9d99333d87c93f), (11, 1, 0x58cdd0af011c8094), (12, 1, 0xa2d8425a5c4dcee3),
    (13, 1, 0x5f2c9ef7c85f1d79), (14, 1, 0xdd637d432a2dc0b5), (15, 1, 0x97874abfc1b30115),
    (16, 1, 0x263f771691feb54c), (17, 2, 0x83655e32d839ea50), (18, 1, 0x1b469cbbfca4d7bb),
    (19, 1, 0x1b469cbbfca4d7bb), (20, 1, 0x1b469cbbfca4d7bb), (21, 1, 0x1b469cbbfca4d7bb),
    (22, 1, 0x1b469cbbfca4d7bb), (23, 1, 0x1b469cbbfca4d7bb), (24, 1, 0x1b469cbbfca4d7bb),
    (25, 2, 0x7e2575fff3023223), (26, 1, 0xd1b7bba1eaada904), (27, 1, 0xd1b7bba1eaada904),
    (28, 1, 0xd1b7bba1eaada904), (29, 1, 0xd1b7bba1eaada904), (30, 1, 0xd1b7bba1eaada904),
    (31, 1, 0xd1b7bba1eaada904), (32, 1, 0xd1b7bba1eaada904), (33, 2, 0x0a5046a991ea785a),
    (34, 1, 0xb81f82e21a2e2849), (35, 1, 0x1bb418d396f597ae), (36, 1, 0x61caebf19ec58a7d),
    (37, 1, 0x31483f9d6547caf3), (38, 1, 0x0aee307de7036fab), (39, 1, 0x446f6a04848c5dae),
    (40, 1, 0xa2c1442719111873), (41, 2, 0x83f8d7754c88457a), (42, 1, 0x8c3fa9527adf0c44),
    (43, 1, 0xb3d89b60e76fdead), (44, 1, 0x44ed0b0a98241cde), (45, 1, 0x86880ef40c276e54),
    (46, 1, 0xb276411dc98cdef0), (47, 1, 0x41f6ec569705f6f2), (48, 1, 0x51b22a3ee45cef88),
    (49, 2, 0x702a066214d1d189), (50, 1, 0x5c50fad906433802), (51, 1, 0x5c50fad906433802),
    (52, 1, 0x5c50fad906433802), (53, 1, 0x5c50fad906433802), (54, 1, 0x5c50fad906433802),
    (55, 1, 0x5c50fad906433802), (56, 1, 0x5c50fad906433802), (57, 2, 0x83655e32d839ea50),
    (58, 1, 0x3e9d99333d87c93f), (59, 1, 0x58cdd0af011c8094), (60, 1, 0xa2d8425a5c4dcee3),
    (61, 1, 0x5f2c9ef7c85f1d79), (62, 1, 0xdd637d432a2dc0b5), (63, 1, 0x97874abfc1b30115),
    (64, 1, 0x263f771691feb54c), (65, 2, 0x83655e32d839ea50), (66, 1, 0x1b469cbbfca4d7bb),
    (67, 1, 0x1b469cbbfca4d7bb), (68, 1, 0x1b469cbbfca4d7bb), (69, 1, 0x1b469cbbfca4d7bb),
    (70, 1, 0x1b469cbbfca4d7bb), (71, 1, 0x1b469cbbfca4d7bb), (72, 1, 0x1b469cbbfca4d7bb),
];

/// b21: 151 printed cases, 195471 trace lines, from the trace of sha256 5c21d572ff7ad306...
#[rustfmt::skip]
const B21_EASED: [(u32, u32, u64); 151] = [
    (1, 2, 0x702a066214d1d189), (2, 1, 0x5c50fad906433802), (3, 1, 0x5c50fad906433802),
    (4, 1, 0x5c50fad906433802), (5, 1, 0x5c50fad906433802), (6, 1, 0x5c50fad906433802),
    (7, 1, 0x5c50fad906433802), (8, 1, 0x5c50fad906433802), (9, 1, 0x5c50fad906433802),
    (10, 2, 0x83655e32d839ea50), (11, 1, 0x1b469cbbfca4d7bb), (12, 1, 0x1b469cbbfca4d7bb),
    (13, 1, 0x1b469cbbfca4d7bb), (14, 1, 0x1b469cbbfca4d7bb), (15, 1, 0x1b469cbbfca4d7bb),
    (16, 1, 0x1b469cbbfca4d7bb), (17, 1, 0x1b469cbbfca4d7bb), (18, 1, 0x1b469cbbfca4d7bb),
    (19, 2, 0x83655e32d839ea50), (20, 1, 0x3e9d99333d87c93f), (21, 1, 0x58cdd0af011c8094),
    (22, 1, 0xa2d8425a5c4dcee3), (23, 1, 0x5f2c9ef7c85f1d79), (24, 1, 0xdd637d432a2dc0b5),
    (25, 1, 0x97874abfc1b30115), (26, 1, 0x263f771691feb54c), (27, 1, 0x21fc29c234228de0),
    (28, 2, 0x2f1ce2fdc0bc075a), (29, 1, 0xe2caaa89da427997), (30, 1, 0x5f793849347b036b),
    (31, 1, 0x5beec30a4f36fb3f), (32, 1, 0x80da09ea074c017a), (33, 1, 0x80da09ea074c017a),
    (34, 1, 0x80da09ea074c017a), (35, 1, 0x80da09ea074c017a), (36, 1, 0x80da09ea074c017a),
    (37, 2, 0x248a5378fd6fbe67), (38, 1, 0xe3741b86c493ad4a), (39, 1, 0x3ca678a3ae91b816),
    (40, 1, 0x886a93761be341aa), (41, 1, 0xd4da99081dc26a73), (42, 1, 0xd4da99081dc26a73),
    (43, 1, 0xd4da99081dc26a73), (44, 1, 0xd4da99081dc26a73), (45, 1, 0xd4da99081dc26a73),
    (48, 78120, 0x0772881a668d7207), (52, 117180, 0xf578ec8a51975a17), (58, 6, 0x216c64f328337805),
    (59, 3, 0xf3d287ed7f4a9151), (60, 3, 0xffd757c06b5bc7f7), (61, 3, 0x71d50c0cb8413d11),
    (62, 2, 0x6667c9f0f024e54b), (63, 1, 0x8da3a4175c757fde), (64, 1, 0x98d54ff742a960d8),
    (65, 1, 0x9362556842577c4a), (66, 1, 0x89b1d13d05717cc8), (67, 1, 0xafc8b3a6870efe6d),
    (68, 1, 0xc541b1a322af254e), (69, 1, 0x15d5663c92c52ed6), (70, 1, 0x8c3473eb2680a12c),
    (71, 1, 0x45fa7cb3d451c404), (72, 1, 0xa878dc93e82cc238), (73, 1, 0xffdbbfd2722f6984),
    (74, 1, 0x09a7536106d89185), (75, 1, 0xaa2ef76985960476), (76, 1, 0x7346a7273d419478),
    (77, 1, 0xced42ab1b51e410a), (78, 1, 0x34183ccc1f542689), (79, 1, 0x51166e1a6e5b682a),
    (80, 1, 0xad8874bb964ab6ef), (81, 1, 0xd3a07b8d2a95fb6d), (82, 1, 0xf670ee4a323582ac),
    (83, 2, 0xc593d5e618c86207), (84, 1, 0x8f7f4e44046fcbb3), (85, 1, 0x4627ba77102e4ed1),
    (86, 1, 0x3c9364d1f45b1bd8), (87, 1, 0xbf893f3959767c8a), (88, 1, 0xcbabdaa9a31108ba),
    (89, 1, 0x8789dc24b3ddd2a3), (90, 1, 0xee2d8335631d5b67), (91, 1, 0xf5a08186e32de381),
    (92, 1, 0x013c008bb9ac06ee), (93, 1, 0x46da03bbbe5b594a), (94, 1, 0x33d5feff81686562),
    (95, 1, 0x4be040dc6e89b0ba), (96, 1, 0xd324f9fb7368b8e0), (97, 1, 0x438f378dc0cddc8f),
    (98, 1, 0xff09d51dbab16095), (99, 1, 0xe1ad56f7d1f2879b), (100, 2, 0xcda8fca1e3613eb4),
    (101, 1, 0xde43760cee8b9740), (102, 1, 0x6034ff8f66d1fb2a), (103, 1, 0xbeaaf5c81073c0fe),
    (104, 1, 0xc83e2f354bffc615), (105, 1, 0x0781354332864d86), (106, 1, 0xbf0561046d6a196a),
    (107, 1, 0xb0846e4f40028ef4), (108, 1, 0xee6fa39724f5a85e), (109, 1, 0x5b0b28512e6ade74),
    (110, 1, 0xa79728f97d460121), (111, 1, 0xe5cf8cbb1f444a87), (112, 1, 0x5f658d01bbe1a3b9),
    (113, 2, 0x6667c9f0f024e54b), (114, 1, 0x8da3a4175c757fde), (115, 1, 0x98d54ff742a960d8),
    (116, 1, 0x9362556842577c4a), (117, 1, 0x89b1d13d05717cc8), (118, 1, 0xafc8b3a6870efe6d),
    (119, 1, 0xc541b1a322af254e), (120, 1, 0x2d8b6d2437e3139b), (121, 1, 0xfe089b509ee9b383),
    (122, 1, 0xe39fc221d0447f88), (123, 1, 0x3caee478aab4bf97), (124, 1, 0xdd3f575431101821),
    (125, 1, 0x564276fd694744ea), (126, 1, 0xd94d92ec46c220e2), (127, 1, 0x3cc69d76abab6662),
    (128, 1, 0x1a13b14afb37c96a), (129, 1, 0x3abe1d798ed35362), (130, 1, 0x9983249bc2cb4fd2),
    (131, 1, 0x5dc5a185d8d2ffc2), (132, 1, 0x3f480a59701e69c2), (133, 2, 0xc593d5e618c86207),
    (134, 1, 0x8f7f4e44046fcbb3), (135, 1, 0x4627ba77102e4ed1), (136, 1, 0x3c9364d1f45b1bd8),
    (137, 1, 0x5690ab001d751b99), (138, 1, 0x83d345157970bddb), (139, 1, 0x0d3ab214c2385199),
    (140, 1, 0xe2f90b56bb673a62), (141, 1, 0xbcaa3fb135b112b7), (142, 1, 0x9befe052c0685d41),
    (143, 1, 0xf910b73bc1c9ac42), (144, 1, 0xe0fcae11d1a67044), (145, 1, 0xea1c849605e41734),
    (146, 1, 0x8e9dd45328e8dcd8), (147, 1, 0xa5f4e7f5a2e1891a), (148, 1, 0xab9645f570373ebb),
    (149, 2, 0xcda8fca1e3613eb4), (150, 1, 0xde43760cee8b9740), (151, 1, 0x6034ff8f66d1fb2a),
    (152, 1, 0xc689dc8349248049), (153, 1, 0x212e47a31d1126dc), (154, 1, 0x1dee291c7737c639),
    (155, 1, 0x4d6103796c288648), (156, 1, 0x40af6f85faad9235), (157, 1, 0x8b4a8b5117e27ee2),
    (158, 1, 0xdbd8bef686404c23), (159, 1, 0x0782938432c349fb), (160, 1, 0x2877df6e3f1b345a),
    (161, 1, 0xb0a6d387d7fb537c),
];

/// b21w: 135 printed cases, 20385 trace lines, from the trace of sha256 4a2f7c76eceaee9c...
#[rustfmt::skip]
const B21W_EASED: [(u32, u32, u64); 135] = [
    (1, 151, 0xf944e90f4f866c48), (2, 151, 0x42969ac66a21efde), (3, 151, 0x42969ac66a21efde),
    (4, 151, 0xfad755880fba1274), (5, 151, 0x0b053140c4064690), (6, 151, 0x7f48335a94a5a67b),
    (7, 151, 0x12152511d4010935), (8, 151, 0xb203469e2146c5de), (9, 151, 0x9a666b3656cd316a),
    (10, 151, 0x80283f35c2eccf60), (11, 151, 0x796eb3fcb1667118), (12, 151, 0x0f807e9165f647d4),
    (13, 151, 0x69e474495e687ed6), (14, 151, 0x879391bc504ee70d), (15, 151, 0x3fa437b93be56dea),
    (16, 151, 0xa2b49d7bc046837c), (17, 151, 0xa2b49d7bc046837c), (18, 151, 0xa2b49d7bc046837c),
    (19, 151, 0xa2b49d7bc046837c), (20, 151, 0x60f8be914871acc5), (21, 151, 0xa707d7eac928050b),
    (22, 151, 0xb1c1ccc76817d956), (23, 151, 0xb8e160ceee860aef), (24, 151, 0x20f558cf1ab92cb6),
    (25, 151, 0xb0ec7eb77b31bc45), (26, 151, 0xc2f89f81974714e3), (27, 151, 0x953f8bfacb5f5f4a),
    (28, 151, 0xb549f7c59a5f560f), (29, 151, 0xb8a7e896a3f373db), (30, 151, 0xc696c5376fc90449),
    (31, 151, 0x29f15de38d7cb728), (32, 151, 0x29f15de38d7cb728), (33, 151, 0x29f15de38d7cb728),
    (34, 151, 0x29f15de38d7cb728), (35, 151, 0x29f15de38d7cb728), (36, 151, 0xca78303967c8716a),
    (37, 151, 0xf674f052d0c0c2db), (38, 151, 0x26cfe926d78f7051), (39, 151, 0xae0ffe451a557d96),
    (40, 151, 0xde269e8f7b5711ca), (41, 151, 0x3b7f050694822131), (42, 151, 0x02085492b5747a2f),
    (43, 151, 0x93e9aa80d19233e9), (44, 151, 0x43ca842c74a266c9), (45, 151, 0xdd804ae5968ef49f),
    (47, 151, 0x5685bd9f5806d1c0), (48, 151, 0x314aa25fe0077964), (49, 151, 0xfc9d6490bec2605c),
    (50, 151, 0xb38d7b59592b55a4), (51, 151, 0xac38c8848ba7b489), (52, 151, 0xd4bf2a2d87025222),
    (53, 151, 0x53c84aa729eb6292), (54, 151, 0xb7be7283d618f491), (55, 151, 0x7145008af0112080),
    (56, 151, 0x2b012aa09fe5492e), (57, 151, 0xe3e97e9b8dbe7f38), (58, 151, 0x9a29451e0e2fb58a),
    (59, 151, 0x59812905225d7a5d), (60, 151, 0x57925c901e774af2), (61, 151, 0xef05038592be8352),
    (62, 151, 0xcfdcc05324427b0c), (63, 151, 0xe81866b292c4d754), (64, 151, 0x097ff584092fb97f),
    (65, 151, 0x4a9b4ce727f710e5), (66, 151, 0x79e6ad01e07a802a), (67, 151, 0xe095dba051c80278),
    (68, 151, 0x2ab9aface0935ea4), (69, 151, 0x24161d4ed738ca86), (70, 151, 0xbc3793889661bb86),
    (71, 151, 0x8022de6f0e07b0f4), (72, 151, 0xd88d61e210df6062), (73, 151, 0x0f7269bdd260f7ac),
    (74, 151, 0x42c7c232ed5a2d4e), (75, 151, 0x84a40c90b2684ed0), (76, 151, 0x296e3cd56aadffab),
    (77, 151, 0x04c669654f24ec85), (78, 151, 0x04c669654f24ec85), (79, 151, 0x011e6b990f711482),
    (80, 151, 0x4ddea68b40633569), (81, 151, 0x36b393bab2470d64), (82, 151, 0x3e1b7cf075147484),
    (83, 151, 0xe9a506da5c2ba52f), (84, 151, 0xa3c4948f500fd529), (85, 151, 0xcc3ca8ec111984c7),
    (86, 151, 0x37b61a51a6fb129d), (87, 151, 0x7dfbda93b01ffca5), (88, 151, 0x08e04ec84512c933),
    (89, 151, 0x290df06ad703a179), (90, 151, 0x4c2cd298e15e4681), (91, 151, 0xf17da0cd852d7466),
    (93, 151, 0xf944e90f4f866c48), (94, 151, 0x42969ac66a21efde), (95, 151, 0x42969ac66a21efde),
    (96, 151, 0xfad755880fba1274), (97, 151, 0x0b053140c4064690), (98, 151, 0x7f48335a94a5a67b),
    (99, 151, 0x12152511d4010935), (100, 151, 0xb203469e2146c5de), (101, 151, 0x9a666b3656cd316a),
    (102, 151, 0x80283f35c2eccf60), (103, 151, 0x796eb3fcb1667118), (104, 151, 0x0f807e9165f647d4),
    (105, 151, 0x69e474495e687ed6), (106, 151, 0x879391bc504ee70d), (107, 151, 0x3fa437b93be56dea),
    (108, 151, 0xa2b49d7bc046837c), (109, 151, 0xa2b49d7bc046837c), (110, 151, 0xa2b49d7bc046837c),
    (111, 151, 0xa2b49d7bc046837c), (112, 151, 0x60f8be914871acc5), (113, 151, 0xa707d7eac928050b),
    (114, 151, 0xb1c1ccc76817d956), (115, 151, 0xb8e160ceee860aef), (116, 151, 0x20f558cf1ab92cb6),
    (117, 151, 0xb0ec7eb77b31bc45), (118, 151, 0xc2f89f81974714e3), (119, 151, 0x953f8bfacb5f5f4a),
    (120, 151, 0xb549f7c59a5f560f), (121, 151, 0xb8a7e896a3f373db), (122, 151, 0xc696c5376fc90449),
    (123, 151, 0x29f15de38d7cb728), (124, 151, 0x29f15de38d7cb728), (125, 151, 0x29f15de38d7cb728),
    (126, 151, 0x29f15de38d7cb728), (127, 151, 0x29f15de38d7cb728), (128, 151, 0xca78303967c8716a),
    (129, 151, 0xf674f052d0c0c2db), (130, 151, 0x26cfe926d78f7051), (131, 151, 0xae0ffe451a557d96),
    (132, 151, 0xde269e8f7b5711ca), (133, 151, 0x3b7f050694822131), (134, 151, 0x02085492b5747a2f),
    (135, 151, 0x93e9aa80d19233e9), (136, 151, 0x43ca842c74a266c9), (137, 151, 0xdd804ae5968ef49f),
];

/// b21x: 14 printed cases, 88 trace lines, from the trace of sha256 971cf05c7107b52c...
#[rustfmt::skip]
const B21X_EASED: [(u32, u32, u64); 14] = [
    (1, 13, 0x9a9787e1eeee3c4c), (3, 13, 0x187e139d5a27d38f), (5, 13, 0xca721d59d302f11b),
    (7, 13, 0x15a072cf6c03202a), (9, 13, 0xcbdd18ad6c372015), (11, 13, 0x86b6427b3ee3f5e6),
    (13, 2, 0xef981ff3bbf47c58), (14, 1, 0x5df0b434b3c7a303), (15, 1, 0x5df0b434b3c7a303),
    (16, 1, 0x5df0b434b3c7a303), (17, 2, 0x91fba91cfd9b3211), (18, 1, 0x9a416042d2740023),
    (19, 1, 0x2c61e3ba34b8069b), (20, 1, 0x50ebea78247a3614),
];

#[test]
fn block_12_eased_meets_the_final_form_prototype() {
    check("b12", &b12(false), &B12_EASED);
}

/// One soldier's run with the wish held: placed at (x, z) with his feet at `feet` (standing, or falling), at the case's
/// speed (0 for a fall with no wish, on his own table), for at most `ticks` ticks, ended early when `stop` says so.
struct Held {
    at: (f32, f32, f32),
    falling: bool,
    wish: (f32, f32),
    speed: f32,
    ticks: usize,
}

fn held(
    runs: &mut Runs,
    statics: &StaticWorld,
    case: &Held,
    instant: bool,
    stop: &dyn Fn(&Walker) -> bool,
) {
    let rules = if case.speed == 0.0 {
        his()
    } else {
        at_walk(case.speed)
    };
    let (x, z, feet) = case.at;
    let placed = if case.falling {
        Walker::falling(&rules, x, z, feet)
    } else {
        Walker::standing(&rules, x, z, feet)
    };
    let mut s = runs.begin(placed, instant, case.wish, case.speed);
    for _ in 0..case.ticks {
        runs.tick(&mut s, statics, &rules, (case.wish, false), case.speed);
        if stop(&s) {
            break;
        }
    }
}

/// Block 9 (the final-form prototype's `block9`): the pull at the 0.55 m step, the pull layout (a 0.2 m deep step before
/// a 3 m wall), the set-back from beyond a ramp's high end, falls onto the slope, the 300 % ramp walked up, headroom and
/// the step from below, the window wall and the upper floor, and the walk-off catches (30 phases each).
fn b9(instant: bool) -> Runs {
    let mut runs = Runs::default();
    let world = world_of(&yard());
    let r = his().radius;
    let go = |at, wish, speed, ticks| Held {
        at,
        falling: false,
        wish,
        speed,
        ticks,
    };
    for speed in SPEEDS {
        for d in [1.2_f32, 1.13, 1.07] {
            held(
                &mut runs,
                &world,
                &go((30.0 - r - d, -9.0, 0.0), (1.0, 0.0), speed, 60),
                instant,
                &|s| s.x() >= 31.0,
            );
        }
    }
    let pull = world_of(&[
        block([65.0, 0.0, -1.0], [65.2, 0.55, 1.0]),
        block([65.2, 0.0, -1.0], [66.0, 3.0, 1.0]),
    ]);
    for speed in SPEEDS {
        for d in [1.2_f32, 1.13, 1.07] {
            held(
                &mut runs,
                &pull,
                &go((65.0 - r - d, 0.0, 0.0), (1.0, 0.0), speed, 40),
                instant,
                &|_| false,
            );
        }
    }
    let slopes = world_of(&[
        ramp([60.0, 0.0, 5.0], [69.0, 2.5, 9.0], 0, true),
        ramp([60.0, 0.0, 12.0], [61.0, 3.0, 14.0], 0, true),
    ]);
    for speed in SPEEDS {
        held(
            &mut runs,
            &slopes,
            &go((70.2, 7.0, 0.0), (-1.0, 0.0), speed, 20),
            instant,
            &|_| false,
        );
    }
    for k in 0..21_u8 {
        let fall = Held {
            at: (64.5, 7.0, 8.0 + f32::from(k) * 0.4),
            falling: true,
            wish: (0.0, 0.0),
            speed: 0.0,
            ticks: 80,
        };
        held(&mut runs, &slopes, &fall, instant, &Walker::grounded);
    }
    for speed in SPEEDS {
        held(
            &mut runs,
            &slopes,
            &go((58.0, 13.0, 0.0), (1.0, 0.0), speed, 40),
            instant,
            &|s| s.x() >= 60.95,
        );
    }
    let headroom = world_of(&[
        block([70.0, 0.0, -5.0], [72.0, 0.55, -3.0]),
        block([69.8, 2.2, -5.0], [72.0, 2.5, -3.0]),
        block([74.0, 0.3, -5.0], [76.0, 0.5, -3.0]),
        block([65.0, 0.0, -1.0], [67.0, 0.55, 1.0]),
        block([66.0, 2.2, -1.0], [68.0, 2.5, 1.0]),
    ]);
    for speed in SPEEDS {
        for (x0, z0, end) in [
            (68.0_f32, -4.0_f32, 71.0_f32),
            (72.5, -4.0, 75.0),
            (63.0, 0.0, 69.0),
        ] {
            held(
                &mut runs,
                &headroom,
                &go((x0, z0, 0.0), (1.0, 0.0), speed, 40),
                instant,
                &|s| s.x() >= end,
            );
        }
    }
    let window = world_of(&[
        block([50.0, 0.0, 0.0], [54.0, 3.0, 0.2]),
        block([54.0, 0.0, 0.0], [55.5, 0.9, 0.2]),
        block([54.0, 2.1, 0.0], [55.5, 3.0, 0.2]),
        block([55.5, 0.0, 0.0], [60.0, 3.0, 0.2]),
        block([60.0, 3.0, 2.0], [70.0, 3.2, 8.0]),
        block([64.0, 0.0, 4.0], [65.0, 1.5, 5.0]),
    ]);
    for speed in [6.3_f32, 9.576] {
        held(
            &mut runs,
            &window,
            &go((51.0, 0.1, 3.0), (1.0, 0.0), speed, 40),
            instant,
            &|s| s.x() >= 58.0,
        );
        held(
            &mut runs,
            &window,
            &go((61.0, 4.5, 3.2), (1.0, 0.0), speed, 40),
            instant,
            &|s| s.x() >= 68.0,
        );
    }
    let drop = Held {
        at: (54.75, 0.1, 3.6),
        falling: true,
        wish: (0.0, 0.0),
        speed: 0.0,
        ticks: 40,
    };
    held(&mut runs, &window, &drop, instant, &Walker::grounded);
    for (x_top, z, y) in [
        (31.0_f32, -9.0_f32, 0.55_f32),
        (36.5, -2.5, 3.05),
        (31.5, -2.5, 2.9),
    ] {
        for speed in SPEEDS {
            for k in 0..30_u8 {
                let x = x_top + speed * DT * f32::from(k) / 30.0;
                let stop = |s: &Walker| s.grounded() && s.airborne_ticks > 0;
                held(
                    &mut runs,
                    &world,
                    &go((x, z, y), (1.0, 0.0), speed, 60),
                    instant,
                    &stop,
                );
            }
        }
    }
    runs
}

/// Block 5 (the final-form prototype's `block5`): the 0.55 and 0.56 m steps, the slow steps (walked on, or let go once
/// a step has fired), the ledges jumped at, the two ramps up and down, the roofs, the thin wall's 10,000 starts, and
/// walking off the platform and the step.
fn b5(instant: bool) -> Runs {
    let mut runs = Runs::default();
    let world = world_of(&yard());
    let r = his().radius;
    for (face, _) in [(30.0_f32, 0.55_f32), (34.0, 0.56)] {
        for speed in SPEEDS {
            for d in [1.2_f32, 1.13, 1.07] {
                let walk = Held {
                    at: (face - r - d, -9.0, 0.0),
                    falling: false,
                    wish: (1.0, 0.0),
                    speed,
                    ticks: 60,
                };
                held(&mut runs, &world, &walk, instant, &|s| s.x() >= face + 1.0);
            }
        }
    }
    for speed in [1.0_f32, 2.0, 6.3] {
        for d in [1.2_f32, 1.13, 1.07] {
            for stop in [false, true] {
                if !stop && speed == 6.3 {
                    continue;
                }
                let rules = at_walk(speed);
                let start = Walker::standing(&rules, 30.0 - r - d, -9.0, 0.0);
                let mut s = runs.begin(start, instant, (1.0, 0.0), speed);
                let mut stopped_at: Option<u16> = None;
                for t in 0..400_u16 {
                    let wish = if stopped_at.is_some() {
                        (0.0, 0.0)
                    } else {
                        (1.0, 0.0)
                    };
                    runs.tick(&mut s, &world, &rules, (wish, false), speed);
                    if stop && stopped_at.is_none() && s.steps > 0 {
                        stopped_at = Some(t);
                    }
                    if stopped_at.is_some_and(|t0| t >= t0 + 20) || (!stop && s.x() >= 31.0) {
                        break;
                    }
                }
            }
        }
    }
    for (face, _) in [(35.0_f32, 3.05_f32), (40.0, 3.1)] {
        for speed in SPEEDS {
            for d in [0.3_f32, 0.8, 1.2] {
                let rules = at_walk(speed);
                let start = Walker::standing(&rules, face - r - d, -2.5, 0.0);
                let mut s = runs.begin(start, instant, (1.0, 0.0), speed);
                for t in 0..90 {
                    runs.tick(&mut s, &world, &rules, ((1.0, 0.0), t == 0), speed);
                    if s.x() >= face + 1.2 {
                        break;
                    }
                }
            }
        }
    }
    for (z, top) in [(6.0_f32, 1.0_f32), (12.0, 1.5)] {
        for speed in SPEEDS {
            for x0 in [38.0_f32, 38.07, 38.13] {
                let up = Held {
                    at: (x0, z, 0.0),
                    falling: false,
                    wish: (1.0, 0.0),
                    speed,
                    ticks: 90,
                };
                held(&mut runs, &world, &up, instant, &|s| s.x() >= 47.0);
                let down = Held {
                    at: (47.0 + (x0 - 38.0), z, top),
                    falling: false,
                    wish: (-1.0, 0.0),
                    speed,
                    ticks: 90,
                };
                held(&mut runs, &world, &down, instant, &|s| s.x() <= 39.0);
            }
        }
    }
    for (x, face) in [(-9.0_f32, -8.0_f32), (-2.0, -7.4)] {
        for speed in SPEEDS {
            for d in [0.5_f32, 1.0, 1.5] {
                let rules = at_walk(speed);
                let start = Walker::standing(&rules, x, face - r - d, 0.0);
                let mut s = runs.begin(start, instant, (0.0, 1.0), speed);
                for t in 0..120 {
                    runs.tick(&mut s, &world, &rules, ((0.0, 1.0), t == 0), speed);
                    if s.z() >= face + 2.1 {
                        break;
                    }
                }
            }
        }
    }
    let mut seed = 0x9e37_79b9_u32;
    let mut next = move || {
        seed ^= seed << 13;
        seed ^= seed >> 17;
        seed ^= seed << 5;
        seed
    };
    for _ in 0..10_000 {
        let x = 29.0 + (next() % 600) as f32 / 1000.0;
        let z = 4.5 + (next() % 5000) as f32 / 1000.0;
        let side = (next() % 1000) as f32 / 1000.0 - 0.5;
        let length = (1.0 + side * side).sqrt();
        let wish = (1.0 / length, side / length);
        let thin = Held {
            at: (x, z, 0.0),
            falling: false,
            wish,
            speed: 13.27,
            ticks: 1,
        };
        held(&mut runs, &world, &thin, instant, &|_| false);
    }
    for (x0, z, y, edge) in [
        (47.0_f32, 6.0_f32, 1.0_f32, 49.0_f32),
        (31.0, -9.0, 0.55, 32.0),
    ] {
        for speed in SPEEDS {
            let off = Held {
                at: (x0, z, y),
                falling: false,
                wish: (1.0, 0.0),
                speed,
                ticks: 30,
            };
            held(&mut runs, &world, &off, instant, &|s| s.x() > edge + 1.5);
        }
    }
    runs
}

/// b9: 48 printed cases, 5177 trace lines, from the trace of sha256 3190a7ab286b7036...
#[rustfmt::skip]
const B9_EASED: [(u32, u32, u64); 48] = [
    (2, 13, 0x5899f5716a9a37fc), (3, 13, 0x2ab4106d482f4a0d), (4, 13, 0xd8471d918fe79cc0),
    (5, 9, 0x6af083704832a1dd), (6, 9, 0x37a55bd8dc1cc015), (7, 9, 0xda448df133e9fbfa),
    (8, 7, 0x2268f10c81d6f035), (9, 7, 0x68c56a388af5007a), (10, 7, 0xd153a4228be6cf0f),
    (11, 41, 0x0ac14724202da998), (12, 41, 0xb9b391537aa251a0), (13, 41, 0x93a7b4e1ec1958ca),
    (14, 41, 0x9904295eb7612b3f), (15, 41, 0xf3bb378222bedcc9), (16, 41, 0xf4068a0a56dd52aa),
    (17, 41, 0x520669f20f1d89b2), (18, 41, 0x1e5494efce083913), (19, 41, 0x62fc9e37c18ebfd6),
    (21, 21, 0x87d2c7a34e1f1997), (22, 21, 0x30bbeb738cf00c07), (23, 21, 0xb82132a1352dd041),
    (24, 623, 0xda80cca237747fca), (25, 17, 0xc1f1e68909ec5512), (26, 14, 0x2643214f0a7e31bd),
    (27, 11, 0x8c6a9cf83d7524c1), (29, 41, 0x1b5a0b977f68e664), (30, 41, 0xa60f3cd472ed83b6),
    (31, 41, 0x6176bd8d2810d654), (32, 41, 0x31a91dc448dab558), (33, 41, 0x5b3193943c66abe1),
    (34, 41, 0xd85f82d030c0e094), (35, 41, 0x9455cfb9ab09864d), (36, 41, 0x69d030d546dd482f),
    (37, 41, 0x8983133e57a26f0f), (39, 41, 0xdda57e245255dd4f), (40, 41, 0xb3b6344a434a59b0),
    (41, 41, 0xb0da720f0ac194d5), (42, 41, 0x7f58cd9f1fc60caf), (43, 18, 0x1fd50311bb00eac0),
    (45, 402, 0x0246e6fa8c9dadc6), (46, 275, 0x4cb78d4daa30a1a1), (47, 207, 0xea13364961172dd3),
    (48, 716, 0x544c7da7b8ca5ca3), (49, 322, 0xc2b5b305fa796356), (50, 241, 0x3eddaf45d1fc64cd),
    (51, 716, 0xe3f9c780ce03eb75), (52, 322, 0x19c3ef6fa32158fc), (53, 241, 0x9423e523b9bb7c6e),
];

/// b5: 94 printed cases, 23809 trace lines, from the trace of sha256 990d66cd0e37a43b...
#[rustfmt::skip]
const B5_EASED: [(u32, u32, u64); 94] = [
    (1, 13, 0x5899f5716a9a37fc), (2, 13, 0x2ab4106d482f4a0d), (3, 13, 0xd8471d918fe79cc0),
    (4, 9, 0x6af083704832a1dd), (5, 9, 0x37a55bd8dc1cc015), (6, 9, 0xda448df133e9fbfa),
    (7, 7, 0x2268f10c81d6f035), (8, 7, 0x68c56a388af5007a), (9, 7, 0xd153a4228be6cf0f),
    (10, 61, 0x6c894c5ec0265dda), (11, 61, 0x37b84a269b58dc82), (12, 61, 0x37afa32da09468ad),
    (13, 61, 0x8af5e2048bc5180e), (14, 61, 0xfe5da4018f5947b9), (15, 61, 0x3c8eff7497d19a57),
    (16, 61, 0x2ee136161f0b7911), (17, 61, 0x863f22ed7baf4201), (18, 61, 0x3a2ac7c12640daf2),
    (19, 73, 0x27e8ecc0df79d608), (20, 58, 0x5a630bf16156a4fb), (21, 70, 0x5aec164412211878),
    (22, 55, 0xe26be97290c734cf), (23, 69, 0x0f5f6eeb51328b17), (24, 54, 0x1c4c892008c042fc),
    (25, 37, 0x140515fb8df0e110), (26, 39, 0x0ae74c059336891d), (27, 36, 0x8dbc2fe20daab46c),
    (28, 38, 0xe5211e540555e801), (29, 36, 0x6dfa9de6942e7cb6), (30, 38, 0xd966c98ea2cbd7e2),
    (31, 27, 0x9841793a2fe6b385), (32, 27, 0xd9504daea9ae9094), (33, 27, 0xec15db0ee9edc9db),
    (34, 22, 0x22f50ea2dcc27fcd), (35, 22, 0xe5ca85de53aadc9c), (36, 22, 0x413ec52ab75c4aa4),
    (37, 20, 0x6833a042869bc578), (38, 20, 0xaa29481ffed3b0f3), (39, 20, 0xbc094eaffe0ef453),
    (40, 18, 0x62af79117170ca56), (41, 18, 0xa8a8b76f91c87dc5), (42, 18, 0xf802ec357e19a3cb),
    (43, 91, 0x40a18178f639ddc7), (44, 91, 0x222cc28500236e09), (45, 91, 0xca7391dc6afcbc01),
    (46, 91, 0xe57d0928cf8eb35b), (47, 91, 0x450f5e9e1d6e7cce), (48, 91, 0x279e19c4257f5447),
    (49, 91, 0x6491eddc5e59751f), (50, 91, 0xbde933254a285e53), (51, 91, 0x27e8cfeede2b0652),
    (52, 84, 0x2f7aa98040fbaf88), (53, 84, 0xe7159ecc94e6bb0b), (54, 84, 0xc7f38feb45646af0),
    (55, 57, 0xfd57b9c9bfe86129), (56, 56, 0xcb13ad71391f779f), (57, 56, 0x7f59bc89c43b4980),
    (58, 42, 0xe1281f7e80907fd7), (59, 42, 0x06bc30d96ff780df), (60, 42, 0x06b3f8bea359ec17),
    (61, 84, 0xe1c9941df1271da1), (62, 84, 0xc5299485fc473a49), (63, 84, 0xc0f3b4e9d39c4b8c),
    (64, 57, 0x233914e6be362dc6), (65, 56, 0x030d29ee28a61e4d), (66, 56, 0x1e9f2a5555f433bf),
    (67, 42, 0xd53dc135ad32ef7c), (68, 42, 0xfb4644dcbbd2f407), (69, 42, 0xf8754c5753375828),
    (70, 21, 0xc282a71c755a8c43), (71, 21, 0x71032eaf9d585282), (72, 20, 0x340364dc03938ff9),
    (73, 18, 0xb6e833fc41bc9646), (74, 18, 0xa19eaef877916218), (75, 18, 0x5439f926f6ac3a6f),
    (76, 16, 0x46341f8c67c959f1), (77, 16, 0x8f31f24909446cc0), (78, 16, 0xe16c31868f223dee),
    (79, 20, 0x70295671d8fc1bf5), (80, 20, 0xf2ddae1eaa9971d7), (81, 19, 0x9f730d4eba5f7afa),
    (82, 18, 0x15db498dd5f7b53f), (83, 18, 0xdf9dde35f0c52b19), (84, 18, 0x8cd5640af8badd2b),
    (85, 17, 0xc732218588797fbb), (86, 17, 0x946d751d07755619), (87, 17, 0xa1d5cab4c44a12d2),
    (88, 20000, 0xc86f5c6184780007), (89, 18, 0x48aad30ba0e53763), (90, 12, 0x4ea307ee49ab7a11),
    (91, 9, 0x29b81f773f296a46), (92, 13, 0xef05f7ae5b4d2066), (93, 9, 0x43cabcd764dc4cf8),
    (94, 7, 0xe8005009b7963967),
];

#[test]
fn block_9_eased_meets_the_final_form_prototype() {
    check("b9", &b9(false), &B9_EASED);
}

#[test]
fn block_5_eased_meets_the_final_form_prototype() {
    check("b5", &b5(false), &B5_EASED);
}

#[test]
fn block_20_eased_meets_the_final_form_prototype() {
    check("b20", &b20(false), &B20_EASED);
}

#[test]
fn block_21_eased_meets_the_final_form_prototype() {
    check("b21", &b21(false), &B21_EASED);
}

#[test]
fn the_walk_route_eased_meets_the_final_form_prototype() {
    check("b21w", &b21w(false), &B21W_EASED);
}

#[test]
fn block_21_extra_eased_meets_the_final_form_prototype() {
    check("b21x", &b21x(false), &B21X_EASED);
}
