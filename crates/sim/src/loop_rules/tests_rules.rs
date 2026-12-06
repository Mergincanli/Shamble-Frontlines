#![cfg(test)]
//! Each rule of the economy with exact numbers, on the placeholder table unless a test says otherwise. The main line's
//! events (a harvester loaded, unloaded or destroyed, a repair tick, a bot or a hologram destroyed) and its reading of
//! where a player stands and aims are played by the tests as scripted stand-ins (Mustafa's item 7).

use super::economy::{
    BuildingSetup, Economy, EconomySetup, Event, HoldAction, HologramEnd, Input,
    MAX_PLAYER_RECORDS, PointSetup, Reason, Refusal, SetupError, Stamped, Way, harvester_place,
};
use super::ids::{
    BuildingId, HarvesterId, PlaceholderId, PlayerId, PointId, RepairBotId, TeamId, ZoneId,
};
use super::tuning::{CheckedTuning, EconomyTuning, TuningError};
use crate::time::UNITS_PER_SECOND;

pub(super) const T0: TeamId = TeamId(0);
pub(super) const T1: TeamId = TeamId(1);
pub(super) const T2: TeamId = TeamId(2);

const fn point(richness_percent: u16, first_spot_of: Option<TeamId>) -> PointSetup {
    PointSetup {
        richness_percent,
        first_spot_of,
    }
}

/// Three normal points, a richer one, and each team's first spot.
pub(super) const POINTS: [PointSetup; 7] = [
    point(100, None),
    point(100, None),
    point(100, None),
    point(150, None),
    point(100, Some(T0)),
    point(100, Some(T1)),
    point(100, Some(T2)),
];
pub(super) const BUILDINGS: [BuildingSetup; 3] = [
    BuildingSetup { team: T0 },
    BuildingSetup { team: T1 },
    BuildingSetup { team: T2 },
];
pub(super) const SETUP: EconomySetup<'static> = EconomySetup {
    teams: 3,
    points: &POINTS,
    buildings: &BUILDINGS,
};

/// Two teams: four normal points and each team's first spot.
const TWO_POINTS: [PointSetup; 6] = [
    point(100, None),
    point(100, None),
    point(100, None),
    point(100, None),
    point(100, Some(T0)),
    point(100, Some(T1)),
];
const TWO_BUILDINGS: [BuildingSetup; 2] = [BuildingSetup { team: T0 }, BuildingSetup { team: T1 }];
/// A match of two teams, for a rule the number of teams changes (OVERCAP's bound).
const TWO_TEAMS: EconomySetup<'static> = EconomySetup {
    teams: 2,
    points: &TWO_POINTS,
    buildings: &TWO_BUILDINGS,
};

pub(super) const P0: PointId = PointId(0);
pub(super) const P1: PointId = PointId(1);
const RICH: PointId = PointId(3);
pub(super) const F0: PointId = PointId(4);
pub(super) const HOME: BuildingId = BuildingId(0);

/// Ticks in a second at the build's rate; a hold of 3 s is 90 of them.
pub(super) const SECOND: u32 = crate::TICK_HZ;
pub(super) const HOLD: u32 = 3 * SECOND;

pub(super) struct Match<'t> {
    pub(super) economy: Economy,
    pub(super) tuning: CheckedTuning<'t>,
}

impl<'t> Match<'t> {
    pub(super) fn new(tuning: EconomyTuning<'t>) -> Self {
        Self::on(&SETUP, tuning)
    }

    pub(super) fn on(setup: &EconomySetup<'_>, tuning: EconomyTuning<'t>) -> Self {
        Self {
            economy: Economy::new(setup).expect("a setup that passes"),
            tuning: tuning.check().expect("a table that passes"),
        }
    }

    /// One tick with these inputs; its events.
    pub(super) fn tick(&mut self, inputs: &[Input]) -> Vec<Stamped> {
        let mut inputs = inputs.to_vec();
        let mut events = Vec::new();
        self.economy.step(&self.tuning, &mut inputs, &mut events);
        events
    }

    /// `count` ticks with no input; their events.
    pub(super) fn idle(&mut self, count: u32) -> Vec<Stamped> {
        (0..count).flat_map(|_| self.tick(&[])).collect()
    }

    /// `count` ticks of `player` holding `action` at `building`'s core; their events.
    pub(super) fn hold(
        &mut self,
        player: PlayerId,
        action: HoldAction,
        count: u32,
    ) -> Vec<Stamped> {
        let building = match action {
            HoldAction::BuildBot(building) | HoldAction::TeamBuy(building) => building,
            HoldAction::ChipIn(placeholder) => {
                BuildingId(u8::try_from(placeholder.slot / 4).expect("small"))
            }
        };
        let inputs = [
            Input::Presence {
                player,
                zone: ZoneId::BuildingCore(building),
            },
            Input::Hold { player, action },
        ];
        (0..count).flat_map(|_| self.tick(&inputs)).collect()
    }

    pub(super) fn wallet(&self, player: PlayerId) -> u32 {
        self.economy
            .hud(player)
            .expect("a player in the match")
            .value
            .wallet
    }
}

pub(super) const A: PlayerId = PlayerId(1);
pub(super) const B: PlayerId = PlayerId(2);
pub(super) const C: PlayerId = PlayerId(3);
pub(super) const ENEMY: PlayerId = PlayerId(40);

pub(super) fn no_silo() -> EconomyTuning<'static> {
    EconomyTuning {
        silo_credits: 0,
        ..EconomyTuning::PLACEHOLDER
    }
}

/// A price of 10 for every bought harvester, so a test can buy one with its start money.
pub(super) const TEN: [u32; 1] = [10];

pub(super) fn cheap() -> EconomyTuning<'static> {
    EconomyTuning {
        harvester_prices: &TEN,
        harvester_price_step: 0,
        ..no_silo()
    }
}

/// A match on `tuning` with A, B and C on team 0 and ENEMY on team 1.
pub(super) fn four_players(tuning: EconomyTuning<'static>) -> Match<'static> {
    let mut game = Match::new(tuning);
    game.tick(&[
        Input::Joined {
            player: A,
            team: T0,
        },
        Input::Joined {
            player: B,
            team: T0,
        },
        Input::Joined {
            player: C,
            team: T0,
        },
        Input::Joined {
            player: ENEMY,
            team: T1,
        },
    ]);
    game
}

pub(super) fn free(game: &Match<'_>, team: TeamId) -> HarvesterId {
    game.economy
        .free_harvester(team)
        .expect("a team of the match")
}

pub(super) fn placed(harvester: HarvesterId, point: PointId, driver: PlayerId) -> Input {
    Input::HarvesterPlaced {
        harvester,
        point,
        driver: Some(driver),
    }
}

/// Places a harvester on a point: A drives a bought one; the free one drives itself (his PARK-FREE of 2026-12-01).
pub(super) fn drive(harvester: HarvesterId, point: PointId) -> Input {
    let driver = (harvester_place(harvester).1 != 0).then_some(A);
    Input::HarvesterPlaced {
        harvester,
        point,
        driver,
    }
}

/// Places a harvester (`drive`), loads it and unloads the run in three ticks; the unload's events.
pub(super) fn run(game: &mut Match<'_>, harvester: HarvesterId, point: PointId) -> Vec<Stamped> {
    game.tick(&[drive(harvester, point)]);
    game.tick(&[Input::HarvesterLoaded { harvester }]);
    game.tick(&[Input::HarvesterDeposited { harvester }])
}

pub(super) fn money_in(events: &[Stamped], player: PlayerId, reason: Reason) -> u32 {
    events
        .iter()
        .map(|stamped| match stamped.event {
            Event::MoneyMoved {
                player: who,
                credits,
                way: Way::In,
                reason: why,
                ..
            } if who == player && why == reason => credits,
            _ => 0,
        })
        .sum()
}

pub(super) fn refusal(events: &[Stamped]) -> Option<Refusal> {
    events.iter().find_map(|stamped| match stamped.event {
        Event::Refused { why, .. } | Event::Ignored { why, .. } => Some(why),
        _ => None,
    })
}

pub(super) fn has(events: &[Stamped], event: Event) -> bool {
    events.iter().any(|stamped| stamped.event == event)
}

fn at_terminal(player: PlayerId) -> Input {
    Input::Presence {
        player,
        zone: ZoneId::BuyTerminal(T0),
    }
}

/// The harvester a tick's events say was bought.
fn bought(events: &[Stamped]) -> HarvesterId {
    events
        .iter()
        .find_map(|stamped| match stamped.event {
            Event::HarvesterBought { harvester, .. } => Some(harvester),
            _ => None,
        })
        .unwrap_or_else(|| panic!("nothing bought: {events:?}"))
}

/// The hologram a tick's events say was placed.
pub(super) fn hologram(events: &[Stamped]) -> PlaceholderId {
    events
        .iter()
        .find_map(|stamped| match stamped.event {
            Event::PlaceholderPlaced { placeholder, .. } => Some(placeholder),
            _ => None,
        })
        .unwrap_or_else(|| panic!("no hologram: {events:?}"))
}

/// The bot a tick's events say was built.
pub(super) fn built(events: &[Stamped]) -> RepairBotId {
    events
        .iter()
        .find_map(|stamped| match stamped.event {
            Event::RepairBotBuilt { bot, .. } => Some(bot),
            _ => None,
        })
        .unwrap_or_else(|| panic!("no bot: {events:?}"))
}

/// Gives every player of team 0 `runs` full runs' pay: its free harvester's runs from its first spot (the only point
/// it works), which it then keeps working.
pub(super) fn earn(game: &mut Match<'_>, runs: u32) {
    let harvester = free(game, T0);
    for _ in 0..runs {
        run(game, harvester, F0);
    }
}

/// A puts in 250 and B 50 for a bot at the home core: A's team hologram (50) and four chip-ins, then B's one.
pub(super) fn bot_of_250_and_50(game: &mut Match<'_>) -> RepairBotId {
    let placeholder = hologram(&game.hold(A, HoldAction::TeamBuy(HOME), HOLD));
    for _ in 0..4 {
        game.hold(A, HoldAction::ChipIn(placeholder), HOLD);
        game.tick(&[]);
    }
    built(&game.hold(B, HoldAction::ChipIn(placeholder), HOLD))
}

#[test]
fn a_player_starts_with_300_at_his_first_join() {
    let mut game = Match::new(no_silo());
    let events = game.tick(&[Input::Joined {
        player: A,
        team: T0,
    }]);
    assert_eq!(game.wallet(A), 300);
    assert_eq!(money_in(&events, A, Reason::Start), 300);
}

#[test]
fn the_silo_pays_each_present_player_3_every_2_seconds() {
    let mut game = four_players(EconomyTuning::PLACEHOLDER);
    // The joining tick counts: 60 ticks make the first 2 s.
    game.idle(2 * SECOND - 1);
    assert_eq!(
        [game.wallet(A), game.wallet(B), game.wallet(ENEMY)],
        [303, 303, 303]
    );
    game.idle(28 * SECOND);
    assert_eq!(game.wallet(A), 300 + 45);
}

#[test]
fn the_silo_carries_what_is_left_of_a_period() {
    // 250 units a period against 100 a tick: paid when 300, 500, 800 and 1,000 units have passed.
    let tuning = EconomyTuning {
        silo_period: 250,
        silo_credits: 1,
        ..EconomyTuning::PLACEHOLDER
    };
    let mut game = Match::new(tuning);
    game.tick(&[Input::Joined {
        player: A,
        team: T0,
    }]);
    game.idle(9);
    assert_eq!(game.wallet(A), 304);
}

#[test]
fn a_run_pays_500_to_each_player_of_the_team_at_the_unload_and_one_who_left_by_the_switch() {
    // His AWAY-ALL (a) of 2026-12-01: all income keeps flowing to an away player's slot, behind one switch.
    for (switch, away) in [(true, 800), (false, 300)] {
        let tuning = EconomyTuning {
            pay_away: switch,
            ..no_silo()
        };
        let mut game = four_players(tuning);
        game.tick(&[Input::Left { player: C }]);
        let harvester = free(&game, T0);
        let events = run(&mut game, harvester, F0);
        assert_eq!(
            [
                game.wallet(A),
                game.wallet(B),
                game.wallet(C),
                game.wallet(ENEMY)
            ],
            [800, 800, away, 300]
        );
        assert!(has(
            &events,
            Event::RunPaid {
                team: T0,
                harvester,
                free: true,
                per_player: 500
            }
        ));
    }
}

#[test]
fn the_silo_pays_a_player_who_left_by_the_switch() {
    for (switch, away) in [(true, 303), (false, 300)] {
        let tuning = EconomyTuning {
            pay_away: switch,
            ..EconomyTuning::PLACEHOLDER
        };
        let mut game = four_players(tuning);
        game.tick(&[Input::Left { player: C }]);
        game.idle(2 * SECOND - 2);
        assert_eq!([game.wallet(A), game.wallet(C)], [303, away]);
    }
}

#[test]
fn a_point_pays_20_full_runs_then_its_floor_and_never_nothing() {
    let mut game = four_players(no_silo());
    let harvester = free(&game, T0);
    game.tick(&[drive(harvester, F0)]);
    let mut pays = Vec::new();
    for _ in 0..1_000 {
        game.tick(&[Input::HarvesterLoaded { harvester }]);
        let events = game.tick(&[Input::HarvesterDeposited { harvester }]);
        pays.push(money_in(&events, A, Reason::Run));
    }
    assert!(
        pays[..20].iter().all(|pay| *pay == 500),
        "{:?}",
        &pays[..20]
    );
    assert_eq!(
        pays[..20].iter().sum::<u32>(),
        10_000,
        "his 10,000 per player"
    );
    assert!(pays[20..].iter().all(|pay| *pay == 75));
}

#[test]
fn a_run_lost_with_its_harvester_does_not_use_up_the_point() {
    const HALVING: [u8; 2] = [100, 50];
    let tuning = EconomyTuning {
        depletion_percent: &HALVING,
        ..no_silo()
    };
    let mut game = four_players(EconomyTuning {
        harvester_prices: &TEN,
        ..tuning
    });
    let lost = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    game.tick(&[placed(lost, P0, A)]);
    game.tick(&[Input::HarvesterLoaded { harvester: lost }]);
    game.tick(&[Input::HarvesterDestroyed { harvester: lost }]);
    // Another on the same point finds its first run still there: a run counts at the unload.
    let other = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    let events = run(&mut game, other, P0);
    assert_eq!(money_in(&events, B, Reason::Run), 500);
}

#[test]
fn a_depleted_point_refills_one_run_a_period_when_the_dial_is_on() {
    let tuning = EconomyTuning {
        refill_period: 10 * UNITS_PER_SECOND,
        ..no_silo()
    };
    let mut game = four_players(tuning);
    let harvester = free(&game, T0);
    for _ in 0..22 {
        run(&mut game, harvester, F0);
    }
    assert_eq!(
        game.economy
            .point_next_run(&game.tuning, F0)
            .map(|seen| seen.value),
        Some(75)
    );
    // The joining tick and 66 ticks of runs passed; 30 s in all make 3 periods: 3 runs back, 19 still paid.
    game.idle(30 * SECOND - 67);
    assert_eq!(
        game.economy
            .point_next_run(&game.tuning, F0)
            .map(|seen| seen.value),
        Some(500)
    );
}

#[test]
fn a_richer_point_pays_its_share_more() {
    let mut game = four_players(cheap());
    let harvester = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    let events = run(&mut game, harvester, RICH);
    assert_eq!(money_in(&events, B, Reason::Run), 750);
}

#[test]
fn a_harvester_destroyed_before_it_unloads_pays_nothing_for_that_run() {
    let mut game = four_players(no_silo());
    let harvester = free(&game, T0);
    game.tick(&[drive(harvester, F0)]);
    game.tick(&[Input::HarvesterLoaded { harvester }]);
    game.tick(&[Input::HarvesterDestroyed { harvester }]);
    let events = game.tick(&[Input::HarvesterDeposited { harvester }]);
    assert_eq!(refusal(&events), Some(Refusal::UnknownId));
    assert_eq!(game.wallet(A), 300);
}

#[test]
fn the_free_harvester_comes_back_free_after_60_seconds_to_its_first_spot() {
    let mut game = four_players(no_silo());
    let first = free(&game, T0);
    let events = game.tick(&[Input::HarvesterDestroyed { harvester: first }]);
    assert!(has(
        &events,
        Event::HarvesterLost {
            team: T0,
            harvester: first,
            free: true,
            returns_in: Some(60 * UNITS_PER_SECOND)
        }
    ));
    assert!(has(
        &events,
        Event::FirstSpotOpened {
            point: F0,
            team: T0
        }
    ));
    // The destroying tick counts down too: 1,799 more ticks bring it back.
    assert!(game.idle(60 * SECOND - 2).is_empty());
    let back = game.idle(1);
    let second = HarvesterId {
        slot: first.slot,
        generation: first.generation + 1,
    };
    let returned = Event::HarvesterReturned {
        team: T0,
        harvester: second,
        spot: F0,
    };
    assert_eq!(
        back.iter().map(|stamped| stamped.event).collect::<Vec<_>>(),
        [returned]
    );
    assert_eq!(game.economy.free_harvester(T0), Some(second));
    assert_eq!(game.wallet(A), 300, "the return is free");
    // It drives itself there: no driver.
    let events = game.tick(&[Input::HarvesterPlaced {
        harvester: second,
        point: F0,
        driver: None,
    }]);
    assert!(has(
        &events,
        Event::PointHeld {
            point: F0,
            team: T0,
            harvester: second,
            free: true
        }
    ));
}

/// ENEMY buys a harvester at his team's terminal.
fn enemy_buys(game: &mut Match<'_>) -> HarvesterId {
    bought(&game.tick(&[
        Input::Presence {
            player: ENEMY,
            zone: ZoneId::BuyTerminal(T1),
        },
        Input::BuyHarvester { player: ENEMY },
    ]))
}

#[test]
fn the_free_harvester_waits_while_its_spot_is_held_and_comes_back_when_it_frees() {
    let mut game = four_players(cheap());
    let ours = free(&game, T0);
    let theirs = enemy_buys(&mut game);
    game.tick(&[drive(ours, F0)]);
    game.tick(&[Input::HarvesterDestroyed { harvester: ours }]);
    // Opened now: the enemy's bought harvester takes our first spot (his COST (b) of 2026-11-30).
    let events = game.tick(&[placed(theirs, F0, ENEMY)]);
    assert!(has(
        &events,
        Event::PointHeld {
            point: F0,
            team: T1,
            harvester: theirs,
            free: false
        }
    ));
    let waited = game.idle(90 * SECOND);
    assert!(
        !waited
            .iter()
            .any(|stamped| matches!(stamped.event, Event::HarvesterReturned { .. }))
    );
    // The spot frees: ours comes back that tick.
    let events = game.tick(&[Input::HarvesterDestroyed { harvester: theirs }]);
    assert!(events.iter().any(|stamped| matches!(
        stamped.event,
        Event::HarvesterReturned {
            team: T0,
            spot: F0,
            ..
        }
    )));
}

#[test]
fn a_first_spot_is_kept_from_the_other_teams_until_its_free_harvester_first_falls() {
    let mut game = four_players(cheap());
    let theirs = enemy_buys(&mut game);
    let take = placed(theirs, F0, ENEMY);
    let events = game.tick(&[take]);
    assert!(has(
        &events,
        Event::Refused {
            player: ENEMY,
            team: T1,
            input: take,
            why: Refusal::PointProtected
        }
    ));
    let spot = game.economy.first_spot(T0).expect("a team").value;
    assert_eq!((spot.point, spot.protected), (F0, true));
    // The team's own bought harvester may use it (his PROTECT-OWN (a) of 2026-11-30: the protection keeps enemies
    // out); the free one then waits for it.
    let own = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    let events = game.tick(&[placed(own, F0, A)]);
    assert!(events.iter().any(|stamped| matches!(
        stamped.event,
        Event::PointHeld {
            point: F0,
            team: T0,
            ..
        }
    )));
    // The free one falls (before it reached its spot): the spot opens to everyone, for good.
    let ours = free(&game, T0);
    let events = game.tick(&[Input::HarvesterDestroyed { harvester: ours }]);
    assert!(has(
        &events,
        Event::FirstSpotOpened {
            point: F0,
            team: T0
        }
    ));
    assert!(!game.economy.first_spot(T0).expect("a team").value.protected);
    assert!(game.economy.first_spot(T1).expect("a team").value.protected);
    game.tick(&[Input::HarvesterDestroyed { harvester: own }]);
    let events = game.tick(&[take]);
    assert!(events.iter().any(|stamped| matches!(
        stamped.event,
        Event::PointHeld {
            point: F0,
            team: T1,
            ..
        }
    )));
}

#[test]
fn the_free_harvester_drives_itself_and_only_to_its_first_spot() {
    // His PARK-FREE of 2026-12-01, relayed: "fully automated; no player can drive it or take it over". So his COST (b)
    // of 2026-11-30 holds by itself: an opened first spot of another team is taken only by a bought harvester.
    let mut game = four_players(cheap());
    let ours = free(&game, T0);
    let theirs = free(&game, T1);
    game.tick(&[Input::HarvesterDestroyed { harvester: ours }]);
    let opened = game.economy.first_spot(T0).expect("a team").value;
    assert!(!opened.protected);
    let tries = [
        placed(theirs, F0, ENEMY),
        Input::HarvesterPlaced {
            harvester: theirs,
            point: F0,
            driver: None,
        },
        placed(theirs, PointId(5), ENEMY),
        Input::HarvesterPlaced {
            harvester: theirs,
            point: P0,
            driver: None,
        },
        // Team 2's first spot, still protected: the free rule is checked first, so no player hears of the protection.
        placed(theirs, PointId(6), ENEMY),
    ];
    for take in tries {
        let events = game.tick(&[take]);
        assert!(
            has(
                &events,
                Event::Ignored {
                    input: take,
                    why: Refusal::FreeIsAutomatic
                }
            ),
            "{take:?}: {events:?}"
        );
    }
    assert_eq!(
        game.economy.point_holder(F0).map(|seen| seen.value),
        Some(None)
    );
    // On its own first spot, with no driver, it works.
    let events = game.tick(&[Input::HarvesterPlaced {
        harvester: theirs,
        point: PointId(5),
        driver: None,
    }]);
    assert!(events.iter().any(|stamped| matches!(
        stamped.event,
        Event::PointHeld {
            point: PointId(5),
            team: T1,
            free: true,
            ..
        }
    )));
    // Nobody drives it off its spot either.
    let leave = Input::HarvesterLeft { harvester: theirs };
    let events = game.tick(&[leave]);
    assert!(has(
        &events,
        Event::Ignored {
            input: leave,
            why: Refusal::FreeIsAutomatic
        }
    ));
    // A bought harvester takes the opened spot.
    let bought_one = enemy_buys(&mut game);
    let events = game.tick(&[placed(bought_one, F0, ENEMY)]);
    assert!(has(
        &events,
        Event::PointHeld {
            point: F0,
            team: T1,
            harvester: bought_one,
            free: false
        }
    ));
}

#[test]
fn the_maps_spots_cap_the_harvesters_of_every_team_together() {
    const SPOTS: [PointSetup; 4] = [
        point(100, Some(T0)),
        point(100, Some(T1)),
        point(100, Some(T2)),
        point(100, None),
    ];
    let small = EconomySetup {
        points: &SPOTS,
        ..SETUP
    };
    let cheap: [u32; 3] = [10, 20, 30];
    let tuning = EconomyTuning {
        harvester_prices: &cheap,
        ..no_silo()
    };
    let mut game = Match::on(&small, tuning);
    game.tick(&[
        Input::Joined {
            player: A,
            team: T0,
        },
        Input::Joined {
            player: ENEMY,
            team: T1,
        },
    ]);
    let enemy_buy = [
        Input::Presence {
            player: ENEMY,
            zone: ZoneId::BuyTerminal(T1),
        },
        Input::BuyHarvester { player: ENEMY },
    ];
    // Three free harvesters and four spots: one buy, of any team, fills the map.
    let ours = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    assert_eq!(refusal(&game.tick(&enemy_buy)), Some(Refusal::NoFreeSpot));
    assert!(
        game.economy
            .harvesters(&game.tuning, T1)
            .expect("a team")
            .value
            .map_full
    );
    game.tick(&[Input::HarvesterDestroyed { harvester: ours }]);
    bought(&game.tick(&enemy_buy));
    // A free harvester on its way back does not count: its fall makes room for a buy. It never waits for room (his
    // CAP-PARK of 2026-12-01): back while the map is full, it puts the map over its spots, and nobody buys until the
    // map is under them again.
    let free_ours = free(&game, T0);
    game.tick(&[Input::HarvesterDestroyed {
        harvester: free_ours,
    }]);
    let again = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    let waited = game.idle(60 * SECOND);
    assert!(
        waited
            .iter()
            .any(|stamped| matches!(stamped.event, Event::HarvesterReturned { team: T0, .. })),
        "back over the cap"
    );
    assert_eq!(game.economy.harvesters_on_map(), 5, "five on four spots");
    assert_eq!(refusal(&game.tick(&enemy_buy)), Some(Refusal::NoFreeSpot));
    assert!(
        game.economy
            .harvesters(&game.tuning, T1)
            .expect("a team")
            .value
            .map_full
    );
    game.tick(&[Input::HarvesterDestroyed { harvester: again }]);
    assert_eq!(
        refusal(&game.tick(&enemy_buy)),
        Some(Refusal::NoFreeSpot),
        "four on four: still full"
    );
    let theirs = game.economy.free_harvester(T2).expect("a team");
    game.tick(&[Input::HarvesterDestroyed { harvester: theirs }]);
    bought(&game.tick(&enemy_buy));
}

#[test]
fn bought_harvesters_cost_1000_then_500_more_each_until_the_map_is_full() {
    // His 2026-12-01, relayed: "each next harvester costs 500 more. The second costs 1,000, the third 1,500".
    let mut game = four_players(no_silo());
    let events = game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]);
    assert_eq!(refusal(&events), Some(Refusal::NoMoney));
    earn(&mut game, 15);
    assert_eq!(game.wallet(A), 7_800);
    let events = game.tick(&[Input::BuyHarvester { player: A }]);
    assert_eq!(refusal(&events), Some(Refusal::WrongZone));
    // Seven spots, three free harvesters on the map: four buys fill it.
    for (price, left) in [(1_000, 6_800), (1_500, 5_300), (2_000, 3_300), (2_500, 800)] {
        let events = game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]);
        assert!(events.iter().any(|stamped| matches!(
            stamped.event,
            Event::HarvesterBought { price: paid, .. } if paid == price
        )));
        assert_eq!(game.wallet(A), left);
    }
    let events = game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]);
    assert_eq!(refusal(&events), Some(Refusal::NoFreeSpot));
    let view = game
        .economy
        .harvesters(&game.tuning, T0)
        .expect("a team")
        .value;
    assert_eq!(
        (view.bought, view.next_price, view.map_full),
        (4, 3_000, true)
    );
}

#[test]
fn past_the_price_table_each_harvester_costs_the_price_increase_more() {
    let tuning = EconomyTuning::PLACEHOLDER;
    let prices: Vec<Option<u32>> = (0..6).map(|held| tuning.harvester_price(held)).collect();
    assert_eq!(
        prices,
        [
            Some(1_000),
            Some(1_500),
            Some(2_000),
            Some(2_500),
            Some(3_000),
            Some(3_500)
        ]
    );
    // A step of 0: every one costs the table's last price (fixed prices).
    let fixed = EconomyTuning {
        harvester_price_step: 0,
        ..tuning
    };
    assert_eq!(fixed.harvester_price(5), Some(1_000));
    // A hand-set table, then the step past its end (the step is the setting, not the table's last difference).
    let table: [u32; 3] = [600, 900, 1_300];
    let by_hand = EconomyTuning {
        harvester_prices: &table,
        ..tuning
    };
    let prices: Vec<Option<u32>> = (0..5).map(|held| by_hand.harvester_price(held)).collect();
    assert_eq!(
        prices,
        [Some(600), Some(900), Some(1_300), Some(1_800), Some(2_300)]
    );
    assert_eq!(
        tuning.harvester_price(usize::MAX),
        Some(u32::MAX),
        "no overflow"
    );
    // A product of exactly 2^64 saturates; a wrapping multiplication would give the table's price back.
    #[cfg(target_pointer_width = "64")]
    {
        let steep = EconomyTuning {
            harvester_price_step: 1 << 31,
            ..tuning
        };
        assert_eq!(steep.harvester_price(1 << 33), Some(u32::MAX), "saturates");
    }
    assert!(fixed.check().is_ok() && by_hand.check().is_ok());
}

#[test]
fn the_buyer_gets_25_percent_on_top_and_the_free_harvester_pays_it_to_nobody() {
    let mut game = four_players(no_silo());
    earn(&mut game, 1);
    let ours = free(&game, T0);
    let events = run(&mut game, ours, F0);
    assert_eq!(
        money_in(&events, A, Reason::BuyerShare),
        0,
        "nobody paid for the free one"
    );
    let harvester = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    let before = [game.wallet(A), game.wallet(B)];
    let events = run(&mut game, harvester, P0);
    assert_eq!(money_in(&events, A, Reason::Run), 500);
    assert_eq!(money_in(&events, A, Reason::BuyerShare), 125);
    assert_eq!(money_in(&events, B, Reason::Run), 500);
    assert_eq!(money_in(&events, B, Reason::BuyerShare), 0);
    assert_eq!(
        [game.wallet(A), game.wallet(B)],
        [before[0] + 625, before[1] + 500]
    );
    assert!(
        events
            .iter()
            .any(|stamped| matches!(stamped.event, Event::RunPaid { free: false, .. }))
    );
}

#[test]
fn an_away_buyer_gets_his_run_pay_and_share_only_when_the_switch_says_so() {
    for (switch, pay, share) in [(true, 500, 125), (false, 0, 0)] {
        let tuning = EconomyTuning {
            pay_away: switch,
            ..no_silo()
        };
        let mut game = four_players(tuning);
        earn(&mut game, 2);
        let harvester = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
        game.tick(&[Input::Left { player: A }]);
        let events = run(&mut game, harvester, P0);
        assert_eq!(money_in(&events, A, Reason::Run), pay);
        assert_eq!(money_in(&events, A, Reason::BuyerShare), share);
    }
}

#[test]
fn a_bought_harvester_destroyed_is_gone_and_anyone_may_buy_again() {
    let mut game = four_players(no_silo());
    earn(&mut game, 2);
    let harvester = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    let events = game.tick(&[Input::HarvesterDestroyed { harvester }]);
    assert!(has(
        &events,
        Event::HarvesterLost {
            team: T0,
            harvester,
            free: false,
            returns_in: None
        }
    ));
    assert!(
        game.idle(70 * SECOND).is_empty(),
        "a bought one never comes back"
    );
    let view = game
        .economy
        .harvesters(&game.tuning, T0)
        .expect("a team")
        .value;
    assert_eq!((view.bought, view.next_price), (0, 1_000));
    let events = game.tick(&[at_terminal(B), Input::BuyHarvester { player: B }]);
    assert!(events.iter().any(|stamped| matches!(
        stamped.event,
        Event::HarvesterBought {
            buyer: B,
            price: 1_000,
            ..
        }
    )));
}

#[test]
fn holding_e_3_seconds_at_the_core_buys_a_repair_bot_alone_once_per_hold() {
    let mut game = four_players(no_silo());
    earn(&mut game, 1);
    let build = HoldAction::BuildBot(HOME);
    assert!(
        game.hold(A, build, HOLD - 1)
            .iter()
            .all(|stamped| !matches!(stamped.event, Event::RepairBotBuilt { .. }))
    );
    let events = game.hold(A, build, 1);
    assert!(events.iter().any(|stamped| matches!(
        stamped.event,
        Event::RepairBotBuilt {
            team: T0,
            building: HOME,
            price: 300,
            team_bought: false,
            ..
        }
    )));
    assert_eq!(game.wallet(A), 500);
    // Holding on does not buy a second one: the key must be let go first.
    let events = game.hold(A, build, 2 * HOLD);
    assert!(
        !events
            .iter()
            .any(|stamped| matches!(stamped.event, Event::RepairBotBuilt { .. }))
    );
    game.tick(&[]);
    let events = game.hold(A, build, HOLD);
    assert!(
        events
            .iter()
            .any(|stamped| matches!(stamped.event, Event::RepairBotBuilt { .. }))
    );
    assert_eq!(game.wallet(A), 200);
}

#[test]
fn letting_go_of_a_hold_starts_it_again() {
    let mut game = four_players(no_silo());
    let build = HoldAction::BuildBot(HOME);
    game.hold(A, build, HOLD - 10);
    game.tick(&[]);
    let events = game.hold(A, build, HOLD - 1);
    assert!(
        !events
            .iter()
            .any(|stamped| matches!(stamped.event, Event::RepairBotBuilt { .. }))
    );
    let progress = game
        .economy
        .hold_progress(&game.tuning, A)
        .expect("holding")
        .value;
    assert_eq!(
        (progress.held, progress.needed),
        ((HOLD - 1) * 100, 3 * UNITS_PER_SECOND)
    );
    assert!(
        game.hold(A, build, 1)
            .iter()
            .any(|stamped| matches!(stamped.event, Event::RepairBotBuilt { .. }))
    );
}

#[test]
fn holding_t_places_a_team_hologram_with_50_and_teammates_chip_in_the_rest() {
    let mut game = four_players(no_silo());
    let events = game.hold(A, HoldAction::TeamBuy(HOME), HOLD);
    let placeholder = hologram(&events);
    assert!(has(
        &events,
        Event::ChipInProgress {
            team: T0,
            placeholder,
            pot: 50,
            price: 300
        }
    ));
    assert_eq!(game.wallet(A), 250);
    assert_eq!(
        game.economy
            .placeholder(&game.tuning, placeholder)
            .map(|seen| seen.value.pot),
        Some(50)
    );
    // B and C chip in, 50 a hold, until the pot is 300.
    for (player, pot) in [(B, 100), (C, 150), (B, 200), (C, 250)] {
        let events = game.hold(player, HoldAction::ChipIn(placeholder), HOLD);
        assert!(has(
            &events,
            Event::ChipInProgress {
                team: T0,
                placeholder,
                pot,
                price: 300
            }
        ));
        game.tick(&[]);
    }
    let events = game.hold(B, HoldAction::ChipIn(placeholder), HOLD);
    assert!(events.iter().any(|stamped| matches!(
        stamped.event,
        Event::RepairBotBuilt {
            team_bought: true,
            ..
        }
    )));
    assert_eq!(
        [game.wallet(A), game.wallet(B), game.wallet(C)],
        [250, 150, 200]
    );
    assert_eq!(
        game.economy.placeholder(&game.tuning, placeholder),
        None,
        "the hologram is a bot now"
    );
}

#[test]
fn a_chip_in_hold_of_0_seconds_is_one_press() {
    let tuning = EconomyTuning {
        hold_chip_in: 0,
        ..no_silo()
    };
    let mut game = four_players(tuning);
    let placeholder = hologram(&game.hold(A, HoldAction::TeamBuy(HOME), HOLD));
    game.tick(&[]);
    game.hold(B, HoldAction::ChipIn(placeholder), 5);
    assert_eq!(
        game.wallet(B),
        250,
        "one press, held five ticks, chips in once"
    );
    game.tick(&[]);
    game.hold(B, HoldAction::ChipIn(placeholder), 1);
    assert_eq!(game.wallet(B), 200);
}

#[test]
fn the_last_chip_in_moves_only_what_is_missing() {
    let tuning = EconomyTuning {
        chip_in_press: 70,
        ..no_silo()
    };
    let mut game = four_players(tuning);
    let placeholder = hologram(&game.hold(A, HoldAction::TeamBuy(HOME), HOLD));
    for _ in 0..3 {
        game.tick(&[]);
        game.hold(A, HoldAction::ChipIn(placeholder), HOLD);
    }
    game.tick(&[]);
    let events = game.hold(B, HoldAction::ChipIn(placeholder), HOLD);
    assert!(
        events
            .iter()
            .any(|stamped| matches!(stamped.event, Event::RepairBotBuilt { .. }))
    );
    assert_eq!(
        [game.wallet(A), game.wallet(B)],
        [20, 280],
        "70 four times, then 20"
    );
}

#[test]
fn a_hold_needs_its_own_teams_core_and_a_free_bot_slot() {
    let mut game = four_players(no_silo());
    let events = game.tick(&[Input::Hold {
        player: A,
        action: HoldAction::BuildBot(HOME),
    }]);
    assert_eq!(refusal(&events), Some(Refusal::WrongZone));
    let enemy_hold = [
        Input::Presence {
            player: ENEMY,
            zone: ZoneId::BuildingCore(HOME),
        },
        Input::Hold {
            player: ENEMY,
            action: HoldAction::TeamBuy(HOME),
        },
    ];
    let events: Vec<Stamped> = (0..HOLD).flat_map(|_| game.tick(&enemy_hold)).collect();
    assert_eq!(refusal(&events), Some(Refusal::OtherTeam));
    // Two bots and two holograms fill the core's four slots: one per free bot slot.
    earn(&mut game, 2);
    for _ in 0..2 {
        game.hold(A, HoldAction::BuildBot(HOME), HOLD);
        game.tick(&[]);
        game.hold(B, HoldAction::TeamBuy(HOME), HOLD);
        game.tick(&[]);
    }
    let prompt = game
        .economy
        .core_prompt(&game.tuning, A, HOME)
        .expect("A plays")
        .value;
    assert_eq!(
        (
            prompt.free_slots,
            prompt.can_build_alone,
            prompt.can_team_buy
        ),
        (0, false, false)
    );
    let events = game.hold(C, HoldAction::TeamBuy(HOME), HOLD);
    assert_eq!(refusal(&events), Some(Refusal::BuildingFull));
}

#[test]
fn a_hologram_that_dies_before_it_is_paid_off_refunds_everyone_in_full() {
    let mut game = four_players(no_silo());
    let placeholder = hologram(&game.hold(A, HoldAction::TeamBuy(HOME), HOLD));
    game.hold(B, HoldAction::ChipIn(placeholder), HOLD);
    game.tick(&[Input::Left { player: B }]);
    let events = game.tick(&[Input::PlaceholderDestroyed { placeholder }]);
    assert_eq!(
        [
            money_in(&events, A, Reason::Refund),
            money_in(&events, B, Reason::Refund)
        ],
        [50, 50]
    );
    assert_eq!(
        [game.wallet(A), game.wallet(B)],
        [300, 300],
        "away or not, a full refund"
    );
    assert!(has(
        &events,
        Event::PlaceholderGone {
            team: T0,
            building: HOME,
            placeholder,
            cause: HologramEnd::Died
        }
    ));
    assert_eq!(game.economy.placeholders(HOME).count(), 0);
    let events = game.tick(&[Input::PlaceholderDestroyed { placeholder }]);
    assert_eq!(
        refusal(&events),
        Some(Refusal::UnknownId),
        "refunded once only"
    );
}

#[test]
fn a_bot_earns_half_a_players_repair_pay_split_as_exact_running_shares() {
    let mut game = four_players(no_silo());
    earn(&mut game, 1);
    let bot = bot_of_250_and_50(&mut game);
    let (a, b) = (game.wallet(A), game.wallet(B));
    // A player would earn 2 a tick: the bot earns 1, and 300 ticks pay 250 and 50 (5/6 and 1/6).
    let mut most_in_a_tick = 0;
    for _ in 0..300 {
        let events = game.tick(&[Input::RepairTick {
            bot,
            player_payout: 2,
        }]);
        let paid =
            money_in(&events, A, Reason::RepairShare) + money_in(&events, B, Reason::RepairShare);
        most_in_a_tick = u32::max(most_in_a_tick, paid);
    }
    assert_eq!([game.wallet(A) - a, game.wallet(B) - b], [250, 50]);
    assert!(
        most_in_a_tick <= 2,
        "never more than the tick earned, rounded up per player"
    );
}

#[test]
fn a_bots_half_of_an_odd_payout_is_never_rounded_away() {
    let mut game = four_players(no_silo());
    earn(&mut game, 1);
    let bot = bot_of_250_and_50(&mut game);
    let (a, b) = (game.wallet(A), game.wallet(B));
    // 1 a tick for a player: half a credit a tick for the bot, 150 over 300 ticks, 125 and 25.
    for _ in 0..300 {
        game.tick(&[Input::RepairTick {
            bot,
            player_payout: 1,
        }]);
    }
    assert_eq!([game.wallet(A) - a, game.wallet(B) - b], [125, 25]);
}

#[test]
fn an_away_contributor_is_paid_only_when_the_switch_says_so() {
    for (switch, shares) in [(true, [250, 50]), (false, [250, 0])] {
        let tuning = EconomyTuning {
            pay_away: switch,
            ..no_silo()
        };
        let mut game = four_players(tuning);
        earn(&mut game, 1);
        let bot = bot_of_250_and_50(&mut game);
        game.tick(&[Input::Left { player: B }]);
        let (a, b) = (game.wallet(A), game.wallet(B));
        for _ in 0..300 {
            game.tick(&[Input::RepairTick {
                bot,
                player_payout: 2,
            }]);
        }
        assert_eq!(
            [game.wallet(A) - a, game.wallet(B) - b],
            shares,
            "switch {switch}"
        );
    }
}

#[test]
fn a_repair_tick_with_nobody_to_pay_changes_nothing() {
    let tuning = EconomyTuning {
        pay_away: false,
        ..no_silo()
    };
    let mut game = four_players(tuning);
    let bot = built(&game.hold(A, HoldAction::BuildBot(HOME), HOLD));
    game.tick(&[Input::Left { player: A }]);
    let events = game.tick(&[Input::RepairTick {
        bot,
        player_payout: 9,
    }]);
    assert_eq!(refusal(&events), Some(Refusal::NobodyToPay));
    assert_eq!(game.wallet(A), 0);
}

#[test]
fn a_player_who_rejoins_finds_his_money_and_what_he_earned_away_by_the_switch() {
    // Switch on (his AWAY-ALL (a) of 2026-12-01): away, he earns the silo and the runs as a present teammate does;
    // off, nothing.
    for switch in [true, false] {
        let tuning = EconomyTuning {
            pay_away: switch,
            ..EconomyTuning::PLACEHOLDER
        };
        let mut game = four_players(tuning);
        game.tick(&[Input::Left { player: A }]);
        let (away, here) = (game.wallet(A), game.wallet(B));
        game.idle(10 * SECOND);
        let harvester = free(&game, T0);
        run(&mut game, harvester, F0);
        let teammate = game.wallet(B) - here;
        assert!(teammate > 500, "the silo and a run: {teammate}");
        let expected = if switch { away + teammate } else { away };
        assert_eq!(game.wallet(A), expected, "switch {switch}");
        let events = game.tick(&[Input::Joined {
            player: A,
            team: T0,
        }]);
        assert_eq!(
            money_in(&events, A, Reason::Start),
            0,
            "no second start money"
        );
        assert_eq!(game.wallet(A), expected);
        let events = game.tick(&[Input::Joined {
            player: A,
            team: T1,
        }]);
        assert_eq!(refusal(&events), Some(Refusal::OtherTeam));
    }
}

#[test]
fn a_player_who_drops_and_comes_back_in_one_tick_is_present() {
    for inputs in [
        [
            Input::Left { player: A },
            Input::Joined {
                player: A,
                team: T0,
            },
        ],
        [
            Input::Joined {
                player: A,
                team: T0,
            },
            Input::Left { player: A },
        ],
    ] {
        let mut game = four_players(no_silo());
        game.tick(&inputs);
        let harvester = free(&game, T0);
        let events = run(&mut game, harvester, F0);
        assert_eq!(money_in(&events, A, Reason::Run), 500, "{inputs:?}");
    }
}

#[test]
fn the_player_table_refuses_by_name_when_full() {
    let mut game = Match::new(no_silo());
    let joins: Vec<Input> = (0..=MAX_PLAYER_RECORDS)
        .map(|id| Input::Joined {
            player: PlayerId(u16::try_from(id).expect("small")),
            team: T0,
        })
        .collect();
    let events = game.tick(&joins);
    assert_eq!(refusal(&events), Some(Refusal::TableFull));
    assert!(game.economy.hud(PlayerId(95)).is_some());
    assert!(game.economy.hud(PlayerId(96)).is_none());
}

#[test]
fn inputs_naming_nothing_change_nothing() {
    let game = four_players(no_silo());
    let ghost = HarvesterId {
        slot: 7,
        generation: 9,
    };
    let far = HarvesterId {
        slot: 900,
        generation: 1,
    };
    let no_hologram = PlaceholderId {
        slot: 1,
        generation: 1,
    };
    for input in [
        Input::Left {
            player: PlayerId(77),
        },
        Input::Presence {
            player: PlayerId(77),
            zone: ZoneId::BuyTerminal(T0),
        },
        Input::HarvesterLoaded { harvester: ghost },
        Input::HarvesterLeft { harvester: ghost },
        Input::HarvesterLeft {
            harvester: free(&game, T0),
        },
        Input::HarvesterDeposited { harvester: far },
        Input::HarvesterDestroyed { harvester: far },
        Input::RepairBotDestroyed {
            bot: RepairBotId {
                slot: 3,
                generation: 1,
            },
        },
        Input::PlaceholderDestroyed {
            placeholder: no_hologram,
        },
        Input::RepairTick {
            bot: RepairBotId {
                slot: 999,
                generation: 1,
            },
            player_payout: 10,
        },
        Input::HarvesterPlaced {
            harvester: free(&game, T0),
            point: PointId(200),
            driver: Some(A),
        },
        Input::HarvesterLoaded {
            harvester: free(&game, T0),
        },
        Input::HarvesterDeposited {
            harvester: free(&game, T0),
        },
        Input::BuyHarvester {
            player: PlayerId(77),
        },
        Input::Hold {
            player: PlayerId(77),
            action: HoldAction::BuildBot(HOME),
        },
        Input::Hold {
            player: A,
            action: HoldAction::BuildBot(BuildingId(99)),
        },
        Input::Joined {
            player: PlayerId(5),
            team: TeamId(7),
        },
    ] {
        let mut probe = Match {
            economy: game.economy.clone(),
            tuning: game.tuning,
        };
        let events = probe.tick(&[input]);
        assert!(refusal(&events).is_some(), "{input:?} gave {events:?}");
        assert_eq!(events.len(), 1, "{input:?} gave {events:?}");
        let mut control = Match {
            economy: game.economy.clone(),
            tuning: game.tuning,
        };
        control.tick(&[]);
        // A refused hold keeps its "refused, wait for the key to be let go" mark while the key stays down; one tick
        // without it later, nothing of the input is left.
        probe.tick(&[]);
        control.tick(&[]);
        assert_eq!(
            probe.economy, control.economy,
            "{input:?} changed the economy"
        );
    }
}

#[test]
fn the_leaderboard_is_due_once_every_5_seconds() {
    let mut game = Match::new(no_silo());
    let mut due = Vec::new();
    for tick in 0..20 * SECOND {
        if game.economy.board_due(&game.tuning) {
            due.push(tick);
        }
        game.tick(&[]);
    }
    assert_eq!(due, [0, 5 * SECOND, 10 * SECOND, 15 * SECOND]);
}

#[test]
fn every_table_no_rule_can_use_is_refused_by_name() {
    let good = EconomyTuning::PLACEHOLDER;
    assert!(good.check().is_ok());
    let rising: [u8; 2] = [50, 60];
    let flat: [u32; 2] = [600, 600];
    let below: [u8; 1] = [10];
    for (tuning, error) in [
        (
            EconomyTuning {
                silo_period: 0,
                ..good
            },
            TuningError::ZeroSiloPeriod,
        ),
        (
            EconomyTuning {
                run_credits: 0,
                ..good
            },
            TuningError::ZeroRun,
        ),
        (
            EconomyTuning {
                floor_percent: 0,
                ..good
            },
            TuningError::FloorOutOfRange,
        ),
        (
            EconomyTuning {
                floor_percent: 101,
                ..good
            },
            TuningError::FloorOutOfRange,
        ),
        (
            EconomyTuning {
                depletion_percent: &below,
                ..good
            },
            TuningError::DepletionOutOfRange,
        ),
        (
            EconomyTuning {
                depletion_percent: &rising,
                ..good
            },
            TuningError::DepletionRises,
        ),
        (
            EconomyTuning {
                harvester_prices: &[],
                ..good
            },
            TuningError::NoPrices,
        ),
        (
            EconomyTuning {
                harvester_prices: &flat,
                ..good
            },
            TuningError::PricesDoNotRise,
        ),
        (
            EconomyTuning {
                buyer_share_percent: 101,
                ..good
            },
            TuningError::BuyerShareAbove100,
        ),
        (
            EconomyTuning {
                chip_in_press: 0,
                ..good
            },
            TuningError::ZeroPress,
        ),
        (
            EconomyTuning {
                repair_bot_price: 0,
                ..good
            },
            TuningError::ZeroBotPrice,
        ),
        (
            EconomyTuning {
                chip_in_press: 1,
                ..good
            },
            TuningError::TooManyContributors,
        ),
        (
            EconomyTuning {
                bots_per_building: 0,
                ..good
            },
            TuningError::BotsPerBuildingOutOfRange,
        ),
        (
            EconomyTuning {
                bots_per_building: 5,
                ..good
            },
            TuningError::BotsPerBuildingOutOfRange,
        ),
        (
            EconomyTuning {
                bot_repair_percent: 101,
                ..good
            },
            TuningError::BotRepairAbove100,
        ),
        (
            EconomyTuning {
                board_period: 0,
                ..good
            },
            TuningError::ZeroBoardPeriod,
        ),
        (
            EconomyTuning {
                income_window: 0,
                ..good
            },
            TuningError::IncomeWindowUneven,
        ),
        (
            EconomyTuning {
                income_window: 7,
                ..good
            },
            TuningError::IncomeWindowUneven,
        ),
    ] {
        assert_eq!(tuning.check().err(), Some(error));
    }
}

#[test]
fn every_setup_the_economy_cannot_start_from_is_refused_by_name() {
    let many = [point(100, None); 17];
    let buildings = [BuildingSetup { team: T0 }; 17];
    let zero = [
        point(0, Some(T0)),
        point(100, Some(T1)),
        point(100, Some(T2)),
    ];
    let stray = [BuildingSetup { team: TeamId(3) }];
    let missing = [point(100, Some(T0)), point(100, Some(T1))];
    let twice = [
        point(100, Some(T0)),
        point(100, Some(T0)),
        point(100, Some(T1)),
        point(100, Some(T2)),
    ];
    let outside = [
        point(100, Some(T0)),
        point(100, Some(T1)),
        point(100, Some(T2)),
        point(100, Some(TeamId(3))),
    ];
    for (setup, error) in [
        (EconomySetup { teams: 0, ..SETUP }, SetupError::Teams),
        (EconomySetup { teams: 4, ..SETUP }, SetupError::Teams),
        (
            EconomySetup {
                points: &many,
                ..SETUP
            },
            SetupError::Points,
        ),
        (
            EconomySetup {
                buildings: &buildings,
                ..SETUP
            },
            SetupError::Buildings,
        ),
        (
            EconomySetup {
                points: &zero,
                ..SETUP
            },
            SetupError::ZeroRichness,
        ),
        (
            EconomySetup {
                buildings: &stray,
                ..SETUP
            },
            SetupError::BuildingTeam,
        ),
        (
            EconomySetup {
                points: &missing,
                ..SETUP
            },
            SetupError::FirstSpots,
        ),
        (
            EconomySetup {
                points: &twice,
                ..SETUP
            },
            SetupError::FirstSpots,
        ),
        (
            EconomySetup {
                points: &outside,
                ..SETUP
            },
            SetupError::FirstSpots,
        ),
    ] {
        assert_eq!(Economy::new(&setup), Err(error));
    }
}

#[test]
fn a_run_never_pays_nothing_however_poor_the_point() {
    // The poor point is team 0's first spot, where its free harvester works.
    let poor = [
        point(1, Some(T0)),
        point(100, None),
        point(100, Some(T1)),
        point(100, Some(T2)),
    ];
    let setup = EconomySetup {
        points: &poor,
        ..SETUP
    };
    let mut game = Match::on(&setup, no_silo());
    game.tick(&[Input::Joined {
        player: A,
        team: T0,
    }]);
    let harvester = free(&game, T0);
    // 500 x 100 % x 1 % is 5; past the 20 runs, 500 x 15 % x 1 % is 0.75, paid as 1.
    let mut pays = Vec::new();
    for _ in 0..22 {
        pays.push(money_in(
            &run(&mut game, harvester, PointId(0)),
            A,
            Reason::Run,
        ));
    }
    assert!(pays[..20].iter().all(|pay| *pay == 5));
    assert_eq!(pays[20..], [1, 1]);
}

#[test]
fn a_moved_load_is_paid_and_counted_at_the_point_it_was_gathered_at() {
    let mut game = four_players(cheap());
    let harvester = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    // Twenty runs spend point 0: its next run pays the floor, 75.
    for _ in 0..20 {
        run(&mut game, harvester, P0);
    }
    game.tick(&[Input::HarvesterLoaded { harvester }]);
    // Driven loaded to the richer point and unloaded there: still point 0's 75, and point 0 counts it.
    game.tick(&[placed(harvester, RICH, A)]);
    let events = game.tick(&[Input::HarvesterDeposited { harvester }]);
    assert_eq!(money_in(&events, B, Reason::Run), 75);
    assert_eq!(
        game.economy
            .point_next_run(&game.tuning, RICH)
            .map(|seen| seen.value),
        Some(750),
        "the richer point still has all its runs"
    );
}

#[test]
fn a_paid_off_hologram_ends_with_its_bot() {
    let mut game = four_players(no_silo());
    let placeholder = hologram(&game.hold(A, HoldAction::TeamBuy(HOME), HOLD));
    let mut events = Vec::new();
    for player in [B, C, B, C, B] {
        events = game.hold(player, HoldAction::ChipIn(placeholder), HOLD);
        game.tick(&[]);
    }
    let bot = built(&events);
    assert!(has(
        &events,
        Event::PlaceholderGone {
            team: T0,
            building: HOME,
            placeholder,
            cause: HologramEnd::PaidOff(bot)
        }
    ));
    assert_eq!(game.economy.placeholders(HOME).count(), 0);
}

#[test]
fn a_refused_hold_is_refused_once_until_the_key_is_let_go() {
    let mut game = four_players(no_silo());
    let outside = Input::Hold {
        player: A,
        action: HoldAction::BuildBot(HOME),
    };
    let events: Vec<Stamped> = (0..HOLD).flat_map(|_| game.tick(&[outside])).collect();
    let refusals = events
        .iter()
        .filter(|stamped| {
            matches!(
                stamped.event,
                Event::Refused {
                    why: Refusal::WrongZone,
                    ..
                }
            )
        })
        .count();
    assert_eq!(refusals, 1);
    // Let go, then in the zone: a fresh hold builds the bot.
    game.tick(&[]);
    let events = game.hold(A, HoldAction::BuildBot(HOME), HOLD);
    assert!(
        events
            .iter()
            .any(|stamped| matches!(stamped.event, Event::RepairBotBuilt { .. }))
    );
}

#[test]
fn a_team_that_fills_its_bought_slots_sees_no_room_to_buy() {
    const SIXTEEN: [PointSetup; 16] = {
        let mut points = [point(100, None); 16];
        points[0] = point(100, Some(T0));
        points
    };
    let setup = EconomySetup {
        teams: 1,
        points: &SIXTEEN,
        buildings: &[],
    };
    const CHEAP: [u32; 3] = [1, 2, 3];
    let tuning = EconomyTuning {
        harvester_prices: &CHEAP,
        harvester_price_step: 1,
        ..no_silo()
    };
    let mut game = Match::on(&setup, tuning);
    game.tick(&[Input::Joined {
        player: A,
        team: T0,
    }]);
    for _ in 0..15 {
        bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    }
    // The free one away: fifteen on the map and sixteen points, but every bought slot is taken.
    let ours = free(&game, T0);
    game.tick(&[Input::HarvesterDestroyed { harvester: ours }]);
    assert!(
        game.economy
            .harvesters(&game.tuning, T0)
            .expect("a team")
            .value
            .map_full
    );
    let events = game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]);
    assert_eq!(refusal(&events), Some(Refusal::NoFreeSpot));
}

fn leave(harvester: HarvesterId) -> Input {
    Input::HarvesterLeft { harvester }
}

/// Point 0's first run pays 500, its second 250: whether it was used up shows in the pay.
const HALVING: [u8; 2] = [100, 50];

fn halving() -> EconomyTuning<'static> {
    EconomyTuning {
        depletion_percent: &HALVING,
        ..cheap()
    }
}

#[test]
fn a_bought_harvester_driven_off_its_point_frees_it_and_stays_on_the_map() {
    let mut game = four_players(cheap());
    let ours = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    let theirs = enemy_buys(&mut game);
    game.tick(&[placed(ours, P0, A)]);
    let on_map = game.economy.harvesters_on_map();
    // The leave comes before the placements of its tick: another team takes the point in that same tick.
    let events = game.tick(&[placed(theirs, P0, ENEMY), leave(ours)]);
    assert!(has(
        &events,
        Event::PointFreed {
            point: P0,
            team: T0
        }
    ));
    assert!(has(
        &events,
        Event::PointHeld {
            point: P0,
            team: T1,
            harvester: theirs,
            free: false
        }
    ));
    // Parked, it is still on the map and counts toward the cap (his CAP-PARK of 2026-12-01).
    assert_eq!(game.economy.harvesters_on_map(), on_map);
    let view = game.economy.harvester(ours).expect("alive").value;
    assert_eq!((view.point, view.loaded), (None, false));
    // Driven off again while parked: it works no point.
    let again = leave(ours);
    let events = game.tick(&[again]);
    assert!(has(
        &events,
        Event::Ignored {
            input: again,
            why: Refusal::NotPlaced
        }
    ));
    // A leave and a placement in one tick, in either order: it ends on the new point.
    game.tick(&[placed(ours, P1, A)]);
    for inputs in [
        [leave(ours), placed(ours, RICH, A)],
        [placed(ours, RICH, A), leave(ours)],
    ] {
        let mut probe = Match {
            economy: game.economy.clone(),
            tuning: game.tuning,
        };
        probe.tick(&inputs);
        let view = probe.economy.harvester(ours).expect("alive").value;
        assert_eq!(view.point, Some(RICH), "{inputs:?}");
        assert_eq!(
            probe.economy.point_holder(P1).map(|seen| seen.value),
            Some(None)
        );
    }
    // Destroyed, it is gone: a leave names nothing.
    game.tick(&[Input::HarvesterDestroyed { harvester: ours }]);
    let gone = leave(ours);
    let events = game.tick(&[gone]);
    assert!(has(
        &events,
        Event::Ignored {
            input: gone,
            why: Refusal::UnknownId
        }
    ));
}

#[test]
fn a_parked_harvester_keeps_its_run_and_unloads_it_once_at_the_point_it_was_gathered_at() {
    // Left loaded, then unloaded while parked (the rules builder's default R1): paid once, counted at point 0.
    let mut game = four_players(halving());
    let ours = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    game.tick(&[placed(ours, P0, A)]);
    game.tick(&[Input::HarvesterLoaded { harvester: ours }]);
    game.tick(&[leave(ours)]);
    let view = game.economy.harvester(ours).expect("alive").value;
    assert_eq!(
        (view.point, view.loaded),
        (None, true),
        "the view shows the load"
    );
    let events = game.tick(&[Input::HarvesterDeposited { harvester: ours }]);
    assert_eq!(money_in(&events, B, Reason::Run), 500);
    let twice = Input::HarvesterDeposited { harvester: ours };
    assert!(has(
        &game.tick(&[twice]),
        Event::Ignored {
            input: twice,
            why: Refusal::NotLoaded
        }
    ));
    let events = run(&mut game, ours, P0);
    assert_eq!(money_in(&events, B, Reason::Run), 250, "point 0 counted it");

    // Left loaded, placed on another point, then unloaded: paid once, at point 1's pay.
    let mut game = four_players(halving());
    let ours = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    game.tick(&[placed(ours, P1, A)]);
    game.tick(&[Input::HarvesterLoaded { harvester: ours }]);
    game.tick(&[leave(ours)]);
    game.tick(&[placed(ours, RICH, A)]);
    let events = game.tick(&[Input::HarvesterDeposited { harvester: ours }]);
    assert_eq!(
        money_in(&events, B, Reason::Run),
        500,
        "point 1's run, not the richer point's"
    );
    assert_eq!(
        refusal(&game.tick(&[Input::HarvesterDeposited { harvester: ours }])),
        Some(Refusal::NotLoaded)
    );
    let events = run(&mut game, ours, RICH);
    assert_eq!(
        money_in(&events, B, Reason::Run),
        750,
        "the richer point untouched"
    );

    // Left loaded and destroyed while parked: nothing paid, and the point is not used up.
    let mut game = four_players(halving());
    let ours = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    game.tick(&[placed(ours, P1, A)]);
    game.tick(&[Input::HarvesterLoaded { harvester: ours }]);
    game.tick(&[leave(ours)]);
    let before = game.wallet(B);
    game.tick(&[Input::HarvesterDestroyed { harvester: ours }]);
    assert_eq!(
        refusal(&game.tick(&[Input::HarvesterDeposited { harvester: ours }])),
        Some(Refusal::UnknownId)
    );
    assert_eq!(game.wallet(B), before);
    let other = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    let events = run(&mut game, other, P1);
    assert_eq!(
        money_in(&events, B, Reason::Run),
        500,
        "point 1 still has its first run"
    );
}

#[test]
fn a_map_over_its_spots_shows_full_to_every_team() {
    // Seven points: with team 0's free harvester away, two free ones and five bought fill it; the free one back makes
    // it eight on seven.
    let mut game = four_players(cheap());
    let ours = free(&game, T0);
    game.tick(&[Input::HarvesterDestroyed { harvester: ours }]);
    for _ in 0..5 {
        bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    }
    assert_eq!(game.economy.harvesters_on_map(), 7);
    game.idle(60 * SECOND);
    assert_eq!(game.economy.harvesters_on_map(), 8, "back over the cap");
    for team in [T0, T1, T2] {
        let view = game
            .economy
            .harvesters(&game.tuning, team)
            .expect("a team")
            .value;
        assert!(view.map_full, "team {team:?}");
    }
}

/// OVERCAP's bound (a default, with CAP-RETURN; economy.rs's cap): a free harvester away does not count toward the
/// cap, and back it never waits for room (his CAP-PARK of 2026-12-01), so bought ones can fill every spot while the
/// free ones are away, and back they put the map one over its spots for each team: 10 on 7 with three teams, 8 on 6
/// with two. Nothing takes it higher: no buy is taken over the spots, and the free ones are its only way over.
#[test]
fn overcap_reaches_one_harvester_over_the_spots_a_team_and_no_higher() {
    let three = [(A, T0), (ENEMY, T1), (C, T2)];
    let two = [(A, T0), (ENEMY, T1)];
    for (setup, players) in [(&SETUP, &three[..]), (&TWO_TEAMS, &two[..])] {
        let spots = setup.points.len();
        let bound = spots + players.len();
        let mut game = Match::on(setup, cheap());
        let joins: Vec<Input> = players
            .iter()
            .map(|&(player, team)| Input::Joined { player, team })
            .collect();
        game.tick(&joins);
        let buy = |player: PlayerId, team: TeamId| {
            [
                Input::Presence {
                    player,
                    zone: ZoneId::BuyTerminal(team),
                },
                Input::BuyHarvester { player },
            ]
        };
        let every_buy: Vec<Input> = players
            .iter()
            .flat_map(|&(player, team)| buy(player, team))
            .collect();
        let free_ones_destroyed = |game: &Match<'_>| -> Vec<Input> {
            players
                .iter()
                .map(|&(_, team)| Input::HarvesterDestroyed {
                    harvester: free(game, team),
                })
                .collect()
        };
        let returned = |events: &[Stamped]| {
            events
                .iter()
                .filter(|stamped| matches!(stamped.event, Event::HarvesterReturned { .. }))
                .count()
        };
        // The free ones away, the teams in turn buy one harvester for every spot.
        game.tick(&free_ones_destroyed(&game));
        assert_eq!(game.economy.harvesters_on_map(), 0);
        for at in 0..spots {
            let (player, team) = players[at % players.len()];
            bought(&game.tick(&buy(player, team)));
        }
        assert_eq!(game.economy.harvesters_on_map(), spots);
        // Back, the free ones put the map one over its spots for each team, and every team's buy is refused there.
        assert_eq!(returned(&game.idle(60 * SECOND)), players.len());
        assert_eq!(
            game.economy.harvesters_on_map(),
            bound,
            "{bound} on {spots}"
        );
        for &(player, team) in players {
            assert_eq!(
                refusal(&game.tick(&buy(player, team))),
                Some(Refusal::NoFreeSpot),
                "team {team:?}, {bound} on {spots}"
            );
        }
        // No higher: away again, the free ones leave the map at its spots, every team tries a buy in every tick until
        // they are back, none is taken, and back they bring the map to the same bound.
        game.tick(&free_ones_destroyed(&game));
        assert_eq!(game.economy.harvesters_on_map(), spots);
        let mut back = 0;
        for _ in 0..60 * SECOND {
            let events = game.tick(&every_buy);
            let refused = events
                .iter()
                .filter(|stamped| {
                    matches!(
                        stamped.event,
                        Event::Refused {
                            why: Refusal::NoFreeSpot,
                            ..
                        }
                    )
                })
                .count();
            assert_eq!(refused, players.len(), "{events:?}");
            back += returned(&events);
        }
        assert_eq!(back, players.len());
        assert_eq!(
            game.economy.harvesters_on_map(),
            bound,
            "still {bound} on {spots}"
        );
    }
}

// ---- a team knocked out, and its players moved (8b-1a) ---------------------------------------------------------

/// What a tick said, without its stamps.
fn said(events: &[Stamped]) -> Vec<Event> {
    events.iter().map(|stamped| stamped.event).collect()
}

/// One tick of `input` alone: it changes nothing, and says why.
fn ignored(game: &mut Match<'_>, input: Input, why: Refusal) {
    assert_eq!(
        said(&game.tick(&[input])),
        [Event::Ignored { input, why }],
        "{input:?}"
    );
}

/// Team 0 with its free harvester on its first spot, a bought one working point 0 with a run aboard, a bought one
/// parked, B's repair bot and C's hologram with A's chip-in: A has 230, B 0, C 250.
fn a_team_with_everything() -> (Match<'static>, [HarvesterId; 3], RepairBotId, PlaceholderId) {
    let mut game = four_players(cheap());
    let free_one = free(&game, T0);
    game.tick(&[drive(free_one, F0)]);
    let worker = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    game.tick(&[placed(worker, P0, A)]);
    game.tick(&[Input::HarvesterLoaded { harvester: worker }]);
    let parked = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
    let bot = built(&game.hold(B, HoldAction::BuildBot(HOME), HOLD));
    game.tick(&[]);
    let placeholder = hologram(&game.hold(C, HoldAction::TeamBuy(HOME), HOLD));
    game.tick(&[]);
    game.hold(A, HoldAction::ChipIn(placeholder), HOLD);
    game.tick(&[]);
    assert_eq!(
        [game.wallet(A), game.wallet(B), game.wallet(C)],
        [230, 0, 250]
    );
    (game, [free_one, worker, parked], bot, placeholder)
}

#[test]
fn a_knocked_out_team_loses_its_harvesters_bots_and_holograms_and_its_points_open() {
    let (mut game, [free_one, worker, parked], bot, placeholder) = a_team_with_everything();
    assert_eq!(game.economy.harvesters_on_map(), 5);
    let lost = |harvester, free| Event::HarvesterLost {
        team: T0,
        harvester,
        free,
        returns_in: None,
    };
    let refund = |player| Event::MoneyMoved {
        player,
        team: T0,
        credits: 50,
        way: Way::In,
        reason: Reason::Refund,
    };
    assert_eq!(
        said(&game.tick(&[Input::TeamOut { team: T0 }])),
        [
            Event::TeamOut { team: T0 },
            Event::RepairBotGone {
                team: T0,
                building: HOME,
                bot
            },
            // The hologram's contributors, in the order of their ids.
            refund(A),
            refund(C),
            Event::PlaceholderGone {
                team: T0,
                building: HOME,
                placeholder,
                cause: HologramEnd::Died
            },
            Event::PointFreed {
                point: F0,
                team: T0
            },
            lost(free_one, true),
            Event::PointFreed {
                point: P0,
                team: T0
            },
            lost(worker, false),
            lost(parked, false),
            Event::FirstSpotOpened {
                point: F0,
                team: T0
            },
        ]
    );
    // The hologram refunded first: what was chipped in is back (the restart replaces it at the move).
    assert_eq!(
        [game.wallet(A), game.wallet(B), game.wallet(C)],
        [280, 0, 300]
    );
    assert_eq!(
        game.economy.harvesters_on_map(),
        2,
        "teams 1 and 2's free ones"
    );
    for harvester in [free_one, worker, parked] {
        assert_eq!(game.economy.harvester(harvester), None);
    }
    assert_eq!(game.economy.harvesters(&game.tuning, T0), None);
    assert_eq!(game.economy.bots_at(HOME).map(|seen| seen.value), Some(0));
    assert_eq!(game.economy.placeholder(&game.tuning, placeholder), None);
    for point in [F0, P0] {
        assert_eq!(
            game.economy.point_holder(point).map(|seen| seen.value),
            Some(None)
        );
    }
    assert!(!game.economy.first_spot(T0).expect("a team").value.protected);
    // Its first spot is anyone's now, and the run aboard was lost with its harvester.
    let theirs = enemy_buys(&mut game);
    assert!(has(
        &game.tick(&[placed(theirs, F0, ENEMY)]),
        Event::PointHeld {
            point: F0,
            team: T1,
            harvester: theirs,
            free: false
        }
    ));
    ignored(
        &mut game,
        Input::HarvesterDeposited { harvester: worker },
        Refusal::UnknownId,
    );
}

#[test]
fn a_knock_out_leaves_the_other_teams_bots_alone() {
    let mut game = four_players(cheap());
    let theirs = built(&game.hold(ENEMY, HoldAction::BuildBot(BuildingId(1)), HOLD));
    let events = game.tick(&[Input::TeamOut { team: T0 }]);
    assert!(!has(
        &events,
        Event::RepairBotGone {
            team: T1,
            building: BuildingId(1),
            bot: theirs
        }
    ));
    assert_eq!(
        game.economy.bots_at(BuildingId(1)).map(|seen| seen.value),
        Some(1)
    );
}

#[test]
fn a_knocked_out_team_earns_nothing_and_its_free_harvester_never_comes_back() {
    let mut game = four_players(EconomyTuning::PLACEHOLDER);
    let ours = free(&game, T0);
    game.tick(&[Input::HarvesterDestroyed { harvester: ours }]);
    // On its way back, the free one was lost already and its spot opened: the knock-out says only that.
    assert_eq!(
        said(&game.tick(&[Input::TeamOut { team: T0 }])),
        [Event::TeamOut { team: T0 }]
    );
    let before = [A, B, C, ENEMY].map(|player| game.wallet(player));
    let events = game.idle(70 * SECOND);
    assert!(
        !events
            .iter()
            .any(|stamped| matches!(stamped.event, Event::HarvesterReturned { team: T0, .. }))
    );
    // The silo pays team 1 its 3 every 2 seconds, 35 times in 70 s; team 0 nothing.
    assert_eq!(
        [A, B, C, ENEMY].map(|player| game.wallet(player)),
        [before[0], before[1], before[2], before[3] + 35 * 3]
    );
}

#[test]
fn a_knocked_out_teams_players_buy_and_hold_nothing_and_no_new_player_joins_it() {
    let mut game = four_players(cheap());
    game.tick(&[Input::Left { player: B }]);
    game.tick(&[Input::TeamOut { team: T0 }]);
    let buy = Input::BuyHarvester { player: A };
    assert!(has(
        &game.tick(&[at_terminal(A), buy]),
        Event::Refused {
            player: A,
            team: T0,
            input: buy,
            why: Refusal::TeamIsOut
        }
    ));
    // A hold is refused once, not once a tick, and the core offers him nothing.
    let refusals = game
        .hold(A, HoldAction::BuildBot(HOME), HOLD)
        .iter()
        .filter(|stamped| matches!(stamped.event, Event::Refused { .. }))
        .count();
    assert_eq!((refusals, game.wallet(A)), (1, 300));
    let prompt = game
        .economy
        .core_prompt(&game.tuning, A, HOME)
        .expect("in the match")
        .value;
    assert!(!prompt.can_build_alone && !prompt.can_team_buy);
    // A new player is refused; B, who left before the knock-out, comes back to wait for his move.
    let newcomer = Input::Joined {
        player: PlayerId(50),
        team: T0,
    };
    assert!(has(
        &game.tick(&[newcomer]),
        Event::Refused {
            player: PlayerId(50),
            team: T0,
            input: newcomer,
            why: Refusal::TeamIsOut
        }
    ));
    assert!(game.economy.hud(PlayerId(50)).is_none());
    assert!(
        game.tick(&[Input::Joined {
            player: B,
            team: T0
        }])
        .is_empty()
    );
    assert!(game.economy.present_index(B).is_some());
    assert_eq!(game.wallet(B), 300, "no second start money");
    // A second knock-out, and one of a team the match does not have, change nothing.
    ignored(&mut game, Input::TeamOut { team: T0 }, Refusal::TeamIsOut);
    ignored(
        &mut game,
        Input::TeamOut { team: TeamId(9) },
        Refusal::UnknownTeam,
    );
    // The teams in play go on.
    enemy_buys(&mut game);
}

#[test]
fn a_moved_player_restarts_with_600_on_his_new_team() {
    let (mut game, ..) = a_team_with_everything();
    game.tick(&[Input::TeamOut { team: T0 }]);
    // A holds at his fallen core before he is moved; the hold is gone after the move's tick (that the move itself
    // ends a hold is the next test's).
    game.hold(A, HoldAction::BuildBot(HOME), 2);
    assert!(game.economy.hold_progress(&game.tuning, A).is_some());
    let restart = |player, team, credits, way| Event::MoneyMoved {
        player,
        team,
        credits,
        way,
        reason: Reason::Restart,
    };
    // His wallet with the refund (280) goes out, booked to his old team; 600 comes in, booked to the new one.
    assert_eq!(
        said(&game.tick(&[Input::PlayerMoved {
            player: A,
            team: T1
        }])),
        [
            restart(A, T0, 280, Way::Out),
            restart(A, T1, 600, Way::In),
            Event::PlayerMoved {
                player: A,
                from: T0,
                to: T1
            },
        ]
    );
    assert_eq!(game.wallet(A), 600);
    assert!(game.economy.hold_progress(&game.tuning, A).is_none());
    assert_eq!(
        game.economy.team_players(T1).collect::<Vec<_>>(),
        [A, ENEMY]
    );
    assert_eq!(game.economy.team_players(T0).collect::<Vec<_>>(), [B, C]);
    let buy = Input::BuyHarvester { player: A };
    assert!(has(
        &game.tick(&[buy]),
        Event::Refused {
            player: A,
            team: T1,
            input: buy,
            why: Refusal::WrongZone
        }
    ));
    let at_his_terminal = Input::Presence {
        player: A,
        zone: ZoneId::BuyTerminal(T1),
    };
    assert!(
        game.tick(&[at_his_terminal, buy])
            .iter()
            .any(|stamped| matches!(
                stamped.event,
                Event::HarvesterBought {
                    team: T1,
                    buyer: A,
                    price: 10,
                    ..
                }
            ))
    );
    assert_eq!(game.wallet(A), 590);
    // An empty wallet has nothing to take out: only the 600 comes in.
    assert_eq!(
        said(&game.tick(&[Input::PlayerMoved {
            player: B,
            team: T2
        }])),
        [
            restart(B, T2, 600, Way::In),
            Event::PlayerMoved {
                player: B,
                from: T0,
                to: T2
            },
        ]
    );
}

#[test]
fn a_hold_kept_down_through_the_move_starts_again_on_his_new_team() {
    let mut game = four_players(cheap());
    game.tick(&[Input::TeamOut { team: T0 }]);
    let theirs = HoldAction::BuildBot(BuildingId(1));
    // At his new team's core before his move: refused once, and the key stays down through the move.
    game.hold(A, theirs, 2);
    let mut events = game.tick(&[
        Input::PlayerMoved {
            player: A,
            team: T1,
        },
        Input::Presence {
            player: A,
            zone: ZoneId::BuildingCore(BuildingId(1)),
        },
        Input::Hold {
            player: A,
            action: theirs,
        },
    ]);
    events.extend(game.hold(A, theirs, HOLD));
    assert!(
        events.iter().any(|stamped| matches!(
            stamped.event,
            Event::RepairBotBuilt {
                building: BuildingId(1),
                ..
            }
        )),
        "the move ended the spent hold"
    );
}

#[test]
fn only_a_knocked_out_teams_player_moves_and_only_to_a_team_in_play() {
    let mut game = four_players(cheap());
    ignored(
        &mut game,
        Input::PlayerMoved {
            player: A,
            team: T1,
        },
        Refusal::TeamStillIn,
    );
    ignored(
        &mut game,
        Input::PlayerMoved {
            player: PlayerId(77),
            team: T1,
        },
        Refusal::NotInMatch,
    );
    game.tick(&[Input::TeamOut { team: T0 }]);
    ignored(
        &mut game,
        Input::PlayerMoved {
            player: A,
            team: TeamId(9),
        },
        Refusal::UnknownTeam,
    );
    ignored(
        &mut game,
        Input::PlayerMoved {
            player: A,
            team: T0,
        },
        Refusal::TeamIsOut,
    );
    assert_eq!(game.wallet(A), 300);
    // Two moves of one player in a tick: the lower team id first; the second finds him in play.
    let second = Input::PlayerMoved {
        player: A,
        team: T2,
    };
    let events = game.tick(&[
        second,
        Input::PlayerMoved {
            player: A,
            team: T1,
        },
    ]);
    assert!(has(
        &events,
        Event::PlayerMoved {
            player: A,
            from: T0,
            to: T1
        }
    ));
    assert!(has(
        &events,
        Event::Ignored {
            input: second,
            why: Refusal::TeamStillIn
        }
    ));
    game.tick(&[Input::TeamOut { team: T2 }]);
    ignored(
        &mut game,
        Input::PlayerMoved {
            player: B,
            team: T2,
        },
        Refusal::TeamIsOut,
    );
    // A knock-out comes first in its tick, so a move sent with it is taken.
    let mut fresh = four_players(cheap());
    let events = fresh.tick(&[
        Input::PlayerMoved {
            player: C,
            team: T1,
        },
        Input::TeamOut { team: T0 },
    ]);
    assert!(has(
        &events,
        Event::PlayerMoved {
            player: C,
            from: T0,
            to: T1
        }
    ));
}

#[test]
fn an_away_player_moves_with_his_squad_and_rejoins_on_his_new_team() {
    let mut game = four_players(cheap());
    game.tick(&[Input::Left { player: B }, Input::Left { player: C }]);
    game.tick(&[Input::TeamOut { team: T0 }]);
    assert!(has(
        &game.tick(&[Input::PlayerMoved {
            player: B,
            team: T1
        }]),
        Event::PlayerMoved {
            player: B,
            from: T0,
            to: T1
        }
    ));
    assert!(game.economy.present_index(B).is_none(), "still away");
    assert_eq!(game.wallet(B), 600);
    let old = Input::Joined {
        player: B,
        team: T0,
    };
    assert!(has(
        &game.tick(&[old]),
        Event::Refused {
            player: B,
            team: T0,
            input: old,
            why: Refusal::OtherTeam
        }
    ));
    assert!(
        game.tick(&[Input::Joined {
            player: B,
            team: T1
        }])
        .is_empty()
    );
    assert!(game.economy.present_index(B).is_some());
    // A rejoin in the move's own tick names the new team, and is taken.
    let events = game.tick(&[
        Input::Joined {
            player: C,
            team: T2,
        },
        Input::PlayerMoved {
            player: C,
            team: T2,
        },
    ]);
    assert!(
        !events
            .iter()
            .any(|stamped| matches!(stamped.event, Event::Refused { .. } | Event::Ignored { .. })),
        "{events:?}"
    );
    assert!(game.economy.present_index(C).is_some());
    assert_eq!(game.economy.team_players(T2).collect::<Vec<_>>(), [C]);
}

/// Team 0 with a second building, 3.
const TWO_HOMES: [BuildingSetup; 4] = [
    BuildingSetup { team: T0 },
    BuildingSetup { team: T1 },
    BuildingSetup { team: T2 },
    BuildingSetup { team: T0 },
];

#[test]
fn a_knock_out_clears_a_teams_buildings_in_the_order_of_their_ids() {
    // B's bot stands at team 0's second building, and C's hologram, with A's chip-in, at its first: the first's go
    // first, whatever they are, then the second's (the rust reviewer's L2 of 8b-1a: a walk in another order is seen).
    let setup = EconomySetup {
        buildings: &TWO_HOMES,
        ..SETUP
    };
    let mut game = Match::on(&setup, cheap());
    game.tick(&[
        Input::Joined {
            player: A,
            team: T0,
        },
        Input::Joined {
            player: B,
            team: T0,
        },
        Input::Joined {
            player: C,
            team: T0,
        },
    ]);
    let second = BuildingId(3);
    let bot = built(&game.hold(B, HoldAction::BuildBot(second), HOLD));
    game.tick(&[]);
    let placeholder = hologram(&game.hold(C, HoldAction::TeamBuy(HOME), HOLD));
    game.tick(&[]);
    game.hold(A, HoldAction::ChipIn(placeholder), HOLD);
    game.tick(&[]);
    let free_one = free(&game, T0);
    let refund = |player| Event::MoneyMoved {
        player,
        team: T0,
        credits: 50,
        way: Way::In,
        reason: Reason::Refund,
    };
    assert_eq!(
        said(&game.tick(&[Input::TeamOut { team: T0 }])),
        [
            Event::TeamOut { team: T0 },
            refund(A),
            refund(C),
            Event::PlaceholderGone {
                team: T0,
                building: HOME,
                placeholder,
                cause: HologramEnd::Died
            },
            Event::RepairBotGone {
                team: T0,
                building: second,
                bot
            },
            // Never placed, its free harvester waited on the map.
            Event::HarvesterLost {
                team: T0,
                harvester: free_one,
                free: true,
                returns_in: None
            },
            Event::FirstSpotOpened {
                point: F0,
                team: T0
            },
        ]
    );
}

#[test]
fn players_moved_in_one_tick_move_in_the_order_of_their_ids() {
    // The lower id goes to the higher team, so the order is by player, then team (the rust reviewer's L2 of 8b-1a: the
    // fields in another order are seen).
    let mut game = four_players(cheap());
    game.tick(&[Input::TeamOut { team: T0 }]);
    let restart = |player, team, credits, way| Event::MoneyMoved {
        player,
        team,
        credits,
        way,
        reason: Reason::Restart,
    };
    let moved = |player, to| Event::PlayerMoved {
        player,
        from: T0,
        to,
    };
    assert_eq!(
        said(&game.tick(&[
            Input::PlayerMoved {
                player: B,
                team: T1
            },
            Input::PlayerMoved {
                player: A,
                team: T2
            },
        ])),
        [
            restart(A, T0, 300, Way::Out),
            restart(A, T2, 600, Way::In),
            moved(A, T2),
            restart(B, T0, 300, Way::Out),
            restart(B, T1, 600, Way::In),
            moved(B, T1),
        ]
    );
    assert_eq!(
        game.economy.team_players(T1).collect::<Vec<_>>(),
        [B, ENEMY]
    );
    assert_eq!(game.economy.team_players(T2).collect::<Vec<_>>(), [A]);
}
