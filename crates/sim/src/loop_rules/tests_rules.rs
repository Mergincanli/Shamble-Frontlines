#![cfg(test)]
//! Each rule of the economy with exact numbers, on the placeholder table unless a test says otherwise. The main line's
//! events (a harvester loaded, deposited or destroyed, a repair tick paid, a bot destroyed) are played by the tests as
//! scripted stand-ins (Mustafa's item 7).

use super::economy::{
    BuildingSetup, Economy, EconomySetup, Event, Input, MAX_PLAYER_RECORDS, PointSetup, Reason,
    Refusal, SetupError, Stamped, Way,
};
use super::ids::{
    BuildingId, ChipInTarget, HarvesterId, PlayerId, PointId, RepairBotId, TeamId, ZoneId,
};
use super::tuning::{CheckedTuning, EconomyTuning, SiloPay, TuningError};
use crate::time::UNITS_PER_SECOND;

/// Four points (the last one richer) and one repair building per team.
pub(super) const POINTS: [PointSetup; 4] = [
    PointSetup {
        richness_percent: 100,
    },
    PointSetup {
        richness_percent: 100,
    },
    PointSetup {
        richness_percent: 100,
    },
    PointSetup {
        richness_percent: 150,
    },
];
pub(super) const BUILDINGS: [BuildingSetup; 3] = [
    BuildingSetup { team: TeamId(0) },
    BuildingSetup { team: TeamId(1) },
    BuildingSetup { team: TeamId(2) },
];
pub(super) const SETUP: EconomySetup<'static> = EconomySetup {
    teams: 3,
    points: &POINTS,
    buildings: &BUILDINGS,
};

/// Ticks in a second at the build's rate.
pub(super) const SECOND: u32 = crate::TICK_HZ;

pub(super) struct Match<'t> {
    pub(super) economy: Economy,
    pub(super) tuning: CheckedTuning<'t>,
}

impl<'t> Match<'t> {
    pub(super) fn new(tuning: EconomyTuning<'t>) -> Self {
        Self {
            economy: Economy::new(&SETUP).expect("a setup that passes"),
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
pub(super) const T0: TeamId = TeamId(0);
pub(super) const T1: TeamId = TeamId(1);
const P0: PointId = PointId(0);
const P1: PointId = PointId(1);
const RICH: PointId = PointId(3);
pub(super) const HOME: BuildingId = BuildingId(0);
pub(super) const BOT: ChipInTarget = ChipInTarget::RepairBot(HOME);

pub(super) fn no_silo() -> EconomyTuning<'static> {
    EconomyTuning {
        silo_credits: 0,
        ..EconomyTuning::PLACEHOLDER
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

/// Places a harvester, loads it and deposits the run in three ticks; the deposit's events.
pub(super) fn run(game: &mut Match<'_>, harvester: HarvesterId, point: PointId) -> Vec<Stamped> {
    game.tick(&[Input::HarvesterPlaced {
        harvester,
        point,
        driver: A,
    }]);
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

pub(super) fn at_station(player: PlayerId) -> Input {
    Input::Presence {
        player,
        zone: ZoneId::RepairStation(HOME),
    }
}

pub(super) fn press(player: PlayerId) -> Input {
    Input::ChipIn {
        player,
        target: BOT,
    }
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

/// Gives every present player of team 0 `runs` runs' pay from point 1.
fn earn(game: &mut Match<'_>, runs: u32) {
    let harvester = free(game, T0);
    for _ in 0..runs {
        run(game, harvester, P1);
    }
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
fn a_silo_split_between_the_team_moves_the_odd_credit_round() {
    let tuning = EconomyTuning {
        silo_pay: SiloPay::SplitTeam,
        ..EconomyTuning::PLACEHOLDER
    };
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
    ]);
    let first = game.idle(2 * SECOND - 1);
    assert_eq!(
        [
            money_in(&first, A, Reason::Silo),
            money_in(&first, B, Reason::Silo)
        ],
        [2, 1]
    );
    let second = game.idle(2 * SECOND);
    assert_eq!(
        [
            money_in(&second, A, Reason::Silo),
            money_in(&second, B, Reason::Silo)
        ],
        [1, 2]
    );
}

#[test]
fn a_run_pays_500_to_each_present_player_of_the_team_on_deposit() {
    let mut game = four_players(no_silo());
    game.tick(&[Input::Left { player: C }]);
    let harvester = free(&game, T0);
    let events = run(&mut game, harvester, P0);
    assert_eq!(
        [
            game.wallet(A),
            game.wallet(B),
            game.wallet(C),
            game.wallet(ENEMY)
        ],
        [800, 800, 300, 300]
    );
    assert!(has(
        &events,
        Event::RunPaid {
            team: T0,
            harvester,
            per_player: 500
        }
    ));
}

#[test]
fn a_point_runs_low_to_its_floor_and_never_to_zero() {
    let mut game = four_players(no_silo());
    let harvester = free(&game, T0);
    game.tick(&[Input::HarvesterPlaced {
        harvester,
        point: P0,
        driver: A,
    }]);
    let mut pays = Vec::new();
    for _ in 0..1_000 {
        game.tick(&[Input::HarvesterLoaded { harvester }]);
        let events = game.tick(&[Input::HarvesterDeposited { harvester }]);
        pays.push(money_in(&events, A, Reason::Run));
    }
    assert_eq!(
        pays[..12],
        [500, 500, 450, 400, 350, 300, 250, 200, 150, 100, 75, 75]
    );
    assert!(pays[12..].iter().all(|pay| *pay == 75));
}

#[test]
fn a_depleted_point_refills_one_run_a_period_when_the_dial_is_on() {
    let tuning = EconomyTuning {
        refill_period: 10 * UNITS_PER_SECOND,
        ..no_silo()
    };
    let mut game = four_players(tuning);
    let harvester = free(&game, T0);
    for _ in 0..12 {
        run(&mut game, harvester, P0);
    }
    assert_eq!(
        game.economy
            .point_next_run(&game.tuning, P0)
            .map(|seen| seen.value),
        Some(75)
    );
    // The joining tick and 36 ticks of runs passed; 100 s in all make 10 periods: 10 runs back, 2 still taken.
    game.idle(100 * SECOND - 37);
    assert_eq!(
        game.economy
            .point_next_run(&game.tuning, P0)
            .map(|seen| seen.value),
        Some(450)
    );
}

#[test]
fn a_richer_point_pays_its_share_more() {
    let mut game = four_players(no_silo());
    let harvester = free(&game, T0);
    let events = run(&mut game, harvester, RICH);
    assert_eq!(money_in(&events, A, Reason::Run), 750);
}

#[test]
fn a_harvester_destroyed_on_its_way_home_loses_its_load() {
    let mut game = four_players(no_silo());
    let harvester = free(&game, T0);
    game.tick(&[Input::HarvesterPlaced {
        harvester,
        point: P0,
        driver: A,
    }]);
    game.tick(&[Input::HarvesterLoaded { harvester }]);
    game.tick(&[Input::HarvesterDestroyed { harvester }]);
    let events = game.tick(&[Input::HarvesterDeposited { harvester }]);
    assert_eq!(refusal(&events), Some(Refusal::UnknownId));
    assert_eq!(game.wallet(A), 300);
}

#[test]
fn the_free_harvester_comes_back_free_after_20_seconds() {
    let mut game = four_players(no_silo());
    let first = free(&game, T0);
    let events = game.tick(&[Input::HarvesterDestroyed { harvester: first }]);
    assert!(has(
        &events,
        Event::HarvesterLost {
            team: T0,
            harvester: first,
            returns_in: Some(20 * UNITS_PER_SECOND)
        }
    ));
    // The destroying tick counts down too: 599 more ticks bring it back.
    assert!(game.idle(20 * SECOND - 2).is_empty());
    let back = game.idle(1);
    let second = HarvesterId {
        slot: first.slot,
        generation: first.generation + 1,
    };
    let returned = Event::HarvesterReturned {
        team: T0,
        harvester: second,
    };
    assert_eq!(
        back.iter().map(|stamped| stamped.event).collect::<Vec<_>>(),
        [returned]
    );
    assert_eq!(game.economy.free_harvester(T0), Some(second));
    let events = game.tick(&[Input::HarvesterLoaded { harvester: first }]);
    assert_eq!(refusal(&events), Some(Refusal::UnknownId));
    assert_eq!(game.wallet(A), 300, "the return is free");
}

#[test]
fn a_point_is_held_by_one_team_at_a_time() {
    let mut game = four_players(no_silo());
    let ours = free(&game, T0);
    let theirs = free(&game, T1);
    game.tick(&[Input::HarvesterPlaced {
        harvester: ours,
        point: P0,
        driver: A,
    }]);
    let take = Input::HarvesterPlaced {
        harvester: theirs,
        point: P0,
        driver: ENEMY,
    };
    let events = game.tick(&[take]);
    assert!(has(
        &events,
        Event::Refused {
            player: ENEMY,
            team: T1,
            input: take,
            why: Refusal::PointHeld
        }
    ));
    assert_eq!(
        game.economy.point_holder(P0).map(|seen| seen.value),
        Some(Some(T0))
    );
    let events = game.tick(&[Input::HarvesterDestroyed { harvester: ours }]);
    assert!(has(
        &events,
        Event::PointFreed {
            point: P0,
            team: T0
        }
    ));
    let events = game.tick(&[take]);
    assert!(has(
        &events,
        Event::PointHeld {
            point: P0,
            team: T1,
            harvester: theirs
        }
    ));
}

#[test]
fn a_bought_harvester_costs_600_then_900_then_1300_at_the_buy_terminal() {
    let mut game = four_players(no_silo());
    let events = game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]);
    assert_eq!(refusal(&events), Some(Refusal::NoMoney));
    earn(&mut game, 6); // 300 + 500 + 500 + 450 + 400 + 350 + 300
    assert_eq!(game.wallet(A), 2_800);
    let events = game.tick(&[Input::BuyHarvester { player: A }]);
    assert_eq!(refusal(&events), Some(Refusal::WrongZone));
    for (price, left) in [(600, 2_200), (900, 1_300), (1_300, 0)] {
        let events = game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]);
        assert!(events.iter().any(|stamped| matches!(
            stamped.event,
            Event::HarvesterBought { price: paid, .. } if paid == price
        )));
        assert_eq!(game.wallet(A), left);
    }
    earn(&mut game, 10);
    let events = game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]);
    assert_eq!(refusal(&events), Some(Refusal::CapReached));
    let view = game
        .economy
        .harvesters(&game.tuning, T0)
        .expect("a team")
        .value;
    assert_eq!((view.bought, view.next_price), (3, None));
}

#[test]
fn past_the_price_table_each_harvester_costs_the_last_step_more() {
    let tuning = EconomyTuning {
        max_bought_harvesters: 6,
        ..EconomyTuning::PLACEHOLDER
    };
    let prices: Vec<Option<u32>> = (0..6).map(|held| tuning.harvester_price(held)).collect();
    assert_eq!(
        prices,
        [
            Some(600),
            Some(900),
            Some(1_300),
            Some(1_700),
            Some(2_100),
            Some(2_500)
        ]
    );
    let one: [u32; 1] = [500];
    let single = EconomyTuning {
        harvester_prices: &one,
        ..tuning
    };
    assert_eq!(single.harvester_price(2), Some(1_500));
    let none = EconomyTuning {
        harvester_prices: &[],
        max_bought_harvesters: 0,
        ..tuning
    };
    assert!(none.check().is_ok());
    assert_eq!(none.harvester_price(0), None);
}

#[test]
fn the_buyer_gets_25_percent_on_top_and_nobody_pays_for_it() {
    let mut game = four_players(no_silo());
    earn(&mut game, 1);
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
}

#[test]
fn an_away_buyer_gets_his_share_only_when_the_switch_says_so() {
    for (switch, share) in [(true, 125), (false, 0)] {
        let tuning = EconomyTuning {
            pay_away_investors: switch,
            ..no_silo()
        };
        let mut game = four_players(tuning);
        earn(&mut game, 1);
        let harvester = bought(&game.tick(&[at_terminal(A), Input::BuyHarvester { player: A }]));
        game.tick(&[Input::Left { player: A }]);
        let events = run(&mut game, harvester, P0);
        assert_eq!(money_in(&events, A, Reason::Run), 0, "away: no run pay");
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
            returns_in: None
        }
    ));
    assert!(
        game.idle(30 * SECOND).is_empty(),
        "a bought one never comes back"
    );
    let view = game
        .economy
        .harvesters(&game.tuning, T0)
        .expect("a team")
        .value;
    assert_eq!((view.bought, view.next_price), (0, Some(600)));
    let events = game.tick(&[at_terminal(B), Input::BuyHarvester { player: B }]);
    assert!(events.iter().any(|stamped| matches!(
        stamped.event,
        Event::HarvesterBought {
            buyer: B,
            price: 600,
            ..
        }
    )));
}

#[test]
fn six_presses_of_50_build_a_repair_bot_of_300() {
    let mut game = four_players(no_silo());
    for count in 1..=6 {
        let events = game.tick(&[at_station(A), press(A)]);
        assert!(has(
            &events,
            Event::ChipInProgress {
                team: T0,
                target: BOT,
                pot: 50 * count,
                price: 300
            }
        ));
        let built = Event::RepairBotBuilt {
            team: T0,
            building: HOME,
            bot: RepairBotId {
                slot: 0,
                generation: 1,
            },
            price: 300,
        };
        assert_eq!(has(&events, built), count == 6);
    }
    assert_eq!(game.wallet(A), 0);
    let view = game
        .economy
        .chip_in(&game.tuning, BOT)
        .expect("a building")
        .value;
    assert_eq!((view.pot, view.bots, view.max_bots), (0, 1, 4));
    let events = game.tick(&[at_station(A), press(A)]);
    assert_eq!(refusal(&events), Some(Refusal::NoMoney));
}

#[test]
fn the_last_press_moves_only_what_is_missing() {
    let tuning = EconomyTuning {
        chip_in_press: 70,
        ..no_silo()
    };
    let mut game = four_players(tuning);
    for _ in 0..5 {
        game.tick(&[at_station(A), press(A)]);
    }
    assert_eq!(game.wallet(A), 0, "70 four times, then 20");
    assert_eq!(
        game.economy
            .chip_in(&game.tuning, BOT)
            .map(|seen| seen.value.bots),
        Some(1)
    );
}

#[test]
fn a_press_needs_the_station_its_own_team_and_room_for_a_bot() {
    let mut game = four_players(no_silo());
    let events = game.tick(&[press(A)]);
    assert_eq!(refusal(&events), Some(Refusal::WrongZone));
    let events = game.tick(&[
        Input::Presence {
            player: ENEMY,
            zone: ZoneId::RepairStation(HOME),
        },
        press(ENEMY),
    ]);
    assert_eq!(refusal(&events), Some(Refusal::OtherTeam));
    earn(&mut game, 6);
    for _ in 0..4 * 6 {
        game.tick(&[at_station(A), press(A)]);
    }
    assert_eq!(
        game.economy
            .chip_in(&game.tuning, BOT)
            .map(|seen| seen.value.bots),
        Some(4)
    );
    let events = game.tick(&[at_station(A), press(A)]);
    assert_eq!(refusal(&events), Some(Refusal::BuildingFull));
    let events = game.tick(&[Input::RepairBotDestroyed {
        bot: RepairBotId {
            slot: 2,
            generation: 1,
        },
    }]);
    assert!(matches!(
        events[..],
        [Stamped {
            event: Event::RepairBotGone { .. },
            ..
        }]
    ));
    let events = game.tick(&[at_station(A), press(A)]);
    assert_eq!(refusal(&events), None);
}

/// A puts in 150, B 100, C 50 for the home building's first bot.
pub(super) fn bot_of_three(game: &mut Match<'_>) -> RepairBotId {
    for player in [A, A, A, B, B, C] {
        game.tick(&[at_station(player), press(player)]);
    }
    RepairBotId {
        slot: 0,
        generation: 1,
    }
}

#[test]
fn a_repair_bots_pay_is_split_rounded_down_with_the_odd_credit_rotating() {
    let mut game = four_players(no_silo());
    let bot = bot_of_three(&mut game);
    let mut got = Vec::new();
    for _ in 0..3 {
        let events = game.tick(&[Input::RepairTickPaid { bot, credits: 3 }]);
        let shares = [A, B, C].map(|player| money_in(&events, player, Reason::RepairShare));
        assert_eq!(shares.iter().sum::<u32>(), 3, "no credit lost or made");
        got.push(shares);
    }
    // 1.5, 1 and 0.5 rounded down to 1, 1, 0; the odd credit goes to A, then B, then C (his SPLIT (a)).
    assert_eq!(got, [[2, 1, 0], [1, 2, 0], [1, 1, 1]]);
}

#[test]
fn an_away_contributor_gets_his_repair_share_only_when_the_switch_says_so() {
    for (switch, shares) in [(true, [3, 2, 1]), (false, [4, 2, 0])] {
        let tuning = EconomyTuning {
            pay_away_investors: switch,
            ..no_silo()
        };
        let mut game = four_players(tuning);
        let bot = bot_of_three(&mut game);
        game.tick(&[Input::Left { player: C }]);
        let events = game.tick(&[Input::RepairTickPaid { bot, credits: 6 }]);
        assert_eq!(
            [A, B, C].map(|player| money_in(&events, player, Reason::RepairShare)),
            shares
        );
    }
}

#[test]
fn a_repair_tick_with_nobody_to_pay_changes_nothing() {
    let tuning = EconomyTuning {
        pay_away_investors: false,
        ..no_silo()
    };
    let mut game = four_players(tuning);
    for _ in 0..6 {
        game.tick(&[at_station(A), press(A)]);
    }
    game.tick(&[Input::Left { player: A }]);
    let bot = RepairBotId {
        slot: 0,
        generation: 1,
    };
    let events = game.tick(&[Input::RepairTickPaid { bot, credits: 9 }]);
    assert_eq!(refusal(&events), Some(Refusal::NobodyToPay));
    assert_eq!(game.wallet(A), 0);
}

#[test]
fn a_player_who_rejoins_finds_his_money_and_is_paid_nothing_while_away() {
    let mut game = four_players(EconomyTuning::PLACEHOLDER);
    game.tick(&[Input::Left { player: A }]);
    let away = game.wallet(A);
    game.idle(10 * SECOND);
    let harvester = free(&game, T0);
    run(&mut game, harvester, P0);
    assert_eq!(game.wallet(A), away);
    let events = game.tick(&[Input::Joined {
        player: A,
        team: T0,
    }]);
    assert_eq!(
        money_in(&events, A, Reason::Start),
        0,
        "no second start money"
    );
    assert_eq!(game.wallet(A), away);
    let events = game.tick(&[Input::Joined {
        player: A,
        team: T1,
    }]);
    assert_eq!(refusal(&events), Some(Refusal::OtherTeam));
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
    for input in [
        Input::Left {
            player: PlayerId(77),
        },
        Input::Presence {
            player: PlayerId(77),
            zone: ZoneId::BuyTerminal(T0),
        },
        Input::HarvesterLoaded { harvester: ghost },
        Input::HarvesterDeposited { harvester: far },
        Input::HarvesterDestroyed { harvester: far },
        Input::RepairBotDestroyed {
            bot: RepairBotId {
                slot: 3,
                generation: 1,
            },
        },
        Input::RepairTickPaid {
            bot: RepairBotId {
                slot: 999,
                generation: 1,
            },
            credits: 10,
        },
        Input::HarvesterPlaced {
            harvester: free(&game, T0),
            point: PointId(200),
            driver: A,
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
        Input::ChipIn {
            player: PlayerId(77),
            target: BOT,
        },
        Input::ChipIn {
            player: A,
            target: ChipInTarget::RepairBot(BuildingId(99)),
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
                max_bought_harvesters: 8,
                ..good
            },
            TuningError::TooManyBought,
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
        (
            EconomyTuning {
                run_credits: 0,
                ..good
            },
            TuningError::ZeroRun,
        ),
    ] {
        assert_eq!(tuning.check().err(), Some(error));
    }
}

#[test]
fn every_setup_the_economy_cannot_start_from_is_refused_by_name() {
    let points = [PointSetup {
        richness_percent: 100,
    }; 17];
    let buildings = [BuildingSetup { team: T0 }; 17];
    let zero = [PointSetup {
        richness_percent: 0,
    }];
    let stray = [BuildingSetup { team: TeamId(3) }];
    for (setup, error) in [
        (EconomySetup { teams: 0, ..SETUP }, SetupError::Teams),
        (EconomySetup { teams: 4, ..SETUP }, SetupError::Teams),
        (
            EconomySetup {
                points: &points,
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
    ] {
        assert_eq!(Economy::new(&setup), Err(error));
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
        let events = run(&mut game, harvester, P0);
        assert_eq!(money_in(&events, A, Reason::Run), 500, "{inputs:?}");
    }
}

#[test]
fn the_repair_station_is_always_needed_and_the_buy_terminal_only_by_its_switch() {
    let tuning = EconomyTuning {
        buy_terminal_required: false,
        ..no_silo()
    };
    let mut game = four_players(tuning);
    earn(&mut game, 1);
    let events = game.tick(&[Input::BuyHarvester { player: A }]);
    assert!(
        events
            .iter()
            .any(|stamped| matches!(stamped.event, Event::HarvesterBought { buyer: A, .. }))
    );
    let events = game.tick(&[press(A)]);
    assert_eq!(refusal(&events), Some(Refusal::WrongZone));
}

#[test]
fn a_run_never_pays_nothing_however_poor_the_point() {
    let poor = [PointSetup {
        richness_percent: 1,
    }];
    let setup = EconomySetup {
        points: &poor,
        ..SETUP
    };
    let mut game = Match::new(no_silo());
    game.economy = Economy::new(&setup).expect("a setup that passes");
    game.tick(&[Input::Joined {
        player: A,
        team: T0,
    }]);
    let harvester = free(&game, T0);
    // 500 x 100 % x 1 % is 5; past the table, 500 x 15 % x 1 % is 0.75, paid as 1.
    let mut pays = Vec::new();
    for _ in 0..12 {
        pays.push(money_in(
            &run(&mut game, harvester, PointId(0)),
            A,
            Reason::Run,
        ));
    }
    assert_eq!(pays, [5, 5, 4, 4, 3, 3, 2, 2, 1, 1, 1, 1]);
}
