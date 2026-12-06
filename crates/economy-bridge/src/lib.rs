//! The economy scene's bridge (packages/economy-scene; Mustafa's paste of 2026-12-06): the rules of the core loop as
//! they are (`sim::loop_rules`, read only, through their public API) for a page that only development builds hold.
//! The scene's own Worker loads it; the page never names WebAssembly. Nothing here is part of the game: no world
//! state, no hash, no message, and the player's page never loads it (the build's checks refuse its files there).
//!
//! What crosses is plain numbers, one in or one out per call; the WebAssembly imports only its glue's three functions.
//! The rules' numbers come from their one tuning table (`EconomyTuning::PLACEHOLDER`, checked), so the scene shows the
//! game's placeholders and never numbers of its own. This first step holds the fixed map, the viewer and the clock; the
//! test bench (the harvester's route, the buildings' health) and the buy menu's calls come with the scene's next step.

use sim::TICK_HZ;
use sim::loop_rules::economy::{
    BuildingSetup, Economy, EconomySetup, Input, PointSetup, SetupError, Stamped,
};
use sim::loop_rules::ids::{PlayerId, TeamId};
use sim::loop_rules::tuning::{CheckedTuning, EconomyTuning, TuningError};
use sim::time::UNITS_PER_TICK;
use wasm_bindgen::prelude::*;

/// The scene's one team.
pub const TEAM: TeamId = TeamId(0);

/// The player whose money the page shows.
pub const VIEWER: PlayerId = PlayerId(0);

/// The most ticks one `step` call takes: a minute of the match, so a wrong number from the page cannot hold the Worker.
pub const MAX_STEP_TICKS: u32 = 60 * TICK_HZ;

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

/// The scene: the rules' economy on the fixed map, and the events of the last `step` call.
#[wasm_bindgen]
pub struct Scene {
    economy: Economy,
    tuning: CheckedTuning<'static>,
    events: Vec<Stamped>,
}

impl Scene {
    /// The scene after the match's first tick, in which the viewer joins: `tick` starts at 1 and the wallet holds the
    /// table's start credits.
    ///
    /// # Errors
    /// A tuning table the rules refuse, or a map they cannot start from. Neither can happen with the table and the map
    /// above; the native tests hold that.
    pub fn create() -> Result<Self, SceneError> {
        let tuning = EconomyTuning::PLACEHOLDER
            .check()
            .map_err(SceneError::Tuning)?;
        let economy = Economy::new(&EconomySetup {
            teams: 1,
            points: &POINTS,
            buildings: &BUILDINGS,
        })
        .map_err(SceneError::Setup)?;
        let mut scene = Self {
            economy,
            tuning,
            events: Vec::new(),
        };
        let mut join = [Input::Joined {
            player: VIEWER,
            team: TEAM,
        }];
        scene
            .economy
            .step(&scene.tuning, &mut join, &mut scene.events);
        Ok(scene)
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

    /// Takes `ticks` steps of the match, at most `MAX_STEP_TICKS`, with no input of a player: the rules' own timers
    /// run (the silo pays). Returns the steps taken.
    pub fn step(&mut self, ticks: u32) -> u32 {
        self.events.clear();
        let taken = ticks.min(MAX_STEP_TICKS);
        for _ in 0..taken {
            self.economy.step(&self.tuning, &mut [], &mut self.events);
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
}

#[cfg(test)]
mod tests {
    use super::*;

    fn scene() -> Scene {
        Scene::create().expect("the rules take the fixed table and map")
    }

    #[test]
    fn the_viewer_starts_with_the_tables_start_credits() {
        let scene = scene();
        assert_eq!(scene.tick(), 1);
        assert_eq!(
            scene.start_credits(),
            EconomyTuning::PLACEHOLDER.start_credits
        );
        assert_eq!(scene.wallet(), scene.start_credits());
        assert!(scene.wallet() > 0);
    }

    #[test]
    fn a_step_moves_the_clock_by_the_ticks_taken() {
        let mut scene = scene();
        assert_eq!(scene.step(5), 5);
        assert_eq!(scene.tick(), 6);
        assert_eq!(scene.step(0), 0);
        assert_eq!(scene.tick(), 6);
    }

    #[test]
    fn one_call_takes_at_most_a_minute_of_ticks() {
        let mut scene = scene();
        assert_eq!(scene.step(u32::MAX), MAX_STEP_TICKS);
        assert_eq!(scene.tick(), 1 + MAX_STEP_TICKS);
    }

    #[test]
    fn the_reads_are_the_tables_numbers() {
        let tuning = EconomyTuning::PLACEHOLDER;
        let scene = scene();
        assert_eq!(scene.tick_hz(), TICK_HZ);
        assert_eq!(scene.silo_credits(), tuning.silo_credits);
        // A whole number of ticks, so the period read is the table's period and the test below lands on its end.
        assert_eq!(tuning.silo_period % UNITS_PER_TICK, 0);
        assert_eq!(
            scene.silo_period_ticks(),
            tuning.silo_period / UNITS_PER_TICK
        );
        assert!(scene.silo_credits() > 0 && scene.silo_period_ticks() > 1);
    }

    /// Money moves by the rules' own timer: the silo pays the viewer its credits when the clock reaches the end of a
    /// period, and not a tick before.
    #[test]
    fn the_silo_pays_the_viewer_at_the_end_of_its_period() {
        let mut scene = scene();
        let period = scene.silo_period_ticks();
        scene.step(period - scene.tick() - 1);
        assert_eq!(scene.wallet(), scene.start_credits());
        scene.step(1);
        assert_eq!(scene.tick(), period);
        assert_eq!(scene.wallet(), scene.start_credits() + scene.silo_credits());
    }
}
