//! A soldier's weapon: its part of his row, the gun's rules, and the owner's part of its step (ADR 0004 part 4:
//! timers count whole units; ADR 0001 part 5: a fire edge meets the server's own cooldown).
//!
//! The step and the weapon's state hold no float. The timers count units of a 3,000th of a second (`crate::time`),
//! 100 to a tick, so a gun whose interval is no whole number of ticks keeps its rate: what is left of a tick when a
//! shot leaves is carried into the next gap. The step takes the gun's timers and its magazine, his own weapon state,
//! whether he sprints this tick and the tick's fire value, and nothing else: no static world, no other row, no random stream.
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
/// A weapon flag: the one try to end the reload under way early is used up. Never set with no reload under way.
pub const RELOAD_TRIED: u8 = 1 << 1;
/// A weapon flag: the gun he put away went in a reload whose one try was used up. A miss stays a miss: taken up empty,
/// that gun starts its reload with the try used, or two swaps would undo it.
pub const STOWED_TRIED: u8 = 1 << 2;
/// Every flag bit a weapon's state has.
pub const ALL_FLAGS: u8 = CLICK_KEPT | RELOAD_TRIED | STOWED_TRIED;

/// The weapon's part of a soldier's row: 12 bytes of the canonical state.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Weapon {
    /// The gun he holds: its rank among the match's guns (`Rules::gun_of`; 0 or 1).
    pub gun: u8,
    /// The flag bits above.
    pub flags: u8,
    /// Units from the instant of the tick that wrote it until his next shot is due: 0 when none is owed. A shot
    /// leaves on the first tick at or after its due instant.
    pub cooldown: u16,
    /// Units from the instant of the tick that wrote it until the gun is up after a sprint: 0 when it is up.
    pub raise: u16,
    /// The rounds in the magazine.
    pub ammo: u16,
    /// Units from the instant of the tick that wrote it until the reload under way is over: 0 when none is.
    pub reload: u16,
    /// The rounds in the magazine of the gun he put away: 0 in a match with one gun.
    pub stowed: u16,
}

impl Weapon {
    /// Every field zero, as in an empty row: an empty gun, no reload under way. The dummies hold it, as they never fire.
    pub const NONE: Self = Self {
        gun: 0,
        flags: 0,
        cooldown: 0,
        raise: 0,
        ammo: 0,
        reload: 0,
        stowed: 0,
    };

    /// The gun of rank 0 with a full magazine and nothing waiting, no second gun behind it.
    #[must_use]
    pub const fn loaded(gun: &Gun) -> Self {
        Self {
            ammo: gun.magazine,
            ..Self::NONE
        }
    }
}

/// A gun's rules, worked out once when a match starts (`Gun::take`): its timers in whole units and its magazine, which
/// the owner's step reads, and its range, the tangents of its two spreads, its damage, its falloff, its pellets and
/// what a head takes from it, which only the authority's shot reads. No `Eq`: the floats are compared bit for bit by the tests that need it.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Gun {
    /// The time between two shots: a tick or more, so at most one shot leaves in a tick.
    pub interval: u16,
    /// What a sprinting tick sets the weapon's `raise` to: the wait after a sprint, and the tick that sets it.
    pub raise: u16,
    /// A click made while the gun cannot fire is kept when at most this much of the gap between two shots is left.
    pub click_keep: u16,
    /// The rounds a full magazine holds: 1 or more.
    pub magazine: u16,
    /// How long a reload takes: a unit or more. It ends on the first tick at or after its time.
    pub reload: u16,
    /// The band of the reload in which a press of its button ends it at once, in units since its start: from `band_from`
    /// on, and before `band_to`. Never past the reload's end; no band when the two are the same.
    pub band_from: u16,
    pub band_to: u16,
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
    /// How many pellets leave with one shot, each its own way inside the spread and with the gun's whole damage: 1 or
    /// more.
    pub pellets: u8,
    /// What a hit on a head does to its damage, in times the damage (`Rules::part_times`).
    pub head_times: f32,
}

/// His SMG as his table stands since the reload (0.072 s; 0.15 s and the tick that sets it; 0.15 s; 36 rounds; 1.9 s,
/// with a band from 40 % of it to 60 %; 55 m; no spread from the hip, and none at the sights by his SPREAD-SIGHTS (b); 8 points a hit, full to 15 m, down to a
/// fifth at 35 m): the gun the simulation's own tests fire. `Gun::take`'s test holds its numbers.
#[cfg(test)]
pub(crate) const SMG: Gun = Gun {
    interval: 216,
    raise: 550,
    click_keep: 450,
    magazine: 36,
    reload: 5_700,
    band_from: 2_280,
    band_to: 3_420,
    range_m: 55.0,
    spread_tan: 0.0,
    spread_tan_sights: 0.0,
    damage: 8.0,
    falloff_start: 15.0,
    falloff_end: 35.0,
    falloff_min: 0.2,
    pellets: 1,
    head_times: 2.6,
};

/// His rifle as his table stands (0.2 s; 0.25 s and the tick that sets it; 0.15 s; 1 round; 3.5 s with the SMG's band;
/// 34 points a hit at any distance it reaches), but with no spread, so a test's shots go straight.
#[cfg(test)]
pub(crate) const RIFLE: Gun = Gun {
    interval: 600,
    raise: 850,
    click_keep: 450,
    magazine: 1,
    reload: 10_500,
    band_from: 4_200,
    band_to: 6_300,
    range_m: 300.0,
    spread_tan: 0.0,
    spread_tan_sights: 0.0,
    damage: 34.0,
    falloff_start: 300.0,
    falloff_end: 300.0,
    falloff_min: 1.0,
    pellets: 1,
    head_times: 2.6,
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
    /// A magazine that is no whole number of rounds from 1 to what the weapon's count holds.
    Magazine,
    /// A reload so short that it is no unit at all: it would never end.
    NoReload,
    /// A band that ends after its reload: its start and its width come to more than 100 percent.
    BandPastTheEnd,
    /// A damage that is no count of hundredths from 1 to what a hit's count holds (655.35 points).
    Damage,
    /// A falloff that ends before it starts.
    FalloffEndsBeforeStart,
    /// Pellets that are no whole number from 1 to 255.
    Pellets,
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
            Self::Magazine => {
                "the weapon's magazine is no whole number of rounds from 1 to 65535".to_owned()
            }
            Self::NoReload => "the weapon's reload_time_s is no time at all".to_owned(),
            Self::BandPastTheEnd => {
                "the weapon's active_reload_window_start_pct and active_reload_window_width_pct come to more than 100"
                    .to_owned()
            }
            Self::Damage => {
                "the weapon's damage is not 0.01 to 655.35 points: no count of hundredths holds it"
                    .to_owned()
            }
            Self::FalloffEndsBeforeStart => {
                "the weapon's falloff_end_m is before its falloff_start_m".to_owned()
            }
            Self::Pellets => {
                "the weapon's pellets are no whole number from 1 to 255".to_owned()
            }
        }
    }
}

impl Gun {
    /// The rules of a match's gun on this weapon table.
    ///
    /// # Errors
    /// A table whose durations no tick can count, whose magazine is no count of rounds, whose band ends after its reload,
    /// whose damage no count holds, whose falloff ends before it starts, or whose pellets are no whole number, by name
    /// ([`GunError`]).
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
        let reload = units("reload_time_s", table.reload_time_s)?;
        if reload == 0 {
            return Err(GunError::NoReload);
        }
        let reload = held("reload_time_s", reload, u16::MAX)?;
        // The band's two ends, each a share of the reload rounded to the nearest unit; the content holds both percents at
        // 0 to 100, so inside the reload by this check.
        let band_from_pct = table.active_reload_window_start_pct;
        let band_to_pct = band_from_pct + table.active_reload_window_width_pct;
        if !(0.0..=100.0).contains(&band_from_pct)
            || !(band_from_pct..=100.0).contains(&band_to_pct)
        {
            return Err(GunError::BandPastTheEnd);
        }
        let share = |pct: f64| (f64::from(reload) * pct / 100.0).round() as u16;
        let magazine = table.magazine;
        if magazine.fract() != 0.0 || !(1.0..=f64::from(u16::MAX)).contains(&magazine) {
            return Err(GunError::Magazine);
        }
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
        let pellets = table.pellets;
        if pellets.fract() != 0.0 || !(1.0..=f64::from(u8::MAX)).contains(&pellets) {
            return Err(GunError::Pellets);
        }
        Ok(Self {
            interval: held("fire_interval_s", interval, u16::MAX)?,
            raise: held("sprint_to_fire_delay_s", wait, u16::MAX - TICK)? + TICK,
            click_keep: held("click_kept_within_s", keep, u16::MAX)?,
            // Whole and in range by the lines above: the cast loses nothing.
            magazine: magazine as u16,
            reload,
            band_from: share(band_from_pct),
            band_to: share(band_to_pct),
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
            // Whole and in range by the lines above; the head's times are above 0 and at most 10 by the content.
            pellets: pellets as u8,
            head_times: table.head_damage_multiplier as f32,
        })
    }
}

/// The gun's two buttons in a tick's commands, as the world's fold hands them to the step.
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
    /// The reload button's press counter moved since the record before the tick's fold: one press, however many
    /// commands moved it.
    pub reload: bool,
}

impl Fire {
    /// Nothing held, nothing pressed, no aim: what a soldier with no player gets.
    pub const NONE: Self = Self {
        held: false,
        pressed: false,
        again: false,
        aim: AimCm::NONE,
        reload: false,
    };
}

/// Whether his gun keeps him from sprinting this tick: the button held, a press this tick, or a click kept (a
/// kept click holds the sprint off until its shot has left). A reload does not, nor the press that starts it.
#[must_use]
pub const fn ends_sprint(state: &Weapon, fire: Fire) -> bool {
    fire.held || fire.pressed || state.flags & CLICK_KEPT != 0
}

/// Whether his gun is up: he does not sprint, and the wait after a sprint is over. The gap between two shots does
/// not count, nor does a reload: a gun that fires stays ready between its shots.
#[must_use]
pub const fn ready(state: &Weapon, sprinting: bool) -> bool {
    !sprinting && state.raise == 0
}

/// Starts a reload in this tick, its try not used. A click kept until now is dropped with it: it would hold his sprint off
/// for the whole reload, and a shot would leave by itself at its end.
const fn start_reload(gun: &Gun, state: &mut Weapon) {
    state.reload = gun.reload;
    state.flags &= !(CLICK_KEPT | RELOAD_TRIED);
}

/// Ends the reload under way: the magazine is full.
const fn end_reload(gun: &Gun, state: &mut Weapon) {
    state.reload = 0;
    state.ammo = gun.magazine;
    state.flags &= !RELOAD_TRIED;
}

/// The reload under way, one tick on, with the tick's press of its button. It ends with its time, or at once on a press
/// in its band; the first press outside the band uses the reload's one try up. It answers what the gun still waited for as
/// the tick began: what was left of the reload, or 0 when none was under way or a press ended it.
fn run_reload(gun: &Gun, state: &mut Weapon, pressed: bool) -> u16 {
    let left = state.reload;
    if left <= TICK {
        if left > 0 {
            end_reload(gun, state);
        }
        return left;
    }
    state.reload = left - TICK;
    if pressed && state.flags & RELOAD_TRIED == 0 {
        let into = gun.reload.saturating_sub(state.reload);
        if gun.band_from <= into && into < gun.band_to {
            end_reload(gun, state);
            return 0;
        }
        state.flags |= RELOAD_TRIED;
    }
    left
}

/// The owner's part of the weapon's tick, run right after his movement's step: `sprinting` is this tick's flag of
/// his row. It moves his weapon's timers by one tick and answers whether a shot leaves this tick, with the aim
/// that shot takes (`fire.aim`).
///
/// - A reload under way runs in every tick, whatever he does; no shot leaves until it is over, and then the magazine
///   is full. The gap and the wait after a sprint run beside it. A press of the reload button starts one, after the
///   tick's shot if one leaves, unless the magazine was full before that shot.
/// - In a reload the button's first press is its one try: in the gun's band it ends the reload in that tick, and the gun
///   can fire in it; outside the band it changes nothing. The press that started the reload is never the try, and no
///   press after the try does anything.
/// - While he sprints the gun is down: the wait after a sprint starts over, the gap between two shots still runs
///   out, and nothing leaves.
/// - Else, while the gun is more than a tick from being able to fire (the gap, the wait or the reload), all run down
///   by a tick. A press in such a tick is kept when at most the gun's keep is left of the gap and of the reload after
///   this tick, in the wait after a sprint too (after a short one the gap can still run there). His SMG keeps more
///   than its whole gap, so outside a reload it keeps every such press.
/// - Else the gun can fire in this tick: a shot leaves when the button is held, was pressed this tick, or a click
///   is kept. The next gap starts at the instant this shot was due, not at this tick's: what is left of the tick
///   is carried (ADR 0004 part 4), after a reload's own end too. With no shot wanted, or after a reload a press
///   ended, nothing is owed, and the next shot starts a fresh gap. A second press of the tick (`fire.again`) on a shot nothing was owed for is a click made a tick
///   into the new gap, kept by the rule above; on any other shot it goes with that shot.
/// - A shot takes a round, and the last one starts the reload in its own tick. A gun that is empty with no reload
///   under way (no play leaves one so) starts it when a shot is wanted, and fires nothing.
pub fn step(gun: &Gun, state: &mut Weapon, sprinting: bool, fire: Fire) -> Option<AimCm> {
    let loaded_in = run_reload(gun, state, fire.reload);
    let asked = fire.reload && state.reload == 0 && state.ammo < gun.magazine;
    if sprinting {
        state.raise = gun.raise;
        state.cooldown = state.cooldown.saturating_sub(TICK);
        if asked {
            start_reload(gun, state);
        }
        return None;
    }
    let due_in = u16::max(u16::max(state.cooldown, state.raise), loaded_in);
    if due_in > TICK {
        state.cooldown = state.cooldown.saturating_sub(TICK);
        state.raise = state.raise.saturating_sub(TICK);
        if asked {
            start_reload(gun, state);
        } else if fire.pressed && u16::max(state.cooldown, state.reload) <= gun.click_keep {
            state.flags |= CLICK_KEPT;
        }
        return None;
    }
    let wanted = fire.held || fire.pressed || state.flags & CLICK_KEPT != 0;
    state.cooldown = 0;
    state.raise = 0;
    state.flags &= !CLICK_KEPT;
    if !wanted || state.ammo == 0 {
        if asked || wanted {
            start_reload(gun, state);
        }
        return None;
    }
    // The shot was due `due_in` units after the last tick's instant and leaves a whole tick after it: late by the
    // difference, which the next gap is shorter by. A shot nothing was owed for is on time. `Gun::take` holds the
    // interval to a tick or more, so a taken gun's gap never goes below zero.
    let late = if due_in == 0 { 0 } else { TICK - due_in };
    state.cooldown = gun.interval.saturating_sub(late);
    state.ammo -= 1;
    if asked || state.ammo == 0 {
        start_reload(gun, state);
    } else if fire.again && due_in == 0 && state.cooldown.saturating_sub(TICK) <= gun.click_keep {
        state.flags |= CLICK_KEPT;
    }
    Some(fire.aim)
}

/// The swap: he puts his gun away and takes up `next`, the other one. Run right after the tick's step, which is the old
/// gun's whole: its shot, its click and its press of the reload button came first.
///
/// - Each gun keeps its rounds. The reload under way ends with the gun it was for, and no click is kept across a swap.
/// - A gun taken up empty starts its reload from the beginning by itself, its try used up if that gun's last one was
///   ([`STOWED_TRIED`]). One with rounds left has those, no reload runs, and the next one he starts has its try.
/// - He may fire after the new gun's own wait after a sprint. The gap of the shot before runs on under it.
pub const fn take_up(next: &Gun, state: &mut Weapon) {
    let (was_tried, tried) = (
        state.flags & STOWED_TRIED != 0,
        state.flags & RELOAD_TRIED != 0,
    );
    (state.ammo, state.stowed) = (state.stowed, state.ammo);
    state.gun ^= 1;
    state.flags = if tried { STOWED_TRIED } else { 0 };
    state.reload = 0;
    state.raise = next.raise;
    if state.ammo == 0 {
        start_reload(next, state);
        if was_tried {
            state.flags |= RELOAD_TRIED;
        }
    }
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
        reload: false,
    };
    const TAP: Fire = Fire {
        held: false,
        pressed: true,
        again: false,
        aim: AIM,
        reload: false,
    };
    const IDLE: Fire = Fire {
        held: false,
        pressed: false,
        again: false,
        aim: AIM,
        reload: false,
    };

    /// The reload button pressed, and nothing else.
    const RELOAD: Fire = Fire {
        reload: true,
        ..IDLE
    };

    /// The gun with its 36 rounds and nothing waiting.
    const LOADED: Weapon = Weapon::loaded(&SMG);

    /// A made gun: the interval, the wait after a sprint and the keep, in units; his SMG's magazine, reload and range,
    /// and no spread.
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

    /// One tick of a gun that never empties: full as each tick begins.
    fn full_step(gun: &Gun, state: &mut Weapon, sprinting: bool, fire: Fire) -> Option<AimCm> {
        state.ammo = gun.magazine;
        step(gun, state, sprinting, fire)
    }

    /// The ticks, counted from 0, on which a gun that never empties answers yes while he does not sprint.
    fn shots(gun: &Gun, state: &mut Weapon, ticks: u32, fire_at: impl Fn(u32) -> Fire) -> Vec<u32> {
        (0..ticks)
            .filter(|tick| full_step(gun, state, false, fire_at(*tick)).is_some())
            .collect()
    }

    /// Ten sprinting ticks, then the ticks k, counted from the sprint's end, on which the gun answers yes.
    fn after_a_sprint(gun: &Gun, fire_at: impl Fn(u32) -> Fire) -> Vec<u32> {
        let mut state = LOADED;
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
        let mut state = LOADED;
        let ticks = shots(&smg, &mut state, 3_000, |_| HELD);
        assert_eq!(ticks[..8], [0, 3, 5, 7, 9, 11, 13, 16]);
        assert_eq!(ticks.iter().filter(|tick| **tick < 1_800).count(), 833);
        assert_eq!(ticks[999], 2_158);
        for (n, tick) in (0_u32..).zip(&ticks).take(1_000) {
            assert_eq!(*tick, (216 * n).div_ceil(100), "shot {n}");
        }
        // The twin: the same step, with what it carried thrown away after each shot.
        let mut state = LOADED;
        let twin = (0..1_800)
            .filter(|_| {
                let fired = full_step(&smg, &mut state, false, HELD).is_some();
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
        let mut state = LOADED;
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
        let mut state = LOADED;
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
        let mut state = LOADED;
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
        let gap = |cooldown: u16| Weapon { cooldown, ..LOADED };
        // From rest: the shot, the second click kept and its shot when due; a gap above the keep drops it.
        assert_eq!(both(&smg, LOADED, 0), [vec![0, 3], vec![1, 4]]);
        assert_eq!(both(&bundle, LOADED, 0), [vec![0, 3], vec![1, 4]]);
        assert_eq!(both(&long, LOADED, 0), [vec![0], vec![1]]);
        // In the gap (right after a shot, or with 550 of the long gun's left): one click kept, its shot when due.
        assert_eq!(both(&smg, gap(216), 0), [vec![2], vec![2]]);
        assert_eq!(both(&bundle, gap(270), 0), [vec![2], vec![2]]);
        assert_eq!(both(&long, gap(550), 0), [vec![5], vec![5]]);
        // Across the end of the wait after a sprint (his SMG's is over on k + 5, the bundle's on k + 6): the first
        // click is kept on time, and on time or caught up the second goes with the shot it brings.
        let waits = |gun: &Gun| Weapon {
            raise: gun.raise,
            ..LOADED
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
                        ..LOADED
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
        let mut state = LOADED;
        assert_eq!(step(&smg(), &mut state, false, click), Some(a1));
        assert_eq!(step(&smg(), &mut state, false, click), None);
        assert_eq!(state.flags, CLICK_KEPT);
        assert_eq!(step(&smg(), &mut state, false, idle), None);
        assert_eq!(state.flags, CLICK_KEPT);
        assert_eq!(step(&smg(), &mut state, false, idle), Some(a2));
        assert_eq!(state.flags, 0);
        // With nothing wanted when the gun can fire, nothing is owed: the timers are at rest.
        let mut state = LOADED;
        assert_eq!(step(&smg(), &mut state, false, IDLE), None);
        assert_eq!(state, LOADED);
    }

    #[test]
    fn a_held_button_a_press_or_a_kept_click_ends_a_sprint_and_nothing_else_does() {
        let kept = Weapon {
            flags: CLICK_KEPT,
            ..LOADED
        };
        assert!(ends_sprint(&LOADED, HELD));
        assert!(ends_sprint(&LOADED, TAP));
        assert!(ends_sprint(&kept, IDLE));
        assert!(!ends_sprint(&LOADED, IDLE));
        // A gun that waits or cools down ends no sprint by itself.
        let busy = Weapon {
            cooldown: 200,
            raise: 300,
            ..LOADED
        };
        assert!(!ends_sprint(&busy, IDLE));
    }

    #[test]
    fn the_gun_is_ready_when_he_does_not_sprint_and_the_wait_is_over_whatever_the_gap() {
        let smg = smg();
        let mut state = LOADED;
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
            magazine: 36.0,
            reload_time_s: 1.9,
            active_reload_window_start_pct: 40.0,
            active_reload_window_width_pct: 20.0,
            pellets: 1.0,
            head_damage_multiplier: 2.6,
        }
    }

    /// The two guns the simulation's tests fire are the content's own files as a match takes them: all but the rifle's two
    /// spreads, 0.022 rad from the hip and 0.006 at the sights. Its damage is whole at every distance it reaches.
    #[test]
    fn the_tests_two_guns_are_the_contents_own() {
        let take = |path: &str, text: &str| {
            let Ok(content::Document::Weapon(table)) = content::load_file(path, text.as_bytes())
            else {
                panic!("{path} reads as a weapon");
            };
            Gun::take(&table).expect("a gun a match can play")
        };
        let smg = include_str!("../../../content/weapons/smg.json");
        assert_eq!(take("weapons/smg.json", smg), SMG);
        let rifle = include_str!("../../../content/weapons/rifle.json");
        let rifle = take("weapons/rifle.json", rifle);
        let (hip, sights) = (rifle.spread_tan, rifle.spread_tan_sights);
        assert_eq!(
            rifle,
            Gun {
                spread_tan: hip,
                spread_tan_sights: sights,
                ..RIFLE
            }
        );
        // The tangents of so small angles lie a hair above the angles themselves.
        assert!(hip > 0.022 && hip < 0.022_01 && sights > 0.006 && sights < 0.006_001);
        for metres in [0.0, 10.0, 100.0, 299.9, 300.0] {
            assert_eq!(
                crate::shot::damage_at(&rifle, metres, 1.0),
                3_400,
                "{metres} m"
            );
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
                magazine: 60,
                reload: 4_500,
                band_from: 2_250,
                band_to: 2_925,
                range_m: 40.0,
                spread_tan: made.spread_tan,
                spread_tan_sights: made.spread_tan_sights,
                damage: 12.0,
                falloff_start: 10.0,
                falloff_end: 30.0,
                falloff_min: 0.3,
                head_times: 3.0,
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

    /// The pellets are a whole number, taken at both ends and refused past them and between two, by their field's name;
    /// and the head's times are the table's own.
    #[test]
    fn the_pellets_are_whole_and_the_head_s_times_the_table_s() {
        let take = |pellets: f64| {
            let mut made = table(0.072, 0.15, 0.15);
            (made.pellets, made.head_damage_multiplier) = (pellets, 1.2);
            Gun::take(&made).map(|gun| (gun.pellets, gun.head_times))
        };
        for (put, pellets) in [(1.0, 1), (8.0, 8), (16.0, 16), (255.0, 255)] {
            assert_eq!(take(put), Ok((pellets, 1.2)));
        }
        for no in [0.0, 0.5, 7.5, 256.0, -1.0, f64::NAN, f64::INFINITY] {
            assert_eq!(take(no), Err(GunError::Pellets), "{no}");
        }
        assert_eq!(
            GunError::Pellets.message(),
            "the weapon's pellets are no whole number from 1 to 255"
        );
        assert!(
            content::weapon::FIELDS
                .iter()
                .any(|known| known.name == "pellets")
        );
    }

    /// The magazine is a whole number of rounds and the reload a unit or more, both within their 16 bits; each refusal
    /// says its field, and each name is a field of the weapon kind.
    #[test]
    fn a_magazine_is_whole_rounds_and_a_reload_is_a_unit_or_more() {
        let take = |magazine: f64, reload: f64| {
            let mut made = table(0.072, 0.15, 0.15);
            (made.magazine, made.reload_time_s) = (magazine, reload / 3_000.0);
            Gun::take(&made)
        };
        // Each with the band's two ends, 40 % and 60 % of its reload to the nearest unit.
        let made = |magazine, reload, band_from, band_to| {
            Ok(Gun {
                magazine,
                reload,
                band_from,
                band_to,
                ..SMG
            })
        };
        assert_eq!(take(36.0, 5_700.0), Ok(SMG));
        assert_eq!(take(1.0, 1.0), made(1, 1, 0, 1));
        let longest = made(65_535, 65_535, 26_214, 39_321);
        assert_eq!(take(65_535.0, 65_535.0), longest);
        for no in [0.0, 0.5, 35.5, -1.0, 65_536.0, f64::NAN, f64::INFINITY] {
            assert_eq!(take(no, 5_700.0), Err(GunError::Magazine), "{no}");
        }
        assert_eq!(take(36.0, 0.4), Err(GunError::NoReload));
        let field = "reload_time_s";
        let units = 65_536;
        assert_eq!(
            take(36.0, 65_536.0),
            Err(GunError::TooLong { field, units })
        );
        let why = DurationError::NotFinite;
        assert_eq!(take(36.0, f64::NAN), Err(GunError::Duration { field, why }));
        assert_eq!(
            GunError::Magazine.message(),
            "the weapon's magazine is no whole number of rounds from 1 to 65535"
        );
        assert_eq!(
            GunError::NoReload.message(),
            "the weapon's reload_time_s is no time at all"
        );
        for name in ["magazine", field] {
            let mut fields = content::weapon::FIELDS.iter();
            assert!(fields.any(|known| known.name == name), "{name}");
        }
    }

    /// The band's ends are shares of the reload, rounded to the nearest unit; a band may start at 0, end with the reload
    /// or be none, and one that ends after its reload is refused, by both its fields' names.
    #[test]
    fn the_band_is_a_part_of_the_reload_in_whole_units() {
        let take = |start: f64, width: f64| {
            let mut made = table(0.072, 0.15, 0.15);
            made.active_reload_window_start_pct = start;
            made.active_reload_window_width_pct = width;
            Gun::take(&made).map(|gun| (gun.band_from, gun.band_to))
        };
        assert_eq!(take(40.0, 20.0), Ok((2_280, 3_420)));
        // 33.3 % of 5,700 is 1,898.1 units, and 33.35 % is 1,900.95.
        assert_eq!(take(33.3, 0.05), Ok((1_898, 1_901)));
        assert_eq!(take(0.0, 0.0), Ok((0, 0)));
        assert_eq!(take(0.0, 100.0), Ok((0, 5_700)));
        assert_eq!(take(100.0, 0.0), Ok((5_700, 5_700)));
        let refused = Err(GunError::BandPastTheEnd);
        for (start, width) in [(50.0, 50.01), (100.0, 1.0), (-1.0, 20.0), (40.0, -1.0)] {
            assert_eq!(take(start, width), refused, "{start} {width}");
        }
        for (start, width) in [(f64::NAN, 20.0), (40.0, f64::NAN), (40.0, f64::INFINITY)] {
            assert_eq!(take(start, width), refused, "{start} {width}");
        }
        let message = GunError::BandPastTheEnd.message();
        let named = content::weapon::FIELDS.iter();
        let named = named.filter(|field| message.contains(field.name)).count();
        assert_eq!(named, 2, "{message}");
    }

    /// The ticks a shot leaves on, of `ticks`, with the magazine as the step leaves it.
    fn plain_shots(
        gun: &Gun,
        state: &mut Weapon,
        ticks: u32,
        fire_at: impl Fn(u32) -> Fire,
    ) -> Vec<u32> {
        (0..ticks)
            .filter(|tick| step(gun, state, false, fire_at(*tick)).is_some())
            .collect()
    }

    /// Fire held through two magazines: 36 shots at the gun's own rate, the last on tick 76; that shot starts the reload
    /// by itself, and the next leaves on the 57th tick after it (1.9 s), at the head of a full magazine. What is left of
    /// the tick a reload ends in is carried into the next gap, as a gap's own rest is.
    #[test]
    fn the_last_round_starts_the_reload_and_the_gun_fires_again_as_it_ends() {
        let mut state = LOADED;
        let ticks = plain_shots(&SMG, &mut state, 266, |_| HELD);
        let magazine = |from: u32| (0..36_u32).map(move |n| from + (216 * n).div_ceil(100));
        let twice: Vec<u32> = magazine(0).chain(magazine(133)).collect();
        assert_eq!((ticks[35], ticks[36]), (76, 133));
        assert_eq!(ticks, twice);
        // Both sides of a whole number of ticks, and the carried rest: the gap after the shot is shorter by it.
        for (reload, ends, gap) in [(5_600, 56, 216), (5_601, 57, 117), (5_650, 57, 166)] {
            let gun = Gun { reload, ..SMG };
            let mut state = Weapon { ammo: 1, ..LOADED };
            assert_eq!(
                plain_shots(&gun, &mut state, ends + 1, |_| HELD),
                [0, ends],
                "{reload}"
            );
            assert_eq!((state.ammo, state.cooldown), (35, gap), "{reload}");
        }
    }

    /// The start of a reload drops a kept click, whichever way it comes: a second press on the last shot's own tick, a
    /// click right after the last shot, and the reload button on a tick with a click kept, or in the same tick as the
    /// click. No shot leaves by itself at the end, and nothing holds his sprint off meanwhile.
    #[test]
    fn a_reload_that_starts_drops_the_kept_click() {
        let twice = Fire { again: true, ..TAP };
        let both = Fire {
            reload: true,
            ..TAP
        };
        for (rounds, script, shots) in [
            (1, vec![twice], 1),
            (1, vec![TAP, TAP], 1),
            (2, vec![twice, RELOAD], 1),
            (2, vec![TAP, TAP, RELOAD], 1),
            (2, vec![TAP, both], 1),
        ] {
            let mut state = Weapon {
                ammo: rounds,
                ..LOADED
            };
            let mut left = 0;
            for fire in &script {
                left += usize::from(step(&SMG, &mut state, false, *fire).is_some());
            }
            assert!(state.reload > 0, "{script:?}");
            for _ in 0..60 {
                assert!(!ends_sprint(&state, IDLE), "{script:?}");
                left += usize::from(step(&SMG, &mut state, false, IDLE).is_some());
            }
            assert_eq!((left, state), (shots, LOADED), "{script:?}");
        }
    }

    /// A click in a reload is kept in its last 0.15 s only: started on tick 0, the reload ends on tick 57, and the
    /// clicks of ticks 53 to 56 (400 units left or less) leave there; the one on tick 52 (500 left) does nothing. A gap
    /// that is longer than the reload still has its say.
    #[test]
    fn a_click_in_the_reload_is_kept_in_its_last_part_only() {
        let from_the_last_round = |gun: &Gun, tap: u32| {
            let mut state = Weapon { ammo: 1, ..LOADED };
            let fire_at = |tick| if tick == 0 || tick == tap { TAP } else { IDLE };
            plain_shots(gun, &mut state, 90, fire_at)
        };
        for tap in [1, 23, 52] {
            assert_eq!(from_the_last_round(&SMG, tap), [0], "{tap}");
        }
        for tap in 53..=57 {
            assert_eq!(from_the_last_round(&SMG, tap), [0, 57], "{tap}");
        }
        let slow = gun(6_500, 450, 450);
        assert_eq!(from_the_last_round(&slow, 56), [0]);
        assert_eq!(from_the_last_round(&slow, 60), [0]);
        assert_eq!(from_the_last_round(&slow, 61), [0, 65]);
    }

    /// The reload button: nothing on a full gun, nor on the tick its reload fills it; on a tick whose shot is due the
    /// shot leaves first; in a gap and in a sprint it starts at once. The reload runs through a sprint and fills the gun
    /// there, and the wait after the sprint runs beside it.
    #[test]
    fn the_reload_button_starts_a_reload_at_any_time_the_gun_is_not_full() {
        let mut state = LOADED;
        assert_eq!(step(&SMG, &mut state, false, RELOAD), None);
        assert_eq!(step(&SMG, &mut state, true, RELOAD), None);
        assert_eq!((state.ammo, state.reload), (36, 0));
        // The tick a shot is due on: the shot, then the reload.
        let mut state = Weapon { ammo: 9, ..LOADED };
        let both = Fire {
            reload: true,
            ..HELD
        };
        assert_eq!(step(&SMG, &mut state, false, both), Some(AIM));
        assert_eq!((state.ammo, state.reload), (8, 5_700));
        // On the tick the reload ends (the 57th) the gun is full: a press there starts nothing.
        for left in (0..56).rev() {
            assert_eq!(step(&SMG, &mut state, false, HELD), None);
            assert_eq!((state.ammo, state.reload), (8, 100 * (left + 1)));
        }
        assert_eq!(step(&SMG, &mut state, false, RELOAD), None);
        assert_eq!(state, LOADED);
        // In the gap of a shot.
        assert!(step(&SMG, &mut state, false, TAP).is_some());
        assert_eq!(step(&SMG, &mut state, false, RELOAD), None);
        assert_eq!((state.cooldown, state.ammo, state.reload), (116, 35, 5_700));
        // In a sprint, which goes on: 57 sprinting ticks later the gun is full, and his wait is still to come.
        let mut state = Weapon { ammo: 9, ..LOADED };
        assert!(!ends_sprint(&state, RELOAD));
        assert_eq!(step(&SMG, &mut state, true, RELOAD), None);
        assert_eq!((state.ammo, state.reload), (9, 5_700));
        for _ in 0..57 {
            assert_eq!(state.ammo, 9);
            assert_eq!(step(&SMG, &mut state, true, IDLE), None);
        }
        let raise = SMG.raise;
        assert_eq!(state, Weapon { raise, ..LOADED });
        // His sprint ends 55 ticks into a reload: the wait's end is five ticks later than the sprint's, whatever the
        // reload did in between.
        let mut state = Weapon {
            ammo: 9,
            reload: 5_700,
            ..LOADED
        };
        for _ in 0..55 {
            assert_eq!(step(&SMG, &mut state, true, IDLE), None);
        }
        assert_eq!(plain_shots(&SMG, &mut state, 7, |_| HELD), [5]);
    }

    /// Fire held from tick 0 with this many rounds, and the reload button pressed on these ticks: the ticks a shot leaves
    /// on, and the gun after them.
    fn held_and_reloading(gun: &Gun, ammo: u16, ticks: u32, presses: &[u32]) -> (Vec<u32>, Weapon) {
        let mut state = Weapon { ammo, ..LOADED };
        let fire_at = |tick| Fire {
            reload: presses.contains(&tick),
            ..HELD
        };
        let left = plain_shots(gun, &mut state, ticks, fire_at);
        (left, state)
    }

    /// The band, at both its edges: his SMG's reload starts on tick 0 with its last round, and a press on the ticks 23 to
    /// 34 after it (2,300 to 3,400 units inside 2,280 to 3,420) loads the gun at once, so that a held button's shot
    /// leaves on that tick; on tick 22 or 35 it does nothing, and the reload ends on tick 57 as ever.
    #[test]
    fn a_press_in_the_band_ends_the_reload_at_once_and_one_outside_it_does_nothing() {
        for press in 1..=56 {
            let hit = (23..=34).contains(&press);
            let ends = if hit { press } else { 57 };
            let (shots, state) = held_and_reloading(&SMG, 1, ends + 1, &[press]);
            assert_eq!(shots, [0, ends], "{press}");
            assert_eq!((state.ammo, state.flags), (35, 0), "{press}");
        }
        // After a hit nothing is owed: a fresh gap, where the reload's own end carries what is left of its tick.
        let odd = Gun {
            reload: 5_650,
            ..SMG
        };
        for (press, ends, gap) in [(30, 30, 216), (40, 57, 166)] {
            let (shots, state) = held_and_reloading(&odd, 1, ends + 1, &[press]);
            assert_eq!((shots, state.cooldown), (vec![0, ends], gap), "{press}");
        }
        // A band of nothing takes no press; one as long as the reload takes one a tick after the shot, whose own gap is
        // then still to run (2.16 ticks); and one up to the reload's end takes the last tick before it.
        for (band_from, band_to, press, ends) in [
            (2_300, 2_300, 23, 57),
            (0, 5_700, 1, 3),
            (3_000, 5_700, 56, 56),
        ] {
            let gun = Gun {
                band_from,
                band_to,
                ..SMG
            };
            let (shots, _) = held_and_reloading(&gun, 1, ends + 1, &[press]);
            assert_eq!(shots, [0, ends], "{band_from} {band_to}");
        }
    }

    /// One try a reload. A press before the band uses it up, also the quick one by reflex as the gun runs empty, and so
    /// does each reload's own: the next reload has its own again, after a hit and after a miss. The press that starts a
    /// reload, on the last shot's tick too, is never the try.
    #[test]
    fn a_reload_has_one_try_and_the_press_that_starts_it_is_not_it() {
        let ticks = |ammo, presses: &[u32], ticks| held_and_reloading(&SMG, ammo, ticks, presses).0;
        for early in [1, 10, 22] {
            assert_eq!(ticks(1, &[early, 25], 58), [0, 57], "{early}");
            assert_eq!(ticks(1, &[early, early + 1, 34], 58), [0, 57], "{early}");
        }
        assert_eq!(ticks(1, &[0, 23], 24), [0, 23]);
        assert_eq!(ticks(2, &[0, 23], 24), [0, 23]);
        let single = Gun { magazine: 1, ..SMG };
        let (shots, _) = held_and_reloading(&single, 1, 200, &[23, 50, 60, 110, 128]);
        // Hit on 23; on 50 (27 after it) hit; on 60 missed (10 after it), so loaded on 107; on 110 missed (3 after it),
        // and the press on 128, inside the band, is that reload's second.
        assert_eq!(shots, [0, 23, 50, 107, 164]);
        // The try is the flag's one bit, and it goes with the reload.
        let mut state = Weapon { ammo: 9, ..LOADED };
        assert_eq!(step(&SMG, &mut state, false, RELOAD), None);
        assert_eq!((state.flags, state.reload), (0, 5_700));
        assert_eq!(step(&SMG, &mut state, false, RELOAD), None);
        assert_eq!((state.flags, state.reload), (RELOAD_TRIED, 5_600));
        for _ in 0..55 {
            assert_eq!(step(&SMG, &mut state, false, RELOAD), None);
            assert_eq!((state.flags, state.ammo), (RELOAD_TRIED, 9));
        }
        assert_eq!(step(&SMG, &mut state, false, RELOAD), None);
        assert_eq!(state, LOADED);
    }

    /// A hit in a sprint fills the gun there; the sprint goes on, nothing leaves, and his wait is still to come. A miss
    /// there uses the try up as anywhere. And a click kept near a long keep's end leaves on the tick of the hit.
    #[test]
    fn the_band_works_in_a_sprint_and_a_kept_click_leaves_on_the_hit() {
        for (miss, loaded_on) in [(None, 30), (Some(5), 57)] {
            let mut state = Weapon { ammo: 9, ..LOADED };
            let mut full = None;
            for tick in 0..=57 {
                let reload = tick == 0 || tick == 30 || Some(tick) == miss;
                let fire = Fire { reload, ..IDLE };
                assert!(!ends_sprint(&state, fire));
                assert_eq!(step(&SMG, &mut state, true, fire), None);
                if state.reload == 0 && full.is_none() {
                    full = Some(tick);
                }
            }
            assert_eq!(full, Some(loaded_on));
            let raise = SMG.raise;
            assert_eq!(state, Weapon { raise, ..LOADED });
        }
        let patient = gun(216, 450, 3_000);
        let mut state = Weapon { ammo: 1, ..LOADED };
        let shots = plain_shots(&patient, &mut state, 60, |tick| match tick {
            0 | 29 => TAP,
            31 => RELOAD,
            _ => IDLE,
        });
        assert_eq!(shots, [0, 31]);
    }

    /// A gun with no round and no reload under way (no play leaves one so) cannot stick: with nothing wanted it rests,
    /// and a shot that is wanted, or the reload button, starts the reload. Nothing leaves an empty gun.
    #[test]
    fn an_empty_gun_fires_nothing_and_starts_its_reload_when_a_shot_is_wanted() {
        let empty = Weapon::NONE;
        let mut state = empty;
        assert_eq!(step(&SMG, &mut state, false, IDLE), None);
        assert_eq!(state, empty);
        for fire in [HELD, TAP, RELOAD] {
            let mut state = empty;
            assert_eq!(step(&SMG, &mut state, false, fire), None);
            let reload = SMG.reload;
            assert_eq!(state, Weapon { reload, ..empty }, "{fire:?}");
        }
    }

    /// A swap, by its rules, one row each: the gun put away, the one taken up. The rounds change places and the wait is the
    /// new gun's own; the reload under way ends, the click kept is dropped, the gap runs on. A gun taken up empty starts
    /// its reload, and a try used up in the reload the last swap ended is used up in that one. A gun taken up with
    /// rounds left has them, and no try is used.
    #[test]
    fn a_swap_puts_one_gun_away_and_takes_the_other_up() {
        let smg = |ammo, reload, flags, stowed| Weapon {
            flags,
            ammo,
            reload,
            stowed,
            ..LOADED
        };
        let rifle = |ammo, reload, flags, stowed| Weapon {
            gun: 1,
            raise: RIFLE.raise,
            ..smg(ammo, reload, flags, stowed)
        };
        let (kept, tried, away) = (CLICK_KEPT, RELOAD_TRIED, STOWED_TRIED);
        for (what, before, after) in [
            ("both full", smg(36, 0, 0, 1), rifle(1, 0, 0, 36)),
            ("a click kept", smg(9, 0, kept, 1), rifle(1, 0, 0, 9)),
            ("in a reload", smg(9, 3_000, 0, 1), rifle(1, 0, 0, 9)),
            ("after a miss", smg(9, 90, tried, 1), rifle(1, 0, away, 9)),
            ("to an empty gun", smg(9, 0, 0, 0), rifle(0, 10_500, 0, 9)),
            (
                "to a missed one",
                smg(9, 0, away, 0),
                rifle(0, 10_500, tried, 9),
            ),
            (
                "from a missed one to a missed one",
                smg(0, 3_000, tried | away, 0),
                rifle(0, 10_500, tried | away, 0),
            ),
        ] {
            let mut state = before;
            take_up(&RIFLE, &mut state);
            assert_eq!(state, after, "{what}");
        }
        // Back to a gun with rounds left whose reload was missed: no reload runs, and R starts one with its own try.
        let mut state = rifle(1, 0, away, 9);
        state.cooldown = 77;
        take_up(&SMG, &mut state);
        let (cooldown, raise) = (77, SMG.raise);
        let taken = Weapon {
            cooldown,
            raise,
            ..smg(9, 0, 0, 1)
        };
        assert_eq!(state, taken);
        assert_eq!(step(&SMG, &mut state, false, RELOAD), None);
        assert_eq!((state.reload, state.flags), (5_700, 0));
    }

    /// When the first shot leaves after a swap on tick 0, with fire held from tick 1: the new gun's own wait and the tick
    /// that sets it, 6 ticks with his SMG and 9 with his rifle. The rifle's gap (600) is longer than his SMG's wait (550):
    /// right after its shot a click on tick 1 is dropped (500 of the gap left, the keep 450) and one on tick 2 is kept.
    #[test]
    fn the_first_shot_after_a_swap_waits_the_new_gun_s_wait_and_what_is_left_of_the_gap() {
        let first = |next: &Gun, mut state: Weapon, fire_at: &dyn Fn(u32) -> Fire| {
            take_up(next, &mut state);
            (1..20).find(|tick| step(next, &mut state, false, fire_at(*tick)).is_some())
        };
        let both = Weapon {
            stowed: 1,
            ..LOADED
        };
        let shot = Weapon {
            gun: 1,
            cooldown: RIFLE.interval,
            ammo: 0,
            reload: RIFLE.reload,
            stowed: 36,
            ..LOADED
        };
        let tap = |on: u32| move |tick| if tick == on { TAP } else { IDLE };
        assert_eq!(first(&RIFLE, both, &|_| HELD), Some(9));
        let rested = Weapon {
            cooldown: 0,
            ..shot
        };
        assert_eq!(first(&SMG, rested, &|_| HELD), Some(6));
        assert_eq!(first(&SMG, rested, &tap(1)), Some(6));
        assert_eq!(first(&SMG, shot, &|_| HELD), Some(6));
        assert_eq!(first(&SMG, shot, &tap(1)), None);
        assert_eq!(first(&SMG, shot, &tap(2)), Some(6));
    }

    /// The double click on a gun whose gap is one to two ticks past its keep, as his rifle's is: two clicks caught up in
    /// one tick may lose the second, which on time was kept, and never give a shot more than on time. With his one round
    /// no second click is ever kept: the reload starts with the shot.
    #[test]
    fn two_clicks_caught_up_on_his_rifle_never_give_a_shot_more_than_on_time() {
        for magazine in [1, 5] {
            let gun = Gun { magazine, ..RIFLE };
            let clicks = |apart: u32, caught_up: bool| {
                let mut state = Weapon::loaded(&gun);
                plain_shots(&gun, &mut state, 20, |tick| match (tick, caught_up) {
                    (0, false) => TAP,
                    (_, false) if tick == apart => TAP,
                    (_, true) if tick == apart => Fire { again: true, ..TAP },
                    _ => IDLE,
                })
            };
            for apart in 1..=6 {
                let (on_time, late) = (clicks(apart, false), clicks(apart, true));
                assert_eq!(late, [apart], "{magazine} rounds, {apart} apart");
                let second = magazine > 1 && apart >= 2;
                assert_eq!(on_time.len(), 1 + usize::from(second), "{apart} apart");
            }
        }
    }

    /// The double click's other limit: a gun with no wait after a sprint, sprinted into two clicks. On time both shoot, the
    /// second kept. Caught up, the room's tick with no command still sprints, both come a tick later in one, and the
    /// second is lost.
    #[test]
    fn two_clicks_caught_up_out_of_a_sprint_may_lose_the_second_on_a_gun_with_no_wait() {
        let gun = Gun { raise: TICK, ..SMG };
        let on_time = after_a_sprint(&gun, |tick| if tick < 2 { TAP } else { IDLE });
        assert_eq!(on_time, [0, 3]);
        let both = Fire { again: true, ..TAP };
        let late = after_a_sprint(&gun, |tick| if tick == 0 { both } else { IDLE });
        assert_eq!(late, [0]);
    }

    /// The gun told a second time, plainly: every wait is an instant on one clock, in units since tick 0, and nothing
    /// is counted down.
    struct Plain {
        rounds: u16,
        /// The instants the gap, the wait after a sprint and the reload are over.
        gap: i64,
        up: i64,
        loaded: i64,
        loading: bool,
        kept: bool,
        /// The instant the reload started, whether its try is used up, and whether a press ended it in this tick.
        started: i64,
        tried: bool,
        hit: bool,
        /// The gun put away: its rounds, and whether its reload's try was used up as he put it away.
        away: (u16, bool),
    }

    impl Plain {
        /// This many rounds in his hand and in the gun put away, and nothing waiting.
        fn new(rounds: u16, away: u16) -> Self {
            Self {
                rounds,
                gap: 0,
                up: 0,
                loaded: 0,
                loading: false,
                kept: false,
                started: 0,
                tried: false,
                hit: false,
                away: (away, false),
            }
        }

        /// He takes up `next` at `now`.
        fn swap(&mut self, next: &Gun, now: i64) {
            let (rounds, missed) = core::mem::replace(&mut self.away, (self.rounds, self.tried));
            self.rounds = rounds;
            (self.loading, self.tried, self.kept) = (false, false, false);
            (self.loaded, self.up) = (0, now + i64::from(next.raise));
            if rounds == 0 {
                self.load(next, now);
                self.tried = missed;
            }
        }

        /// The row's bytes as this telling has them at `now`, for the gun of this rank.
        fn row(&self, gun: u8, now: i64) -> Weapon {
            let left = |instant: i64| u16::try_from(i64::max(instant - now, 0)).expect("16 bits");
            Weapon {
                gun,
                flags: if self.kept { CLICK_KEPT } else { 0 }
                    | if self.tried { RELOAD_TRIED } else { 0 }
                    | if self.away.1 { STOWED_TRIED } else { 0 },
                cooldown: left(self.gap),
                raise: left(self.up),
                ammo: self.rounds,
                reload: left(self.loaded),
                stowed: self.away.0,
            }
        }

        fn load(&mut self, gun: &Gun, now: i64) {
            self.loading = true;
            self.loaded = now + i64::from(gun.reload);
            self.started = now;
            (self.kept, self.tried) = (false, false);
        }

        /// The tick at `now`: whether a shot leaves.
        fn tick(&mut self, gun: &Gun, now: i64, sprinting: bool, fire: Fire) -> bool {
            let (tick, keep) = (i64::from(TICK), i64::from(gun.click_keep));
            self.hit = false;
            if self.loading && self.loaded > now && fire.reload && !self.tried {
                let band = i64::from(gun.band_from)..i64::from(gun.band_to);
                self.hit = band.contains(&(now - self.started));
                self.tried = true;
            }
            if self.loading && (self.loaded <= now || self.hit) {
                (self.loading, self.tried) = (false, false);
                self.rounds = gun.magazine;
                if self.hit {
                    // Nothing is owed for a reload a press ended.
                    self.loaded = 0;
                }
            }
            let asked = fire.reload && !self.loading && self.rounds < gun.magazine;
            if sprinting {
                self.up = now + i64::from(gun.raise);
                if asked {
                    self.load(gun, now);
                }
                return false;
            }
            let due = i64::max(i64::max(self.gap, self.up), self.loaded);
            if due > now {
                if asked {
                    self.load(gun, now);
                } else if fire.pressed && i64::max(self.gap, self.loaded) - now <= keep {
                    self.kept = true;
                }
                return false;
            }
            let wanted = fire.held || fire.pressed || self.kept;
            self.kept = false;
            let leaves = wanted && self.rounds > 0;
            if leaves {
                // Due within the last tick: the gap goes on from there. Else from now.
                let fresh = due <= now - tick;
                self.gap = if fresh { now } else { due } + i64::from(gun.interval);
                self.rounds -= 1;
                self.kept = fire.again && fresh && self.gap - now - tick <= keep;
            }
            if asked || (wanted && self.rounds == 0) {
                self.load(gun, now);
            }
            leaves
        }
    }

    /// 1,000,000 random ticks, a quarter on each of four guns: his SMG, one of three rounds that reloads in 4.5 ticks,
    /// one of a single round, and one whose gap is longer than its reload. He sprints, holds, presses (once or twice a
    /// tick) and reloads by a random stream's bits, and the step does what the plain telling does on every tick, by
    /// every byte. And by itself: no shot leaves in a reload, and a magazine never gives more shots than it holds. The
    /// guns' bands: his, one of a single tick, none, and one as long as its reload; each reload ends by a hit, by its time
    /// after a miss, or by its time with no try, and each of these comes up wherever it can.
    #[test]
    fn random_ticks_reload_as_the_plain_telling_does() {
        const TICKS: i64 = 250_000;
        let made = |magazine, reload, (band_from, band_to), gun: Gun| Gun {
            magazine,
            reload,
            band_from,
            band_to,
            ..gun
        };
        let guns = [
            smg(),
            made(3, 450, (200, 300), gun(130, 300, 450)),
            made(1, 1_234, (0, 0), gun(100, 0, 0)),
            made(5, 700, (0, 700), gun(951, 450, 300)),
        ];
        for (stream, gun) in (20_u64..).zip(&guns) {
            let mut random = ChaCha8::new(&[7; crate::SEED_BYTES], stream);
            let mut state = Weapon::loaded(gun);
            let mut plain = Plain::new(gun.magazine, 0);
            let mut sprinting = false;
            // Shots out of the magazine in the gun, and over the run: shots, whole reloads, and reloads of an empty gun.
            let (mut out, mut shots, mut loads, mut by_itself) = (0_u16, 0_u32, 0_u32, 0_u32);
            // The reloads a press ended, and those whose try was used up.
            let (mut hits, mut misses) = (0_u32, 0_u32);
            for tick in 0..TICKS {
                let bits = random.next_u32();
                sprinting = bits & 0b1_1111 == 0 || (sprinting && bits & 0b110_0000 != 0);
                let pressed = bits & 0b11_0000_0000 == 0;
                let fire = Fire {
                    // Held in stretches of 128 ticks, else on one tick in two.
                    held: tick / 128 % 2 == 0 || bits & 0b1000_0000 != 0,
                    pressed,
                    again: pressed && bits & 0b100_0000_0000 != 0,
                    aim: AIM,
                    reload: bits & 0b1_1111_1000_0000_0000 == 0,
                };
                let before = state;
                let now = 1_000 + tick * i64::from(TICK);
                let answer = step(gun, &mut state, sprinting, fire).is_some();
                assert_eq!(answer, plain.tick(gun, now, sprinting, fire), "tick {tick}");
                assert_eq!(
                    state,
                    plain.row(0, now),
                    "tick {tick}: {fire:?} on {before:?}"
                );
                assert!(
                    !(answer && before.reload > TICK) || plain.hit,
                    "tick {tick}: in a reload"
                );
                if plain.hit || (before.reload > 0 && before.reload <= TICK) {
                    out = 0;
                    loads += u32::from(!plain.hit);
                    hits += u32::from(plain.hit);
                    misses += u32::from(before.flags & RELOAD_TRIED != 0);
                    assert!(!(plain.hit && before.flags & RELOAD_TRIED != 0));
                }
                out += u16::from(answer);
                shots += u32::from(answer);
                assert_eq!(out + state.ammo, gun.magazine, "tick {tick}");
                by_itself += u32::from(answer && state.ammo == 0 && !fire.reload);
            }
            // The one gun whose band is none has no hit, and the one whose band is its whole reload no miss.
            let (no_band, all_band) = (gun.band_from == gun.band_to, gun.band_to == gun.reload);
            let counts = format!(
                "{gun:?}: {shots} shots, {loads} whole reloads, {hits} hits, {misses} misses, {by_itself} by themselves"
            );
            assert!(
                shots > 10_000 && loads > 1_000 && by_itself > 100,
                "{counts}"
            );
            assert!(if no_band { hits == 0 } else { hits > 100 }, "{counts}");
            assert!(
                if all_band { misses == 0 } else { misses > 100 },
                "{counts}"
            );
        }
    }

    /// 1,000,000 random ticks with two guns and swaps, half on his SMG and his rifle and half on two small guns whose
    /// reloads are short: the step and the swap do what the plain telling does, by every byte. And by themselves: a gun
    /// never gives more shots than it holds between two fills, no reload is skipped (an empty gun is full again only
    /// after its whole reload in his hand, or by a press in the band), and no miss is undone by a swap (an empty gun
    /// whose try was used up fills by its time alone).
    #[test]
    fn random_ticks_swap_as_the_plain_telling_does() {
        const TICKS: i64 = 500_000;
        let small = |magazine, reload, band_to| Gun {
            magazine,
            reload,
            band_from: 200,
            band_to,
            ..gun(130, 300, 450)
        };
        for (stream, guns) in [
            (30_u64, [SMG, RIFLE]),
            (31, [small(3, 900, 400), small(2, 700, 500)]),
        ] {
            let mut random = ChaCha8::new(&[7; crate::SEED_BYTES], stream);
            let mut state = Weapon {
                stowed: guns[1].magazine,
                ..Weapon::loaded(&guns[0])
            };
            let mut plain = Plain::new(guns[0].magazine, guns[1].magazine);
            // For each gun: its shots since it was full, the tick its reload started in his hand, and a miss while empty.
            let (mut out, mut since, mut missed) = ([0_u16; 2], [0_i64; 2], [false; 2]);
            // Swaps, those out of a reload, shots, fills by time and by a hit, and fills by time after a miss and a swap.
            let mut seen = [0_u32; 6];
            let mut sprinting = false;
            for tick in 0..TICKS {
                let bits = random.next_u32();
                sprinting = bits & 0b1_1111 == 0 || (sprinting && bits & 0b110_0000 != 0);
                let fire = Fire {
                    held: tick / 128 % 2 == 0 || bits & 0b1000_0000 != 0,
                    pressed: bits & 0b11_0000_0000 == 0,
                    again: bits & 0b111_0000_0000 == 0,
                    aim: AIM,
                    reload: bits & 0b1_1111_1000_0000_0000 == 0,
                };
                // Swaps come in runs: many in some stretches of 256 ticks, few in the others.
                let often = if tick / 256 % 2 == 0 { 0x7F } else { 0xF };
                let swap = random.next_u32() & often == 0;
                let now = 1_000 + tick * i64::from(TICK);
                let (rank, before) = (state.gun, state);
                let (at, held) = (usize::from(rank), &guns[usize::from(rank)]);
                let answer = step(held, &mut state, sprinting, fire).is_some();
                assert_eq!(
                    answer,
                    plain.tick(held, now, sprinting, fire),
                    "tick {tick}"
                );
                assert_eq!(
                    state,
                    plain.row(rank, now),
                    "tick {tick}: {fire:?} on {before:?}"
                );
                if plain.hit || (before.reload > 0 && before.reload <= TICK) {
                    let whole = tick - since[at] >= i64::from(held.reload.div_ceil(TICK));
                    assert!(plain.hit || whole, "tick {tick}: a reload cut short");
                    assert!(!(plain.hit && missed[at]), "tick {tick}: a miss undone");
                    seen[if plain.hit { 4 } else { 3 }] += 1;
                    seen[5] += u32::from(missed[at] && !plain.hit);
                    (out[at], missed[at]) = (0, false);
                }
                out[at] += u16::from(answer);
                assert_eq!(out[at] + state.ammo, held.magazine, "tick {tick}");
                seen[2] += u32::from(answer);
                if state.reload == held.reload {
                    since[at] = tick;
                }
                missed[at] |= state.ammo == 0 && state.flags & RELOAD_TRIED != 0;
                if swap {
                    let (rank, other) = (rank ^ 1, at ^ 1);
                    seen[0] += 1;
                    seen[1] += u32::from(state.reload > 0);
                    take_up(&guns[other], &mut state);
                    plain.swap(&guns[other], now);
                    since[other] = tick;
                    assert_eq!(state, plain.row(rank, now), "tick {tick}: the swap");
                    assert_eq!(state.stowed, held.magazine - out[at], "tick {tick}");
                }
            }
            assert!(seen.iter().all(|count| *count > 100), "{seen:?}");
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
            let mut state = LOADED;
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
                    reload: false,
                };
                let answer = full_step(gun, &mut state, sprinting, fire);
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
