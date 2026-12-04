//! The economy (LOOP_V2 §3 and §14; Mustafa's block of 2026-11-29, items 4 and 6 to 9; his answers and Walk results of
//! 2026-11-29; his answers of 2026-11-30 and 2026-12-01, relayed in the third person). Two incomes, both per player:
//! the silo's trickle into every player's own wallet, and harvester runs, 500 to every player of the team each time a
//! harvester unloads its run at one of its team's own stations (his STATION of 2026-11-30, "its own thing, and enemies
//! can destroy it", and STATION-USE of 2026-12-01, "a harvester unloads only at its own team's stations": the stations
//! are the main line's world; the run counts at the point it was gathered at, whichever own station takes it). A player
//! who left keeps earning, behind one switch (`pay_away`). The free first harvester, fully automated, and its free
//! return; bought harvesters, their rising price and the buyer's 25 %; the map's points as the cap for buying, each
//! team's first spot protected until its free harvester first falls; points that run low to a floor; repair bots at a
//! building's core, bought alone or as a team hologram that teammates chip into, with a refund if the hologram dies;
//! and a bot's pay split by what each put in.
//!
//! Plain data in fixed tables, so the design allocates nothing in a step; nothing reads a clock, a hashed map or a
//! random source; money is whole credits, time whole ticks. It runs on the authority only (his 6g). Things come in as
//! `Input`s (players' commands and the main line's events) and results go out as `Stamped` events through an
//! `EventSink` (his 6a). A step is one tick passed; it sorts its inputs into one total order first (the order of
//! `Input`'s kinds, `loop_rules`' header), so the order they arrive in never changes a result (his 6b).

use super::ids::{
    BuildingId, HarvesterId, PlaceholderId, PlayerId, PointId, RepairBotId, TeamId, ZoneId,
};
use super::tuning::CheckedTuning;
use super::view::Visibility;
use crate::time::UNITS_PER_TICK;

/// Player records a match keeps: 48 present at once and room for those who left, who keep their record (his 6f).
pub const MAX_PLAYER_RECORDS: usize = 96;
/// Teams in a match: three factions.
pub const MAX_TEAMS: usize = 3;
/// Resource points (harvester spots) on a map.
pub const MAX_POINTS: usize = 16;
/// Buildings with a core on a map, every team's together.
pub const MAX_BUILDINGS: usize = 16;
/// Harvesters one team can hold: as many as a map has points, since the map's points are the cap (his 2026-11-30).
pub const MAX_HARVESTERS_PER_TEAM: usize = MAX_POINTS;
/// Bot slots in one building's core (the table's own number may be lower).
pub const MAX_BOTS_PER_BUILDING: usize = 4;
/// Players who chip in for one repair bot at most.
pub const MAX_CONTRIBUTORS: usize = 12;

/// A resource point as the map gives it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PointSetup {
    /// Its run in percent of a normal point's: 100 for most, more for a richer point (map data, his item 8a and his
    /// walk of 2026-11-29: "Contested spots like the raised centre can hold a richer resource point").
    pub richness_percent: u16,
    /// The team whose first harvester spot this is, if any: each team has exactly one (his walk of 2026-11-29: "Levels
    /// must clearly tell the first harvester spot ... apart from the later ones").
    pub first_spot_of: Option<TeamId>,
}

/// A building with a core, as the map gives it.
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
    /// A team without exactly one first spot, or a first spot of a team not in the match.
    FirstSpots,
}

/// What a hold at a building's core does when it completes (his answers of 2026-11-30, relayed: "Hold E: build repair
/// bot (300)" and "Hold T: team buy").
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum HoldAction {
    /// E: buy a repair bot alone, at its full price.
    BuildBot(BuildingId),
    /// T: place a team hologram and put in the first chip-in.
    TeamBuy(BuildingId),
    /// Chip in to a team hologram.
    ChipIn(PlaceholderId),
}

/// Something that happens to the economy in a tick: a player's command (bots send the same), or an event of the main
/// line, which owns driving, damage, repairing and aiming (his item 7). The order of the kinds below is the order a
/// tick applies them in (the derived `Ord`); within a kind, the order of their fields (a lower player id first).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum Input {
    /// A player leaves; his record stays. Before `Joined`, so a player who drops and comes back within one tick is
    /// present after it.
    Left { player: PlayerId },
    /// The match rules: a team is knocked out (his match rules of 2026-11-30, 1a: "A team is knocked out when its last
    /// building falls"). Its harvesters (free, bought, parked), repair bots and holograms are gone, the holograms
    /// refunded first; all its points are free and its first spot open ("All their harvester spots open up, the home
    /// spot too": his 2026-12-01, relayed); its silo and its free harvester's return stop, and so do buys and holds by
    /// its players and a new player's join, until each is moved. A second one for the same team is ignored.
    TeamOut { team: TeamId },
    /// The match rules: a player of a knocked-out team joins a team still in play (the split, his 1b of 2026-11-30),
    /// away or present (his AWAY-SPLIT: "an away player goes with his squad"). His hold and zone end, and he restarts
    /// with `restart_credits` (his 2026-12-01, relayed: "a knocked-out team's players restart with 600 each"; that the
    /// 600 replaces his wallet is the rules builder's default, RESTART-600, by his BOARD-LOOP of 2026-12-04, point 3).
    /// Before `Joined`, so a moved player's rejoin in the same tick names his new team and is taken.
    PlayerMoved { player: PlayerId, team: TeamId },
    /// A player joins his team (at the match's start, or again after leaving).
    Joined { player: PlayerId, team: TeamId },
    /// Where a player stands this tick (his item 6a).
    Presence { player: PlayerId, zone: ZoneId },
    /// The main line: a harvester was destroyed.
    HarvesterDestroyed { harvester: HarvesterId },
    /// The main line: a repair bot was destroyed.
    RepairBotDestroyed { bot: RepairBotId },
    /// The main line: a team hologram was destroyed before it was paid off ("if it dies").
    PlaceholderDestroyed { placeholder: PlaceholderId },
    /// The main line: a player drove a bought harvester off the point it works (the leave rule of his "C" of
    /// 2026-11-30; that it frees the point is the rules builder's default, R8). Never sent for its trips to a station
    /// and back: it still works its point then. The point frees and the harvester is parked: on the map, counted toward
    /// the cap for buying (his CAP-PARK of 2026-12-01, relayed: "parked bought harvesters count toward the limit"),
    /// with any run it carries (default R1: it may still unload it, counted at the point it was gathered at). For the
    /// free harvester it is ignored (`FreeIsAutomatic`); before `HarvesterPlaced`, so a harvester that leaves one point
    /// and is placed on another in one tick ends on the other.
    HarvesterLeft { harvester: HarvesterId },
    /// A harvester was placed on a point: driven there by a player, or (no driver) the free one driving itself to its
    /// first spot, the only place it ever goes (his PARK-FREE of 2026-12-01, relayed: "The free harvester is fully
    /// automated; no player can drive it or take it over").
    HarvesterPlaced {
        harvester: HarvesterId,
        point: PointId,
        driver: Option<PlayerId>,
    },
    /// The main line: a harvester finished gathering a run at its point.
    HarvesterLoaded { harvester: HarvesterId },
    /// The main line: a harvester unloaded its run at one of its team's own stations (working its point, or parked).
    HarvesterDeposited { harvester: HarvesterId },
    /// The main line: what a player repairing would earn this tick, for a repair bot at work. The main line passes a
    /// player's full payout, never a bot's own (already halved) repair: the bot's half is `bot_repair_percent`, here,
    /// in one place.
    RepairTick {
        bot: RepairBotId,
        player_payout: u32,
    },
    /// A player buys a harvester.
    BuyHarvester { player: PlayerId },
    /// A player holds a key at a building's core, aiming at it, this tick (the main line sends it each tick the key is
    /// down and he aims at the core). Last of all kinds, so a hold acts on the tick's settled state.
    Hold {
        player: PlayerId,
        action: HoldAction,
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
    /// Chip-ins given back when a team hologram dies before it is paid off.
    Refund,
    HarvesterBought,
    /// A repair bot bought alone, at its full price.
    BotBought,
    ChipIn,
    /// A knocked-out team's player moved to a new team: his old wallet out (booked to the old team), then
    /// `restart_credits` in (booked to the new team).
    Restart,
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
    BuildingFull,
    /// Every point of the map has its harvester (the map's points are the cap).
    NoFreeSpot,
    PointHeld,
    /// Another team's first spot, still protected.
    PointProtected,
    UnknownId,
    NotPlaced,
    NotLoaded,
    AlreadyLoaded,
    NobodyToPay,
    /// A second hold of one player in one tick.
    OtherHold,
    /// The free harvester driven, taken to a point other than its team's first spot, or driven off its point: nobody
    /// drives it (his PARK-FREE of 2026-12-01). The main line never sends these; the rules hold the line anyway (the
    /// rules builder's default, R2).
    FreeIsAutomatic,
    /// The team is knocked out: no buys, holds or new players there; a second knock-out of it; a move to it.
    TeamIsOut,
    /// A move of a player whose team is still in play (only a knocked-out team's players move).
    TeamStillIn,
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
    /// A harvester was destroyed; the free one comes back after `returns_in` units (and once its spot is free), a
    /// bought one never.
    HarvesterLost {
        team: TeamId,
        harvester: HarvesterId,
        free: bool,
        returns_in: Option<u32>,
    },
    /// The free harvester is back and drives itself to `spot`, its team's first spot.
    HarvesterReturned {
        team: TeamId,
        harvester: HarvesterId,
        spot: PointId,
    },
    PointHeld {
        point: PointId,
        team: TeamId,
        harvester: HarvesterId,
        free: bool,
    },
    PointFreed {
        point: PointId,
        team: TeamId,
    },
    /// A team's first spot opens to every team: its free harvester was destroyed for the first time.
    FirstSpotOpened {
        point: PointId,
        team: TeamId,
    },
    RunPaid {
        team: TeamId,
        harvester: HarvesterId,
        free: bool,
        per_player: u32,
    },
    /// A team hologram stands at a building's core.
    PlaceholderPlaced {
        team: TeamId,
        building: BuildingId,
        placeholder: PlaceholderId,
    },
    ChipInProgress {
        team: TeamId,
        placeholder: PlaceholderId,
        pot: u32,
        price: u32,
    },
    /// A team hologram is gone: died before it was paid off (its chip-ins refunded), or paid off and replaced by its
    /// bot.
    PlaceholderGone {
        team: TeamId,
        building: BuildingId,
        placeholder: PlaceholderId,
        cause: HologramEnd,
    },
    /// A repair bot works at a building's core: bought alone, or a team hologram paid off.
    RepairBotBuilt {
        team: TeamId,
        building: BuildingId,
        bot: RepairBotId,
        price: u32,
        team_bought: bool,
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
    /// A team is knocked out: everything of it in the economy is gone (the events of each thing follow).
    TeamOut {
        team: TeamId,
    },
    /// A knocked-out team's player joined a team still in play.
    PlayerMoved {
        player: PlayerId,
        from: TeamId,
        to: TeamId,
    },
    /// An input naming nobody in the match or a thing that is gone, or a payment with nobody to take it: it changed
    /// nothing.
    Ignored {
        input: Input,
        why: Refusal,
    },
}

/// How a team hologram ended.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum HologramEnd {
    /// Destroyed before it was paid off; its chip-ins were refunded.
    Died,
    /// Paid off: this repair bot stands in its slot now.
    PaidOff(RepairBotId),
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

/// A player and what he put in.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Weighted {
    pub player: PlayerId,
    pub weight: u32,
}

/// A hold in progress: what it does and how long it has been held; `done` waits for the key to be let go.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct Hold {
    pub(super) action: HoldAction,
    pub(super) held: u32,
    pub(super) done: bool,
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
    /// His hold at a building's core, kept from tick to tick while the key stays down.
    pub(super) hold: Option<Hold>,
    /// Whether a hold of his came in this tick (only between the start and the end of a step).
    pub(super) held_now: bool,
}

const NO_PLAYER: PlayerMoney = PlayerMoney {
    player: PlayerId(0),
    team: TeamId(0),
    present: false,
    wallet: 0,
    zone: None,
    hold: None,
    held_now: false,
};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum HarvesterState {
    Unused,
    /// Alive, on no point: not yet placed, or a bought one parked; `load` names the point a run it carries was gathered
    /// at.
    Waiting {
        load: Option<PointId>,
    },
    /// Placed on a point, which it holds; `load` names the point a run it carries was gathered at.
    Working {
        point: PointId,
        load: Option<PointId>,
    },
    /// The free harvester, destroyed: its timer, then it waits for its spot to be free.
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
    pub(super) first_spot: PointId,
    /// Knocked out (`TeamOut`): it earns, buys and holds nothing more, and its players wait to be moved.
    pub(super) out: bool,
    /// Slot 0 is the free harvester; slots 1 and up are bought ones.
    pub(super) harvesters: [Harvester; MAX_HARVESTERS_PER_TEAM],
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct PointState {
    pub(super) richness_percent: u16,
    /// Runs paid from it: a run counts when it is unloaded (his "per finished run").
    pub(super) runs_paid: u16,
    pub(super) holder: Option<HarvesterId>,
    /// The team whose first spot it is, while still protected from the others.
    pub(super) protected_for: Option<TeamId>,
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

    /// Adds `credits` to `player`'s weight, keeping the order of ids; `false` when the list is full.
    fn add(&mut self, player: PlayerId, credits: u32) -> bool {
        let count = usize::from(self.count);
        match self.list[..count].binary_search_by_key(&player, |entry| entry.player) {
            Ok(at) => {
                self.list[at].weight = self.list[at].weight.saturating_add(credits);
                true
            }
            Err(_) if count == MAX_CONTRIBUTORS => false,
            Err(at) => {
                self.list.copy_within(at..count, at + 1);
                self.list[at] = Weighted {
                    player,
                    weight: credits,
                };
                self.count += 1;
                true
            }
        }
    }
}

/// What a bot slot of a building's core holds.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum SlotState {
    Empty,
    /// A team hologram and its pot.
    Placeholder {
        pot: u32,
        contributors: Contributors,
    },
    /// A working repair bot: who paid for it, and what each is owed below one credit (the running total of his
    /// SPLIT-SMALL (c), in hundredths of a credit times the bot's whole weight).
    Bot {
        contributors: Contributors,
        owed: [u64; MAX_CONTRIBUTORS],
    },
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct Slot {
    pub(super) generation: u16,
    pub(super) state: SlotState,
}

const NO_SLOT: Slot = Slot {
    generation: 0,
    state: SlotState::Empty,
};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct BuildingState {
    pub(super) team: TeamId,
    pub(super) slots: [Slot; MAX_BOTS_PER_BUILDING],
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
    /// The economy at a match's start: every team with its free harvester waiting to drive to its first spot, every
    /// first spot protected, no player yet.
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
            first_spot: PointId(0),
            out: false,
            harvesters: [NO_HARVESTER; MAX_HARVESTERS_PER_TEAM],
        };
        team.harvesters[0] = Harvester {
            generation: 1,
            state: HarvesterState::Waiting { load: None },
            buyer: None,
        };
        let mut economy = Self {
            players: [NO_PLAYER; MAX_PLAYER_RECORDS],
            player_count: 0,
            teams: [team; MAX_TEAMS],
            team_count,
            points: [PointState {
                richness_percent: 0,
                runs_paid: 0,
                holder: None,
                protected_for: None,
            }; MAX_POINTS],
            point_count: setup.points.len(),
            buildings: [BuildingState {
                team: TeamId(0),
                slots: [NO_SLOT; MAX_BOTS_PER_BUILDING],
            }; MAX_BUILDINGS],
            building_count: setup.buildings.len(),
            tick: 0,
        };
        let mut first_spots = [0_u8; MAX_TEAMS];
        for (at, (state, point)) in economy.points.iter_mut().zip(setup.points).enumerate() {
            if point.richness_percent == 0 {
                return Err(SetupError::ZeroRichness);
            }
            state.richness_percent = point.richness_percent;
            if let Some(owner) = point.first_spot_of {
                let index = usize::from(owner.0);
                if index >= team_count {
                    return Err(SetupError::FirstSpots);
                }
                first_spots[index] += 1;
                state.protected_for = Some(owner);
                economy.teams[index].first_spot = point_id(at);
            }
        }
        if first_spots[..team_count].iter().any(|count| *count != 1) {
            return Err(SetupError::FirstSpots);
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
    /// refill, the free harvesters' return); a hold that did not come in this tick is let go.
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
            if !record.held_now {
                record.hold = None;
            }
            record.held_now = false;
        }
        self.tick = self.tick.saturating_add(1);
    }

    /// The steps taken since the match started.
    #[must_use]
    pub fn tick(&self) -> u32 {
        self.tick
    }

    /// The id of a team's free harvester in its current life (on its way back, or with its team knocked out, the life
    /// that ended): the main line spawns its vehicle from it; later ids arrive in `HarvesterBought` and
    /// `HarvesterReturned`.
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
        units_at(self.tick) % u64::from(tuning.board_period) < u64::from(UNITS_PER_TICK)
    }

    // ---- inputs ------------------------------------------------------------------------------------------------

    fn apply(&mut self, tuning: &CheckedTuning<'_>, input: Input, sink: &mut impl EventSink) {
        match input {
            Input::Left { player } => match self.record_index(player) {
                Some(at) => self.players[at].present = false,
                None => self.emit(sink, ignored(input, Refusal::NotInMatch)),
            },
            Input::TeamOut { team } => self.team_out(team, input, sink),
            Input::PlayerMoved { player, team } => {
                self.move_player(tuning, player, team, input, sink)
            }
            Input::Joined { player, team } => self.join(tuning, player, team, input, sink),
            Input::Presence { player, zone } => match self.present_index(player) {
                Some(at) => self.players[at].zone = Some(zone),
                None => self.emit(sink, ignored(input, Refusal::NotInMatch)),
            },
            Input::HarvesterDestroyed { harvester } => {
                self.destroy_harvester(tuning, harvester, input, sink)
            }
            Input::RepairBotDestroyed { bot } => self.destroy_bot(bot, input, sink),
            Input::PlaceholderDestroyed { placeholder } => {
                self.destroy_placeholder(placeholder, input, sink)
            }
            Input::HarvesterLeft { harvester } => self.leave(harvester, input, sink),
            Input::HarvesterPlaced {
                harvester,
                point,
                driver,
            } => self.place(harvester, point, driver, input, sink),
            Input::HarvesterLoaded { harvester } => self.load(harvester, input, sink),
            Input::HarvesterDeposited { harvester } => self.deposit(tuning, harvester, input, sink),
            Input::RepairTick { bot, player_payout } => {
                self.pay_repair(tuning, bot, player_payout, input, sink)
            }
            Input::BuyHarvester { player } => self.buy_harvester(tuning, player, input, sink),
            Input::Hold { player, action } => self.hold(tuning, player, action, input, sink),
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
            Err(_) if self.teams[usize::from(team.0)].out => {
                self.emit(sink, refused(player, team, input, Refusal::TeamIsOut));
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

    /// A team knocked out: everything of it in the economy goes (the holograms refunded first, by the refund of his
    /// 2026-11-30), every point it holds frees, its first spot opens, and it stops (`TeamState::out`).
    fn team_out(&mut self, id: TeamId, input: Input, sink: &mut impl EventSink) {
        let team = usize::from(id.0);
        if team >= self.team_count {
            self.emit(sink, ignored(input, Refusal::UnknownTeam));
            return;
        }
        if self.teams[team].out {
            self.emit(sink, ignored(input, Refusal::TeamIsOut));
            return;
        }
        self.teams[team].out = true;
        self.emit(sink, Event::TeamOut { team: id });
        for place in 0..self.building_count {
            if self.buildings[place].team != id {
                continue;
            }
            for index in 0..MAX_BOTS_PER_BUILDING {
                let slot = self.buildings[place].slots[index];
                match slot.state {
                    SlotState::Empty => {}
                    SlotState::Placeholder { contributors, .. } => {
                        for entry in contributors.as_slice() {
                            if let Some(at) = self.record_index(entry.player) {
                                self.credit(at, entry.weight, Reason::Refund, sink);
                            }
                        }
                        self.buildings[place].slots[index].state = SlotState::Empty;
                        let event = Event::PlaceholderGone {
                            team: id,
                            building: building_id(place),
                            placeholder: placeholder_id(place, index, slot.generation),
                            cause: HologramEnd::Died,
                        };
                        self.emit(sink, event);
                    }
                    SlotState::Bot { .. } => {
                        self.buildings[place].slots[index].state = SlotState::Empty;
                        let event = Event::RepairBotGone {
                            team: id,
                            building: building_id(place),
                            bot: bot_id(place, index, slot.generation),
                        };
                        self.emit(sink, event);
                    }
                }
            }
        }
        for index in 0..MAX_HARVESTERS_PER_TEAM {
            let harvester = self.teams[team].harvesters[index];
            let live = matches!(
                harvester.state,
                HarvesterState::Waiting { .. } | HarvesterState::Working { .. }
            );
            self.free_point_of(team, index, sink);
            self.teams[team].harvesters[index].state = HarvesterState::Unused;
            self.teams[team].harvesters[index].buyer = None;
            if live {
                let event = Event::HarvesterLost {
                    team: id,
                    harvester: harvester_id(team, index, harvester.generation),
                    free: index == 0,
                    returns_in: None,
                };
                self.emit(sink, event);
            }
        }
        let spot = self.teams[team].first_spot;
        if self.points[usize::from(spot.0)].protected_for.is_some() {
            self.points[usize::from(spot.0)].protected_for = None;
            let event = Event::FirstSpotOpened {
                point: spot,
                team: id,
            };
            self.emit(sink, event);
        }
    }

    /// A knocked-out team's player joins a team still in play: his hold and zone end, his old wallet goes out (booked
    /// to the old team) and `restart_credits` comes in (booked to the new team).
    fn move_player(
        &mut self,
        tuning: &CheckedTuning<'_>,
        player: PlayerId,
        to: TeamId,
        input: Input,
        sink: &mut impl EventSink,
    ) {
        let Some(at) = self.record_index(player) else {
            self.emit(sink, ignored(input, Refusal::NotInMatch));
            return;
        };
        if usize::from(to.0) >= self.team_count {
            self.emit(sink, ignored(input, Refusal::UnknownTeam));
            return;
        }
        let from = self.players[at].team;
        if !self.teams[usize::from(from.0)].out {
            self.emit(sink, ignored(input, Refusal::TeamStillIn));
            return;
        }
        if self.teams[usize::from(to.0)].out {
            self.emit(sink, ignored(input, Refusal::TeamIsOut));
            return;
        }
        let wallet = self.players[at].wallet;
        if wallet > 0 {
            self.debit(at, wallet, Reason::Restart, sink);
        }
        let record = &mut self.players[at];
        record.team = to;
        record.hold = None;
        record.zone = None;
        self.credit(at, tuning.restart_credits, Reason::Restart, sink);
        self.emit(sink, Event::PlayerMoved { player, from, to });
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
        let free = index == 0;
        let returns_in = if free {
            self.teams[team].harvesters[0].state = HarvesterState::Returning {
                left: tuning.free_return,
            };
            Some(tuning.free_return)
        } else {
            let harvester = &mut self.teams[team].harvesters[index];
            harvester.state = HarvesterState::Unused;
            harvester.buyer = None;
            None
        };
        let event = Event::HarvesterLost {
            team: team_id(team),
            harvester: id,
            free,
            returns_in,
        };
        self.emit(sink, event);
        // The free harvester's first fall opens its team's first spot to every team (his 2026-11-30).
        let spot = self.teams[team].first_spot;
        if free && self.points[usize::from(spot.0)].protected_for.is_some() {
            self.points[usize::from(spot.0)].protected_for = None;
            let event = Event::FirstSpotOpened {
                point: spot,
                team: team_id(team),
            };
            self.emit(sink, event);
        }
    }

    fn destroy_bot(&mut self, id: RepairBotId, input: Input, sink: &mut impl EventSink) {
        let Some((building, index)) = self.live_bot(id) else {
            self.emit(sink, ignored(input, Refusal::UnknownId));
            return;
        };
        // What each was owed below one credit goes with the bot: it was never paid out.
        self.buildings[building].slots[index].state = SlotState::Empty;
        let event = Event::RepairBotGone {
            team: self.buildings[building].team,
            building: building_id(building),
            bot: id,
        };
        self.emit(sink, event);
    }

    fn destroy_placeholder(&mut self, id: PlaceholderId, input: Input, sink: &mut impl EventSink) {
        let Some((building, index)) = self.live_placeholder(id) else {
            self.emit(sink, ignored(input, Refusal::UnknownId));
            return;
        };
        let SlotState::Placeholder { contributors, .. } =
            self.buildings[building].slots[index].state
        else {
            return;
        };
        self.buildings[building].slots[index].state = SlotState::Empty;
        // A full refund to everyone who chipped in, present or away (his 2026-11-30: "full refund if it dies before
        // it's paid off").
        for entry in contributors.as_slice() {
            if let Some(at) = self.record_index(entry.player) {
                self.credit(at, entry.weight, Reason::Refund, sink);
            }
        }
        let event = Event::PlaceholderGone {
            team: self.buildings[building].team,
            building: building_id(building),
            placeholder: id,
            cause: HologramEnd::Died,
        };
        self.emit(sink, event);
    }

    fn place(
        &mut self,
        id: HarvesterId,
        point: PointId,
        driver: Option<PlayerId>,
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
        // The free harvester drives itself, and only to its first spot (his PARK-FREE of 2026-12-01, relayed). With
        // that, his COST (b) of 2026-11-30, relayed, holds by itself: "only a bought harvester may take another team's
        // opened home spot".
        if index == 0 && (driver.is_some() || point != self.teams[team].first_spot) {
            self.emit(sink, ignored(input, Refusal::FreeIsAutomatic));
            return;
        }
        let state = self.points[at];
        let why = if state
            .protected_for
            .is_some_and(|owner| owner != team_id(team))
        {
            Some(Refusal::PointProtected)
        } else if state.holder.is_some_and(|holder| holder != id) {
            Some(Refusal::PointHeld)
        } else {
            None
        };
        if let Some(why) = why {
            let event = match driver {
                Some(player) => refused(player, team_id(team), input, why),
                None => ignored(input, why),
            };
            self.emit(sink, event);
            return;
        }
        // Placed again where it stands, it changes nothing; moved to another point, or placed from where it was parked,
        // it keeps its load, which still counts at the point it was gathered at.
        let load = match self.teams[team].harvesters[index].state {
            HarvesterState::Working { point: old, .. } if old == point => return,
            HarvesterState::Working { load, .. } | HarvesterState::Waiting { load } => load,
            HarvesterState::Unused | HarvesterState::Returning { .. } => None,
        };
        self.free_point_of(team, index, sink);
        self.teams[team].harvesters[index].state = HarvesterState::Working { point, load };
        self.points[at].holder = Some(id);
        let event = Event::PointHeld {
            point,
            team: team_id(team),
            harvester: id,
            free: index == 0,
        };
        self.emit(sink, event);
    }

    /// A bought harvester driven off its point: the point frees and the harvester is parked with its load.
    fn leave(&mut self, id: HarvesterId, input: Input, sink: &mut impl EventSink) {
        let Some((team, index)) = self.live_harvester(id) else {
            self.emit(sink, ignored(input, Refusal::UnknownId));
            return;
        };
        if index == 0 {
            self.emit(sink, ignored(input, Refusal::FreeIsAutomatic));
            return;
        }
        let HarvesterState::Working { load, .. } = self.teams[team].harvesters[index].state else {
            self.emit(sink, ignored(input, Refusal::NotPlaced));
            return;
        };
        self.free_point_of(team, index, sink);
        self.teams[team].harvesters[index].state = HarvesterState::Waiting { load };
    }

    fn load(&mut self, id: HarvesterId, input: Input, sink: &mut impl EventSink) {
        let Some((team, index)) = self.live_harvester(id) else {
            self.emit(sink, ignored(input, Refusal::UnknownId));
            return;
        };
        match self.teams[team].harvesters[index].state {
            HarvesterState::Working { load: Some(_), .. } => {
                self.emit(sink, ignored(input, Refusal::AlreadyLoaded))
            }
            HarvesterState::Working { point, load: None } => {
                self.teams[team].harvesters[index].state = HarvesterState::Working {
                    point,
                    load: Some(point),
                };
            }
            _ => self.emit(sink, ignored(input, Refusal::NotPlaced)),
        }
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
        let (gathered, emptied) = match harvester.state {
            HarvesterState::Working {
                point,
                load: Some(gathered),
            } => (gathered, HarvesterState::Working { point, load: None }),
            // Parked with a run aboard (default R1): it unloads it at one of its team's stations.
            HarvesterState::Waiting {
                load: Some(gathered),
            } => (gathered, HarvesterState::Waiting { load: None }),
            _ => {
                self.emit(sink, ignored(input, Refusal::NotLoaded));
                return;
            }
        };
        self.teams[team].harvesters[index].state = emptied;
        // The run counts here, at the unload, so a run lost with its harvester never uses up the point; it is priced
        // and counted at the point it was gathered at, wherever it is unloaded.
        let state = &mut self.points[usize::from(gathered.0)];
        let pay = run_pay(tuning, state.runs_paid, state.richness_percent);
        state.runs_paid = state.runs_paid.saturating_add(1);
        for at in 0..self.player_count {
            let record = self.players[at];
            if (record.present || tuning.pay_away) && usize::from(record.team.0) == team {
                self.credit(at, pay, Reason::Run, sink);
            }
        }
        // Only a bought harvester has a buyer: the free one never pays the 25 % (his 2026-11-30).
        if let Some(buyer) = harvester.buyer
            && let Some(at) = self.record_index(buyer)
            && (self.players[at].present || tuning.pay_away)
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
            free: index == 0,
            per_player: pay,
        };
        self.emit(sink, event);
    }

    /// A repair bot's pay: `bot_repair_percent` of a player's payout, split by what each put in as exact shares kept
    /// as a running total (his SPLIT-SMALL (c) of 2026-11-30: "Each repair tick pays out by what each player put in:
    /// 250 vs 50 = 5/6 vs 1/6"). Each contributor's owed amount carries its remainder, so over time each is paid his
    /// exact share to within one credit, and the half is never rounded away tick by tick.
    fn pay_repair(
        &mut self,
        tuning: &CheckedTuning<'_>,
        id: RepairBotId,
        player_payout: u32,
        input: Input,
        sink: &mut impl EventSink,
    ) {
        let Some((building, index)) = self.live_bot(id) else {
            self.emit(sink, ignored(input, Refusal::UnknownId));
            return;
        };
        let SlotState::Bot {
            contributors,
            mut owed,
        } = self.buildings[building].slots[index].state
        else {
            return;
        };
        let list = contributors.as_slice();
        let whole: u64 = list.iter().map(|entry| u64::from(entry.weight)).sum();
        // With the switch off, a contributor who left is not paid for the tick, and nothing is owed him for it.
        let paid_now = |player: PlayerId| tuning.pay_away || self.present_index(player).is_some();
        if whole == 0 || !list.iter().any(|entry| paid_now(entry.player)) {
            self.emit(sink, ignored(input, Refusal::NobodyToPay));
            return;
        }
        // Units of a hundredth of a credit times the bot's whole weight: one credit is `unit`.
        let unit = 100 * u128::from(whole);
        let earned = u128::from(player_payout) * u128::from(tuning.bot_repair_percent);
        let mut shares = [0_u32; MAX_CONTRIBUTORS];
        for (at, entry) in list.iter().enumerate() {
            if !paid_now(entry.player) {
                continue;
            }
            let total = u128::from(owed[at]) + earned * u128::from(entry.weight);
            shares[at] = u32::try_from(total / unit).unwrap_or(u32::MAX);
            // The remainder is below `unit`, itself below 2^40: it fits.
            owed[at] = u64::try_from(total % unit).unwrap_or(0);
        }
        if let SlotState::Bot { owed: kept, .. } = &mut self.buildings[building].slots[index].state
        {
            *kept = owed;
        }
        for (entry, share) in list.iter().zip(shares) {
            if let Some(at) = self.record_index(entry.player) {
                self.credit(at, share, Reason::RepairShare, sink);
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
        if self.teams[usize::from(record.team.0)].out {
            self.emit(
                sink,
                refused(player, record.team, input, Refusal::TeamIsOut),
            );
            return;
        }
        if tuning.buy_terminal_required && record.zone != Some(ZoneId::BuyTerminal(record.team)) {
            self.emit(
                sink,
                refused(player, record.team, input, Refusal::WrongZone),
            );
            return;
        }
        // The map's points are the cap for buying, shared by all teams (his 2026-11-30), parked harvesters included
        // (his CAP-PARK of 2026-12-01). A free harvester on its way back does not count until it is back: the rules
        // builder's default CAP-RETURN (asked on 2026-11-30; a default by his BOARD-LOOP of 2026-12-04). With it and
        // his CAP-PARK (it never waits for room), a free one back while the map is full puts the map over its spots,
        // by at most as many as there are teams (9 on 6 with three teams, 8 on 6 with two); no team buys until it is
        // under them again, so only losses clear it (OVERCAP, a default too).
        if self.harvesters_on_map() >= self.point_count {
            self.emit(
                sink,
                refused(player, record.team, input, Refusal::NoFreeSpot),
            );
            return;
        }
        let team = usize::from(record.team.0);
        let held = self.teams[team].harvesters[1..]
            .iter()
            .filter(|harvester| harvester.state != HarvesterState::Unused)
            .count();
        let price = tuning.harvester_price(held).unwrap_or(u32::MAX);
        // No free slot when the team already fills every bought slot (its free one away): refused like a full map.
        let Some(index) = (1..MAX_HARVESTERS_PER_TEAM)
            .find(|index| self.teams[team].harvesters[*index].state == HarvesterState::Unused)
        else {
            self.emit(
                sink,
                refused(player, record.team, input, Refusal::NoFreeSpot),
            );
            return;
        };
        if record.wallet < price {
            self.emit(sink, refused(player, record.team, input, Refusal::NoMoney));
            return;
        }
        let harvester = &mut self.teams[team].harvesters[index];
        harvester.generation = harvester.generation.wrapping_add(1);
        harvester.state = HarvesterState::Waiting { load: None };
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

    /// A tick of a player's hold at a building's core: counted in units, acting once when it reaches its time, then
    /// waiting for the key to be let go (his HOLD-REPEAT (a) of 2026-11-30). One hold per player per tick.
    fn hold(
        &mut self,
        tuning: &CheckedTuning<'_>,
        player: PlayerId,
        action: HoldAction,
        input: Input,
        sink: &mut impl EventSink,
    ) {
        let Some(at) = self.present_index(player) else {
            self.emit(sink, ignored(input, Refusal::NotInMatch));
            return;
        };
        let record = self.players[at];
        if record.held_now {
            self.emit(
                sink,
                refused(player, record.team, input, Refusal::OtherHold),
            );
            return;
        }
        self.players[at].held_now = true;
        // A hold that acted, or was refused, waits silently for the key to be let go: one refusal per hold, not one
        // per tick.
        let progress = match record.hold {
            Some(hold) if hold.action == action => hold,
            _ => Hold {
                action,
                held: 0,
                done: false,
            },
        };
        if progress.done {
            self.players[at].hold = Some(progress);
            return;
        }
        let spent = Hold {
            action,
            held: 0,
            done: true,
        };
        if self.teams[usize::from(record.team.0)].out {
            self.players[at].hold = Some(spent);
            self.emit(
                sink,
                refused(player, record.team, input, Refusal::TeamIsOut),
            );
            return;
        }
        let building = match action {
            HoldAction::BuildBot(building) | HoldAction::TeamBuy(building) => building,
            HoldAction::ChipIn(placeholder) => building_id(bot_place(placeholder.slot).0),
        };
        if usize::from(building.0) >= self.building_count {
            self.players[at].hold = Some(spent);
            self.emit(
                sink,
                refused(player, record.team, input, Refusal::UnknownId),
            );
            return;
        }
        if record.zone != Some(ZoneId::BuildingCore(building)) {
            self.players[at].hold = Some(spent);
            self.emit(
                sink,
                refused(player, record.team, input, Refusal::WrongZone),
            );
            return;
        }
        let needed = match action {
            HoldAction::BuildBot(_) => tuning.hold_build_bot,
            HoldAction::TeamBuy(_) => tuning.hold_team_buy,
            HoldAction::ChipIn(_) => tuning.hold_chip_in,
        };
        let held = progress.held.saturating_add(UNITS_PER_TICK);
        if held < needed {
            self.players[at].hold = Some(Hold {
                action,
                held,
                done: false,
            });
            return;
        }
        self.players[at].hold = Some(spent);
        match action {
            HoldAction::BuildBot(building) => {
                self.build_bot_alone(tuning, at, building, input, sink)
            }
            HoldAction::TeamBuy(building) => self.place_hologram(tuning, at, building, input, sink),
            HoldAction::ChipIn(placeholder) => self.chip_in(tuning, at, placeholder, input, sink),
        }
    }

    fn build_bot_alone(
        &mut self,
        tuning: &CheckedTuning<'_>,
        at: usize,
        building: BuildingId,
        input: Input,
        sink: &mut impl EventSink,
    ) {
        let record = self.players[at];
        let place = usize::from(building.0);
        let Some(index) = self.free_bot_slot(tuning, record, place, input, sink) else {
            return;
        };
        let price = tuning.repair_bot_price;
        if record.wallet < price {
            self.emit(
                sink,
                refused(record.player, record.team, input, Refusal::NoMoney),
            );
            return;
        }
        self.debit(at, price, Reason::BotBought, sink);
        let mut contributors = Contributors::NONE;
        contributors.add(record.player, price);
        self.make_bot(tuning, place, index, contributors, None, sink);
    }

    fn place_hologram(
        &mut self,
        tuning: &CheckedTuning<'_>,
        at: usize,
        building: BuildingId,
        input: Input,
        sink: &mut impl EventSink,
    ) {
        let record = self.players[at];
        let place = usize::from(building.0);
        let Some(index) = self.free_bot_slot(tuning, record, place, input, sink) else {
            return;
        };
        let first = u32::min(tuning.chip_in_press, tuning.repair_bot_price);
        if record.wallet < first {
            self.emit(
                sink,
                refused(record.player, record.team, input, Refusal::NoMoney),
            );
            return;
        }
        self.debit(at, first, Reason::ChipIn, sink);
        let mut contributors = Contributors::NONE;
        contributors.add(record.player, first);
        let slot = &mut self.buildings[place].slots[index];
        slot.generation = slot.generation.wrapping_add(1);
        slot.state = SlotState::Placeholder {
            pot: first,
            contributors,
        };
        let placeholder = placeholder_id(place, index, slot.generation);
        let team = self.buildings[place].team;
        let placed = Event::PlaceholderPlaced {
            team,
            building,
            placeholder,
        };
        self.emit(sink, placed);
        let progress = Event::ChipInProgress {
            team,
            placeholder,
            pot: first,
            price: tuning.repair_bot_price,
        };
        self.emit(sink, progress);
        if first >= tuning.repair_bot_price {
            self.make_bot(tuning, place, index, contributors, Some(placeholder), sink);
        }
    }

    fn chip_in(
        &mut self,
        tuning: &CheckedTuning<'_>,
        at: usize,
        placeholder: PlaceholderId,
        input: Input,
        sink: &mut impl EventSink,
    ) {
        let record = self.players[at];
        let Some((place, index)) = self.live_placeholder(placeholder) else {
            self.emit(
                sink,
                refused(record.player, record.team, input, Refusal::UnknownId),
            );
            return;
        };
        if self.buildings[place].team != record.team {
            self.emit(
                sink,
                refused(record.player, record.team, input, Refusal::OtherTeam),
            );
            return;
        }
        let SlotState::Placeholder {
            pot,
            mut contributors,
        } = self.buildings[place].slots[index].state
        else {
            return;
        };
        let amount = u32::min(
            tuning.chip_in_press,
            tuning.repair_bot_price.saturating_sub(pot),
        );
        if record.wallet < amount {
            self.emit(
                sink,
                refused(record.player, record.team, input, Refusal::NoMoney),
            );
            return;
        }
        if !contributors.add(record.player, amount) {
            self.emit(
                sink,
                refused(record.player, record.team, input, Refusal::BuildingFull),
            );
            return;
        }
        let pot = pot + amount;
        self.buildings[place].slots[index].state = SlotState::Placeholder { pot, contributors };
        self.debit(at, amount, Reason::ChipIn, sink);
        let event = Event::ChipInProgress {
            team: record.team,
            placeholder,
            pot,
            price: tuning.repair_bot_price,
        };
        self.emit(sink, event);
        if pot >= tuning.repair_bot_price {
            self.make_bot(tuning, place, index, contributors, Some(placeholder), sink);
        }
    }

    /// A free bot slot of the player's own building, below `bots_per_building` bots and holograms, or the refusal.
    fn free_bot_slot(
        &mut self,
        tuning: &CheckedTuning<'_>,
        record: PlayerMoney,
        place: usize,
        input: Input,
        sink: &mut impl EventSink,
    ) -> Option<usize> {
        if self.buildings[place].team != record.team {
            self.emit(
                sink,
                refused(record.player, record.team, input, Refusal::OtherTeam),
            );
            return None;
        }
        let slots = &self.buildings[place].slots[..usize::from(tuning.bots_per_building)];
        let free = slots.iter().position(|slot| slot.state == SlotState::Empty);
        if free.is_none() {
            self.emit(
                sink,
                refused(record.player, record.team, input, Refusal::BuildingFull),
            );
        }
        free
    }

    fn make_bot(
        &mut self,
        tuning: &CheckedTuning<'_>,
        place: usize,
        index: usize,
        contributors: Contributors,
        hologram: Option<PlaceholderId>,
        sink: &mut impl EventSink,
    ) {
        let slot = &mut self.buildings[place].slots[index];
        slot.generation = slot.generation.wrapping_add(1);
        slot.state = SlotState::Bot {
            contributors,
            owed: [0; MAX_CONTRIBUTORS],
        };
        let team = self.buildings[place].team;
        let bot = bot_id(place, index, self.buildings[place].slots[index].generation);
        let event = Event::RepairBotBuilt {
            team,
            building: building_id(place),
            bot,
            price: tuning.repair_bot_price,
            team_bought: hologram.is_some(),
        };
        self.emit(sink, event);
        // A paid-off hologram ends with its bot (so everyone who saw it stand also sees it go).
        if let Some(placeholder) = hologram {
            let event = Event::PlaceholderGone {
                team,
                building: building_id(place),
                placeholder,
                cause: HologramEnd::PaidOff(bot),
            };
            self.emit(sink, event);
        }
    }

    // ---- timers ------------------------------------------------------------------------------------------------

    fn run_timers(&mut self, tuning: &CheckedTuning<'_>, sink: &mut impl EventSink) {
        let before = units_at(self.tick);
        let after = before + u64::from(UNITS_PER_TICK);
        let crossings = |period: u32| after / u64::from(period) - before / u64::from(period);
        if tuning.refill_period > 0 {
            let refills = u16::try_from(crossings(tuning.refill_period)).unwrap_or(u16::MAX);
            for point in &mut self.points[..self.point_count] {
                point.runs_paid = point.runs_paid.saturating_sub(refills);
            }
        }
        let payments = crossings(tuning.silo_period);
        for team in 0..self.team_count {
            // A knocked-out team earns nothing and its free harvester never returns.
            if self.teams[team].out {
                continue;
            }
            for _ in 0..payments {
                for at in 0..self.player_count {
                    let record = self.players[at];
                    if (record.present || tuning.pay_away) && usize::from(record.team.0) == team {
                        self.credit(at, tuning.silo_credits, Reason::Silo, sink);
                    }
                }
            }
            self.return_free_harvester(team, sink);
        }
    }

    /// The free harvester's way back: its timer, then (his 2026-11-30: "only respawns while its spot is free") its
    /// first spot free; never room under the map's cap (his CAP-PARK of 2026-12-01, relayed: "the free harvester always
    /// comes back when its spot is free").
    fn return_free_harvester(&mut self, team: usize, sink: &mut impl EventSink) {
        let HarvesterState::Returning { left } = self.teams[team].harvesters[0].state else {
            return;
        };
        let left = left.saturating_sub(UNITS_PER_TICK);
        let spot = self.teams[team].first_spot;
        let spot_free = self.points[usize::from(spot.0)].holder.is_none();
        if left > 0 || !spot_free {
            self.teams[team].harvesters[0].state = HarvesterState::Returning { left };
            return;
        }
        let harvester = &mut self.teams[team].harvesters[0];
        harvester.generation = harvester.generation.wrapping_add(1);
        harvester.state = HarvesterState::Waiting { load: None };
        let event = Event::HarvesterReturned {
            team: team_id(team),
            harvester: harvester_id(team, 0, harvester.generation),
            spot,
        };
        self.emit(sink, event);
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

    /// Whether a team may take another bought harvester: room under the map's cap, and a bought slot of its own free.
    pub(super) fn room_to_buy(&self, team: usize) -> bool {
        self.harvesters_on_map() < self.point_count
            && self.teams[team].harvesters[1..]
                .iter()
                .any(|harvester| harvester.state == HarvesterState::Unused)
    }

    /// Harvesters on the map, every team's: waiting, parked or working (a free one on its way back is not on the map).
    pub(super) fn harvesters_on_map(&self) -> usize {
        self.teams[..self.team_count]
            .iter()
            .flat_map(|team| team.harvesters.iter())
            .filter(|harvester| {
                matches!(
                    harvester.state,
                    HarvesterState::Waiting { .. } | HarvesterState::Working { .. }
                )
            })
            .count()
    }

    /// The team and slot of the harvester an id names, if it is alive (waiting or working).
    fn live_harvester(&self, id: HarvesterId) -> Option<(usize, usize)> {
        let (team, index) = harvester_place(id);
        let harvester = self.teams[..self.team_count].get(team)?.harvesters[index];
        let alive = matches!(
            harvester.state,
            HarvesterState::Waiting { .. } | HarvesterState::Working { .. }
        );
        (alive && harvester.generation == id.generation).then_some((team, index))
    }

    fn live_bot(&self, id: RepairBotId) -> Option<(usize, usize)> {
        let (building, index) = bot_place(id.slot);
        let slot = self.buildings[..self.building_count].get(building)?.slots[index];
        (matches!(slot.state, SlotState::Bot { .. }) && slot.generation == id.generation)
            .then_some((building, index))
    }

    pub(super) fn live_placeholder(&self, id: PlaceholderId) -> Option<(usize, usize)> {
        let (building, index) = bot_place(id.slot);
        let slot = self.buildings[..self.building_count].get(building)?.slots[index];
        (matches!(slot.state, SlotState::Placeholder { .. }) && slot.generation == id.generation)
            .then_some((building, index))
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

/// A run's pay per player from a point that paid `runs_paid` runs before: the full run, by the depletion table (never
/// below the floor), by the point's richness, rounded down, and at least 1.
pub(super) fn run_pay(tuning: &CheckedTuning<'_>, runs_paid: u16, richness_percent: u16) -> u32 {
    let percent = tuning
        .depletion_percent
        .get(usize::from(runs_paid))
        .copied()
        .unwrap_or(tuning.floor_percent);
    let percent = u8::max(percent, tuning.floor_percent);
    let pay =
        u64::from(tuning.run_credits) * u64::from(percent) * u64::from(richness_percent) / 10_000;
    // At least 1 credit: a point never pays nothing (his 2026-11-27, "never hit zero"), however poor it is.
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

/// The building and the bot slot within it of a bot's or a hologram's slot number.
pub(super) fn bot_place(slot: u16) -> (usize, usize) {
    let slot = usize::from(slot);
    (slot / MAX_BOTS_PER_BUILDING, slot % MAX_BOTS_PER_BUILDING)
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

pub(super) fn team_id(team: usize) -> TeamId {
    TeamId(u8::try_from(team).unwrap_or(u8::MAX))
}

fn point_id(point: usize) -> PointId {
    PointId(u8::try_from(point).unwrap_or(u8::MAX))
}

pub(super) fn building_id(building: usize) -> BuildingId {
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

pub(super) fn placeholder_id(building: usize, index: usize, generation: u16) -> PlaceholderId {
    let slot = building * MAX_BOTS_PER_BUILDING + index;
    PlaceholderId {
        slot: u16::try_from(slot).unwrap_or(u16::MAX),
        generation,
    }
}
