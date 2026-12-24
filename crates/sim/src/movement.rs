//! One soldier's movement for one tick, and the soft push between soldiers (rust-reviewer's 11.1 items 2 and 3, with
//! block 19's correction of 2e). Each phase follows the prototype's tick under the design's switches, the form its
//! blocks 5 to 19 measured, and his sandbox's order where 11.1's words differ from it (the easing before the jump,
//! be608cad's movement.ts:91-104). Every number comes from the match's `Rules`; this file's own are tolerances and
//! the tick's length. Everything is `f32` in a fixed order, the stamina whole units, the soldiers in slot order.

use crate::aim;
use crate::body::{self, CROSSING, Near, QueryCounts};
use crate::collision::{MAX_SHAPES, StaticWorld};
use crate::fmath::max_f32;
use crate::rules::Rules;
use crate::soldiers::{
    AIMING, ALIVE, GROUNDED, OCCUPIED, SPRINT_LOCKED, SPRINTING, Soldier, Soldiers,
};
use crate::vec::V3;
use crate::world::TICK_HZ;

/// The tick's length in seconds (1/30, correctly rounded).
pub const DT: f32 = 1.0 / TICK_HZ as f32;

/// Under this speed across the map he is at rest, and his speed there is set to exactly 0, so the state settles and
/// no subnormal number is carried from tick to tick (a tolerance his sandbox lacks: it eases forever).
pub const REST: f32 = 1e-4;

/// The margin the candidates' column keeps around everything the rest of a step can reach, for its own roundings.
pub const MARGIN: f32 = 0.01;

/// Two soldiers closer than this across the map are on one spot: the push between them runs along +x.
pub const ONE_SPOT: f32 = 1e-6;

/// What one soldier means to do in a tick: his wish across the map in the map's own axes (x, z), of length at most 1
/// (a longer one is capped), and whether he wants to sprint, to jump and to aim down the sights.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Intent {
    pub wish: (f32, f32),
    pub sprint: bool,
    pub jump: bool,
    pub aim: bool,
}

impl Intent {
    /// No wish, no sprint, no jump, no aiming.
    pub const NONE: Self = Self {
        wish: (0.0, 0.0),
        sprint: false,
        jump: false,
        aim: false,
    };
}

/// How a step finds the shapes near a soldier: through the tree (`tree`), or, in the tests' control, every shape.
pub(crate) type Finder = for<'w> fn(
    &'w StaticWorld,
    &'w mut [u32; MAX_SHAPES],
    (f32, f32),
    f32,
    &mut QueryCounts,
) -> Near<'w>;

/// The tree's candidates for the column within `reach` of a centre (`Near::around`).
fn tree<'w>(
    statics: &'w StaticWorld,
    found: &'w mut [u32; MAX_SHAPES],
    centre: (f32, f32),
    reach: f32,
    counts: &mut QueryCounts,
) -> Near<'w> {
    Near::around(statics, found, centre, reach, counts)
}

/// A wish longer than 1 over its own length (a world fed a longer pair directly: block 15), else the wish itself.
fn capped((x, z): (f32, f32)) -> (f32, f32) {
    let length_sq = x * x + z * z;
    if length_sq > 1.0 {
        let length = length_sq.sqrt();
        (x / length, z / length)
    } else {
        (x, z)
    }
}

/// Sets or clears one flag bit.
fn set_flag(flags: &mut u8, bit: u8, on: bool) {
    if on {
        *flags |= bit;
    } else {
        *flags &= !bit;
    }
}

/// The stamina and the sprint for one tick (rust-reviewer's row 42; his old game's rule, legacy/shamble-game.js:
/// 2771-2773, which his sandbox keeps, be608cad's movement.ts:68-84): while he wants the sprint and is not locked a
/// tick drains, and at 0 he is locked; else a tick refills up to full, and the lock ends at the return level. He
/// sprints when he wants it, is not locked and has stamina left, so not on the tick he runs dry, and at once on the
/// tick the lock ends. Returns whether he sprints.
fn stamina_tick(rules: &Rules, row: &mut Soldier, wants: bool) -> bool {
    let mut locked = row.flags & SPRINT_LOCKED != 0;
    if wants && !locked {
        row.stamina = u64::saturating_sub(row.stamina, rules.drain);
        if row.stamina == 0 {
            locked = true;
        }
    } else {
        row.stamina = u64::min(
            u64::saturating_add(row.stamina, rules.refill),
            rules.stamina_full,
        );
        if locked && row.stamina >= rules.returns_at {
            locked = false;
        }
    }
    let sprinting = wants && !locked && row.stamina > 0;
    set_flag(&mut row.flags, SPRINT_LOCKED, locked);
    set_flag(&mut row.flags, SPRINTING, sprinting);
    sprinting
}

/// One soldier's tick (11.1 item 2), on his row, with the shapes found through the tree into `found`:
/// - **2a** whether he aims down the sights, the stamina and the sprint, then the speed across the map eased toward
///   the wish times his speed (the speed-up share with a wish, the stop share without; their air shares when he was
///   in the air as the tick began, for his sandbox eases before the jump: a departure from 11.1's letter, the
///   advisor agent's ruling 3), at rest under `REST`. While he aims his speed is the aimed walk and he wants no
///   sprint, on the ground and in the air: a sprint ends on the tick the aiming starts, the stamina refills as in
///   any tick without a sprint, and a sprint still held starts again on the tick the aiming ends. Nothing else
///   reads the aiming: he jumps, lands, climbs and is pushed as without it;
/// - **2b** the jump, when he wants one and stands;
/// - **2c** in the air, the exact arc; the test feet at the arc's top on the tick that holds it, else where the feet
///   end (G3); the head bump at the tick's start position (N18); falling, the landing crossing (G9);
/// - **2d, 2e** the move, swept against the walls once with one slide (11.3), then the wall pass (block 19);
/// - **2f** the step-up, which fixes the pull;
/// - **2g** the pull, a share a tick, swept like the move, dropped when his speed points against it;
/// - **2h** standing on the highest top in reach (on his body circle while a pull runs, else on his foot), with the
///   snap down while he stands, else a landing; he does not leave an edge a too-steep ramp would put him back over;
/// - **2i** his facing, toward the held aim.
pub fn step_soldier(
    rules: &Rules,
    statics: &StaticWorld,
    counts: &mut QueryCounts,
    found: &mut [u32; MAX_SHAPES],
    row: &mut Soldier,
    intent: Intent,
) {
    step_soldier_by(tree, rules, statics, counts, found, row, intent);
}

/// `step_soldier` with the shapes found by `find`.
pub(crate) fn step_soldier_by(
    find: Finder,
    rules: &Rules,
    statics: &StaticWorld,
    counts: &mut QueryCounts,
    found: &mut [u32; MAX_SHAPES],
    row: &mut Soldier,
    intent: Intent,
) {
    let wish = capped(intent.wish);
    let moving = wish.0 != 0.0 || wish.1 != 0.0;
    let was_grounded = row.flags & GROUNDED != 0;

    // 2a.
    set_flag(&mut row.flags, AIMING, intent.aim);
    let sprinting = stamina_tick(rules, row, intent.sprint && moving && !intent.aim);
    let speed = if intent.aim {
        rules.ads
    } else if sprinting {
        rules.sprint
    } else {
        rules.walk
    };
    let share = match (moving, was_grounded) {
        (true, true) => rules.ease_up,
        (false, true) => rules.ease_stop,
        (true, false) => rules.ease_up_air,
        (false, false) => rules.ease_stop_air,
    };
    let (mut vx, mut vz) = (row.velocity.x, row.velocity.z);
    vx += (wish.0 * speed - vx) * share;
    vz += (wish.1 * speed - vz) * share;
    if vx * vx + vz * vz < REST * REST {
        (vx, vz) = (0.0, 0.0);
    }

    // 2b.
    let (x0, y0, z0) = (row.position.x, row.position.y, row.position.z);
    let mut grounded = was_grounded;
    let mut vy = row.velocity.y;
    if intent.jump && grounded {
        vy = rules.take_off;
        grounded = false;
    }

    // The shapes near him: a column round where he starts that holds the move, then his circle and the most a pull
    // can carry him, with his circle again; after a push-out, the wall pass asks again round where it put him.
    let (mx, mz) = (vx * DT, vz * DT);
    let mut pull = (row.pull[0], row.pull[1]);
    let after_walls =
        max_f32((pull.0 * pull.0 + pull.1 * pull.1).sqrt(), rules.radius) + rules.radius + MARGIN;
    let reach = (mx * mx + mz * mz).sqrt() + after_walls;
    let mut near = find(statics, found, (x0, z0), reach, counts);

    // 2c.
    let mut y = y0;
    let mut test_feet = y0;
    if !grounded {
        let v = vy;
        y = y0 + v * DT - rules.half_g_dt2;
        vy = v - rules.g_dt;
        test_feet = if v > 0.0 && vy <= 0.0 {
            y0 + v * v * rules.inv_two_g
        } else {
            y
        };
        if let Some(ceiling) = body::ceiling_for_feet(&near, rules, (x0, z0), y0)
            && (y > ceiling || test_feet > ceiling)
        {
            if y > ceiling {
                y = ceiling;
            }
            if vy > 0.0 {
                vy = 0.0;
            }
            if test_feet > ceiling {
                test_feet = ceiling;
            }
        }
        if vy <= 0.0
            && let Some(top) = body::landing_crossed(&near, rules, (x0, z0), y0, y)
        {
            y = top;
            vy = 0.0;
            grounded = true;
            test_feet = top;
        }
    }

    // 2d and 2e.
    let mut slide = (vx, vz);
    let swept = body::sweep_circle(
        &near,
        rules,
        counts,
        (x0, z0),
        (mx, mz),
        test_feet,
        Some(&mut slide),
    );
    let (mut x, mut z) = body::wall_pass(
        &mut near,
        rules,
        counts,
        [(x0, z0), swept],
        test_feet,
        &mut slide,
        after_walls,
    );
    (vx, vz) = slide;

    // 2f.
    if let Some((shape, top)) = body::step_up_target(&near, rules, (x, z), (vx, vz), y, test_feet) {
        y = top;
        vy = 0.0;
        grounded = true;
        // His sandbox's rule (be608cad's movement.ts:172-176): the step-up sets the pull only when it has one of its
        // own; otherwise a pull already running is kept (PULL-KEEP, the advisor agent's third ruling, 2).
        if let Some(fixed) = body::pull_toward(&near, rules, shape, (x, z)) {
            pull = (fixed[0], fixed[1]);
        }
    }

    // 2g.
    if pull != (0.0, 0.0) {
        if pull.0 * vx + pull.1 * vz < 0.0 {
            pull = (0.0, 0.0);
        } else {
            let length = (pull.0 * pull.0 + pull.1 * pull.1).sqrt();
            let done = length < rules.pull_done_under;
            let by = if done {
                pull
            } else {
                (pull.0 * rules.pull_share, pull.1 * rules.pull_share)
            };
            (x, z) = body::sweep_circle(&near, rules, counts, (x, z), by, test_feet, None);
            pull = if done {
                (0.0, 0.0)
            } else {
                (pull.0 - by.0, pull.1 - by.1)
            };
        }
    }

    // 2h.
    let circle = if pull == (0.0, 0.0) {
        rules.foot_radius
    } else {
        rules.radius
    };
    let in_reach = y + rules.step_up + rules.step_allowance;
    let limit = if grounded {
        in_reach
    } else {
        max_f32(in_reach, y0 + CROSSING)
    };
    let surface = body::standing_height(&near, rules, (x, z), circle, limit);
    if !grounded {
        if y <= surface {
            y = surface;
            vy = 0.0;
            grounded = true;
        }
    } else {
        let (dx, dz) = (x - x0, z - z0);
        let moved = (dx * dx + dz * dz).sqrt();
        let drop = rules.snap_down
            + (moved + rules.foot_radius) * body::steepest_under_foot(&near, rules, (x, z));
        if surface >= y || y - surface <= drop {
            y = surface;
        } else if y == y0
            && let fallen = y - rules.step_up - rules.step_allowance
            && let way = [(x0, z0), (x, z)]
            && let Some(axis) = body::held_at_edge(&mut near, rules, counts, way, [fallen, y])
        {
            if axis == 0 {
                (x, vx) = (x0, 0.0);
            } else {
                (z, vz) = (z0, 0.0);
            }
        } else {
            grounded = false;
            vy = 0.0;
        }
    }

    // 2i.
    row.facing = aim::facing_toward(rules, [x, z], row.facing, row.aim_cm);

    row.position = V3::new(x, y, z);
    row.velocity = V3::new(vx, vy, vz);
    row.pull = [pull.0, pull.1];
    set_flag(&mut row.flags, GROUNDED, grounded);
}

/// The soft push between soldiers (11.1 item 3; game-designer's block 3; the prototype's `push`), after every
/// soldier's own step, on each one's speed after his slide (G10). Only the living push and are pushed: a felled soldier
/// makes no pair. Each pair in slot order, the lower first, is skipped
/// when their feet are the push's height gap apart or more, or they are its reach apart or more across the map; else
/// the pair is pushed apart along the line between them (along +x from the lower slot when they stand on one spot),
/// turned sideways by its share when they meet head on faster than its gate, by the share of the overlap a tick, half
/// each. The sums are applied after all the pairs: a push against a soldier's own way is held to its share of his
/// move (above its gate), each push is held to the most a tick, and the pushed move is swept against the walls as his
/// own move is, then given the wall pass, as his sandbox ends every push; it changes no speed. Standing does not run
/// again: the next tick's does.
pub fn push_pass<const N: usize>(
    rules: &Rules,
    statics: &StaticWorld,
    counts: &mut QueryCounts,
    found: &mut [u32; MAX_SHAPES],
    soldiers: &mut Soldiers<N>,
) {
    push_pass_by(tree, rules, statics, counts, found, soldiers);
}

/// `push_pass` with the shapes found by `find`.
pub(crate) fn push_pass_by<const N: usize>(
    find: Finder,
    rules: &Rules,
    statics: &StaticWorld,
    counts: &mut QueryCounts,
    found: &mut [u32; MAX_SHAPES],
    soldiers: &mut Soldiers<N>,
) {
    let mut sums = [(0.0_f32, 0.0_f32); N];
    let rows = soldiers.rows();
    // A felled soldier neither pushes nor is pushed: only the living make a pair, so his sum stays 0.
    let living = |row: &Soldier| row.flags & (OCCUPIED | ALIVE) == (OCCUPIED | ALIVE);
    for (i, a) in rows.iter().enumerate() {
        if !living(a) {
            continue;
        }
        for (j, b) in rows.iter().enumerate().skip(i + 1) {
            if !living(b) || (a.position.y - b.position.y).abs() >= rules.push_height_gap {
                continue;
            }
            let (dx, dz) = (b.position.x - a.position.x, b.position.z - a.position.z);
            let apart_sq = dx * dx + dz * dz;
            if apart_sq >= rules.push_reach * rules.push_reach {
                continue;
            }
            let apart = apart_sq.sqrt();
            let (mut nx, mut nz) = if apart < ONE_SPOT {
                (1.0, 0.0)
            } else {
                (dx / apart, dz / apart)
            };
            let (rx, rz) = (a.velocity.x - b.velocity.x, a.velocity.z - b.velocity.z);
            let closing = (rx * rx + rz * rz).sqrt();
            if closing > rules.push_head_on_gate {
                let head_on = (nx * rx + nz * rz).abs() / closing;
                let cross = nx * rz - nz * rx;
                let side = if cross < 0.0 { -1.0 } else { 1.0 };
                let (tx, tz) = (-nz * side, nx * side);
                nx += tx * rules.push_sideways_share * head_on;
                nz += tz * rules.push_sideways_share * head_on;
                let length = (nx * nx + nz * nz).sqrt();
                nx /= length;
                nz /= length;
            }
            let each = (rules.push_reach - apart) * rules.push_share * 0.5;
            if let Some(sum) = sums.get_mut(i) {
                sum.0 -= nx * each;
                sum.1 -= nz * each;
            }
            if let Some(sum) = sums.get_mut(j) {
                sum.0 += nx * each;
                sum.1 += nz * each;
            }
        }
    }
    for (slot, sum) in (0..=u16::MAX).zip(sums) {
        let Some(row) = soldiers.occupied_mut(slot) else {
            continue;
        };
        let (mut px, mut pz) = sum;
        let (vx, vz) = (row.velocity.x, row.velocity.z);
        let own = (vx * vx + vz * vz).sqrt();
        if own > rules.push_keep_going_gate {
            let (ux, uz) = (vx / own, vz / own);
            let along = px * ux + pz * uz;
            let least = -rules.push_keep_going_share * own * DT;
            if along < least {
                px -= ux * (along - least);
                pz -= uz * (along - least);
            }
        }
        let length = (px * px + pz * pz).sqrt();
        if length > rules.push_most_per_step {
            px *= rules.push_most_per_step / length;
            pz *= rules.push_most_per_step / length;
        }
        let length = (px * px + pz * pz).sqrt();
        if length == 0.0 {
            continue;
        }
        let (x, z) = (row.position.x, row.position.z);
        let mut near = find(
            statics,
            found,
            (x, z),
            length + rules.radius + MARGIN,
            counts,
        );
        let swept =
            body::sweep_circle(&near, rules, counts, (x, z), (px, pz), row.position.y, None);
        // His sandbox ends every push in the walk's wall rule (be608cad's push.ts:111-112): the wall pass, given a
        // scratch speed, so the push changes no velocity (the advisor agent's second ruling, 6).
        let mut scratch = (row.velocity.x, row.velocity.z);
        let (x, z) = body::wall_pass(
            &mut near,
            rules,
            counts,
            [(x, z), swept],
            row.position.y,
            &mut scratch,
            rules.radius + MARGIN,
        );
        row.position.x = x;
        row.position.z = z;
    }
}
