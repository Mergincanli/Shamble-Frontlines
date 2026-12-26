//! The aim as the simulation holds it: the world point a player aims at, in whole centimetres, as the command carries
//! it (protocol's `AimPoint`; ADR 0001 part 5). The point's metres are its centimetres over 100. And the rule that
//! makes one from a cursor's ray ([`aim_point`]): it lives here, in the simulation, because the point it gives is
//! replayed and, once a soldier faces it, hashed, so the float rules this crate is scanned for hold its arithmetic.

use crate::collision::{RAY_REACH, StaticWorld};
use crate::rules::Rules;
use crate::shot::{self, Bodies, Stood};
use crate::soldiers::Soldier;
use crate::vec::V3;

/// A world point in whole centimetres: x and z across the map, y up.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AimCm {
    pub x: i16,
    pub y: u16,
    pub z: i16,
}

impl AimCm {
    /// No aim yet: the held aim of a soldier no command has aimed. Its x is the type's least, a point outside every
    /// map's bounds, which a command's real aim never is, so a command that carries it leaves the held aim as it was.
    pub const NONE: Self = Self {
        x: i16::MIN,
        y: 0,
        z: 0,
    };
}

/// How far along a ray a shape counts as aimed at, in metres: the old game's reach for its cursor ray (its
/// `raycaster.far`). A code number of the old game, like its 2 cm facing rule, and no value of Mustafa's Export.
pub const AIM_REACH_M: f32 = 400.0;

/// An aim this close to him across the map, or closer, leaves his facing as it is.
pub const FACING_NEAR: f32 = 0.02;

/// What an aim point lies on.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AimFrom {
    /// The first shape the ray meets within [`AIM_REACH_M`].
    Hit,
    /// A soldier's body (his cylinder), met before any shape within the reach (`shot::Bodies`).
    Body,
    /// The map's floor, where the ray comes down through it.
    Ground,
}

/// Metres as whole centimetres: the nearest one, a half going away from zero. Written as the cut toward zero and one
/// comparison, because the standard library's rounding would bring a maths routine into the players' file, where
/// the cut is one instruction; it is as exact: below 2^23 the part cut off is itself a float, so the comparison with
/// a half sees the true remainder, and from there on every float is whole. A number beyond `i32` becomes its nearest
/// end (the clamp into the map's box follows it); one that is not finite gives nothing, because a cast would turn it
/// into 0, a real point in the middle of a map.
pub(crate) fn whole_cm(metres: f32) -> Option<i32> {
    metres.is_finite().then(|| nearest(metres * 100.0))
}

/// The nearest whole number, a half going away from zero (`whole_cm`).
pub(crate) fn nearest(scaled: f32) -> i32 {
    let whole = scaled.trunc();
    let nearest = if (scaled - whole).abs() >= 0.5 {
        whole + 1.0_f32.copysign(scaled)
    } else {
        whole
    };
    nearest as i32
}

/// The point a cursor's ray aims at, and what it lies on: the first shape or body the ray meets within
/// [`AIM_REACH_M`] of its origin (a body among `bodies`, as they stand: the aimer's own left out; at one `t` the shape),
/// else the point where it comes down through the map's floor (the bounds' lower y; the old game's ground
/// plane, which had no reach either), else nothing. `direction` need not have length 1: the reach is in metres
/// whatever its length, down to a length of 400 / [`RAY_REACH`] metres (25/65,536 m, about 0.4 mm). A shorter one is
/// no direction: the cast counts its limit in multiples of the direction and holds it to [`RAY_REACH`], so it could
/// not look 400 m along it.
///
/// The point is in whole centimetres inside the map's box ([`StaticWorld::bounds_cm`]): each part is rounded
/// (`whole_cm`) and then held to the box by whole-number comparisons, so a crossing far outside the map lands on the
/// box's face. A point on the floor takes the box's lower y itself, never a rounding of the crossing's height, so it
/// lies on the floor to the bit. A point on a shape or a body never takes that y: one met within half a centimetre
/// above the floor would round onto it, and is lifted to the centimetre above (where the box has one), so that the
/// floor's y says "the ray met nothing standing" ([`on_floor`]). Nothing comes back for a ray that meets neither (one
/// to the sky, one level with the ground, one from below the floor, one with no direction or too short a one), for a
/// ray with a number beyond the cast's own reach ([`RAY_REACH`]; a number that is not finite included), for a
/// crossing that is not finite, or on a world with no box, where no aim is held. It never gives "no aim yet"
/// ([`AimCm::NONE`]): that x lies outside every box. It allocates nothing.
#[must_use]
pub fn aim_point(
    world: &StaticWorld,
    bodies: &Bodies<'_>,
    origin: V3,
    direction: V3,
) -> Option<(AimCm, AimFrom)> {
    aim_seen(world, bodies, &[], origin, direction)
}

/// [`aim_point`] for bodies `seen` where a frame drew them, a little in the past (ADR 0001 part 5; MOVING-AIM (a)): a
/// point the ray meets on one of them goes along with that body to where it stands in `now`, the soldiers' rows by
/// slot, before it is rounded, so the aim lies on the body as the room holds it. A point on anything else stays, and
/// so does one on a body `now` has no row for. The part that moves it goes when the room rewinds the bodies to what he
/// saw (Slice 3); the cast among them as they were drawn stays.
#[must_use]
pub fn aim_seen(
    world: &StaticWorld,
    seen: &Bodies<'_>,
    now: &[Soldier],
    origin: V3,
    direction: V3,
) -> Option<(AimCm, AimFrom)> {
    let [low, high] = world.bounds_cm()?;
    // A ray the cast would not look along (a number beyond its reach, or none at all) is no ray here either: no
    // shape would be found on it, so its floor crossing is not taken. Written out, so that a NaN fails it as well.
    let (from, way) = (origin.to_array(), direction.to_array());
    let within = |part: &f32| -RAY_REACH <= *part && *part <= RAY_REACH;
    if !from.iter().chain(&way).all(within) {
        return None;
    }
    // The cast counts its limit in multiples of the direction, so the reach in metres goes over the direction's
    // length. A direction so short that the cast's own limit could not hold that many is no direction, for the
    // floor's crossing as well: behind a shape the cast did not reach, the floor is not what he aims at. Asked as
    // "does it fit", so that no length at all, and a length that is no number, fail it too.
    let reach = AIM_REACH_M / direction.length_sq().sqrt();
    let fits = reach <= RAY_REACH;
    if !fits {
        return None;
    }
    // The first shape and the first body: the nearer, and at one `t` the shape (`shot::shot_stop`'s order).
    let shape = world.cast_ray(origin, direction, reach).map(|hit| hit.t);
    let still = V3::new(0.0, 0.0, 0.0);
    let met = match (shape, seen.first(origin, direction, reach)) {
        (Some(shape), Some((body, _))) if shape <= body => Some((shape, AimFrom::Hit, still)),
        (_, Some((body, slot))) => Some((body, AimFrom::Body, seen.way_to(now, slot))),
        (Some(shape), None) => Some((shape, AimFrom::Hit, still)),
        (None, None) => None,
    };
    let (at, from) = if let Some((t, from, way)) = met {
        let point = origin + direction.scale(t) + way;
        (
            [whole_cm(point.x)?, whole_cm(point.y)?, whole_cm(point.z)?],
            from,
        )
    } else {
        let floor = world.floor_y();
        // Written so that a height or a direction that is no number fails it as well.
        if !(direction.y < 0.0 && origin.y > floor) {
            return None;
        }
        let t = (floor - origin.y) / direction.y;
        let across = |from: f32, rate: f32| whole_cm(from + rate * t);
        (
            [
                across(origin.x, direction.x)?,
                low[1],
                across(origin.z, direction.z)?,
            ],
            AimFrom::Ground,
        )
    };
    let held = |axis: usize| {
        if at[axis] < low[axis] {
            low[axis]
        } else if at[axis] > high[axis] {
            high[axis]
        } else {
            at[axis]
        }
    };
    // The lift: a point on a shape or a body at the floor's own centimetre goes one up, where the box holds that
    // centimetre.
    let y = match from {
        AimFrom::Hit | AimFrom::Body if held(1) == low[1] && low[1] < high[1] => low[1] + 1,
        _ => held(1),
    };
    // The box lies inside the aim's reach, so each part fits its field.
    let aim = AimCm {
        x: i16::try_from(held(0)).ok()?,
        y: u16::try_from(y).ok()?,
        z: i16::try_from(held(2)).ok()?,
    };
    Some((aim, from))
}

/// Whether an aim is a spot on the map's floor: an aim the map's box holds ([`StaticWorld::holds_cm`]) whose y is the
/// box's lower y, which [`aim_point`] gives to a ray that met no shape and to no other. Page and server tell it from
/// the aim alone, so a command needs no word for it. Never for "no aim yet", whose y is 0 like many a floor's, and
/// never on a world with no box: neither is an aim a map holds.
#[must_use]
pub fn on_floor(world: &StaticWorld, aim: AimCm) -> bool {
    world.holds_cm(aim)
        && world
            .bounds_cm()
            .is_some_and(|[low, _]| i32::from(aim.y) == low[1])
}

/// Whether an aim lies on something a cursor's ray can meet (NC-6, the room's check of each command's aim: the advisor
/// agent's condition 20): the map's floor ([`on_floor`]), a face of one of its shapes from wherever it is seen
/// ([`shot::on_face`]; never "the start sees the face", which would refuse a wall's top the camera sees), or a body
/// among `bodies` (`shot::Bodies::any_holds`, each with its own hold). "No aim yet" lies on nothing: the room asks
/// this only of a real aim.
#[must_use]
pub fn lies_on(world: &StaticWorld, bodies: &Bodies<'_>, aim: AimCm) -> bool {
    aim != AimCm::NONE && (on_world(world, aim) || bodies.any_holds(point_of(aim)))
}

/// A real aim's point, in metres; nothing for no aim yet or a spot on the map's floor, which a shot flies level over.
pub(crate) fn point_aimed_at(world: &StaticWorld, aim: AimCm) -> Option<V3> {
    (aim != AimCm::NONE && !on_floor(world, aim)).then(|| point_of(aim))
}

/// A real aim's point, in metres.
fn point_of(aim: AimCm) -> V3 {
    V3::new(
        f32::from(aim.x) / 100.0,
        f32::from(aim.y) / 100.0,
        f32::from(aim.z) / 100.0,
    )
}

/// Whether a real aim lies on something that never moves: the map's floor, or a face of one of its shapes.
fn on_world(world: &StaticWorld, aim: AimCm) -> bool {
    if on_floor(world, aim) {
        return true;
    }
    let point = point_of(aim);
    // A shape met within half a centimetre of the floor was lifted a centimetre (`aim_point`): a ramp's slope at its
    // foot, or a box under a centimetre tall, lies under the lift. So a lifted aim is also asked at the floor's own
    // height, as a shot from straight above sees it, which sees no bottom face (the review's NC-1 and RR-1).
    let lifted = world
        .bounds_cm()
        .is_some_and(|[low, _]| i32::from(aim.y) == low[1] + 1);
    let floor = V3::new(point.x, world.floor_y(), point.z);
    let over = V3::new(point.x, world.floor_y() + 1.0, point.z);
    world
        .solids()
        .iter()
        .any(|shape| shot::on_face(shape, point) || (lifted && shot::on_shape(shape, over, floor)))
}

/// The aim of a shot that leaves once the tick has moved everyone (MOVING-AIM (a), a default for his veto): a spot
/// on a body goes where the tick took that body, so a shot at a soldier who walks meets the spot he aimed at and not
/// the air it left. `began` says where each living soldier stood as the tick began, and `bodies` are the ones a shot
/// of his can meet now. The way is taken in whole centimetres, so a body at rest changes no bit.
///
/// It stays as it is with no aim yet, on the map's floor or on a face of a shape, also where a body stands against
/// it (a wall does not walk), and on a body that is gone by now or stood again in this tick. A moved aim is held to
/// the map's box and never takes the floor's own centimetre, which would turn it into a level shot ([`on_floor`]).
///
/// It goes when the room rewinds the bodies to what he saw (Slice 3).
pub(crate) fn carried(
    world: &StaticWorld,
    began: &Stood,
    bodies: &Bodies<'_>,
    aim: AimCm,
) -> AimCm {
    let Some([low, high]) = world.bounds_cm() else {
        return aim;
    };
    if aim == AimCm::NONE || on_world(world, aim) {
        return aim;
    }
    let Some(way) = bodies.taken(began, point_of(aim)) else {
        return aim;
    };
    let lowest = i32::min(low[1].saturating_add(1), high[1]);
    let held = |at: i32, way: f32, low: i32, high: i32| {
        i32::clamp(at.saturating_add(nearest(way * 100.0)), low, high)
    };
    let x = held(i32::from(aim.x), way.x, low[0], high[0]);
    let y = held(i32::from(aim.y), way.y, lowest, high[1]);
    let z = held(i32::from(aim.z), way.z, low[2], high[2]);
    // The box lies inside the aim's reach, so each part fits its field.
    match (i16::try_from(x), u16::try_from(y), i16::try_from(z)) {
        (Ok(x), Ok(y), Ok(z)) => AimCm { x, y, z },
        _ => aim,
    }
}

/// The way across the map from his centre (x, z) to an aim that turns him, and its length; nothing where he keeps his
/// facing: with no aim yet, with an aim within [`FACING_NEAR`] of him, and with an aim close to him, nearer than the
/// rules' `aim_dead_zone` (Mustafa's AIM-CLOSE-WHERE (b): his Export's 0.3 m; an aim at that very distance turns
/// him). The aim itself is kept as the command gave it: only its use waits. The one question his facing and his
/// shot both ask, so that the two never disagree at an edge.
pub(crate) fn turn(rules: &Rules, centre: [f32; 2], aim: AimCm) -> Option<([f32; 2], f32)> {
    if aim == AimCm::NONE {
        return None;
    }
    let (ax, az) = (f32::from(aim.x) / 100.0, f32::from(aim.z) / 100.0);
    let (dx, dz) = (ax - centre[0], az - centre[1]);
    let distance = (dx * dx + dz * dz).sqrt();
    // Both asked as "does it turn", so that a distance that is no number keeps.
    (distance > FACING_NEAR && distance >= rules.aim_dead_zone).then_some(([dx, dz], distance))
}

/// His facing with this aim held: toward it across the map, or as it was where he keeps it ([`turn`]).
#[must_use]
pub fn facing_toward(rules: &Rules, centre: [f32; 2], facing: [f32; 2], aim: AimCm) -> [f32; 2] {
    turn(rules, centre, aim).map_or(facing, |([dx, dz], distance)| {
        [dx / distance, dz / distance]
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::movement_yard::{block, bounded_world, his, ramp};

    /// The aim on a world with no body, as every test of before the dummy has it.
    fn aim_point(world: &StaticWorld, origin: V3, direction: V3) -> Option<(AimCm, AimFrom)> {
        super::aim_point(world, &Bodies::NONE, origin, direction)
    }

    const fn v(x: f32, y: f32, z: f32) -> V3 {
        V3::new(x, y, z)
    }

    const fn cm(x: i16, y: u16, z: i16) -> AimCm {
        AimCm { x, y, z }
    }

    /// The test scene's bounds with a 0.55 m step in the yard and nothing else.
    fn step_scene() -> StaticWorld {
        bounded_world(
            [-32.0, 0.0, -24.0],
            [80.0, 20.0, 24.0],
            &[block([2.0, 0.0, 2.0], [4.0, 0.55, 4.0])],
        )
    }

    #[test]
    fn a_ray_onto_a_shape_gives_its_point_and_a_ray_past_it_the_floor_s() {
        let scene = step_scene();
        // Straight down onto the step's top, and slanted onto it: 0.55 m is 55 cm, though 0.55 x 100 is not 55 to
        // the last bit.
        let down = aim_point(&scene, v(3.0, 10.0, 3.0), v(0.0, -1.0, 0.0));
        assert_eq!(down, Some((cm(300, 55, 300), AimFrom::Hit)));
        let slanted = aim_point(&scene, v(3.0, 10.55, -7.5), v(0.0, -1.0, 1.0));
        assert_eq!(slanted, Some((cm(300, 55, 250), AimFrom::Hit)));
        // Onto its side from the yard: the face at x 2, at the ray's own height.
        let side = aim_point(&scene, v(-3.0, 0.25, 3.0), v(4.0, 0.0, 0.0));
        assert_eq!(side, Some((cm(200, 25, 300), AimFrom::Hit)));
        // Past the step: the floor, at the crossing.
        let past = aim_point(&scene, v(10.0, 10.0, 3.0), v(1.0, -2.0, -0.5));
        assert_eq!(past, Some((cm(1_500, 0, 50), AimFrom::Ground)));
    }

    /// Netcode-architect's T3: the fallback crosses the floor, the bounds' lower y, and not the plane y = 0 (the old
    /// design). On the raised map the plane at 0 would be crossed 2 m farther on, at z 2.
    #[test]
    fn a_ray_that_meets_no_shape_ends_on_the_map_s_floor_wherever_the_floor_is() {
        let raised = bounded_world([-10.0, 2.0, -30.0], [10.0, 30.0, 30.0], &[]);
        let level = bounded_world([-10.0, 0.0, -30.0], [10.0, 30.0, 30.0], &[]);
        let slope = v(0.0, -1.0, 1.0);
        assert_eq!(
            aim_point(&raised, v(0.0, 22.0, -20.0), slope),
            Some((cm(0, 200, 0), AimFrom::Ground))
        );
        assert_eq!(
            aim_point(&level, v(0.0, 20.0, -20.0), slope),
            Some((cm(0, 0, 0), AimFrom::Ground))
        );
        // From below the floor, and from on it, a ray gives no point, whichever way it goes.
        for from in [1.0, 2.0] {
            for way in [slope, v(0.0, 1.0, 1.0)] {
                assert_eq!(
                    aim_point(&raised, v(0.0, from, -20.0), way),
                    None,
                    "{from} {way:?}"
                );
            }
        }
    }

    #[test]
    fn a_ray_to_the_sky_one_level_with_the_ground_and_one_with_no_direction_give_no_point() {
        let scene = step_scene();
        let eye = v(10.0, 10.0, 3.0);
        for way in [
            v(0.0, 1.0, 0.0),
            v(1.0, 0.25, 0.0),
            v(1.0, 0.0, 0.0),
            v(0.0, 0.0, -3.0),
            v(0.0, 0.0, 0.0),
            v(-0.0, -0.0, 0.0),
        ] {
            assert_eq!(aim_point(&scene, eye, way), None, "{way:?}");
        }
    }

    /// The reach is 400 m along the ray whatever the direction's length (the cast's own limit counts in multiples of
    /// the direction): a wall 399.5 m away is aimed at, one 400.5 m away is not. A level ray past the reach gives no
    /// point; one that comes down ends on the floor, which has no reach.
    #[test]
    fn a_shape_is_aimed_at_within_400_metres_whatever_the_direction_s_length() {
        let wide = bounded_world(
            [-320.0, 0.0, -10.0],
            [320.0, 60.0, 10.0],
            &[block([200.0, 0.0, -5.0], [201.0, 50.0, 5.0])],
        );
        for length in [0.5, 1.0, 2.0, 400.0, 1.0e-3] {
            let level = v(length, 0.0, 0.0);
            assert_eq!(
                aim_point(&wide, v(-199.5, 10.0, 0.0), level),
                Some((cm(20_000, 1_000, 0), AimFrom::Hit)),
                "{length}"
            );
            assert_eq!(
                aim_point(&wide, v(-200.5, 10.0, 0.0), level),
                None,
                "{length}"
            );
        }
        // Down at 1 in 20 from 401 m before the wall: the wall is past the reach, and the floor is crossed 600 m on,
        // beyond the map, so the point is the box's far face.
        let down = aim_point(&wide, v(-201.0, 30.0, 0.0), v(2.0, -0.1, 0.0));
        assert_eq!(down, Some((cm(32_000, 0, 0), AimFrom::Ground)));
        // The shortest direction that still reaches 400 m is 25/65,536 m long (400 over it is the cast's own limit,
        // 2^20, exactly): with it the wall is aimed at; one float shorter is no direction, toward the wall and down
        // onto the floor alike (a cast of it would stop short of the wall, and the floor behind the wall is not
        // what he aims at).
        let shortest = 25.0 / 65_536.0;
        assert_eq!((AIM_REACH_M / shortest).to_bits(), RAY_REACH.to_bits());
        let shorter = f32::from_bits(shortest.to_bits() - 1);
        let eye = v(-199.5, 10.0, 0.0);
        assert_eq!(
            aim_point(&wide, eye, v(shortest, 0.0, 0.0)),
            Some((cm(20_000, 1_000, 0), AimFrom::Hit))
        );
        assert_eq!(
            aim_point(&wide, eye, v(0.0, -shortest, 0.0)),
            Some((cm(-19_950, 0, 0), AimFrom::Ground))
        );
        for too_short in [shorter, 1.0e-4, f32::MIN_POSITIVE] {
            assert_eq!(
                aim_point(&wide, eye, v(too_short, 0.0, 0.0)),
                None,
                "{too_short}"
            );
            assert_eq!(
                aim_point(&wide, eye, v(0.0, -too_short, 0.0)),
                None,
                "{too_short}"
            );
            // Down toward the wall at 1 in 40, three quarters as long (the slant makes a direction a little longer
            // than its x): without the rule the floor behind the wall would be the answer.
            let slanted = v(0.75 * too_short, -0.75 * too_short / 40.0, 0.0);
            assert_eq!(aim_point(&wide, eye, slanted), None, "{too_short}");
        }
    }

    /// A half centimetre goes away from zero, on both signs, for a point on the floor and for one on a shape.
    #[test]
    fn a_half_centimetre_rounds_away_from_zero() {
        let scene = bounded_world(
            [-32.0, 0.0, -24.0],
            [80.0, 20.0, 24.0],
            &[block([-1.0, 0.0, -1.0], [1.0, 0.375, 1.0])],
        );
        let straight = v(0.0, -1.0, 0.0);
        // 0.125 m is 12.5 cm and 0.375 m is 37.5 cm, both exact in `f32`.
        assert_eq!(
            aim_point(&scene, v(0.125, 5.0, -0.125), straight),
            Some((cm(13, 38, -13), AimFrom::Hit))
        );
        assert_eq!(
            aim_point(&scene, v(5.125, 5.0, -5.125), straight),
            Some((cm(513, 0, -513), AimFrom::Ground))
        );
        // The next number under the half goes down.
        let under = f32::from_bits(5.125_f32.to_bits() - 1);
        assert_eq!(
            aim_point(&scene, v(under, 5.0, -under), straight),
            Some((cm(512, 0, -512), AimFrom::Ground))
        );
    }

    /// The rounding is the standard library's, to the bit of the whole number, on halves, on the floats next to them,
    /// on both signs, across the whole-number edge of `f32` and past `i32`. Both sides round the same product, metres
    /// times 100 in `f32`: this pins the rounding step alone, never the multiplication.
    #[test]
    fn whole_centimetres_are_the_standard_rounding_of_metres_times_100() {
        let same = |metres: f32| {
            for metres in [metres, -metres] {
                let std = (metres * 100.0).round() as i32;
                assert_eq!(whole_cm(metres), Some(std), "{metres}");
            }
        };
        // Every whole and half centimetre up to 700 m, each with the float below it and the float above it.
        for halves in 0..140_000_u32 {
            let metres = halves as f32 / 200.0;
            same(metres);
            same(f32::from_bits(metres.to_bits() + 1));
            if halves > 0 {
                same(f32::from_bits(metres.to_bits() - 1));
            }
        }
        // The largest float under half a centimetre is 0, never 1 (the sum with a half would round up to 1).
        let under = f32::from_bits(0.005_f32.to_bits() - 1);
        assert!(under * 100.0 < 0.5);
        assert_eq!((whole_cm(under), whole_cm(-under)), (Some(0), Some(0)));
        // Around 2^23 hundredths (from where every float is whole), and far past `i32`.
        for bits in (8_388_600.0_f32.to_bits() - 40)..(8_388_600.0_f32.to_bits() + 40) {
            same(f32::from_bits(bits) / 100.0);
        }
        for metres in [1.0e7, 2.147_483_6e7, 3.0e7, 1.0e30, f32::MAX] {
            same(metres);
        }
        assert_eq!(whole_cm(f32::MAX), Some(i32::MAX));
        assert_eq!(whole_cm(f32::MIN), Some(i32::MIN));
        for none in [f32::NAN, f32::INFINITY, f32::NEG_INFINITY] {
            assert_eq!(whole_cm(none), None);
        }
    }

    /// A point outside the map is held to the box's nearest face by whole centimetres, on each side, and never
    /// becomes "no aim yet", on the widest map either (its low x face is -32,767; "no aim yet" is -32,768).
    #[test]
    fn a_point_outside_the_map_lands_on_the_box_s_face_and_is_never_no_aim_yet() {
        let scene = step_scene();
        let eye = v(0.0, 10.0, 0.0);
        for (way, on) in [
            (v(-100.0, -1.0, 0.0), cm(-3_200, 0, 0)),
            (v(100.0, -1.0, 0.0), cm(8_000, 0, 0)),
            (v(0.0, -1.0, -100.0), cm(0, 0, -2_400)),
            (v(0.0, -1.0, 100.0), cm(0, 0, 2_400)),
            (v(-100.0, -1.0, 100.0), cm(-3_200, 0, 2_400)),
            // So flat that the crossing is beyond `i32`'s centimetres: still the face.
            (v(1.0, -1.0e-30, 0.0), cm(8_000, 0, 0)),
            (v(-1.0, -1.0e-30, 1.0), cm(-3_200, 0, 2_400)),
        ] {
            assert_eq!(
                aim_point(&scene, eye, way),
                Some((on, AimFrom::Ground)),
                "{way:?}"
            );
        }
        // A shape that stands out of a map built in code: its top is above the box, and the point is on the box.
        let tall = bounded_world(
            [-10.0, 0.0, -10.0],
            [10.0, 20.0, 10.0],
            &[block([-1.0, 0.0, -1.0], [1.0, 25.0, 1.0])],
        );
        assert_eq!(
            aim_point(&tall, v(0.0, 30.0, 0.0), v(0.0, -1.0, 0.0)),
            Some((cm(0, 2_000, 0), AimFrom::Hit))
        );
        let widest = bounded_world([-327.67, 0.0, -327.67], [327.67, 655.35, 327.67], &[]);
        let far = aim_point(&widest, v(0.0, 10.0, 0.0), v(-1.0e6, -1.0, 0.0));
        assert_eq!(far, Some((cm(-32_767, 0, 0), AimFrom::Ground)));
        assert_ne!(far.map(|(aim, _)| aim), Some(AimCm::NONE));
    }

    /// A world with no box holds no aim, so no ray gives one there (only a map built in code past the aim's reach has
    /// none: the loader refuses it).
    #[test]
    fn a_world_with_no_box_gives_no_point() {
        let past = bounded_world(
            [400.0, 0.0, 0.0],
            [500.0, 10.0, 10.0],
            &[block([440.0, 0.0, 2.0], [460.0, 5.0, 8.0])],
        );
        assert_eq!(past.bounds_cm(), None);
        let onto_the_box = aim_point(&past, v(450.0, 8.0, 5.0), v(0.0, -1.0, 0.0));
        let onto_the_floor = aim_point(&past, v(420.0, 8.0, 5.0), v(0.0, -1.0, 0.0));
        assert_eq!((onto_the_box, onto_the_floor), (None, None));
    }

    /// Whatever numbers a ray holds, the answer is nothing or a point the world's box holds (so never "no aim yet"),
    /// and nothing panics. A crossing with a part that is not finite gives nothing: cast to a whole number it would be
    /// 0, a real point in the middle of the map.
    #[test]
    fn any_ray_gives_nothing_or_a_point_inside_the_box() {
        let scene = step_scene();
        let down = v(0.0, -1.0, 0.0);
        for bad in [f32::NAN, f32::INFINITY, f32::NEG_INFINITY] {
            assert_eq!(aim_point(&scene, v(bad, 10.0, 0.0), down), None);
            assert_eq!(aim_point(&scene, v(0.0, 10.0, bad), down), None);
            assert_eq!(aim_point(&scene, v(0.0, bad, 0.0), down), None);
            assert_eq!(
                aim_point(&scene, v(0.0, 10.0, 0.0), v(bad, -1.0, 0.0)),
                None
            );
            assert_eq!(aim_point(&scene, v(0.0, 10.0, 0.0), v(0.0, bad, 0.0)), None);
        }
        // A ray from beyond the cast's reach is no ray, though its line comes down through the map: at the reach's
        // edge it is one, and one float past the edge it is none, in the origin and in the direction.
        let most = f32::MAX;
        assert_eq!(
            aim_point(&scene, v(most, most, most), v(-most, -most, -most)),
            None
        );
        let (edge, past) = (RAY_REACH, f32::from_bits(RAY_REACH.to_bits() + 1));
        let under_it = Some((cm(0, 0, 0), AimFrom::Ground));
        assert_eq!(
            aim_point(&scene, v(0.0, edge, 0.0), v(0.0, -edge, 0.0)),
            under_it
        );
        assert_eq!(
            aim_point(&scene, v(0.0, past, 0.0), v(0.0, -edge, 0.0)),
            None
        );
        assert_eq!(
            aim_point(&scene, v(0.0, edge, 0.0), v(0.0, -past, 0.0)),
            None
        );
        // The smallest fall there is: the crossing lies an infinity away.
        let barely = f32::from_bits(0x8000_0001);
        assert_eq!(
            aim_point(&scene, v(0.0, 10.0, 0.0), v(1.0, barely, 0.0)),
            None
        );
        assert_eq!(
            aim_point(&scene, v(0.0, 10.0, 0.0), v(0.0, barely, 0.0)),
            None
        );
        let values = [
            0.0,
            -0.0,
            1.0,
            -1.0,
            0.55,
            3.0,
            -7.5,
            19.0,
            400.0,
            -1.0e-30,
            1.0e30,
            2_097_152.0,
            -2_097_152.0,
            f32::MAX,
            f32::MIN_POSITIVE,
            f32::NAN,
            f32::INFINITY,
            f32::NEG_INFINITY,
        ];
        let (mut points, mut none) = (0_u32, 0_u32);
        for (turn, &a) in values.iter().enumerate() {
            for (step, &b) in values.iter().enumerate() {
                for &c in &values {
                    // Two more parts picked from the same list, so every value meets every place.
                    let d = values[(turn + step) % values.len()];
                    let e = values[(turn * 7 + step * 3 + 1) % values.len()];
                    for (origin, way) in [
                        (v(a, b, c), v(d, e, a)),
                        (v(d, 10.0, e), v(a, b, c)),
                        (v(c, e, d), v(b, -1.0, a)),
                    ] {
                        match aim_point(&scene, origin, way) {
                            Some((aim, _)) => {
                                assert!(scene.holds_cm(aim), "{origin:?} {way:?} {aim:?}");
                                points += 1;
                            }
                            None => none += 1,
                        }
                    }
                }
            }
        }
        // Both answers occur, many times each.
        assert!(points > 300 && none > 1_000, "{points} {none}");
    }

    /// The lift: a shape met within half a centimetre above the floor rounds onto the floor's centimetre and takes
    /// the one above it instead, so that the floor's y is left to the rays that met no shape. A shape met under the
    /// floor (only a made map has one there) is held to the box first and lifted the same. A box that holds no
    /// centimetre above its floor's has no lift (a made map again: a loaded one is at least 1 cm thick).
    #[test]
    fn a_shape_met_at_the_floor_s_centimetre_takes_the_centimetre_above() {
        let side = |world: &StaticWorld, y: f32| aim_point(world, v(0.0, y, 3.0), v(1.0, 0.0, 0.0));
        let made = |low: f64, high: f64, under: f32, top: f32| {
            let step = block([2.0, under, 2.0], [4.0, top, 4.0]);
            bounded_world([-10.0, low, -10.0], [10.0, high, 10.0], &[step])
        };
        // The step's side at 2 mm, 4.9 mm and 1.2 cm above the floor: the centimetre above it; at 1.6 cm the next.
        let scene = step_scene();
        for (y, up) in [(0.002, 1), (0.004_9, 1), (0.012, 1), (0.016, 2)] {
            assert_eq!(
                side(&scene, y),
                Some((cm(200, up, 300), AimFrom::Hit)),
                "{y}"
            );
        }
        // A raised floor; a shape met half a metre under the floor.
        let raised = side(&made(2.0, 8.0, 2.0, 3.0), 2.003);
        assert_eq!(raised, Some((cm(200, 201, 300), AimFrom::Hit)));
        let sunk = side(&made(0.0, 8.0, -1.0, 0.55), -0.5);
        assert_eq!(sunk, Some((cm(200, 1, 300), AimFrom::Hit)));
        // A box 5 mm thick holds one centimetre of height.
        let thin = made(0.0, 0.005, 0.0, 0.005);
        assert_eq!(
            thin.bounds_cm().map(|[low, high]| (low[1], high[1])),
            Some((0, 0))
        );
        assert_eq!(side(&thin, 0.002), Some((cm(200, 0, 300), AimFrom::Hit)));
    }

    /// An aim is a spot on the floor exactly when its ray met no shape: by its y alone, and over 1,000 seeded cursor
    /// rays onto a step, a ramp, a wall and a plate 4 mm high. The read's "true for the 5 mm above the floor" is
    /// superseded by the lift: a shape met there reads as a shape.
    #[test]
    fn an_aim_is_a_spot_on_the_floor_exactly_when_its_ray_met_no_shape() {
        let scene = step_scene();
        assert!(on_floor(&scene, cm(100, 0, 100)) && !on_floor(&scene, cm(100, 1, 100)));
        // "No aim yet" has this floor's y and is no spot on it; neither is an aim outside the box.
        assert!(!on_floor(&scene, AimCm::NONE) && !on_floor(&scene, cm(8_001, 0, 0)));
        let raised = bounded_world([-10.0, 2.0, -10.0], [10.0, 8.0, 10.0], &[]);
        assert!(on_floor(&raised, cm(0, 200, 0)));
        assert!(!on_floor(&raised, cm(0, 201, 0)) && !on_floor(&raised, cm(0, 0, 0)));
        let no_box = bounded_world([400.0, 0.0, 0.0], [500.0, 10.0, 10.0], &[]);
        assert!(!on_floor(&no_box, cm(32_767, 0, 0)) && !on_floor(&no_box, cm(0, 0, 0)));

        let yard = bounded_world(
            [-32.0, 0.0, -24.0],
            [80.0, 20.0, 24.0],
            &[
                block([2.0, 0.0, 2.0], [4.0, 0.55, 4.0]),
                block([10.0, 0.0, -6.0], [22.0, 0.004, 6.0]),
                ramp([30.0, 0.0, -4.0], [38.0, 2.0, 4.0], 0, true),
                block([-20.0, 0.0, -10.0], [-8.0, 3.0, 10.0]),
            ],
        );
        let mut draw = crate::ChaCha8::new(&[7; crate::SEED_BYTES], 1);
        let mut part = |low: f32, high: f32| {
            let unit = u16::try_from(draw.next_u32() >> 16).expect("16 bits fit");
            low + (high - low) * (f32::from(unit) / 65_536.0)
        };
        let (mut floor, mut shape, mut lifted) = (0_u32, 0_u32, 0_u32);
        for _ in 0..1_000 {
            let origin = v(part(-24.0, 42.0), part(4.0, 19.0), part(-12.0, 12.0));
            let way = v(part(-0.6, 0.6), -1.0, part(-0.6, 0.6));
            let (aim, from) = aim_point(&yard, origin, way).expect("a ray down from over the map");
            assert_eq!(
                on_floor(&yard, aim),
                from == AimFrom::Ground,
                "{origin:?} {way:?} {aim:?}"
            );
            match from {
                AimFrom::Ground => floor += 1,
                AimFrom::Hit | AimFrom::Body => {
                    shape += 1;
                    lifted += u32::from(aim.y == 1);
                }
            }
        }
        // All three occur: the floor, a shape, and a shape at the centimetre above the floor (the plate's top).
        assert_eq!((floor, shape, lifted), (718, 282, 89));
    }

    /// Rule 2i as one call: with no close aim in the rules, `facing_toward` gives, to the bit, what the movement's
    /// own lines gave before they moved here (copied below as they stood, the 2 cm written out), over a grid of
    /// centres and aims with the edge in it.
    #[test]
    fn facing_toward_is_the_movement_s_old_arithmetic_to_the_bit() {
        let rules = Rules {
            aim_dead_zone: 0.0,
            ..his()
        };
        let old = |[x, z]: [f32; 2], mut facing: [f32; 2], aim: AimCm| {
            if aim != AimCm::NONE {
                let (ax, az) = (f32::from(aim.x) / 100.0, f32::from(aim.z) / 100.0);
                let (dx, dz) = (ax - x, az - z);
                let distance = (dx * dx + dz * dz).sqrt();
                if distance > 0.02 {
                    facing = [dx / distance, dz / distance];
                }
            }
            facing
        };
        let centres = [
            [0.0, 0.0],
            [0.5, 0.25],
            [-3.042_355_8, -15.639_034],
            [79.99, 23.5],
            [f32::NAN, 0.0],
        ];
        let parts = [-3_200_i16, -412, -2, -1, 0, 1, 2, 3, 50, 350, 425, 8_000];
        let facing = [0.0, -1.0];
        let (mut turned, mut kept) = (0_u32, 0_u32);
        for centre in centres {
            for x in parts {
                for z in parts {
                    for aim in [cm(x, 0, z), cm(x, 150, z)] {
                        let now = facing_toward(&rules, centre, facing, aim);
                        assert_eq!(
                            now.map(f32::to_bits),
                            old(centre, facing, aim).map(f32::to_bits),
                            "{centre:?} {aim:?}"
                        );
                        if turn(&rules, centre, aim).is_some() {
                            turned += 1;
                        } else {
                            kept += 1;
                        }
                    }
                }
            }
            assert_eq!(facing_toward(&rules, centre, facing, AimCm::NONE), facing);
        }
        // Kept: every aim from the centre that is no place (288), and the 13 spots within 2 cm of the first centre
        // at both heights.
        assert_eq!((turned, kept), (1_126, 314));
        // The edge itself and a plain turn: 2 cm keeps, 3 cm turns.
        assert_eq!(
            facing_toward(&rules, [0.0, 0.0], facing, cm(2, 0, 0)),
            facing
        );
        assert_eq!(
            facing_toward(&rules, [0.0, 0.0], facing, cm(3, 0, 0)),
            [1.0, 0.0]
        );
        let plain = facing_toward(&rules, [0.5, 0.25], facing, cm(350, 0, 425));
        assert_eq!(plain, [3.0 / 5.0, 4.0 / 5.0]);
    }

    /// The close aim (Mustafa's AIM-CLOSE-WHERE (b)): an aim nearer his centre than his Export's 0.3 m, measured
    /// across the ground, keeps his facing, and one at 0.3 m itself turns him ("closer than" keeps). By the
    /// distance's own bits (rust-reviewer's measure): 29 cm keeps; 30 cm, and 18 by 24 cm, are the rule's own bits
    /// and turn; 31 cm turns. A point's height is not measured. Rules whose close aim lies under the 2 cm still keep
    /// within the 2 cm.
    #[test]
    fn an_aim_closer_than_the_close_aim_keeps_his_facing_and_one_at_it_turns_him() {
        let rules = his();
        assert_eq!(rules.aim_dead_zone.to_bits(), 0x3e99_999a);
        let open = Rules {
            aim_dead_zone: 0.0,
            ..his()
        };
        let facing = [0.6, 0.8];
        for (aim, distance, turns) in [
            (cm(29, 0, 0), 0x3e94_7ae1, false),
            (cm(0, 150, -29), 0x3e94_7ae1, false),
            (cm(30, 0, 0), 0x3e99_999a, true),
            (cm(18, 0, 24), 0x3e99_999a, true),
            (cm(-24, 150, 18), 0x3e99_999a, true),
            (cm(31, 0, 0), 0.31_f32.to_bits(), true),
        ] {
            let Some((way, length)) = turn(&open, [0.0, 0.0], aim) else {
                panic!("{aim:?}: no way to it");
            };
            assert_eq!(length.to_bits(), distance, "{aim:?}");
            assert_eq!(turn(&rules, [0.0, 0.0], aim).is_some(), turns, "{aim:?}");
            let toward = if turns {
                [way[0] / length, way[1] / length]
            } else {
                facing
            };
            assert_eq!(facing_toward(&rules, [0.0, 0.0], facing, aim), toward);
        }
        // Measured from where he stands: 29 cm and 30 cm east of a centre off the origin.
        let centre = [12.5, -3.25];
        assert!(turn(&rules, centre, cm(1_279, 0, -325)).is_none());
        assert!(turn(&rules, centre, cm(1_280, 0, -325)).is_some());
        let tight = Rules {
            aim_dead_zone: 0.01,
            ..his()
        };
        assert!(turn(&tight, [0.0, 0.0], cm(2, 0, 0)).is_none());
        assert!(turn(&tight, [0.0, 0.0], cm(3, 0, 0)).is_some());
    }

    #[test]
    fn no_aim_yet_is_the_least_x_and_nothing_else() {
        assert_eq!(AimCm::NONE.x, -32_768);
        assert_eq!((AimCm::NONE.y, AimCm::NONE.z), (0, 0));
        // A point at the origin is a real aim, not "no aim yet".
        assert_ne!(AimCm { x: 0, y: 0, z: 0 }, AimCm::NONE);
    }

    /// A soldier's row standing at `feet`, alive.
    fn standing(feet: V3) -> crate::soldiers::Soldier {
        crate::soldiers::Soldier {
            flags: crate::soldiers::OCCUPIED | crate::soldiers::ALIVE,
            position: feet,
            ..crate::soldiers::Soldier::EMPTY
        }
    }

    /// His platform yard (made up): a platform 1 m high from x 10 to 14, a back wall at x 30, his table's rules; he
    /// stands at the origin (slot 0) and a dummy on the platform at (12, 1, 0) (slot 1).
    fn platform() -> (StaticWorld, Rules, [crate::soldiers::Soldier; 2]) {
        let world = bounded_world(
            [-40.0, 0.0, -20.0],
            [40.0, 20.0, 20.0],
            &[
                block([10.0, 0.0, -2.0], [14.0, 1.0, 2.0]),
                block([30.0, 0.0, -10.0], [30.5, 4.0, 10.0]),
            ],
        );
        let rows = [standing(v(0.0, 0.0, 0.0)), standing(v(12.0, 1.0, 0.0))];
        (world, his(), rows)
    }

    /// AIM-REFERENCE (the advisor agent's condition 17): from a camera behind and above him, a ray on the dummy's body
    /// aims at its body, and his shot at that aim hits it; a ray on the platform's face just below its feet aims at
    /// that face; a ray just over its head aims at what lies behind it (the back wall), never at the body. His own
    /// body is no aim of his.
    #[test]
    fn a_ray_on_a_body_aims_at_it_one_below_its_feet_at_the_ledge_and_one_over_its_head_past_it() {
        let (world, rules, rows) = platform();
        let bodies = Bodies::aimed_at(&rows, 0, &rules);
        let camera = v(-10.0, 15.0, 0.0);
        let toward = |point: V3| point - camera;
        // His table's dummy: 0.3 m round, 1.8 m tall, so on the platform its round's near side is x 11.7, its top
        // 2.8 m up.
        let chest = super::aim_point(&world, &bodies, camera, toward(v(11.7, 2.2, 0.0)));
        let (aim, from) = chest.expect("an aim");
        assert_eq!(from, AimFrom::Body, "{aim:?}");
        assert!(lies_on(&world, &bodies, aim));
        let shot_bodies = Bodies::of(&rows, 0, &rules);
        let gun = crate::weapon::SMG;
        let (_, _, stop, met) = shot::fire(
            &world,
            &shot_bodies,
            &rules,
            &gun,
            v(0.0, 0.0, 0.0),
            [1.0, 0.0],
            aim,
            false,
            0,
        );
        let (slot, level) = (1, false);
        assert_eq!(
            (stop, met),
            (shot::STOP_SOLDIER, Some(shot::Met { slot, level }))
        );
        let ledge = super::aim_point(&world, &bodies, camera, toward(v(10.0, 0.95, 0.0)));
        let (aim, from) = ledge.expect("an aim");
        assert_eq!((from, aim.x), (AimFrom::Hit, 1_000));
        // Just over its head: a ray that clears its top's far edge (x 12.3) by a centimetre comes down on the floor
        // beyond the platform.
        let over = super::aim_point(&world, &bodies, camera, toward(v(12.32, 2.81, 0.0)));
        let (aim, from) = over.expect("an aim");
        assert_eq!(from, AimFrom::Ground, "{aim:?}");
        assert!(aim.x > 1_400 && aim.x < 3_000, "{aim:?}");
        // His own body: from a camera over him, his cylinder is no aim of his; another's from there is.
        let above = v(0.0, 15.0, -6.0);
        let down_on_him = v(0.0, 1.0, 0.0) - above;
        let own = super::aim_point(&world, &bodies, above, down_on_him).expect("an aim");
        assert_eq!(own.1, AimFrom::Ground);
        let others = Bodies::aimed_at(&rows, 1, &rules);
        let seen = super::aim_point(&world, &others, above, down_on_him).expect("an aim");
        assert_eq!(seen.1, AimFrom::Body);
    }

    /// NC-6 (the advisor agent's condition 20), the honest half: every aim a cursor's ray gives lies on something the
    /// room's check takes. Over a grid of rays from cameras above the game's own test scene (its boxes, ramps and wall
    /// tops) with four dummies standing in it, and over the platform yard, no aim is refused; the floor, the shapes
    /// and the bodies, side and top, are each met many times. The grid's 0.7 m steps miss the lift's centimetre at a
    /// ramp's foot, and its follow-camera distances the far ones: the two tests below sweep each.
    #[test]
    fn every_aim_a_cursor_s_ray_gives_lies_on_something() {
        let text = include_bytes!("../../../content/maps/test-scene.json");
        let Ok(content::bundle::Document::Map(map)) =
            content::bundle::load_file("maps/test-scene.json", text)
        else {
            panic!("the test scene loads");
        };
        let scene = StaticWorld::build(&map).expect("the scene builds");
        let rules = his();
        let scene_rows = [
            standing(v(-20.0, 0.0, -0.9)),
            standing(v(27.0, 0.0, -9.0)),
            standing(v(25.0, 0.0, 18.0)),
            standing(v(0.0, 0.0, 0.0)),
            standing(v(40.0, 0.0, 5.0)),
        ];
        let (yard, _, yard_rows) = platform();
        let mut met = [0_u32; 3];
        let mut on_top = 0_u32;
        // The farthest an honest aim on a body's round lies off it across the map: under its hold.
        let mut farthest = 0.0_f32;
        for (world, rows) in [(&scene, &scene_rows[..]), (&yard, &yard_rows[..])] {
            let bodies = Bodies::aimed_at(rows, 0, &rules);
            for camera_x in [-30, -5, 20, 45, 70] {
                let camera = v(f32::from(camera_x as i16), 18.0, -14.0);
                for x in (-320..=800).step_by(7) {
                    for z in (-240..=240).step_by(7) {
                        let target = v(f32::from(x as i16) / 10.0, 0.0, f32::from(z as i16) / 10.0);
                        let Some((aim, from)) =
                            super::aim_point(world, &bodies, camera, target - camera)
                        else {
                            continue;
                        };
                        assert!(
                            lies_on(world, &bodies, aim),
                            "{camera:?} {target:?} {aim:?} {from:?}"
                        );
                        met[from as usize] += 1;
                        on_top += u32::from(from == AimFrom::Body && aim.y > 150);
                        if from == AimFrom::Body {
                            let point = v(f32::from(aim.x) / 100.0, 0.0, f32::from(aim.z) / 100.0);
                            let off = rows
                                .iter()
                                .map(|row| {
                                    let (dx, dz) =
                                        (point.x - row.position.x, point.z - row.position.z);
                                    ((dx * dx + dz * dz).sqrt() - rules.hit_radius).abs()
                                })
                                .fold(f32::INFINITY, crate::fmath::min_f32);
                            if aim.y < 150 {
                                farthest = crate::fmath::max_f32(farthest, off);
                            }
                        }
                    }
                }
            }
        }
        let [hit, body, ground] = met;
        assert!(hit > 5_000 && body > 50 && ground > 10_000, "{met:?}");
        assert!(on_top > 0, "a body's top was met");
        // Measured: 5.94 mm on this grid, under the bound of half a centimetre's diagonal (7.07 mm).
        assert!(
            farthest > 0.005 && farthest <= shot::BODY_HOLD,
            "{farthest}"
        );
    }

    /// NC-6, the forged half: points inside the bounds that lie on nothing are refused, each by the rule it fails:
    /// in the air, a centimetre over open floor, deep inside a box, a centimetre off a face beyond the hold, a
    /// centimetre off a body's round and over its top beyond its own hold, and on a body that does not count (his
    /// own, or one that fell).
    #[test]
    fn forged_aims_on_nothing_are_refused() {
        let (world, rules, rows) = platform();
        let bodies = Bodies::aimed_at(&rows, 0, &rules);
        let honest = [
            cm(500, 0, 0),
            cm(1_000, 50, 0),
            cm(1_200, 100, 150),
            cm(1_170, 200, 0),
            cm(1_200, 280, 0),
        ];
        for aim in honest {
            assert!(lies_on(&world, &bodies, aim), "{aim:?}");
        }
        let forged = [
            cm(500, 300, 0),
            cm(500, 1, 0),
            cm(1_200, 50, 0),
            cm(990, 50, 0),
            cm(1_168, 200, 0),
            cm(1_200, 282, 0),
            cm(0, 100, 30),
            AimCm::NONE,
        ];
        for aim in forged {
            assert!(!lies_on(&world, &bodies, aim), "{aim:?}");
        }
        let fallen = [
            rows[0],
            crate::soldiers::Soldier {
                flags: crate::soldiers::OCCUPIED,
                ..rows[1]
            },
        ];
        let none_standing = Bodies::aimed_at(&fallen, 0, &rules);
        assert!(!lies_on(&world, &none_standing, cm(1_170, 200, 0)));
    }

    /// NC-6 at the floor's own centimetre (the review's NC-1 and RR-1): a shape met within half a centimetre of the
    /// floor is lifted a centimetre, and that aim still lies on something. Rays half a millimetre apart across the
    /// feet of the test scene's two yard ramps, from four cameras, and rays onto a plate 4 mm thick: every aim is
    /// taken, the lifted ones among them. An aim a centimetre over the floor inside each of the scene's shapes that
    /// stand on the floor is still refused: the floor under it is no face seen from above.
    #[test]
    fn a_lifted_aim_at_a_ramp_s_foot_or_on_a_plate_is_taken_and_one_inside_a_shape_is_not() {
        let text = include_bytes!("../../../content/maps/test-scene.json");
        let Ok(content::bundle::Document::Map(map)) =
            content::bundle::load_file("maps/test-scene.json", text)
        else {
            panic!("the test scene loads");
        };
        let scene = StaticWorld::build(&map).expect("the scene builds");
        let (mut aims, mut lifted) = (0_u32, 0_u32);
        let cameras = [
            v(30.0, 18.0, -14.0),
            v(20.0, 18.0, 6.0),
            v(41.0, 25.0, 0.0),
            v(35.0, 12.0, 12.0),
        ];
        // The gentle ramp rises along +x from x 41 (z 4 to 8), the steep one from x 42 (z 10 to 14).
        for camera in cameras {
            for (foot, near, far) in [(41.0_f32, 4.2_f32, 7.8_f32), (42.0, 10.2, 13.8)] {
                for step in 0_u16..800 {
                    let x = foot - 0.2 + f32::from(step) * 0.0005;
                    for k in 0_u16..=6 {
                        let target = v(x, 0.0, near + (far - near) * f32::from(k) / 6.0);
                        let Some((aim, _)) = aim_point(&scene, camera, target - camera) else {
                            continue;
                        };
                        aims += 1;
                        lifted += u32::from(aim.y == 1);
                        assert!(
                            lies_on(&scene, &Bodies::NONE, aim),
                            "{camera:?} {target:?} {aim:?}"
                        );
                    }
                }
            }
        }
        assert!(
            aims > 40_000 && lifted > 1_000,
            "{aims} aims, {lifted} lifted"
        );
        let plate = bounded_world(
            [-40.0, 0.0, -20.0],
            [40.0, 20.0, 20.0],
            &[block([10.0, 0.0, -6.0], [22.0, 0.004, 6.0])],
        );
        let mut on_plate = 0_u32;
        for x in 90_i16..230 {
            for z in -70_i16..70 {
                let target = v(f32::from(x) / 10.0, 0.0, f32::from(z) / 10.0);
                let camera = v(0.0, 18.0, -14.0);
                let (aim, _) = aim_point(&plate, camera, target - camera).expect("a ray down");
                on_plate += u32::from(aim.y == 1);
                assert!(lies_on(&plate, &Bodies::NONE, aim), "{target:?} {aim:?}");
            }
        }
        assert!(on_plate > 10_000, "{on_plate}");
        // A centimetre over the floor at the middle of each shape that stands on the floor: inside it, refused.
        let mut inside = 0_u32;
        for solid in scene.solids() {
            if solid.min[1] != scene.floor_y() {
                continue;
            }
            let middle = |k: usize| ((solid.min[k] + solid.max[k]) * 50.0).round() as i16;
            let forged = cm(middle(0), 1, middle(2));
            assert!(!lies_on(&scene, &Bodies::NONE, forged), "{forged:?}");
            inside += 1;
        }
        assert!(inside >= 20, "{inside}");
    }

    /// NC-6 from far cameras (the review's RR-3): rays as the page posts them (from the camera, of length 1) onto a
    /// dummy in the test scene's yard, from twelve sides at three look offsets, from the `iso-plus` preset's distance
    /// (65.5 m back, 41.5 m up) and from the farthest the camera table allows (150 m back, 40 m up): every aim on the
    /// body lies on it, under [`shot::BODY_HOLD`] off its round, the cast's own f32 error with it.
    #[test]
    fn honest_aims_on_a_body_from_far_cameras_lie_on_it() {
        let text = include_bytes!("../../../content/maps/test-scene.json");
        let Ok(content::bundle::Document::Map(map)) =
            content::bundle::load_file("maps/test-scene.json", text)
        else {
            panic!("the test scene loads");
        };
        let scene = StaticWorld::build(&map).expect("the scene builds");
        let rules = his();
        let feet = [22.0_f64, 0.0, 1.0];
        let rows = [
            standing(v(-20.0, 0.0, -0.9)),
            standing(v(feet[0] as f32, 0.0, feet[2] as f32)),
        ];
        let bodies = Bodies::aimed_at(&rows, 0, &rules);
        let (mut on_body, mut farthest) = (0_u32, 0.0_f32);
        // Twelve sides, every 30 degrees, as (sin, cos) of the camera's turn (ADR 0004 part 7 lists no sin or cos).
        let root = 3.0_f64.sqrt() / 2.0;
        let sides = [
            (0.0, 1.0),
            (0.5, root),
            (root, 0.5),
            (1.0, 0.0),
            (root, -0.5),
            (0.5, -root),
            (0.0, -1.0),
            (-0.5, -root),
            (-root, -0.5),
            (-1.0, 0.0),
            (-root, 0.5),
            (-0.5, root),
        ];
        for (back, up) in [(65.5_f64, 41.5_f64), (150.0, 40.0)] {
            for (sin, cos) in sides {
                for look_off in [-4.0_f64, 0.0, 4.0] {
                    let look = [feet[0] + look_off * cos, 1.2, feet[2] + look_off * sin];
                    let eye = [look[0] - back * sin, look[1] + up, look[2] - back * cos];
                    let camera = v(eye[0] as f32, eye[1] as f32, eye[2] as f32);
                    for across in -20..=20 {
                        for deep in -20..=20 {
                            for height in [0.3_f64, 1.0, 1.7] {
                                let to = [
                                    feet[0] + f64::from(across) * 0.01 - eye[0],
                                    height - eye[1],
                                    feet[2] + f64::from(deep) * 0.01 - eye[2],
                                ];
                                let length = (to[0] * to[0] + to[1] * to[1] + to[2] * to[2]).sqrt();
                                let way = v(
                                    (to[0] / length) as f32,
                                    (to[1] / length) as f32,
                                    (to[2] / length) as f32,
                                );
                                let Some((aim, AimFrom::Body)) =
                                    super::aim_point(&scene, &bodies, camera, way)
                                else {
                                    continue;
                                };
                                on_body += 1;
                                assert!(lies_on(&scene, &bodies, aim), "{camera:?} {aim:?}");
                                if aim.y < 179 {
                                    let (dx, dz) = (
                                        f32::from(aim.x) / 100.0 - feet[0] as f32,
                                        f32::from(aim.z) / 100.0 - feet[2] as f32,
                                    );
                                    let off = ((dx * dx + dz * dz).sqrt() - rules.hit_radius).abs();
                                    farthest = crate::fmath::max_f32(farthest, off);
                                }
                            }
                        }
                    }
                }
            }
        }
        assert!(on_body > 50_000, "{on_body}");
        assert!(farthest <= shot::BODY_HOLD, "{farthest}");
    }

    /// The advisor agent's condition 3: a shot's aim goes with the body it lay on as the tick began, by whole
    /// centimetres, and stays on everything else.
    #[test]
    fn a_shot_s_aim_goes_with_the_body_it_lay_on_and_stays_on_all_else() {
        // A ledge 1.5 m high, a wall whose near face is at x -5, and a ceiling of the map at 10 m.
        let world = bounded_world(
            [-20.0, 0.0, -20.0],
            [20.0, 10.0, 20.0],
            &[
                block([5.0, 0.0, -2.0], [9.0, 1.5, 2.0]),
                block([-6.0, 0.0, -3.0], [-5.0, 3.0, 3.0]),
            ],
        );
        let rules = Rules {
            hit_radius: 0.35,
            hit_height: 1.8,
            ..his()
        };
        let him = standing(v(0.0, 0.0, -10.0));
        let goes = |from: &[V3], to: &[V3], aim: AimCm| {
            let mut rows = [crate::soldiers::Soldier::EMPTY; crate::soldiers::MAX_SOLDIERS];
            rows[0] = him;
            for (row, at) in rows[1..].iter_mut().zip(from) {
                *row = standing(*at);
            }
            let began = shot::stood(&rows);
            for (row, at) in rows[1..].iter_mut().zip(to) {
                row.position = *at;
            }
            carried(&world, &began, &Bodies::of(&rows, 0, &rules), aim)
        };
        let one = |from: V3, to: V3, aim: AimCm| goes(&[from], &[to], aim);
        let at = v(2.0, 0.0, 0.0);
        // Walking, pushed aside, and falling: the spot goes with it, on its round and on its top.
        assert_eq!(one(at, v(2.21, 0.0, 0.0), cm(200, 120, -35)).x, 221);
        let pushed = one(at, v(1.93, 0.0, 0.114), cm(165, 60, 0));
        assert_eq!(pushed, cm(158, 60, 11));
        let fell = one(v(2.0, 1.5, 0.0), v(2.1, 1.296, 0.0), cm(210, 330, 10));
        assert_eq!(fell, cm(220, 310, 10));
        // At rest, or moved by less than half a centimetre: the same bits.
        for to in [at, v(2.004, 0.0, -0.004)] {
            assert_eq!(one(at, to, cm(200, 120, -35)), cm(200, 120, -35));
        }
        // Never the floor's own centimetre, and never out of the map's box.
        let low = v(2.0, 0.3, 0.0);
        assert_eq!(one(low, at, cm(200, 30, -35)), cm(200, 1, -35));
        assert_eq!(one(low, at, cm(200, 31, -35)), cm(200, 1, -35));
        let corner = one(v(19.6, 8.0, 0.0), v(19.8, 8.4, 0.0), cm(1_990, 980, 0));
        assert_eq!(corner, cm(2_000, 1_000, 0));
        // On a ledge: its round goes, the ledge's top under its rim stays. So do the floor under a rim, a wall a body
        // stands against, a spot beside the body, and no aim yet.
        let (ledge, off) = (v(6.0, 1.5, 0.0), v(6.2, 1.5, 0.0));
        assert_eq!(one(ledge, off, cm(600, 200, -35)), cm(620, 200, -35));
        let wall = (v(-4.65, 0.0, 0.0), v(-4.65, 0.0, 0.2));
        for (from, to, aim) in [
            (ledge, off, cm(600, 150, -35)),
            (at, v(2.2, 0.0, 0.0), cm(200, 0, -35)),
            (wall.0, wall.1, cm(-500, 100, 0)),
            (at, v(2.2, 0.0, 0.0), cm(300, 120, 0)),
            (at, v(2.2, 0.0, 0.0), AimCm::NONE),
        ] {
            assert_eq!(one(from, to, aim), aim);
        }
        // Two that touch go apart: each takes its own spots along, and the spot both hold goes with the lower slot.
        let from = [at, v(2.7, 0.0, 0.0)];
        let to = [v(1.9, 0.0, 0.0), v(2.8, 0.0, 0.0)];
        for (aim, x) in [
            (cm(200, 120, -35), 190),
            (cm(270, 120, -35), 280),
            (cm(235, 120, 0), 225),
        ] {
            assert_eq!(goes(&from, &to, aim), AimCm { x, ..aim });
        }
    }

    /// An aim stays where it is on a body that is felled by the time of the shot, on one that stood again in this very
    /// tick (it was down as the tick began), and on another soldier in the same slot.
    #[test]
    fn a_shot_s_aim_stays_where_the_body_fell_or_another_stands() {
        let world = bounded_world([-20.0, 0.0, -20.0], [20.0, 10.0, 20.0], &[]);
        let rules = his();
        let mut rows = [crate::soldiers::Soldier::EMPTY; crate::soldiers::MAX_SOLDIERS];
        rows[0] = standing(v(0.0, 0.0, -10.0));
        let body = standing(v(2.0, 0.0, 0.0));
        let gone = crate::soldiers::Soldier {
            flags: crate::soldiers::OCCUPIED,
            ..body
        };
        let next = crate::soldiers::Soldier {
            generation: 1,
            ..body
        };
        let aim = cm(200, 100, (rules.hit_radius * -100.0) as i16);
        for (before, after, x) in [(body, body, 210), (body, gone, 200), (gone, body, 200)]
            .into_iter()
            .chain([(body, next, 200)])
        {
            rows[1] = before;
            let began = shot::stood(&rows);
            rows[1] = after;
            rows[1].position.x += 0.1;
            let bodies = Bodies::of(&rows, 0, &rules);
            let taken = carried(&world, &began, &bodies, aim);
            assert_eq!(taken, AimCm { x, ..aim }, "{before:?} {after:?}");
        }
    }
}
