//! A shot's path through the static world: where it starts, which way it leaves and where it stops. The page draws
//! the aim line from it and Shoot's hitscan will fire along it, so the line agrees with the shot (Mustafa's
//! AIM-THROUGH (a): level toward a spot on the floor, to the very point on a shape). It reads the static world and
//! changes nothing: no state, no hash. Its arithmetic is `f32` in a fixed order (ADR 0004 part 7), because the page
//! repeats it bit for bit and a committed vector holds the two equal.
//!
//! A shot's direction is not made a unit vector. With an aim it is the way from the start to the aimed point, so the
//! shot is at that point exactly at `t = 1.0`, and "it stopped before the point" is the plain comparison `t < 1.0`
//! with no division's rounding in between. A reach is in metres whatever the direction's length.

use content::map::{Form, Toward};

use crate::aim::{self, AimCm};
use crate::collision::{RAY_REACH, Solid, StaticWorld};
use crate::health::hundredths;
use crate::ids::SoldierId;
use crate::rng::signed_unit;
use crate::rules::Rules;
use crate::soldiers::{ALIVE, MAX_SOLDIERS, OCCUPIED, Soldier};
use crate::vec::V3;
use crate::weapon::Gun;

/// How far from a face an aimed point may lie and still be on it, in metres. An aim is a whole centimetre, so the
/// point it names lies up to half a centimetre off the face the cursor met: 5.5 mm holds every such point, and a
/// lip of 6 mm in front of it still reads as in the way (rust-reviewer's measure of 2026-12-05 over a millimetre
/// grid: the farthest point to hold 5.005 mm off, the nearest real lip 5.981 mm). Its bits are 0x3bb43958.
pub const HOLD: f32 = 0.0055;

/// What stops a shot.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ShotStop {
    /// A shape of the static world, by its index (its rank by id).
    Shape(u32),
    /// A soldier's body, by his slot (`Bodies`).
    Soldier(u16),
    /// The map's floor.
    Floor,
    /// Nothing within the reach: the shot ends at the reach's end.
    Reach,
}

/// Whether the soldier in `slot` is a body a shot of `shooter`'s can meet: the one rule for which cylinders count (the
/// advisor agent's condition 14), for the shot, the aim and the room's check alike. Not the shooter's own, a soldier
/// there, and alive: a felled soldier has no cylinder.
#[must_use]
pub const fn counts(row: &Soldier, slot: u16, shooter: u16) -> bool {
    slot != shooter && row.flags & (OCCUPIED | ALIVE) == (OCCUPIED | ALIVE)
}

/// The bodies a shot of `shooter`'s can meet (`counts`): each an upright cylinder from his feet, the rules' hit radius
/// wide and hit height tall, met in slot order. The rows are read where they lie: nothing is listed.
#[derive(Debug, Clone, Copy)]
pub struct Bodies<'a> {
    rows: &'a [Soldier],
    shooter: u16,
    radius: f32,
    height: f32,
    grace: f32,
}

impl<'a> Bodies<'a> {
    /// No body: a cast of the static world alone.
    pub const NONE: Bodies<'static> = Bodies {
        rows: &[],
        shooter: 0,
        radius: 0.0,
        height: 0.0,
        grace: 0.0,
    };

    /// The bodies among `rows` (the soldier table's, the row at index `i` being slot `i`) for a shot of `shooter`'s,
    /// with the rules' cylinder and level shot's grace.
    #[must_use]
    pub const fn of(rows: &'a [Soldier], shooter: u16, rules: &Rules) -> Self {
        Self {
            rows,
            shooter,
            radius: rules.hit_radius,
            height: rules.hit_height,
            grace: rules.level_grace,
        }
    }

    /// The same bodies for a cursor's aim by `aimer`: as they stand, with no grace, which is a level shot's alone.
    #[must_use]
    pub const fn aimed_at(rows: &'a [Soldier], aimer: u16, rules: &Rules) -> Self {
        Self::standing(rows, aimer, [rules.hit_radius, rules.hit_height])
    }

    /// The bodies among `rows` for a cursor's aim by `aimer`, of the cylinder `[radius, height]` (the rules' hit
    /// radius and height), as they stand: `aimed_at` for a caller that holds the cylinder and not the rules, as a
    /// client's endpoint does.
    #[must_use]
    pub const fn standing(rows: &'a [Soldier], aimer: u16, [radius, height]: [f32; 2]) -> Self {
        Self {
            rows,
            shooter: aimer,
            radius,
            height,
            grace: 0.0,
        }
    }

    /// Whether `point` lies on the body in `slot`, one that counts (`on_cylinder`).
    #[must_use]
    pub fn holds(&self, slot: u16, point: V3) -> bool {
        self.rows.get(usize::from(slot)).is_some_and(|row| {
            counts(row, slot, self.shooter)
                && on_cylinder(row.position, [self.radius, self.height], point)
        })
    }

    /// Whether `point` lies on any body that counts.
    #[must_use]
    pub fn any_holds(&self, point: V3) -> bool {
        (0..=u16::MAX).zip(self.rows).any(|(slot, row)| {
            counts(row, slot, self.shooter)
                && on_cylinder(row.position, [self.radius, self.height], point)
        })
    }

    /// The first body a ray meets within `limit`, as `t` and its slot: the least `t`, and at one `t` the lower slot.
    pub(crate) fn first(&self, start: V3, direction: V3, limit: f32) -> Option<(f32, u16)> {
        let mut first: Option<(f32, u16)> = None;
        for (slot, row) in (0..=u16::MAX).zip(self.rows) {
            if !counts(row, slot, self.shooter) {
                continue;
            }
            let met = cylinder_t(
                start,
                direction,
                row.position,
                [self.radius, self.height, self.grace],
                limit,
            );
            if let Some(t) = met
                && first.is_none_or(|(best, _)| t < best)
            {
                first = Some((t, slot));
            }
        }
        first
    }

    /// The way the tick took the body that held `point` as it began, the lowest slot's where two did: from its feet
    /// then (`began`) to its feet now. Only a body that counts now and is the same soldier is asked; none where no
    /// such body held it.
    pub(crate) fn taken(&self, began: &Stood, point: V3) -> Option<V3> {
        let cylinder = [self.radius, self.height];
        let mut rows = (0..=u16::MAX).zip(began.iter().zip(self.rows));
        rows.find_map(|(slot, (stood, row))| {
            let (feet, generation) = (*stood)?;
            let same = generation == row.generation && counts(row, slot, self.shooter);
            (same && on_cylinder(feet, cylinder, point)).then(|| row.position - feet)
        })
    }

    /// How high above his feet `point` lay on the soldier in `slot`, where he stood as the tick began (`began`); nothing
    /// where it lay on none of him, or another stands there now. Asked of the one a shot met, before the point is taken
    /// along with him (`aim::carried`), so that no rounding on the way can turn a head into a body.
    pub(crate) fn aimed_up(&self, began: &Stood, slot: u16, point: V3) -> Option<f32> {
        let at = usize::from(slot);
        let (feet, generation) = (*began.get(at)?)?;
        let same = self.rows.get(at)?.generation == generation;
        (same && on_cylinder(feet, [self.radius, self.height], point)).then_some(point.y - feet.y)
    }

    /// The way from the body in `slot` as it is here to its place among `now`: none at all where `now` has no such row.
    pub(crate) fn way_to(&self, now: &[Soldier], slot: u16) -> V3 {
        let place = |rows: &[Soldier]| rows.get(usize::from(slot)).map(|row| row.position);
        match (place(self.rows), place(now)) {
            (Some(here), Some(there)) => there - here,
            _ => V3::new(0.0, 0.0, 0.0),
        }
    }
}

/// Where each living soldier stood at one moment, by slot, with his generation.
pub type Stood = [Option<(V3, u16)>; MAX_SOLDIERS];

/// The living soldiers' places among `rows`.
#[must_use]
pub fn stood(rows: &[Soldier; MAX_SOLDIERS]) -> Stood {
    rows.each_ref().map(|row| {
        let living = row.flags & (OCCUPIED | ALIVE) == (OCCUPIED | ALIVE);
        living.then_some((row.position, row.generation))
    })
}

/// The soldiers of `now` where a frame drew them that lies `share` (0 to 1) of the way from the moment `was` to the
/// moment `is`: the page's own blend of two blocks (`blendRow`, packages/client/src/soldier/rows.ts), for a cast among
/// the bodies a player saw. Each stands between his two places, and at the newer one where `was` had no such soldier
/// in his slot: nobody slides from another's place. One who was not on his feet at `is` is no body in what comes back.
#[must_use]
pub fn drawn_between(
    now: &[Soldier; MAX_SOLDIERS],
    was: &Stood,
    is: &Stood,
    share: f32,
) -> [Soldier; MAX_SOLDIERS] {
    let mut rows = *now;
    for (row, (was, is)) in rows.iter_mut().zip(was.iter().zip(is)) {
        let his = |place: &Option<(V3, u16)>| {
            place.and_then(|(feet, generation)| (generation == row.generation).then_some(feet))
        };
        match (his(was), his(is)) {
            (Some(from), Some(to)) => row.position = to + (from - to).scale(1.0 - share),
            (None, Some(to)) => row.position = to,
            (_, None) => row.flags = 0,
        }
    }
    rows
}

/// Where a ray from `start` along `direction` first meets an upright cylinder standing on `feet`, of `[radius, height,
/// grace]`, as `t` in multiples of `direction` from 0 to `limit`; none where it does not. A level ray (its y exactly 0:
/// a shot aimed at the floor or along his facing, which the spread keeps level) meets it `grace` higher above its top
/// and lower below its feet too; a slanted one meets it as it stands, a shot's also where it passes the round by no
/// more than `GRAZE`, at its nearest. A start inside it meets it at once, at 0. The round is met where the ray enters it
/// (a ray that grazes it meets it at the graze), the top from above and the bottom from below. Its arithmetic is `f32`, one operation at a time in this order, as the page repeats it.
#[must_use]
pub fn cylinder_t(
    start: V3,
    direction: V3,
    feet: V3,
    [radius, height, grace]: [f32; 3],
    limit: f32,
) -> Option<f32> {
    let level = direction.y == 0.0;
    let (low, high) = if level {
        (feet.y - grace, feet.y + height + grace)
    } else {
        (feet.y, feet.y + height)
    };
    let ox = start.x - feet.x;
    let oz = start.z - feet.z;
    let r2 = radius * radius;
    let off = ox * ox + oz * oz;
    let in_round = off <= r2;
    if in_round && start.y >= low && start.y <= high {
        return Some(0.0);
    }
    let mut met: Option<f32> = None;
    // The round: where the ray enters it, heading toward its axis from outside.
    let a = direction.x * direction.x + direction.z * direction.z;
    let b = ox * direction.x + oz * direction.z;
    if !in_round && a > 0.0 && b < 0.0 {
        // The root term as `a r² - cross²`, which is `b² - a (off - r²)` (Lagrange's identity) without its
        // cancellation for a far start (the review's RR-3); the entry held at the start, which this form can put an
        // ulp behind a start just outside the round.
        let cross = ox * direction.z - oz * direction.x;
        let rest = a * r2 - cross * cross;
        let near = radius + if grace > 0.0 && !level { GRAZE } else { 0.0 };
        if cross * cross <= a * (near * near) {
            let root = if rest > 0.0 { rest.sqrt() } else { 0.0 };
            let entry = (-b - root) / a;
            let t = if entry > 0.0 { entry } else { 0.0 };
            let y = start.y + direction.y * t;
            if t <= limit && y >= low && y <= high {
                met = Some(t);
            }
        }
    }
    // The top from above or the bottom from below, by a slanted ray only.
    if !level {
        let (plane, beyond) = if direction.y < 0.0 {
            (high, start.y > high)
        } else {
            (low, start.y < low)
        };
        if beyond {
            let t = (plane - start.y) / direction.y;
            let px = ox + direction.x * t;
            let pz = oz + direction.z * t;
            if t <= limit && px * px + pz * pz <= r2 && met.is_none_or(|side| t < side) {
                met = Some(t);
            }
        }
    }
    met
}

/// What a shot aims at.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AimCase {
    /// No point: he keeps his facing (no aim yet, or an aim too near to turn him) and the shot leaves along it, level.
    Keep,
    /// A spot on the floor: the shot leaves level, toward the point over the spot at the start's height.
    Floor,
    /// A point on a shape, or on a body: the shot leaves toward the point itself.
    Shape,
}

/// A shot's path: it stops at `start + direction * t`.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct ShotPath {
    pub start: V3,
    /// What the shot aims at: `direction`, `aim_m` and `short` follow from it.
    pub aim_case: AimCase,
    /// No unit vector (the module's first words).
    pub direction: V3,
    /// How far the shot goes, in multiples of `direction`.
    pub t: f32,
    pub stop: ShotStop,
    /// The point the shot aims at: the level point at the start's height over a spot on the floor, or the point on a
    /// shape. Where he keeps his facing there is none, and this is `stop_m`.
    pub aim_m: V3,
    /// Where the shot stops.
    pub stop_m: V3,
    /// Whether the shot stops short of the point it aims at ([`stops_short`]).
    pub short: bool,
}

/// Where a shot starts: on his body's axis, at the gun's height above his feet.
#[must_use]
pub fn shot_start(rules: &Rules, feet: V3) -> V3 {
    V3::new(feet.x, feet.y + rules.gun_height, feet.z)
}

/// The point a shot from `start` aims at, and whether it is a spot on the floor; nothing where he keeps his facing
/// (`aim::turn`: no aim yet, or an aim too near to turn him). A spot on the floor is aimed at level: the point over
/// it at the start's own height. A point on a shape is aimed at itself.
fn aimed(world: &StaticWorld, rules: &Rules, start: V3, aim: AimCm) -> Option<(V3, bool)> {
    aim::turn(rules, [start.x, start.z], aim)?;
    let (x, z) = (f32::from(aim.x) / 100.0, f32::from(aim.z) / 100.0);
    let floor = aim::on_floor(world, aim);
    let y = if floor {
        start.y
    } else {
        f32::from(aim.y) / 100.0
    };
    Some((V3::new(x, y, z), floor))
}

/// The way a shot leaves: toward the aimed point (from the start to it, so no unit vector), or along his facing,
/// level, where he keeps it.
fn toward(start: V3, facing: [f32; 2], aimed: Option<(V3, bool)>) -> V3 {
    aimed.map_or(V3::new(facing[0], 0.0, facing[1]), |(point, _)| {
        point - start
    })
}

/// Which way a shot leaves `start` with this facing and this aim held (`toward`). Shoot turns it by its spread.
#[must_use]
pub fn shot_direction(
    world: &StaticWorld,
    rules: &Rules,
    start: V3,
    facing: [f32; 2],
    aim: AimCm,
) -> V3 {
    toward(start, facing, aimed(world, rules, start, aim))
}

/// Where a shot stops, as `t` in multiples of `direction`, and on what: the first of a shape of the static world
/// ([`StaticWorld::cast_ray`]: ties to the lower index), a soldier's body among `bodies` ([`cylinder_t`]: ties to the
/// lower slot), the map's floor where the shot comes down through it, and the end of its reach, `reach_m` metres along
/// it. At one `t` a shape comes before a body, a body before the floor, and the floor before the reach (the advisor
/// agent's condition 14). A reach that is not above 0, or is no number, is 0; a reach longer than the cast looks
/// ([`RAY_REACH`] in `t`, an endless one included) ends where the cast stops looking. The map's sides stop nothing,
/// and the shot runs on past the point it aims at.
///
/// Nothing comes back for a ray the cast would not look along (a number of the start or the direction beyond
/// [`RAY_REACH`], or none at all: no shape would be found on it) or for a direction whose length, as it is computed
/// here, is 0 (the reach is divided by it). After these a cast that finds nothing means no shape within the limit.
#[must_use]
pub fn shot_stop(
    world: &StaticWorld,
    bodies: &Bodies<'_>,
    start: V3,
    direction: V3,
    reach_m: f32,
) -> Option<(f32, ShotStop)> {
    // Written out, so that a NaN fails it as well.
    let within = |part: &f32| -RAY_REACH <= *part && *part <= RAY_REACH;
    let length = direction.length_sq().sqrt();
    let cast = start
        .to_array()
        .iter()
        .chain(&direction.to_array())
        .all(within)
        && length > 0.0;
    if !cast {
        return None;
    }
    let reach = if reach_m > 0.0 { reach_m } else { 0.0 };
    let asked = reach / length;
    let limit = if asked <= RAY_REACH { asked } else { RAY_REACH };
    let mut stop = (limit, ShotStop::Reach);
    let floor = world.floor_y();
    // The floor's crossing, as the aim's own (`aim::aim_point`).
    if direction.y < 0.0 && start.y > floor {
        let crossing = (floor - start.y) / direction.y;
        if crossing <= stop.0 {
            stop = (crossing, ShotStop::Floor);
        }
    }
    if let Some((t, slot)) = bodies.first(start, direction, limit)
        && t <= stop.0
    {
        stop = (t, ShotStop::Soldier(slot));
    }
    if let Some(hit) = world.cast_ray(start, direction, limit)
        && hit.t <= stop.0
    {
        stop = (hit.t, ShotStop::Shape(hit.shape));
    }
    Some(stop)
}

/// The axis a ramp rises along (0 for x, 2 for z), and whether it rises toward that axis's high side.
const fn rise(toward: Toward) -> (usize, bool) {
    match toward {
        Toward::PlusX => (0, true),
        Toward::MinusX => (0, false),
        Toward::PlusZ => (2, true),
        Toward::MinusZ => (2, false),
    }
}

/// How far a point is above a ramp's slope, by the cast's own expression (`collision.rs`, `enter_ramp`: positive
/// above the slope, zero on it; a height times the ramp's length), and the ramp's length plus its height, which
/// turns [`HOLD`] into that measure.
fn above(ramp: &Solid, toward: Toward, point: [f32; 3]) -> (f32, f32) {
    let (axis, up) = rise(toward);
    let length = ramp.max[axis] - ramp.min[axis];
    let height = ramp.max[1] - ramp.min[1];
    let along = if up {
        point[axis] - ramp.min[axis]
    } else {
        ramp.max[axis] - point[axis]
    };
    (
        (point[1] - ramp.min[1]) * length - along * height,
        length + height,
    )
}

/// Whether an aimed point lies on a shape as a shot from `start` sees it (rust-reviewer's rule of 2026-12-05, taken
/// whole). Two things hold: the point lies in the shape grown by [`HOLD`] on every side (for a ramp also not above
/// its slope by more than the hold); and the start sees a face of the shape within the hold of the point: a side of
/// its box the start lies beyond, or a ramp's slope the start lies above. A ramp's box top and its low end are no
/// faces of the wedge (only an edge of it lies there). The hold is a distance across a face and never along the
/// shot, so a lip in front of the point is not held. Subtraction, multiplication, addition, absolute value and
/// comparison only: the page repeats it with no routine of its own.
#[must_use]
pub fn on_shape(shape: &Solid, start: V3, point: V3) -> bool {
    let (s, p) = (start.to_array(), point.to_array());
    let ramp = match shape.form {
        Form::Box => None,
        Form::Ramp { rises_toward } => Some(rises_toward),
    };
    let inside = (0..3).all(|k| shape.min[k] - HOLD <= p[k] && p[k] <= shape.max[k] + HOLD);
    let under = ramp.is_none_or(|toward| {
        let (over, size) = above(shape, toward, p);
        over <= HOLD * size
    });
    if !(inside && under) {
        return false;
    }
    let wedge = ramp.map(rise);
    let side = (0..3).any(|k| {
        let no_low = wedge.is_some_and(|(axis, up)| k == axis && up);
        let no_high = wedge.is_some_and(|(axis, up)| k == 1 || (k == axis && !up));
        (!no_low && s[k] < shape.min[k] && (p[k] - shape.min[k]).abs() <= HOLD)
            || (!no_high && s[k] > shape.max[k] && (p[k] - shape.max[k]).abs() <= HOLD)
    });
    side || ramp.is_some_and(|toward| {
        let (over, size) = above(shape, toward, p);
        above(shape, toward, s).0 > 0.0 && over.abs() <= HOLD * size
    })
}

/// Whether a point lies on a face of a shape, from wherever it is seen (the room's check of a command's aim, NC-6: the
/// advisor agent's condition 20): [`on_shape`]'s rule without its start. The point lies in the shape grown by [`HOLD`]
/// (for a ramp also not above its slope by more than the hold), and within the hold of one of its faces: a side of its
/// box, or a ramp's slope by `on_shape`'s own measure (a ramp's box top and its low end are no faces of the wedge).
/// So a wall's top that the camera sees is a face, though no shot from his gun sees it.
#[must_use]
pub fn on_face(shape: &Solid, point: V3) -> bool {
    let p = point.to_array();
    let ramp = match shape.form {
        Form::Box => None,
        Form::Ramp { rises_toward } => Some(rises_toward),
    };
    let inside = (0..3).all(|k| shape.min[k] - HOLD <= p[k] && p[k] <= shape.max[k] + HOLD);
    let under = ramp.is_none_or(|toward| {
        let (over, size) = above(shape, toward, p);
        over <= HOLD * size
    });
    if !(inside && under) {
        return false;
    }
    let wedge = ramp.map(rise);
    let side = (0..3).any(|k| {
        let no_low = wedge.is_some_and(|(axis, up)| k == axis && up);
        let no_high = wedge.is_some_and(|(axis, up)| k == 1 || (k == axis && !up));
        (!no_low && (p[k] - shape.min[k]).abs() <= HOLD)
            || (!no_high && (p[k] - shape.max[k]).abs() <= HOLD)
    });
    side || ramp.is_some_and(|toward| {
        let (over, size) = above(shape, toward, p);
        over.abs() <= HOLD * size
    })
}

/// How far across the map a point may lie off a body's round and still be on it, in metres (the advisor agent's
/// condition 20: its own hold, not [`HOLD`]). An aim is whole centimetres, each part rounded by up to half a
/// centimetre, x and z together, so a point on the round may move up to half a centimetre's diagonal (7.07 mm) off it;
/// a point on the top or the bottom moves up to half a centimetre in height, which [`HOLD`] holds. 7.5 mm holds every
/// such point with 0.43 mm for the cast's own f32 error, which [`cylinder_t`]'s root term keeps to hundredths of a
/// millimetre from any camera the camera table allows (0.04 mm from 150 m back; the review's RR-3 measured the form
/// before it, `b * b - a * c`, 14 mm off there). Over the aim's grid of rays on the test scene's and the platform's
/// bodies the farthest honest aim lay 5.94 mm off a round, and from cameras up to 150 m back under the hold (`aim`'s
/// tests).
pub const BODY_HOLD: f32 = 0.0075;

/// How far a slanted shot may pass a body's round and still meet it, in metres: the two roundings that take an aim off
/// the round it lay on (the cast's and `aim::carried`'s, 7.07 mm each), which a gun sees whole where it looks along it.
const GRAZE: f32 = 0.015;

/// Whether a point lies on the upright cylinder standing on `feet`, of `[radius, height]`: on its round within
/// [`BODY_HOLD`] across the map and between its feet and its top within [`HOLD`]; or on its top or its bottom within
/// [`HOLD`] in height, inside its round grown by [`BODY_HOLD`].
#[must_use]
pub fn on_cylinder(feet: V3, [radius, height]: [f32; 2], point: V3) -> bool {
    let dx = point.x - feet.x;
    let dz = point.z - feet.z;
    let across = (dx * dx + dz * dz).sqrt();
    let low = feet.y;
    let high = feet.y + height;
    let round =
        (across - radius).abs() <= BODY_HOLD && point.y >= low - HOLD && point.y <= high + HOLD;
    let ends = across <= radius + BODY_HOLD
        && ((point.y - high).abs() <= HOLD || (point.y - low).abs() <= HOLD);
    round || ends
}

/// Whether a shot that a shape stops at `t` stops short of the point it aims at: before the point (`t < 1`), and
/// the point is a spot on the floor, which no shape is, or does not lie on that shape as the start sees it
/// ([`on_shape`]). A shot that keeps his facing aims at no point, and one that the floor or the reach stops is
/// stopped by no shape: neither is short ([`shot_path`]).
#[must_use]
pub fn stops_short(shape: &Solid, start: V3, point: V3, floor_aim: bool, t: f32) -> bool {
    t < 1.0 && (floor_aim || !on_shape(shape, start, point))
}

/// The path of a shot from a soldier with his feet at `feet`, this facing and this aim held, `reach_m` metres long
/// (the page's draw length; a gun's range), among `bodies`: the start, the direction and the stop, with the aimed
/// point, the point it stops at and whether it stops short. A body stops it as a shape does (the advisor agent's
/// condition 16): before the point it aims at it stops short, as a wall in the way does, unless the point lies on that
/// very body (`Bodies::holds`), where the line ends on what it aims at. Nothing where [`shot_stop`] gives nothing:
/// this refuses nothing itself. It allocates nothing.
#[must_use]
pub fn shot_path(
    world: &StaticWorld,
    bodies: &Bodies<'_>,
    rules: &Rules,
    feet: V3,
    facing: [f32; 2],
    aim: AimCm,
    reach_m: f32,
) -> Option<ShotPath> {
    let start = shot_start(rules, feet);
    let aimed = aimed(world, rules, start, aim);
    let direction = toward(start, facing, aimed);
    let (t, stop) = shot_stop(world, bodies, start, direction, reach_m)?;
    let stop_m = start + direction.scale(t);
    let aim_case = match aimed {
        None => AimCase::Keep,
        Some((_, true)) => AimCase::Floor,
        Some((_, false)) => AimCase::Shape,
    };
    let short = match (aimed, stop) {
        (Some((point, floor_aim)), ShotStop::Shape(index)) => world
            .solids()
            .get(index as usize)
            .is_some_and(|shape| stops_short(shape, start, point, floor_aim, t)),
        (Some((point, floor_aim)), ShotStop::Soldier(slot)) => {
            t < 1.0 && (floor_aim || !bodies.holds(slot, point))
        }
        _ => false,
    };
    Some(ShotPath {
        start,
        aim_case,
        direction,
        t,
        stop,
        aim_m: aimed.map_or(stop_m, |(point, _)| point),
        stop_m,
        short,
    })
}

/// What stopped a shot, as one byte of the state, the wire and the block: nothing (a cast `shot_stop` refuses: the
/// shot ends where it starts), the end of its reach, the map's floor, a shape of the static world, or a soldier: his
/// body, his head or his legs (`body_part`). Whoever asks "a soldier?" asks `stop_is_soldier`.
pub const STOP_NONE: u8 = 0;
pub const STOP_REACH: u8 = 1;
pub const STOP_FLOOR: u8 = 2;
pub const STOP_SHAPE: u8 = 3;
pub const STOP_SOLDIER: u8 = 4;
pub const STOP_HEAD: u8 = 5;
pub const STOP_LEGS: u8 = 6;

/// Whether a soldier stopped the shot, whatever part of him it hit.
#[must_use]
pub const fn stop_is_soldier(stop: u8) -> bool {
    matches!(stop, STOP_SOLDIER | STOP_HEAD | STOP_LEGS)
}

/// The part of a soldier a shot hit, as the kind of its stop: what he pointed at is what he hit. `aimed_up` is how
/// high above that soldier's feet the aimed point lay, where it lay on him (`Bodies::aimed_up`), and it decides. With
/// no such point a level shot (at the floor, or along his facing) is a body hit: it counts above a head and below feet
/// too (`level_grace`), where its height says nothing. Else, a shot aimed at something behind him, the height where it
/// went in: `met_up` above his feet. The rules hold where the head begins and the legs end.
#[must_use]
pub fn body_part(rules: &Rules, aimed_up: Option<f32>, level: bool, met_up: f32) -> u8 {
    let up = match aimed_up {
        Some(up) => up,
        None if level => return STOP_SOLDIER,
        None => met_up,
    };
    if up >= rules.head_from {
        STOP_HEAD
    } else if up < rules.legs_to {
        STOP_LEGS
    } else {
        STOP_SOLDIER
    }
}

/// The soldier a shot met: his slot, and whether the shot flew level (its way's y exactly 0, as `cylinder_t` asks it).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Met {
    pub slot: u16,
    pub level: bool,
}

/// One shot of a tick, as the authority's part of the state holds it (ADR 0004 part 19's event list, the shots'
/// part): who fired it (his slot and its generation), the gun, what stopped it (`STOP_*`), where it started and where
/// it stopped, and the soldier it hit with the damage it did (`SoldierId::NONE` and 0 unless a body stopped it). 36
/// bytes in the canonical state (`world::visit_shot`).
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Shot {
    pub slot: u16,
    pub generation: u16,
    pub gun: u8,
    pub stop: u8,
    pub start: V3,
    pub end: V3,
    pub hit: SoldierId,
    /// In hundredths of a point (`damage_at`).
    pub damage: u16,
}

impl Shot {
    /// No shot: every field zero.
    pub const NONE: Self = Self {
        slot: 0,
        generation: 0,
        gun: 0,
        stop: STOP_NONE,
        start: V3::new(0.0, 0.0, 0.0),
        end: V3::new(0.0, 0.0, 0.0),
        hit: SoldierId::NONE,
        damage: 0,
    };
}

/// One hit's damage, in hundredths of a point, from a shot that met a body `distance` metres from where it started
/// (the 3D distance from its start to the point it hit), on a part that takes `times` the damage (`Rules::part_times`):
/// the gun's damage times its falloff's share times the part's, by the old game's curve in its own order
/// (`falloffMult`, legacy/shamble-game.js:1484; `damageEnemy`): the whole at or under the falloff's start, its least
/// share at or past its end, and in between a straight line down. Worked out once in `f32` and made a count by the one
/// rule (`health::hundredths`; the advisor agent's condition 12); more than a count holds is the most it holds. A
/// distance that is no number does none.
#[must_use]
pub fn damage_at(gun: &Gun, distance: f32, times: f32) -> u16 {
    if distance.is_nan() {
        return 0;
    }
    let share = if distance <= gun.falloff_start {
        1.0
    } else if distance >= gun.falloff_end {
        gun.falloff_min
    } else {
        let along = (distance - gun.falloff_start) / (gun.falloff_end - gun.falloff_start);
        1.0 - (1.0 - gun.falloff_min) * along
    };
    let points = gun.damage * share * times;
    // Asked by a comparison, not `f32::min`, which is a routine of the standard library in the Wasm file.
    let held = if points < MOST_POINTS {
        points
    } else {
        MOST_POINTS
    };
    hundredths(held).unwrap_or(0)
}

/// The most points a count of hundredths holds.
const MOST_POINTS: f32 = 655.35;

/// A shot's way turned sideways by `k` times its own way across the map turned a quarter (`(-z, 0, x)`): across only,
/// never up or down (his SANDBOX-RULES (a)), so a level shot stays level. `k` is a tangent: the turn is `atan(k)`, and
/// a spread drawn uniform in `k` is uniform in its tangent, not its angle (the same to 0.1 % below 0.1 rad). With `k`
/// 0 the way comes back as it went, bit for bit, a minus zero in it included: a gun with no spread turns nothing.
#[must_use]
pub fn spread_turn(direction: V3, k: f32) -> V3 {
    if k == 0.0 {
        return direction;
    }
    let [x, y, z] = direction.to_array();
    V3::new(x - k * z, y, z + k * x)
}

/// One shot of the gun `gun` from a soldier with his feet at `feet`, this facing and this aim, as the authority fires
/// it (ADR 0004 part 8): `word` is the shot's one draw from the spread's stream, taken whatever the spread. The spread
/// is the sights' while he aims down them (`aiming`), else the one from the hip; it turns `shot_direction`'s way by
/// `signed_unit(word)` times its tangent (`spread_turn`), and the shot stops where `shot_stop` says at the gun's range,
/// among `bodies`. So with no spread and no body the shot is `shot_path`'s at that reach, start and stop by their bits
/// (the aim line's tie). Gives the start, the stop, what stopped it, and the soldier it met, whose stop is the body's:
/// which part it was is the world's to say (`body_part`), who alone knows where he stood when he was aimed at. A cast
/// `shot_stop` refuses ends at its start, stopped by nothing.
#[must_use]
#[allow(clippy::too_many_arguments)]
pub fn fire(
    world: &StaticWorld,
    bodies: &Bodies<'_>,
    rules: &Rules,
    gun: &Gun,
    feet: V3,
    facing: [f32; 2],
    aim: AimCm,
    aiming: bool,
    word: u32,
) -> (V3, V3, u8, Option<Met>) {
    let start = shot_start(rules, feet);
    let tangent = if aiming {
        gun.spread_tan_sights
    } else {
        gun.spread_tan
    };
    let turned = spread_turn(
        shot_direction(world, rules, start, facing, aim),
        signed_unit(word) * tangent,
    );
    match shot_stop(world, bodies, start, turned, gun.range_m) {
        Some((t, stop)) => {
            let (kind, hit) = match stop {
                ShotStop::Reach => (STOP_REACH, None),
                ShotStop::Floor => (STOP_FLOOR, None),
                ShotStop::Shape(_) => (STOP_SHAPE, None),
                ShotStop::Soldier(slot) => {
                    let level = turned.y == 0.0;
                    (STOP_SOLDIER, Some(Met { slot, level }))
                }
            };
            (start, start + turned.scale(t), kind, hit)
        }
        None => (start, start, STOP_NONE, None),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::movement_yard::{block, bounded_world, his, ramp};

    /// The aim line on a world with no body, as every test of before the dummy has it.
    fn shot_path(
        world: &StaticWorld,
        rules: &Rules,
        feet: V3,
        facing: [f32; 2],
        aim: AimCm,
        reach_m: f32,
    ) -> Option<ShotPath> {
        super::shot_path(world, &Bodies::NONE, rules, feet, facing, aim, reach_m)
    }

    /// The aim on a world with no body.
    mod aim {
        pub use crate::aim::{AimCm, AimFrom};
        use crate::collision::StaticWorld;
        use crate::shot::Bodies;
        use crate::vec::V3;

        pub fn aim_point(
            world: &StaticWorld,
            origin: V3,
            direction: V3,
        ) -> Option<(AimCm, AimFrom)> {
            crate::aim::aim_point(world, &Bodies::NONE, origin, direction)
        }
    }

    const fn v(x: f32, y: f32, z: f32) -> V3 {
        V3::new(x, y, z)
    }

    const fn cm(x: i16, y: u16, z: i16) -> AimCm {
        AimCm { x, y, z }
    }

    const EAST: [f32; 2] = [1.0, 0.0];

    /// A lane along x: a 1 m wall at x 10 (lower than the gun), a 3 m wall at x 30, a ramp beside the lane, and two
    /// boxes that share the face z = 0 at x 40.
    fn lane() -> StaticWorld {
        bounded_world(
            [-10.0, 0.0, -10.0],
            [50.0, 20.0, 10.0],
            &[
                block([10.0, 0.0, -2.0], [10.5, 1.0, 2.0]),
                block([30.0, 0.0, -2.0], [31.0, 3.0, 2.0]),
                ramp([20.0, 0.0, 4.0], [24.0, 1.0, 6.0], 0, true),
                block([40.0, 0.0, -2.0], [41.0, 3.0, 0.0]),
                block([40.0, 0.0, 0.0], [41.0, 3.0, 2.0]),
            ],
        )
    }

    #[test]
    fn a_shot_starts_at_the_gun_s_height_over_his_feet() {
        let rules = his();
        assert_eq!(rules.gun_height.to_bits(), 1.36_f32.to_bits());
        // On the ground, on the 0.55 m step and part of the way up a ramp.
        for y in [0.0_f32, 0.55, 0.8125] {
            let start = shot_start(&rules, v(3.0, y, -2.0));
            assert_eq!(
                start.to_array().map(f32::to_bits),
                [3.0, y + 1.36, -2.0].map(f32::to_bits)
            );
        }
    }

    #[test]
    fn a_shot_leaves_level_toward_a_floor_spot_to_the_point_on_a_shape_and_along_a_kept_facing() {
        let world = lane();
        let (his, start) = (his(), v(0.0, 1.36, 0.0));
        let from = |rules: &Rules, facing, aim| {
            shot_direction(&world, rules, start, facing, aim)
                .to_array()
                .map(f32::to_bits)
        };
        let leaves = |facing, aim| from(&his, facing, aim);
        let bits = |way: [f32; 3]| way.map(f32::to_bits);
        // No aim yet, an aim within 2 cm of him, and an aim close to him (inside his 0.3 m, on the floor or on a
        // shape): along his facing, level.
        let near = [cm(2, 0, 0), cm(0, 150, 0), cm(29, 0, 0), cm(18, 150, 23)];
        for aim in [AimCm::NONE].into_iter().chain(near) {
            assert_eq!(leaves([0.6, 0.8], aim), bits([0.6, 0.0, 0.8]), "{aim:?}");
        }
        // At 0.3 m itself he turns, and so does the shot (18 and 24 cm make 30): a spot on the floor, level, as long
        // as the way to it.
        assert_eq!(leaves([0.6, 0.8], cm(30, 0, 0)), bits([0.3, 0.0, 0.0]));
        assert_eq!(leaves([0.6, 0.8], cm(18, 0, 24)), bits([0.18, 0.0, 0.24]));
        // Rules with no close aim: 2 cm keeps and 3 cm turns, as before the close aim.
        let none = Rules {
            aim_dead_zone: 0.0,
            ..his.clone()
        };
        assert_eq!(from(&none, [0.6, 0.8], cm(2, 0, 0)), bits([0.6, 0.0, 0.8]));
        assert_eq!(from(&none, [0.6, 0.8], cm(3, 0, 0)), bits([0.03, 0.0, 0.0]));
        assert_eq!(leaves(EAST, cm(500, 0, -300)), bits([5.0, 0.0, -3.0]));
        // A point on a shape: to the point itself, down or up.
        assert_eq!(
            leaves(EAST, cm(1_000, 50, 100)),
            bits([10.0, 0.5 - 1.36, 1.0])
        );
        assert_eq!(
            leaves(EAST, cm(3_000, 250, 0)),
            bits([30.0, 2.5 - 1.36, 0.0])
        );
    }

    #[test]
    fn a_shot_stops_at_the_first_of_a_shape_the_floor_and_its_reach() {
        let world = lane();
        let start = v(0.0, 1.36, 0.0);
        let stop = |from, way, reach| shot_stop(&world, &Bodies::NONE, from, way, reach);
        let east = v(1.0, 0.0, 0.0);
        // Level east: over the 1 m wall and into the 3 m one at x 30; with 20 m of reach it ends in the air.
        assert_eq!(stop(start, east, 400.0), Some((30.0, ShotStop::Shape(1))));
        assert_eq!(stop(start, east, 20.0), Some((20.0, ShotStop::Reach)));
        // The reach is metres whatever the direction's length: twice the length, half the t.
        let long = v(2.0, 0.0, 0.0);
        assert_eq!(stop(start, long, 400.0), Some((15.0, ShotStop::Shape(1))));
        assert_eq!(stop(start, long, 20.0), Some((10.0, ShotStop::Reach)));
        // Down into the floor before the first wall; the floor has no reach of its own, the shot has.
        let down = v(1.0, -0.5, 0.0);
        assert_eq!(stop(start, down, 400.0), Some((2.72, ShotStop::Floor)));
        assert_eq!(
            stop(start, down, 1.0).map(|(_, on)| on),
            Some(ShotStop::Reach)
        );
        // A start at the floor or under it comes down through nothing: the reach ends it.
        for low in [0.0, -1.0] {
            let under = stop(v(0.0, low, 5.0), v(0.0, -1.0, 0.0), 3.0);
            assert_eq!(under, Some((3.0, ShotStop::Reach)), "{low}");
        }
        // At one t a shape comes before the floor, the floor before the reach and a shape before the reach; of two
        // shapes the lower index.
        let foot = stop(v(9.0, 1.0, 0.0), v(1.0, -1.0, 0.0), 400.0);
        assert_eq!(foot, Some((1.0, ShotStop::Shape(0))));
        let straight = stop(start, v(0.0, -1.0, 0.0), 1.36);
        assert_eq!(straight, Some((1.36, ShotStop::Floor)));
        assert_eq!(stop(start, east, 30.0), Some((30.0, ShotStop::Shape(1))));
        let seam = stop(v(35.0, 1.36, 0.0), east, 400.0);
        assert_eq!(seam, Some((5.0, ShotStop::Shape(3))));
        // A reach of 0, below 0 or no number is none: the shot ends where it starts.
        for reach in [0.0, -0.0, -1.0, f32::NAN, f32::NEG_INFINITY] {
            assert_eq!(
                stop(start, east, reach),
                Some((0.0, ShotStop::Reach)),
                "{reach}"
            );
        }
        // A reach longer than the cast looks ends where the cast stops looking, an endless one too; the map's sides
        // stop nothing.
        let north = v(0.0, 0.0, -1.0);
        for reach in [2.0 * RAY_REACH, f32::MAX, f32::INFINITY] {
            assert_eq!(
                stop(start, north, reach),
                Some((RAY_REACH, ShotStop::Reach)),
                "{reach}"
            );
        }
        // No direction, and a ray the cast would not look along: no stop.
        let beyond = f32::from_bits(RAY_REACH.to_bits() + 1);
        for (from, way) in [
            (start, v(0.0, 0.0, 0.0)),
            (start, v(-0.0, 0.0, -0.0)),
            // A direction whose length, squared, is too small for a float: its computed length is 0.
            (start, v(1.0e-30, 0.0, 0.0)),
            (start, v(f32::NAN, 0.0, 0.0)),
            (start, v(0.0, f32::INFINITY, 0.0)),
            (start, v(beyond, 0.0, 0.0)),
            (v(0.0, f32::NAN, 0.0), east),
            (v(0.0, 1.36, -beyond), east),
        ] {
            assert_eq!(stop(from, way, 400.0), None, "{from:?} {way:?}");
        }
        assert!(stop(v(RAY_REACH, 1.36, 0.0), v(-RAY_REACH, 0.0, 0.0), 400.0).is_some());
        // A direction that still has a computed length is one: its 400 m are more of it than the cast looks.
        let tiny = stop(start, v(0.0, 0.0, -1.0e-20), 400.0);
        assert_eq!(tiny, Some((RAY_REACH, ShotStop::Reach)));
    }

    /// A shape as the cast reads it: its corners and its form, never what the walk reads of a ramp beside them.
    #[rustfmt::skip]
    const fn solid(min: [f32; 3], max: [f32; 3], form: Form) -> Solid {
        Solid { min, max, form, rise_mm: 0, run_mm: 0, open_end: false }
    }

    /// Each clause of [`on_shape`] on a box: the point within the hold of a face the start lies beyond, at the hold
    /// and one float past it, on both sides of the face; never on a face the start does not see.
    #[test]
    fn a_point_is_on_a_box_within_the_hold_of_a_face_the_start_sees() {
        let wall = solid([0.0, 0.0, 0.0], [2.0, 1.0, 2.0], Form::Box);
        let west = v(-3.0, 0.5, 1.0);
        let past = f32::from_bits(HOLD.to_bits() + 1);
        assert_eq!(HOLD.to_bits(), 0x3bb4_3958);
        #[rustfmt::skip]
        let cases = [
            (west, v(0.0, 0.5, 1.0), true, "on the west face"),
            (west, v(HOLD, 0.5, 1.0), true, "the hold behind it"),
            (west, v(past, 0.5, 1.0), false, "one float deeper"),
            (west, v(-HOLD, 0.5, 1.0), true, "the hold before it"),
            (west, v(-past, 0.5, 1.0), false, "one float nearer: outside the grown box"),
            (west, v(2.0, 0.5, 1.0), false, "the east face, which the start does not see"),
            (west, v(1.0, 1.0, 1.0), false, "the top, from below it"),
            (v(-3.0, 1.36, 1.0), v(1.0, 1.0, 1.0), true, "the top, from above it"),
            (v(-3.0, 1.36, 1.0), v(1.0, 1.006, 1.0), false, "6 mm over the top"),
            (west, v(1.0, 0.5, 1.0), false, "the middle of the box"),
            (v(1.0, 0.5, 5.0), v(1.0, 0.5, 2.0), true, "the high z face"),
            (v(1.0, 0.5, -5.0), v(1.0, 0.5, 0.0), true, "the low z face"),
            (v(1.0, 0.5, -5.0), v(1.0, 0.5, 2.0), false, "the high z face from the low side"),
            (v(5.0, 0.5, 1.0), v(2.0, 0.5, 1.0), true, "the east face from the east"),
            (v(1.0, -1.0, 1.0), v(1.0, 0.0, 1.0), true, "the bottom from below"),
        ];
        for (start, point, on, what) in cases {
            assert_eq!(on_shape(&wall, start, point), on, "{what}");
        }
        // Every face, from beyond it and from beyond the face across; and each bound of the grown box, at the bound
        // and one float past it, with the point on a face of another axis which the start sees.
        let wall = solid([1.0, 2.0, 3.0], [3.0, 3.0, 5.0], Form::Box);
        let middle = [2.0, 2.5, 4.0];
        let at = |p: [f32; 3]| v(p[0], p[1], p[2]);
        for k in 0..3 {
            let other = (k + 1) % 3;
            for (face, off, edge) in [
                (wall.min[k], -3.0, wall.min[k] - HOLD),
                (wall.max[k], 3.0, wall.max[k] + HOLD),
            ] {
                let (mut point, mut seen, mut unseen) = (middle, middle, middle);
                point[k] = face;
                seen[k] = face + off;
                unseen[k] = face - 2.0 * off;
                assert!(on_shape(&wall, at(seen), at(point)), "{k} {face}");
                assert!(!on_shape(&wall, at(unseen), at(point)), "{k} {face}");
                let (mut from, mut held, mut out) = (middle, middle, middle);
                from[other] = wall.min[other] - 3.0;
                (held[other], out[other]) = (wall.min[other], wall.min[other]);
                held[k] = edge;
                // Every number here is above 0, so the next float outward is one bit down or up.
                let past = if off < 0.0 {
                    edge.to_bits() - 1
                } else {
                    edge.to_bits() + 1
                };
                out[k] = f32::from_bits(past);
                assert!(on_shape(&wall, at(from), at(held)), "{k} {edge}");
                assert!(!on_shape(&wall, at(from), at(out)), "{k} {edge}");
            }
        }
    }

    /// The ramp's clauses: its slope seen from above it, within the hold times its length plus its height; its
    /// bottom, its sides and its high end as a box's faces; its box top and its low end no faces at all; and a
    /// point above the slope by more than the hold on no face, though it lies in the ramp's box.
    #[test]
    fn a_point_is_on_a_ramp_on_its_slope_seen_from_above_or_on_a_face_of_the_wedge() {
        let up_x = Form::Ramp {
            rises_toward: Toward::PlusX,
        };
        // 4 m long, 1 m high: the hold on its slope is 0.0055 x 5 = 0.0275 in the cast's measure, 4 times a height.
        let gentle = solid([0.0, 0.0, 0.0], [4.0, 1.0, 2.0], up_x);
        let over = v(-3.0, 1.36, 1.0);
        let beyond = v(14.0, 2.0, 1.0);
        assert!(above(&gentle, Toward::PlusX, over.to_array()).0 > 0.0);
        assert!(above(&gentle, Toward::PlusX, beyond.to_array()).0 < 0.0);
        #[rustfmt::skip]
        let cases = [
            (over, v(2.0, 0.5, 1.0), true, "on the slope, seen from above it"),
            (over, v(2.0, 0.505, 1.0), true, "5 mm over the slope"),
            (over, v(2.0, 0.51, 1.0), false, "1 cm over the slope: in the box, on no face"),
            (over, v(2.0, 0.495, 1.0), true, "5 mm under the slope"),
            (over, v(2.0, 0.49, 1.0), false, "1 cm under the slope"),
            (beyond, v(2.0, 0.5, 1.0), false, "on the slope, from under its plane"),
            (v(-4.0, -1.0, 1.0), v(2.0, 0.5, 1.0), false, "on the slope, from in its plane"),
            (beyond, v(4.0, 0.5, 1.0), true, "the high end, from beyond it"),
            (beyond, v(3.98, 1.0, 1.0), false, "the box top is no face of the wedge"),
            (v(2.0, 0.2, -3.0), v(2.0, 0.2, 0.0), true, "a side, under the slope"),
            (v(2.0, 0.2, -3.0), v(2.0, 0.6, 0.0), false, "the box's side above the slope is air"),
            (v(2.0, -1.0, 1.0), v(2.0, 0.0, 1.0), true, "the bottom from below"),
        ];
        for (start, point, on, what) in cases {
            assert_eq!(on_shape(&gentle, start, point), on, "{what}");
        }
        // The bound of "not above the slope" alone: on a side he sees, at the hold times 5 over the slope and one
        // float higher (at x 0 the measure is the height times 4, and a quarter is exact).
        let side = v(2.0, 0.2, -3.0);
        let bound = HOLD * 5.0 / 4.0;
        assert!(on_shape(&gentle, side, v(0.0, bound, 0.0)));
        assert!(!on_shape(
            &gentle,
            side,
            v(0.0, f32::from_bits(bound.to_bits() + 1), 0.0)
        ));
        // The two faces a wedge lacks (the advisor agent's worked cases): a box with the same corners has them.
        let as_box = solid(gentle.min, gentle.max, Form::Box);
        for (start, point, what) in [
            (v(8.0, 1.5, 1.0), v(3.99, 1.0, 1.0), "the box top"),
            (v(-1.0, -0.3, 1.0), v(0.003, 0.006, 1.0), "the low end"),
        ] {
            assert!(!on_shape(&gentle, start, point), "{what}");
            assert!(on_shape(&as_box, start, point), "{what}");
        }
        // The low end is no face: on a steep ramp (1 m long, 4 m high) a point 2 cm up its low end's plane is on
        // the slope's hold from above the slope, and on nothing from under the slope's plane and below its bottom.
        let steep = solid([0.0, 0.0, 0.0], [1.0, 4.0, 2.0], up_x);
        let low = v(0.0, 0.02, 1.0);
        assert!(above(&steep, Toward::PlusX, [-3.0, -20.0, 1.0]).0 < 0.0);
        assert!(on_shape(&steep, v(-3.0, 1.0, 1.0), low));
        assert!(!on_shape(&steep, v(-3.0, -20.0, 1.0), low));
    }

    /// `above` is the cast's own measure, whichever way a ramp rises, to the bit: from a point in the ramp's box a
    /// ray straight down meets the ramp after `above / length`, and at once from a point that is not above the slope
    /// (the advisor agent's tie: a slip in this file's copy of the expression shows as a bit). And the low end and
    /// the high end swap with the rise.
    #[test]
    fn above_is_the_cast_s_own_measure_whichever_way_a_ramp_rises() {
        for (axis, up, toward) in [
            (0, true, Toward::PlusX),
            (0, false, Toward::MinusX),
            (2, true, Toward::PlusZ),
            (2, false, Toward::MinusZ),
        ] {
            let world = bounded_world(
                [-10.0, 0.0, -10.0],
                [10.0, 20.0, 10.0],
                &[ramp([0.0, 0.0, 0.0], [4.0, 1.0, 4.0], axis, up)],
            );
            let wedge = world.solids()[0];
            assert_eq!(
                wedge.form,
                Form::Ramp {
                    rises_toward: toward
                }
            );
            // A quarter of the way up the rise: the slope is 0.25 m high there.
            let mut spot = [2.0, 0.0, 2.0];
            spot[axis] = if up { 1.0 } else { 3.0 };
            let hit = world
                .cast_ray(v(spot[0], 5.0, spot[2]), v(0.0, -1.0, 0.0), 10.0)
                .expect("the ray meets the slope");
            let met = 5.0 - hit.t;
            assert_eq!(met.to_bits(), 0.25_f32.to_bits(), "{toward:?}");
            let over = |y: f32| above(&wedge, toward, [spot[0], y, spot[2]]).0;
            assert!(over(met) == 0.0 && over(met + 0.1) > 0.0 && over(met - 0.1) < 0.0);
            for (along, y) in [
                (0.5, 0.9),
                (1.0, 0.3),
                (2.5, 0.7),
                (3.5, 0.95),
                (3.0, 0.2),
                (0.0, 0.5),
            ] {
                let mut from = [1.5, y, 1.5];
                from[axis] = along;
                let fall = world.cast_ray(v(from[0], y, from[2]), v(0.0, -1.0, 0.0), 10.0);
                let measure = above(&wedge, toward, from).0;
                let after = if measure > 0.0 { measure / 4.0 } else { 0.0 };
                assert_eq!(
                    fall.map(|hit| hit.t.to_bits()),
                    Some(after.to_bits()),
                    "{toward:?} {from:?}"
                );
            }
            // On the slope from above it; the high end is a face, the low end is none (2 cm up its plane the
            // slope's own hold ends: 0.02 x 4 is past 0.0055 x 5).
            let (mut high, mut low) = ([2.0, 0.5, 2.0], [2.0, 0.02, 2.0]);
            (high[axis], low[axis]) = if up { (4.0, 0.0) } else { (0.0, 4.0) };
            let (mut past_high, mut past_low) = ([2.0, 0.5, 2.0], [2.0, 0.5, 2.0]);
            (past_high[axis], past_low[axis]) = if up { (9.0, -9.0) } else { (-5.0, 13.0) };
            let at = |p: [f32; 3]| v(p[0], p[1], p[2]);
            assert!(on_shape(&wedge, v(2.0, 5.0, 2.0), v(spot[0], met, spot[2])));
            assert!(on_shape(&wedge, at(past_high), at(high)), "{toward:?}");
            assert!(!on_shape(&wedge, at(past_low), at(low)), "{toward:?}");
        }
    }

    #[test]
    fn a_shot_is_short_before_its_point_unless_the_point_lies_on_the_shape_that_stops_it() {
        let wall = solid([0.0, 0.0, 0.0], [2.0, 1.0, 2.0], Form::Box);
        let start = v(-3.0, 0.5, 1.0);
        let on_face = v(0.004, 0.5, 1.0);
        let behind = v(1.0, 0.5, 1.0);
        // The point 4 mm behind the face he sees: stopped before it (t under 1), and not short.
        assert!(!stops_short(&wall, start, on_face, false, 0.998));
        // A point the shape hides: short; at the point itself, or past it, never.
        assert!(stops_short(&wall, start, behind, false, 0.75));
        assert!(!stops_short(&wall, start, behind, false, 1.0));
        assert!(!stops_short(&wall, start, behind, false, 1.5));
        // A spot on the floor is on no shape: short wherever a shape stops the shot before it.
        assert!(stops_short(&wall, start, on_face, true, 0.998));
        assert!(!stops_short(&wall, start, on_face, true, 1.0));
        assert!(!stops_short(&wall, start, behind, false, f32::NAN));
    }

    #[test]
    fn a_path_holds_the_aimed_point_the_stop_and_whether_it_is_short() {
        let world = lane();
        let rules = his();
        let path = |aim, reach| {
            shot_path(&world, &rules, v(0.0, 0.0, 0.0), EAST, aim, reach).expect("a path")
        };
        let start = v(0.0, 1.36, 0.0);
        // No aim, and an aim too near to turn him (within 2 cm, and close: inside 0.3 m): along his facing into the
        // 3 m wall; the aimed point is the stop, and the shot is never short.
        for aim in [AimCm::NONE, cm(2, 0, 0), cm(29, 0, 0), cm(-20, 150, 20)] {
            let kept = path(aim, 400.0);
            let at = v(30.0, 1.36, 0.0);
            assert_eq!(
                kept,
                ShotPath {
                    start,
                    aim_case: AimCase::Keep,
                    direction: v(1.0, 0.0, 0.0),
                    t: 30.0,
                    stop: ShotStop::Shape(1),
                    aim_m: at,
                    stop_m: at,
                    short: false,
                }
            );
        }
        // A spot on the floor: level at the gun's height. Before the low wall and behind it the shot passes the spot
        // (over the wall); behind the 3 m wall it stops short, at the wall.
        for (aim, t, short) in [
            (cm(500, 0, 0), 6.0, false),
            (cm(2_000, 0, 0), 1.5, false),
            (cm(4_000, 0, 0), 0.75, true),
        ] {
            let level = path(aim, 400.0);
            let spot = f32::from(aim.x) / 100.0;
            assert_eq!(
                (level.t, level.stop, level.short, level.aim_case),
                (t, ShotStop::Shape(1), short, AimCase::Floor)
            );
            assert_eq!(
                (level.aim_m, level.stop_m),
                (v(spot, 1.36, 0.0), v(30.0, 1.36, 0.0))
            );
        }
        // A point on a shape: to the point. On the faces he sees the shot ends at the point, t exactly 1.
        for (aim, shape) in [
            (cm(1_000, 50, 0), 0),
            (cm(3_000, 200, 0), 1),
            (cm(1_025, 100, 0), 0),
        ] {
            let to = path(aim, 400.0);
            assert_eq!(
                (to.t.to_bits(), to.stop, to.short, to.aim_case),
                (
                    1.0_f32.to_bits(),
                    ShotStop::Shape(shape),
                    false,
                    AimCase::Shape
                ),
                "{aim:?}"
            );
        }
        // The 3 m wall's top from the ground is a face he does not see: the shot stops on the wall's side, short.
        let top = path(cm(3_050, 300, 0), 400.0);
        assert_eq!((top.stop, top.short), (ShotStop::Shape(1), true));
        assert!(top.t < 1.0 && top.aim_m == v(30.5, 3.0, 0.0));
        // An aimed point beyond the reach: the shot ends in the air before it, and no shape stopped it: not short.
        let far = path(cm(3_000, 200, 0), 20.0);
        assert_eq!((far.stop, far.short), (ShotStop::Reach, false));
        assert!(far.t < 1.0);
        // Nothing where there is no direction, and from feet that are no place or lie beyond the cast's reach: with
        // an aim held too, since no distance from such feet is far enough to turn him.
        let none =
            |feet, facing, aim| shot_path(&world, &rules, feet, facing, aim, 400.0).is_none();
        assert!(none(v(0.0, 0.0, 0.0), [0.0, 0.0], AimCm::NONE));
        let beyond = f32::from_bits(RAY_REACH.to_bits() + 1);
        for aim in [AimCm::NONE, cm(3_000, 200, 0)] {
            assert!(none(v(f32::NAN, 0.0, 0.0), EAST, aim), "{aim:?}");
            assert!(none(v(0.0, 0.0, f32::NAN), EAST, aim), "{aim:?}");
        }
        assert!(none(v(0.0, beyond, 0.0), EAST, AimCm::NONE));
        // An aim outside the map's box is no spot on its floor: the room refuses it, and here it reads as a point.
        let outside = path(cm(6_000, 0, 0), 400.0);
        assert_eq!(
            (outside.aim_case, outside.aim_m),
            (AimCase::Shape, v(60.0, 0.0, 0.0))
        );
    }

    /// A face between whole centimetres (a made map): the aim's centimetre lies 4 mm behind the face or 4 mm before
    /// it, and either way the shot to it is not short: behind, the point is held on the face he sees; before, the
    /// shot passes the point first.
    #[test]
    fn a_point_four_millimetres_off_a_face_between_whole_centimetres_is_not_short() {
        for (face, behind) in [(9.996_f32, true), (10.004, false)] {
            let world = bounded_world(
                [-10.0, 0.0, -10.0],
                [50.0, 20.0, 10.0],
                &[block([face, 0.0, -2.0], [12.0, 1.2, 2.0])],
            );
            let cursor = aim::aim_point(&world, v(5.0, 0.5, 0.0), v(1.0, 0.0, 0.0));
            assert_eq!(cursor, Some((cm(1_000, 50, 0), aim::AimFrom::Hit)));
            let path = shot_path(
                &world,
                &his(),
                v(0.0, 0.0, 0.0),
                EAST,
                cm(1_000, 50, 0),
                400.0,
            )
            .expect("a path");
            assert_eq!(
                (path.stop, path.short),
                (ShotStop::Shape(0), false),
                "{face}"
            );
            assert_eq!(path.t < 1.0, behind, "{face}: t {}", path.t);
        }
    }

    /// The lift's reason (rust-reviewer's read of AIM-THROUGH (a)): a cursor on a wall's foot, 2 mm above the floor,
    /// gives a point on the wall, and the shot goes to it; the same centimetre read as the floor's would send the
    /// shot level over the 1 m wall.
    #[test]
    fn a_cursor_on_a_wall_s_foot_aims_at_the_wall_and_not_over_it() {
        let world = lane();
        let rules = his();
        let cursor = aim::aim_point(&world, v(5.0, 0.002, 0.0), v(1.0, 0.0, 0.0));
        assert_eq!(cursor, Some((cm(1_000, 1, 0), aim::AimFrom::Hit)));
        let path =
            |aim| shot_path(&world, &rules, v(0.0, 0.0, 0.0), EAST, aim, 400.0).expect("a path");
        let foot = path(cm(1_000, 1, 0));
        assert_eq!(
            (foot.t.to_bits(), foot.stop, foot.short),
            (1.0_f32.to_bits(), ShotStop::Shape(0), false)
        );
        let floor = path(cm(1_000, 0, 0));
        assert_eq!(
            (floor.t, floor.stop, floor.short),
            (3.0, ShotStop::Shape(1), false)
        );
    }

    /// The spread's turn: `k` 0 (or minus 0) hands the way back bit for bit, a minus zero in it included (plain
    /// arithmetic would make `-0.0 + 0.0` a plus zero); any other `k` turns it across only, by `atan(k)`, and keeps
    /// its height.
    #[test]
    fn a_spread_of_0_turns_nothing_and_any_other_turns_a_shot_across_only() {
        let bits = |way: V3| way.to_array().map(f32::to_bits);
        for way in [v(-0.0, 0.0, 1.0), v(3.0, -0.25, -0.0), v(-0.0, -0.0, -0.0)] {
            for k in [0.0, -0.0] {
                assert_eq!(bits(spread_turn(way, k)), bits(way), "{way:?} {k}");
            }
        }
        // East, turned by 0.05's tangent: across to +z, as high as before, by the angle itself.
        let k = crate::fmath::tangent_of(0.05);
        let turned = spread_turn(v(2.0, -0.5, 0.0), k);
        assert_eq!(turned, v(2.0, -0.5, 2.0 * k));
        assert!((turned.to_array()[2] / turned.to_array()[0] - k).abs() < 1e-7);
        // A way along z turns toward -x: the quarter turn is (-z, 0, x).
        assert_eq!(spread_turn(v(0.0, 0.0, 4.0), 0.5), v(-2.0, 0.0, 4.0));
    }

    /// The aim line's tie, restated (revision 9's condition 1): with no spread a shot is `shot_path`'s, start and
    /// stop by their bits, and the page's line, which ends at the aimed point when the shot reaches it and else where
    /// the shot stops, lies on the shot's path. One case each: a floor spot the shot passes (the line ends at the
    /// spot, the shot runs on), a point on a shape (both end there), a shot stopped short (both end at the shape), and
    /// a kept facing (no point: both end at the stop).
    #[test]
    fn with_no_spread_a_shot_is_the_aim_line_s_path_and_runs_on_past_its_end() {
        let world = lane();
        let rules = his();
        let gun = crate::weapon::Gun {
            range_m: 400.0,
            ..crate::weapon::SMG
        };
        let bits = |point: V3| point.to_array().map(f32::to_bits);
        for (what, aim, line_ends_at_stop, kind) in [
            ("a floor spot passed", cm(500, 0, 0), false, STOP_SHAPE),
            ("a point on a shape", cm(1_000, 50, 0), true, STOP_SHAPE),
            ("stopped short", cm(4_000, 0, 0), true, STOP_SHAPE),
            ("a kept facing", AimCm::NONE, true, STOP_SHAPE),
        ] {
            let path =
                shot_path(&world, &rules, v(0.0, 0.0, 0.0), EAST, aim, 400.0).expect("a path");
            for word in [0, 1 << 31, u32::MAX] {
                let (start, end, stop, hit) = fire(
                    &world,
                    &Bodies::NONE,
                    &rules,
                    &gun,
                    v(0.0, 0.0, 0.0),
                    EAST,
                    aim,
                    false,
                    word,
                );
                assert_eq!(
                    (bits(start), bits(end), stop, hit),
                    (bits(path.start), bits(path.stop_m), kind, None),
                    "{what}"
                );
            }
            // The line's end: the aimed point when the shot reaches it, else the stop.
            let line_end = if path.t >= 1.0 {
                path.aim_m
            } else {
                path.stop_m
            };
            assert_eq!(line_end == path.stop_m, line_ends_at_stop, "{what}");
            if !line_ends_at_stop {
                assert!(path.t > 1.0, "{what}: the shot runs on past the line's end");
            }
        }
        // The hard end at the range: in the open a shot ends at its gun's range, stopped by nothing in the way.
        let short_gun = crate::weapon::Gun {
            range_m: 20.0,
            ..crate::weapon::SMG
        };
        let (start, end, stop, _) = fire(
            &world,
            &Bodies::NONE,
            &rules,
            &short_gun,
            v(0.0, 0.0, 0.0),
            EAST,
            AimCm::NONE,
            false,
            0,
        );
        assert_eq!((stop, end), (STOP_REACH, start + v(20.0, 0.0, 0.0)));
        // A cast refused (no facing and no aim: a way of length 0) ends where it starts.
        let (start, end, stop, _) = fire(
            &world,
            &Bodies::NONE,
            &rules,
            &gun,
            v(0.0, 0.0, 0.0),
            [0.0, 0.0],
            AimCm::NONE,
            false,
            7,
        );
        assert_eq!((stop, end), (STOP_NONE, start));
    }

    /// The repository's test scene, and its shapes' ids in the order of their indices (their rank by id).
    fn scene() -> (StaticWorld, Vec<String>) {
        let text = include_str!("../../../content/maps/test-scene.json");
        let Ok(content::bundle::Document::Map(map)) =
            content::bundle::load_file("maps/test-scene.json", text.as_bytes())
        else {
            panic!("the loader takes the test scene");
        };
        let mut ids: Vec<String> = map.shapes.iter().map(|shape| shape.id.clone()).collect();
        ids.sort_unstable();
        (StaticWorld::build(&map).expect("the scene builds"), ids)
    }

    /// The id of the shape that stopped a shot, or "no shape".
    fn stopper(ids: &[String], stop: ShotStop) -> &str {
        match stop {
            ShotStop::Shape(index) => ids[index as usize].as_str(),
            ShotStop::Soldier(_) | ShotStop::Floor | ShotStop::Reach => "no shape",
        }
    }

    /// What a named case is, his feet, his aim, the id of the shape that stops the shot, t by its bits, and
    /// whether the shot stops short.
    type Named = (&'static str, [f32; 3], AimCm, &'static str, u32, bool);

    /// The plan's named cases on the test scene, from his gun's height (the aim line's plan delta, section 8, point
    /// 2): rust-reviewer's measured ones, each with the t its own run of the cast gave, and the two the advisor
    /// agent added with their answers. An answer that differs here goes back to the advisor agent.
    #[rustfmt::skip]
    const NAMED: [Named; 9] = [
        // The aimed point lies under the steep ramp's slope, 2 cm in from its side: on the side he sees.
        ("the steep ramp's edge", [43.29, 0.0, 0.0], cm(4_329, 64, 1_002), "yard_ramp_steep", 0x3f7f_7d30, false),
        // The steep platform's top, 1 cm past the ramp's top edge: the ramp's slope stops the shot 1 cm before it.
        ("the seam", [40.0, 0.0, 12.0], cm(4_501, 150, 1_200), "yard_ramp_steep", 0x3f7f_7578, true),
        ("the aimed shape's other face", [47.0, 0.0, 16.0], cm(4_700, 150, 1_200), "yard_platform_steep", 0x3f00_0000, true),
        ("a box top at a quarter of a degree", [79.0, 0.0, 3.2], cm(-400, 100, 320), "street_cover_wall", 0x3f80_0000, false),
        ("the same, 1 cm in from its far edge", [79.0, 0.0, 3.2], cm(-599, 100, 320), "street_cover_wall", 0x3f80_0000, false),
        ("a box side head-on", [20.0, 0.0, 7.0], cm(3_000, 120, 700), "yard_thin_wall", 0x3f80_0000, false),
        // House B's south roof, 1 cm past the ridge, from the north: the north roof stops the shot.
        ("the ridge", [-3.042_355_8, 0.0, -15.639_034], cm(-412, 430, -549), "street_house_b_roof_north", 0x3f7f_a084, true),
        // The rule's stated limit: the aimed point lies in the plane of roof A's slope, which he sees, and the
        // roof's gable stops the shot 6 m before it. Not short by the rule; the line ends at the stop all the same.
        ("a graze in a roof's own plane", [34.361_42, 0.560_000_06, -8.737_112], cm(-1_200, 370, -684), "street_house_a_roof_north", 0.868_425_13_f32.to_bits(), false),
        // A lifted aim at the gentle ramp's foot, from beyond the side the cursor met: the slope stops the shot.
        ("a lifted aim at a ramp's foot", [35.773_487, 0.0, 9.974_558], cm(4_117, 1, 400), "yard_ramp_gentle", 0.987_959_3_f32.to_bits(), true),
    ];

    #[test]
    fn the_named_cases_on_the_test_scene_give_their_measured_answers() {
        let (world, ids) = scene();
        let rules = his();
        for (what, feet, aim, id, t, short) in NAMED {
            let path = shot_path(
                &world,
                &rules,
                v(feet[0], feet[1], feet[2]),
                EAST,
                aim,
                400.0,
            )
            .expect("a path");
            let ShotStop::Shape(index) = path.stop else {
                panic!("{what}: stopped by {:?}", path.stop);
            };
            assert_eq!(
                (ids[index as usize].as_str(), path.t.to_bits(), path.short),
                (id, t, short),
                "{what}: t {}",
                path.t
            );
        }
    }

    /// What step c can confirm of the plan's other named cases on today's scene: a kept facing is never short; an
    /// aimed point beyond the reach is not short; and the lift's own case (rust-reviewer's read of AIM-THROUGH (a)):
    /// a cursor on the cover wall's face 2 mm above the floor gave the floor's centimetre and a level shot over the
    /// 1 m wall, and now gives the centimetre above it and a shot that meets the face.
    #[test]
    fn the_scene_s_kept_facing_its_reach_and_the_cover_wall_s_foot() {
        let (world, ids) = scene();
        let rules = his();
        let id = |stop| stopper(&ids, stop);
        let path = |feet: [f32; 3], aim, reach| {
            shot_path(
                &world,
                &rules,
                v(feet[0], feet[1], feet[2]),
                EAST,
                aim,
                reach,
            )
            .expect("a path")
        };
        // No aim yet, an aim 2 cm from him and a close one, 28 cm off: along his facing into the thin wall, 30 m on.
        for aim in [AimCm::NONE, cm(2, 0, 900), cm(20, 0, 920)] {
            let kept = path([0.0, 0.0, 9.0], aim, 400.0);
            assert_eq!(
                (kept.aim_case, kept.t, id(kept.stop)),
                (AimCase::Keep, 30.0, "yard_thin_wall")
            );
            assert!(!kept.short && kept.aim_m == kept.stop_m, "{aim:?}");
        }
        // The thin wall's face head-on, with 5 m of reach: the shot ends in the air before the point.
        let far = path([20.0, 0.0, 7.0], cm(3_000, 120, 700), 5.0);
        assert_eq!(
            (far.aim_case, far.stop, far.short),
            (AimCase::Shape, ShotStop::Reach, false)
        );
        assert!(far.t < 1.0);
        // The cover wall's south face, 2 mm above the floor.
        let cursor = aim::aim_point(&world, v(-4.0, 0.002, 10.0), v(0.0, 0.0, -1.0));
        assert_eq!(cursor, Some((cm(-400, 1, 345), aim::AimFrom::Hit)));
        let foot = path([-4.0, 0.0, 9.0], cm(-400, 1, 345), 400.0);
        assert_eq!(
            (foot.aim_case, foot.t.to_bits(), id(foot.stop), foot.short),
            (
                AimCase::Shape,
                1.0_f32.to_bits(),
                "street_cover_wall",
                false
            )
        );
        let level = path([-4.0, 0.0, 9.0], cm(-400, 0, 345), 400.0);
        assert_eq!(
            (level.aim_case, id(level.stop), level.short),
            (AimCase::Floor, "street_house_b", false)
        );
        assert!(level.t > 1.0);
    }

    /// The slope's measure on the scene's own ramps and roofs: from points in a ramp's box a ray straight down meets
    /// that ramp after `above / length`, by bits (the tie of the test above, on the shapes the named cases read).
    #[test]
    fn above_is_the_cast_s_measure_on_every_ramp_of_the_scene() {
        let (world, ids) = scene();
        let mut ramps = 0;
        for (index, shape) in world.solids().iter().enumerate() {
            let Form::Ramp { rises_toward } = shape.form else {
                continue;
            };
            ramps += 1;
            let (axis, _) = rise(rises_toward);
            let length = shape.max[axis] - shape.min[axis];
            for (along, up) in [
                (0.25, 0.2),
                (0.25, 0.9),
                (0.5, 0.6),
                (0.75, 0.2),
                (0.75, 0.9),
            ] {
                // Along the rise, up the box, and the middle of its width.
                let parts: [f32; 3] = [0.5, up, 0.5];
                let from: [f32; 3] = std::array::from_fn(|k| {
                    let part = if k == axis { along } else { parts[k] };
                    shape.min[k] + (shape.max[k] - shape.min[k]) * part
                });
                let measure = above(shape, rises_toward, from).0;
                let after = if measure > 0.0 { measure / length } else { 0.0 };
                let fall = world
                    .cast_ray(v(from[0], from[1], from[2]), v(0.0, -1.0, 0.0), 30.0)
                    .expect("the ray starts in the ramp's box");
                assert_eq!(
                    (fall.shape as usize, fall.t.to_bits()),
                    (index, after.to_bits()),
                    "{} {from:?}",
                    ids[index]
                );
            }
        }
        assert_eq!(ramps, 7);
    }

    /// The millimetre lip (rust-reviewer's fourth case, a made map): a box 4 mm higher than the aimed one, 6 to 26 m
    /// before it, stops the shot 18.4 m before the point. A test of the face's plane alone would hold it.
    #[test]
    fn a_lip_four_millimetres_proud_before_the_aimed_box_is_short() {
        let world = bounded_world(
            [-10.0, 0.0, -10.0],
            [60.0, 10.0, 10.0],
            &[
                block([45.0, 0.0, -1.0], [47.0, 1.35, 1.0]),
                block([20.0, 0.0, -1.0], [40.0, 1.354, 1.0]),
            ],
        );
        let path = shot_path(
            &world,
            &his(),
            v(0.0, 0.0, 0.0),
            EAST,
            cm(4_600, 135, 0),
            400.0,
        )
        .expect("a path");
        assert_eq!(
            (path.stop, path.t.to_bits(), path.short),
            (ShotStop::Shape(1), 0x3f19_99ea, true)
        );
    }

    /// The window wall (his must-fix of 30 November): four boxes along x at z 13 to 13.2, the hole x 65.5 to 66.5
    /// and 0.9 to 2.1 m up, its lintel floating. Each cursor ray comes down as a scripted one does, from 50 m above
    /// and 30 m toward +z of the floor point it is aimed at; he stands 4.83 m south of the wall, on the ground and
    /// 0.55 m up (a step's height: the hole spans both gun heights). rust-reviewer's read measured the hole, the
    /// sill's top, the lintel's top and the level shot into the pier; the cursor on the wall under the sill and on
    /// the pier's face, the dip's height and every t are this test's own run.
    #[test]
    fn the_window_wall_s_named_casts() {
        let (world, ids) = scene();
        let rules = his();
        let cursor = |x: f32, z: f32| {
            aim::aim_point(&world, v(x, 50.0, z + 30.0), v(0.0, -50.0, -30.0)).expect("an aim")
        };
        let path = |feet: [f32; 3], aim| {
            shot_path(
                &world,
                &rules,
                v(feet[0], feet[1], feet[2]),
                EAST,
                aim,
                60.0,
            )
            .expect("a path")
        };
        // The hole's middle, and 10 cm in from each pier: the ray passes the hole and lands on the floor behind the
        // wall, and the shot leaves level through the hole to its reach.
        for (x, whole) in [(65.6_f32, 6_560), (66.0, 6_600), (66.4, 6_640)] {
            assert_eq!(cursor(x, 12.2), (cm(whole, 0, 1_220), aim::AimFrom::Ground));
            for up in [0.0, 0.55] {
                let through = path([x, up, 18.03], cm(whole, 0, 1_220));
                assert_eq!(
                    (through.aim_case, through.direction.y, through.stop),
                    (AimCase::Floor, 0.0, ShotStop::Reach),
                    "{x} from {up}"
                );
                assert!(!through.short && through.t.to_bits() == 0x4124_aa5e);
            }
        }
        // His picture, which the level rule settles: a shot that went to that floor spot itself would dip and stop
        // on the wall under the sill, 0.23 m up.
        let start = shot_start(&rules, v(66.0, 0.0, 18.03));
        let dip = shot_stop(
            &world,
            &Bodies::NONE,
            start,
            v(0.0, -start.y, 12.2 - start.z),
            60.0,
        )
        .expect("a stop");
        assert_eq!(
            (dip.0.to_bits(), stopper(&ids, dip.1)),
            (0x3f54_16d6, "yard_window_sill")
        );
        // A cursor on the wall: what it is on, the floor point its ray is aimed at, the aim it gives, the shape that
        // stops the shot, t by its bits and whether the shot is short. The lintel's top is a face he does not see
        // from below: its south face stops the shot 2.48 m up, 10 cm before the point.
        #[rustfmt::skip]
        let on_the_wall = [
            ("the wall under the sill", [66.0, 12.9], cm(6_600, 50, 1_320), "yard_window_sill", 0x3f80_0000, false),
            ("the sill's top", [66.0, 12.5], cm(6_600, 90, 1_304), "yard_window_sill", 0x3f80_0000, false),
            ("the lintel's top", [66.0, 11.6], cm(6_600, 250, 1_310), "yard_window_lintel", 0x3f7a_cead, true),
            ("the left pier's face", [64.6, 12.2], cm(6_460, 167, 1_320), "yard_window_left", 0x3f80_0000, false),
        ];
        for (what, [x, z], aim, stop, t, short) in on_the_wall {
            assert_eq!(cursor(x, z), (aim, aim::AimFrom::Hit), "{what}");
            for up in [0.0, 0.55] {
                let shot = path([x, up, 18.03], aim);
                assert_eq!(
                    (
                        shot.aim_case,
                        stopper(&ids, shot.stop),
                        shot.t.to_bits(),
                        shot.short
                    ),
                    (AimCase::Shape, stop, t, short),
                    "{what} from {up}"
                );
            }
        }
        // A floor spot behind the left pier: the level shot meets the pier before it.
        let pier = path([64.6, 0.0, 18.03], cm(6_460, 0, 1_220));
        assert_eq!(
            (
                pier.aim_case,
                stopper(&ids, pier.stop),
                pier.t.to_bits(),
                pier.short
            ),
            (AimCase::Floor, "yard_window_left", 0x3f54_16d6, true)
        );
    }

    /// The two walls of his check's last step (the aim line's plan delta, section 6, point 8), each a named cast
    /// before he is asked to look. His resting camera stands 31.19 m east, 24.5 m above and 15.21 m south of his feet
    /// (the camera table: distance 34.7 m, height 24.5 m, turn 64 degrees). From 4 m west of the 2.5 m thin wall its
    /// ray to the floor 1 m east of the wall meets the floor, not the wall, and the level shot to that spot stops at
    /// the wall's west face: short. Beyond the 1 m cover wall a scripted ray meets the floor as well, and the level
    /// shot passes over the wall and the spot: not short.
    #[test]
    fn a_floor_spot_beyond_the_thin_wall_is_short_and_one_beyond_the_cover_wall_is_not() {
        let (world, ids) = scene();
        let rules = his();
        let path = |feet, aim| shot_path(&world, &rules, feet, EAST, aim, 400.0).expect("a path");
        let camera = v(57.19, 24.5, 22.21);
        let ray = v(31.2 - camera.x, -camera.y, 7.0 - camera.z);
        assert_eq!(
            aim::aim_point(&world, camera, ray),
            Some((cm(3_120, 0, 700), aim::AimFrom::Ground))
        );
        let thin = path(v(26.0, 0.0, 7.0), cm(3_120, 0, 700));
        assert_eq!(
            (
                thin.aim_case,
                stopper(&ids, thin.stop),
                thin.t.to_bits(),
                thin.short
            ),
            (AimCase::Floor, "yard_thin_wall", 0x3f44_ec4d, true)
        );
        assert_eq!(
            aim::aim_point(&world, v(-4.0, 50.0, 31.0), v(0.0, -50.0, -30.0)),
            Some((cm(-400, 0, 100), aim::AimFrom::Ground))
        );
        let over = path(v(-4.0, 0.0, 9.0), cm(-400, 0, 100));
        assert_eq!(
            (
                over.aim_case,
                stopper(&ids, over.stop),
                over.t.to_bits(),
                over.short
            ),
            (AimCase::Floor, "street_house_b", 0x3fc9_999a, false)
        );
    }

    /// A cylinder of numbers binary floats hold exactly, standing at x 10.5: radius 0.5, 1.5 m tall, a grace of 0.5.
    const ROUND: [f32; 3] = [0.5, 1.5, 0.5];
    const FEET: V3 = V3::new(10.5, 0.0, 0.0);

    /// The next float away from zero and the next toward it, stepped by the bits (part 7's list of float methods
    /// holds no stepping method; `rules_scan`).
    fn away(x: f32) -> f32 {
        f32::from_bits(x.to_bits() + 1)
    }

    fn toward_zero(x: f32) -> f32 {
        f32::from_bits(x.to_bits() - 1)
    }

    /// The round, its edge and the graze (the advisor agent's pins for the page's copy): a level ray at the cylinder's
    /// axis meets its near side; one that passes at the radius exactly grazes it and meets it there, one a tenth of a
    /// millimetre wider misses; a ray that heads away from it, or that would meet it past the limit, meets nothing; a
    /// start inside it meets it at once; a straight-down ray meets its top inside the round and nothing outside it.
    #[test]
    fn a_ray_meets_the_round_at_its_entry_grazes_its_edge_and_a_start_inside_meets_it_at_once() {
        let met = |start: V3, way: V3, limit: f32| cylinder_t(start, way, FEET, ROUND, limit);
        let east = v(1.0, 0.0, 0.0);
        assert_eq!(met(v(0.0, 1.0, 0.0), east, 400.0), Some(10.0));
        assert_eq!(met(v(0.0, 1.0, 0.5), east, 400.0), Some(10.5));
        assert_eq!(met(v(0.0, 1.0, 0.5001), east, 400.0), None);
        assert_eq!(met(v(0.0, 1.0, 0.0), v(-1.0, 0.0, 0.0), 400.0), None);
        assert_eq!(met(v(0.0, 1.0, 0.0), east, 9.999_999), None);
        assert_eq!(met(v(0.0, 1.0, 0.0), east, 10.0), Some(10.0));
        // Inside: at its axis and at its rim, at its feet and its top.
        for inside in [v(10.5, 1.0, 0.0), v(11.0, 0.0, 0.0), v(10.5, 1.5, 0.0)] {
            assert_eq!(met(inside, east, 400.0), Some(0.0), "{inside:?}");
            assert_eq!(
                met(inside, v(0.0, -1.0, 0.0), 400.0),
                Some(0.0),
                "{inside:?}"
            );
        }
        // Straight down from 5 m: the top at 1.5 m, 3.5 m below, inside the round; nothing beside it.
        let down = v(0.0, -1.0, 0.0);
        assert_eq!(met(v(10.5, 5.0, 0.25), down, 400.0), Some(3.5));
        assert_eq!(met(v(10.5, 5.0, 0.6), down, 400.0), None);
        // Up from below the feet: the bottom, from below.
        assert_eq!(met(v(10.5, -2.0, 0.0), v(0.0, 1.0, 0.0), 400.0), Some(2.0));
    }

    /// A slanted shot beside the round by the two roundings of an aim meets it where it passes nearest, and by more than
    /// `GRAZE` misses; a level shot and a cursor's ray (no grace) get none of it.
    #[test]
    fn a_slanted_shot_a_rounding_beside_the_round_meets_it_at_its_nearest() {
        let met = |z: f32, y: f32, grace: f32| {
            let round = [ROUND[0], ROUND[1], grace];
            cylinder_t(v(0.0, 1.0, z), v(1.0, y, 0.0), FEET, round, 400.0)
        };
        for beside in [0.514, -0.514] {
            assert_eq!(met(beside, -0.025, 0.5), Some(10.5));
            assert_eq!(met(beside, 0.0, 0.5), None);
            assert_eq!(met(beside, -0.025, 0.0), None);
        }
        assert_eq!(met(0.516, -0.025, 0.5), None);
    }

    /// The grace (the advisor agent's condition 13): a level ray, its y exactly 0, meets the cylinder up to the grace
    /// above its top and below its feet, and a float past either misses; a slanted ray meets it as it stands, so one
    /// that crosses its round a little above the top misses whatever the grace, as does a shot aimed at a shape's
    /// point that is not at the gun's height.
    #[test]
    fn only_a_level_ray_meets_the_cylinder_within_the_grace_above_and_below_it() {
        let met = |start: V3, way: V3| cylinder_t(start, way, FEET, ROUND, 400.0);
        let east = v(1.0, 0.0, 0.0);
        assert_eq!(met(v(0.0, 2.0, 0.0), east), Some(10.0));
        assert_eq!(met(v(0.0, away(2.0), 0.0), east), None);
        assert_eq!(met(v(0.0, -0.5, 0.0), east), Some(10.0));
        assert_eq!(met(v(0.0, away(-0.5), 0.0), east), None);
        // Slanted: down 2.5 cm a metre, crossing the round at 10 m 1.75 m up (over the top, under the grace), and
        // meeting the top's plane only past its far side: nothing. The same ray lower meets the side.
        let slant = v(1.0, -0.025, 0.0);
        assert_eq!(met(v(0.0, 2.0, 0.0), slant), None);
        let side = met(v(0.0, 1.0, 0.0), slant).expect("the side, lower");
        assert_eq!(side, 10.0);
        // Up a little, crossing the round 0.25 m under the feet: no grace for a slanted ray.
        assert_eq!(met(v(0.0, -0.5, 0.0), v(1.0, 0.025, 0.0)), None);
    }

    /// One soldier row standing at `feet`: occupied, alive, standing.
    fn standing(feet: V3) -> Soldier {
        Soldier {
            flags: OCCUPIED | ALIVE,
            position: feet,
            ..Soldier::EMPTY
        }
    }

    /// The one rule for which bodies count (the advisor agent's condition 14): not the shooter's own, a soldier
    /// there, and alive.
    #[test]
    fn a_body_counts_unless_it_is_the_shooter_s_own_empty_or_felled() {
        let alive = standing(FEET);
        assert!(counts(&alive, 1, 0));
        assert!(!counts(&alive, 0, 0));
        assert!(!counts(&Soldier::EMPTY, 1, 0));
        let felled = Soldier {
            flags: OCCUPIED,
            ..alive
        };
        assert!(!counts(&felled, 1, 0));
        // A shot from inside his own cylinder meets nobody; the same from another's meets him at once.
        let rows = [standing(FEET), Soldier::EMPTY];
        let bodies = |shooter| Bodies {
            rows: &rows,
            shooter,
            radius: 0.5,
            height: 1.5,
            grace: 0.5,
        };
        let from_inside = (v(10.5, 1.0, 0.0), v(1.0, 0.0, 0.0), 400.0);
        assert_eq!(
            bodies(0).first(from_inside.0, from_inside.1, from_inside.2),
            None
        );
        assert_eq!(
            bodies(1).first(from_inside.0, from_inside.1, from_inside.2),
            Some((0.0, 0))
        );
    }

    /// The order at one `t` (the advisor agent's condition 14): a shape before a body, a body before the floor and
    /// before the reach, and of two bodies the lower slot. Each case is built so the two meet at exactly `t` 10.
    #[test]
    fn at_one_t_a_shape_comes_before_a_body_a_body_before_the_floor_and_the_reach_and_the_lower_slot_first()
     {
        let world = bounded_world(
            [-20.0, 0.0, -20.0],
            [50.0, 20.0, 20.0],
            &[block([10.0, 0.0, -2.0], [10.25, 3.0, -1.0])],
        );
        let rows = [
            Soldier::EMPTY,
            standing(FEET),
            standing(FEET),
            standing(v(10.5, 0.0, -1.5)),
        ];
        let bodies = Bodies {
            rows: &rows,
            shooter: 0,
            radius: 0.5,
            height: 1.5,
            grace: 0.5,
        };
        let east = v(1.0, 0.0, 0.0);
        // Two bodies at one spot: the lower slot.
        assert_eq!(
            shot_stop(&world, &bodies, v(0.0, 1.0, 0.0), east, 400.0),
            Some((10.0, ShotStop::Soldier(1)))
        );
        // A body and the wall's face at x 10, met at one t: the wall.
        assert_eq!(
            shot_stop(&world, &bodies, v(0.0, 1.0, -1.5), east, 400.0),
            Some((10.0, ShotStop::Shape(0)))
        );
        // A body and the end of the reach at one t: the body.
        assert_eq!(
            shot_stop(&world, &bodies, v(0.0, 1.0, 0.0), east, 10.0),
            Some((10.0, ShotStop::Soldier(1)))
        );
        // Down a tenth a metre from 1 m: the floor at t 10 and the body's side at its feet at t 10: the body.
        let down = v(1.0, -0.1, 0.0);
        assert_eq!(
            shot_stop(&world, &Bodies::NONE, v(0.0, 1.0, 0.0), down, 400.0),
            Some((10.0, ShotStop::Floor))
        );
        assert_eq!(
            shot_stop(&world, &bodies, v(0.0, 1.0, 0.0), down, 400.0),
            Some((10.0, ShotStop::Soldier(1)))
        );
        // A felled body is no body: the shot runs on to the reach.
        let felled = [
            Soldier::EMPTY,
            Soldier {
                flags: OCCUPIED,
                ..standing(FEET)
            },
        ];
        let gone = Bodies {
            rows: &felled,
            ..bodies
        };
        assert_eq!(
            shot_stop(&world, &gone, v(0.0, 1.0, 0.0), east, 400.0),
            Some((400.0, ShotStop::Reach))
        );
    }

    /// The falloff by the old game's curve (the advisor agent's condition 12), on his SMG (8 points, full to 15 m,
    /// a fifth at 35 m): 800 hundredths at 15 m and under, 480 at 25 m, 160 at 35 m and past it, each edge from both
    /// sides; a distance that is no number does none. Twelve full hits leave 400 of his dummy's 10,000 and the
    /// thirteenth fells it. A falloff that starts where it ends drops at once.
    #[test]
    fn a_hit_does_the_gun_s_damage_times_the_falloff_s_share_in_whole_hundredths() {
        let smg = crate::weapon::SMG;
        let at = |distance: f32| damage_at(&smg, distance, 1.0);
        assert_eq!([at(0.0), at(10.0), at(15.0)], [800; 3]);
        assert_eq!(at(away(15.0)), 800);
        assert_eq!([at(20.0), at(25.0), at(30.0)], [640, 480, 320]);
        assert_eq!(at(toward_zero(35.0)), 160);
        assert_eq!([at(35.0), at(55.0), at(1000.0)], [160; 3]);
        assert_eq!(at(f32::NAN), 0);
        let mut health: u16 = 10_000;
        for hit in 1..=13 {
            health = health.saturating_sub(at(10.0));
            assert_eq!(health == 0, hit == 13, "hit {hit}");
            if hit == 12 {
                assert_eq!(health, 400);
            }
        }
        let cliff = crate::weapon::Gun {
            falloff_start: 20.0,
            falloff_end: 20.0,
            ..smg
        };
        assert_eq!(
            [20.0, away(20.0)].map(|distance| damage_at(&cliff, distance, 1.0)),
            [800, 160]
        );
    }

    /// The part's three steps in their order, on his table (the head from 1.6 m, the legs under 0.45 m): the aim's height
    /// before all else, then a level shot is a body hit, then the height it went in at; each border a hair to both sides;
    /// and which stops are a soldier's.
    #[test]
    fn a_part_is_the_aim_s_then_a_level_shot_s_body_then_the_entry_s() {
        let rules = his();
        let part = |aimed_up, level, met_up| body_part(&rules, aimed_up, level, met_up);
        for (up, kind) in [
            (away(1.6), STOP_HEAD),
            (1.6, STOP_HEAD),
            (toward_zero(1.6), STOP_SOLDIER),
            (0.45, STOP_SOLDIER),
            (toward_zero(0.45), STOP_LEGS),
            (-0.1, STOP_LEGS),
        ] {
            for level in [false, true] {
                assert_eq!(part(Some(up), level, 1.0), kind, "aimed {up}");
            }
            assert_eq!(part(None, false, up), kind, "met {up}");
            assert_eq!(part(None, true, up), STOP_SOLDIER, "level at {up}");
        }
        let soldiers: Vec<u8> = (0..=u8::MAX)
            .filter(|stop| stop_is_soldier(*stop))
            .collect();
        assert_eq!(soldiers, [STOP_SOLDIER, STOP_HEAD, STOP_LEGS]);
        let times: Vec<f32> = soldiers
            .iter()
            .map(|stop| rules.part_times(&crate::weapon::SMG, *stop))
            .collect();
        assert_eq!(times, [1.0, 2.6, 0.65]);
    }

    /// More than a count holds is the most it holds: a gun of 253 points does a head 655.35, where 657.8 would be no
    /// count and once was no damage at all. A distance that is no number still does none, on any part.
    #[test]
    fn a_hit_past_what_a_count_holds_does_the_most_it_holds() {
        let gun = |damage| crate::weapon::Gun {
            damage,
            ..crate::weapon::SMG
        };
        assert_eq!(damage_at(&gun(253.0), 5.0, 2.6), u16::MAX);
        assert_eq!(damage_at(&gun(252.0), 5.0, 2.6), 65_520);
        assert_eq!(damage_at(&gun(655.35), 5.0, 1.0), u16::MAX);
        assert_eq!(damage_at(&gun(655.35), 5.0, 10.0), u16::MAX);
        for times in [0.65, 1.0, 2.6, 10.0] {
            assert_eq!(damage_at(&gun(655.35), f32::NAN, times), 0, "{times}");
        }
    }

    /// The line meets bodies (the advisor agent's condition 16): on his table (a 0.3 m round, 1.8 m tall), a body
    /// 10 m east before the floor spot he aims at stops his line short, red, as a wall in the way does; aimed at that
    /// body's round itself, the line ends on it and is not short; past the body when it has fallen, the line runs on to
    /// the floor spot.
    #[test]
    fn a_body_before_the_aimed_point_stops_the_line_short_and_one_aimed_at_ends_it() {
        let world = bounded_world([-20.0, 0.0, -20.0], [50.0, 20.0, 20.0], &[]);
        let rules = his();
        let rows = [standing(v(0.0, 0.0, 0.0)), standing(v(10.0, 0.0, 0.0))];
        let bodies = Bodies::of(&rows, 0, &rules);
        let path = |bodies: &Bodies<'_>, aim| {
            super::shot_path(&world, bodies, &rules, v(0.0, 0.0, 0.0), EAST, aim, 400.0)
                .expect("a path")
        };
        let behind = path(&bodies, cm(2_000, 0, 0));
        assert_eq!(
            (behind.aim_case, behind.stop, behind.short),
            (AimCase::Floor, ShotStop::Soldier(1), true)
        );
        let on = path(&bodies, cm(970, 100, 0));
        assert_eq!(
            (on.aim_case, on.stop, on.short),
            (AimCase::Shape, ShotStop::Soldier(1), false)
        );
        let fallen = [
            rows[0],
            Soldier {
                flags: OCCUPIED,
                ..rows[1]
            },
        ];
        let past = path(&Bodies::of(&fallen, 0, &rules), cm(2_000, 0, 0));
        assert_eq!((past.stop, past.short), (ShotStop::Reach, false));
    }

    /// NC-6's face test (the advisor agent's condition 20): a face from wherever it is seen. A wall's top the camera
    /// sees is a face, though his gun's shot from below it does not see it (`on_shape` says no); a ramp's slope and
    /// its high end are faces; its box top is none; a point a centimetre off a face, past the hold, is on none.
    #[test]
    fn a_face_is_a_face_from_wherever_it_is_seen() {
        let wall = solid([10.0, 0.0, -2.0], [10.5, 3.0, 2.0], Form::Box);
        let top = v(10.25, 3.0, 0.0);
        assert!(on_face(&wall, top));
        assert!(!on_shape(&wall, v(0.0, 1.36, 0.0), top));
        assert!(on_face(&wall, v(10.0, 1.5, 0.5)));
        assert!(!on_face(&wall, v(10.25, 3.01, 0.0)));
        assert!(!on_face(&wall, v(9.99, 1.5, 0.5)));
        assert!(
            !on_face(&wall, v(10.25, 1.5, 0.0)),
            "inside, far from every face"
        );
        let up = Form::Ramp {
            rises_toward: Toward::PlusX,
        };
        let slope = solid([20.0, 0.0, -2.0], [24.0, 1.0, 2.0], up);
        assert!(on_face(&slope, v(22.0, 0.5, 0.0)));
        assert!(on_face(&slope, v(24.0, 0.5, 0.0)), "its high end");
        assert!(
            !on_face(&slope, v(22.0, 1.0, 0.0)),
            "its box top, over the slope"
        );
        assert!(
            !on_face(&slope, v(22.0, 0.52, 0.0)),
            "two centimetres over the slope"
        );
    }
}
