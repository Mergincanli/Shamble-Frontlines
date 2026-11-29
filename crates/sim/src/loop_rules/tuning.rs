//! Every number of the economy, in one table that the rules take as input (Mustafa's item 6c of 2026-11-29). Each is
//! marked "placeholder, his number of <date>", or "placeholder, not his number" (a value inside a range of his is
//! marked so too: the value is not his). When the rules are wired, the table moves into a content file; until then
//! `PLACEHOLDER` is the one copy. Durations are whole time units (`crate::time`; ADR 0004 part 4).

use crate::time::UNITS_PER_SECOND;

use super::economy::{MAX_BOTS_PER_BUILDING, MAX_CONTRIBUTORS, MAX_HARVESTERS_PER_TEAM};
use super::income::INCOME_BUCKETS;

/// How the silo's trickle reaches a team (LOOP_V2 §14 leaves it open: "paid to every player, like a delivery, or one
/// sum for the team?").
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SiloPay {
    /// Each present player of the team gets the whole amount, as a run pays.
    EachPlayer,
    /// The amount is one sum for the team, split equally between its present players by the rule of his SPLIT (a)
    /// (rounded-down shares, the odd credits rotating). He chose that rule for the repair bot's pay; using it for the
    /// silo is the rules builder's choice.
    SplitTeam,
}

/// The economy's numbers.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct EconomyTuning<'t> {
    /// Credits in a player's wallet at his first join.
    pub start_credits: u32,
    /// Credits the silo pays each period, and the period in units.
    pub silo_credits: u32,
    pub silo_period: u32,
    pub silo_pay: SiloPay,
    /// Credits a full run pays each present player of the team (above 0: a run never pays nothing, his 9f).
    pub run_credits: u32,
    /// A point's run in percent of a full one, by the runs already taken from it; past the table's end, the floor.
    pub depletion_percent: &'t [u8],
    /// The least a run of a point ever pays, in percent: never zero (his 9f).
    pub floor_percent: u8,
    /// Every this many units, each point gets one run back (its count of runs taken falls by one); 0: never, a
    /// depleted point stays low (LOOP_V2 §14's open dial: "slowly refill (longer matches) or stay low").
    pub refill_period: u32,
    /// How long the free harvester takes to come back after it is destroyed, in units.
    pub free_return: u32,
    /// The bought harvesters a team may hold at once.
    pub max_bought_harvesters: u8,
    /// The price of the team's next bought harvester, by how many bought ones it holds now. Past the table's end each
    /// further one costs the last step more again (`harvester_price`).
    pub harvester_prices: &'t [u32],
    /// The buyer's extra on each run of his harvester, in percent of the per-player pay.
    pub buyer_share_percent: u8,
    /// Whether a player who left the match still gets the buyer's share and his repair bots' shares (what he paid
    /// for); the silo and the runs pay present players only.
    pub pay_away_investors: bool,
    /// Credits one chip-in press moves.
    pub chip_in_press: u32,
    /// The price of a repair bot.
    pub repair_bot_price: u32,
    /// Repair bots a building holds at most.
    pub bots_per_building: u8,
    /// Whether buying a harvester needs its player at his team's buy terminal. (A chip-in press always needs the
    /// building's repair station: his [DECIDED] rule of 2026-11-27, "Built only at a dedicated repair station inside
    /// the base", LOOP_V2 §14, so it has no switch.)
    pub buy_terminal_required: bool,
    /// The team leaderboard's refresh period, in units.
    pub board_period: u32,
    /// How far back the leaderboard's income measure looks, in units: a whole number of `INCOME_BUCKETS` buckets.
    pub income_window: u32,
}

/// A run's share of a full one as the point runs low: not his steps; only the floor's range is his.
const DEPLETION: [u8; 10] = [100, 100, 90, 80, 70, 60, 50, 40, 30, 20];
/// Each bought harvester dearer than the last: not his numbers (his 9b asks for "marked placeholder numbers of your
/// own").
const PRICES: [u32; 3] = [600, 900, 1_300];

impl EconomyTuning<'static> {
    pub const PLACEHOLDER: Self = Self {
        // placeholder, his number (LOOP_V2 §3 [DECIDED], October 2026; "about 300" again on 2026-11-27, §14)
        start_credits: 300,
        // placeholder, not his number: 1.5 a second lies inside his range of 2026-11-27 ("about 1 to 2 credits a
        // second")
        silo_credits: 3,
        silo_period: 2 * UNITS_PER_SECOND,
        // placeholder, not his choice (§14 leaves it open)
        silo_pay: SiloPay::EachPlayer,
        // placeholder, his number of 2026-11-29 (item 9d, "every player's 500"); that it is each present player's pay
        // for one run is the rules builder's reading
        run_credits: 500,
        // placeholder, not his numbers (his 9f asks for a table)
        depletion_percent: &DEPLETION,
        // placeholder, not his number: 15 lies inside his range of 2026-11-27 ("10 to 20%" of a run)
        floor_percent: 15,
        // placeholder, not his choice: a depleted point stays low (§14's dial, open)
        refill_period: 0,
        // placeholder, not his number: LOOP_V2 §3's [DEFAULT] (the Advisor's) "about 20 s" for the old rebuild
        free_return: 20 * UNITS_PER_SECOND,
        // placeholder, not his number
        max_bought_harvesters: 3,
        // placeholder, not his numbers
        harvester_prices: &PRICES,
        // placeholder, his number of 2026-11-29 (item 9d)
        buyer_share_percent: 25,
        // placeholder, not his choice
        pay_away_investors: true,
        // placeholder, his number of 2026-11-29 (item 8a, "50 a press")
        chip_in_press: 50,
        // placeholder, his number of 2026-11-27 (§14, "300 credits each")
        repair_bot_price: 300,
        // placeholder, his number of 2026-11-27 (§14, "Max 4 per building")
        bots_per_building: 4,
        // placeholder, not his choice (his item 6a names zones as an input)
        buy_terminal_required: true,
        // placeholder, not his number: 5 s lies inside his range of 2026-11-29 ("a refresh cooldown of 5-10 seconds")
        board_period: 5 * UNITS_PER_SECOND,
        // placeholder, not his number: the last minute, in six buckets of 10 s
        income_window: 60 * UNITS_PER_SECOND,
    };
}

/// A number no rule can use, by name.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum TuningError {
    ZeroSiloPeriod,
    ZeroRun,
    FloorOutOfRange,
    DepletionOutOfRange,
    DepletionRises,
    TooManyBought,
    NoPrices,
    PricesDoNotRise,
    BuyerShareAbove100,
    ZeroPress,
    ZeroBotPrice,
    TooManyContributors,
    BotsPerBuildingOutOfRange,
    ZeroBoardPeriod,
    IncomeWindowUneven,
}

/// A table that passed `EconomyTuning::check`, which alone makes one: the only form the rules, the views and the income
/// measure take, so no rule ever meets a number it cannot use (a zero period would divide by zero; ADR 0004 part 20).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct CheckedTuning<'t>(EconomyTuning<'t>);

impl<'t> core::ops::Deref for CheckedTuning<'t> {
    type Target = EconomyTuning<'t>;

    fn deref(&self) -> &Self::Target {
        &self.0
    }
}

impl<'t> EconomyTuning<'t> {
    /// Refuses, by name, a table no rule can use, or gives it back as a `CheckedTuning`.
    pub fn check(&self) -> Result<CheckedTuning<'t>, TuningError> {
        if self.silo_period == 0 {
            return Err(TuningError::ZeroSiloPeriod);
        }
        if self.run_credits == 0 {
            return Err(TuningError::ZeroRun);
        }
        if self.floor_percent == 0 || self.floor_percent > 100 {
            return Err(TuningError::FloorOutOfRange);
        }
        if self
            .depletion_percent
            .iter()
            .any(|percent| *percent > 100 || *percent < self.floor_percent)
        {
            return Err(TuningError::DepletionOutOfRange);
        }
        if self
            .depletion_percent
            .windows(2)
            .any(|pair| pair[1] > pair[0])
        {
            return Err(TuningError::DepletionRises);
        }
        if usize::from(self.max_bought_harvesters) >= MAX_HARVESTERS_PER_TEAM {
            return Err(TuningError::TooManyBought);
        }
        if self.max_bought_harvesters > 0 && self.harvester_prices.is_empty() {
            return Err(TuningError::NoPrices);
        }
        if self
            .harvester_prices
            .windows(2)
            .any(|pair| pair[1] <= pair[0])
        {
            return Err(TuningError::PricesDoNotRise);
        }
        if self.buyer_share_percent > 100 {
            return Err(TuningError::BuyerShareAbove100);
        }
        if self.chip_in_press == 0 {
            return Err(TuningError::ZeroPress);
        }
        if self.repair_bot_price == 0 {
            return Err(TuningError::ZeroBotPrice);
        }
        // Every press but a bot's last moves a whole press, so a pot never has more contributors than presses.
        if u64::from(self.repair_bot_price.div_ceil(self.chip_in_press)) > MAX_CONTRIBUTORS as u64 {
            return Err(TuningError::TooManyContributors);
        }
        if self.bots_per_building == 0
            || usize::from(self.bots_per_building) > MAX_BOTS_PER_BUILDING
        {
            return Err(TuningError::BotsPerBuildingOutOfRange);
        }
        if self.board_period == 0 {
            return Err(TuningError::ZeroBoardPeriod);
        }
        let buckets = INCOME_BUCKETS as u32;
        if self.income_window < buckets || !self.income_window.is_multiple_of(buckets) {
            return Err(TuningError::IncomeWindowUneven);
        }
        Ok(CheckedTuning(*self))
    }

    /// The price of a team's next bought harvester while it holds `held` bought ones: the table's entry, or past its
    /// end the last price raised by the last step once more for each further harvester (the last price itself when
    /// the table has one entry), capped at `u32::MAX`. `None` for an empty table.
    #[must_use]
    pub fn harvester_price(&self, held: usize) -> Option<u32> {
        let prices = self.harvester_prices;
        if let Some(price) = prices.get(held) {
            return Some(*price);
        }
        let last = *prices.last()?;
        let step = match prices.len() {
            1 => last,
            length => last.saturating_sub(prices[length - 2]),
        };
        let beyond = u64::try_from(held.saturating_add(1) - prices.len()).unwrap_or(u64::MAX);
        let price = u64::from(last).saturating_add(u64::from(step).saturating_mul(beyond));
        Some(u32::try_from(price).unwrap_or(u32::MAX))
    }
}
