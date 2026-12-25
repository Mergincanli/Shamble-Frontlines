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
    (0..u32::from(scene.event_count()))
        .filter(|&i| scene.event_kind(i) == kind)
        .map(|i| scene.event_credits(i))
        .collect()
}

/// The viewer's money that moved in the last `step` call by his events: in, less out.
fn moved(scene: &Scene) -> i64 {
    (0..u32::from(scene.event_count()))
        .map(|i| {
            let credits = i64::from(scene.event_credits(i));
            match scene.event_kind(i) {
                EVENT_SILO | EVENT_RUN | EVENT_BUYER_SHARE | EVENT_REPAIR_SHARE => credits,
                EVENT_PAID_HARVESTER | EVENT_PAID_BOT => -credits,
                _ => 0,
            }
        })
        .sum()
}

/// The held ticks after which a hold acts: the first whose units reach the table's time (`economy.rs:1293-1294`).
fn hold_ticks(scene: &Scene) -> u32 {
    scene.tuning.hold_build_bot.div_ceil(UNITS_PER_TICK).max(1)
}

/// Holds at the core the viewer stands at until the rules build a bot or refuse the hold, then lets go for a step.
fn hold_once(scene: &mut Scene) {
    scene.hold(true);
    step_until(scene, hold_ticks(scene), "the hold's end", |scene| {
        scene.refusal() != REFUSED_NONE || !credits(scene, EVENT_BOT_BUILT).is_empty()
    });
    scene.hold(false);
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
    scene.stand(PLACE_TERMINAL.into());
    scene.buy_harvester();
    scene.step(1);
    scene.stand(PLACE_YARD.into());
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
        (PLACE_CORE_0, bench::CORES[0]),
        (PLACE_CORE_1, bench::CORES[1]),
        (PLACE_CORE_2, bench::CORES[2]),
    ] {
        let place = u32::from(place);
        assert_eq!((scene.place_x(place), scene.place_y(place)), (at.x, at.y));
    }
    // Every place lies off the east-west line, so a 0 north is a place no number names: none past the cores.
    let past = u32::from(PLACE_CORE_0 + scene.building_count());
    assert_eq!(
        (scene.place_x(past), scene.place_y(past), scene.place_y(255)),
        (0, 0, 0)
    );
    assert_eq!(usize::from(scene.point_count()), bench::POINTS_AT.len());
    for (i, at) in bench::POINTS_AT.iter().enumerate() {
        let i = u32::try_from(i).unwrap();
        assert_eq!((scene.point_x(i), scene.point_y(i)), (at.x, at.y));
    }
    let past = u32::from(scene.point_count());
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
    scene.stand(PLACE_TERMINAL.into());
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
    // The bought harvesters reach their own points, read where the bench has them (point 1's x is 0: its y pins it).
    for i in 1..3 {
        let point = (scene.point_x(i), scene.point_y(i));
        step_until(
            &mut scene,
            20_000,
            "a bought harvester at its point",
            |scene| (scene.harvester_x(i), scene.harvester_y(i)) == point,
        );
    }
    step_until(
        &mut scene,
        20_000,
        "the wallet holds the next price",
        |scene| scene.wallet() >= scene.next_price(),
    );
    scene.stand(PLACE_TERMINAL.into());
    scene.buy_harvester();
    scene.step(1);
    assert_eq!(scene.refusal(), REFUSED_NO_FREE_SPOT);
    assert!(credits(&scene, EVENT_PAID_HARVESTER).is_empty());
}

/// Over a long match (runs from all three points, two buys, then a repair bot built and the damage it heals), the bench
/// sends nothing the rules ignore or refuse (an ignored input is the server's alone, so a bench mistake would only show
/// as less money), its bots are the rules' (`bots_at`) on every tick, and the viewer's wallet moves each tick by exactly
/// his money events: his teammate's are not his.
#[test]
fn the_bench_makes_no_mistake_the_rules_hide_and_money_moves_by_the_viewers_events_alone() {
    let mut scene = scene();
    let mut wallet = i64::from(scene.wallet());
    let mut paid = Vec::new();
    for _ in 0..12_000 {
        let buying = scene.harvester_count() < 3 && scene.wallet() >= scene.next_price();
        let building = scene.harvester_count() == 3
            && scene.building_bots(0) == 0
            && (scene.building_health(0) < scene.building_max()
                || scene.wallet() >= scene.repair_bot_price());
        if building && scene.building_health(0) == scene.building_max() {
            scene.damage(0, scene.building_max() / 2);
        }
        scene.stand(u32::from(if buying {
            PLACE_TERMINAL
        } else if building {
            PLACE_CORE_0
        } else {
            PLACE_YARD
        }));
        scene.hold(building);
        if buying {
            scene.buy_harvester();
        }
        scene.step(1);
        for i in 0..scene.building_count() {
            let rules = usize::from(scene.building_bots(u32::from(i)));
            assert_eq!(
                scene.bench.bots(usize::from(i)),
                Some(rules),
                "tick {}",
                scene.tick()
            );
        }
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
    assert_eq!(
        (scene.building_bots(0), scene.building_health(0)),
        (1, scene.building_max()),
        "a bot built after the buys, and the damage healed, within 12,000 ticks"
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
        (scene.event_kind(9_999), scene.event_credits(u32::MAX)),
        (EVENT_OTHER, 0)
    );
    let past = u32::from(scene.building_count());
    for i in [past, 9, u32::MAX] {
        scene.damage(i, 1);
        assert_eq!(
            (scene.building_health(i), scene.building_bots(i)),
            (0, 0),
            "building {i}"
        );
    }
    assert_eq!(
        (0..past)
            .map(|i| scene.building_health(i))
            .collect::<Vec<_>>(),
        [scene.building_max(); 3]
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

/// Each member that took a byte or two from the page takes the number whole (Mustafa's bug (c), 7 December): 256 + a
/// valid number, 65,536 + one for the events, and `u32::MAX` name nothing. Each valid number is checked first, so a
/// member that still wrapped could not pass for one that gives nothing.
#[test]
fn each_member_that_took_a_byte_or_two_takes_the_number_whole() {
    let mut scene = scene();
    assert!(
        scene.wallet() < scene.next_price(),
        "the start credits buy no harvester (the table's numbers)"
    );
    let terminal = u32::from(PLACE_TERMINAL);
    for (place, refusal) in [
        (terminal, REFUSED_NO_MONEY),
        (256 + terminal, REFUSED_WRONG_ZONE),
    ] {
        scene.stand(place);
        scene.buy_harvester();
        scene.step(1);
        assert_eq!(scene.refusal(), refusal, "a buy standing at {place}");
    }
    let core = u32::from(PLACE_CORE_0);
    for (place, sent) in [(core, true), (256 + core, false)] {
        scene.stand(place);
        scene.hold(true);
        scene.step(1);
        assert_eq!(
            scene.hold_progress() > 0,
            sent,
            "a hold standing at {place}"
        );
        scene.hold(false);
        scene.step(1);
    }
    step_until(&mut scene, 6_000, "harvester 0 off x 0", |scene| {
        scene.harvester_x(0) != 0
    });
    let paid =
        |scene: &Scene| (0..u32::from(scene.event_count())).find(|&i| scene.event_credits(i) > 0);
    step_until(&mut scene, 20_000, "an event with credits", |scene| {
        paid(scene).is_some()
    });
    let event = paid(&scene).expect("an event with credits");
    // The nine reads at one number for the harvesters and points (the places' added to it), and one for the events.
    let reads = |scene: &Scene, at: u32, event: u32| {
        [
            i64::from(scene.harvester_x(at)),
            i64::from(scene.harvester_y(at)),
            i64::from(scene.harvester_free(at)),
            i64::from(scene.event_kind(event)),
            i64::from(scene.event_credits(event)),
            i64::from(scene.place_x(at.saturating_add(PLACE_CORE_1.into()))),
            i64::from(scene.place_y(at.saturating_add(terminal))),
            i64::from(scene.point_x(at)),
            i64::from(scene.point_y(at.saturating_add(1))),
        ]
    };
    let valid = reads(&scene, 0, event);
    assert!(
        valid.iter().all(|&read| read != 0),
        "each read at a valid number: {valid:?}"
    );
    assert_eq!(reads(&scene, 256, 65_536 + event), [0; 9]);
    assert_eq!(reads(&scene, u32::MAX, u32::MAX), [0; 9]);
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
        EVENT_REPAIR_SHARE,
        EVENT_PAID_BOT,
        EVENT_BOT_BUILT,
    ];
    let refusals = [
        REFUSED_NONE,
        REFUSED_NO_MONEY,
        REFUSED_WRONG_ZONE,
        REFUSED_NO_FREE_SPOT,
        REFUSED_BUILDING_FULL,
        REFUSED_OTHER,
    ];
    let places = [
        PLACE_YARD,
        PLACE_TERMINAL,
        PLACE_STATION,
        PLACE_CORE_0,
        PLACE_CORE_1,
        PLACE_CORE_2,
    ];
    for codes in [&events[..], &refusals[..], &places[..]] {
        let mut distinct = codes.to_vec();
        distinct.sort_unstable();
        distinct.dedup();
        assert_eq!(distinct.len(), codes.len(), "{codes:?}");
    }
    assert_eq!(
        [
            Refusal::NoMoney,
            Refusal::WrongZone,
            Refusal::NoFreeSpot,
            Refusal::BuildingFull
        ]
        .map(refusal_code),
        [
            REFUSED_NO_MONEY,
            REFUSED_WRONG_ZONE,
            REFUSED_NO_FREE_SPOT,
            REFUSED_BUILDING_FULL
        ]
    );
    // One core a building, in the map's order, and none past them.
    assert_eq!(
        [PLACE_CORE_0, PLACE_CORE_1, PLACE_CORE_2].map(core_at),
        [0, 1, 2].map(|i| Some(BuildingId(i)))
    );
    assert_eq!(
        [PLACE_YARD, PLACE_TERMINAL, PLACE_STATION, PLACE_CORE_2 + 1].map(core_at),
        [None; 4]
    );
    assert_eq!(bench::CORES.len(), BUILDINGS.len());
    assert_eq!(refusal_code(Refusal::OtherHold), REFUSED_OTHER);
}

/// A building's health is the bench's (his Advisor's ECON-HEALTH (a)): the scripted damage lowers it, held at 0. A hold
/// at its core for the table's time builds a repair bot at the table's price; the bot heals it at the bench's rate, and
/// each of its ticks pays the viewer the table's percent of the bench's payout, the remainder carried, until it is
/// whole; then nothing.
#[test]
fn a_bot_built_by_a_hold_heals_the_damage_and_its_ticks_pay_the_viewer_the_tables_share() {
    let mut scene = scene();
    let percent = u64::from(scene.bot_repair_percent());
    assert!(
        u64::from(bench::REPAIR_PAYOUT) * percent >= 100,
        "a share of at least 1 credit a tick (a 0 share makes no event, economy.rs:1574): the bench's payout times the \
         table's bot_repair_percent at least 100"
    );
    let (max, price) = (scene.building_max(), scene.repair_bot_price());
    assert!(
        scene.wallet() >= price,
        "the start credits buy a bot: the table's start_credits at least its repair_bot_price"
    );
    scene.damage(1, max + 1);
    let hurt = max / 4;
    scene.damage(0, hurt);
    assert_eq!(
        (scene.building_health(1), scene.building_health(0)),
        (0, max - hurt)
    );
    scene.stand(PLACE_CORE_0.into());
    scene.hold(true);
    for _ in 1..hold_ticks(&scene) {
        scene.step(1);
        assert!(
            credits(&scene, EVENT_BOT_BUILT).is_empty(),
            "tick {}",
            scene.tick()
        );
    }
    scene.step(1);
    assert_eq!(credits(&scene, EVENT_BOT_BUILT), [price]);
    assert_eq!(credits(&scene, EVENT_PAID_BOT), [price]);
    assert_eq!((scene.building_bots(0), scene.refusal()), (1, REFUSED_NONE));
    assert_eq!(
        [1, 2, u32::from(scene.building_count()), 256, u32::MAX].map(|i| scene.building_bots(i)),
        [0; 5],
        "the bot at core 0 alone"
    );
    assert_eq!(
        scene.building_health(0),
        max - hurt,
        "no repair before the bot"
    );
    scene.hold(false);
    let ticks = hurt.div_ceil(bench::BOT_HEAL);
    let mut paid = 0;
    for tick in 1..=ticks {
        scene.step(1);
        assert_eq!(
            scene.building_health(0),
            (max - hurt + tick * bench::BOT_HEAL).min(max)
        );
        let share = credits(&scene, EVENT_REPAIR_SHARE);
        assert_eq!(share.len(), 1, "a share at healing tick {tick}");
        paid += u64::from(share[0]);
    }
    // A sole buyer's remainder carries (`economy.rs:1128-1131`): the sum is exact.
    assert_eq!(
        paid,
        u64::from(ticks) * u64::from(bench::REPAIR_PAYOUT) * percent / 100
    );
    scene.step(1);
    assert!(
        credits(&scene, EVENT_REPAIR_SHARE).is_empty(),
        "whole: no repair, no pay"
    );
    assert_eq!(
        scene.building_health(1),
        0,
        "a building with no bot stays at 0"
    );
}

/// One action per hold (his HOLD-REPEAT (a)): held on past its time, a hold builds one bot; let go and held again with
/// no step between, it is still that hold, and builds none; held again after a step without it, it builds a second.
#[test]
fn a_hold_builds_one_bot_and_only_a_step_without_it_starts_another() {
    let mut scene = scene();
    let (held, price) = (hold_ticks(&scene), scene.repair_bot_price());
    let (start, room) = (scene.wallet(), scene.bots_per_building());
    assert!(
        start >= price && room >= 2,
        "the table's start_credits {start} must reach its repair_bot_price {price}, its bots_per_building {room} be 2 or more"
    );
    scene.stand(PLACE_CORE_2.into());
    scene.hold(true);
    let mut built = Vec::new();
    for _ in 0..20_000 {
        scene.step(1);
        built.extend(credits(&scene, EVENT_BOT_BUILT));
        if !built.is_empty() && scene.wallet() >= price {
            break;
        }
    }
    assert!(
        scene.wallet() >= price,
        "a second bot's price within 20,000 ticks"
    );
    for _ in 0..held {
        scene.step(1);
        built.extend(credits(&scene, EVENT_BOT_BUILT));
    }
    assert_eq!(
        (built, scene.building_bots(2)),
        (vec![price], 1),
        "one bot a hold"
    );
    scene.hold(false);
    scene.hold(true);
    for _ in 0..held {
        scene.step(1);
        assert!(
            credits(&scene, EVENT_BOT_BUILT).is_empty(),
            "the same hold at tick {}",
            scene.tick()
        );
    }
    scene.hold(false);
    scene.step(1);
    scene.hold(true);
    for _ in 1..held {
        scene.step(1);
    }
    assert_eq!(scene.building_bots(2), 1);
    scene.step(1);
    assert_eq!(
        (credits(&scene, EVENT_BOT_BUILT), scene.building_bots(2)),
        (vec![price], 2)
    );
}

/// A core holds the table's most bots: with the price in hand, the hold past them is refused when it completes, and
/// moves no money.
#[test]
fn a_full_core_refuses_the_next_bot_and_takes_no_money() {
    let mut scene = scene();
    scene.stand(PLACE_CORE_1.into());
    for count in 1..=scene.bots_per_building() + 1 {
        step_until(
            &mut scene,
            20_000,
            "the wallet holds a bot's price",
            |scene| scene.wallet() >= scene.repair_bot_price(),
        );
        hold_once(&mut scene);
        if count <= scene.bots_per_building() {
            assert_eq!(
                (scene.building_bots(1), scene.refusal()),
                (count, REFUSED_NONE)
            );
        }
    }
    assert_eq!(scene.refusal(), REFUSED_BUILDING_FULL);
    assert_eq!(credits(&scene, EVENT_REFUSED), [0]);
    assert!(
        credits(&scene, EVENT_PAID_BOT).is_empty() && credits(&scene, EVENT_BOT_BUILT).is_empty()
    );
    assert_eq!(scene.building_bots(1), scene.bots_per_building());
}

/// A hold that completes short of the price is refused and builds nothing. Its refusal stays while the key is held at
/// that core, even let go and held again with no step between; it clears when the rules start a new hold: at another
/// core, or after a step without it.
#[test]
fn a_hold_short_of_the_price_is_refused_and_its_refusal_clears_with_the_next_hold() {
    let mut scene = scene();
    let price = scene.repair_bot_price();
    let room = scene.bots_per_building();
    assert!(
        room >= 2,
        "the table's bots_per_building {room}: a second hold needs 2"
    );
    scene.stand(PLACE_CORE_0.into());
    hold_once(&mut scene);
    assert_eq!(
        scene.building_bots(0),
        1,
        "the start credits buy the first bot"
    );
    scene.step(1);
    hold_once(&mut scene);
    // The wallet the hold saw: a run comes before it in the tick, the silo after it (`economy.rs:139-140`, `:151-152`),
    // and a bot it paid for is added back, so a table whose start credits buy a second bot fails here, by name.
    let silo: u32 = credits(&scene, EVENT_SILO).iter().sum();
    let paid: u32 = credits(&scene, EVENT_PAID_BOT).iter().sum();
    assert!(
        scene.wallet() + paid - silo < price,
        "a short wallet at the completing step: the table's start_credits below two bots' price"
    );
    assert_eq!(
        (scene.refusal(), scene.building_bots(0)),
        (REFUSED_NO_MONEY, 1)
    );
    assert!(
        credits(&scene, EVENT_PAID_BOT).is_empty() && credits(&scene, EVENT_BOT_BUILT).is_empty()
    );
    scene.hold(true);
    scene.step(1);
    assert_eq!(
        scene.refusal(),
        REFUSED_NO_MONEY,
        "held again after a step without it"
    );
    scene.stand(PLACE_CORE_1.into());
    scene.step(1);
    assert_eq!(
        scene.refusal(),
        REFUSED_NONE,
        "a hold at another core is a new one"
    );
    assert!(scene.hold_progress() > 0);
    let held = hold_ticks(&scene);
    step_until(&mut scene, held, "the hold at core 1 refused", |scene| {
        scene.refusal() != REFUSED_NONE
    });
    scene.hold(false);
    scene.hold(true);
    scene.step(1);
    assert_eq!(
        scene.refusal(),
        REFUSED_NO_MONEY,
        "let go with no step between: the same hold"
    );
    scene.hold(false);
    scene.step(1);
    scene.hold(true);
    scene.step(1);
    assert_eq!(
        scene.refusal(),
        REFUSED_NONE,
        "after a step without it, a new hold"
    );
}

/// The hold's progress in thousandths: 0 with no hold; rising each held tick, below 1,000; 0 once it acted, held on, or
/// let go. A zero hold time is a press: the bot is built on the first held tick, and the progress never shows.
#[test]
fn the_holds_progress_rises_each_tick_and_is_0_with_no_hold_or_a_done_one() {
    let mut scene = scene();
    assert!(
        scene.tuning.hold_build_bot > UNITS_PER_TICK,
        "the table's hold_build_bot lasts more than one tick, so the progress shows (economy.rs:1293-1294)"
    );
    let (start, price) = (scene.wallet(), scene.repair_bot_price());
    assert!(
        start >= price,
        "the table's start_credits {start}, its repair_bot_price {price}"
    );
    assert_eq!(scene.hold_progress(), 0);
    scene.stand(PLACE_CORE_0.into());
    scene.hold(true);
    let mut last = 0;
    for held in 1..hold_ticks(&scene) {
        scene.step(1);
        let now = scene.hold_progress();
        assert!(now > last && now < 1_000, "{last}, then {now}");
        let thousandths =
            u64::from(held * UNITS_PER_TICK) * 1_000 / u64::from(scene.tuning.hold_build_bot);
        assert_eq!(
            u64::from(now),
            thousandths,
            "thousandths after {held} held ticks"
        );
        last = now;
    }
    scene.step(1);
    assert_eq!(
        (
            credits(&scene, EVENT_BOT_BUILT).len(),
            scene.hold_progress()
        ),
        (1, 0)
    );
    scene.step(1);
    assert_eq!(scene.hold_progress(), 0, "held on after it acted");
    scene.stand(PLACE_CORE_1.into());
    scene.step(1);
    assert!(scene.hold_progress() > 0, "a new hold at another core");
    scene.hold(false);
    scene.step(1);
    assert_eq!(scene.hold_progress(), 0, "let go");
    // No public constructor takes another table: the crate's own test swaps the scene's.
    let mut press = self::scene();
    press.tuning = EconomyTuning {
        hold_build_bot: 0,
        ..EconomyTuning::PLACEHOLDER
    }
    .check()
    .expect("the rules take a zero hold time");
    press.stand(PLACE_CORE_0.into());
    press.hold(true);
    press.step(1);
    assert_eq!(credits(&press, EVENT_BOT_BUILT), [press.repair_bot_price()]);
    assert_eq!(press.hold_progress(), 0);
}

/// A place past the cores stands in no zone: held there, the key sends nothing (the main line sends a hold only at a
/// core), so nothing is refused or built and no hold counts.
#[test]
fn a_hold_at_no_core_sends_nothing() {
    let mut scene = scene();
    for place in [PLACE_CORE_0 + scene.building_count(), u8::MAX] {
        scene.stand(place.into());
        scene.hold(true);
        for _ in 0..=hold_ticks(&scene) {
            scene.step(1);
            assert!(
                !scene
                    .inputs
                    .iter()
                    .any(|input| matches!(input, Input::Presence { .. } | Input::Hold { .. })),
                "place {place}"
            );
            assert!(
                credits(&scene, EVENT_REFUSED).is_empty()
                    && credits(&scene, EVENT_BOT_BUILT).is_empty()
            );
        }
        assert_eq!(
            (scene.refusal(), scene.hold_progress()),
            (REFUSED_NONE, 0),
            "place {place}"
        );
    }
}

/// The damage lever tells the rules nothing (his Advisor's ECON-HEALTH (a)): of two scenes, one with every building
/// damaged and no bot, the rules say the same on every tick, over silo pay and a run, and the wallets agree.
#[test]
fn damage_alone_changes_nothing_the_rules_say() {
    let (mut hurt, mut whole) = (scene(), scene());
    for i in 0..u32::from(hurt.building_count()) {
        hurt.damage(i, hurt.building_max() / 2);
    }
    let mut runs = 0;
    for _ in 0..1_000 {
        hurt.step(1);
        whole.step(1);
        assert_eq!(hurt.events, whole.events, "tick {}", hurt.tick());
        assert_eq!(hurt.wallet(), whole.wallet(), "tick {}", hurt.tick());
        runs += credits(&hurt, EVENT_RUN).len();
    }
    assert!(runs > 0, "a run within 1,000 ticks, by the bench's numbers");
    assert_eq!(hurt.building_health(0), hurt.building_max() / 2);
}
