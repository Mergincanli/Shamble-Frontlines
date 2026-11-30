//! Every number of the economy, in one table that the rules take as input (Mustafa's item 6c of 2026-11-29). Each is
//! marked "placeholder, his number of <date>", or "placeholder, not his number" (a value inside a range of his is
//! marked so too: the value is not his). His answers of 2026-11-30 came relayed in the third person ("Musti's answers
//! ... from his walk on 30 Nov"); where a mark quotes them it says so. When the rules are wired, the table moves into a
//! content file; until then `PLACEHOLDER` is the one copy. Durations are whole time units (`crate::time`; ADR 0004
//! part 4).

use crate::time::UNITS_PER_SECOND;

use super::economy::{MAX_BOTS_PER_BUILDING, MAX_CONTRIBUTORS};
use super::income::INCOME_BUCKETS;

/// The economy's numbers.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct EconomyTuning<'t> {
    /// Credits in a player's wallet at his first join.
    pub start_credits: u32,
    /// Credits the silo pays each present player each period, and the period in units.
    pub silo_credits: u32,
    pub silo_period: u32,
    /// Credits a full run pays each present player of the team, at each unload (above 0: a run never pays nothing).
    pub run_credits: u32,
    /// A point's run in percent of a full one, by the runs already paid from it; past the table's end, the floor.
    pub depletion_percent: &'t [u8],
    /// The least a run of a point ever pays, in percent: never zero.
    pub floor_percent: u8,
    /// Every this many units, each point gets one run back (its count of paid runs falls by one); 0: never, a
    /// depleted point stays low (LOOP_V2 §14's open dial: "slowly refill (longer matches) or stay low").
    pub refill_period: u32,
    /// How long the free harvester takes to come back after it is destroyed, in units (it then also waits for its spot
    /// to be free and for room under the map's cap).
    pub free_return: u32,
    /// The price of the team's next bought harvester, by how many bought ones it holds now. Past the table's end each
    /// further one costs the last step more again (`harvester_price`). The map's spots are the cap.
    pub harvester_prices: &'t [u32],
    /// The buyer's extra on each run of his harvester, in percent of the per-player pay.
    pub buyer_share_percent: u8,
    /// Whether a player who left the match still gets the buyer's share and his repair bots' shares (what he paid
    /// for); the silo and the runs pay present players only.
    pub pay_away_investors: bool,
    /// Credits one chip-in moves (the team buy's first put-in is one chip-in).
    pub chip_in_press: u32,
    /// The price of a repair bot.
    pub repair_bot_price: u32,
    /// Repair bots (and placeholders) a building's core holds at most.
    pub bots_per_building: u8,
    /// A bot's pay per repair tick, in percent of what a player repairing would earn.
    pub bot_repair_percent: u8,
    /// How long each hold at a building's core takes, in units: E to build a repair bot alone, T to place a team
    /// hologram, and a chip-in (0 makes it a press).
    pub hold_build_bot: u32,
    pub hold_team_buy: u32,
    pub hold_chip_in: u32,
    /// Whether a completed hold acts again while the key stays down (else the key must be let go first).
    pub hold_repeats: bool,
    /// Whether buying a harvester needs its player at his team's buy terminal. (A hold always needs the building's
    /// core: his [DECIDED] rule of 2026-11-27, "Built only at a dedicated repair station inside the base", whose station
    /// is the core since his answers of 2026-11-30.)
    pub buy_terminal_required: bool,
    /// The team leaderboard's refresh period, in units.
    pub board_period: u32,
    /// How far back the leaderboard's income measure looks, in units: a whole number of `INCOME_BUCKETS` buckets.
    pub income_window: u32,
}

/// Twenty full runs, then the floor: his answers of 2026-11-30, relayed: "a point empties after 20 runs. At 500 a run
/// that's 10,000 per player". That every one of the 20 pays in full is the rules builder's reading of that sum.
const DEPLETION: [u8; 20] = [100; 20];
/// Each bought harvester dearer than the last: not his numbers (his 9b asks for "marked placeholder numbers of your
/// own").
const PRICES: [u32; 3] = [600, 900, 1_300];

impl EconomyTuning<'static> {
    pub const PLACEHOLDER: Self = Self {
        // placeholder, his number (LOOP_V2 §3 [DECIDED], October 2026; "about 300" again on 2026-11-27, §14)
        start_credits: 300,
        // placeholder, not his number: 1.5 a second lies inside his range of 2026-11-27 ("about 1 to 2 credits a
        // second"); paid to each player by his walk of 2026-11-29: "a small passive trickle into every player's own
        // wallet, like Renegade"
        silo_credits: 3,
        silo_period: 2 * UNITS_PER_SECOND,
        // placeholder, his number of 2026-11-29: "every player gets 500 credits (placeholder) per finished run"
        run_credits: 500,
        // placeholder, his number of 2026-11-30, relayed ("a point empties after 20 runs"); the full pay of each run is
        // the rules builder's reading
        depletion_percent: &DEPLETION,
        // placeholder, not his number: 15 lies inside his range of 2026-11-27 ("10 to 20%" of a run); whether an
        // empty point still pays it is asked (EMPTY)
        floor_percent: 15,
        // placeholder, not his choice: a depleted point stays low (§14's dial, open)
        refill_period: 0,
        // placeholder, not his number: 60 s lies inside his "about a minute" of 2026-11-29
        free_return: 60 * UNITS_PER_SECOND,
        // placeholder, not his numbers
        harvester_prices: &PRICES,
        // placeholder, his number of 2026-11-29 ("an extra 25% of each run's value on top")
        buyer_share_percent: 25,
        // placeholder, not his choice
        pay_away_investors: true,
        // placeholder, his number of 2026-11-29 ("Each press of the action key chips in 50")
        chip_in_press: 50,
        // placeholder, his number of 2026-11-27 (§14, "300 credits each"; "(300)" again on 2026-11-30, relayed)
        repair_bot_price: 300,
        // placeholder, his number of 2026-11-27 (§14, "Max 4 per building"), kept on 2026-11-30, relayed ("keep 4 per
        // building")
        bots_per_building: 4,
        // placeholder, his number of 2026-11-29 ("a bot earns half of a player's repair payout per tick")
        bot_repair_percent: 50,
        // placeholder, his number of 2026-11-30, relayed ("Hold E 3 s to buy alone. Hold T 3 s to place the team
        // hologram")
        hold_build_bot: 3 * UNITS_PER_SECOND,
        hold_team_buy: 3 * UNITS_PER_SECOND,
        // placeholder, his number of 2026-11-30, relayed ("he said a 3 s hold too. Keep the hold time a setting")
        hold_chip_in: 3 * UNITS_PER_SECOND,
        // placeholder, not his choice: one action per hold (asked, HOLD-REPEAT)
        hold_repeats: false,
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
    NoPrices,
    PricesDoNotRise,
    BuyerShareAbove100,
    ZeroPress,
    ZeroBotPrice,
    TooManyContributors,
    BotsPerBuildingOutOfRange,
    BotRepairAbove100,
    /// A hold of 0 that repeats would act every tick.
    RepeatingPress,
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
        if self.harvester_prices.is_empty() {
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
        // Every chip-in but a hologram's last moves a whole press, so a pot never has more contributors than presses.
        if u64::from(self.repair_bot_price.div_ceil(self.chip_in_press)) > MAX_CONTRIBUTORS as u64 {
            return Err(TuningError::TooManyContributors);
        }
        if self.bots_per_building == 0
            || usize::from(self.bots_per_building) > MAX_BOTS_PER_BUILDING
        {
            return Err(TuningError::BotsPerBuildingOutOfRange);
        }
        if self.bot_repair_percent > 100 {
            return Err(TuningError::BotRepairAbove100);
        }
        let press = self.hold_build_bot == 0 || self.hold_team_buy == 0 || self.hold_chip_in == 0;
        if self.hold_repeats && press {
            return Err(TuningError::RepeatingPress);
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
