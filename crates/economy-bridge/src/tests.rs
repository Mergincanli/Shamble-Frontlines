//! The bridge's native tests: the rules' own economy, stepped a tick at a time, read through the scene's members.

use super::*;
use sim::loop_rules::ids::PointId;

fn scene() -> Scene {
    Scene::create().expect("the rules take the fixed table and map")
}

fn wallet_of(scene: &Scene, player: PlayerId) -> u32 {
    scene
        .economy
        .hud(player)
        .map_or(0, |seen| seen.value.wallet)
}

/// The credits of the viewer's events of kind `kind` in the last `step` call.
fn credits(scene: &Scene, kind: u8) -> Vec<u32> {
    (0..scene.event_count())
        .filter(|&i| scene.event_kind(i) == kind)
        .map(|i| scene.event_credits(i))
        .collect()
}

/// The viewer's money that moved in the last `step` call by his events: in, less out.
fn moved(scene: &Scene) -> i64 {
    (0..scene.event_count())
        .map(|i| {
            let credits = i64::from(scene.event_credits(i));
            match scene.event_kind(i) {
                EVENT_SILO | EVENT_RUN | EVENT_BUYER_SHARE => credits,
                EVENT_PAID_HARVESTER => -credits,
                _ => 0,
            }
        })
        .sum()
}

/// Steps a tick at a time until `done` holds after a step; fails, naming `what`, if it does not within `limit` ticks.
fn step_until(scene: &mut Scene, limit: u32, what: &str, done: impl Fn(&Scene) -> bool) {
    for _ in 0..limit {
        scene.step(1);
        if done(scene) {
            return;
        }
    }
    panic!("{what}: not within {limit} ticks");
}

/// A run's pay per player from a point that has paid no run yet, priced as the rules price it (`run_pay`: the
/// depletion table's first step, never below the floor, by the point's richness, at least 1).
fn first_run_pay(scene: &Scene, point: usize) -> u32 {
    let tuning = &scene.tuning;
    let percent = tuning
        .depletion_percent
        .first()
        .copied()
        .unwrap_or(tuning.floor_percent)
        .max(tuning.floor_percent);
    let pay = u64::from(tuning.run_credits)
        * u64::from(percent)
        * u64::from(POINTS[point].richness_percent)
        / 10_000;
    u32::try_from(pay.max(1)).unwrap()
}

/// Buys a harvester at the terminal once the wallet holds its price, in the step after; returns the price as the
/// rules gave it before the buy.
fn buy(scene: &mut Scene) -> u32 {
    step_until(scene, 20_000, "the wallet holds the next price", |scene| {
        scene.wallet() >= scene.next_price()
    });
    let price = scene.next_price();
    scene.stand(PLACE_TERMINAL);
    scene.buy_harvester();
    scene.step(1);
    scene.stand(PLACE_YARD);
    price
}

#[test]
fn the_viewer_starts_with_the_tables_start_credits() {
    let scene = scene();
    assert_eq!(scene.tick(), 1);
    assert_eq!(
        scene.start_credits(),
        EconomyTuning::PLACEHOLDER.start_credits
    );
    let why = "the start credits alone after the join tick: the table's silo_period lasts more than one tick";
    assert_eq!(scene.wallet(), scene.start_credits(), "{why}");
    assert!(scene.wallet() > 0);
    assert_eq!(wallet_of(&scene, TEAMMATE), scene.start_credits(), "{why}");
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
    assert_eq!(
        tuning.silo_period % UNITS_PER_TICK,
        0,
        "the table's silo_period is a whole number of ticks"
    );
    assert_eq!(
        scene.silo_period_ticks(),
        tuning.silo_period / UNITS_PER_TICK
    );
    assert!(scene.silo_credits() > 0, "the table's silo_credits above 0");
    assert!(
        scene.silo_period_ticks() > 1,
        "the table's silo_period lasts more than one tick, so the silo test sees its ticks"
    );
    assert_eq!(scene.run_credits(), tuning.run_credits);
}

/// Money moves by the rules' own timer: the silo pays the viewer its credits when the clock reaches the end of a
/// period, and not a tick before. A tick a call, whatever the period's length, and read from the silo's own event,
/// since the bench's harvester may pay a run first (M1 of the scene's first review pass).
#[test]
fn the_silo_pays_the_viewer_at_the_end_of_its_period() {
    let mut scene = scene();
    let period = scene.silo_period_ticks();
    // Else the loop below never runs (the final look's L2 at 2a).
    assert!(
        period > scene.tick(),
        "the table's silo_period lasts more than one tick"
    );
    while scene.tick() < period {
        scene.step(1);
        let paid = credits(&scene, EVENT_SILO);
        if scene.tick() < period {
            assert!(paid.is_empty(), "silo pay at tick {}", scene.tick());
        } else {
            assert_eq!(paid, [scene.silo_credits()]);
        }
    }
}

#[test]
fn the_map_reads_are_the_benchs_numbers_and_nothing_past_them() {
    let scene = scene();
    for (place, at) in [
        (PLACE_YARD, bench::YARD),
        (PLACE_TERMINAL, bench::TERMINAL),
        (PLACE_STATION, bench::STATION),
    ] {
        assert_eq!((scene.place_x(place), scene.place_y(place)), (at.x, at.y));
    }
    // Every place lies off the east-west line, so a 0 north is a place no number names.
    assert_eq!(
        (scene.place_x(3), scene.place_y(3), scene.place_y(255)),
        (0, 0, 0)
    );
    assert_eq!(usize::from(scene.point_count()), bench::POINTS_AT.len());
    for (i, at) in bench::POINTS_AT.iter().enumerate() {
        let i = u8::try_from(i).unwrap();
        assert_eq!((scene.point_x(i), scene.point_y(i)), (at.x, at.y));
    }
    let past = scene.point_count();
    assert_eq!((scene.point_x(past), scene.point_y(past)), (0, 0));
}

/// The free harvester drives its route from the station, gathers at the team's first spot and brings its run home,
/// at the ticks the bench's numbers give; the run pays the viewer and his teammate each the run's price.
#[test]
fn the_free_harvester_drives_its_route_and_its_run_pays_each_player() {
    let mut scene = scene();
    let route = bench::route(PointId(0)).expect("the first spot");
    let speed = u32::try_from(bench::SPEED).unwrap();
    let drive = u32::try_from(bench::length(&route))
        .unwrap()
        .div_ceil(speed);
    let at = |scene: &Scene| bench::Cm {
        x: scene.harvester_x(0),
        y: scene.harvester_y(0),
    };
    assert_eq!(
        (scene.harvester_count(), scene.harvester_free(0), at(&scene)),
        (1, true, bench::STATION)
    );
    for tick in 1..=drive {
        scene.step(1);
        let travelled = i32::try_from(tick * speed).unwrap();
        assert_eq!(at(&scene), bench::along(&route, travelled));
    }
    assert_eq!(at(&scene), bench::POINTS_AT[0]);
    for _ in 1..bench::LOAD_TICKS + drive {
        scene.step(1);
        assert!(credits(&scene, EVENT_RUN).is_empty());
    }
    let mate = wallet_of(&scene, TEAMMATE);
    scene.step(1);
    let pay = first_run_pay(&scene, 0);
    assert_eq!(at(&scene), bench::STATION);
    assert_eq!(credits(&scene, EVENT_RUN), [pay]);
    assert_eq!(credits(&scene, EVENT_RUN_PAID), [pay]);
    // His teammate was paid the same run, and the silo's pay if it fell on this tick: both get it.
    let silo: u32 = credits(&scene, EVENT_SILO).iter().sum();
    assert_eq!(wallet_of(&scene, TEAMMATE), mate + pay + silo);
}

/// A buy at the terminal pays the next price as the rules gave it before the buy; the bought harvester works the next
/// point, and its run pays its buyer his share on top of the run.
#[test]
fn a_buy_at_the_terminal_pays_the_next_price_and_its_run_pays_the_buyer_his_share() {
    let mut scene = scene();
    let price = buy(&mut scene);
    assert_eq!(Some(price), scene.tuning.harvester_price(0));
    assert_eq!(credits(&scene, EVENT_PAID_HARVESTER), [price]);
    assert_eq!(credits(&scene, EVENT_HARVESTER_BOUGHT), [price]);
    assert_eq!(scene.refusal(), REFUSED_NONE);
    assert_eq!(
        (scene.harvester_count(), scene.harvester_free(1)),
        (2, false)
    );
    assert_eq!(Some(scene.next_price()), scene.tuning.harvester_price(1));
    assert!(
        scene.next_price() > price,
        "the next price above the last: the table's harvester_price_step above 0, or a longer price list"
    );
    let run = first_run_pay(&scene, 1);
    let share = u64::from(run) * u64::from(scene.tuning.buyer_share_percent) / 100;
    // A share of 0 makes no event (`credit`, economy.rs:1574), so the wait below would time out without its cause.
    assert!(
        share >= 1,
        "the buyer's share of a first run is at least 1 credit: the table's buyer_share_percent above 0"
    );
    step_until(
        &mut scene,
        20_000,
        "the bought harvester's first run",
        |scene| !credits(scene, EVENT_BUYER_SHARE).is_empty(),
    );
    assert!(credits(&scene, EVENT_RUN).contains(&run));
    assert_eq!(
        credits(&scene, EVENT_BUYER_SHARE),
        [u32::try_from(share).unwrap()]
    );
}

/// The rules refuse a buy in their order: away from the terminal first, then short of the price. The refusal stays
/// the viewer's until his next buy, and no money moves.
#[test]
fn a_buy_is_refused_away_from_the_terminal_and_short_of_the_price() {
    let mut scene = scene();
    assert!(
        scene.tuning.buy_terminal_required,
        "the table's buy_terminal_required: a buy needs the terminal"
    );
    assert!(
        scene.wallet() < scene.next_price(),
        "the start credits buy no harvester (the table's numbers)"
    );
    scene.buy_harvester();
    scene.step(1);
    assert_eq!(scene.refusal(), REFUSED_WRONG_ZONE);
    assert_eq!(credits(&scene, EVENT_REFUSED), [0]);
    scene.stand(PLACE_TERMINAL);
    scene.buy_harvester();
    assert_eq!(scene.refusal(), REFUSED_NONE);
    scene.step(1);
    assert_eq!(scene.refusal(), REFUSED_NO_MONEY);
    assert!(credits(&scene, EVENT_PAID_HARVESTER).is_empty());
    assert_eq!(scene.harvester_count(), 1);
    scene.step(5);
    assert_eq!(scene.refusal(), REFUSED_NO_MONEY);
}

/// The map's points cap the harvesters: with the free one and two bought on its three points, the map is full, and a
/// third buy is refused with the price in the wallet.
#[test]
fn a_full_map_refuses_a_third_buy() {
    let mut scene = scene();
    for held in 1..POINTS.len() {
        assert!(!scene.map_full(), "a point is free with {held} harvesters");
        buy(&mut scene);
        assert_eq!(scene.refusal(), REFUSED_NONE);
    }
    assert!(scene.map_full());
    assert_eq!(usize::from(scene.harvester_count()), POINTS.len());
    step_until(
        &mut scene,
        20_000,
        "the wallet holds the next price",
        |scene| scene.wallet() >= scene.next_price(),
    );
    scene.stand(PLACE_TERMINAL);
    scene.buy_harvester();
    scene.step(1);
    assert_eq!(scene.refusal(), REFUSED_NO_FREE_SPOT);
    assert!(credits(&scene, EVENT_PAID_HARVESTER).is_empty());
}

/// Over a long match (runs from all three points, two buys), the bench sends nothing the rules ignore or refuse (an
/// ignored input is the server's alone, so a bench mistake would only show as less money), and the viewer's wallet
/// moves each tick by exactly his money events: his teammate's are not his.
#[test]
fn the_bench_makes_no_mistake_the_rules_hide_and_money_moves_by_the_viewers_events_alone() {
    let mut scene = scene();
    let mut wallet = i64::from(scene.wallet());
    let mut paid = Vec::new();
    for _ in 0..12_000 {
        let buying = scene.harvester_count() < 3 && scene.wallet() >= scene.next_price();
        scene.stand(if buying { PLACE_TERMINAL } else { PLACE_YARD });
        if buying {
            scene.buy_harvester();
        }
        scene.step(1);
        for stamped in &scene.events {
            assert!(
                !matches!(stamped.event, Event::Ignored { .. } | Event::Refused { .. }),
                "tick {}: {:?}",
                scene.tick(),
                stamped.event
            );
            if let Event::RunPaid { harvester, .. } = stamped.event
                && !paid.contains(&harvester)
            {
                paid.push(harvester);
            }
        }
        let now = i64::from(scene.wallet());
        assert_eq!(now - wallet, moved(&scene), "tick {}", scene.tick());
        wallet = now;
    }
    assert_eq!(
        scene.harvester_count(),
        3,
        "two buys within 12,000 ticks, by the table's prices and pay"
    );
    let ids: Vec<_> = (0..3).filter_map(|i| scene.bench.id(i)).collect();
    assert!(
        ids.iter().all(|id| paid.contains(id)),
        "{ids:?} each paid a run"
    );
}

#[test]
fn reads_past_the_last_give_nothing_and_a_place_no_number_names_stands_in_no_zone() {
    let mut scene = scene();
    assert_eq!(
        (
            scene.harvester_x(200),
            scene.harvester_y(1),
            scene.harvester_free(255)
        ),
        (0, 0, false)
    );
    assert_eq!(
        (scene.event_kind(9_999), scene.event_credits(u16::MAX)),
        (EVENT_OTHER, 0)
    );
    assert!(
        scene.tuning.buy_terminal_required,
        "the table's buy_terminal_required: a buy needs the terminal"
    );
    scene.stand(200);
    scene.buy_harvester();
    scene.step(1);
    assert_eq!(scene.refusal(), REFUSED_WRONG_ZONE);
}

#[test]
fn each_code_is_its_own_and_each_refusal_the_bench_meets_has_one() {
    let events = [
        EVENT_OTHER,
        EVENT_SILO,
        EVENT_RUN,
        EVENT_BUYER_SHARE,
        EVENT_PAID_HARVESTER,
        EVENT_RUN_PAID,
        EVENT_HARVESTER_BOUGHT,
        EVENT_REFUSED,
    ];
    let refusals = [
        REFUSED_NONE,
        REFUSED_NO_MONEY,
        REFUSED_WRONG_ZONE,
        REFUSED_NO_FREE_SPOT,
        REFUSED_OTHER,
    ];
    let places = [PLACE_YARD, PLACE_TERMINAL, PLACE_STATION];
    for codes in [&events[..], &refusals[..], &places[..]] {
        let mut distinct = codes.to_vec();
        distinct.sort_unstable();
        distinct.dedup();
        assert_eq!(distinct.len(), codes.len(), "{codes:?}");
    }
    assert_eq!(
        [Refusal::NoMoney, Refusal::WrongZone, Refusal::NoFreeSpot].map(refusal_code),
        [REFUSED_NO_MONEY, REFUSED_WRONG_ZONE, REFUSED_NO_FREE_SPOT]
    );
    assert_eq!(refusal_code(Refusal::OtherHold), REFUSED_OTHER);
}
