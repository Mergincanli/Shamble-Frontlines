//! The match's movement rules, worked out once from the content's movement table when a match starts (rust-reviewer
//! block 11.4): each number derived in f64 from the content's own doubles and narrowed to f32 once, the stamina in
//! whole units. Nothing here runs in a tick. The content's ranges keep a typing mistake out; what they let through
//! and no rule can use is refused here, by name.

use content::movement::Movement;
use content::time::{DurationError, units_from_seconds};

use crate::TICK_HZ;
use crate::come_back::down_units;
use crate::fmath::{facing_of, share_per_tick};
use crate::health::hundredths;
use crate::shot::{STOP_HEAD, STOP_LEGS};
use crate::soldiers::Targets;
use crate::time::UNITS_PER_TICK;
use crate::weapon::Gun;

/// The tick's length in seconds, as a double.
const DT_S: f64 = 1.0 / TICK_HZ as f64;

/// Where the headroom test stands a soldier's feet (his question 13, HEADROOM-FEET). His answer of 2026-11-29, (a):
/// "The game never counts a top at or below my soldier's feet as a wall." Both ways stay tested.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum HeadroomFeet {
    /// (b), his sandbox's own test (a top at or below his feet can be a wall by headroom): kept as a switch.
    SandboxTest,
    /// (a), the game's rule: a top at or below his feet is never a wall to him.
    OwnTopNeverWall,
}

/// The mode every match plays: (a), by his answer of 2026-11-29.
pub const HEADROOM_FEET: HeadroomFeet = HeadroomFeet::OwnTopNeverWall;

/// A match's movement rules: metres, seconds and shares unless a name says otherwise, each narrowed once.
#[derive(Debug, Clone, PartialEq)]
pub struct Rules {
    /// Walking speed, in metres a second; sprinting speed (the walk times the sprint multiplier); and the walk while
    /// aiming down the sights (the walk times its multiplier).
    pub walk: f32,
    pub sprint: f32,
    pub ads: f32,
    /// The share of the gap to the wished speed that one tick closes on the ground: with a wish held, and with none
    /// (the wish chooses, not whether the speed rises: his sandbox's movement.ts:95 at be608cad).
    pub ease_up: f32,
    pub ease_stop: f32,
    /// The same two shares in the air, where his air control scales the easing's rate inside the exponent (his
    /// sandbox's form, movement.ts:95-97; the advisor agent's ruling 4): at 100 % they are the ground shares' bits.
    pub ease_up_air: f32,
    pub ease_stop_air: f32,
    /// His body: its radius and its height, and the radius of his foot.
    pub radius: f32,
    pub height: f32,
    pub foot_radius: f32,
    /// The highest step he walks up without a jump.
    pub step_up: f32,
    /// What gravity adds to the downward speed in a tick, and half of it times the tick (the fall in a tick from rest).
    pub g_dt: f32,
    pub half_g_dt2: f32,
    /// The jump's upward speed: enough to lift his feet to the jump's reach less a step.
    pub take_off: f32,
    /// One over twice gravity, for the arc's true top.
    pub inv_two_g: f32,
    /// The stamina in whole units: full; what a tick of sprint takes; what a tick without it gives back; and the level
    /// at which the sprint returns after he ran dry.
    pub stamina_full: u64,
    pub drain: u64,
    pub refill: u64,
    pub returns_at: u64,
    /// The soft push between two soldiers: the share of the overlap one tick undoes, and the reach between centres.
    pub push_share: f32,
    pub push_reach: f32,
    /// The step's pull toward the foot (his sandbox's): its share a step, under what it is done, and how far.
    pub pull_share: f32,
    pub pull_done_under: f32,
    pub pull_to_foot: f32,
    /// How much above the step-up still counts as a step, and how far down he keeps to the ground.
    pub step_allowance: f32,
    pub snap_down: f32,
    /// The push's guards (his sandbox's numbers).
    pub push_height_gap: f32,
    pub push_sideways_share: f32,
    pub push_keep_going_share: f32,
    pub push_most_per_step: f32,
    pub push_head_on_gate: f32,
    pub push_keep_going_gate: f32,
    /// The steepest slope he can stand on, as its rise over its run (`body::too_steep`): exactly 1 at 45 degrees.
    pub slope_limit_tan: f32,
    /// How high above his feet his shots start (`shot::shot_start`).
    pub gun_height: f32,
    /// An aim nearer his centre than this, across the ground, turns neither him nor his shot (`aim::turn`).
    pub aim_dead_zone: f32,
    /// A dummy's full health, in hundredths of a point (`health::hundredths`): what a dummy stands with and comes
    /// back with. His own row holds it too, a stand-in that nothing lowers (no dummy shoots).
    pub dummy_health: u16,
    /// How long a felled dummy stays down, in units (`come_back::down_units`, the one reader of the table's time).
    pub dummy_down: u16,
    /// The upright cylinder a shot hits a soldier in, from his feet: its radius and its height.
    pub hit_radius: f32,
    pub hit_height: f32,
    /// How far above a head or below feet a level shot still hits.
    pub level_grace: f32,
    /// Where on that cylinder a hit is a head's (this high above his feet, or higher) and the legs' (lower than this),
    /// and what a hit on each part does to a shot's damage, in times the damage (`shot::body_part`,
    /// `Rules::part_times`).
    pub head_from: f32,
    pub legs_to: f32,
    pub head_times: f32,
    pub body_times: f32,
    pub legs_times: f32,
    /// The match's dummies' spawns: `take` gives none, and whoever makes a match with dummies sets them
    /// (`soldiers::target_spawns`). Its start stands a dummy at each, and a felled one comes back at its own.
    pub targets: Targets,
    /// Where the headroom test stands his feet.
    pub headroom_feet: HeadroomFeet,
    /// The match's gun, when it has one: `take` gives none, and whoever makes a match on a weapon document sets it
    /// (`Gun::take`). With none no weapon ever moves and the fire button does nothing.
    pub gun: Option<Gun>,
    /// His second gun, for the swap: `take` gives none, and with none the swap button does nothing.
    pub second: Option<Gun>,
}

/// A movement table that no match can be played on, though every value is inside its range.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum RulesError {
    /// The jump's reach is below the step-up: the take-off speed would be the root of a negative.
    ReachBelowStepUp {
        reach_m: f64,
        step_up_m: f64,
    },
    /// A sprint time or a refill time that is no whole number of units above zero (`None`: it rounds to none).
    SprintTime(Option<DurationError>),
    RefillTime(Option<DurationError>),
    /// A body shorter than twice its radius.
    BodyTooShort {
        height_m: f64,
        radius_m: f64,
    },
    /// A foot wider than the body.
    FootTooWide {
        foot_m: f64,
        radius_m: f64,
    },
    /// A gun held above his head.
    GunAboveHead {
        gun_m: f64,
        height_m: f64,
    },
    /// The parts' two heights out of order, or a head that begins above the cylinder a shot hits.
    HitParts {
        legs_to_m: f64,
        head_from_m: f64,
        height_m: f64,
    },
    /// A pull share outside 0 to 1 (1 included, 0 not).
    PullShare(f64),
    /// A pull rule its range holds above 0 that is 0 as the f32 the step reads, by the rule's own name: a double of
    /// half the least f32 above 0 or less narrows to 0, and then a pull never shrinks, or never ends (PULL-ZERO
    /// through the narrowing; rust-reviewer's Medium at 4d's close).
    NarrowedToZero(&'static str),
    /// A step allowance or a snap outside 0 to the step-up.
    StepAllowance {
        allowance_m: f64,
        step_up_m: f64,
    },
    SnapDown {
        snap_m: f64,
        step_up_m: f64,
    },
    /// A rule worked out from the table that is no finite number, by the rule's own name. The ranges let through
    /// values whose arithmetic leaves the numbers: an easing time near 1e-308 s gives a rate past every double, and
    /// that times an air control of 0 is no number; a gravity near 1e-40 gives an arc's top past every f32.
    NotFinite(&'static str),
    /// A dummy's health, in points, that is no count of hundredths from 1 to what a row's count holds (655.35).
    DummyHealth(f64),
    /// A dummy's down time that is no whole number of units above zero (`None`: it rounds to none).
    DownTime(Option<DurationError>),
    /// A dummy's down time of this many units, more than a felled soldier's count holds.
    DownTooLong(u32),
}

impl RulesError {
    /// The refusal in plain words.
    #[must_use]
    pub fn message(&self) -> String {
        match self {
            Self::ReachBelowStepUp { reach_m, step_up_m } => {
                format!(
                    "the jump's reach ({reach_m} m) is below the step-up ({step_up_m} m): no jump could reach it"
                )
            }
            Self::SprintTime(_) => {
                "the sprint time from full is no whole number of units above zero".to_owned()
            }
            Self::RefillTime(_) => {
                "the stamina's refill time is no whole number of units above zero".to_owned()
            }
            Self::BodyTooShort { height_m, radius_m } => {
                format!(
                    "the body is {height_m} m tall with a radius of {radius_m} m: it must be at least twice its radius"
                )
            }
            Self::FootTooWide { foot_m, radius_m } => {
                format!("the foot's radius ({foot_m} m) is above the body's ({radius_m} m)")
            }
            Self::GunAboveHead { gun_m, height_m } => {
                format!("the gun's height ({gun_m} m) is above his own ({height_m} m)")
            }
            Self::HitParts {
                legs_to_m,
                head_from_m,
                height_m,
            } => {
                format!(
                    "the legs end at {legs_to_m} m and the head begins at {head_from_m} m: they must be in that order, on the {height_m} m a shot hits"
                )
            }
            Self::PullShare(share) => {
                format!("the pull's share a step ({share}) is outside 0 to 1")
            }
            Self::NarrowedToZero(rule) => {
                format!(
                    "the rule {rule}, taken from this table, is 0 as the simulation reads it, though its range is above 0"
                )
            }
            Self::StepAllowance {
                allowance_m,
                step_up_m,
            } => {
                format!(
                    "the step allowance ({allowance_m} m) is outside 0 to the step-up ({step_up_m} m)"
                )
            }
            Self::SnapDown { snap_m, step_up_m } => {
                format!("the snap down ({snap_m} m) is outside 0 to the step-up ({step_up_m} m)")
            }
            Self::NotFinite(rule) => {
                format!("the rule {rule}, worked out from this table, is no finite number")
            }
            Self::DummyHealth(points) => {
                format!(
                    "the dummy's health ({points} points) is not 0.01 to 655.35 points: no count of hundredths holds it"
                )
            }
            Self::DownTime(_) => {
                "the dummy's down time is no whole number of units above zero".to_owned()
            }
            Self::DownTooLong(units) => {
                format!(
                    "the dummy's down time is {units} units, more than its count holds (65535, 21.845 s)"
                )
            }
        }
    }
}

/// A duration as whole units above zero, or why not.
pub(crate) fn units(seconds: f64) -> Result<u32, Option<DurationError>> {
    match units_from_seconds(seconds) {
        Ok(0) => Err(None),
        Ok(units) => Ok(units),
        Err(error) => Err(Some(error)),
    }
}

impl Rules {
    /// The rules of a match on this movement table.
    ///
    /// # Errors
    /// A table whose values no rule can use, by name ([`RulesError`]).
    pub fn take(m: &Movement) -> Result<Self, RulesError> {
        let (reach, step_up) = (m.jump_reach_m, m.step_up_m);
        if reach < step_up {
            return Err(RulesError::ReachBelowStepUp {
                reach_m: reach,
                step_up_m: step_up,
            });
        }
        if m.body_height_m < 2.0 * m.body_radius_m {
            return Err(RulesError::BodyTooShort {
                height_m: m.body_height_m,
                radius_m: m.body_radius_m,
            });
        }
        if m.foot_radius_m > m.body_radius_m {
            return Err(RulesError::FootTooWide {
                foot_m: m.foot_radius_m,
                radius_m: m.body_radius_m,
            });
        }
        // The gun's height is where a shot starts (`shot::shot_start`: the aim line's start, and Shoot's shots):
        // held to his height here, so that no reader meets a gun above his head.
        if m.gun_height_m > m.body_height_m {
            return Err(RulesError::GunAboveHead {
                gun_m: m.gun_height_m,
                height_m: m.body_height_m,
            });
        }
        let parts_in_order =
            m.hit_legs_to_m <= m.hit_head_from_m && m.hit_head_from_m <= m.hit_cylinder_height_m;
        if !parts_in_order {
            return Err(RulesError::HitParts {
                legs_to_m: m.hit_legs_to_m,
                head_from_m: m.hit_head_from_m,
                height_m: m.hit_cylinder_height_m,
            });
        }
        let pull_in_range = m.pull_share_per_step > 0.0 && m.pull_share_per_step <= 1.0;
        if !pull_in_range {
            return Err(RulesError::PullShare(m.pull_share_per_step));
        }
        let allowance_in_range = m.step_allowance_m >= 0.0 && m.step_allowance_m <= step_up;
        if !allowance_in_range {
            return Err(RulesError::StepAllowance {
                allowance_m: m.step_allowance_m,
                step_up_m: step_up,
            });
        }
        let snap_in_range = m.snap_down_m >= 0.0 && m.snap_down_m <= step_up;
        if !snap_in_range {
            return Err(RulesError::SnapDown {
                snap_m: m.snap_down_m,
                step_up_m: step_up,
            });
        }
        let sprint_units =
            u64::from(units(m.sprint_time_from_full_s).map_err(RulesError::SprintTime)?);
        let refill_units =
            u64::from(units(m.stamina_refill_time_s).map_err(RulesError::RefillTime)?);
        // A dummy's health and its time down, each a count: a health of no hundredth, or of more than a count holds,
        // is refused, and so is a time down its count cannot hold (`come_back::down_units`).
        let dummy_health = hundredths(m.dummy_health as f32)
            .filter(|count| *count > 0)
            .ok_or(RulesError::DummyHealth(m.dummy_health))?;
        let dummy_down = down_units(m.dummy_down_time_s)?;
        // Two u32 multiplied fit a u64; the content's ranges keep `full` far below 2^53, where the double is exact.
        let stamina_full = sprint_units * refill_units;
        let g = m.gravity_m_per_s2;
        // The easing's rates, ln 10 over each time, and the air control's factor on them (his sandbox's order: the
        // rate first, then times the air control over 100; never the time over it, which meets an infinity at 0 %).
        let up_rate = core::f64::consts::LN_10 / m.speed_up_time_to_90pct_s;
        let stop_rate = core::f64::consts::LN_10 / m.stop_time_to_10pct_s;
        let air = m.air_control_pct / 100.0;
        let [slope_sin, slope_cos] = facing_of(m.slope_limit_deg);
        let rules = Self {
            walk: m.walk_speed_m_per_s as f32,
            sprint: (m.walk_speed_m_per_s * m.sprint_multiplier) as f32,
            ads: (m.walk_speed_m_per_s * m.ads_speed_multiplier) as f32,
            ease_up: share_per_tick(up_rate, DT_S),
            ease_stop: share_per_tick(stop_rate, DT_S),
            ease_up_air: share_per_tick(up_rate * air, DT_S),
            ease_stop_air: share_per_tick(stop_rate * air, DT_S),
            radius: m.body_radius_m as f32,
            height: m.body_height_m as f32,
            foot_radius: m.foot_radius_m as f32,
            step_up: step_up as f32,
            g_dt: (g * DT_S) as f32,
            half_g_dt2: (g * DT_S * DT_S / 2.0) as f32,
            take_off: (2.0 * g * (reach - step_up)).sqrt() as f32,
            inv_two_g: (1.0 / (2.0 * g)) as f32,
            stamina_full,
            drain: u64::from(UNITS_PER_TICK) * refill_units,
            refill: u64::from(UNITS_PER_TICK) * sprint_units,
            returns_at: (stamina_full as f64 * m.sprint_returns_at_pct / 100.0).ceil() as u64,
            push_share: share_per_tick(m.push_strength_per_s, DT_S),
            push_reach: (2.0 * m.push_radius_m) as f32,
            pull_share: m.pull_share_per_step as f32,
            pull_done_under: m.pull_done_under_m as f32,
            pull_to_foot: (m.pull_to_foot_pct / 100.0) as f32,
            step_allowance: m.step_allowance_m as f32,
            snap_down: m.snap_down_m as f32,
            push_height_gap: m.push_height_gap_m as f32,
            push_sideways_share: m.push_sideways_share as f32,
            push_keep_going_share: m.push_keep_going_share as f32,
            push_most_per_step: m.push_most_m_per_step as f32,
            push_head_on_gate: m.push_head_on_gate_m_per_s as f32,
            push_keep_going_gate: m.push_keep_going_gate_m_per_s as f32,
            slope_limit_tan: slope_sin / slope_cos,
            gun_height: m.gun_height_m as f32,
            aim_dead_zone: m.aim_dead_zone_m as f32,
            dummy_health,
            dummy_down,
            hit_radius: m.hit_cylinder_radius_m as f32,
            hit_height: m.hit_cylinder_height_m as f32,
            level_grace: m.level_shot_height_grace_m as f32,
            head_from: m.hit_head_from_m as f32,
            legs_to: m.hit_legs_to_m as f32,
            head_times: m.head_damage_multiplier as f32,
            body_times: m.body_damage_multiplier as f32,
            legs_times: m.legs_damage_multiplier as f32,
            targets: Targets::NONE,
            headroom_feet: HEADROOM_FEET,
            gun: None,
            second: None,
        };
        // A rule that is no number would make his place no number in the first tick that reads it, and such a state
        // has no wire form: refused here, where the match starts, by the rule's name.
        if let Some(rule) = rules.not_finite() {
            return Err(RulesError::NotFinite(rule));
        }
        // PULL-ZERO through the narrowing: the ranges hold the pull's share and its end above 0 as doubles, but a
        // double of half the least f32 above 0 or less is 0 as the f32 the step reads (`movement.rs`, 2g): a share of
        // 0 never shrinks a pull, and a pull that ends under a length of 0 never ends. Read here from the rules
        // themselves, the very numbers the step reads.
        for (rule, value) in [
            ("pull_share", rules.pull_share),
            ("pull_done_under", rules.pull_done_under),
        ] {
            if value <= 0.0 {
                return Err(RulesError::NarrowedToZero(rule));
            }
        }
        Ok(rules)
    }

    /// The match's gun of this rank, as his row and a shot name it: 0 the first, 1 the second.
    #[must_use]
    pub const fn gun_of(&self, rank: u8) -> Option<&Gun> {
        match rank {
            0 => self.gun.as_ref(),
            1 => self.second.as_ref(),
            _ => None,
        }
    }

    /// What a hit on this part of a soldier does to a shot's damage, in times the damage: the part as the kind of the
    /// shot's stop (`shot::body_part`).
    #[must_use]
    pub const fn part_times(&self, stop: u8) -> f32 {
        match stop {
            STOP_HEAD => self.head_times,
            STOP_LEGS => self.legs_times,
            _ => self.body_times,
        }
    }

    /// The first rule that is no finite number, by its name. The pattern names every field, so a rule added later
    /// does not compile until it is listed here or set aside as a whole number.
    fn not_finite(&self) -> Option<&'static str> {
        #[rustfmt::skip]
        let Self {
            walk, sprint, ads, ease_up, ease_stop, ease_up_air, ease_stop_air, radius, height, foot_radius, step_up,
            g_dt, half_g_dt2, take_off, inv_two_g, stamina_full: _, drain: _, refill: _, returns_at: _, push_share,
            push_reach, pull_share, pull_done_under, pull_to_foot, step_allowance, snap_down, push_height_gap,
            push_sideways_share, push_keep_going_share, push_most_per_step, push_head_on_gate, push_keep_going_gate,
            slope_limit_tan, gun_height, aim_dead_zone, dummy_health: _, dummy_down: _, hit_radius, hit_height,
            level_grace, head_from, legs_to, head_times, body_times, legs_times, targets: _, headroom_feet: _, gun: _,
            second: _,
        } = *self;
        #[rustfmt::skip]
        let floats = [
            ("walk", walk), ("sprint", sprint), ("ads", ads), ("ease_up", ease_up), ("ease_stop", ease_stop),
            ("ease_up_air", ease_up_air), ("ease_stop_air", ease_stop_air), ("radius", radius), ("height", height),
            ("foot_radius", foot_radius), ("step_up", step_up), ("g_dt", g_dt), ("half_g_dt2", half_g_dt2),
            ("take_off", take_off), ("inv_two_g", inv_two_g), ("push_share", push_share), ("push_reach", push_reach),
            ("pull_share", pull_share), ("pull_done_under", pull_done_under), ("pull_to_foot", pull_to_foot),
            ("step_allowance", step_allowance), ("snap_down", snap_down), ("push_height_gap", push_height_gap),
            ("push_sideways_share", push_sideways_share), ("push_keep_going_share", push_keep_going_share),
            ("push_most_per_step", push_most_per_step), ("push_head_on_gate", push_head_on_gate),
            ("push_keep_going_gate", push_keep_going_gate), ("slope_limit_tan", slope_limit_tan),
            ("gun_height", gun_height), ("aim_dead_zone", aim_dead_zone), ("hit_radius", hit_radius),
            ("hit_height", hit_height), ("level_grace", level_grace), ("head_from", head_from), ("legs_to", legs_to),
            ("head_times", head_times), ("body_times", body_times), ("legs_times", legs_times),
        ];
        let mut named = floats.into_iter();
        named
            .find(|(_, value)| !value.is_finite())
            .map(|(rule, _)| rule)
    }

    /// The same rules with the other headroom mode, for the tests that run each layout under both.
    #[cfg(test)]
    #[must_use]
    pub fn with_headroom_feet(self, headroom_feet: HeadroomFeet) -> Self {
        Self {
            headroom_feet,
            ..self
        }
    }

    /// The same rules with no slope limit (90 degrees' tangent, which no table can hold), for the yard's tests that
    /// run a ramp steeper than his 45 degrees to measure another rule on it.
    #[cfg(test)]
    #[must_use]
    pub fn with_no_slope_limit(self) -> Self {
        Self {
            slope_limit_tan: f32::INFINITY,
            ..self
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The made-up movement table of the content crate's tests (never his values).
    fn table() -> Movement {
        let tree = content::json::parse(content::movement::TEST_TEXT.as_bytes())
            .expect("the test text parses");
        content::movement::read(&tree).expect("the test text is a movement table")
    }

    /// Every rule by name, as a number: the destructuring names every field, so a field added to `Rules` and left
    /// out here does not compile.
    fn numbers(rules: &Rules) -> Vec<(&'static str, f64)> {
        let Rules {
            walk,
            sprint,
            ads,
            ease_up,
            ease_stop,
            ease_up_air,
            ease_stop_air,
            radius,
            height,
            foot_radius,
            step_up,
            g_dt,
            half_g_dt2,
            take_off,
            inv_two_g,
            stamina_full,
            drain,
            refill,
            returns_at,
            push_share,
            push_reach,
            pull_share,
            pull_done_under,
            pull_to_foot,
            step_allowance,
            snap_down,
            push_height_gap,
            push_sideways_share,
            push_keep_going_share,
            push_most_per_step,
            push_head_on_gate,
            push_keep_going_gate,
            slope_limit_tan,
            gun_height,
            aim_dead_zone,
            dummy_health,
            dummy_down,
            hit_radius,
            hit_height,
            level_grace,
            head_from,
            legs_to,
            head_times,
            body_times,
            legs_times,
            targets,
            headroom_feet,
            gun,
            second,
        } = rules;
        let float = |value: &f32| f64::from(*value);
        let whole = |value: &u64| *value as f64;
        let count = |value: &u16| f64::from(*value);
        vec![
            ("walk", float(walk)),
            ("sprint", float(sprint)),
            ("ads", float(ads)),
            ("ease_up", float(ease_up)),
            ("ease_stop", float(ease_stop)),
            ("ease_up_air", float(ease_up_air)),
            ("ease_stop_air", float(ease_stop_air)),
            ("radius", float(radius)),
            ("height", float(height)),
            ("foot_radius", float(foot_radius)),
            ("step_up", float(step_up)),
            ("g_dt", float(g_dt)),
            ("half_g_dt2", float(half_g_dt2)),
            ("take_off", float(take_off)),
            ("inv_two_g", float(inv_two_g)),
            ("stamina_full", whole(stamina_full)),
            ("drain", whole(drain)),
            ("refill", whole(refill)),
            ("returns_at", whole(returns_at)),
            ("push_share", float(push_share)),
            ("push_reach", float(push_reach)),
            ("pull_share", float(pull_share)),
            ("pull_done_under", float(pull_done_under)),
            ("pull_to_foot", float(pull_to_foot)),
            ("step_allowance", float(step_allowance)),
            ("snap_down", float(snap_down)),
            ("push_height_gap", float(push_height_gap)),
            ("push_sideways_share", float(push_sideways_share)),
            ("push_keep_going_share", float(push_keep_going_share)),
            ("push_most_per_step", float(push_most_per_step)),
            ("push_head_on_gate", float(push_head_on_gate)),
            ("push_keep_going_gate", float(push_keep_going_gate)),
            ("slope_limit_tan", float(slope_limit_tan)),
            ("gun_height", float(gun_height)),
            ("aim_dead_zone", float(aim_dead_zone)),
            ("dummy_health", count(dummy_health)),
            ("dummy_down", count(dummy_down)),
            ("hit_radius", float(hit_radius)),
            ("hit_height", float(hit_height)),
            ("level_grace", float(level_grace)),
            ("head_from", float(head_from)),
            ("legs_to", float(legs_to)),
            ("head_times", float(head_times)),
            ("body_times", float(body_times)),
            ("legs_times", float(legs_times)),
            (
                "headroom_feet",
                if *headroom_feet == HeadroomFeet::SandboxTest {
                    0.0
                } else {
                    1.0
                },
            ),
            // No movement table gives a gun: a match's weapon document does (`Gun::take`).
            ("gun", f64::from(u8::from(gun.is_some()))),
            ("second", f64::from(u8::from(second.is_some()))),
            // Nor a dummy: a match made with dummies takes them from its map (`soldiers::target_spawns`).
            ("targets", f64::from(u8::from(*targets != Targets::NONE))),
        ]
    }

    /// Each of the 41 fields reaches its own rules and no other: one value moved at a time changes exactly the rules
    /// that use it (rust-reviewer 11.7 row 2; its plant, the stop's easing taken from the speed-up time, is red here).
    /// The gun's height reaches the shot's start alone (the refusal below holds it to his height), the close aim the
    /// keep of his facing alone, and each of a dummy's five and of the parts' five its own count or measure.
    #[test]
    fn each_field_reaches_its_own_rules_and_no_other() {
        type Move = fn(&mut Movement);
        #[rustfmt::skip]
        let moves: [(&str, Move, &[&str]); 41] = [
            ("walk_speed_m_per_s", |m| m.walk_speed_m_per_s *= 0.9, &["walk", "sprint", "ads"]),
            ("sprint_multiplier", |m| m.sprint_multiplier *= 0.9, &["sprint"]),
            ("speed_up_time_to_90pct_s", |m| m.speed_up_time_to_90pct_s *= 0.9, &["ease_up", "ease_up_air"]),
            ("stop_time_to_10pct_s", |m| m.stop_time_to_10pct_s *= 0.9, &["ease_stop", "ease_stop_air"]),
            ("air_control_pct", |m| m.air_control_pct *= 0.9, &["ease_up_air", "ease_stop_air"]),
            ("body_radius_m", |m| m.body_radius_m *= 0.9, &["radius"]),
            ("jump_reach_m", |m| m.jump_reach_m *= 0.9, &["take_off"]),
            ("gravity_m_per_s2", |m| m.gravity_m_per_s2 *= 0.9, &["g_dt", "half_g_dt2", "take_off", "inv_two_g"]),
            ("step_up_m", |m| m.step_up_m *= 0.9, &["step_up", "take_off"]),
            ("sprint_time_from_full_s", |m| m.sprint_time_from_full_s *= 0.9, &["stamina_full", "refill", "returns_at"]),
            ("stamina_refill_time_s", |m| m.stamina_refill_time_s *= 0.9, &["stamina_full", "drain", "returns_at"]),
            ("sprint_returns_at_pct", |m| m.sprint_returns_at_pct *= 0.9, &["returns_at"]),
            ("push_strength_per_s", |m| m.push_strength_per_s *= 0.9, &["push_share"]),
            ("push_radius_m", |m| m.push_radius_m *= 0.9, &["push_reach"]),
            ("ads_speed_multiplier", |m| m.ads_speed_multiplier *= 0.9, &["ads"]),
            ("body_height_m", |m| m.body_height_m *= 0.9, &["height"]),
            ("foot_radius_m", |m| m.foot_radius_m *= 0.9, &["foot_radius"]),
            ("pull_share_per_step", |m| m.pull_share_per_step *= 0.9, &["pull_share"]),
            ("pull_done_under_m", |m| m.pull_done_under_m *= 0.9, &["pull_done_under"]),
            ("pull_to_foot_pct", |m| m.pull_to_foot_pct *= 0.9, &["pull_to_foot"]),
            ("step_allowance_m", |m| m.step_allowance_m *= 0.9, &["step_allowance"]),
            ("snap_down_m", |m| m.snap_down_m *= 0.9, &["snap_down"]),
            ("push_height_gap_m", |m| m.push_height_gap_m *= 0.9, &["push_height_gap"]),
            ("push_sideways_share", |m| m.push_sideways_share *= 0.9, &["push_sideways_share"]),
            ("push_keep_going_share", |m| m.push_keep_going_share *= 0.9, &["push_keep_going_share"]),
            ("push_most_m_per_step", |m| m.push_most_m_per_step *= 0.9, &["push_most_per_step"]),
            ("push_head_on_gate_m_per_s", |m| m.push_head_on_gate_m_per_s *= 0.9, &["push_head_on_gate"]),
            ("push_keep_going_gate_m_per_s", |m| m.push_keep_going_gate_m_per_s *= 0.9, &["push_keep_going_gate"]),
            ("gun_height_m", |m| m.gun_height_m *= 0.9, &["gun_height"]),
            ("aim_dead_zone_m", |m| m.aim_dead_zone_m *= 0.9, &["aim_dead_zone"]),
            ("dummy_health", |m| m.dummy_health *= 0.9, &["dummy_health"]),
            ("dummy_down_time_s", |m| m.dummy_down_time_s *= 0.9, &["dummy_down"]),
            ("hit_cylinder_radius_m", |m| m.hit_cylinder_radius_m *= 0.9, &["hit_radius"]),
            ("hit_cylinder_height_m", |m| m.hit_cylinder_height_m *= 0.9, &["hit_height"]),
            ("level_shot_height_grace_m", |m| m.level_shot_height_grace_m *= 0.9, &["level_grace"]),
            ("slope_limit_deg", |m| m.slope_limit_deg *= 0.9, &["slope_limit_tan"]),
            ("hit_head_from_m", |m| m.hit_head_from_m *= 0.9, &["head_from"]),
            ("hit_legs_to_m", |m| m.hit_legs_to_m *= 0.9, &["legs_to"]),
            ("head_damage_multiplier", |m| m.head_damage_multiplier *= 0.9, &["head_times"]),
            ("body_damage_multiplier", |m| m.body_damage_multiplier *= 0.9, &["body_times"]),
            ("legs_damage_multiplier", |m| m.legs_damage_multiplier *= 0.9, &["legs_times"]),
        ];
        let base = numbers(&Rules::take(&table()).expect("the test table plays"));
        let mut named: Vec<&str> = moves.iter().map(|(field, _, _)| *field).collect();
        named.sort_unstable();
        let mut fields: Vec<&str> = content::movement::FIELDS
            .iter()
            .map(|field| field.name)
            .collect();
        fields.sort_unstable();
        assert_eq!(
            named, fields,
            "every field of the movement kind is moved once"
        );
        for (field, change, uses) in moves {
            let mut moved = table();
            change(&mut moved);
            let rules =
                Rules::take(&moved).unwrap_or_else(|error| panic!("{field}: {}", error.message()));
            let changed: Vec<&str> = numbers(&rules)
                .iter()
                .zip(&base)
                .filter(|((_, now), (_, before))| now.to_bits() != before.to_bits())
                .map(|((name, _), _)| *name)
                .collect();
            assert_eq!(changed, uses, "{field}");
        }
    }

    /// A slope limit of 90 degrees, which only a table built in code holds (a content file's ends at 89), has no
    /// steepness as a number: it is refused by its rule's name. His 45 degrees are exactly a rise of the run's length.
    #[test]
    fn a_table_at_90_degrees_is_refused_by_name() {
        let tan = |slope_limit_deg: f64| {
            Rules::take(&Movement {
                slope_limit_deg,
                ..table()
            })
            .map(|rules| rules.slope_limit_tan)
        };
        assert_eq!(tan(90.0), Err(RulesError::NotFinite("slope_limit_tan")));
        assert_eq!(tan(45.0), Ok(1.0));
        assert!(tan(89.0).is_ok_and(|tan| (57.0..58.0).contains(&tan)));
        assert!(tan(10.0).is_ok_and(|tan| (0.176..0.177).contains(&tan)));
    }

    /// What the ranges let through and no rule can use is refused, each by its own name; each limit itself plays.
    #[test]
    fn what_no_rule_can_use_is_refused_by_name() {
        type Move = fn(&mut Movement);
        let refused = |change: Move| {
            let mut moved = table();
            change(&mut moved);
            Rules::take(&moved).map(|_| ())
        };
        let plays = |change: Move| refused(change).is_ok();
        assert_eq!(
            refused(|m| m.jump_reach_m = 0.4),
            Err(RulesError::ReachBelowStepUp {
                reach_m: 0.4,
                step_up_m: 0.5
            })
        );
        assert!(plays(|m| m.jump_reach_m = m.step_up_m));
        assert_eq!(
            refused(|m| m.sprint_time_from_full_s = 1e-9),
            Err(RulesError::SprintTime(None))
        );
        assert_eq!(
            refused(|m| m.stamina_refill_time_s = 1e-9),
            Err(RulesError::RefillTime(None))
        );
        assert_eq!(
            refused(|m| m.stamina_refill_time_s = f64::INFINITY),
            Err(RulesError::RefillTime(Some(DurationError::NotFinite)))
        );
        assert_eq!(
            refused(|m| m.body_height_m = 0.9),
            Err(RulesError::BodyTooShort {
                height_m: 0.9,
                radius_m: 0.5
            })
        );
        assert!(plays(|m| m.body_height_m = 1.0));
        assert_eq!(
            refused(|m| m.foot_radius_m = 0.6),
            Err(RulesError::FootTooWide {
                foot_m: 0.6,
                radius_m: 0.5
            })
        );
        assert!(plays(|m| m.foot_radius_m = m.body_radius_m));
        // The gun's height against his own: the test table's body is 1.75 m. At his height it plays; the next double
        // above is refused; and a body shortened under the gun is refused by the gun's name, not the body's.
        assert_eq!(
            refused(|m| m.gun_height_m = 1.8),
            Err(RulesError::GunAboveHead {
                gun_m: 1.8,
                height_m: 1.75
            })
        );
        assert!(plays(|m| m.gun_height_m = m.body_height_m));
        assert!(!plays(
            |m| m.gun_height_m = f64::from_bits(m.body_height_m.to_bits() + 1)
        ));
        assert_eq!(
            refused(|m| (m.body_height_m, m.gun_height_m) = (1.0, 1.36)),
            Err(RulesError::GunAboveHead {
                gun_m: 1.36,
                height_m: 1.0
            })
        );
        // The parts' two heights: in order and on the cylinder (1.7 m in the test table), each limit itself taken.
        assert_eq!(
            refused(|m| m.hit_legs_to_m = 1.6),
            Err(RulesError::HitParts {
                legs_to_m: 1.6,
                head_from_m: 1.5,
                height_m: 1.7
            })
        );
        assert_eq!(
            refused(|m| m.hit_head_from_m = 1.8),
            Err(RulesError::HitParts {
                legs_to_m: 0.5,
                head_from_m: 1.8,
                height_m: 1.7
            })
        );
        assert!(plays(|m| m.hit_legs_to_m = m.hit_head_from_m));
        assert!(plays(|m| m.hit_head_from_m = m.hit_cylinder_height_m));
        assert_eq!(
            refused(|m| m.pull_share_per_step = 0.0),
            Err(RulesError::PullShare(0.0))
        );
        assert_eq!(
            refused(|m| m.pull_share_per_step = 1.5),
            Err(RulesError::PullShare(1.5))
        );
        assert!(plays(|m| m.pull_share_per_step = 1.0));
        // PULL-ZERO through the narrowing (rust-reviewer's Medium at 4d's close): a share or an end above 0 as a
        // double that is 0 as the f32 the step reads is refused by its rule's name. Half the least f32 above 0 narrows
        // to 0 (ties to even); the next double narrows to that least f32, and plays.
        assert_eq!(
            refused(|m| m.pull_share_per_step = 1e-46),
            Err(RulesError::NarrowedToZero("pull_share"))
        );
        assert_eq!(
            refused(|m| m.pull_done_under_m = 1e-46),
            Err(RulesError::NarrowedToZero("pull_done_under"))
        );
        assert_eq!(
            refused(|m| m.pull_done_under_m = f64::from(f32::from_bits(1)) / 2.0),
            Err(RulesError::NarrowedToZero("pull_done_under"))
        );
        assert!(plays(|m| m.pull_done_under_m = f64::from_bits(
            (f64::from(f32::from_bits(1)) / 2.0).to_bits() + 1
        )));
        assert_eq!(
            refused(|m| m.step_allowance_m = 0.6),
            Err(RulesError::StepAllowance {
                allowance_m: 0.6,
                step_up_m: 0.5
            })
        );
        assert_eq!(
            refused(|m| m.step_allowance_m = -0.1),
            Err(RulesError::StepAllowance {
                allowance_m: -0.1,
                step_up_m: 0.5
            })
        );
        assert!(plays(|m| m.step_allowance_m = m.step_up_m));
        assert_eq!(
            refused(|m| m.snap_down_m = 0.6),
            Err(RulesError::SnapDown {
                snap_m: 0.6,
                step_up_m: 0.5
            })
        );
        assert!(plays(|m| m.snap_down_m = 0.0));
        // RULES-FINITE (rust-reviewer's L1 at 4c-2's close): values inside their ranges whose arithmetic leaves the
        // numbers. An easing time near 1e-308 s gives a rate past every double; times an air control of 0 that is
        // no number. With the test table's air control of 100 the same time plays: it eases at once.
        assert_eq!(
            refused(|m| (m.speed_up_time_to_90pct_s, m.air_control_pct) = (1e-308, 0.0)),
            Err(RulesError::NotFinite("ease_up_air"))
        );
        assert_eq!(
            refused(|m| (m.stop_time_to_10pct_s, m.air_control_pct) = (1e-308, 0.0)),
            Err(RulesError::NotFinite("ease_stop_air"))
        );
        assert!(plays(|m| m.speed_up_time_to_90pct_s = 1e-308));
        assert!(plays(
            |m| (m.speed_up_time_to_90pct_s, m.air_control_pct) = (0.02, 0.0)
        ));
        // A gravity near nothing: one over twice of it is past every f32 (the arc's top), though a double holds it.
        assert_eq!(
            refused(|m| m.gravity_m_per_s2 = 1e-40),
            Err(RulesError::NotFinite("inv_two_g"))
        );
        assert!(plays(|m| m.gravity_m_per_s2 = 1e-30));
        // Each refusal says what is wrong in its own words.
        let errors = [
            RulesError::ReachBelowStepUp {
                reach_m: 0.4,
                step_up_m: 0.5,
            },
            RulesError::SprintTime(None),
            RulesError::RefillTime(None),
            RulesError::BodyTooShort {
                height_m: 0.9,
                radius_m: 0.5,
            },
            RulesError::FootTooWide {
                foot_m: 0.6,
                radius_m: 0.5,
            },
            RulesError::GunAboveHead {
                gun_m: 1.8,
                height_m: 1.75,
            },
            RulesError::HitParts {
                legs_to_m: 1.6,
                head_from_m: 1.5,
                height_m: 1.7,
            },
            RulesError::PullShare(0.0),
            RulesError::NarrowedToZero("pull_share"),
            RulesError::StepAllowance {
                allowance_m: 0.6,
                step_up_m: 0.5,
            },
            RulesError::SnapDown {
                snap_m: 0.6,
                step_up_m: 0.5,
            },
            RulesError::NotFinite("ease_up_air"),
            RulesError::NotFinite("inv_two_g"),
            RulesError::DummyHealth(655.36),
            RulesError::DownTime(None),
            RulesError::DownTooLong(65_536),
        ];
        let mut messages: Vec<String> = errors.iter().map(RulesError::message).collect();
        messages.sort_unstable();
        messages.dedup();
        assert_eq!(messages.len(), errors.len());
    }

    /// A dummy's two counts (the advisor agent's conditions 3 and 11): his table's 100 points and 4 s are 10,000
    /// hundredths and 12,000 units; a health of no hundredth, or of more than a count holds, is refused by its number,
    /// and both ends play; a time down its count cannot hold is refused by its units (`come_back`'s test holds the
    /// time's own edges).
    #[test]
    fn a_dummy_s_health_and_time_down_are_counts_or_refused_by_name() {
        type Move = fn(&mut Movement);
        let take = |change: Move| {
            let mut moved = table();
            change(&mut moved);
            Rules::take(&moved).map(|rules| (rules.dummy_health, rules.dummy_down))
        };
        let his = |m: &mut Movement| {
            m.dummy_health = 100.0;
            m.dummy_down_time_s = 4.0;
        };
        assert_eq!(take(his), Ok((10_000, 12_000)));
        let health = |change: Move| take(change).map(|(health, _)| health);
        assert_eq!(health(|m| m.dummy_health = 655.35), Ok(u16::MAX));
        assert_eq!(health(|m| m.dummy_health = 0.01), Ok(1));
        assert_eq!(
            health(|m| m.dummy_health = 655.36),
            Err(RulesError::DummyHealth(655.36))
        );
        assert_eq!(
            health(|m| m.dummy_health = 1000.0),
            Err(RulesError::DummyHealth(1000.0))
        );
        assert_eq!(
            health(|m| m.dummy_health = 0.004),
            Err(RulesError::DummyHealth(0.004))
        );
        assert_eq!(
            take(|m| m.dummy_down_time_s = 60.0),
            Err(RulesError::DownTooLong(180_000))
        );
        assert_eq!(
            take(|m| m.dummy_down_time_s = 1e-9),
            Err(RulesError::DownTime(None))
        );
        assert_eq!(
            RulesError::DummyHealth(655.36).message(),
            "the dummy's health (655.36 points) is not 0.01 to 655.35 points: no count of hundredths holds it"
        );
    }

    /// The shares against the correctly rounded f32 of 1 - exp(-x), x the double the rule works out
    /// (`.checkpoints/cs4c-soldier/share-ref-c3.py`, Python decimal at 60 digits): the easing over its times to a
    /// tenth from 0.01 to 5 s, the push over strengths from 0.5 to 100 a second, each within one f32 step. That holds
    /// for every easing time in (0, 5] and for a push strength of 0 or at least 1e-7 a second (rust-reviewer's block
    /// 17, Q4, measured); below that, libm's exp gives 1 + x and the share falls on a coarser grid: the same bits on
    /// every target, only less exact.
    #[test]
    fn the_shares_are_within_one_step_of_a_decimal_reference() {
        #[rustfmt::skip]
        let easing: [(f64, u32); 8] = [
            (0.01, 0x3f7f_e195), (0.05, 0x3f48_d8b2), (0.1, 0x3f09_2ce2), (0.25, 0x3e87_59e6),
            (0.5, 0x3e11_b82b), (1.0, 0x3d97_4f10), (2.0, 0x3d1a_363b), (5.0, 0x3c79_954b),
        ];
        #[rustfmt::skip]
        let push: [(f64, u32); 5] = [
            (0.5, 0x3c87_66e0), (1.0, 0x3d06_4869), (10.0, 0x3e91_22cf), (50.0, 0x3f4f_a5d9), (100.0, 0x3f76_de12),
        ];
        let step = |got: f32, reference: u32| got.to_bits().abs_diff(reference);
        for (time, reference) in easing {
            let mut moved = table();
            moved.speed_up_time_to_90pct_s = time;
            moved.stop_time_to_10pct_s = time;
            let rules = Rules::take(&moved).expect("plays");
            assert!(
                step(rules.ease_up, reference) <= 1,
                "{time}: {:08x}",
                rules.ease_up.to_bits()
            );
            assert_eq!(rules.ease_up.to_bits(), rules.ease_stop.to_bits(), "{time}");
        }
        for (strength, reference) in push {
            let mut moved = table();
            moved.push_strength_per_s = strength;
            let rules = Rules::take(&moved).expect("plays");
            assert!(
                step(rules.push_share, reference) <= 1,
                "{strength}: {:08x}",
                rules.push_share.to_bits()
            );
        }
        // The air shares (the advisor agent's ruling 4), the rate times the air control over 100, against
        // `.checkpoints/cs4c-soldier/share-ref-c5.py` at the content's shortest and longest times: 0 % closes nothing,
        // and at 100 % each air share is its ground share by bits.
        #[rustfmt::skip]
        let air: [(f64, f64, u32); 8] = [
            (0.02, 0.0, 0x0000_0000), (0.02, 1.0, 0x3d1a_363b), (0.02, 50.0, 0x3f5a_6ca1), (0.02, 100.0, 0x3f7a_7c12),
            (5.0, 0.0, 0x0000_0000), (5.0, 1.0, 0x3920_f334), (5.0, 50.0, 0x3bfa_8a7e), (5.0, 100.0, 0x3c79_954b),
        ];
        for (time, control, reference) in air {
            let mut moved = table();
            moved.speed_up_time_to_90pct_s = time;
            moved.stop_time_to_10pct_s = time;
            moved.air_control_pct = control;
            let rules = Rules::take(&moved).expect("plays");
            let case = format!(
                "{time} s at {control} %: {:08x}",
                rules.ease_up_air.to_bits()
            );
            assert!(step(rules.ease_up_air, reference) <= 1, "{case}");
            assert_eq!(
                rules.ease_up_air.to_bits(),
                rules.ease_stop_air.to_bits(),
                "{case}"
            );
            if control == 0.0 {
                assert_eq!(rules.ease_up_air.to_bits(), 0, "{case}");
            }
            if control == 100.0 {
                assert_eq!(
                    rules.ease_up_air.to_bits(),
                    rules.ease_up.to_bits(),
                    "{case}"
                );
                assert_eq!(
                    rules.ease_stop_air.to_bits(),
                    rules.ease_stop.to_bits(),
                    "{case}"
                );
            }
        }
    }

    /// The stamina in whole units: from full, a sprint lasts its time in ticks, and a refill from empty its time.
    #[test]
    fn the_stamina_counts_whole_units() {
        let rules = Rules::take(&table()).expect("plays");
        // The test table: 8 s of sprint, 4 s of refill, the sprint back at 25 % (24,000 and 12,000 units).
        assert_eq!(rules.stamina_full, 24_000 * 12_000);
        assert_eq!(rules.stamina_full / rules.drain, 8 * u64::from(TICK_HZ));
        assert_eq!(rules.stamina_full / rules.refill, 4 * u64::from(TICK_HZ));
        assert_eq!(rules.returns_at, rules.stamina_full / 4);
        // His answer of 2026-11-29 to HEADROOM-FEET: (a) is what every match plays; (b) stays a switch.
        assert_eq!(HEADROOM_FEET, HeadroomFeet::OwnTopNeverWall);
        assert_eq!(rules.headroom_feet, HEADROOM_FEET);
        assert_eq!(
            rules
                .clone()
                .with_headroom_feet(HeadroomFeet::SandboxTest)
                .headroom_feet,
            HeadroomFeet::SandboxTest
        );
    }
}
