//! His body against the static world, in the 2.5D form (rust-reviewer's block 11.3, block 10's measured form; his
//! sandbox's rules as game-designer's blocks 6 and 7 read them; SWEEP-ROUTE: our own sweeps, no library). The body is a
//! circle of `Rules::radius` on the ground plane, standing on a smaller foot circle (`Rules::foot_radius`), as tall as
//! `Rules::height`; a shape is its box's footprint with a height there (a box's top, or a ramp's slope). Everything is
//! `f32`, by additions, subtractions, multiplications, divisions, square roots and comparisons (ADR 0004 part 7), in a
//! fixed order, over the shapes in rising index order: the same bits on every target.
//!
//! The map's bounds take part as the design has them: the bottom is the ground (`StaticWorld::floor_y`), the four
//! sides are walls, the top is an underside for the head.

use content::map::{Form, Toward};

use crate::collision::{MAX_SHAPES, Solid, StaticWorld};
use crate::fmath::{clamp_f32, max_f32, min_f32};
use crate::rules::{HeadroomFeet, Rules};

/// A tolerance of a micrometre for the comparisons of heights and distances that the sandbox makes with one: a top
/// "above" the feet, an underside "inside" the headroom, a bottom "at" the feet (game-designer's N19, N20, G5).
pub const TINY: f32 = 1e-6;

/// How close counts as touching for the sweep: a body within 0.1 mm of a footprint's grown face, moving into it, is
/// in contact; moving along or away, it is not (block 10: push-out's own spot counts as touching).
pub const TOUCH: f32 = 1e-4;

/// How far above where his feet were at the tick's start a top may lie and still be landed on in a falling tick: the
/// landing crossing's reach and the airborne standing's (the prototype's G9 fix, 11.1 2c and 2h).
pub const CROSSING: f32 = 1e-4;

/// The slope-head rule's two numbers, his sandbox's own (yard.ts:265 and :270-284 as game-designer reads them; no
/// field of the content carries them): how far below his feet the ramp's height near him may lie, and how level the
/// box's top must be with the ramp's.
pub const SLOPE_HEAD_BELOW: f32 = 0.05;
pub const SLOPE_HEAD_LEVEL: f32 = 0.01;

/// What the step counted, for a run's readout and the tests. Each count only ever rises, by wrapping: nothing in the
/// step reads a count (netcode-architect's Q-1), so a count's value can never change a result.
#[derive(Debug, Default, Clone, Copy, PartialEq, Eq)]
pub struct QueryCounts {
    /// Queries of the tree for the shapes near a soldier, and the shapes they found.
    pub queries: u32,
    pub candidates: u32,
    /// Sweeps of the body circle (each slide is one).
    pub sweeps: u32,
    /// Shapes a query found that the step has no answer for: what `Near::shapes` leaves out, since the index names no
    /// shape of the world (PM-0004-35's counter). None, by construction: every run must hold 0.
    pub unhandled: u32,
}

impl QueryCounts {
    fn add(counter: &mut u32, by: u32) {
        *counter = counter.wrapping_add(by);
    }
}

/// The axis a ramp rises along (0 for x, 2 for z) and whether it rises toward that axis's high side.
const fn rise(toward: Toward) -> (usize, bool) {
    match toward {
        Toward::PlusX => (0, true),
        Toward::MinusX => (0, false),
        Toward::PlusZ => (2, true),
        Toward::MinusZ => (2, false),
    }
}

/// A shape's ramp, if it is one: its rise as `rise` gives it.
const fn ramp_of(solid: &Solid) -> Option<(usize, bool)> {
    match solid.form {
        Form::Box => None,
        Form::Ramp { rises_toward } => Some(rise(rises_toward)),
    }
}

/// The point of a shape's footprint nearest (x, z).
fn nearest(solid: &Solid, x: f32, z: f32) -> (f32, f32) {
    (
        clamp_f32(x, solid.min[0], solid.max[0]),
        clamp_f32(z, solid.min[2], solid.max[2]),
    )
}

/// The squared distance from (x, z) to a shape's footprint: 0 inside it.
fn distance_sq(solid: &Solid, x: f32, z: f32) -> f32 {
    let (nx, nz) = nearest(solid, x, z);
    (x - nx) * (x - nx) + (z - nz) * (z - nz)
}

/// Whether a circle of radius `r` at (x, z) overlaps a shape's footprint (strictly: touching is not overlapping).
fn overlaps(solid: &Solid, x: f32, z: f32, r: f32) -> bool {
    distance_sq(solid, x, z) < r * r
}

/// A shape's height at (x, z), held into its footprint: a box's top; on a ramp, its slope's height along its rise.
fn height_at(solid: &Solid, x: f32, z: f32) -> f32 {
    match ramp_of(solid) {
        None => solid.max[1],
        Some((axis, up)) => {
            let along = if axis == 0 {
                clamp_f32(x, solid.min[0], solid.max[0])
            } else {
                clamp_f32(z, solid.min[2], solid.max[2])
            };
            let length = solid.max[axis] - solid.min[axis];
            let share = if up {
                (along - solid.min[axis]) / length
            } else {
                (solid.max[axis] - along) / length
            };
            solid.min[1] + (solid.max[1] - solid.min[1]) * share
        }
    }
}

/// A shape's height at the point of its footprint nearest (x, z).
fn height_near(solid: &Solid, x: f32, z: f32) -> f32 {
    let (nx, nz) = nearest(solid, x, z);
    height_at(solid, nx, nz)
}

/// A ramp's grade: its rise over its run (0 for a box).
fn grade(solid: &Solid) -> f32 {
    match ramp_of(solid) {
        None => 0.0,
        Some((axis, _)) => (solid.max[1] - solid.min[1]) / (solid.max[axis] - solid.min[axis]),
    }
}

/// Whether a shape is a ramp steeper than the table's slope limit (his SLOPE-WHERE (b): "a steeper surface cannot be
/// stood on and the soldier slides off it"), judged in whole millimetres, so that a ramp drawn at exactly the limit is
/// walkable. Its top is then no top to stand on, to step onto, to land on, to keep to going down, or to lead onto a
/// box; from its slope's side it is a wall with no step in it ([`steep_face`]), and in the air he comes down along it.
fn too_steep(solid: &Solid, rules: &Rules) -> bool {
    solid.rise_mm as f32 > solid.run_mm as f32 * rules.slope_limit_tan
}

/// Whether his centre is at a ramp's high end or past it, along its rise.
fn beyond_high(solid: &Solid, (axis, up): (usize, bool), x: f32, z: f32) -> bool {
    let along = if axis == 0 { x } else { z };
    if up {
        along >= solid.max[axis]
    } else {
        along <= solid.min[axis]
    }
}

/// Whether a ramp's high end stands open: false for a box, and for a ramp that one other shape goes on from. That shape
/// is as high as the end (within a centimetre, with room for rounding) over the ramp's whole width, reaches on past it,
/// and goes down to the ramp's bottom, so that nobody can stand under it behind the ramp. Worked out once, while the
/// static world is built.
pub(crate) fn high_end_is_open(solids: &[Solid], ramp: &Solid) -> bool {
    const LEVEL: f32 = 0.0101;
    let Some((axis, up)) = ramp_of(ramp) else {
        return false;
    };
    let across = 2 - axis;
    let end = if up { ramp.max[axis] } else { ramp.min[axis] };
    !solids.iter().any(|solid| {
        let goes_past = if up {
            solid.min[axis] <= end && solid.max[axis] > end
        } else {
            solid.max[axis] >= end && solid.min[axis] < end
        };
        let level = |side: f32| {
            let (x, z) = if axis == 0 { (end, side) } else { (side, end) };
            (height_at(solid, x, z) - ramp.max[1]).abs() <= LEVEL
        };
        goes_past
            && solid.min[across] <= ramp.min[across]
            && solid.max[across] >= ramp.max[across]
            && solid.min[1] <= ramp.min[1]
            && level(ramp.min[across])
            && level(ramp.max[across])
    })
}

/// Whether his centre is within a ramp's width, seen along its rise: not beside it. A too-steep one that he `was` over,
/// by more than a touch, holds him until his circle is off its side, so that it never pushes him out by a whole radius.
fn within_width(solid: &Solid, rules: &Rules, axis: usize, [was, (x, z)]: [(f32, f32); 2]) -> bool {
    let across = 2 - axis;
    let side = if axis == 0 { z } else { x };
    let r = rules.radius - 0.01;
    let held = steep_face(solid, rules, was.0, was.1).is_some() && overlaps(solid, was.0, was.1, r);
    let wider = if held { r } else { 0.0 };
    side > solid.min[across] - wider && side < solid.max[across] + wider
}

/// The line a ramp holds his centre to: where along its rise it starts and how long it is. A walkable ramp's is its own
/// slope. A too-steep one's starts one radius before the ramp's foot, so that his body stops at the foot as at a
/// wall's, and ends at its head; but one no higher than a step holds him to its own slope, so that, where it is shorter
/// than his radius, he still steps onto what lies behind it.
fn held_line(solid: &Solid, (axis, up): (usize, bool), rules: &Rules) -> (f32, f32) {
    let step = rules.step_up + rules.step_allowance;
    let before = if too_steep(solid, rules) && solid.max[1] - solid.min[1] > step {
        rules.radius
    } else {
        0.0
    };
    let length = solid.max[axis] - solid.min[axis] + before;
    if up {
        (solid.min[axis] - before, length)
    } else {
        (solid.max[axis] + before, length)
    }
}

/// The height a too-steep ramp has for his centre at (x, z), on the line it holds him to, when he meets it from its
/// slope's side; none for any other shape, and none from its high end, where it is a ledge like any other.
fn steep_face(solid: &Solid, rules: &Rules, x: f32, z: f32) -> Option<f32> {
    let (axis, up) = ramp_of(solid)?;
    if !too_steep(solid, rules) || beyond_high(solid, (axis, up), x, z) {
        return None;
    }
    let (start, length) = held_line(solid, (axis, up), rules);
    let along = if axis == 0 { x } else { z };
    let on = if up { along - start } else { start - along };
    let share = clamp_f32(on / length, 0.0, 1.0);
    Some(solid.min[1] + (solid.max[1] - solid.min[1]) * share)
}

/// The shapes near one soldier: the static world's shapes by the indices of the tree's candidates for a column on x
/// and z that holds everything the rest of his step can reach (rising order), and the bounds. When he leaves that
/// column (a push-out, the bounds' put-back), [`Near::cover`] asks the tree again, so that every rule meets exactly
/// the shapes it would meet over the whole world.
pub struct Near<'w> {
    statics: &'w StaticWorld,
    solids: &'w [Solid],
    found: &'w mut [u32; MAX_SHAPES],
    count: usize,
    /// Every shape, never asked again (the tests' control).
    whole: bool,
    low: [f32; 2],
    high: [f32; 2],
    floor: f32,
    bounds: [[f32; 3]; 2],
}

impl<'w> Near<'w> {
    /// The shapes of `statics` whose boxes meet the column within `reach` of (x, z) on x and z (the bounds' whole
    /// height), found through the tree into `found`.
    pub fn around(
        statics: &'w StaticWorld,
        found: &'w mut [u32; MAX_SHAPES],
        centre: (f32, f32),
        reach: f32,
        counts: &mut QueryCounts,
    ) -> Self {
        let bounds = statics.bounds_m();
        let mut near = Self {
            statics,
            solids: statics.solids(),
            found,
            count: 0,
            whole: false,
            low: [0.0; 2],
            high: [0.0; 2],
            floor: bounds[0][1],
            bounds,
        };
        near.ask(centre, reach, counts);
        near
    }

    /// Every shape of `statics`, in index order, never asked again: the tests' control for the tree's candidates.
    #[cfg(test)]
    pub fn every(statics: &'w StaticWorld, found: &'w mut [u32; MAX_SHAPES]) -> Self {
        let bounds = statics.bounds_m();
        let solids = statics.solids();
        for (at, place) in found.iter_mut().enumerate().take(solids.len()) {
            *place = at as u32;
        }
        Self {
            statics,
            solids,
            count: solids.len(),
            found,
            whole: true,
            low: [f32::NEG_INFINITY; 2],
            high: [f32::INFINITY; 2],
            floor: bounds[0][1],
            bounds,
        }
    }

    /// The tree's candidates for the column within `reach` of (x, z), held to the bounds: a side that is no number
    /// (a fed row's NaN) or lies past the bounds is the bounds' own, so any row, however wild, asks for at most the
    /// whole map and never for an endless box (the advisor agent's ruling 2, totality).
    fn ask(&mut self, (x, z): (f32, f32), reach: f32, counts: &mut QueryCounts) {
        let [lowest, highest] = self.bounds;
        let above = |v: f32, bound: f32| if v > bound { v } else { bound };
        let below = |v: f32, bound: f32| if v < bound { v } else { bound };
        let low = [above(x - reach, lowest[0]), above(z - reach, lowest[2])];
        let high = [below(x + reach, highest[0]), below(z + reach, highest[2])];
        let min = [low[0], self.bounds[0][1], low[1]];
        let max = [high[0], self.bounds[1][1], high[1]];
        self.count = self.statics.candidates(min, max, self.found).len();
        (self.low, self.high) = (low, high);
        QueryCounts::add(&mut counts.queries, 1);
        QueryCounts::add(&mut counts.candidates, self.count as u32);
        let handled = self.shapes().count();
        QueryCounts::add(&mut counts.unhandled, (self.count - handled) as u32);
    }

    /// Asks the tree again around (x, z) unless the column already holds everything within `reach` of it.
    pub fn cover(&mut self, (x, z): (f32, f32), reach: f32, counts: &mut QueryCounts) {
        let held = x - reach >= self.low[0]
            && x + reach <= self.high[0]
            && z - reach >= self.low[1]
            && z + reach <= self.high[1];
        if !self.whole && !held {
            self.ask((x, z), reach, counts);
        }
    }

    /// The ground's height.
    #[must_use]
    pub const fn floor(&self) -> f32 {
        self.floor
    }

    /// The candidates' indices, rising.
    fn indices(&self) -> &[u32] {
        self.found.get(..self.count).unwrap_or(&[])
    }

    /// The shape at an index of the static world.
    fn solid(&self, at: u32) -> Option<&'w Solid> {
        self.solids.get(at as usize)
    }

    /// The shapes, in rising index order, each with its index.
    fn shapes(&self) -> impl Iterator<Item = (u32, &'w Solid)> + '_ {
        let solids = self.solids;
        self.indices()
            .iter()
            .filter_map(move |&at| solids.get(at as usize).map(|solid| (at, solid)))
    }

    /// Whether a shape floats: its bottom above the ground.
    fn floats(&self, solid: &Solid) -> bool {
        solid.min[1] > self.floor
    }
}

/// Headroom over a top (game-designer's N19, the sandbox's yard.ts:185-194): no floating shape's underside lies
/// strictly between `top` and `top` plus his height over his body circle (its radius less a micrometre) at (x, z).
#[must_use]
pub fn headroom(near: &Near, rules: &Rules, top: f32, x: f32, z: f32) -> bool {
    !near.shapes().any(|(_, solid)| {
        near.floats(solid)
            && solid.min[1] > top + TINY
            && solid.min[1] < top + rules.height - TINY
            && overlaps(solid, x, z, rules.radius - TINY)
    })
}

/// The slope-head rule (G4, the sandbox's yard.ts:264-281 as game-designer reads it): a resting box, level within 1 cm
/// with the top of a ramp under his body circle whose height near him lies in feet - 0.05 up to feet + the step-up +
/// his radius times its grade + the allowance, and where the ramp's height at the box's nearest point is at least the
/// box's top less the step-up, is neither a wall nor a step target.
#[must_use]
pub fn at_slope_head(near: &Near, rules: &Rules, solid: &Solid, x: f32, z: f32, feet: f32) -> bool {
    if ramp_of(solid).is_some() || near.floats(solid) {
        return false;
    }
    near.shapes().any(|(_, ramp)| {
        if ramp_of(ramp).is_none() || too_steep(ramp, rules) || !overlaps(ramp, x, z, rules.radius)
        {
            return false;
        }
        let height = height_near(ramp, x, z);
        let top = feet + rules.step_up + rules.radius * grade(ramp) + rules.step_allowance;
        if height < feet - SLOPE_HEAD_BELOW || height > top {
            return false;
        }
        if (solid.max[1] - ramp.max[1]).abs() > SLOPE_HEAD_LEVEL {
            return false;
        }
        let (bx, bz) = nearest(solid, x, z);
        height_at(ramp, bx, bz) >= solid.max[1] - rules.step_up
    })
}

/// Whether a shape is a wall for him with his feet at `feet` and his centre at (x, z) (game-designer's N20, G5, the
/// sandbox's yard.ts:300-357): not when it lies wholly above his head; under HEADROOM-FEET (a) only, not when its top
/// near him is at or below his feet; not when its top near him is within the step (the step-up plus the allowance)
/// with headroom over it and its bottom at his feet or lower; not at a slope's head. A too-steep ramp met from its
/// slope's side has the height of the line it holds him to, and no step in it; nor has one from behind an open end,
/// since it has no top to step onto.
#[must_use]
pub fn is_wall(near: &Near, rules: &Rules, solid: &Solid, x: f32, z: f32, feet: f32) -> bool {
    if solid.min[1] >= feet + rules.height - TINY {
        return false;
    }
    let (top, step) = match steep_face(solid, rules, x, z) {
        Some(height) => (height, TINY),
        None if solid.open_end && too_steep(solid, rules) => (height_near(solid, x, z), TINY),
        None => (
            height_near(solid, x, z),
            rules.step_up + rules.step_allowance,
        ),
    };
    if rules.headroom_feet == HeadroomFeet::OwnTopNeverWall && top <= feet + TINY {
        return false;
    }
    let walkable =
        top <= feet + step && headroom(near, rules, top, x, z) && solid.min[1] <= feet + TINY;
    !walkable && !at_slope_head(near, rules, solid, x, z, feet)
}

/// Where a circle of radius `r` moving from (px, pz) by (dx, dz) first touches a footprint (`low` to `high` on x and
/// z), as the share t of the move and the contact's outward normal; nothing when it does not within the move. A circle
/// already touching (within `TOUCH`) that moves along or away is no hit, and one moving into the face is hit at t = 0
/// with the face's own normal (axis-aligned) or, at a corner, the radial one; a centre inside the footprint gives
/// nothing (the sweep does not push out). A start exactly on the grown face is a contact (the slab test's "a >= t0").
fn sweep_footprint(
    low: [f32; 2],
    high: [f32; 2],
    r: f32,
    (px, pz): (f32, f32),
    (dx, dz): (f32, f32),
) -> Option<(f32, f32, f32)> {
    let (qx, qz) = (
        clamp_f32(px, low[0], high[0]),
        clamp_f32(pz, low[1], high[1]),
    );
    let (ex, ez) = (px - qx, pz - qz);
    let gap = (ex * ex + ez * ez).sqrt();
    if gap <= r + TOUCH {
        if gap > 0.0 {
            let sign = |v: f32| if v < 0.0 { -1.0 } else { 1.0 };
            let (nx, nz) = if ex == 0.0 {
                (0.0, sign(ez))
            } else if ez == 0.0 {
                (sign(ex), 0.0)
            } else {
                (ex / gap, ez / gap)
            };
            if dx * nx + dz * nz >= 0.0 {
                return None;
            }
            return Some((0.0, nx, nz));
        }
        return None;
    }
    let (grown_low, grown_high) = ([low[0] - r, low[1] - r], [high[0] + r, high[1] + r]);
    let (start, step) = ([px, pz], [dx, dz]);
    let (mut enter, mut leave, mut axis) = (0.0_f32, 1.0_f32, 2_usize);
    for k in 0..2 {
        if step[k] == 0.0 {
            if start[k] < grown_low[k] || start[k] > grown_high[k] {
                return None;
            }
            continue;
        }
        let (mut near_t, mut far_t) = (
            (grown_low[k] - start[k]) / step[k],
            (grown_high[k] - start[k]) / step[k],
        );
        if near_t > far_t {
            core::mem::swap(&mut near_t, &mut far_t);
        }
        if near_t > enter || (axis == 2 && near_t >= enter) {
            enter = near_t;
            axis = k;
        }
        if far_t < leave {
            leave = far_t;
        }
        if enter > leave {
            return None;
        }
    }
    if axis == 2 {
        // The start lies inside the grown box yet farther than touching from the footprint: in one of its corner
        // regions, where only that corner can be met (test 21, the oracle, found the prototype's sweep missing this).
        let outside_x = px < low[0] || px > high[0];
        let outside_z = pz < low[1] || pz > high[1];
        if !(outside_x && outside_z) {
            return None;
        }
        let cx = if px < low[0] { low[0] } else { high[0] };
        let cz = if pz < low[1] { low[1] } else { high[1] };
        return corner_hit((px, pz), (dx, dz), (cx, cz), r);
    }
    let (hx, hz) = (px + dx * enter, pz + dz * enter);
    if (hx >= low[0] && hx <= high[0]) || (hz >= low[1] && hz <= high[1]) {
        let away = |v: f32| if v < 0.0 { 1.0 } else { -1.0 };
        let normal = if axis == 0 {
            (away(dx), 0.0)
        } else {
            (0.0, away(dz))
        };
        return Some((enter, normal.0, normal.1));
    }
    // The grown box's corner region: the circle meets the footprint's corner.
    let cx = if hx < low[0] { low[0] } else { high[0] };
    let cz = if hz < low[1] { low[1] } else { high[1] };
    corner_hit((px, pz), (dx, dz), (cx, cz), r)
}

/// Where a circle of radius `r` moving from (px, pz) by (dx, dz) first meets the point (cx, cz), if it does within the
/// move, with the normal from the point to the circle's centre there.
fn corner_hit(
    (px, pz): (f32, f32),
    (dx, dz): (f32, f32),
    (cx, cz): (f32, f32),
    r: f32,
) -> Option<(f32, f32, f32)> {
    let (fx, fz) = (px - cx, pz - cz);
    let a = dx * dx + dz * dz;
    let b = 2.0 * (fx * dx + fz * dz);
    let c = fx * fx + fz * fz - r * r;
    let disc = b * b - 4.0 * a * c;
    if disc < 0.0 {
        return None;
    }
    let t = (-b - disc.sqrt()) / (2.0 * a);
    if !(0.0..=1.0).contains(&t) {
        return None;
    }
    Some((t, (fx + dx * t) / r, (fz + dz * t) / r))
}

/// What one sweep's contact is against: a shape (by index), or one of the bounds' four sides.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Against {
    Shape(u32),
    Side,
}

/// The shape a slide pass slid on. The next pass starts where that one ended and passes that shape over: a footprint
/// grown by his radius is convex, so the move left along its tangent cannot enter it, and any contact that pass finds
/// with it is rounding (at t = 0 on a corner's arc, the tangent a hair inward by rounding: he was held on the corner,
/// rust-reviewer's B21-6a; or with other normal bits after an arc met mid-move: the rest of the tick's slide lost,
/// B22-1h). The drift this lets through is a rounding's worth, which the wall pass after the walk's and the push's
/// sweeps removes. A bounds' side needs no such rule: the slide along a side leaves exactly no move into it. The rule
/// rests on every shape's footprint being convex (a rectangle, for a box and for a ramp): a form with a concave
/// footprint would need its own.
type SlidOn = Option<u32>;

/// The first contact of his circle moving by (mx, mz) from (x, z) with the walls (`is_wall` at `feet` and at the
/// start) and the bounds' four sides: its share of the move, its normal and what it is. Ties go to the lower shape
/// index, and a side only wins a tie against no shape. A ramp's sides are swept like any wall (block 10), and so is its
/// high end when it stands open and he comes from behind it; else, within its width, it is left to the set-back.
fn first_contact(
    near: &Near,
    rules: &Rules,
    (x, z): (f32, f32),
    (mx, mz): (f32, f32),
    feet: f32,
    slid_on: SlidOn,
) -> Option<(f32, f32, f32, Against)> {
    let mut best: Option<(f32, f32, f32, Against)> = None;
    for (at, solid) in near.shapes() {
        if slid_on == Some(at) || !is_wall(near, rules, solid, x, z, feet) {
            continue;
        }
        if let Some(rise) = ramp_of(solid)
            && within_width(solid, rules, rise.0, [(x, z); 2])
            && !(solid.open_end && beyond_high(solid, rise, x, z))
        {
            continue;
        }
        let (low, high) = ([solid.min[0], solid.min[2]], [solid.max[0], solid.max[2]]);
        if let Some((t, nx, nz)) = sweep_footprint(low, high, rules.radius, (x, z), (mx, mz))
            && best.is_none_or(|(bt, ..)| t < bt)
        {
            best = Some((t, nx, nz, Against::Shape(at)));
        }
    }
    // The bounds' four sides: his centre stays at least his radius inside each.
    let [low, high] = near.bounds;
    let sides = [
        (x, mx, low[0] + rules.radius, -1.0_f32, 0.0_f32),
        (x, mx, high[0] - rules.radius, 1.0, 0.0),
        (z, mz, low[2] + rules.radius, 0.0, -1.0),
        (z, mz, high[2] - rules.radius, 0.0, 1.0),
    ];
    for (at, by, limit, ox, oz) in sides {
        // Outward along the side's normal: (ox, oz) points out of the bounds; moving out past the limit is a contact.
        let outward = by * (ox + oz);
        if outward <= 0.0 {
            continue;
        }
        let room = (limit - at) * (ox + oz);
        let t = if room <= 0.0 { 0.0 } else { room / outward };
        if t <= 1.0 && best.is_none_or(|(bt, ..)| t < bt) {
            best = Some((t, -ox, -oz, Against::Side));
        }
    }
    best
}

/// The share of a move at which his circle first touches a wall or a side: the sweep's first contact, for the oracle
/// in collision.rs's tests (test 21), which compares it with the collision library's cast of his body.
#[cfg(test)]
pub(crate) fn contact_share(
    near: &Near,
    rules: &Rules,
    centre: (f32, f32),
    move_by: (f32, f32),
    feet: f32,
) -> Option<f32> {
    first_contact(near, rules, centre, move_by, feet, None).map(|(t, ..)| t)
}

/// The one sweep (11.3): his circle moved by (mx, mz) from his centre against the walls at `feet` and the bounds'
/// sides, stopped at the first contact with no skin, a face contact put exactly on the grown face, then one slide of
/// what is left along it. The slide's pass passes over the shape it slides along (`SlidOn`: the corner stall), for
/// every caller alike (the walk's sweep, the push's and the pull's). With
/// `slide_speed`, the part of his speed (vx, vz) into each contact is removed. Returns the new centre.
pub fn sweep_circle(
    near: &Near,
    rules: &Rules,
    counts: &mut QueryCounts,
    centre: (f32, f32),
    move_by: (f32, f32),
    feet: f32,
    speed: Option<&mut (f32, f32)>,
) -> (f32, f32) {
    let (mut x, mut z) = centre;
    let (mut mx, mut mz) = move_by;
    let mut speed = speed;
    let mut slid_on: SlidOn = None;
    for _ in 0..2 {
        if mx == 0.0 && mz == 0.0 {
            break;
        }
        QueryCounts::add(&mut counts.sweeps, 1);
        match first_contact(near, rules, (x, z), (mx, mz), feet, slid_on) {
            None => {
                x += mx;
                z += mz;
                break;
            }
            Some((t, nx, nz, against)) => {
                let face = |solid: Option<&Solid>| {
                    // On a face of a shape (an axis-aligned normal), the contact axis sits exactly on its grown face.
                    solid.map(|solid| {
                        if nz == 0.0 && (nx == 1.0 || nx == -1.0) {
                            (
                                Some(if nx > 0.0 {
                                    solid.max[0] + rules.radius
                                } else {
                                    solid.min[0] - rules.radius
                                }),
                                None,
                            )
                        } else if nx == 0.0 && (nz == 1.0 || nz == -1.0) {
                            (
                                None,
                                Some(if nz > 0.0 {
                                    solid.max[2] + rules.radius
                                } else {
                                    solid.min[2] - rules.radius
                                }),
                            )
                        } else {
                            (None, None)
                        }
                    })
                };
                let solid = match against {
                    Against::Shape(at) => near.solids.get(at as usize),
                    Against::Side => None,
                };
                let (on_x, on_z) = face(solid).unwrap_or((None, None));
                x = on_x.unwrap_or(x + mx * t);
                z = on_z.unwrap_or(z + mz * t);
                if against == Against::Side {
                    // A side holds his centre exactly at its limit.
                    let [low, high] = near.bounds;
                    if nx > 0.0 {
                        x = low[0] + rules.radius;
                    } else if nx < 0.0 {
                        x = high[0] - rules.radius;
                    } else if nz > 0.0 {
                        z = low[2] + rules.radius;
                    } else if nz < 0.0 {
                        z = high[2] - rules.radius;
                    }
                }
                let (rx, rz) = (mx * (1.0 - t), mz * (1.0 - t));
                let into = rx * nx + rz * nz;
                (mx, mz) = (rx - into * nx, rz - into * nz);
                if let Some(speed) = speed.as_deref_mut() {
                    let into = speed.0 * nx + speed.1 * nz;
                    if into < 0.0 {
                        *speed = (speed.0 - into * nx, speed.1 - into * nz);
                    }
                }
                slid_on = match against {
                    Against::Shape(at) => Some(at),
                    Against::Side => None,
                };
            }
        }
    }
    (x, z)
}

/// The set-back (game-designer's N20 and G6, the sandbox's movement.ts:147-157 and yard.ts:325-332) on one ramp that
/// is a wall for him at `feet`: with his centre within its width, he is set back along the slope to where its height
/// is `feet` plus the step-up (from its own low height; no allowance), only if he is further up, and his speed up the
/// slope is removed; otherwise he is left where he is. A too-steep ramp sets him back along the line it holds him to
/// ([`held_line`]), to where that is at `feet` itself: so he slides down it as he falls. A ramp is never pushed out of
/// from its slope: that is the form the prototype's blocks 10, 12, 13 and 19 measured (its set-back guard off;
/// rust-reviewer's block 20, B20-2b: with a push-out off the low end's face, a running jump never gains a roof or a
/// raised ramp). Behind its high end he is never set back onto it: an open end is a wall like any other, and one that
/// goes on in another shape is none, so over a roof's ridge the far slope does not hold him. `from` is where his centre
/// was before this move: one that came up over the slope and past its end in one tick was not behind it, and is set
/// back as from the slope. `None` where the ramp is to be pushed out of: beside it, and behind an open end; else his
/// centre, moved or not.
fn set_back_on(
    solid: &Solid,
    (axis, up): (usize, bool),
    rules: &Rules,
    [from, (x, z)]: [(f32, f32); 2],
    feet: f32,
    speed: &mut (f32, f32),
) -> Option<(f32, f32)> {
    if !within_width(solid, rules, axis, [from, (x, z)]) {
        return None;
    }
    let over_slope = within_width(solid, rules, axis, [from; 2])
        && !beyond_high(solid, (axis, up), from.0, from.1);
    if beyond_high(solid, (axis, up), x, z) && !over_slope {
        return (!solid.open_end).then_some((x, z));
    }
    let along = if axis == 0 { x } else { z };
    let lift = if too_steep(solid, rules) {
        0.0
    } else {
        rules.step_up
    };
    let share = clamp_f32(
        (feet + lift - solid.min[1]) / (solid.max[1] - solid.min[1]),
        0.0,
        1.0,
    );
    let (start, length) = held_line(solid, (axis, up), rules);
    let to = if up {
        start + share * length
    } else {
        start - share * length
    };
    let further = if up { along > to } else { along < to };
    if !further {
        return Some((x, z));
    }
    // A low one he can reach over takes none of his speed: with it he climbs what goes on behind it.
    let low = length <= solid.max[axis] - solid.min[axis];
    if too_steep(solid, rules) && low && length < rules.radius && !solid.open_end {
        return Some(if axis == 0 { (to, z) } else { (x, to) });
    }
    let up_slope = if axis == 0 {
        &mut speed.0
    } else {
        &mut speed.1
    };
    if (up && *up_slope > 0.0) || (!up && *up_slope < 0.0) {
        *up_slope = 0.0;
    }
    Some(if axis == 0 { (to, z) } else { (x, to) })
}

/// Out of one wall his circle overlaps: to its footprint's nearest point plus his radius; with his centre inside the
/// footprint, through its nearest face, the four distances to the faces compared as they are (the first least wins,
/// in the order -x, +x, -z, +z), exactly onto that grown face, as the sweep's face contact puts him (his sandbox's
/// form, be608cad's yard.ts:342-350; the advisor agent's ruling 2). His speed into the wall is removed. Returns his
/// centre.
fn push_out_of(
    solid: &Solid,
    rules: &Rules,
    (x, z): (f32, f32),
    speed: &mut (f32, f32),
) -> (f32, f32) {
    let r = rules.radius;
    let (nx, nz) = nearest(solid, x, z);
    let (dx, dz) = (x - nx, z - nz);
    let distance = (dx * dx + dz * dz).sqrt();
    let (centre, (ox, oz)) = if distance > 0.0 {
        let (ox, oz) = (dx / distance, dz / distance);
        ((nx + dx / distance * r, nz + dz / distance * r), (ox, oz))
    } else {
        let faces = [
            (x - solid.min[0], (solid.min[0] - r, z), (-1.0, 0.0)),
            (solid.max[0] - x, (solid.max[0] + r, z), (1.0, 0.0)),
            (z - solid.min[2], (x, solid.min[2] - r), (0.0, -1.0)),
            (solid.max[2] - z, (x, solid.max[2] + r), (0.0, 1.0)),
        ];
        let mut nearest_face = faces[0];
        for face in faces {
            if face.0 < nearest_face.0 {
                nearest_face = face;
            }
        }
        (nearest_face.1, nearest_face.2)
    };
    let into = speed.0 * ox + speed.1 * oz;
    if into < 0.0 {
        *speed = (speed.0 - into * ox, speed.1 - into * oz);
    }
    centre
}

/// Whether two centres differ in any bit.
fn moved((x0, z0): (f32, f32), (x1, z1): (f32, f32)) -> bool {
    x0.to_bits() != x1.to_bits() || z0.to_bits() != z1.to_bits()
}

/// Whether a too-steep ramp near him, met with his feet fallen to `feet`, would put him back to where the `top` he is
/// about to leave is under his foot again: then there is no room for him to come down, and he stays on it. The axis
/// the ramp holds him along.
pub fn held_at_edge(
    near: &mut Near,
    rules: &Rules,
    counts: &mut QueryCounts,
    [from, (x, z)]: [(f32, f32); 2],
    [feet, top]: [f32; 2],
) -> Option<usize> {
    let mut next = 0;
    while let Some(&at) = near.indices().get(next) {
        next += 1;
        let Some(solid) = near.solid(at).filter(|solid| too_steep(solid, rules)) else {
            continue;
        };
        let Some(rise) = ramp_of(solid) else {
            continue;
        };
        if !overlaps(solid, x, z, rules.radius) || !is_wall(near, rules, solid, x, z, feet) {
            continue;
        }
        let mut speed = (0.0, 0.0);
        let back = set_back_on(solid, rise, rules, [from, (x, z)], feet, &mut speed)
            .unwrap_or_else(|| push_out_of(solid, rules, (x, z), &mut speed));
        let far = (back.0 - x).abs() + (back.1 - z).abs() + rules.radius;
        near.cover((x, z), far, counts);
        next = near.indices().partition_point(|&index| index <= at);
        if standing_height(near, rules, back, rules.foot_radius, top) == top {
            return Some(rise.0);
        }
    }
    None
}

/// The most passes over the shapes the wall pass makes: his sandbox's three (be608cad's yard.ts:301, :353; the advisor
/// agent's second ruling, 4).
pub const WALL_PASSES: usize = 3;

/// The wall pass after the sweep (11.1 2e as rust-reviewer's block 19 corrects it; the prototype's `walls()`, the form
/// blocks 10, 12, 13 and 19 measured): passes over the shapes in rising index order, each shape judged where he stands
/// at that moment with his feet at `feet`, his centre moved from the first of `centres` (before the sweep) to the
/// second. A ramp that is a wall for him, with his centre within its width, sets him back or leaves him, but for an
/// open high end behind him; any other wall his circle overlaps pushes him out, his speed into it removed. A further pass
/// runs only when the one before changed his centre, at most `WALL_PASSES` in all, as his sandbox's does. Then the
/// bounds: a centre past a side's limit is put on it, the speed into that side removed. Whenever his centre changes,
/// the tree is asked again within `reach` of the new centre and the pass goes on at the next higher index, so it meets
/// what a pass over every shape meets. Returns the new centre.
pub fn wall_pass(
    near: &mut Near,
    rules: &Rules,
    counts: &mut QueryCounts,
    [from, centre]: [(f32, f32); 2],
    feet: f32,
    speed: &mut (f32, f32),
    reach: f32,
) -> (f32, f32) {
    let mut at_now = centre;
    for _ in 0..WALL_PASSES {
        let pass_start = at_now;
        let mut next = 0;
        while let Some(&at) = near.indices().get(next) {
            next += 1;
            let Some(solid) = near.solid(at) else {
                continue;
            };
            let (x, z) = at_now;
            if !overlaps(solid, x, z, rules.radius) || !is_wall(near, rules, solid, x, z, feet) {
                continue;
            }
            let mut set_back = match ramp_of(solid) {
                Some(rise) => set_back_on(solid, rise, rules, [from, at_now], feet, speed),
                None => None,
            };
            // A too-steep ramp's line begins a radius before its foot: what stands there stops him first.
            if let (true, Some(to)) = (too_steep(solid, rules), set_back) {
                let by = (to.0 - x, to.1 - z);
                let far = by.0.abs() + by.1.abs() + rules.radius + TOUCH;
                near.cover(at_now, far, counts);
                next = near.indices().partition_point(|&index| index <= at);
                if let Some((t, ..)) = first_contact(near, rules, at_now, by, feet, Some(at)) {
                    set_back = Some((x + by.0 * t, z + by.1 * t));
                }
            }
            let after = set_back.unwrap_or_else(|| push_out_of(solid, rules, at_now, speed));
            if moved(at_now, after) {
                at_now = after;
                near.cover(at_now, reach, counts);
                next = near.indices().partition_point(|&index| index <= at);
            }
        }
        if !moved(pass_start, at_now) {
            break;
        }
    }
    let [low, high] = near.bounds;
    let (mut x, mut z) = at_now;
    let (x_low, x_high) = (low[0] + rules.radius, high[0] - rules.radius);
    let (z_low, z_high) = (low[2] + rules.radius, high[2] - rules.radius);
    if x < x_low {
        x = x_low;
        if speed.0 < 0.0 {
            speed.0 = 0.0;
        }
    } else if x > x_high {
        x = x_high;
        if speed.0 > 0.0 {
            speed.0 = 0.0;
        }
    }
    if z < z_low {
        z = z_low;
        if speed.1 < 0.0 {
            speed.1 = 0.0;
        }
    } else if z > z_high {
        z = z_high;
        if speed.1 > 0.0 {
            speed.1 = 0.0;
        }
    }
    if moved(at_now, (x, z)) {
        near.cover((x, z), reach, counts);
    }
    (x, z)
}

/// The step-up target (game-designer's N17 and G2, the sandbox's yard.ts:230-256): of the shapes his body circle
/// overlaps whose top near him is above his feet (`feet` after the arc), within the step from the test feet, with
/// headroom over it, its bottom at his feet or lower, not at a slope's head, and toward which he moves (or over whose
/// footprint his centre already is), the highest: its index and its top. Never a too-steep ramp's.
#[must_use]
pub fn step_up_target(
    near: &Near,
    rules: &Rules,
    (x, z): (f32, f32),
    (vx, vz): (f32, f32),
    feet: f32,
    test_feet: f32,
) -> Option<(u32, f32)> {
    let mut best: Option<(u32, f32)> = None;
    for (at, solid) in near.shapes() {
        if too_steep(solid, rules) || !overlaps(solid, x, z, rules.radius) {
            continue;
        }
        let top = height_near(solid, x, z);
        let (nx, nz) = nearest(solid, x, z);
        let over = x >= solid.min[0] && x <= solid.max[0] && z >= solid.min[2] && z <= solid.max[2];
        let toward = (nx - x) * vx + (nz - z) * vz > 0.0 || over;
        let target = top > feet + TINY
            && top <= test_feet + rules.step_up + rules.step_allowance
            && headroom(near, rules, top, x, z)
            && solid.min[1] <= feet + TINY
            && !at_slope_head(near, rules, solid, x, z, test_feet)
            && toward;
        if target && best.is_none_or(|(_, best_top)| top > best_top) {
            best = Some((at, top));
        }
    }
    best
}

/// The pull a step-up fixes (G1): from his centre toward the stepped shape's nearest point, of length the distance
/// less `pull_to_foot` times his foot's radius; none when that is not positive (his sandbox's `need > 0`,
/// be608cad's movement.ts:172-176), and then a pull already running is left as it is (PULL-KEEP, the advisor agent's
/// third ruling, 2).
#[must_use]
pub fn pull_toward(near: &Near, rules: &Rules, shape: u32, (x, z): (f32, f32)) -> Option<[f32; 2]> {
    let solid = near.solids.get(shape as usize)?;
    let (nx, nz) = nearest(solid, x, z);
    let (dx, dz) = (nx - x, nz - z);
    let distance = (dx * dx + dz * dz).sqrt();
    let need = distance - rules.pull_to_foot * rules.foot_radius;
    (need > 0.0 && distance > 0.0).then(|| [dx / distance * need, dz / distance * need])
}

/// The highest top he can stand on (the sandbox's movement.ts:194-209): over the circle of radius `r` at (x, z), the
/// highest top within `limit`, the ground included and a too-steep ramp's never.
#[must_use]
pub fn standing_height(near: &Near, rules: &Rules, (x, z): (f32, f32), r: f32, limit: f32) -> f32 {
    let mut surface = near.floor;
    for (_, solid) in near.shapes() {
        if too_steep(solid, rules) || !overlaps(solid, x, z, r) {
            continue;
        }
        let top = height_near(solid, x, z);
        if top <= limit && top > surface {
            surface = top;
        }
    }
    surface
}

/// The steepest walkable ramp under his foot circle at any height (G8, the sandbox's yard.ts:286-294): its grade, 0
/// for none.
#[must_use]
pub fn steepest_under_foot(near: &Near, rules: &Rules, (x, z): (f32, f32)) -> f32 {
    let mut steepest = 0.0_f32;
    for (_, solid) in near.shapes() {
        if ramp_of(solid).is_some()
            && !too_steep(solid, rules)
            && overlaps(solid, x, z, rules.foot_radius)
        {
            steepest = max_f32(steepest, grade(solid));
        }
    }
    steepest
}

/// The head bump (game-designer's N18, the sandbox's movement.ts:132-138): at the tick's start position, the lowest
/// underside over his body circle (its radius less a micrometre) that is no lower than his head at the tick's start
/// less 1 mm: a floating shape's bottom, or the bounds' top. The height his feet may reach: that underside less his
/// height; none when there is no such underside.
#[must_use]
pub fn ceiling_for_feet(
    near: &Near,
    rules: &Rules,
    (x, z): (f32, f32),
    feet_at_start: f32,
) -> Option<f32> {
    let head = feet_at_start + rules.height - 0.001;
    let mut lowest: Option<f32> = None;
    for (_, solid) in near.shapes() {
        let underside = solid.min[1];
        if near.floats(solid)
            && underside >= head
            && overlaps(solid, x, z, rules.radius - TINY)
            && lowest.is_none_or(|low| underside < low)
        {
            lowest = Some(underside);
        }
    }
    let top = near.bounds[1][1];
    if top >= head {
        lowest = Some(lowest.map_or(top, |low| min_f32(low, top)));
    }
    lowest.map(|underside| underside - rules.height)
}

/// The landing crossing (G9, in the vertical phase, before the walls): of the tops under his foot circle that his
/// feet crossed falling inside this tick (at or below where they were, `from` plus 0.1 mm, and above where they are,
/// `to`), the highest. None when he crossed none. The ground counts as such a top (his answer FLOOR-CYCLE (b) of
/// 2026-11-29: a fall ends on it as on any top, so the landing tick's walls and step-up are judged from feet on the
/// ground, and a walk into a low ledge before a wall steps on once and then stands at its foot; his sandbox, which
/// has no crossing, judges that tick from feet below the ground).
#[must_use]
pub fn landing_crossed(
    near: &Near,
    rules: &Rules,
    (x, z): (f32, f32),
    from: f32,
    to: f32,
) -> Option<f32> {
    let floor = near.floor;
    let mut hit = (floor <= from + CROSSING && floor > to).then_some(floor);
    for (_, solid) in near.shapes() {
        let top = height_near(solid, x, z);
        if !too_steep(solid, rules)
            && overlaps(solid, x, z, rules.foot_radius)
            && top <= from + CROSSING
            && top > to
            && hit.is_none_or(|best| top > best)
        {
            hit = Some(top);
        }
    }
    hit
}

#[cfg(test)]
mod tests {
    use super::{
        Near, QueryCounts, at_slope_head, landing_crossed, standing_height, steepest_under_foot,
        step_up_target,
    };
    use crate::collision::MAX_SHAPES;
    use crate::movement_yard::{block, his, ramp, world_of};

    /// Each place that would take a ramp's top refuses a too-steep one, asked by itself with his centre over its
    /// slope and a box as high as its head behind it; the same ramp at exactly the limit is taken at every one.
    #[test]
    fn each_place_that_takes_a_top_refuses_a_too_steep_one() {
        let rules = his();
        for (length, taken) in [(1.0_f32, true), (0.99, false)] {
            let head = 10.0 + length;
            let statics = world_of(&[
                ramp([10.0, 0.0, 8.0], [head, 1.0, 12.0], 0, true),
                block([head, 0.0, 8.0], [14.0, 1.0, 12.0]),
            ]);
            let mut found = [0; MAX_SHAPES];
            let near = Near::every(&statics, &mut found);
            let slope = |solid: &&crate::collision::Solid| super::ramp_of(solid).is_some();
            let index = near.solids.iter().position(|solid| slope(&solid)).unwrap();
            let behind = near.solids.iter().find(|solid| !slope(solid)).unwrap();
            let (at, half) = (
                (10.5, 10.0),
                super::height_near(&near.solids[index], 10.5, 10.0),
            );
            let top = taken.then_some(half);
            let stepped = step_up_target(&near, &rules, at, (1.0, 0.0), half - 0.3, half - 0.3);
            assert_eq!(
                stepped,
                top.map(|top| (index as u32, top)),
                "{length}: a step"
            );
            let stood = standing_height(&near, &rules, at, 0.05, half + 0.1);
            assert_eq!(stood, top.unwrap_or(0.0), "{length}: stood on");
            let landed = landing_crossed(&near, &rules, at, half + 0.1, half - 0.1);
            assert_eq!(landed, top, "{length}: landed on");
            assert_eq!(
                steepest_under_foot(&near, &rules, at) > 0.0,
                taken,
                "{length}: kept to"
            );
            let led = at_slope_head(&near, &rules, behind, head - 0.3, 10.0, 0.3);
            assert_eq!(led, taken, "{length}: led onto a box");
        }
    }

    /// The counter counts: a query that finds three shapes of which the step knows only one leaves two unhandled.
    #[test]
    fn a_found_shape_the_step_does_not_know_is_counted() {
        let at = |x: f32| block([x, 0.0, 0.0], [x + 1.0, 1.0, 1.0]);
        let statics = world_of(&[at(0.0), at(1.0), at(2.0)]);
        let (mut found, mut counts) = ([0; MAX_SHAPES], QueryCounts::default());
        let mut near = Near::around(&statics, &mut found, (1.5, 0.5), 1.0, &mut counts);
        assert_eq!((counts.candidates, counts.unhandled), (3, 0));
        near.solids = &statics.solids()[..1];
        near.ask((1.5, 0.5), 1.0, &mut counts);
        assert_eq!((counts.candidates, counts.unhandled), (6, 2));
    }
}
