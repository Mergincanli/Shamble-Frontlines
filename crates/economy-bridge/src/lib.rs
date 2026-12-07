//! The economy scene's bridge (packages/economy-scene; Mustafa's paste of 2026-12-06): the rules of the core loop as
//! they are (`sim::loop_rules`, read only, through their public API) for a page that only development builds hold.
//! The scene's own Worker loads it; the page never names WebAssembly. Nothing here is part of the game: no world
//! state, no hash, no message, and the player's page never loads it (the build's checks refuse its files there).
//!
//! What crosses is plain numbers, one in or one out per call; the WebAssembly imports only its glue's three functions.
//! The rules' numbers come from their one tuning table (`EconomyTuning::PLACEHOLDER`, checked), so the scene shows the
//! game's placeholders and never numbers of its own; when the table moves into a content file (`tuning.rs:6-7`), the
//! scene reads that file, or the placeholder it keeps drifts unseen. What the rules do not hold (where the harvesters
//! drive, how long they gather) is the test bench's (`bench`), every number of it marked as the bench's, not his.

mod bench;

use bench::Bench;
use sim::TICK_HZ;
use sim::loop_rules::economy::{
    BuildingSetup, Economy, EconomySetup, Event, Input, PointSetup, Reason, Refusal, SetupError,
    Stamped, Way,
};
use sim::loop_rules::ids::{PlayerId, TeamId, ZoneId};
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

/// Why the rules refused the viewer's last buy (`refusal`): they did not, or have not answered yet.
pub const REFUSED_NONE: u8 = 0;
/// His wallet holds less than the price.
pub const REFUSED_NO_MONEY: u8 = 1;
/// He is not where the action needs him (a buy: at the terminal).
pub const REFUSED_WRONG_ZONE: u8 = 2;
/// The map has no point left for a bought harvester.
pub const REFUSED_NO_FREE_SPOT: u8 = 3;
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

/// The scene: the rules' economy on the fixed map, the test bench, where the viewer stands, and what the viewer saw in
/// the last `step` call.
#[wasm_bindgen]
pub struct Scene {
    economy: Economy,
    tuning: CheckedTuning<'static>,
    bench: Bench,
    place: u8,
    buying: bool,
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
    /// the viewer stands (zones last one tick), his buy once, and the bench's harvesters' arrivals, runs and unloads;
    /// the bench then reads what the rules said, and the viewer's events are kept. Returns the steps taken.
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

    /// Where the viewer stands from the next tick on: `PLACE_TERMINAL` is the zone a buy needs; any other number stands
    /// him in no zone. wasm-bindgen narrows the page's number to a `u8`, so `stand(257)` acts as `stand(1)`.
    pub fn stand(&mut self, place: u8) {
        self.place = place;
    }

    /// The viewer buys a harvester at the next tick; the rules take it or refuse it (`refusal`).
    pub fn buy_harvester(&mut self) {
        self.buying = true;
        self.refusal = REFUSED_NONE;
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

    /// Why the rules refused the viewer's last buy (`REFUSED_*`): `REFUSED_NONE` once they took it, or until they
    /// answer.
    pub fn refusal(&self) -> u8 {
        self.refusal
    }

    /// How many harvesters the team has on the bench: the free one first, then each bought one in the order bought.
    pub fn harvester_count(&self) -> u8 {
        u8::try_from(self.bench.count()).unwrap_or(u8::MAX)
    }

    /// Where harvester `i` is, east of the map's origin, in centimetres; 0 for a harvester the team lacks.
    pub fn harvester_x(&self, i: u8) -> i32 {
        self.bench.at(usize::from(i)).map_or(0, |at| at.x)
    }

    /// Where harvester `i` is, north of the map's origin, in centimetres; 0 for a harvester the team lacks.
    pub fn harvester_y(&self, i: u8) -> i32 {
        self.bench.at(usize::from(i)).map_or(0, |at| at.y)
    }

    /// Whether harvester `i` is the team's free one (`HarvesterView::free`); false for a harvester the team lacks.
    pub fn harvester_free(&self, i: u8) -> bool {
        self.bench
            .id(usize::from(i))
            .and_then(|id| self.economy.harvester(id))
            .is_some_and(|seen| seen.value.free)
    }

    /// How many events the viewer saw in the last `step` call (his own, his team's and everyone's).
    pub fn event_count(&self) -> u16 {
        u16::try_from(self.seen.len()).unwrap_or(u16::MAX)
    }

    /// What event `i` of the last `step` call is (`EVENT_*`); `EVENT_OTHER` past the last.
    pub fn event_kind(&self, i: u16) -> u8 {
        self.seen
            .get(usize::from(i))
            .map_or(EVENT_OTHER, |seen| seen.0)
    }

    /// The credits of event `i` of the last `step` call; 0 for an event without an amount, or past the last.
    pub fn event_credits(&self, i: u16) -> u32 {
        self.seen.get(usize::from(i)).map_or(0, |seen| seen.1)
    }

    /// Where place `place` is (`PLACE_*`), east of the map's origin, in centimetres; 0 for a number that names none.
    pub fn place_x(&self, place: u8) -> i32 {
        bench::place(place).map_or(0, |at| at.x)
    }

    /// Where place `place` is (`PLACE_*`), north of the map's origin, in centimetres; 0 for a number that names none.
    pub fn place_y(&self, place: u8) -> i32 {
        bench::place(place).map_or(0, |at| at.y)
    }

    /// How many points the map has.
    pub fn point_count(&self) -> u8 {
        u8::try_from(POINTS.len()).unwrap_or(u8::MAX)
    }

    /// Where point `i` is, east of the map's origin, in centimetres; 0 for a point the map lacks.
    pub fn point_x(&self, i: u8) -> i32 {
        bench::POINTS_AT.get(usize::from(i)).map_or(0, |at| at.x)
    }

    /// Where point `i` is, north of the map's origin, in centimetres; 0 for a point the map lacks.
    pub fn point_y(&self, i: u8) -> i32 {
        bench::POINTS_AT.get(usize::from(i)).map_or(0, |at| at.y)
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
            (Way::Out, Reason::HarvesterBought) => (EVENT_PAID_HARVESTER, credits),
            _ => (EVENT_OTHER, credits),
        },
        Event::RunPaid { per_player, .. } => (EVENT_RUN_PAID, per_player),
        Event::HarvesterBought { price, .. } => (EVENT_HARVESTER_BOUGHT, price),
        Event::Refused { .. } => (EVENT_REFUSED, 0),
        _ => (EVENT_OTHER, 0),
    })
}

/// A refusal of the rules as the scene names it.
fn refusal_code(why: Refusal) -> u8 {
    match why {
        Refusal::NoMoney => REFUSED_NO_MONEY,
        Refusal::WrongZone => REFUSED_WRONG_ZONE,
        Refusal::NoFreeSpot => REFUSED_NO_FREE_SPOT,
        _ => REFUSED_OTHER,
    }
}

#[cfg(test)]
mod tests;
