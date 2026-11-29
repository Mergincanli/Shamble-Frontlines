#![cfg(test)]
//! The table Mustafa asked for with the economy (his item 8a): the income per player per minute for 1 to 4
//! harvesters, and how long until a player can afford each price, so that he can judge the placeholder numbers. It
//! runs the economy itself on the placeholder table. A run's cycle (drive out, gather, drive home) waits for the main
//! line, so the table is printed for three stand-in cycles: 60, 90 and 120 s, none of them his number. The silo is
//! included; each harvester works a point of its own.
//!
//! Two parts. The first holds the harvester count fixed: rows with 2 to 4 harvesters own them from 0:00 (the test buys
//! them at token prices), so it shows what each count earns, not how a team gets there; its reader is a player who
//! bought nothing (the buyer of a bought harvester gets 25 % of its runs on top). The second plays how a team of four
//! gets there: it starts with the free harvester and buys each next one at the real price as soon as one player can
//! afford it. The cells are asserted, so the printed copy can be reproduced:
//! `cargo test -p sim --locked --lib income_table -- --nocapture`.

use super::economy::{
    BuildingSetup, Economy, EconomySetup, Event, Input, PointSetup, Stamped, Way,
};
use super::ids::{HarvesterId, PlayerId, PointId, TeamId, ZoneId};
use super::tests_rules::SECOND;
use super::tuning::{CheckedTuning, EconomyTuning};

const MINUTE: u32 = 60 * SECOND;
const MATCH: u32 = 20 * MINUTE;
const POINTS: [PointSetup; 4] = [PointSetup {
    richness_percent: 100,
}; 4];
const NO_BUILDINGS: [BuildingSetup; 0] = [];
const SETUP: EconomySetup<'static> = EconomySetup {
    teams: 1,
    points: &POINTS,
    buildings: &NO_BUILDINGS,
};
const TEAM: TeamId = TeamId(0);

/// The prices a player can be asked for, from the placeholder table: one chip-in press, a whole repair bot, and the
/// three bought harvesters.
fn prices() -> [u32; 5] {
    let table = EconomyTuning::PLACEHOLDER;
    let harvesters = table.harvester_prices;
    [
        table.chip_in_press,
        table.repair_bot_price,
        harvesters[0],
        harvesters[1],
        harvesters[2],
    ]
}

/// A harvester at work: placed and first loaded at `start`, then a run every `cycle` ticks, each deposited one tick
/// before the next load.
fn work(
    harvester: HarvesterId,
    point: u8,
    start: u32,
    cycle: u32,
    tick: u32,
    inputs: &mut Vec<Input>,
) {
    if tick < start {
        return;
    }
    if tick == start {
        inputs.push(Input::HarvesterPlaced {
            harvester,
            point: PointId(point),
            driver: PlayerId(1),
        });
    }
    let into = (tick - start) % cycle;
    if into == 0 {
        inputs.push(Input::HarvesterLoaded { harvester });
    }
    if into == cycle - 1 {
        inputs.push(Input::HarvesterDeposited { harvester });
    }
}

fn step(
    economy: &mut Economy,
    tuning: &CheckedTuning<'_>,
    inputs: &mut Vec<Input>,
) -> Vec<Stamped> {
    let mut events = Vec::new();
    economy.step(tuning, inputs, &mut events);
    inputs.clear();
    events
}

/// One line of the first part: income per minute in each five-minute part of a 20-minute match and over all of it,
/// and the second the reader can first afford each price (`None`: not within the match).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
struct Line {
    cycle_s: u32,
    harvesters: usize,
    per_minute: [u32; 5],
    afford_s: [Option<u32>; 5],
}

fn line(cycle_s: u32, harvesters: usize) -> Line {
    let at_once: [u32; 3] = [1, 2, 3];
    let tuning = EconomyTuning {
        harvester_prices: &at_once,
        ..EconomyTuning::PLACEHOLDER
    }
    .check()
    .expect("a table that passes");
    let mut economy = Economy::new(&SETUP).expect("a setup that passes");
    let (buyer, reader) = (PlayerId(1), PlayerId(2));
    let mut inputs = vec![
        Input::Joined {
            player: buyer,
            team: TEAM,
        },
        Input::Joined {
            player: reader,
            team: TEAM,
        },
        Input::Presence {
            player: buyer,
            zone: ZoneId::BuyTerminal(TEAM),
        },
    ];
    inputs.extend((1..harvesters).map(|_| Input::BuyHarvester { player: buyer }));
    let events = step(&mut economy, &tuning, &mut inputs);
    let mut fleet = vec![economy.free_harvester(TEAM).expect("a team")];
    fleet.extend(events.iter().filter_map(|stamped| match stamped.event {
        Event::HarvesterBought { harvester, .. } => Some(harvester),
        _ => None,
    }));
    assert_eq!(fleet.len(), harvesters);
    let cycle = cycle_s * SECOND;
    let mut per_part = [0_u32; 4];
    let mut afford_s = [None; 5];
    for tick in 1..MATCH {
        for (point, harvester) in (0_u8..).zip(&fleet) {
            work(*harvester, point, 1, cycle, tick, &mut inputs);
        }
        for stamped in step(&mut economy, &tuning, &mut inputs) {
            if let Event::MoneyMoved {
                player,
                credits,
                way: Way::In,
                ..
            } = stamped.event
                && player == reader
            {
                let part = usize::try_from(stamped.tick / (5 * MINUTE)).expect("small");
                per_part[part] += credits;
            }
        }
        let wallet = economy.hud(reader).expect("the reader plays").value.wallet;
        for (slot, price) in afford_s.iter_mut().zip(prices()) {
            if slot.is_none() && wallet >= price {
                *slot = Some(tick / SECOND);
            }
        }
    }
    let whole: u32 = per_part.iter().sum();
    Line {
        cycle_s,
        harvesters,
        per_minute: [
            per_part[0] / 5,
            per_part[1] / 5,
            per_part[2] / 5,
            per_part[3] / 5,
            whole / 20,
        ],
        afford_s,
    }
}

/// The second part: a team of four with the free harvester, buying at the real prices; the second each count of
/// harvesters is reached (2, 3, 4), and each player's money at the end.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
struct Growth {
    cycle_s: u32,
    reached_s: [Option<u32>; 3],
    wallets_at_end: [u32; 4],
}

fn growth(cycle_s: u32) -> Growth {
    let tuning = EconomyTuning::PLACEHOLDER
        .check()
        .expect("a table that passes");
    let mut economy = Economy::new(&SETUP).expect("a setup that passes");
    let team: Vec<PlayerId> = (1..=4).map(PlayerId).collect();
    let mut inputs: Vec<Input> = team
        .iter()
        .map(|player| Input::Joined {
            player: *player,
            team: TEAM,
        })
        .collect();
    step(&mut economy, &tuning, &mut inputs);
    let cycle = cycle_s * SECOND;
    let mut fleet = vec![(economy.free_harvester(TEAM).expect("a team"), 1)];
    let mut reached_s = [None; 3];
    for tick in 1..MATCH {
        for (point, (harvester, start)) in (0_u8..).zip(&fleet) {
            work(*harvester, point, *start, cycle, tick, &mut inputs);
        }
        let next = economy
            .harvesters(&tuning, TEAM)
            .expect("a team")
            .value
            .next_price;
        let buyer = next.and_then(|price| {
            team.iter()
                .copied()
                .find(|player| economy.hud(*player).expect("plays").value.wallet >= price)
        });
        if let Some(player) = buyer {
            inputs.push(Input::Presence {
                player,
                zone: ZoneId::BuyTerminal(TEAM),
            });
            inputs.push(Input::BuyHarvester { player });
        }
        for stamped in step(&mut economy, &tuning, &mut inputs) {
            if let Event::HarvesterBought { harvester, .. } = stamped.event {
                fleet.push((harvester, tick + 1));
                reached_s[fleet.len() - 2] = Some(tick / SECOND);
            }
        }
    }
    let wallets_at_end = [0, 1, 2, 3].map(|at| economy.hud(team[at]).expect("plays").value.wallet);
    Growth {
        cycle_s,
        reached_s,
        wallets_at_end,
    }
}

fn clock(seconds: Option<u32>) -> String {
    seconds.map_or_else(
        || "never".to_string(),
        |s| format!("{}:{:02}", s / 60, s % 60),
    )
}

/// The first part as the placeholder numbers make it (2026-11-29): the cells the printed copy shows.
#[rustfmt::skip]
const EXPECTED: [Line; 12] = [
    Line { cycle_s: 60, harvesters: 1, per_minute: [460, 340, 170, 165, 283], afford_s: [Some(0), Some(0), Some(60), Some(67), Some(120)] },
    Line { cycle_s: 60, harvesters: 2, per_minute: [830, 590, 250, 240, 477], afford_s: [Some(0), Some(0), Some(60), Some(60), Some(60)] },
    Line { cycle_s: 60, harvesters: 3, per_minute: [1_200, 840, 330, 315, 671], afford_s: [Some(0), Some(0), Some(60), Some(60), Some(60)] },
    Line { cycle_s: 60, harvesters: 4, per_minute: [1_570, 1_090, 410, 390, 865], afford_s: [Some(0), Some(0), Some(60), Some(60), Some(60)] },
    Line { cycle_s: 90, harvesters: 1, per_minute: [380, 300, 210, 155, 261], afford_s: [Some(0), Some(0), Some(90), Some(90), Some(180)] },
    Line { cycle_s: 90, harvesters: 2, per_minute: [670, 510, 330, 220, 432], afford_s: [Some(0), Some(0), Some(90), Some(90), Some(90)] },
    Line { cycle_s: 90, harvesters: 3, per_minute: [960, 720, 450, 285, 603], afford_s: [Some(0), Some(0), Some(90), Some(90), Some(90)] },
    Line { cycle_s: 90, harvesters: 4, per_minute: [1_250, 930, 570, 350, 775], afford_s: [Some(0), Some(0), Some(90), Some(90), Some(90)] },
    Line { cycle_s: 120, harvesters: 1, per_minute: [290, 260, 270, 160, 245], afford_s: [Some(0), Some(0), Some(120), Some(120), Some(240)] },
    Line { cycle_s: 120, harvesters: 2, per_minute: [490, 430, 450, 230, 400], afford_s: [Some(0), Some(0), Some(120), Some(120), Some(120)] },
    Line { cycle_s: 120, harvesters: 3, per_minute: [690, 600, 630, 300, 555], afford_s: [Some(0), Some(0), Some(120), Some(120), Some(120)] },
    Line { cycle_s: 120, harvesters: 4, per_minute: [890, 770, 810, 370, 710], afford_s: [Some(0), Some(0), Some(120), Some(120), Some(120)] },
];

/// The second part as the placeholder numbers make it (2026-11-29).
#[rustfmt::skip]
const EXPECTED_GROWTH: [Growth; 3] = [
    Growth { cycle_s: 60, reached_s: [Some(60), Some(68), Some(120)], wallets_at_end: [17_642, 17_342, 16_924, 17_300] },
    Growth { cycle_s: 90, reached_s: [Some(90), Some(90), Some(180)], wallets_at_end: [15_734, 15_434, 15_016, 15_500] },
    Growth { cycle_s: 120, reached_s: [Some(120), Some(120), Some(240)], wallets_at_end: [13_986, 13_686, 13_236, 13_850] },
];

#[test]
fn income_table() {
    let cycles = [60, 90, 120];
    let mut lines = Vec::new();
    for cycle_s in cycles {
        for harvesters in 1..=4 {
            lines.push(line(cycle_s, harvesters));
        }
    }
    let [press, bot, first, second, third] = prices();
    println!(
        "Part 1. Income per player per minute (credits), silo of 1.5 a second included, one point per"
    );
    println!(
        "harvester; rows with 2 to 4 harvesters own them from 0:00. Then when a player who saves everything can"
    );
    println!("first afford each price (m:ss from the match's start; he starts with 300).");
    println!(
        "cycle  harvesters | min 0-5  5-10  10-15  15-20 | all 20 | afford {press:>5} {bot:>5} {first:>5} {second:>5} {third:>6}"
    );
    for line in &lines {
        let [a, b, c, d, all] = line.per_minute;
        let [p1, p2, p3, p4, p5] = line.afford_s.map(clock);
        println!(
            "{:>4} s  {:>10} | {a:>7} {b:>5} {c:>6} {d:>6} | {all:>6} | {p1:>12} {p2:>5} {p3:>5} {p4:>5} {p5:>6}",
            line.cycle_s, line.harvesters
        );
    }
    let growth: Vec<Growth> = cycles.into_iter().map(growth).collect();
    println!();
    println!(
        "Part 2. A team of four with the free harvester buys each next one ({first}, {second}, {third}) as soon"
    );
    println!(
        "as one player can afford it: when it holds 2, 3 and 4 harvesters, and each player's money at 20:00."
    );
    println!("cycle | 2 harvesters  3      4      | money at the end (player 1 to 4)");
    for row in &growth {
        let [two, three, four] = row.reached_s.map(clock);
        println!(
            "{:>4} s | {two:>12} {three:>6} {four:>6} | {:?}",
            row.cycle_s, row.wallets_at_end
        );
    }
    // More harvesters always pay more over the match. (A five-minute part can pay more than the one before: at a
    // 120 s cycle it holds two runs or three. That each run pays less as a point runs low is
    // `a_point_runs_low_to_its_floor_and_never_to_zero`.)
    for pair in lines.windows(2) {
        if pair[0].cycle_s == pair[1].cycle_s {
            assert!(pair[1].per_minute[4] > pair[0].per_minute[4], "{pair:?}");
        }
    }
    assert_eq!(
        lines, EXPECTED,
        "part 1 changed: update EXPECTED and the copy in the pull request"
    );
    assert_eq!(
        growth, EXPECTED_GROWTH,
        "part 2 changed: update EXPECTED_GROWTH and the copy in the pull request"
    );
}
