#![cfg(test)]
//! The table Mustafa asked for with the economy (his item 8a): the income per player per minute for 1 to 4
//! harvesters, and how long until a player can afford each price, so that he can judge the placeholder numbers. It
//! runs the economy itself on the placeholder table. A run's cycle (drive out, gather, drive home) waits for the main
//! line, so the table is printed for three stand-in cycles: 60, 90 and 120 s, none of them his number. Each harvester
//! works a point of its own from the match's first second; the silo is included. The player read is one who bought
//! nothing (the buyer of a bought harvester gets 25 % of its runs on top). The cells are asserted, so the printed copy
//! can be reproduced: `cargo test -p sim income_table -- --nocapture`.

use super::economy::{
    BuildingSetup, Economy, EconomySetup, Event, Input, PointSetup, Stamped, Way,
};
use super::ids::{HarvesterId, PlayerId, PointId, TeamId, ZoneId};
use super::tests_rules::SECOND;
use super::tuning::EconomyTuning;

const MINUTE: u32 = 60 * SECOND;
const PRICES: [u32; 3] = [600, 900, 1_300];

/// One line of the table: income per minute in each five-minute part of a 20-minute match and over all of it, and
/// the second the reader can first afford each extra harvester's price (`None`: not within the match).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
struct Line {
    cycle_s: u32,
    harvesters: usize,
    per_minute: [u32; 5],
    afford_s: [Option<u32>; 3],
}

fn line(cycle_s: u32, harvesters: usize) -> Line {
    let points = [PointSetup {
        richness_percent: 100,
    }; 4];
    let buildings: [BuildingSetup; 0] = [];
    let setup = EconomySetup {
        teams: 1,
        points: &points,
        buildings: &buildings,
    };
    // The harvesters are bought at a price of 1, 2 and 3, so the buyer can have them at once; the reader buys nothing
    // and is measured against the real prices.
    let at_once: [u32; 3] = [1, 2, 3];
    let tuning = EconomyTuning {
        harvester_prices: &at_once,
        ..EconomyTuning::PLACEHOLDER
    };
    let mut economy = Economy::new(&setup, &tuning).expect("a setup that passes");
    let (buyer, reader, team) = (PlayerId(1), PlayerId(2), TeamId(0));
    let mut inputs = vec![
        Input::Joined {
            player: buyer,
            team,
        },
        Input::Joined {
            player: reader,
            team,
        },
        Input::Presence {
            player: buyer,
            zone: ZoneId::BuyTerminal(team),
        },
    ];
    inputs.extend((1..harvesters).map(|_| Input::BuyHarvester { player: buyer }));
    let mut events = Vec::new();
    economy.step(&tuning, &mut inputs, &mut events);
    let mut fleet: Vec<HarvesterId> = vec![economy.free_harvester(team).expect("a team")];
    fleet.extend(events.iter().filter_map(|stamped| match stamped.event {
        Event::HarvesterBought { harvester, .. } => Some(harvester),
        _ => None,
    }));
    assert_eq!(fleet.len(), harvesters);
    let cycle = cycle_s * SECOND;
    let mut per_part = [0_u32; 4];
    let mut afford_s = [None; 3];
    for tick in 1..20 * MINUTE {
        let mut inputs = Vec::new();
        for (at, harvester) in fleet.iter().enumerate() {
            let harvester = *harvester;
            if tick == 1 {
                let point = PointId(u8::try_from(at).expect("four points"));
                inputs.push(Input::HarvesterPlaced {
                    harvester,
                    point,
                    driver: buyer,
                });
            }
            // Loaded at 1, 1 + cycle, ...; deposited one tick before the next load.
            if (tick - 1) % cycle == 0 {
                inputs.push(Input::HarvesterLoaded { harvester });
            }
            if tick % cycle == 0 {
                inputs.push(Input::HarvesterDeposited { harvester });
            }
        }
        let mut events: Vec<Stamped> = Vec::new();
        economy.step(&tuning, &mut inputs, &mut events);
        for stamped in &events {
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
        for (slot, price) in afford_s.iter_mut().zip(PRICES) {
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

fn clock(seconds: Option<u32>) -> String {
    seconds.map_or_else(
        || "never".to_string(),
        |s| format!("{}:{:02}", s / 60, s % 60),
    )
}

/// The table as the placeholder numbers make it (2026-11-29): the cells the printed copy shows.
#[rustfmt::skip]
const EXPECTED: [Line; 12] = [
    Line { cycle_s: 60, harvesters: 1, per_minute: [460, 340, 170, 165, 283], afford_s: [Some(60), Some(67), Some(120)] },
    Line { cycle_s: 60, harvesters: 2, per_minute: [830, 590, 250, 240, 477], afford_s: [Some(60), Some(60), Some(60)] },
    Line { cycle_s: 60, harvesters: 3, per_minute: [1_200, 840, 330, 315, 671], afford_s: [Some(60), Some(60), Some(60)] },
    Line { cycle_s: 60, harvesters: 4, per_minute: [1_570, 1_090, 410, 390, 865], afford_s: [Some(60), Some(60), Some(60)] },
    Line { cycle_s: 90, harvesters: 1, per_minute: [380, 300, 210, 155, 261], afford_s: [Some(90), Some(90), Some(180)] },
    Line { cycle_s: 90, harvesters: 2, per_minute: [670, 510, 330, 220, 432], afford_s: [Some(90), Some(90), Some(90)] },
    Line { cycle_s: 90, harvesters: 3, per_minute: [960, 720, 450, 285, 603], afford_s: [Some(90), Some(90), Some(90)] },
    Line { cycle_s: 90, harvesters: 4, per_minute: [1_250, 930, 570, 350, 775], afford_s: [Some(90), Some(90), Some(90)] },
    Line { cycle_s: 120, harvesters: 1, per_minute: [290, 260, 270, 160, 245], afford_s: [Some(120), Some(120), Some(240)] },
    Line { cycle_s: 120, harvesters: 2, per_minute: [490, 430, 450, 230, 400], afford_s: [Some(120), Some(120), Some(120)] },
    Line { cycle_s: 120, harvesters: 3, per_minute: [690, 600, 630, 300, 555], afford_s: [Some(120), Some(120), Some(120)] },
    Line { cycle_s: 120, harvesters: 4, per_minute: [890, 770, 810, 370, 710], afford_s: [Some(120), Some(120), Some(120)] },
];

#[test]
fn income_table() {
    let mut lines = Vec::new();
    for cycle_s in [60, 90, 120] {
        for harvesters in 1..=4 {
            lines.push(line(cycle_s, harvesters));
        }
    }
    println!(
        "Income per player per minute (credits; silo of 1.5 a second included; one point per harvester)"
    );
    println!(
        "and when a player who saves everything can first afford each price (m:ss from the match's start)."
    );
    println!("cycle  harvesters | min 0-5  5-10  10-15  15-20 | all 20 | afford 600   900  1,300");
    for line in &lines {
        let [a, b, c, d, all] = line.per_minute;
        let [p1, p2, p3] = line.afford_s.map(clock);
        println!(
            "{:>4} s  {:>10} | {a:>7} {b:>5} {c:>6} {d:>6} | {all:>6} | {p1:>10} {p2:>5} {p3:>6}",
            line.cycle_s, line.harvesters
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
        "the table changed: update EXPECTED and the copy in the pull request"
    );
}
