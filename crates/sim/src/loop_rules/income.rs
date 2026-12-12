//! The income measure behind the leaderboard's hover (Mustafa's answer of 2026-11-29, TAGS: "see how much they are
//! making each second (showing raw values on the leaderboard, showing x per second is being earned because of x repair
//! bots)"): what each player received over about the last minute, by source. It is a reading of the economy's
//! `MoneyMoved` events, not a rule, so it stands apart from the economy's state: the economy plays the same with or
//! without it. The split by four sources is the rules builder's reading of his words. A player the split moves to a
//! new team has his buckets emptied at the move, the window still the match's last minute (`PlayerMoved`; his
//! INCOME-TAIL (b) of 2026-12-07, as his walk chat relayed it, pasted by him: "A moved player's scoreboard income
//! restarts from 0 for now: yes"; the new team sees only what he earns with them). Fixed tables: the design
//! allocates nothing.

use super::economy::{Event, MAX_PLAYER_RECORDS, Reason, Stamped, Way, units_at};
use super::ids::PlayerId;
use super::tuning::CheckedTuning;
use crate::time::UNITS_PER_SECOND;

/// The buckets the measure keeps: `EconomyTuning::income_window` in this many equal parts.
pub const INCOME_BUCKETS: usize = 6;
/// The kinds of income kept apart.
pub const SOURCES: usize = 4;

/// Where income came from.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum Source {
    Silo,
    Run,
    BuyerShare,
    RepairShare,
}

impl Source {
    pub const ALL: [Self; SOURCES] = [Self::Silo, Self::Run, Self::BuyerShare, Self::RepairShare];

    /// Its place in `Income::credits`.
    #[must_use]
    pub const fn index(self) -> usize {
        match self {
            Self::Silo => 0,
            Self::Run => 1,
            Self::BuyerShare => 2,
            Self::RepairShare => 3,
        }
    }

    /// The income a reason of a money move is, if it is income (start money and spending are not).
    #[must_use]
    pub const fn of(reason: Reason) -> Option<Self> {
        match reason {
            Reason::Silo => Some(Self::Silo),
            Reason::Run => Some(Self::Run),
            Reason::BuyerShare => Some(Self::BuyerShare),
            Reason::RepairShare => Some(Self::RepairShare),
            // Start money, spending, and a refund (money back, not earned) are not income.
            Reason::Start
            | Reason::Refund
            | Reason::HarvesterBought
            | Reason::BotBought
            | Reason::ChipIn
            | Reason::Restart => None,
        }
    }
}

/// What a player received in the window, raw: the credits by source and how long the window is.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Income {
    /// Credits received from each source (`Source::index`) in the window.
    pub credits: [u32; SOURCES],
    /// How long the window covers, in units: up to a minute, less while the match is younger.
    pub window: u64,
}

impl Income {
    /// Credits a second from `source` in hundredths (150 is 1.50 a second), rounded down, for a display that wants
    /// one number; 0 before any time passed. The raw values are `credits` and `window`.
    #[must_use]
    pub fn per_second_hundredths(&self, source: Source) -> u32 {
        if self.window == 0 {
            return 0;
        }
        let credits = u64::from(self.credits[source.index()]);
        u32::try_from(credits * 100 * u64::from(UNITS_PER_SECOND) / self.window).unwrap_or(u32::MAX)
    }
}

/// The measure: per player (in the order of their ids), credits by bucket and source.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct IncomeMeter {
    players: [PlayerId; MAX_PLAYER_RECORDS],
    buckets: [[[u32; SOURCES]; INCOME_BUCKETS]; MAX_PLAYER_RECORDS],
    count: usize,
    /// The bucket the newest counted event fell in, counted from the match's start.
    serial: u64,
}

impl Default for IncomeMeter {
    fn default() -> Self {
        Self::new()
    }
}

impl IncomeMeter {
    #[must_use]
    pub const fn new() -> Self {
        Self {
            players: [PlayerId(0); MAX_PLAYER_RECORDS],
            buckets: [[[0; SOURCES]; INCOME_BUCKETS]; MAX_PLAYER_RECORDS],
            count: 0,
            serial: 0,
        }
    }

    /// Counts one of the economy's events: income goes to its player's bucket for the event's tick; anything else is
    /// not income. Events are read in the order the economy gave them, so their ticks never fall. A knocked-out team's
    /// player moved to a new team (`PlayerMoved`) has his buckets emptied, so his new team sees only what he earns with
    /// them, the income of his move's own tick after the move included (his INCOME-TAIL (b) of 2026-12-07).
    pub fn observe(&mut self, tuning: &CheckedTuning<'_>, stamped: &Stamped) {
        if let Event::PlayerMoved { player, .. } = stamped.event {
            if let Ok(at) = self.players[..self.count].binary_search(&player) {
                self.buckets[at] = [[0; SOURCES]; INCOME_BUCKETS];
            }
            return;
        }
        let Event::MoneyMoved {
            player,
            credits,
            way: Way::In,
            reason,
            ..
        } = stamped.event
        else {
            return;
        };
        let Some(source) = Source::of(reason) else {
            return;
        };
        let serial = units_at(stamped.tick) / bucket_length(tuning);
        self.turn_to(serial);
        let at = match self.players[..self.count].binary_search(&player) {
            Ok(at) => at,
            // The economy keeps no more players than this table holds, so a full table does not happen.
            Err(_) if self.count == MAX_PLAYER_RECORDS => return,
            Err(at) => {
                self.players.copy_within(at..self.count, at + 1);
                self.buckets.copy_within(at..self.count, at + 1);
                self.players[at] = player;
                self.buckets[at] = [[0; SOURCES]; INCOME_BUCKETS];
                self.count += 1;
                at
            }
        };
        let cell = &mut self.buckets[at][bucket_of(serial)][source.index()];
        *cell = cell.saturating_add(credits);
    }

    /// What `player` received in the window that ends before tick `tick`'s step (the economy's `tick()` reads now).
    #[must_use]
    pub fn income(&self, tuning: &CheckedTuning<'_>, player: PlayerId, tick: u32) -> Income {
        let bucket = bucket_length(tuning);
        let now = units_at(tick);
        let reading = now / bucket;
        let span = INCOME_BUCKETS as u64;
        let window = u64::min(now, (span - 1) * bucket + (now - reading * bucket));
        let mut credits = [0_u32; SOURCES];
        let Ok(at) = self.players[..self.count].binary_search(&player) else {
            return Income { credits, window };
        };
        // The buckets the meter holds are its serials `serial - 5` to `serial`; those that still lie in the window at
        // the reading are `reading - 5` and later.
        for back in 0..span {
            let Some(serial) = self.serial.checked_sub(back) else {
                break;
            };
            if serial + span <= reading {
                break;
            }
            for (total, value) in credits.iter_mut().zip(&self.buckets[at][bucket_of(serial)]) {
                *total = total.saturating_add(*value);
            }
        }
        Income { credits, window }
    }

    /// Moves the meter to bucket `serial`, emptying every bucket it enters (all of them at most).
    fn turn_to(&mut self, serial: u64) {
        let mut entered = 0;
        while self.serial < serial && entered < INCOME_BUCKETS {
            self.serial += 1;
            entered += 1;
            let bucket = bucket_of(self.serial);
            for row in &mut self.buckets[..self.count] {
                row[bucket] = [0; SOURCES];
            }
        }
        self.serial = u64::max(self.serial, serial);
    }
}

/// One bucket's length in units: the window in `INCOME_BUCKETS` parts (`EconomyTuning::check` keeps it whole and
/// above 0).
fn bucket_length(tuning: &CheckedTuning<'_>) -> u64 {
    u64::from(tuning.income_window / INCOME_BUCKETS as u32)
}

fn bucket_of(serial: u64) -> usize {
    usize::try_from(serial % INCOME_BUCKETS as u64).unwrap_or(0)
}
