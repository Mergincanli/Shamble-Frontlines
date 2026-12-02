//! The aim as the simulation holds it: the world point a player aims at, in whole centimetres, as the command carries
//! it (protocol's `AimPoint`; ADR 0001 part 5). The point's metres are its centimetres over 100. And the rule that
//! makes one from a cursor's ray ([`aim_point`]): it lives here, in the simulation, because the point it gives is
//! replayed and, once a soldier faces it, hashed, so the float rules this crate is scanned for hold its arithmetic.

use crate::collision::{RAY_REACH, StaticWorld};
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

/// What an aim point lies on.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AimFrom {
    /// The first shape the ray meets within [`AIM_REACH_M`].
    Hit,
    /// The map's floor, where the ray comes down through it.
    Ground,
}

/// Metres as whole centimetres: the nearest one, a half going away from zero. Written as the cut toward zero and one
/// comparison, because the standard library's rounding would bring a maths routine into the players' file, where
/// the cut is one instruction; it is as exact: below 2^23 the part cut off is itself a float, so the comparison with
/// a half sees the true remainder, and from there on every float is whole. A number beyond `i32` becomes its nearest
/// end (the clamp into the map's box follows it); one that is not finite gives nothing, because a cast would turn it
/// into 0, a real point in the middle of a map.
fn whole_cm(metres: f32) -> Option<i32> {
    if !metres.is_finite() {
        return None;
    }
    let scaled = metres * 100.0;
    let whole = scaled.trunc();
    let nearest = if (scaled - whole).abs() >= 0.5 {
        whole + 1.0_f32.copysign(scaled)
    } else {
        whole
    };
    Some(nearest as i32)
}

/// The point a cursor's ray aims at, and what it lies on: the first shape the ray meets within [`AIM_REACH_M`] of its
/// origin, else the point where it comes down through the map's floor (the bounds' lower y; the old game's ground
/// plane, which had no reach either), else nothing. `direction` need not have length 1: the reach is in metres
/// whatever its length, down to a length of 400 / [`RAY_REACH`] metres (25/65,536 m, about 0.4 mm). A shorter one is
/// no direction: the cast counts its limit in multiples of the direction and holds it to [`RAY_REACH`], so it could
/// not look 400 m along it.
///
/// The point is in whole centimetres inside the map's box ([`StaticWorld::bounds_cm`]): each part is rounded
/// (`whole_cm`) and then held to the box by whole-number comparisons, so a crossing far outside the map lands on the
/// box's face. A point on the floor takes the box's lower y itself, never a rounding of the crossing's height, so it
/// lies on the floor to the bit. Nothing comes back for a ray that meets neither (one to the sky, one level with the
/// ground, one from below the floor, one with no direction or too short a one), for a ray with a number beyond the
/// cast's own reach ([`RAY_REACH`]; a number that is not finite included), for a crossing that is not finite, or on
/// a world with no box, where no aim is held. It never gives "no aim yet" ([`AimCm::NONE`]): that x lies outside
/// every box. It allocates nothing.
#[must_use]
pub fn aim_point(world: &StaticWorld, origin: V3, direction: V3) -> Option<(AimCm, AimFrom)> {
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
    let (at, from) = if let Some(hit) = world.cast_ray(origin, direction, reach) {
        let point = origin + direction.scale(hit.t);
        (
            [whole_cm(point.x)?, whole_cm(point.y)?, whole_cm(point.z)?],
            AimFrom::Hit,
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
    // The box lies inside the aim's reach, so each part fits its field.
    let aim = AimCm {
        x: i16::try_from(held(0)).ok()?,
        y: u16::try_from(held(1)).ok()?,
        z: i16::try_from(held(2)).ok()?,
    };
    Some((aim, from))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::movement_yard::{block, bounded_world};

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

    #[test]
    fn no_aim_yet_is_the_least_x_and_nothing_else() {
        assert_eq!(AimCm::NONE.x, -32_768);
        assert_eq!((AimCm::NONE.y, AimCm::NONE.z), (0, 0));
        // A point at the origin is a real aim, not "no aim yet".
        assert_ne!(AimCm { x: 0, y: 0, z: 0 }, AimCm::NONE);
    }
}
