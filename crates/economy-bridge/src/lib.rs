//! The economy scene's bridge (packages/economy-scene; Mustafa's paste of 2026-12-06): the rules of the core loop as
//! they are (`sim::loop_rules`, read only, through their public API) for a page that only development builds hold.
//! The scene's own Worker loads it; the page never names WebAssembly. Nothing here is part of the game: no world
//! state, no hash, no message, and the player's page never loads it (the build's checks refuse its files there).
//!
//! What crosses is plain numbers, one in or one out per call; the WebAssembly imports only its glue's three functions.
//! The rules' numbers come from their one tuning table (`EconomyTuning::PLACEHOLDER`, checked), so the scene shows the
//! game's placeholders and never numbers of its own; when the table moves into a content file (`tuning.rs:6-7`), the
//! scene reads that file, or the placeholder it keeps drifts unseen. What the rules do not hold (where the harvesters
//! drive, how long they gather, a building's health and its repair) is the test bench's (`bench`), every number of it
//! marked as the bench's, not his.

mod bench;

use bench::Bench;
use sim::TICK_HZ;
use sim::loop_rules::economy::{
    BuildingSetup, Economy, EconomySetup, Event, HoldAction, Input, PointSetup, Reason, Refusal,
    SetupError, Stamped, Way,
};
use sim::loop_rules::ids::{BuildingId, PlayerId, TeamId, ZoneId};
use sim::loop_rules::tuning::{CheckedTuning, EconomyTuning, TuningError};
use sim::loop_rules::view::Visibility;
use sim::time::UNITS_PER_TICK;
use wasm_bindgen::prelude::*;

/// The scene's one team.
pub const TEAM: TeamId = TeamId(0);

/// The player whose money the page shows.
pub const VIEWER: PlayerId = PlayerId(0);

/// His teammate, who joins with him and stands nowhere: every run pays him too, and his money is not the viewer's.
pub const TEAMMATE: PlayerId = PlayerId(1);

/// The most ticks one `step` call takes: a minute of the match, so a wrong number from the page cannot hold the Worker.
pub const MAX_STEP_TICKS: u32 = 60 * TICK_HZ;

/// Where the viewer can stand (`stand`; `place_x` and `place_y` say where each is): nowhere in particular, no zone.
pub const PLACE_YARD: u8 = 0;
/// At the team's buy terminal, the zone a buy needs.
pub const PLACE_TERMINAL: u8 = 1;
/// At the harvesters' station, no zone.
pub const PLACE_STATION: u8 = 2;
/// At building 0's core, the zone a hold needs (`hold`).
pub const PLACE_CORE_0: u8 = 3;
/// At building 1's core.
pub const PLACE_CORE_1: u8 = 4;
/// At building 2's core.
pub const PLACE_CORE_2: u8 = 5;

/// What one of the viewer's events is (`event_kind`; `event_credits` is its amount): one the scene does not show.
pub const EVENT_OTHER: u8 = 0;
/// Money in: the silo's pay.
pub const EVENT_SILO: u8 = 1;
/// Money in: a harvester's run.
pub const EVENT_RUN: u8 = 2;
/// Money in: the buyer's share of his harvester's run.
pub const EVENT_BUYER_SHARE: u8 = 3;
/// Money out: a harvester bought.
pub const EVENT_PAID_HARVESTER: u8 = 4;
/// The team: a run paid, its amount each player's.
pub const EVENT_RUN_PAID: u8 = 5;
/// The team: a harvester bought, its amount the price.
pub const EVENT_HARVESTER_BOUGHT: u8 = 6;
/// The rules refused the viewer (`refusal` says why).
pub const EVENT_REFUSED: u8 = 7;
/// Money in: his share of a repair bot's pay for its repairs.
pub const EVENT_REPAIR_SHARE: u8 = 8;
/// Money out: a repair bot bought alone.
pub const EVENT_PAID_BOT: u8 = 9;
/// The team: a repair bot built at a building's core, its amount the price.
pub const EVENT_BOT_BUILT: u8 = 10;

/// Why the rules refused the viewer's last buy or hold (`refusal`): they did not, or have not answered yet.
pub const REFUSED_NONE: u8 = 0;
/// His wallet holds less than the price.
pub const REFUSED_NO_MONEY: u8 = 1;
/// He is not where the action needs him (a buy: at the terminal).
pub const REFUSED_WRONG_ZONE: u8 = 2;
/// The map has no point left for a bought harvester.
pub const REFUSED_NO_FREE_SPOT: u8 = 3;
/// The building's core holds the table's most repair bots already.
pub const REFUSED_BUILDING_FULL: u8 = 4;
/// A refusal the scene does not name.
pub const REFUSED_OTHER: u8 = 255;

/// The scene's map: the team's first spot and two more points (so a bought harvester has a free one: the map's points
/// are the cap), and three buildings with a core.
const POINTS: [PointSetup; 3] = [
    PointSetup {
        richness_percent: 100,
        first_spot_of: Some(TEAM),
    },
    PointSetup {
        richness_percent: 100,
        first_spot_of: None,
    },
    PointSetup {
        richness_percent: 100,
        first_spot_of: None,
    },
];
const BUILDINGS: [BuildingSetup; 3] = [BuildingSetup { team: TEAM }; 3];

/// Why the scene could not start: the rules refused the tuning table or the map.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SceneError {
    Tuning(TuningError),
    Setup(SetupError),
}

impl SceneError {
    /// The reason in plain words, for the Worker's error.
    #[must_use]
    pub fn message(&self) -> String {
        match self {
            Self::Tuning(error) => format!("the rules refuse the tuning table: {error:?}"),
            Self::Setup(error) => format!("the rules refuse the scene's map: {error:?}"),
        }
    }
}

/// The scene: the rules' economy on the fixed map, the test bench, where the viewer stands and whether he holds the
/// action key, and what the viewer saw in the last `step` call. Its members take the page's numbers as `u32`: the glue
/// hands a number over as it is and the WebAssembly reads it as a 32-bit integer (the JS API's ToInt32, read unsigned),
/// so a fraction drops toward 0, 2^32 + i reads i, -1 reads 2^32 - 1 and NaN reads 0; from 0 to 2^32 - 1, a number out
/// of range is no place or nothing. The host's guard sends only whole numbers in range (view.ts).
#[wasm_bindgen]
pub struct Scene {
    economy: Economy,
    tuning: CheckedTuning<'static>,
    bench: Bench,
    place: u8,
    buying: bool,
    holding: bool,
    refusal: u8,
    /// The viewer's events of the last `step` call, as codes and amounts.
    seen: Vec<(u8, u32)>,
    /// One tick's inputs and events, kept to be reused.
    inputs: Vec<Input>,
    events: Vec<Stamped>,
}

impl Scene {
    /// The scene after the match's first tick, in which the viewer and his teammate join: `tick` starts at 1 and each
    /// wallet holds the table's start credits.
    ///
    /// # Errors
    /// A tuning table the rules refuse, or a map they cannot start from. Neither can happen with the table and the map
    /// above; the native tests hold that.
    pub fn create() -> Result<Self, SceneError> {
        let tuning = EconomyTuning::PLACEHOLDER
            .check()
            .map_err(SceneError::Tuning)?;
        let mut economy = Economy::new(&EconomySetup {
            teams: 1,
            points: &POINTS,
            buildings: &BUILDINGS,
        })
        .map_err(SceneError::Setup)?;
        let free = economy
            .free_harvester(TEAM)
            .ok_or(SceneError::Setup(SetupError::Teams))?;
        let mut events = Vec::new();
        let mut join = [
            Input::Joined {
                player: VIEWER,
                team: TEAM,
            },
            Input::Joined {
                player: TEAMMATE,
                team: TEAM,
            },
        ];
        economy.step(&tuning, &mut join, &mut events);
        events.clear();
        Ok(Self {
            economy,
            tuning,
            bench: Bench::new(free),
            place: PLACE_YARD,
            buying: false,
            holding: false,
            refusal: REFUSED_NONE,
            seen: Vec::new(),
            inputs: Vec::new(),
            events,
        })
    }
}

#[wasm_bindgen]
impl Scene {
    /// Starts the scene (`Scene::create`).
    ///
    /// # Errors
    /// As `Scene::create`, as a JavaScript `Error` with the reason in plain words.
    #[wasm_bindgen(constructor)]
    pub fn new() -> Result<Scene, JsError> {
        Self::create().map_err(|error| JsError::new(&error.message()))
    }

    /// Takes `ticks` steps of the match, at most `MAX_STEP_TICKS`. Each tick sends what the rules need that tick: where
    /// the viewer stands (zones last one tick), his buy once, his hold while he holds at a core, and the bench's
    /// harvesters' arrivals, runs and unloads and its repair bots' ticks; the bench then reads what the rules said, and
    /// the viewer's events are kept. Returns the steps taken.
    pub fn step(&mut self, ticks: u32) -> u32 {
        self.seen.clear();
        let taken = ticks.min(MAX_STEP_TICKS);
        for _ in 0..taken {
            self.inputs.clear();
            if self.place == PLACE_TERMINAL {
                self.inputs.push(Input::Presence {
                    player: VIEWER,
                    zone: ZoneId::BuyTerminal(TEAM),
                });
            }
            if let Some(building) = core_at(self.place) {
                self.inputs.push(Input::Presence {
                    player: VIEWER,
                    zone: ZoneId::BuildingCore(building),
                });
                // The main line sends a hold only at a core: held anywhere else, the key sends nothing.
                if self.holding {
                    let action = HoldAction::BuildBot(building);
                    // A hold the rules did not carry from the tick before starts afresh (`economy.rs:1243-1250`), so
                    // the last hold's refusal is not this one's.
                    let carried = self.economy.hold_progress(&self.tuning, VIEWER);
                    if carried.is_none_or(|seen| seen.value.action != action) {
                        self.refusal = REFUSED_NONE;
                    }
                    self.inputs.push(Input::Hold {
                        player: VIEWER,
                        action,
                    });
                }
            }
            if std::mem::take(&mut self.buying) {
                self.inputs.push(Input::BuyHarvester { player: VIEWER });
            }
            self.bench.inputs(&mut self.inputs);
            self.events.clear();
            self.economy
                .step(&self.tuning, &mut self.inputs, &mut self.events);
            self.bench.took(&self.events);
            for stamped in &self.events {
                if let Event::Refused { player, why, .. } = stamped.event
                    && player == VIEWER
                {
                    self.refusal = refusal_code(why);
                }
                if let Some(seen) = code(stamped) {
                    self.seen.push(seen);
                }
            }
        }
        taken
    }

    /// The rules' clock: the steps taken since the match started.
    pub fn tick(&self) -> u32 {
        self.economy.tick()
    }

    /// The viewer's money, as his HUD shows it (`Hud::wallet`).
    pub fn wallet(&self) -> u32 {
        self.economy.hud(VIEWER).map_or(0, |seen| seen.value.wallet)
    }

    /// The rules' ticks per second, for the host's clock.
    pub fn tick_hz(&self) -> u32 {
        TICK_HZ
    }

    /// The table's start credits, so a test reads the number instead of writing it.
    pub fn start_credits(&self) -> u32 {
        self.tuning.start_credits
    }

    /// What the silo pays each player at the end of each of its periods (the table's number).
    pub fn silo_credits(&self) -> u32 {
        self.tuning.silo_credits
    }

    /// The silo's period in whole ticks (the table's period, in time units, over a tick's units).
    pub fn silo_period_ticks(&self) -> u32 {
        self.tuning.silo_period / UNITS_PER_TICK
    }

    /// A full run's pay per player before depletion and richness (the table's number).
    pub fn run_credits(&self) -> u32 {
        self.tuning.run_credits
    }

    /// Where the viewer stands from the next tick on: `PLACE_TERMINAL` is the zone a buy needs, and each `PLACE_CORE_*`
    /// a building's core, the zone a hold needs; any other number, 256 and up included, stands him in no zone (kept as
    /// `u8::MAX`, which names no place).
    pub fn stand(&mut self, place: u32) {
        self.place = u8::try_from(place).unwrap_or(u8::MAX);
    }

    /// The viewer buys a harvester at the next tick; the rules take it or refuse it (`refusal`).
    pub fn buy_harvester(&mut self) {
        self.buying = true;
        self.refusal = REFUSED_NONE;
    }

    /// The viewer holds the action key from the next tick on (`true`), or lets it go. At a building's core the hold
    /// builds a repair bot alone when it has lasted the table's `hold_build_bot`, or is refused then (`refusal`); then it
    /// waits silently for the key to be let go (his HOLD-REPEAT (a)). The rules end a hold only on a tick without it, so
    /// letting go and holding again with no step between is still the same hold.
    pub fn hold(&mut self, on: bool) {
        self.holding = on;
    }

    /// The scripted stand-in for the main line's damage, a test bench (his Advisor's ECON-HEALTH (a)): building
    /// `building`'s health falls by `amount`, held at 0, and the rules hear nothing of it. Nothing past the last building.
    pub fn damage(&mut self, building: u32, amount: u32) {
        if let Ok(site) = usize::try_from(building) {
            self.bench.damage(site, amount);
        }
    }

    /// What the team's next harvester costs, by the rules' price list (`Harvesters::next_price`).
    pub fn next_price(&self) -> u32 {
        self.economy
            .harvesters(&self.tuning, TEAM)
            .map_or(u32::MAX, |seen| seen.value.next_price)
    }

    /// Whether the map has no point left for a bought harvester (`Harvesters::map_full`).
    pub fn map_full(&self) -> bool {
        self.economy
            .harvesters(&self.tuning, TEAM)
            .is_none_or(|seen| seen.value.map_full)
    }

    /// Why the rules refused the viewer's last buy or hold (`REFUSED_*`): `REFUSED_NONE` once they took it, or until
    /// they answer. A new buy clears it, and so does a hold the rules start afresh: after a tick without one, or at
    /// another core.
    pub fn refusal(&self) -> u8 {
        self.refusal
    }

    /// How far the viewer's hold has come, in thousandths of the table's time: 0 with no hold, and once it acted or was
    /// refused (it waits for the key to be let go).
    pub fn hold_progress(&self) -> u32 {
        self.economy
            .hold_progress(&self.tuning, VIEWER)
            .filter(|seen| !seen.value.done)
            .and_then(|seen| {
                (u64::from(seen.value.held) * 1_000).checked_div(u64::from(seen.value.needed))
            })
            .and_then(|thousandths| u32::try_from(thousandths).ok())
            .unwrap_or(0)
    }

    /// The price of a repair bot (the table's number).
    pub fn repair_bot_price(&self) -> u32 {
        self.tuning.repair_bot_price
    }

    /// A bot's pay per repair tick, in percent of a player's (the table's number).
    pub fn bot_repair_percent(&self) -> u8 {
        self.tuning.bot_repair_percent
    }

    /// The most repair bots a building's core holds (the table's number).
    pub fn bots_per_building(&self) -> u8 {
        self.tuning.bots_per_building
    }

    /// How many buildings the map has, each with a core.
    pub fn building_count(&self) -> u8 {
        u8::try_from(BUILDINGS.len()).unwrap_or(u8::MAX)
    }

    /// A building's full health, the bench's number.
    pub fn building_max(&self) -> u32 {
        bench::HEALTH
    }

    /// Building `i`'s health on the bench; 0 for a building the map lacks.
    pub fn building_health(&self, i: u32) -> u32 {
        usize::try_from(i)
            .ok()
            .and_then(|i| self.bench.health(i))
            .unwrap_or(0)
    }

    /// How many repair bots work at building `i`'s core, as its team sees it (`bots_at`); 0 for a building the map lacks.
    pub fn building_bots(&self, i: u32) -> u8 {
        u8::try_from(i)
            .ok()
            .and_then(|i| self.economy.bots_at(BuildingId(i)))
            .map_or(0, |seen| seen.value)
    }

    /// How many harvesters the team has on the bench: the free one first, then each bought one in the order bought.
    pub fn harvester_count(&self) -> u8 {
        u8::try_from(self.bench.count()).unwrap_or(u8::MAX)
    }

    /// Where harvester `i` is, east of the map's origin, in centimetres; 0 for a harvester the team lacks.
    pub fn harvester_x(&self, i: u32) -> i32 {
        self.bench.at(index(i)).map_or(0, |at| at.x)
    }

    /// Where harvester `i` is, north of the map's origin, in centimetres; 0 for a harvester the team lacks.
    pub fn harvester_y(&self, i: u32) -> i32 {
        self.bench.at(index(i)).map_or(0, |at| at.y)
    }

    /// Whether harvester `i` is the team's free one (`HarvesterView::free`); false for a harvester the team lacks.
    pub fn harvester_free(&self, i: u32) -> bool {
        self.bench
            .id(index(i))
            .and_then(|id| self.economy.harvester(id))
            .is_some_and(|seen| seen.value.free)
    }

    /// How many events the viewer saw in the last `step` call (his own, his team's and everyone's).
    pub fn event_count(&self) -> u16 {
        u16::try_from(self.seen.len()).unwrap_or(u16::MAX)
    }

    /// What event `i` of the last `step` call is (`EVENT_*`); `EVENT_OTHER` past the last.
    pub fn event_kind(&self, i: u32) -> u8 {
        self.seen.get(index(i)).map_or(EVENT_OTHER, |seen| seen.0)
    }

    /// The credits of event `i` of the last `step` call; 0 for an event without an amount, or past the last.
    pub fn event_credits(&self, i: u32) -> u32 {
        self.seen.get(index(i)).map_or(0, |seen| seen.1)
    }

    /// Where place `place` is (`PLACE_*`), east of the map's origin, in centimetres; 0 for a number that names none.
    pub fn place_x(&self, place: u32) -> i32 {
        u8::try_from(place)
            .ok()
            .and_then(bench::place)
            .map_or(0, |at| at.x)
    }

    /// Where place `place` is (`PLACE_*`), north of the map's origin, in centimetres; 0 for a number that names none.
    pub fn place_y(&self, place: u32) -> i32 {
        u8::try_from(place)
            .ok()
            .and_then(bench::place)
            .map_or(0, |at| at.y)
    }

    /// How many points the map has.
    pub fn point_count(&self) -> u8 {
        u8::try_from(POINTS.len()).unwrap_or(u8::MAX)
    }

    /// Where point `i` is, east of the map's origin, in centimetres; 0 for a point the map lacks.
    pub fn point_x(&self, i: u32) -> i32 {
        bench::POINTS_AT.get(index(i)).map_or(0, |at| at.x)
    }

    /// Where point `i` is, north of the map's origin, in centimetres; 0 for a point the map lacks.
    pub fn point_y(&self, i: u32) -> i32 {
        bench::POINTS_AT.get(index(i)).map_or(0, |at| at.y)
    }
}

/// An event as the viewer sees it, a code and an amount: his own (`Owner`), his team's and everyone's. Holograms' events
/// (`Spatial`) never happen here (the scene sends no team buy and no chip-in), and an input the rules ignored is the
/// server's alone. A kind the scene does not show is `EVENT_OTHER`, so a new kind of event in the rules lands there.
fn code(stamped: &Stamped) -> Option<(u8, u32)> {
    let seen = match stamped.visibility {
        Visibility::Owner(player) => player == VIEWER,
        Visibility::Team(team) => team == TEAM,
        Visibility::Public => true,
        _ => false,
    };
    if !seen {
        return None;
    }
    Some(match stamped.event {
        Event::MoneyMoved {
            way,
            reason,
            credits,
            ..
        } => match (way, reason) {
            (Way::In, Reason::Silo) => (EVENT_SILO, credits),
            (Way::In, Reason::Run) => (EVENT_RUN, credits),
            (Way::In, Reason::BuyerShare) => (EVENT_BUYER_SHARE, credits),
            (Way::In, Reason::RepairShare) => (EVENT_REPAIR_SHARE, credits),
            (Way::Out, Reason::HarvesterBought) => (EVENT_PAID_HARVESTER, credits),
            (Way::Out, Reason::BotBought) => (EVENT_PAID_BOT, credits),
            _ => (EVENT_OTHER, credits),
        },
        Event::RunPaid { per_player, .. } => (EVENT_RUN_PAID, per_player),
        Event::HarvesterBought { price, .. } => (EVENT_HARVESTER_BOUGHT, price),
        Event::RepairBotBuilt { price, .. } => (EVENT_BOT_BUILT, price),
        Event::Refused { .. } => (EVENT_REFUSED, 0),
        _ => (EVENT_OTHER, 0),
    })
}

/// A refusal of the rules as the scene names it. The scene's hold can meet two, at its end: a full core, then a short
/// wallet (`economy.rs:1453-1477`, then `:1325-1332`); the others before them cannot happen here, since every building
/// is the team's and a hold is sent only at the core the viewer stands at.
fn refusal_code(why: Refusal) -> u8 {
    match why {
        Refusal::NoMoney => REFUSED_NO_MONEY,
        Refusal::WrongZone => REFUSED_WRONG_ZONE,
        Refusal::NoFreeSpot => REFUSED_NO_FREE_SPOT,
        Refusal::BuildingFull => REFUSED_BUILDING_FULL,
        _ => REFUSED_OTHER,
    }
}

/// The page's index as the bridge's lists take it: whole on any target with a 32-bit `usize` or wider; past every list
/// otherwise.
fn index(i: u32) -> usize {
    usize::try_from(i).unwrap_or(usize::MAX)
}

/// The building whose core a place is at (`PLACE_CORE_*`, in the map's order); None for a place at no core.
fn core_at(place: u8) -> Option<BuildingId> {
    match place {
        PLACE_CORE_0 => Some(BuildingId(0)),
        PLACE_CORE_1 => Some(BuildingId(1)),
        PLACE_CORE_2 => Some(BuildingId(2)),
        _ => None,
    }
}

#[cfg(test)]
mod tests;
