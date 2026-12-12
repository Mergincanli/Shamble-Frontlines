//! Every number of the economy, of the match rules and of respawn, in one table that the rules take as input
//! (Mustafa's item 6c of 2026-11-29; the match's numbers in their own part of it, `MatchTuning`, and respawn's in
//! theirs, `RespawnTuning`, each rule module taking its part). Each
//! is marked "placeholder, his number of `<date>`", or "placeholder, not his number" (a value inside a range of his is
//! marked so too: the value is not his). His answers of 2026-11-30 came relayed in the third person ("Musti's answers
//! ... from his walk on 30 Nov"), and so did those of 2026-12-01 ("Musti's answers to your last two lists, from his
//! walk on 1 Dec"); where a mark quotes them it says so. When the rules are wired, the table moves into a content file;
//! until then each part's `PLACEHOLDER` is the one copy. Durations are whole time units (`crate::time`; ADR 0004
//! part 4).

use crate::time::{UNITS_PER_SECOND, UNITS_PER_TICK};

use super::economy::{MAX_BOTS_PER_BUILDING, MAX_CONTRIBUTORS};
use super::income::INCOME_BUCKETS;

/// The economy's numbers.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct EconomyTuning<'t> {
    /// Credits in a player's wallet at his first join.
    pub start_credits: u32,
    /// Credits a knocked-out team's player restarts with on his new team, in place of his wallet (`PlayerMoved`).
    pub restart_credits: u32,
    /// Credits the silo pays each player each period (one who left too, by `pay_away`), and the period in units.
    pub silo_credits: u32,
    pub silo_period: u32,
    /// Credits a full run pays each player of the team (one who left too, by `pay_away`), at each unload (above 0: a
    /// run never pays nothing).
    pub run_credits: u32,
    /// A point's run in percent of a full one, by the runs already paid from it; past the table's end, the floor.
    pub depletion_percent: &'t [u8],
    /// The least a run of a point ever pays, in percent: never zero.
    pub floor_percent: u8,
    /// Every this many units, each point gets one run back (its count of paid runs falls by one); 0: never, a
    /// depleted point stays low (LOOP_V2 §14's open dial: "slowly refill (longer matches) or stay low").
    pub refill_period: u32,
    /// How long the free harvester takes to come back after it is destroyed, in units (it then also waits for its spot
    /// to be free; never for room under the map's cap: his CAP-PARK of 2026-12-01, relayed, "the free harvester always
    /// comes back when its spot is free").
    pub free_return: u32,
    /// The price of the team's next bought harvester, by how many bought ones it holds now; past the table's end, the
    /// table's last price plus `harvester_price_step` for each further one (`harvester_price`). The map's spots are the
    /// cap for buying.
    pub harvester_prices: &'t [u32],
    /// His "price increase per harvester" (2026-12-01, relayed): what each bought harvester past the table costs more
    /// than the one before. 0 keeps every later one at the table's last price; a longer table sets prices by hand ("he
    /// may go back to fixed prices": the rules builder's default, R3).
    pub harvester_price_step: u32,
    /// The buyer's extra on each run of his harvester, in percent of the per-player pay.
    pub buyer_share_percent: u8,
    /// Whether a player who left the match keeps earning everything a present player of his would: the silo, the
    /// runs, the buyer's share and his repair bots' shares (his AWAY-ALL (a) of 2026-12-01, relayed: "all income keeps
    /// flowing to an away player's slot, behind one switch"). Off, a player who left earns nothing while away, and
    /// nothing is owed him for that time.
    pub pay_away: bool,
    /// Credits one chip-in moves (the team buy's first put-in is one chip-in).
    pub chip_in_press: u32,
    /// The price of a repair bot.
    pub repair_bot_price: u32,
    /// Repair bots (and placeholders) a building's core holds at most.
    pub bots_per_building: u8,
    /// A bot's pay per repair tick, in percent of what a player repairing would earn.
    pub bot_repair_percent: u8,
    /// How long each hold at a building's core takes, in units: E at the core to build a repair bot alone, T at the
    /// core to place a team hologram, and E at a hologram to chip in (his 2026-12-01, relayed: "T only starts a team
    /// buy at the core. At a hologram, chipping in is plain E (the 3 s hold)"); 0 makes it a press. A completed hold
    /// acts once, then waits for the key to be let go (his HOLD-REPEAT (a) of 2026-11-30, relayed: "one action per
    /// hold; let go and hold again").
    pub hold_build_bot: u32,
    pub hold_team_buy: u32,
    pub hold_chip_in: u32,
    /// Whether buying a harvester needs its player at his team's buy terminal. (A hold always needs the building's
    /// core: his \[DECIDED\] rule of 2026-11-27, "Built only at a dedicated repair station inside the base", whose
    /// station is the core since his answers of 2026-11-30.)
    pub buy_terminal_required: bool,
    /// The team leaderboard's refresh period, in units.
    pub board_period: u32,
    /// How far back the leaderboard's income measure looks, in units: a whole number of `INCOME_BUCKETS` buckets.
    pub income_window: u32,
}

/// Twenty full runs, then the floor: his answers of 2026-11-30, relayed: "a point empties after 20 runs. At 500 a run
/// that's 10,000 per player". That every one of the 20 pays in full is the rules builder's reading of that sum.
const DEPLETION: [u8; 20] = [100; 20];
/// The first bought harvester's price; each further one costs `harvester_price_step` more (his 2026-12-01, relayed).
const PRICES: [u32; 1] = [1_000];

impl EconomyTuning<'static> {
    pub const PLACEHOLDER: Self = Self {
        // placeholder, his number (LOOP_V2 §3 [DECIDED], October 2026; "about 300" again on 2026-11-27, §14)
        start_credits: 300,
        // placeholder, his number of 2026-12-01, relayed ("a knocked-out team's players restart with 600 each (double
        // the normal 300)"); that it replaces the wallet is his RESTART-600 of 2026-12-05 (`docs/DECISIONS.md`)
        restart_credits: 600,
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
        // placeholder, his number: 15 % of 500 is the 75 of his EMPTY (a) of 2026-11-30, relayed ("keep the floor of 75
        // a run"), inside his range of 2026-11-27 ("10 to 20%" of a run)
        floor_percent: 15,
        // placeholder, not his choice: a depleted point stays low (§14's dial, open)
        refill_period: 0,
        // placeholder, not his number: 60 s lies inside his "about a minute" of 2026-11-29; it keeps running while the
        // spot is held, his RESPAWN-WAIT (a) of 2026-11-30, relayed ("the 60 s keeps running")
        free_return: 60 * UNITS_PER_SECOND,
        // placeholder, his numbers of 2026-12-01, relayed: "each next harvester costs 500 more. The second costs 1,000,
        // the third 1,500, and so on" ("the second" is the first bought one: "The first harvester is free", 2026-11-29)
        harvester_prices: &PRICES,
        harvester_price_step: 500,
        // placeholder, his number of 2026-11-29 ("an extra 25% of each run's value on top")
        buyer_share_percent: 25,
        // his AWAY-PAY (a) of 2026-11-30 ("the slot keeps earning while its player is away") and AWAY-ALL (a) of
        // 2026-12-01, both relayed
        pay_away: true,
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
        // placeholder, his number of 2026-11-30, relayed ("he said a 3 s hold too. Keep the hold time a setting"; and
        // HOLD-REPEAT (a): "Chip-ins stay a 3 s hold, one 50 per hold")
        hold_chip_in: 3 * UNITS_PER_SECOND,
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
        // The table itself must rise; the step past it may be 0 (every later harvester at the table's last price).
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
    /// end the last price plus `harvester_price_step` once for each further harvester, capped at `u32::MAX`. `None`
    /// for an empty table.
    #[must_use]
    pub fn harvester_price(&self, held: usize) -> Option<u32> {
        let prices = self.harvester_prices;
        if let Some(price) = prices.get(held) {
            return Some(*price);
        }
        let last = *prices.last()?;
        let beyond = u64::try_from(held.saturating_add(1) - prices.len()).unwrap_or(u64::MAX);
        let step = u64::from(self.harvester_price_step);
        let price = u64::from(last).saturating_add(step.saturating_mul(beyond));
        Some(u32::try_from(price).unwrap_or(u32::MAX))
    }
}

/// Players a squad holds at most (his Advisor's default 2b of 2026-11-30: "up to 4 players"); the tuning's squad size
/// may be lower. Squads are 8b-1d's. Kept here, beside the number it bounds, so this file, which the economy uses,
/// never uses the match rules.
pub const MAX_SQUAD: u8 = 4;

/// The match rules' numbers (8b). Each is read by the part of 8b its line names; the table stands whole from the
/// knock-out's change-set on, so no later part rewrites it (the advisor agent's condition 3 of 2026-12-04), save the
/// claims' two numbers, `claim_life` and `reconnect_window`, for which the advisor agent lifted that condition in
/// writing on 2026-12-07 (every table in the tests is built from the placeholder).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MatchTuning {
    /// How long a knocked-out team's squad leaders have to pick a side, in units; then "the game fills the side that
    /// has a free place" (his 1c of 2026-11-30). Read by the split (8b-1e).
    pub pick_window: u32,
    /// How long a squad leader may go "with no movement, aim or key press" before the role goes to the next human, in
    /// units (his AFK-LEADER of 2026-12-01, relayed). Read by the squads (8b-1d).
    pub afk_after: u32,
    /// A match's time limit, in units; None: no limit (his 1f of 2026-11-30: "A time limit is a match option"). Read by
    /// the time-out (8b-1c).
    pub time_limit: Option<u32>,
    /// Players a squad holds at most, from 1 to `MAX_SQUAD`. Read by the squads (8b-1d).
    pub squad_size: u8,
    /// How long a claim to a squad's role stands once its holder is back, in units (his CLAIM-LIFE (b) of 2026-12-07:
    /// "for about 60 seconds after he's back"; for a leader who left and is back inside `reconnect_window` too, by
    /// reading B of LEAVE-CLAIM, a default). Read by the squads' claims (the 7 December step's part 1).
    pub claim_life: u32,
    /// How long a player who left may come back to his slot, in units (his WINDOW of 2026-12-01, relayed: "one 5-minute
    /// window everywhere"); here, how long a claim stands while its holder is away after he left (his LEAVE-CLAIM
    /// (b) of 2026-12-07: "within the 5-minute reconnect window"). Read by the squads' claims (the same part); the
    /// room's slot reads it at the wiring.
    pub reconnect_window: u32,
}

impl MatchTuning {
    pub const PLACEHOLDER: Self = Self {
        // placeholder, not his number: his Advisor's default 2c of 2026-11-30 ("Time to pick: 15 seconds")
        pick_window: 15 * UNITS_PER_SECOND,
        // placeholder, his number of 2026-12-01, relayed (AFK-LEADER: "yes, 60 s with no movement, aim or key press")
        afk_after: 60 * UNITS_PER_SECOND,
        // placeholder, his number of 2026-11-30 (1f: "A time limit is a match option, 35 minutes by default")
        time_limit: Some(35 * 60 * UNITS_PER_SECOND),
        // placeholder, his number (LOOP_V2 §2 [DECIDED]: "in squads of 4"; his Advisor's default 2b of 2026-11-30: "up
        // to 4 players")
        squad_size: 4,
        // placeholder, his number of 2026-12-07 (CLAIM-LIFE (b): "A returning idle leader can ask for the role back
        // for about 60 seconds after he's back.")
        claim_life: 60 * UNITS_PER_SECOND,
        // placeholder, his number of 2026-12-01, relayed (WINDOW: "WINDOW: (a), one 5-minute window everywhere; a bot
        // plays the slot meanwhile.") and of 2026-12-07 (LEAVE-CLAIM (b): "A leader who disconnects can reclaim the role
        // within the 5-minute reconnect window.")
        reconnect_window: 5 * 60 * UNITS_PER_SECOND,
    };
}

/// A match number no rule can use, by name.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum MatchTuningError {
    ZeroPickWindow,
    ZeroAfk,
    /// A limit of no time: a match with no limit is None.
    ZeroTimeLimit,
    SquadSizeOutOfRange,
    /// A claim of one tick or less: it lapses before its holder, back, can ask (a return applies after the asks).
    ZeroClaimLife,
    /// A window of one tick or less: a leader who left would keep no claim to a return in the next step.
    ZeroReconnect,
}

/// A match table that passed `MatchTuning::check`, which alone makes one: the only form the match rules take.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct CheckedMatchTuning(MatchTuning);

impl core::ops::Deref for CheckedMatchTuning {
    type Target = MatchTuning;

    fn deref(&self) -> &Self::Target {
        &self.0
    }
}

impl MatchTuning {
    /// Refuses, by name, a table no rule can use, or gives it back as a `CheckedMatchTuning`.
    pub fn check(&self) -> Result<CheckedMatchTuning, MatchTuningError> {
        if self.pick_window == 0 {
            return Err(MatchTuningError::ZeroPickWindow);
        }
        if self.afk_after == 0 {
            return Err(MatchTuningError::ZeroAfk);
        }
        if self.time_limit == Some(0) {
            return Err(MatchTuningError::ZeroTimeLimit);
        }
        if self.squad_size == 0 || self.squad_size > MAX_SQUAD {
            return Err(MatchTuningError::SquadSizeOutOfRange);
        }
        if self.claim_life <= UNITS_PER_TICK {
            return Err(MatchTuningError::ZeroClaimLife);
        }
        if self.reconnect_window <= UNITS_PER_TICK {
            return Err(MatchTuningError::ZeroReconnect);
        }
        Ok(CheckedMatchTuning(*self))
    }
}

/// Respawn's numbers (8b-2), a part of their own beside the match's, which stands whole.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct RespawnTuning {
    /// How long a dead soldier waits before he comes back, and a moved player after his move, in units.
    pub respawn_wait: u32,
    /// How long a soldier is protected after he comes back, in units, unless his firing or an ability ends it sooner.
    pub spawn_protection: u32,
}

impl RespawnTuning {
    pub const PLACEHOLDER: Self = Self {
        // placeholder, his number of 2026-11-30, evening, relayed (RESPAWN-TIME (a): "a fixed 10 s, tunable")
        respawn_wait: 10 * UNITS_PER_SECOND,
        // placeholder, his number of 2026-11-04 (LOOP_V2 §2 [DECIDED]: "Spawn protection: 3 s; firing ends it early")
        // and of 2026-11-30, evening, relayed (PROTECTION: "3 s, blocks every enemy effect; firing or any ability ends
        // it")
        spawn_protection: 3 * UNITS_PER_SECOND,
    };
}

/// A respawn number the rules refuse, by name: a zero (the rules builder's default, a choice: a zero wait would bring a
/// soldier back in his death's step and a zero protection protect no one; either is likelier a mistake than a wish).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RespawnTuningError {
    ZeroWait,
    ZeroProtection,
}

/// A respawn table that passed `RespawnTuning::check`, which alone makes one: the only form respawn takes.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct CheckedRespawnTuning(RespawnTuning);

impl core::ops::Deref for CheckedRespawnTuning {
    type Target = RespawnTuning;

    fn deref(&self) -> &Self::Target {
        &self.0
    }
}

impl RespawnTuning {
    /// Refuses, by name, a table with a zero, or gives it back as a `CheckedRespawnTuning`.
    pub fn check(&self) -> Result<CheckedRespawnTuning, RespawnTuningError> {
        if self.respawn_wait == 0 {
            return Err(RespawnTuningError::ZeroWait);
        }
        if self.spawn_protection == 0 {
            return Err(RespawnTuningError::ZeroProtection);
        }
        Ok(CheckedRespawnTuning(*self))
    }
}
