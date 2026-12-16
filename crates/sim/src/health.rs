//! Health and damage as counts: whole hundredths of a point in a `u16`, because the falloff makes fractions of a
//! shot's points (a count of 65,535 holds 655.35 points). One rule makes every such count (`hundredths`): a soldier's
//! full health when a match starts, and each hit's damage when it lands.

/// Points of health as whole hundredths: the nearest, a half going up, of the `f32` the simulation reads; `None` for a
/// number that is not finite, is below zero, or is past what a count holds. Written as the cut toward zero and one
/// comparison, as `aim`'s centimetres are, so that no maths routine of the standard library enters the players' file:
/// below 2^23 the part cut off is itself a float, so the comparison with a half sees the true remainder.
#[must_use]
pub fn hundredths(points: f32) -> Option<u16> {
    let scaled = points * 100.0;
    if !scaled.is_finite() || scaled < 0.0 {
        return None;
    }
    let whole = scaled.trunc();
    let nearest = if scaled - whole >= 0.5 {
        whole + 1.0
    } else {
        whole
    };
    if nearest > f32::from(u16::MAX) {
        None
    } else {
        Some(nearest as u16)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// His dummy's 100 points and his SMG's 8 are whole counts; the falloff's shares of the 8 as the hit works them
    /// out in `f32` (0.6 at 25 m, 0.2 at 35 m and beyond) are 480 and 160; a half goes up; the count's top is taken
    /// and the hundredth past it refused, and so is what no count holds.
    #[test]
    fn points_are_the_nearest_whole_hundredths_a_count_holds() {
        assert_eq!(hundredths(100.0), Some(10_000));
        assert_eq!(hundredths(8.0), Some(800));
        assert_eq!(hundredths(8.0 * 0.6), Some(480));
        assert_eq!(hundredths(8.0 * 0.2), Some(160));
        // Exact halves in f32: 12.5 and 37.5 hundredths go up.
        assert_eq!(hundredths(0.125), Some(13));
        assert_eq!(hundredths(0.375), Some(38));
        assert_eq!(hundredths(0.124), Some(12));
        assert_eq!(hundredths(0.0), Some(0));
        assert_eq!(hundredths(-0.0), Some(0));
        assert_eq!(hundredths(0.004), Some(0));
        assert_eq!(hundredths(655.35), Some(u16::MAX));
        assert_eq!(hundredths(655.36), None);
        for no in [
            -0.01,
            -1.0,
            f32::NAN,
            f32::INFINITY,
            f32::NEG_INFINITY,
            f32::MAX,
        ] {
            assert_eq!(hundredths(no), None, "{no}");
        }
    }
}
