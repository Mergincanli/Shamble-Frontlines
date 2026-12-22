//! A soldier's weapon: its part of his row, the gun's rules, and the owner's part of its step (ADR 0004 part 4:
//! timers count whole units; ADR 0001 part 5: a fire edge meets the server's own cooldown).
//!
//! The step and the weapon's state hold no float. The timers count units of a 3,000th of a second (`crate::time`),
//! 100 to a tick, so a gun whose interval is no whole number of ticks keeps its rate: what is left of a tick when a
//! shot leaves is carried into the next gap. The step takes the gun's timers, his own weapon state, whether he
//! sprints this tick and the tick's fire value, and nothing else: no static world, no other row, no random stream.
//! So it is the part a client can run for its own soldier later. What a shot does in the world is the authority's
//! part (`shot::fire`, called by the world's shot phase), and it alone reads the gun's three floats: its range and
//! the tangents of its two spreads.

use content::time::{DurationError, units_from_seconds};
use content::weapon::Weapon as Table;

use crate::aim::AimCm;
use crate::fmath::tangent_of;
use crate::health::hundredths;
use crate::time::UNITS_PER_TICK;

/// A tick, as the weapon's timers count it.
const TICK: u16 = {
    assert!(UNITS_PER_TICK <= u16::MAX as u32);
    UNITS_PER_TICK as u16
};

/// A weapon flag: a click made while the gun could not fire waits for it.
pub const CLICK_KEPT: u8 = 1 << 0;
/// Every flag bit a weapon's state has.
pub const ALL_FLAGS: u8 = CLICK_KEPT;

/// The weapon's part of a soldier's row: 10 bytes of the canonical state.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Weapon {
    /// The gun he holds: its rank among the match's guns (0: the one there is).
    pub gun: u8,
    /// The flag bits above.
    pub flags: u8,
    /// Units from the instant of the tick that wrote it until his next shot is due: 0 when none is owed. A shot
    /// leaves on the first tick at or after its due instant.
    pub cooldown: u16,
    /// Units from the instant of the tick that wrote it until the gun is up after a sprint: 0 when it is up.
    pub raise: u16,
    /// The magazine's rounds and what is left of a reload. Both stay 0 until the magazine and the reload come: the
    /// state has their room from the start (AMMO-HALF (a) in the decisions file).
    pub ammo: u16,
    pub reload: u16,
}

impl Weapon {
    /// No gun fired and none waiting: every field zero, as in an empty row.
    pub const NONE: Self = Self {
        gun: 0,
        flags: 0,
        cooldown: 0,
        raise: 0,
        ammo: 0,
        reload: 0,
    };
}

/// A gun's rules, worked out once when a match starts (`Gun::take`): its three timers in whole units, which the
/// owner's step reads, and its range, the tangents of its two spreads, its damage and its falloff, which only the
/// authority's shot reads. No `Eq`: the floats are compared bit for bit by the tests that need it.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Gun {
    /// The time between two shots: a tick or more, so at most one shot leaves in a tick.
    pub interval: u16,
    /// What a sprinting tick sets the weapon's `raise` to: the wait after a sprint, and the tick that sets it.
    pub raise: u16,
    /// A click made while the gun cannot fire is kept when at most this much of the gap between two shots is left.
    pub click_keep: u16,
    /// How far a shot goes, in metres: the table's range as an `f32`, which the page's line takes too.
    pub range_m: f32,
    /// How far a shot may turn sideways for each unit of its way, from the hip and at the sights: the tangents of the
    /// table's two spreads (`fmath::tangent_of`), so a shot turns at most the table's angle.
    pub spread_tan: f32,
    pub spread_tan_sights: f32,
    /// One hit's full damage, in points, as the `f32` a hit's falloff multiplies (`health::hundredths` makes the
    /// hit's count of it): a whole count of 0.01 to 655.35 points, held so at the match's start.
    pub damage: f32,
    /// The falloff, by the old game's curve (`falloffMult`, legacy/shamble-game.js:1484): the full damage up to
    /// `falloff_start` metres, then less in a straight line down to `falloff_min` of it at `falloff_end`, and that
    /// share beyond. The end is never before the start.
    pub falloff_start: f32,
    pub falloff_end: f32,
    pub falloff_min: f32,
}

/// His SMG as his table stands since the dummy and the hit (0.072 s; 0.15 s and the tick that sets it; 0.15 s; 55 m;
/// no spread from the hip, and none at the sights by his SPREAD-SIGHTS (b); 8 points a hit, full to 15 m, down to a
/// fifth at 35 m): the gun the simulation's own tests fire. `Gun::take`'s test holds its numbers.
#[cfg(test)]
pub(crate) const SMG: Gun = Gun {
    interval: 216,
    raise: 550,
    click_keep: 450,
    range_m: 55.0,
    spread_tan: 0.0,
    spread_tan_sights: 0.0,
    damage: 8.0,
    falloff_start: 15.0,
    falloff_end: 35.0,
    falloff_min: 0.2,
};

/// A weapon table that no match can be played on, though every value is inside its range.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum GunError {
    /// A duration the conversion to units refuses, by its field.
    Duration {
        field: &'static str,
        why: DurationError,
    },
    /// A fire interval of this many units, under one tick: the step fires at most one shot a tick, so the table's
    /// rate would be cut without a word.
    IntervalUnderATick(u32),
    /// A duration of this many units, more than the weapon's timers hold, by its field.
    TooLong { field: &'static str, units: u32 },
    /// A damage that is no count of hundredths from 1 to what a hit's count holds (655.35 points).
    Damage,
    /// A falloff that ends before it starts.
    FalloffEndsBeforeStart,
}

impl GunError {
    /// The refusal in plain words.
    #[must_use]
    pub fn message(&self) -> String {
        match self {
            Self::Duration { field, .. } => {
                format!("the weapon's {field} is no duration the game counts")
            }
            Self::IntervalUnderATick(units) => {
                format!(
                    "the weapon's fire interval is {units} units, under one tick ({TICK}): more than one shot a tick"
                )
            }
            Self::TooLong { field, units } => {
                format!("the weapon's {field} is {units} units, more than its timer holds")
            }
            Self::Damage => {
                "the weapon's damage is not 0.01 to 655.35 points: no count of hundredths holds it"
                    .to_owned()
            }
            Self::FalloffEndsBeforeStart => {
                "the weapon's falloff_end_m is before its falloff_start_m".to_owned()
            }
        }
    }
}

impl Gun {
    /// The rules of a match's gun on this weapon table.
    ///
    /// # Errors
    /// A table whose durations no tick can count, whose damage no count holds, or whose falloff ends before it
    /// starts, by name ([`GunError`]).
    pub fn take(table: &Table) -> Result<Self, GunError> {
        let units = |field: &'static str, seconds: f64| {
            units_from_seconds(seconds).map_err(|why| GunError::Duration { field, why })
        };
        let held = |field: &'static str, units: u32, most: u16| {
            u16::try_from(units)
                .ok()
                .filter(|held| *held <= most)
                .ok_or(GunError::TooLong { field, units })
        };
        let interval = units("fire_interval_s", table.fire_interval_s)?;
        if interval < UNITS_PER_TICK {
            return Err(GunError::IntervalUnderATick(interval));
        }
        let wait = units("sprint_to_fire_delay_s", table.sprint_to_fire_delay_s)?;
        let keep = units("click_kept_within_s", table.click_kept_within_s)?;
        // A hit's damage is a count of hundredths: its full damage must be one, and more than nothing.
        let damage = table.damage as f32;
        if !hundredths(damage).is_some_and(|count| count > 0) {
            return Err(GunError::Damage);
        }
        let (falloff_start, falloff_end) =
            (table.falloff_start_m as f32, table.falloff_end_m as f32);
        if falloff_end < falloff_start {
            return Err(GunError::FalloffEndsBeforeStart);
        }
        Ok(Self {
            interval: held("fire_interval_s", interval, u16::MAX)?,
            raise: held("sprint_to_fire_delay_s", wait, u16::MAX - TICK)? + TICK,
            click_keep: held("click_kept_within_s", keep, u16::MAX)?,
            // The content holds the range above 0 and at most 1,000 m, inside the cast's reach (`RAY_REACH`), and
            // each spread at 0 to 1.5 rad: nothing here can be refused.
            range_m: table.range_m as f32,
            spread_tan: tangent_of(table.spread_rest_rad),
            spread_tan_sights: tangent_of(table.spread_rest_ads_rad),
            // The content holds the falloff's three above 0 (the start and the end at most 1,000 m, the share at most
            // 1): none is refused but an end before the start, in the `f32` the hit reads.
            damage,
            falloff_start,
            falloff_end,
            falloff_min: table.falloff_min_share as f32,
        })
    }
}

/// The fire button in a tick's commands, as the world's fold hands it to the step.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Fire {
    /// The button is held in the tick's newest command.
    pub held: bool,
    /// Its press counter moved since the record before the tick's fold: a press, however far one command moved it.
    pub pressed: bool,
    /// A second command of the tick moved the counter too (the room runs two in one tick when it catches up): with
    /// `pressed`, a second press.
    pub again: bool,
    /// The aim a shot of this tick takes: the click's own when pressed (the row's aim right after the command that
    /// brought the press was folded), else the row's aim after the whole fold.
    pub aim: AimCm,
}

impl Fire {
    /// Nothing held, nothing pressed, no aim: what a soldier with no player gets.
    pub const NONE: Self = Self {
        held: false,
        pressed: false,
        again: false,
        aim: AimCm::NONE,
    };
}

/// Whether his gun keeps him from sprinting this tick: the button held, a press this tick, or a click kept (a
/// kept click holds the sprint off until its shot has left).
#[must_use]
pub const fn ends_sprint(state: &Weapon, fire: Fire) -> bool {
    fire.held || fire.pressed || state.flags & CLICK_KEPT != 0
}

/// Whether his gun is up: he does not sprint, and the wait after a sprint is over. The gap between two shots does
/// not count: a gun that fires stays ready between its shots.
#[must_use]
pub const fn ready(state: &Weapon, sprinting: bool) -> bool {
    !sprinting && state.raise == 0
}

/// The owner's part of the weapon's tick, run right after his movement's step: `sprinting` is this tick's flag of
/// his row. It moves his weapon's timers by one tick and answers whether a shot leaves this tick, with the aim
/// that shot takes (`fire.aim`).
///
/// - While he sprints the gun is down: the wait after a sprint starts over, the gap between two shots still runs
///   out, and nothing leaves.
/// - Else, while the gun is more than a tick from being able to fire (the gap, or the wait), both run down by a
///   tick. A press in such a tick is kept when at most the gun's keep is left of the gap after this tick, in the
///   wait after a sprint too (after a short one the gap can still run there). His SMG keeps more than its whole
///   gap, so it keeps every such press.
/// - Else the gun can fire in this tick: a shot leaves when the button is held, was pressed this tick, or a click
///   is kept. The next gap starts at the instant this shot was due, not at this tick's: what is left of the tick
///   is carried (ADR 0004 part 4). With no shot wanted nothing is owed, and the next shot starts a fresh gap. A
///   second press of the tick (`fire.again`) on a shot nothing was owed for is a click made a tick into the new
///   gap, kept by the rule above; on any other shot it goes with that shot.
pub fn step(gun: &Gun, state: &mut Weapon, sprinting: bool, fire: Fire) -> Option<AimCm> {
    if sprinting {
        state.raise = gun.raise;
        state.cooldown = state.cooldown.saturating_sub(TICK);
        return None;
    }
    let due_in = u16::max(state.cooldown, state.raise);
    if due_in > TICK {
        state.cooldown = state.cooldown.saturating_sub(TICK);
        state.raise = state.raise.saturating_sub(TICK);
        if fire.pressed && state.cooldown <= gun.click_keep {
            state.flags |= CLICK_KEPT;
        }
        return None;
    }
    let wanted = fire.held || fire.pressed || state.flags & CLICK_KEPT != 0;
    state.raise = 0;
    state.flags &= !CLICK_KEPT;
    if !wanted {
        state.cooldown = 0;
        return None;
    }
    // The shot was due `due_in` units after the last tick's instant and leaves a whole tick after it: late by the
    // difference, which the next gap is shorter by. A shot nothing was owed for is on time. `Gun::take` holds the
    // interval to a tick or more, so a taken gun's gap never goes below zero.
    let late = if due_in == 0 { 0 } else { TICK - due_in };
    state.cooldown = gun.interval.saturating_sub(late);
    if fire.again && due_in == 0 && state.cooldown.saturating_sub(TICK) <= gun.click_keep {
        state.flags |= CLICK_KEPT;
    }
    Some(fire.aim)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::rng::ChaCha8;

    const AIM: AimCm = AimCm {
        x: 100,
        y: 50,
        z: -200,
    };
    const HELD: Fire = Fire {
        held: true,
        pressed: false,
        again: false,
        aim: AIM,
    };
    const TAP: Fire = Fire {
        held: false,
        pressed: true,
        again: false,
        aim: AIM,
    };
    const IDLE: Fire = Fire {
        held: false,
        pressed: false,
        again: false,
        aim: AIM,
    };

    /// A made gun: the interval, the wait after a sprint and the keep, in units; his SMG's range, and no spread.
    fn gun(interval: u16, wait: u16, keep: u16) -> Gun {
        Gun {
            interval,
            raise: wait + TICK,
            click_keep: keep,
            ..SMG
        }
    }

    /// His SMG (`SMG`).
    fn smg() -> Gun {
        SMG
    }

    /// The ticks, counted from 0, on which the gun answers yes while he does not sprint.
    fn shots(gun: &Gun, state: &mut Weapon, ticks: u32, fire_at: impl Fn(u32) -> Fire) -> Vec<u32> {
        (0..ticks)
            .filter(|tick| step(gun, state, false, fire_at(*tick)).is_some())
            .collect()
    }

    /// Ten sprinting ticks, then the ticks k, counted from the sprint's end, on which the gun answers yes.
    fn after_a_sprint(gun: &Gun, fire_at: impl Fn(u32) -> Fire) -> Vec<u32> {
        let mut state = Weapon::NONE;
        for _ in 0..10 {
            assert_eq!(step(gun, &mut state, true, IDLE), None);
        }
        shots(gun, &mut state, 19, fire_at)
    }

    /// Held from tick 0, shot n leaves on tick ceil(216 n / 100): the gun's own rate, 833 shots in a minute. A timer
    /// that starts each gap at the tick its shot left on gives 600: the planted twin shows the test bites.
    #[test]
    fn held_his_smg_keeps_its_rate_because_what_is_left_of_a_tick_is_carried() {
        let smg = smg();
        let mut state = Weapon::NONE;
        let ticks = shots(&smg, &mut state, 3_000, |_| HELD);
        assert_eq!(ticks[..8], [0, 3, 5, 7, 9, 11, 13, 16]);
        assert_eq!(ticks.iter().filter(|tick| **tick < 1_800).count(), 833);
        assert_eq!(ticks[999], 2_158);
        for (n, tick) in (0_u32..).zip(&ticks).take(1_000) {
            assert_eq!(*tick, (216 * n).div_ceil(100), "shot {n}");
        }
        // The twin: the same step, with what it carried thrown away after each shot.
        let mut state = Weapon::NONE;
        let twin = (0..1_800)
            .filter(|_| {
                let fired = step(&smg, &mut state, false, HELD).is_some();
                if fired {
                    state.cooldown = smg.interval;
                }
                fired
            })
            .count();
        assert_eq!(twin, 600);
    }

    /// After a sprint the gun waits: his 450 units are over on k + 5, the first tick at or past them and 500 units
    /// after the sprint's end, never on k + 4; what is left of that tick is carried into the first gap.
    #[test]
    fn after_a_sprint_the_gun_waits_its_wait_and_carries_what_is_left_of_it() {
        let first = |k| {
            if k == 0 {
                Fire {
                    pressed: true,
                    ..HELD
                }
            } else {
                HELD
            }
        };
        assert_eq!(after_a_sprint(&smg(), first), [5, 7, 9, 11, 14, 16, 18]);
        // Both sides of a whole number of ticks, and no wait at all.
        assert_eq!(after_a_sprint(&gun(216, 400, 450), |_| HELD)[0], 4);
        assert_eq!(after_a_sprint(&gun(216, 401, 450), |_| HELD)[0], 5);
        assert_eq!(after_a_sprint(&gun(216, 0, 450), |_| HELD)[0], 0);
        // A sprinting tick fires nothing, held or pressed; the gap runs out under it and the wait starts over.
        let mut state = Weapon::NONE;
        assert!(step(&smg(), &mut state, false, HELD).is_some());
        for _ in 0..3 {
            let both = Fire {
                pressed: true,
                ..HELD
            };
            assert_eq!(step(&smg(), &mut state, true, both), None);
        }
        assert_eq!((state.cooldown, state.raise, state.flags), (0, 550, 0));
    }

    /// A tap on tick 0 and one on tick `tap`: the ticks with a shot, of 30.
    fn two_taps(gun: &Gun, tap: u32) -> Vec<u32> {
        let fire_at = |tick| if tick == 0 || tick == tap { TAP } else { IDLE };
        let mut state = Weapon::NONE;
        shots(gun, &mut state, 30, fire_at)
    }

    #[test]
    fn a_click_is_kept_when_at_most_the_keep_is_left_of_the_gap_and_dropped_above_it() {
        // Made guns whose gap is above the keep of 450: with 500 left the click is dropped and with 400 kept;
        // with exactly 450 kept, with 451 dropped.
        assert_eq!(two_taps(&gun(900, 450, 450), 4), [0]);
        assert_eq!(two_taps(&gun(900, 450, 450), 5), [0, 9]);
        assert_eq!(two_taps(&gun(950, 450, 450), 5), [0, 10]);
        assert_eq!(two_taps(&gun(951, 450, 450), 5), [0]);
        // His SMG's keep is above its whole gap: a click on either tick of the gap is kept and leaves when due.
        assert_eq!(two_taps(&smg(), 1), [0, 3]);
        assert_eq!(two_taps(&smg(), 2), [0, 3]);
        // Ten sprinting ticks from rest leave no gap, so a click in the wait after them is kept by any keep, 0
        // too: one shot on k + 5, whichever tick of the wait it was made on.
        for gun in [smg(), gun(216, 450, 0)] {
            for tap in 0..5 {
                let fire_at = |k| if k == tap { TAP } else { IDLE };
                assert_eq!(after_a_sprint(&gun, fire_at), [5], "a tap on k + {tap}");
            }
        }
        // After a short sprint the gap can still run in the wait, and the same rule holds: a made gun whose gap is
        // above its keep fires, sprints one tick, and a click in the wait, with 750 of the gap left, is dropped.
        let made = gun(950, 300, 450);
        let mut state = Weapon::NONE;
        assert!(step(&made, &mut state, false, TAP).is_some());
        assert_eq!(step(&made, &mut state, true, IDLE), None);
        assert_eq!(step(&made, &mut state, false, TAP), None);
        assert_eq!((state.cooldown, state.raise, state.flags), (750, 300, 0));
    }

    /// Two presses from the gun's state `start`: on time on ticks `at` and `at + 1`; caught up both on `at + 1`, the
    /// room having run tick `at` with no command. The ticks with a shot, of 20.
    fn pair(gun: &Gun, start: Weapon, at: u32, caught_up: bool) -> Vec<u32> {
        let mut state = start;
        let fire_at = |tick| match (tick == at, tick == at + 1, caught_up) {
            (true, _, false) | (_, true, false) => TAP,
            (_, true, true) => Fire { again: true, ..TAP },
            _ => IDLE,
        };
        shots(gun, &mut state, 20, fire_at)
    }

    /// A second press in one tick (`again`): on a shot nothing was owed for, a click a tick into the new gap, kept
    /// by the keep's rule; on any other tick it adds nothing to the first press. Measured on his SMG, the test
    /// bundle's gun and a gun whose gap is above its keep, from rest, in the gap and across the end of the wait: the
    /// same shots on time and caught up, a caught-up pair from rest a tick late.
    #[test]
    fn a_second_press_in_a_tick_is_a_click_a_tick_into_the_gap_of_a_shot_from_rest() {
        let (smg, bundle, long) = (smg(), gun(270, 600, 300), gun(950, 300, 450));
        let both = |gun: &Gun, start: Weapon, at: u32| {
            [false, true].map(|caught_up| pair(gun, start, at, caught_up))
        };
        let gap = |cooldown: u16| Weapon {
            cooldown,
            ..Weapon::NONE
        };
        // From rest: the shot, the second click kept and its shot when due; a gap above the keep drops it.
        assert_eq!(both(&smg, Weapon::NONE, 0), [vec![0, 3], vec![1, 4]]);
        assert_eq!(both(&bundle, Weapon::NONE, 0), [vec![0, 3], vec![1, 4]]);
        assert_eq!(both(&long, Weapon::NONE, 0), [vec![0], vec![1]]);
        // In the gap (right after a shot, or with 550 of the long gun's left): one click kept, its shot when due.
        assert_eq!(both(&smg, gap(216), 0), [vec![2], vec![2]]);
        assert_eq!(both(&bundle, gap(270), 0), [vec![2], vec![2]]);
        assert_eq!(both(&long, gap(550), 0), [vec![5], vec![5]]);
        // Across the end of the wait after a sprint (his SMG's is over on k + 5, the bundle's on k + 6): the first
        // click is kept on time, and on time or caught up the second goes with the shot it brings.
        let waits = |gun: &Gun| Weapon {
            raise: gun.raise,
            ..Weapon::NONE
        };
        assert_eq!(both(&smg, waits(&smg), 4), [vec![5], vec![5]]);
        assert_eq!(both(&bundle, waits(&bundle), 5), [vec![6], vec![6]]);
        // On every state but rest a second press is a press: the same answer and the same state after the step.
        let twice = Fire { again: true, ..TAP };
        for gun in [smg, bundle, long] {
            for (cooldown, raise) in
                (0..=gun.interval).flat_map(|c| (0..=gun.raise).map(move |r| (c, r)))
            {
                for flags in [0, CLICK_KEPT] {
                    let start = Weapon {
                        flags,
                        cooldown,
                        raise,
                        ..Weapon::NONE
                    };
                    let (mut one, mut two) = (start, start);
                    let answers = (
                        step(&gun, &mut one, false, TAP),
                        step(&gun, &mut two, false, twice),
                    );
                    assert_eq!(answers.0, answers.1, "{gun:?}, {start:?}");
                    let kept = cooldown == 0 && raise == 0 && gun.interval - TICK <= gun.click_keep;
                    let flags = if kept { CLICK_KEPT } else { one.flags };
                    assert_eq!(two, Weapon { flags, ..one }, "{gun:?}, {start:?}");
                }
            }
        }
    }

    /// The step's yes carries the fire value's aim: a click that fires at once takes its own, and a kept click the
    /// one his row holds on the tick it is due. The kept flag stands from the click until its shot.
    #[test]
    fn the_answer_carries_the_aim_and_a_kept_click_takes_the_aim_of_the_tick_it_is_due_on() {
        let a1 = AimCm { x: 1, y: 2, z: 3 };
        let a2 = AimCm { x: -4, y: 5, z: -6 };
        let (click, idle) = (Fire { aim: a1, ..TAP }, Fire { aim: a2, ..IDLE });
        let mut state = Weapon::NONE;
        assert_eq!(step(&smg(), &mut state, false, click), Some(a1));
        assert_eq!(step(&smg(), &mut state, false, click), None);
        assert_eq!(state.flags, CLICK_KEPT);
        assert_eq!(step(&smg(), &mut state, false, idle), None);
        assert_eq!(state.flags, CLICK_KEPT);
        assert_eq!(step(&smg(), &mut state, false, idle), Some(a2));
        assert_eq!(state.flags, 0);
        // With nothing wanted when the gun can fire, nothing is owed: the timers are at rest.
        let mut state = Weapon::NONE;
        assert_eq!(step(&smg(), &mut state, false, IDLE), None);
        assert_eq!(state, Weapon::NONE);
    }

    #[test]
    fn a_held_button_a_press_or_a_kept_click_ends_a_sprint_and_nothing_else_does() {
        let kept = Weapon {
            flags: CLICK_KEPT,
            ..Weapon::NONE
        };
        assert!(ends_sprint(&Weapon::NONE, HELD));
        assert!(ends_sprint(&Weapon::NONE, TAP));
        assert!(ends_sprint(&kept, IDLE));
        assert!(!ends_sprint(&Weapon::NONE, IDLE));
        // A gun that waits or cools down ends no sprint by itself.
        let busy = Weapon {
            cooldown: 200,
            raise: 300,
            ..Weapon::NONE
        };
        assert!(!ends_sprint(&busy, IDLE));
    }

    #[test]
    fn the_gun_is_ready_when_he_does_not_sprint_and_the_wait_is_over_whatever_the_gap() {
        let smg = smg();
        let mut state = Weapon::NONE;
        assert!(ready(&state, false));
        assert!(!ready(&state, true));
        assert_eq!(step(&smg, &mut state, true, IDLE), None);
        // The five ticks of his wait: not ready. From the tick a shot could leave on: ready.
        let mut seen = Vec::new();
        for _ in 0..7 {
            assert_eq!(step(&smg, &mut state, false, IDLE), None);
            seen.push(ready(&state, false));
        }
        assert_eq!(seen, [false, false, false, false, false, true, true]);
        // In the gap between two shots it stays ready.
        assert!(step(&smg, &mut state, false, HELD).is_some());
        assert!(state.cooldown > 0 && ready(&state, false));
    }

    /// A made weapon table with these three durations, and his SMG's range, spread, damage and falloff.
    fn table(interval: f64, wait: f64, keep: f64) -> Table {
        Table {
            id: "made".to_owned(),
            fire_interval_s: interval,
            spread_rest_rad: 0.0,
            spread_rest_ads_rad: 0.0,
            range_m: 55.0,
            sprint_to_fire_delay_s: wait,
            click_kept_within_s: keep,
            damage: 8.0,
            falloff_start_m: 15.0,
            falloff_end_m: 35.0,
            falloff_min_share: 0.2,
            recoil_view_kick: 0.0,
        }
    }

    #[test]
    fn a_weapon_table_gives_the_guns_rules_in_whole_units() {
        // His SMG's numbers: 216 units a shot, a wait of 450 with the tick that sets it, a keep of 450; 55 m and no
        // spread.
        assert_eq!(Gun::take(&table(0.072, 0.15, 0.15)), Ok(SMG));
        assert_eq!(SMG, gun(216, 450, 450));
        // The test bundle's made gun: 0.09 s, 0.2 s and 0.1 s; 40 m; the tangents of 0.05 rad from the hip and 0.02
        // at the sights, by their bits (`fmath`'s test holds them against a second implementation); 12 points a hit,
        // full to 10 m, down to 0.3 of it at 30 m.
        let set = content::load(content::bundle::test_bundle().as_bytes())
            .expect("the test bundle loads");
        let made = Gun::take(&set.weapons()[0]).expect("the made gun plays");
        assert_eq!(
            made,
            Gun {
                range_m: 40.0,
                spread_tan: made.spread_tan,
                spread_tan_sights: made.spread_tan_sights,
                damage: 12.0,
                falloff_start: 10.0,
                falloff_end: 30.0,
                falloff_min: 0.3,
                ..gun(270, 600, 300)
            }
        );
        assert_eq!(
            [made.spread_tan, made.spread_tan_sights].map(f32::to_bits),
            [0x3d4c_f889, 0x3ca3_dca2]
        );
        // A gun of one shot a tick, with no wait and no keep.
        assert_eq!(Gun::take(&table(1.0 / 30.0, 0.0, 0.0)), Ok(gun(100, 0, 0)));
    }

    #[test]
    fn a_weapon_table_no_tick_can_count_is_refused_by_name_on_both_sides_of_each_bound() {
        let seconds = |units: u32| f64::from(units) / 3_000.0;
        let take = |interval: u32, wait: u32, keep: u32| {
            Gun::take(&table(seconds(interval), seconds(wait), seconds(keep)))
        };
        // The interval: a tick or more, and at most what its timer holds.
        assert_eq!(take(99, 0, 0), Err(GunError::IntervalUnderATick(99)));
        assert_eq!(take(100, 0, 0), Ok(gun(100, 0, 0)));
        assert_eq!(take(0, 0, 0), Err(GunError::IntervalUnderATick(0)));
        assert_eq!(take(65_535, 0, 0), Ok(gun(65_535, 0, 0)));
        let long = |field, units| Err(GunError::TooLong { field, units });
        assert_eq!(take(65_536, 0, 0), long("fire_interval_s", 65_536));
        // The wait: it and the tick that sets it fit the timer.
        assert_eq!(take(300, 65_435, 0), Ok(gun(300, 65_435, 0)));
        assert_eq!(take(300, 65_436, 0), long("sprint_to_fire_delay_s", 65_436));
        // The keep.
        assert_eq!(take(300, 0, 65_535), Ok(gun(300, 0, 65_535)));
        assert_eq!(take(300, 0, 65_536), long("click_kept_within_s", 65_536));
        // What the conversion refuses, by the field's name; each name is a field of the weapon kind.
        let fields = [
            "fire_interval_s",
            "sprint_to_fire_delay_s",
            "click_kept_within_s",
        ];
        for field in fields {
            assert!(
                content::weapon::FIELDS
                    .iter()
                    .any(|known| known.name == field)
            );
        }
        for (bad, why) in [
            (f64::NAN, DurationError::NotFinite),
            (f64::INFINITY, DurationError::NotFinite),
            (-0.1, DurationError::Negative),
            (1e300, DurationError::TooLong),
        ] {
            let tables = [
                table(bad, 0.0, 0.0),
                table(0.1, bad, 0.0),
                table(0.1, 0.0, bad),
            ];
            for (field, table) in fields.into_iter().zip(&tables) {
                assert_eq!(Gun::take(table), Err(GunError::Duration { field, why }));
            }
        }
        // Each refusal says its field or its number.
        assert_eq!(
            GunError::IntervalUnderATick(60).message(),
            "the weapon's fire interval is 60 units, under one tick (100): more than one shot a tick"
        );
        assert_eq!(
            GunError::TooLong {
                field: "click_kept_within_s",
                units: 65_536
            }
            .message(),
            "the weapon's click_kept_within_s is 65536 units, more than its timer holds"
        );
        let not_finite = GunError::Duration {
            field: "fire_interval_s",
            why: DurationError::NotFinite,
        };
        assert_eq!(
            not_finite.message(),
            "the weapon's fire_interval_s is no duration the game counts"
        );
    }

    /// The damage and the falloff (the advisor agent's condition 12): his SMG's 8 points, 15 m, 35 m and a fifth are
    /// the `f32`s a hit reads; a damage is a count of hundredths, taken at both ends (0.01 and 655.35 points) and
    /// refused past them and where it rounds to none; a falloff may end where it starts (it then drops at once) and
    /// is refused when it ends before; each refusal says its field.
    #[test]
    fn the_damage_is_a_count_and_the_falloff_never_ends_before_it_starts() {
        let take = |change: fn(&mut Table)| {
            let mut made = table(0.072, 0.15, 0.15);
            change(&mut made);
            Gun::take(&made)
        };
        let smg = take(|_| ()).expect("his SMG plays");
        assert_eq!(
            [
                smg.damage,
                smg.falloff_start,
                smg.falloff_end,
                smg.falloff_min
            ]
            .map(f32::to_bits),
            [8.0_f32, 15.0, 35.0, 0.2].map(f32::to_bits)
        );
        assert_eq!(take(|t| t.damage = 0.01).map(|gun| gun.damage), Ok(0.01));
        assert_eq!(
            take(|t| t.damage = 655.35).map(|gun| gun.damage),
            Ok(655.35)
        );
        for no in [655.36, 1000.0, 0.004] {
            let mut made = table(0.072, 0.15, 0.15);
            made.damage = no;
            assert_eq!(Gun::take(&made), Err(GunError::Damage), "{no}");
        }
        let equal = take(|t| t.falloff_end_m = t.falloff_start_m).expect("a falloff with no slope");
        assert_eq!(equal.falloff_start.to_bits(), equal.falloff_end.to_bits());
        assert_eq!(
            take(|t| t.falloff_end_m = 14.999),
            Err(GunError::FalloffEndsBeforeStart)
        );
        assert!(take(|t| t.falloff_end_m = 1000.0).is_ok());
        assert_eq!(
            GunError::Damage.message(),
            "the weapon's damage is not 0.01 to 655.35 points: no count of hundredths holds it"
        );
        assert_eq!(
            GunError::FalloffEndsBeforeStart.message(),
            "the weapon's falloff_end_m is before its falloff_start_m"
        );
        for field in [
            "damage",
            "falloff_start_m",
            "falloff_end_m",
            "falloff_min_share",
        ] {
            assert!(
                content::weapon::FIELDS
                    .iter()
                    .any(|known| known.name == field)
            );
        }
    }

    /// 2,500,000 random ticks on each of four made guns, 10,000,000 in all: he sprints, holds and presses (once or
    /// twice a tick) by a random stream's bits. No timer is ever above its start; a sprinting tick fires nothing;
    /// no shot leaves before the wait after his last sprinting tick is over, nor nearer the shot before it than the
    /// gap less what one tick can carry; and no gun fires more shots than its interval allows.
    #[test]
    fn random_ticks_never_fire_early_and_never_leave_a_timer_above_its_start() {
        const TICKS: u64 = 2_500_000;
        let guns = [
            smg(),
            gun(100, 0, 0),
            gun(950, 300, 450),
            gun(1_234, 2_000, 77),
        ];
        for (stream, gun) in (0_u64..).zip(&guns) {
            let mut random = ChaCha8::new(&[7; crate::SEED_BYTES], stream);
            let mut state = Weapon::NONE;
            let (interval, wait) = (u64::from(gun.interval), u64::from(gun.raise - TICK));
            // The last tick he sprinted on, the last tick a shot left on, and the shots so far.
            let (mut sprinted, mut fired, mut count) = (None, None, 0_u64);
            let mut sprinting = false;
            for tick in 0..TICKS {
                let bits = random.next_u32();
                // A sprint starts on one tick in 32 and goes on with three chances in four: runs of every length.
                sprinting = bits & 0b1_1111 == 0 || (sprinting && bits & 0b110_0000 != 0);
                let pressed = bits & 0b11_0000_0000 == 0;
                let fire = Fire {
                    held: bits & 0b1000_0000 != 0,
                    pressed,
                    again: pressed && bits & 0b100_0000_0000 != 0,
                    aim: AIM,
                };
                let answer = step(gun, &mut state, sprinting, fire);
                assert!(state.cooldown <= gun.interval && state.raise <= gun.raise);
                if sprinting {
                    assert_eq!(answer, None, "tick {tick}");
                    sprinted = Some(tick);
                }
                if answer.is_some() {
                    if let Some(last) = sprinted {
                        assert!((tick - last - 1) * 100 >= wait, "tick {tick}: in the wait");
                    }
                    if let Some(last) = fired {
                        assert!(
                            (tick - last) * 100 + 99 >= interval,
                            "tick {tick}: in the gap"
                        );
                    }
                    fired = Some(tick);
                    count += 1;
                }
            }
            assert!(count <= TICKS * 100 / interval + 1, "{gun:?} fired {count}");
            assert!(
                count > TICKS / 100,
                "{gun:?} fired only {count}: the test would prove little"
            );
        }
    }
}
