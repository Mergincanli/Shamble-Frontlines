#![cfg(test)]
//! The data the UI will need (Mustafa's item 6e): each value and its tag, by his answer of 2026-11-29 (TAGS): his own
//! money for the owner, money and income for his team on the leaderboard, nothing of either for an enemy; what stands
//! on the map is public that it is there.

use super::economy::{Event, HoldAction, Input, Reason, Refusal, Stamped, Way};
use super::ids::{BuildingId, PlayerId, PointId};
use super::income::{IncomeMeter, Source};
use super::tests_rules::{
    A, B, ENEMY, F0, HOLD, HOME, Match, SECOND, T0, T1, built, drive, four_players, free, hologram,
    no_silo, run,
};
use super::tuning::EconomyTuning;
use super::view::{Anchor, FreeHarvester, PointHolder, Visibility};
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
    // A run, and a bot of his: the run's 500 shows as runs, the bot's pay as repair shares.
    let harvester = free(&game, T0);
    let events = run(&mut game, harvester, F0);
    observe(&game, &events, &mut meter);
    let events = game.hold(A, HoldAction::BuildBot(HOME), HOLD);
    let bot = built(&events);
    observe(&game, &events, &mut meter);
    let events = game.tick(&[Input::RepairTick {
        bot,
        player_payout: 14,
    }]);
    observe(&game, &events, &mut meter);
    let row = game
        .economy
        .board_row(&game.tuning, &meter, A)
        .expect("A")
        .value;
    assert_eq!(row.repair_bots, 1);
    assert_eq!(row.income.credits[Source::Run.index()], 500);
    assert_eq!(
        row.income.credits[Source::RepairShare.index()],
        7,
        "half of a player's 14"
    );
    assert_eq!(row.income.credits[Source::BuyerShare.index()], 0);
    // A minute later the run has left the window; the silo goes on.
    let events = game.idle(60 * SECOND);
    observe(&game, &events, &mut meter);
    let income = game
        .economy
        .board_row(&game.tuning, &meter, A)
        .expect("A")
        .value
        .income;
    assert_eq!(income.credits[Source::Run.index()], 0);
    assert!(income.credits[Source::Silo.index()] > 0);
}

#[test]
fn a_refund_or_a_restart_is_money_and_not_income() {
    let mut game = four_players(no_silo());
    let mut meter = IncomeMeter::new();
    let events = game.hold(A, HoldAction::TeamBuy(HOME), HOLD);
    let placeholder = hologram(&events);
    observe(&game, &events, &mut meter);
    let events = game.tick(&[Input::PlaceholderDestroyed { placeholder }]);
    observe(&game, &events, &mut meter);
    // His team knocked out, he restarts on another with 600 (8b-1a).
    let events = game.tick(&[
        Input::TeamOut { team: T0 },
        Input::PlayerMoved {
            player: A,
            team: T1,
        },
    ]);
    assert_eq!(game.wallet(A), 600);
    observe(&game, &events, &mut meter);
    let income = game
        .economy
        .board_row(&game.tuning, &meter, A)
        .expect("A")
        .value
        .income;
    assert_eq!(income.credits, [0; 4]);
}

/// INCOME-TAIL (b), the rules builder's default: a player the split moves to a new team has his buckets emptied at the
/// move, the window still the match's last minute, so his new team sees only what he earns with them, the income of
/// his move's own tick after the move included; a player who did not move keeps his.
#[test]
fn a_move_empties_his_income_window() {
    let mut game = four_players(EconomyTuning::PLACEHOLDER);
    let mut meter = IncomeMeter::new();
    // A run of team 0's free harvester pays its players 500 each, and its silo pays them at step 59's end.
    let harvester = free(&game, T0);
    let events = run(&mut game, harvester, F0);
    observe(&game, &events, &mut meter);
    let events = game.idle(119 - game.economy.tick());
    observe(&game, &events, &mut meter);
    for player in [A, B] {
        let income = game
            .economy
            .board_row(&game.tuning, &meter, player)
            .expect("a player")
            .value
            .income;
        assert_eq!(income.credits, [3, 500, 0, 0], "{player:?}");
    }
    // Step 119: team 0 is knocked out and A moves to team 1 (the split, 8b-1e); at the step's end team 1's silo pays
    // him, after his move. His row, now team 1's to see, holds that alone; B's keeps what he earned.
    let events = game.tick(&[
        Input::TeamOut { team: T0 },
        Input::PlayerMoved {
            player: A,
            team: T1,
        },
    ]);
    observe(&game, &events, &mut meter);
    let row = game.economy.board_row(&game.tuning, &meter, A).expect("A");
    assert_eq!(row.visibility, Visibility::Team(T1));
    assert_eq!(row.value.income.credits, [3, 0, 0, 0]);
    let income = game
        .economy
        .board_row(&game.tuning, &meter, B)
        .expect("B")
        .value
        .income;
    assert_eq!(income.credits, [3, 500, 0, 0]);
}

/// INCOME-TAIL (b) with his income in two of the meter's buckets (a bucket is a sixth of the window, 10 s): the move
/// empties every bucket, not only the newest.
#[test]
fn a_move_empties_every_bucket_of_his_income_window() {
    let mut game = four_players(EconomyTuning::PLACEHOLDER);
    let mut meter = IncomeMeter::new();
    let harvester = free(&game, T0);
    let events = run(&mut game, harvester, F0);
    observe(&game, &events, &mut meter);
    // Through step 418: the run's 500 and the silo's pay of steps 59 to 299 in the first 10 s, its pay of step 359 in
    // the next.
    let events = game.idle(419 - game.economy.tick());
    observe(&game, &events, &mut meter);
    let income = game
        .economy
        .board_row(&game.tuning, &meter, A)
        .expect("A")
        .value
        .income;
    assert_eq!(income.credits, [18, 500, 0, 0]);
    // Step 419: team 0 is knocked out and A moves to team 1, whose silo pays him at the step's end.
    let events = game.tick(&[
        Input::TeamOut { team: T0 },
        Input::PlayerMoved {
            player: A,
            team: T1,
        },
    ]);
    observe(&game, &events, &mut meter);
    let row = game.economy.board_row(&game.tuning, &meter, A).expect("A");
    assert_eq!(row.value.income.credits, [3, 0, 0, 0]);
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
fn the_teams_harvesters_are_its_own_and_each_says_free_or_bought() {
    let mut game = four_players(no_silo());
    let harvesters = game.economy.harvesters(&game.tuning, T0).expect("a team");
    assert_eq!(harvesters.visibility, Visibility::Team(T0));
    let view = harvesters.value;
    assert_eq!(
        (view.free, view.bought, view.next_price, view.map_full),
        (FreeHarvester::Waiting, 0, 1_000, false)
    );
    let ours = free(&game, T0);
    game.tick(&[drive(ours, F0)]);
    let seen = game.economy.harvester(ours).expect("alive");
    assert_eq!(seen.visibility, Visibility::Team(T0));
    assert_eq!(
        (
            seen.value.free,
            seen.value.buyer,
            seen.value.point,
            seen.value.loaded
        ),
        (true, None, Some(F0), false)
    );
    assert_eq!(
        game.economy
            .harvesters(&game.tuning, T0)
            .expect("a team")
            .value
            .free,
        FreeHarvester::Working(F0)
    );
    game.tick(&[Input::HarvesterDestroyed { harvester: ours }]);
    assert_eq!(game.economy.harvester(ours), None, "destroyed");
    assert_eq!(
        game.economy
            .harvesters(&game.tuning, T0)
            .expect("a team")
            .value
            .free,
        FreeHarvester::Returning(60 * UNITS_PER_SECOND - 100)
    );
}

#[test]
fn a_first_spot_is_public_and_says_whether_it_is_still_protected() {
    let mut game = four_players(no_silo());
    let spot = game.economy.first_spot(T0).expect("a team");
    assert_eq!(
        (spot.visibility, spot.value.point, spot.value.protected),
        (Visibility::Public, F0, true)
    );
    let ours = free(&game, T0);
    game.tick(&[Input::HarvesterDestroyed { harvester: ours }]);
    assert!(!game.economy.first_spot(T0).expect("a team").value.protected);
}

#[test]
fn the_cores_prompt_and_a_holds_progress_are_the_players_own() {
    let mut game = four_players(no_silo());
    assert_eq!(
        game.economy
            .core_prompt(&game.tuning, A, HOME)
            .map(|seen| seen.visibility),
        Some(Visibility::Owner(A))
    );
    let prompt = game
        .economy
        .core_prompt(&game.tuning, A, HOME)
        .expect("A plays")
        .value;
    assert_eq!(
        (
            prompt.bot_price,
            prompt.free_slots,
            prompt.can_build_alone,
            prompt.can_team_buy
        ),
        (300, 4, true, true)
    );
    let enemy = game
        .economy
        .core_prompt(&game.tuning, ENEMY, HOME)
        .expect("ENEMY plays")
        .value;
    assert_eq!(
        (enemy.can_build_alone, enemy.can_team_buy),
        (false, false),
        "not his team's core"
    );
    game.hold(A, HoldAction::BuildBot(HOME), 30);
    let progress = game
        .economy
        .hold_progress(&game.tuning, A)
        .expect("holding");
    assert_eq!(progress.visibility, Visibility::Owner(A));
    assert_eq!(
        (
            progress.value.held,
            progress.value.needed,
            progress.value.done
        ),
        (30 * 100, 3 * UNITS_PER_SECOND, false)
    );
    game.tick(&[]);
    assert!(
        game.economy.hold_progress(&game.tuning, A).is_none(),
        "let go"
    );
}

#[test]
fn a_hologram_is_seen_near_its_building_and_its_pot_is_its_teams() {
    let mut game = four_players(no_silo());
    let placeholder = hologram(&game.hold(A, HoldAction::TeamBuy(HOME), HOLD));
    let standing: Vec<_> = game.economy.placeholders(HOME).collect();
    assert_eq!(standing.len(), 1);
    assert_eq!(
        (standing[0].visibility, standing[0].value),
        (Visibility::Spatial(Anchor::Building(HOME)), placeholder)
    );
    let pot = game
        .economy
        .placeholder(&game.tuning, placeholder)
        .expect("standing");
    assert_eq!(pot.visibility, Visibility::Team(T0));
    assert_eq!(
        (pot.value.building, pot.value.pot, pot.value.price),
        (HOME, 50, 300)
    );
    assert_eq!(
        game.economy
            .bots_at(HOME)
            .map(|seen| (seen.visibility, seen.value)),
        Some((Visibility::Team(T0), 0))
    );
    assert_eq!(game.economy.placeholders(BuildingId(1)).count(), 0);
}

#[test]
fn who_holds_a_point_is_public_and_what_it_pays_is_its_holders() {
    let mut game = four_players(no_silo());
    // Team 1's first spot, where its free harvester drives itself.
    let point = PointId(5);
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
    game.tick(&[drive(harvester, point)]);
    assert_eq!(
        game.economy.point_holder(point).map(|seen| seen.value),
        Some(Some(PointHolder {
            team: T1,
            free: true
        }))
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
    seen.extend(game.tick(&[drive(harvester, F0)]));
    seen.extend(game.tick(&[Input::HarvesterLoaded { harvester }]));
    seen.extend(game.tick(&[Input::HarvesterDeposited { harvester }]));
    seen.extend(game.tick(&[Input::HarvesterDestroyed { harvester }]));
    seen.extend(game.idle(60 * SECOND));
    let events = game.hold(A, HoldAction::TeamBuy(HOME), HOLD);
    let placeholder = hologram(&events);
    seen.extend(events);
    seen.extend(game.tick(&[Input::PlaceholderDestroyed { placeholder }]));
    let events = game.hold(A, HoldAction::BuildBot(HOME), HOLD);
    let bot = built(&events);
    seen.extend(events);
    seen.extend(game.tick(&[Input::RepairTick {
        bot,
        player_payout: 6,
    }]));
    seen.extend(game.tick(&[Input::RepairBotDestroyed { bot }]));
    seen.extend(game.tick(&[Input::BuyHarvester { player: A }]));
    seen.extend(game.tick(&[Input::Left {
        player: PlayerId(77),
    }]));
    // The enemy's team is knocked out, and the enemy moves to a team still in play.
    seen.extend(game.tick(&[Input::TeamOut { team: T1 }]));
    seen.extend(game.tick(&[Input::PlayerMoved {
        player: ENEMY,
        team: T0,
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
            Event::FirstSpotOpened { .. } => ("opened", Visibility::Public),
            Event::TeamOut { .. } => ("team out", Visibility::Public),
            Event::PlayerMoved { .. } => ("moved", Visibility::Public),
            Event::PlaceholderPlaced { building, .. } => {
                ("placed", Visibility::Spatial(Anchor::Building(building)))
            }
            Event::PlaceholderGone { building, .. } => (
                "hologram gone",
                Visibility::Spatial(Anchor::Building(building)),
            ),
            Event::Ignored { .. } => ("ignored", Visibility::AuthorityOnly),
        };
        assert_eq!(stamped.visibility, expected, "{stamped:?}");
        if let Event::MoneyMoved { .. } = stamped.event {
            assert_ne!(stamped.visibility, Visibility::Public, "no money is public");
        }
        if !kinds.contains(&kind) {
            kinds.push(kind);
        }
    }
    kinds.sort_unstable();
    assert_eq!(
        kinds,
        [
            "built",
            "chip",
            "freed",
            "gone",
            "held",
            "hologram gone",
            "ignored",
            "lost",
            "money",
            "moved",
            "opened",
            "placed",
            "refused",
            "returned",
            "run",
            "team out"
        ]
    );
    let bought = Event::HarvesterBought {
        team: T0,
        harvester: free(&game, T0),
        buyer: A,
        price: 1_000,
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
