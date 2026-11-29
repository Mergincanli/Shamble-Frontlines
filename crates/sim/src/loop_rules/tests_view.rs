#![cfg(test)]
//! The data the UI will need (Mustafa's item 6e): each value and its tag, by his answer of 2026-11-29 (TAGS): his own
//! money for the owner, money and income for his team on the leaderboard, nothing of either for an enemy.

use super::economy::{Event, Input, Reason, Refusal, Stamped, Way};
use super::ids::{BuildingId, ChipInTarget, HarvesterId, PlayerId, PointId, RepairBotId};
use super::income::{IncomeMeter, Source};
use super::tests_rules::{
    A, B, BOT, ENEMY, Match, SECOND, T0, T1, at_station, four_players, free, no_silo, run,
};
use super::tuning::EconomyTuning;
use super::view::{FreeHarvester, Visibility};
use crate::time::UNITS_PER_SECOND;

fn observe(game: &Match<'_>, events: &[Stamped], meter: &mut IncomeMeter) {
    for stamped in events {
        meter.observe(&game.tuning, stamped);
    }
}

#[test]
fn a_players_money_is_his_on_the_hud_and_his_teams_on_the_board() {
    let mut game = four_players(no_silo());
    let meter = IncomeMeter::new();
    let hud = game.economy.hud(A).expect("A plays");
    assert_eq!(hud.visibility, Visibility::Owner(A));
    assert_eq!(hud.value.wallet, 300);
    let row = game
        .economy
        .board_row(&game.tuning, &meter, ENEMY)
        .expect("ENEMY plays");
    assert_eq!(row.visibility, Visibility::Team(T1));
    assert_eq!((row.value.player, row.value.wallet), (ENEMY, 300));
    assert_eq!(
        game.economy.team_players(T0).collect::<Vec<_>>(),
        [A, B, PlayerId(3)]
    );
    game.tick(&[Input::Left { player: B }]);
    assert_eq!(
        game.economy.team_players(T0).count(),
        3,
        "a player who left keeps his line"
    );
}

#[test]
fn the_board_shows_income_by_source_as_raw_credits_over_the_last_minute() {
    let mut game = four_players(EconomyTuning::PLACEHOLDER);
    let mut meter = IncomeMeter::new();
    // Two minutes of silo alone: the window is the last 50 to 60 s; at exactly 120 s it is 50 s, with 25 payments.
    let events = game.idle(120 * SECOND - 1);
    observe(&game, &events, &mut meter);
    let income = game
        .economy
        .board_row(&game.tuning, &meter, A)
        .expect("A")
        .value
        .income;
    assert_eq!(income.window, u64::from(50 * UNITS_PER_SECOND));
    assert_eq!(income.credits, [75, 0, 0, 0]);
    assert_eq!(
        income.per_second_hundredths(Source::Silo),
        150,
        "1.5 a second reads 1.50, not 1"
    );
    // A run and a bot of his: the run's 500 shows as runs, the bot's pay as repair shares.
    let harvester = free(&game, T0);
    let events = run(&mut game, harvester, PointId(0));
    observe(&game, &events, &mut meter);
    let mut chip = Match {
        economy: game.economy.clone(),
        tuning: game.tuning,
    };
    for _ in 0..6 {
        let events = chip.tick(&[
            at_station(A),
            Input::ChipIn {
                player: A,
                target: BOT,
            },
        ]);
        observe(&chip, &events, &mut meter);
    }
    let bot = RepairBotId {
        slot: 0,
        generation: 1,
    };
    let events = chip.tick(&[Input::RepairTickPaid { bot, credits: 7 }]);
    observe(&chip, &events, &mut meter);
    let row = chip
        .economy
        .board_row(&chip.tuning, &meter, A)
        .expect("A")
        .value;
    assert_eq!(row.repair_bots, 1);
    assert_eq!(row.income.credits[Source::Run.index()], 500);
    assert_eq!(row.income.credits[Source::RepairShare.index()], 7);
    assert_eq!(row.income.credits[Source::BuyerShare.index()], 0);
    // A minute later the run has left the window; the silo goes on.
    let events = chip.idle(60 * SECOND);
    observe(&chip, &events, &mut meter);
    let income = chip
        .economy
        .board_row(&chip.tuning, &meter, A)
        .expect("A")
        .value
        .income;
    assert_eq!(income.credits[Source::Run.index()], 0);
    assert!(income.credits[Source::Silo.index()] > 0);
}

#[test]
fn income_before_any_time_passed_reads_zero() {
    let game = Match::new(no_silo());
    let meter = IncomeMeter::new();
    let income = meter.income(&game.tuning, A, game.economy.tick());
    assert_eq!((income.credits, income.window), ([0; 4], 0));
    assert_eq!(income.per_second_hundredths(Source::Run), 0);
}

#[test]
fn the_teams_harvesters_and_chip_in_are_its_own() {
    let mut game = four_players(no_silo());
    let harvesters = game.economy.harvesters(&game.tuning, T0).expect("a team");
    assert_eq!(harvesters.visibility, Visibility::Team(T0));
    assert_eq!(
        (
            harvesters.value.free,
            harvesters.value.bought,
            harvesters.value.next_price
        ),
        (FreeHarvester::Waiting, 0, Some(600))
    );
    let harvester = free(&game, T0);
    game.tick(&[Input::HarvesterPlaced {
        harvester,
        point: PointId(2),
        driver: A,
    }]);
    let view = game
        .economy
        .harvesters(&game.tuning, T0)
        .expect("a team")
        .value;
    assert_eq!(view.free, FreeHarvester::Working(PointId(2)));
    game.tick(&[Input::HarvesterDestroyed { harvester }]);
    let view = game
        .economy
        .harvesters(&game.tuning, T0)
        .expect("a team")
        .value;
    assert_eq!(
        view.free,
        FreeHarvester::Returning(20 * UNITS_PER_SECOND - 100)
    );
    let chip = game.economy.chip_in(&game.tuning, BOT).expect("a building");
    assert_eq!(chip.visibility, Visibility::Team(T0));
    assert_eq!(
        game.economy
            .chip_in(&game.tuning, ChipInTarget::RepairBot(BuildingId(1)))
            .map(|seen| seen.visibility),
        Some(Visibility::Team(T1))
    );
}

#[test]
fn who_holds_a_point_is_public_and_what_it_pays_is_its_holders() {
    let mut game = four_players(no_silo());
    let point = PointId(1);
    assert_eq!(
        game.economy
            .point_holder(point)
            .map(|seen| (seen.visibility, seen.value)),
        Some((Visibility::Public, None))
    );
    assert_eq!(
        game.economy.point_next_run(&game.tuning, point),
        None,
        "nobody holds it: nobody sees its pay"
    );
    let harvester = free(&game, T1);
    game.tick(&[Input::HarvesterPlaced {
        harvester,
        point,
        driver: ENEMY,
    }]);
    assert_eq!(
        game.economy.point_holder(point).map(|seen| seen.value),
        Some(Some(T1))
    );
    let pay = game
        .economy
        .point_next_run(&game.tuning, point)
        .expect("held");
    assert_eq!((pay.visibility, pay.value), (Visibility::Team(T1), 500));
}

#[test]
fn every_event_carries_its_tick_and_who_may_see_it_and_no_money_is_public() {
    let mut game = four_players(no_silo());
    let mut seen = Vec::new();
    // A tick of each kind of event.
    let harvester = free(&game, T0);
    seen.extend(game.tick(&[Input::HarvesterPlaced {
        harvester,
        point: PointId(0),
        driver: A,
    }]));
    seen.extend(game.tick(&[Input::HarvesterLoaded { harvester }]));
    seen.extend(game.tick(&[Input::HarvesterDeposited { harvester }]));
    seen.extend(game.tick(&[Input::HarvesterDestroyed { harvester }]));
    seen.extend(game.idle(20 * SECOND));
    for _ in 0..6 {
        seen.extend(game.tick(&[
            at_station(A),
            Input::ChipIn {
                player: A,
                target: BOT,
            },
        ]));
    }
    let bot = RepairBotId {
        slot: 0,
        generation: 1,
    };
    seen.extend(game.tick(&[Input::RepairTickPaid { bot, credits: 3 }]));
    seen.extend(game.tick(&[Input::RepairBotDestroyed { bot }]));
    seen.extend(game.tick(&[Input::BuyHarvester { player: A }]));
    seen.extend(game.tick(&[Input::Left {
        player: PlayerId(77),
    }]));
    let mut kinds = Vec::new();
    for stamped in &seen {
        assert_eq!(stamped.visibility, stamped.event.visibility());
        let (kind, expected) = match stamped.event {
            Event::MoneyMoved { player, .. } => ("money", Visibility::Owner(player)),
            Event::Refused { player, .. } => ("refused", Visibility::Owner(player)),
            Event::HarvesterLost { team, .. } => ("lost", Visibility::Team(team)),
            Event::HarvesterReturned { team, .. } => ("returned", Visibility::Team(team)),
            Event::RunPaid { team, .. } => ("run", Visibility::Team(team)),
            Event::ChipInProgress { team, .. } => ("chip", Visibility::Team(team)),
            Event::RepairBotBuilt { team, .. } => ("built", Visibility::Team(team)),
            Event::RepairBotGone { team, .. } => ("gone", Visibility::Team(team)),
            Event::HarvesterBought { team, .. } => ("bought", Visibility::Team(team)),
            Event::PointHeld { .. } => ("held", Visibility::Public),
            Event::PointFreed { .. } => ("freed", Visibility::Public),
            Event::Ignored { .. } => ("ignored", Visibility::AuthorityOnly),
        };
        assert_eq!(stamped.visibility, expected, "{stamped:?}");
        if !kinds.contains(&kind) {
            kinds.push(kind);
        }
    }
    kinds.sort_unstable();
    assert_eq!(
        kinds,
        [
            "built", "chip", "freed", "gone", "held", "ignored", "lost", "money", "refused",
            "returned", "run"
        ]
    );
    let bought = Event::HarvesterBought {
        team: T0,
        harvester: HarvesterId {
            slot: 1,
            generation: 1,
        },
        buyer: A,
        price: 600,
    };
    assert_eq!(bought.visibility(), Visibility::Team(T0));
    // Ticks: each event carries the tick of the step that made it, counted from 0.
    let mut fresh = Match::new(no_silo());
    fresh.idle(5);
    let events = fresh.tick(&[Input::Joined {
        player: A,
        team: T0,
    }]);
    assert_eq!(
        events
            .iter()
            .map(|stamped| stamped.tick)
            .collect::<Vec<_>>(),
        [5]
    );
    assert!(matches!(
        events[0].event,
        Event::MoneyMoved {
            way: Way::In,
            reason: Reason::Start,
            ..
        }
    ));
    let wrong = fresh.tick(&[Input::BuyHarvester { player: A }]);
    assert!(matches!(
        wrong[..],
        [Stamped {
            tick: 6,
            event: Event::Refused {
                why: Refusal::WrongZone,
                ..
            },
            ..
        }]
    ));
}
