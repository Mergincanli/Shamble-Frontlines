//! Coming back after a death: when a felled soldier stands again, and where (the Rules Builder's seam: the advisor
//! agent's condition 10 for the dummy and the hit). Its rule in this pull request is his COME-BACK (a) of 2026-11-30:
//! at his own spawn, after the down time, with full health, as a new generation of his row. Once they are wired, the
//! match's own rules of coming back take its body over: `loop_rules::tuning::RespawnTuning::respawn_wait` (his
//! RESPAWN-TIME (a), a fixed 10 s) answers when, and `loop_rules::respawn`'s `place` (the barracks, then the
//! buildings after it) where; nothing else in the simulation reads the down time.
//!
//! The down time is converted here once, when a match starts (`Rules::take`): the movement table's seconds as the
//! units a felled soldier's count holds, a 3,000th of a second (100 a tick), counted down as the weapon's timers are.
//! The world calls `come_back` once, in the tick a soldier falls, keeps its answer in the authority's part of the
//! state (`World::down`), counts it down from the next tick on, and stands him again on the first tick that leaves
//! none.

use crate::rules::{Rules, RulesError, units};
use crate::soldiers::SpawnPoint;
use crate::vec::V3;

/// When and where a felled soldier stands again: the units he stays down, and the point and the facing he stands at.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct ComeBack {
    /// The units left before he stands: 0 while he stands, or once he stood again.
    pub down: u16,
    pub at: V3,
    pub facing: [f32; 2],
}

impl ComeBack {
    /// Standing: nothing to wait for, and nowhere to go.
    pub const NONE: Self = Self {
        down: 0,
        at: V3::new(0.0, 0.0, 0.0),
        facing: [0.0; 2],
    };
}

/// When and where the soldier in `slot`, felled in `tick`, stands again; `spawn` is his own, the one he stood at when
/// the match began. This pull request's rule, his COME-BACK (a): at that spawn and facing as it says, after the
/// table's down time, whatever the slot and the tick (the Rules Builder's rules will read both).
#[must_use]
pub fn come_back(_slot: u16, spawn: &SpawnPoint, _tick: u32, rules: &Rules) -> ComeBack {
    ComeBack {
        down: rules.dummy_down,
        at: spawn.at,
        facing: spawn.facing,
    }
}

/// The movement table's down time (`dummy_down_time_s`) as the units a felled soldier's count starts from: whole
/// units above zero, the nearest to the table's seconds, and at most what the count holds (a `u16`: 65,535 units,
/// 21.845 s).
///
/// # Errors
/// A time that rounds to no unit or that the conversion refuses ([`RulesError::DownTime`]), and one past what the
/// count holds ([`RulesError::DownTooLong`]), each by the down time's name.
pub fn down_units(seconds: f64) -> Result<u16, RulesError> {
    let units = units(seconds).map_err(RulesError::DownTime)?;
    u16::try_from(units).map_err(|_| RulesError::DownTooLong(units))
}

#[cfg(test)]
mod tests {
    use content::time::DurationError;

    use super::*;
    use crate::time::UNITS_PER_TICK;

    /// The advisor agent's condition 11: his 4 s are exactly 120 ticks; a time that is no whole number of ticks keeps
    /// its own units (0.05 s is 150, a tick and a half, and the count does not round it to ticks); the count's top
    /// is taken and the unit past it refused by name; a time that rounds to no unit, and what the conversion refuses,
    /// are refused as a down time.
    #[test]
    fn the_down_time_is_whole_units_inside_what_its_count_holds() {
        assert_eq!(down_units(4.0), Ok(12_000));
        assert_eq!(12_000 / UNITS_PER_TICK, 120);
        assert_eq!(12_000 % UNITS_PER_TICK, 0);
        assert_eq!(down_units(0.05), Ok(150));
        assert_ne!(150 % UNITS_PER_TICK, 0);
        // The least: one unit, and the nearest unit is taken; a time nearer no unit than one is refused.
        assert_eq!(down_units(1.0 / 3_000.0), Ok(1));
        assert_eq!(down_units(0.6 / 3_000.0), Ok(1));
        assert_eq!(down_units(0.4 / 3_000.0), Err(RulesError::DownTime(None)));
        // The top: 65,535 units (21.845 s) is held, the unit past it is not.
        assert_eq!(down_units(65_535.0 / 3_000.0), Ok(u16::MAX));
        assert_eq!(
            down_units(65_536.0 / 3_000.0),
            Err(RulesError::DownTooLong(65_536))
        );
        assert_eq!(down_units(60.0), Err(RulesError::DownTooLong(180_000)));
        for (bad, why) in [
            (f64::NAN, DurationError::NotFinite),
            (f64::INFINITY, DurationError::NotFinite),
            (-0.1, DurationError::Negative),
            (1e300, DurationError::TooLong),
        ] {
            assert_eq!(down_units(bad), Err(RulesError::DownTime(Some(why))));
        }
        // Each refusal names the down time.
        assert_eq!(
            RulesError::DownTooLong(65_536).message(),
            "the dummy's down time is 65536 units, more than its count holds (65535, 21.845 s)"
        );
        assert_eq!(
            RulesError::DownTime(None).message(),
            "the dummy's down time is no whole number of units above zero"
        );
    }
}
