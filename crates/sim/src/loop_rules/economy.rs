//! The economy (LOOP_V2 §3 and §14; Mustafa's block of 2026-11-29, items 4 and 6 to 9, and his answers of that day):
//! wallets, the silo's trickle, harvester runs paid on deposit, the free first harvester and its free return, bought
//! harvesters and the buyer's share, resource points that run low and never reach zero, the chip-in for repair bots
//! and the split of a repair bot's pay. Plain data in fixed tables, so the design allocates nothing in a step; nothing
//! reads a clock, a hashed map or a random source; money is whole credits, time whole ticks. It runs on the authority
//! only (his 6g).
//!
//! Things come in as `Input`s (players' commands and the main line's events) and results go out as `Stamped` events
//! through an `EventSink` (his 6a). A step is one tick passed. The step sorts its inputs into one total order first
//! (the order of `Input`'s kinds, `loop_rules`' header), so the order they arrive in never changes a result (his 6b);
//! the players' records stand in the order of their ids, so the order they joined in changes nothing either.

use super::ids::{
    BuildingId, ChipInTarget, HarvesterId, PlayerId, PointId, RepairBotId, TeamId, ZoneId,
};
use super::split::{Weighted, split_by_weight};
use super::tuning::{CheckedTuning, SiloPay};
use super::view::Visibility;
use crate::time::UNITS_PER_TICK;

/// Player records a match keeps: 48 present at once and room for those who left, who keep their record (his 6f).
pub const MAX_PLAYER_RECORDS: usize = 96;
/// Teams in a match: three factions.
pub const MAX_TEAMS: usize = 3;
/// Resource points on a map.
pub const MAX_POINTS: usize = 16;
/// Buildings with a repair station on a map, every team's together.
pub const MAX_BUILDINGS: usize = 16;
/// Harvesters a team holds at once: the free one and up to seven bought.
pub const MAX_HARVESTERS_PER_TEAM: usize = 8;
/// Repair bots in one building at most (the table's own number may be lower).
pub const MAX_BOTS_PER_BUILDING: usize = 4;
/// Players who chip in for one repair bot at most.
pub const MAX_CONTRIBUTORS: usize = 12;

/// A resource point as the map gives it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PointSetup {
    /// Its run in percent of a normal point's: 100 for most, more for a richer point (map data, his item 8a).
    pub richness_percent: u16,
}

/// A building with a repair station, as the map gives it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct BuildingSetup {
    pub team: TeamId,
}

/// What a match's economy starts from.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct EconomySetup<'s> {
    pub teams: u8,
    pub points: &'s [PointSetup],
    pub buildings: &'s [BuildingSetup],
}

/// A setup the economy cannot start from, by name.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SetupError {
    Teams,
    Points,
    Buildings,
    BuildingTeam,
    ZeroRichness,
}

/// Something that happens to the economy in a tick: a player's command (bots send the same), or an event of the main
/// line, which owns driving, damage and repairing (his item 7). The order of the kinds below is the order a tick applies
/// them in (the derived `Ord`); within a kind, the order of their fields (a lower player id first).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum Input {
    /// A player leaves; his record stays. Before `Joined`, so a player who drops and comes back within one tick is
    /// present after it.
    Left { player: PlayerId },
    /// A player joins his team (at the match's start, or again after leaving).
    Joined { player: PlayerId, team: TeamId },
    /// Where a player stands this tick (his item 6a).
    Presence { player: PlayerId, zone: ZoneId },
    /// The main line: a harvester was destroyed.
    HarvesterDestroyed { harvester: HarvesterId },
    /// The main line: a repair bot was destroyed.
    RepairBotDestroyed { bot: RepairBotId },
    /// A player placed a harvester on a point (he drives it there: the main line).
    HarvesterPlaced {
        harvester: HarvesterId,
        point: PointId,
        driver: PlayerId,
    },
    /// The main line: a harvester finished gathering a run at its point.
    HarvesterLoaded { harvester: HarvesterId },
    /// The main line: a harvester brought its run home.
    HarvesterDeposited { harvester: HarvesterId },
    /// The main line: a repair bot's repairing paid this many credits (his item 7's "a repair tick paid P credits").
    RepairTickPaid { bot: RepairBotId, credits: u32 },
    /// A player buys a harvester.
    BuyHarvester { player: PlayerId },
    /// A player pressed chip in (his item 6a).
    ChipIn {
        player: PlayerId,
        target: ChipInTarget,
    },
}

/// Which way money moved.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Way {
    In,
    Out,
}

/// Why money moved.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Reason {
    Start,
    Silo,
    Run,
    BuyerShare,
    RepairShare,
    HarvesterBought,
    ChipIn,
}

/// Why an input changed nothing.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Refusal {
    NotInMatch,
    UnknownTeam,
    OtherTeam,
    TableFull,
    NoMoney,
    WrongZone,
    CapReached,
    BuildingFull,
    PointHeld,
    UnknownId,
    NotPlaced,
    NotLoaded,
    AlreadyLoaded,
    NobodyToPay,
}

/// What the economy tells the rest of the game.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Event {
    MoneyMoved {
        player: PlayerId,
        team: TeamId,
        credits: u32,
        way: Way,
        reason: Reason,
    },
    HarvesterBought {
        team: TeamId,
        harvester: HarvesterId,
        buyer: PlayerId,
        price: u32,
    },
    /// A harvester was destroyed; the free one comes back after `returns_in` units, a bought one never.
    HarvesterLost {
        team: TeamId,
        harvester: HarvesterId,
        returns_in: Option<u32>,
    },
    HarvesterReturned {
        team: TeamId,
        harvester: HarvesterId,
    },
    PointHeld {
        point: PointId,
        team: TeamId,
        harvester: HarvesterId,
    },
    PointFreed {
        point: PointId,
        team: TeamId,
    },
    RunPaid {
        team: TeamId,
        harvester: HarvesterId,
        per_player: u32,
    },
    ChipInProgress {
        team: TeamId,
        target: ChipInTarget,
        pot: u32,
        price: u32,
    },
    RepairBotBuilt {
        team: TeamId,
        building: BuildingId,
        bot: RepairBotId,
        price: u32,
    },
    RepairBotGone {
        team: TeamId,
        building: BuildingId,
        bot: RepairBotId,
    },
    /// A player's command refused.
    Refused {
        player: PlayerId,
        team: TeamId,
        input: Input,
        why: Refusal,
    },
    /// An input naming nobody in the match or a thing that is gone, or a payment with nobody to take it: it changed
    /// nothing.
    Ignored {
        input: Input,
        why: Refusal,
    },
}

/// An event with the tick it happened in (ADR 0004 part 19) and who may see it (ADR 0001 part 9 (e); `view.rs`).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Stamped {
    /// The economy's tick: the steps taken before the one that made the event.
    pub tick: u32,
    pub visibility: Visibility,
    pub event: Event,
}

/// Where the economy's events go: the wiring's own list, a test's `Vec`.
pub trait EventSink {
    fn push(&mut self, stamped: Stamped);
}

impl EventSink for Vec<Stamped> {
    fn push(&mut self, stamped: Stamped) {
        Vec::push(self, stamped);
    }
}

/// A player's money: a record that outlives a leave (his 6f).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct PlayerMoney {
    pub(super) player: PlayerId,
    pub(super) team: TeamId,
    pub(super) present: bool,
    pub(super) wallet: u32,
    /// Where he stands this tick; read by the tick's purchases and empty again between ticks.
    pub(super) zone: Option<ZoneId>,
}

const NO_PLAYER: PlayerMoney = PlayerMoney {
    player: PlayerId(0),
    team: TeamId(0),
    present: false,
    wallet: 0,
    zone: None,
};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum HarvesterState {
    Unused,
    /// Alive, on no point.
    Waiting,
    /// Placed on a point, which it holds; `load` is a gathered run's per-player pay, until it is deposited.
    Working {
        point: PointId,
        load: Option<u32>,
    },
    /// The free harvester, destroyed: back after `left` units.
    Returning {
        left: u32,
    },
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct Harvester {
    pub(super) generation: u16,
    pub(super) state: HarvesterState,
    pub(super) buyer: Option<PlayerId>,
}

const NO_HARVESTER: Harvester = Harvester {
    generation: 0,
    state: HarvesterState::Unused,
    buyer: None,
};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct TeamState {
    /// Where the next equal split of the silo starts (`SiloPay::SplitTeam`).
    pub(super) silo_next: PlayerId,
    /// Slot 0 is the free harvester; slots 1 and up are bought ones.
    pub(super) harvesters: [Harvester; MAX_HARVESTERS_PER_TEAM],
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct PointState {
    pub(super) richness_percent: u16,
    pub(super) runs_taken: u16,
    pub(super) holder: Option<HarvesterId>,
}

/// Who chipped in, in the order of their ids, with what each put in.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct Contributors {
    pub(super) count: u8,
    pub(super) list: [Weighted; MAX_CONTRIBUTORS],
}

impl Contributors {
    const NONE: Self = Self {
        count: 0,
        list: [Weighted {
            player: PlayerId(0),
            weight: 0,
        }; MAX_CONTRIBUTORS],
    };

    pub(super) fn as_slice(&self) -> &[Weighted] {
        &self.list[..usize::from(self.count)]
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct Bot {
    pub(super) generation: u16,
    pub(super) alive: bool,
    /// Where the next split of its pay starts (his SPLIT (a)).
    pub(super) next: PlayerId,
    /// Who chipped in for it, each weighted by what he put in: the rules builder's reading of "the repair bot's share
    /// split" (his item 8a), not his words.
    pub(super) contributors: Contributors,
}

const NO_BOT: Bot = Bot {
    generation: 0,
    alive: false,
    next: PlayerId(0),
    contributors: Contributors::NONE,
};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct BuildingState {
    pub(super) team: TeamId,
    /// The pot towards the building's next repair bot, and who filled it.
    pub(super) pot: u32,
    pub(super) contributors: Contributors,
    pub(super) bots: [Bot; MAX_BOTS_PER_BUILDING],
}

/// A match's economy.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Economy {
    /// The records in use are the first `player_count`, in the order of their ids; a player's is found by a binary
    /// search on his id.
    pub(super) players: [PlayerMoney; MAX_PLAYER_RECORDS],
    pub(super) player_count: usize,
    pub(super) teams: [TeamState; MAX_TEAMS],
    pub(super) team_count: usize,
    pub(super) points: [PointState; MAX_POINTS],
    pub(super) point_count: usize,
    pub(super) buildings: [BuildingState; MAX_BUILDINGS],
    pub(super) building_count: usize,
    /// Steps taken since the match started: the economy's only clock.
    pub(super) tick: u32,
}

impl Economy {
    /// The economy at a match's start: every team with its free harvester waiting to be placed, no player yet.
    pub fn new(setup: &EconomySetup<'_>) -> Result<Self, SetupError> {
        let team_count = usize::from(setup.teams);
        if team_count == 0 || team_count > MAX_TEAMS {
            return Err(SetupError::Teams);
        }
        if setup.points.len() > MAX_POINTS {
            return Err(SetupError::Points);
        }
        if setup.buildings.len() > MAX_BUILDINGS {
            return Err(SetupError::Buildings);
        }
        let mut team = TeamState {
            silo_next: PlayerId(0),
            harvesters: [NO_HARVESTER; MAX_HARVESTERS_PER_TEAM],
        };
        team.harvesters[0] = Harvester {
            generation: 1,
            state: HarvesterState::Waiting,
            buyer: None,
        };
        let mut economy = Self {
            players: [NO_PLAYER; MAX_PLAYER_RECORDS],
            player_count: 0,
            teams: [team; MAX_TEAMS],
            team_count,
            points: [PointState {
                richness_percent: 0,
                runs_taken: 0,
                holder: None,
            }; MAX_POINTS],
            point_count: setup.points.len(),
            buildings: [BuildingState {
                team: TeamId(0),
                pot: 0,
                contributors: Contributors::NONE,
                bots: [NO_BOT; MAX_BOTS_PER_BUILDING],
            }; MAX_BUILDINGS],
            building_count: setup.buildings.len(),
            tick: 0,
        };
        for (state, point) in economy.points.iter_mut().zip(setup.points) {
            if point.richness_percent == 0 {
                return Err(SetupError::ZeroRichness);
            }
            state.richness_percent = point.richness_percent;
        }
        for (state, building) in economy.buildings.iter_mut().zip(setup.buildings) {
            if usize::from(building.team.0) >= team_count {
                return Err(SetupError::BuildingTeam);
            }
            state.team = building.team;
        }
        Ok(economy)
    }

    /// One tick passed: the inputs are sorted into one order and applied, then the timers run (the silo, the points'
    /// refill, the free harvesters' return).
    pub fn step(
        &mut self,
        tuning: &CheckedTuning<'_>,
        inputs: &mut [Input],
        sink: &mut impl EventSink,
    ) {
        inputs.sort_unstable();
        for input in inputs.iter() {
            self.apply(tuning, *input, sink);
        }
        self.run_timers(tuning, sink);
        for record in &mut self.players[..self.player_count] {
            record.zone = None;
        }
        self.tick = self.tick.saturating_add(1);
    }

    /// The steps taken since the match started.
    #[must_use]
    pub fn tick(&self) -> u32 {
        self.tick
    }

    /// The id of a team's free harvester in its current life (on its way back, the life that ended): the main line
    /// spawns its vehicle from it at the match's start; later ids arrive in `HarvesterBought` and `HarvesterReturned`.
    #[must_use]
    pub fn free_harvester(&self, team: TeamId) -> Option<HarvesterId> {
        let state = self.teams[..self.team_count].get(usize::from(team.0))?;
        Some(harvester_id(
            usize::from(team.0),
            0,
            state.harvesters[0].generation,
        ))
    }

    /// Whether the team leaderboard is due before this tick's step: once in each `board_period` (his refresh
    /// cooldown), a function of the tick alone.
    #[must_use]
    pub fn board_due(&self, tuning: &CheckedTuning<'_>) -> bool {
        let now = units_at(self.tick);
        now % u64::from(tuning.board_period) < u64::from(UNITS_PER_TICK)
    }

    // ---- inputs ------------------------------------------------------------------------------------------------

    fn apply(&mut self, tuning: &CheckedTuning<'_>, input: Input, sink: &mut impl EventSink) {
        match input {
            Input::Joined { player, team } => self.join(tuning, player, team, input, sink),
            Input::Left { player } => match self.record_index(player) {
                Some(at) => self.players[at].present = false,
                None => self.emit(sink, ignored(input, Refusal::NotInMatch)),
            },
            Input::Presence { player, zone } => match self.present_index(player) {
                Some(at) => self.players[at].zone = Some(zone),
                None => self.emit(sink, ignored(input, Refusal::NotInMatch)),
            },
            Input::HarvesterDestroyed { harvester } => {
                self.destroy_harvester(tuning, harvester, input, sink)
            }
            Input::RepairBotDestroyed { bot } => self.destroy_bot(bot, input, sink),
            Input::HarvesterPlaced {
                harvester,
                point,
                driver,
            } => self.place(harvester, point, driver, input, sink),
            Input::HarvesterLoaded { harvester } => self.load(tuning, harvester, input, sink),
            Input::HarvesterDeposited { harvester } => self.deposit(tuning, harvester, input, sink),
            Input::RepairTickPaid { bot, credits } => {
                self.pay_repair(tuning, bot, credits, input, sink)
            }
            Input::BuyHarvester { player } => self.buy_harvester(tuning, player, input, sink),
            Input::ChipIn { player, target } => {
                self.press_chip_in(tuning, player, target, input, sink)
            }
        }
    }

    fn join(
        &mut self,
        tuning: &CheckedTuning<'_>,
        player: PlayerId,
        team: TeamId,
        input: Input,
        sink: &mut impl EventSink,
    ) {
        if usize::from(team.0) >= self.team_count {
            self.emit(sink, ignored(input, Refusal::UnknownTeam));
            return;
        }
        match self.players[..self.player_count]
            .binary_search_by_key(&player, |record| record.player)
        {
            Ok(at) => {
                if self.players[at].team == team {
                    self.players[at].present = true;
                } else {
                    self.emit(sink, refused(player, team, input, Refusal::OtherTeam));
                }
            }
            Err(at) => {
                if self.player_count == MAX_PLAYER_RECORDS {
                    self.emit(sink, refused(player, team, input, Refusal::TableFull));
                    return;
                }
                self.players.copy_within(at..self.player_count, at + 1);
                self.players[at] = PlayerMoney {
                    player,
                    team,
                    present: true,
                    ..NO_PLAYER
                };
                self.player_count += 1;
                self.credit(at, tuning.start_credits, Reason::Start, sink);
            }
        }
    }

    fn destroy_harvester(
        &mut self,
        tuning: &CheckedTuning<'_>,
        id: HarvesterId,
        input: Input,
        sink: &mut impl EventSink,
    ) {
        let Some((team, index)) = self.live_harvester(id) else {
            self.emit(sink, ignored(input, Refusal::UnknownId));
            return;
        };
        self.free_point_of(team, index, sink);
        let harvester = &mut self.teams[team].harvesters[index];
        let returns_in = if index == 0 {
            harvester.state = HarvesterState::Returning {
                left: tuning.free_return,
            };
            Some(tuning.free_return)
        } else {
            harvester.state = HarvesterState::Unused;
            harvester.buyer = None;
            None
        };
        let event = Event::HarvesterLost {
            team: team_id(team),
            harvester: id,
            returns_in,
        };
        self.emit(sink, event);
    }

    fn destroy_bot(&mut self, id: RepairBotId, input: Input, sink: &mut impl EventSink) {
        let Some((building, index)) = self.live_bot(id) else {
            self.emit(sink, ignored(input, Refusal::UnknownId));
            return;
        };
        self.buildings[building].bots[index].alive = false;
        let event = Event::RepairBotGone {
            team: self.buildings[building].team,
            building: building_id(building),
            bot: id,
        };
        self.emit(sink, event);
    }

    fn place(
        &mut self,
        id: HarvesterId,
        point: PointId,
        driver: PlayerId,
        input: Input,
        sink: &mut impl EventSink,
    ) {
        let Some((team, index)) = self.live_harvester(id) else {
            self.emit(sink, ignored(input, Refusal::UnknownId));
            return;
        };
        let at = usize::from(point.0);
        if at >= self.point_count {
            self.emit(sink, ignored(input, Refusal::UnknownId));
            return;
        }
        if self.points[at].holder.is_some_and(|holder| holder != id) {
            self.emit(
                sink,
                refused(driver, team_id(team), input, Refusal::PointHeld),
            );
            return;
        }
        // Placed again where it stands, it changes nothing; moved to another point, it keeps its load.
        let load = match self.teams[team].harvesters[index].state {
            HarvesterState::Working { point: old, .. } if old == point => return,
            HarvesterState::Working { load, .. } => load,
            _ => None,
        };
        self.free_point_of(team, index, sink);
        self.teams[team].harvesters[index].state = HarvesterState::Working { point, load };
        self.points[at].holder = Some(id);
        let event = Event::PointHeld {
            point,
            team: team_id(team),
            harvester: id,
        };
        self.emit(sink, event);
    }

    fn load(
        &mut self,
        tuning: &CheckedTuning<'_>,
        id: HarvesterId,
        input: Input,
        sink: &mut impl EventSink,
    ) {
        let Some((team, index)) = self.live_harvester(id) else {
            self.emit(sink, ignored(input, Refusal::UnknownId));
            return;
        };
        let HarvesterState::Working { point, load } = self.teams[team].harvesters[index].state
        else {
            self.emit(sink, ignored(input, Refusal::NotPlaced));
            return;
        };
        if load.is_some() {
            self.emit(sink, ignored(input, Refusal::AlreadyLoaded));
            return;
        }
        let state = &mut self.points[usize::from(point.0)];
        let pay = run_pay(tuning, state.runs_taken, state.richness_percent);
        state.runs_taken = state.runs_taken.saturating_add(1);
        self.teams[team].harvesters[index].state = HarvesterState::Working {
            point,
            load: Some(pay),
        };
    }

    fn deposit(
        &mut self,
        tuning: &CheckedTuning<'_>,
        id: HarvesterId,
        input: Input,
        sink: &mut impl EventSink,
    ) {
        let Some((team, index)) = self.live_harvester(id) else {
            self.emit(sink, ignored(input, Refusal::UnknownId));
            return;
        };
        let harvester = self.teams[team].harvesters[index];
        let HarvesterState::Working {
            point,
            load: Some(pay),
        } = harvester.state
        else {
            self.emit(sink, ignored(input, Refusal::NotLoaded));
            return;
        };
        self.teams[team].harvesters[index].state = HarvesterState::Working { point, load: None };
        for at in 0..self.player_count {
            let record = self.players[at];
            if record.present && usize::from(record.team.0) == team {
                self.credit(at, pay, Reason::Run, sink);
            }
        }
        if let Some(buyer) = harvester.buyer
            && let Some(at) = self.record_index(buyer)
            && (self.players[at].present || tuning.pay_away_investors)
        {
            let share = u64::from(pay) * u64::from(tuning.buyer_share_percent) / 100;
            self.credit(
                at,
                u32::try_from(share).unwrap_or(u32::MAX),
                Reason::BuyerShare,
                sink,
            );
        }
        let event = Event::RunPaid {
            team: team_id(team),
            harvester: id,
            per_player: pay,
        };
        self.emit(sink, event);
    }

    /// A repair bot's pay, split between those who chipped in for it by what each put in (the rules builder's
    /// reading) with his SPLIT (a)'s rule for the odd credits.
    fn pay_repair(
        &mut self,
        tuning: &CheckedTuning<'_>,
        id: RepairBotId,
        credits: u32,
        input: Input,
        sink: &mut impl EventSink,
    ) {
        let Some((building, index)) = self.live_bot(id) else {
            self.emit(sink, ignored(input, Refusal::UnknownId));
            return;
        };
        let bot = self.buildings[building].bots[index];
        let contributors = bot.contributors.as_slice();
        let count = contributors.len();
        // A contributor who left gets his share only if the table says so; then his weight is 0 in this split.
        let mut weights = bot.contributors.list;
        for entry in &mut weights[..count] {
            let present = self.present_index(entry.player).is_some();
            if !present && !tuning.pay_away_investors {
                entry.weight = 0;
            }
        }
        let mut shares = [0_u32; MAX_CONTRIBUTORS];
        let Ok(next) = split_by_weight(credits, &weights[..count], bot.next, &mut shares[..count])
        else {
            self.emit(sink, ignored(input, Refusal::NobodyToPay));
            return;
        };
        self.buildings[building].bots[index].next = next;
        for (entry, share) in contributors.iter().zip(&shares[..count]) {
            if let Some(at) = self.record_index(entry.player) {
                self.credit(at, *share, Reason::RepairShare, sink);
            }
        }
    }

    fn buy_harvester(
        &mut self,
        tuning: &CheckedTuning<'_>,
        player: PlayerId,
        input: Input,
        sink: &mut impl EventSink,
    ) {
        let Some(at) = self.present_index(player) else {
            self.emit(sink, ignored(input, Refusal::NotInMatch));
            return;
        };
        let record = self.players[at];
        if tuning.buy_terminal_required && record.zone != Some(ZoneId::BuyTerminal(record.team)) {
            self.emit(
                sink,
                refused(player, record.team, input, Refusal::WrongZone),
            );
            return;
        }
        let team = usize::from(record.team.0);
        let held = self.teams[team].harvesters[1..]
            .iter()
            .filter(|harvester| harvester.state != HarvesterState::Unused)
            .count();
        let price = if held < usize::from(tuning.max_bought_harvesters) {
            tuning.harvester_price(held)
        } else {
            None
        };
        // A free slot exists below the cap: `EconomyTuning::check` keeps the cap below the bought slots.
        let slot = (1..MAX_HARVESTERS_PER_TEAM)
            .find(|index| self.teams[team].harvesters[*index].state == HarvesterState::Unused);
        let (Some(price), Some(index)) = (price, slot) else {
            self.emit(
                sink,
                refused(player, record.team, input, Refusal::CapReached),
            );
            return;
        };
        if record.wallet < price {
            self.emit(sink, refused(player, record.team, input, Refusal::NoMoney));
            return;
        }
        let harvester = &mut self.teams[team].harvesters[index];
        harvester.generation = harvester.generation.wrapping_add(1);
        harvester.state = HarvesterState::Waiting;
        harvester.buyer = Some(player);
        let id = harvester_id(team, index, harvester.generation);
        self.debit(at, price, Reason::HarvesterBought, sink);
        let event = Event::HarvesterBought {
            team: record.team,
            harvester: id,
            buyer: player,
            price,
        };
        self.emit(sink, event);
    }

    fn press_chip_in(
        &mut self,
        tuning: &CheckedTuning<'_>,
        player: PlayerId,
        target: ChipInTarget,
        input: Input,
        sink: &mut impl EventSink,
    ) {
        let Some(at) = self.present_index(player) else {
            self.emit(sink, ignored(input, Refusal::NotInMatch));
            return;
        };
        let record = self.players[at];
        let ChipInTarget::RepairBot(building) = target;
        let place = usize::from(building.0);
        if place >= self.building_count {
            self.emit(
                sink,
                refused(player, record.team, input, Refusal::UnknownId),
            );
            return;
        }
        if self.buildings[place].team != record.team {
            self.emit(
                sink,
                refused(player, record.team, input, Refusal::OtherTeam),
            );
            return;
        }
        if record.zone != Some(ZoneId::RepairStation(building)) {
            self.emit(
                sink,
                refused(player, record.team, input, Refusal::WrongZone),
            );
            return;
        }
        let alive = self.buildings[place]
            .bots
            .iter()
            .filter(|bot| bot.alive)
            .count();
        if alive >= usize::from(tuning.bots_per_building) {
            self.emit(
                sink,
                refused(player, record.team, input, Refusal::BuildingFull),
            );
            return;
        }
        let state = &mut self.buildings[place];
        let amount = u32::min(
            tuning.chip_in_press,
            tuning.repair_bot_price.saturating_sub(state.pot),
        );
        if record.wallet < amount {
            self.emit(sink, refused(player, record.team, input, Refusal::NoMoney));
            return;
        }
        let count = usize::from(state.contributors.count);
        match state.contributors.list[..count].binary_search_by_key(&player, |entry| entry.player) {
            Ok(index) => {
                let entry = &mut state.contributors.list[index];
                entry.weight = entry.weight.saturating_add(amount);
            }
            Err(index) => {
                if count == MAX_CONTRIBUTORS {
                    self.emit(
                        sink,
                        refused(player, record.team, input, Refusal::CapReached),
                    );
                    return;
                }
                state.contributors.list.copy_within(index..count, index + 1);
                state.contributors.list[index] = Weighted {
                    player,
                    weight: amount,
                };
                state.contributors.count += 1;
            }
        }
        state.pot += amount;
        let pot = state.pot;
        self.debit(at, amount, Reason::ChipIn, sink);
        let event = Event::ChipInProgress {
            team: record.team,
            target,
            pot,
            price: tuning.repair_bot_price,
        };
        self.emit(sink, event);
        if pot >= tuning.repair_bot_price {
            self.build_bot(tuning, place, sink);
        }
    }

    fn build_bot(&mut self, tuning: &CheckedTuning<'_>, place: usize, sink: &mut impl EventSink) {
        let state = &mut self.buildings[place];
        // A dead slot exists: fewer than `bots_per_building` were alive before the press.
        let Some(index) = state.bots.iter().position(|bot| !bot.alive) else {
            return;
        };
        let bot = &mut state.bots[index];
        bot.generation = bot.generation.wrapping_add(1);
        bot.alive = true;
        bot.next = PlayerId(0);
        bot.contributors = state.contributors;
        let id = bot_id(place, index, bot.generation);
        state.pot = 0;
        state.contributors = Contributors::NONE;
        let event = Event::RepairBotBuilt {
            team: state.team,
            building: building_id(place),
            bot: id,
            price: tuning.repair_bot_price,
        };
        self.emit(sink, event);
    }

    // ---- timers ------------------------------------------------------------------------------------------------

    fn run_timers(&mut self, tuning: &CheckedTuning<'_>, sink: &mut impl EventSink) {
        let before = units_at(self.tick);
        let after = before + u64::from(UNITS_PER_TICK);
        let crossings = |period: u32| after / u64::from(period) - before / u64::from(period);
        if tuning.refill_period > 0 {
            let refills = u16::try_from(crossings(tuning.refill_period)).unwrap_or(u16::MAX);
            for point in &mut self.points[..self.point_count] {
                point.runs_taken = point.runs_taken.saturating_sub(refills);
            }
        }
        let payments = crossings(tuning.silo_period);
        for team in 0..self.team_count {
            for _ in 0..payments {
                self.pay_silo(tuning, team, sink);
            }
            let harvester = &mut self.teams[team].harvesters[0];
            if let HarvesterState::Returning { left } = harvester.state {
                let left = left.saturating_sub(UNITS_PER_TICK);
                if left == 0 {
                    harvester.generation = harvester.generation.wrapping_add(1);
                    harvester.state = HarvesterState::Waiting;
                    let event = Event::HarvesterReturned {
                        team: team_id(team),
                        harvester: harvester_id(team, 0, harvester.generation),
                    };
                    self.emit(sink, event);
                } else {
                    harvester.state = HarvesterState::Returning { left };
                }
            }
        }
    }

    fn pay_silo(&mut self, tuning: &CheckedTuning<'_>, team: usize, sink: &mut impl EventSink) {
        let mut members = [0_usize; MAX_PLAYER_RECORDS];
        let mut weights = [Weighted {
            player: PlayerId(0),
            weight: 1,
        }; MAX_PLAYER_RECORDS];
        let mut count = 0;
        for at in 0..self.player_count {
            let record = self.players[at];
            if record.present && usize::from(record.team.0) == team {
                members[count] = at;
                weights[count].player = record.player;
                count += 1;
            }
        }
        if count == 0 {
            return;
        }
        match tuning.silo_pay {
            SiloPay::EachPlayer => {
                for at in &members[..count] {
                    self.credit(*at, tuning.silo_credits, Reason::Silo, sink);
                }
            }
            SiloPay::SplitTeam => {
                let mut shares = [0_u32; MAX_PLAYER_RECORDS];
                let next = self.teams[team].silo_next;
                if let Ok(next) = split_by_weight(
                    tuning.silo_credits,
                    &weights[..count],
                    next,
                    &mut shares[..count],
                ) {
                    self.teams[team].silo_next = next;
                    for (at, share) in members[..count].iter().zip(&shares[..count]) {
                        self.credit(*at, *share, Reason::Silo, sink);
                    }
                }
            }
        }
    }

    // ---- money -------------------------------------------------------------------------------------------------

    fn credit(&mut self, at: usize, credits: u32, reason: Reason, sink: &mut impl EventSink) {
        if credits == 0 {
            return;
        }
        let record = &mut self.players[at];
        let before = record.wallet;
        record.wallet = before.saturating_add(credits);
        // The event says what reached the wallet, so the events and the wallets always agree (a full wallet stops at
        // u32::MAX).
        let event = Event::MoneyMoved {
            player: record.player,
            team: record.team,
            credits: record.wallet - before,
            way: Way::In,
            reason,
        };
        self.emit(sink, event);
    }

    fn debit(&mut self, at: usize, credits: u32, reason: Reason, sink: &mut impl EventSink) {
        let record = &mut self.players[at];
        // Every caller checked the wallet first; a wallet never goes below 0.
        record.wallet = record.wallet.saturating_sub(credits);
        let event = Event::MoneyMoved {
            player: record.player,
            team: record.team,
            credits,
            way: Way::Out,
            reason,
        };
        self.emit(sink, event);
    }

    fn emit(&self, sink: &mut impl EventSink, event: Event) {
        sink.push(Stamped {
            tick: self.tick,
            visibility: event.visibility(),
            event,
        });
    }

    // ---- lookups -----------------------------------------------------------------------------------------------

    pub(super) fn record_index(&self, player: PlayerId) -> Option<usize> {
        self.players[..self.player_count]
            .binary_search_by_key(&player, |record| record.player)
            .ok()
    }

    pub(super) fn present_index(&self, player: PlayerId) -> Option<usize> {
        self.record_index(player)
            .filter(|at| self.players[*at].present)
    }

    /// The team and slot of the harvester an id names, if it is alive (waiting or working).
    fn live_harvester(&self, id: HarvesterId) -> Option<(usize, usize)> {
        let (team, index) = harvester_place(id);
        let harvester = self.teams[..self.team_count].get(team)?.harvesters[index];
        let alive = matches!(
            harvester.state,
            HarvesterState::Waiting | HarvesterState::Working { .. }
        );
        (alive && harvester.generation == id.generation).then_some((team, index))
    }

    fn live_bot(&self, id: RepairBotId) -> Option<(usize, usize)> {
        let slot = usize::from(id.slot);
        let (building, index) = (slot / MAX_BOTS_PER_BUILDING, slot % MAX_BOTS_PER_BUILDING);
        let bot = self.buildings[..self.building_count].get(building)?.bots[index];
        (bot.alive && bot.generation == id.generation).then_some((building, index))
    }

    /// Frees the point a harvester works, if any (its load stays with the harvester).
    fn free_point_of(&mut self, team: usize, index: usize, sink: &mut impl EventSink) {
        if let HarvesterState::Working { point, .. } = self.teams[team].harvesters[index].state {
            self.points[usize::from(point.0)].holder = None;
            let event = Event::PointFreed {
                point,
                team: team_id(team),
            };
            self.emit(sink, event);
        }
    }
}

/// A run's pay per player from a point that gave `runs_taken` runs before: the full run, by the depletion table (never
/// below the floor), by the point's richness, rounded down, and at least 1.
pub(super) fn run_pay(tuning: &CheckedTuning<'_>, runs_taken: u16, richness_percent: u16) -> u32 {
    let percent = tuning
        .depletion_percent
        .get(usize::from(runs_taken))
        .copied()
        .unwrap_or(tuning.floor_percent);
    let percent = u8::max(percent, tuning.floor_percent);
    let pay =
        u64::from(tuning.run_credits) * u64::from(percent) * u64::from(richness_percent) / 10_000;
    // At least 1 credit: a point never pays nothing (his 9f), however poor it is.
    u32::try_from(u64::max(pay, 1)).unwrap_or(u32::MAX)
}

/// The team and the slot within it of a harvester's id: the one place that reads the id's slot.
pub(super) fn harvester_place(id: HarvesterId) -> (usize, usize) {
    let slot = usize::from(id.slot);
    (
        slot / MAX_HARVESTERS_PER_TEAM,
        slot % MAX_HARVESTERS_PER_TEAM,
    )
}

/// The units passed before tick `tick`'s step.
pub(super) fn units_at(tick: u32) -> u64 {
    u64::from(tick) * u64::from(UNITS_PER_TICK)
}

const fn ignored(input: Input, why: Refusal) -> Event {
    Event::Ignored { input, why }
}

const fn refused(player: PlayerId, team: TeamId, input: Input, why: Refusal) -> Event {
    Event::Refused {
        player,
        team,
        input,
        why,
    }
}

fn team_id(team: usize) -> TeamId {
    TeamId(u8::try_from(team).unwrap_or(u8::MAX))
}

fn building_id(building: usize) -> BuildingId {
    BuildingId(u8::try_from(building).unwrap_or(u8::MAX))
}

fn harvester_id(team: usize, index: usize, generation: u16) -> HarvesterId {
    let slot = team * MAX_HARVESTERS_PER_TEAM + index;
    HarvesterId {
        slot: u16::try_from(slot).unwrap_or(u16::MAX),
        generation,
    }
}

fn bot_id(building: usize, index: usize, generation: u16) -> RepairBotId {
    let slot = building * MAX_BOTS_PER_BUILDING + index;
    RepairBotId {
        slot: u16::try_from(slot).unwrap_or(u16::MAX),
        generation,
    }
}
