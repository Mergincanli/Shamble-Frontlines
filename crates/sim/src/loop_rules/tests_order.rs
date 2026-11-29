#![cfg(test)]
//! The same input gives the same result in every order (Mustafa's item 6b), and no credit is lost or made (his 9e): a
//! scripted 20-minute match for three teams of twelve, its inputs drawn from the simulation's own seeded stream, played
//! three times in lockstep (as drawn, shuffled and reversed within each tick); after every tick the three economies
//! and their events are equal, and the money adds up. The main line's events are stand-ins drawn by the script.

use super::economy::{Economy, Event, Input, Reason, Refusal, Stamped, Way};
use super::ids::{
    BuildingId, ChipInTarget, HarvesterId, PlayerId, PointId, RepairBotId, TeamId, ZoneId,
};
use super::tests_rules::{
    A, B, Match, SECOND, SETUP, T0, four_players, free, money_in, no_silo, refusal, run,
};
use super::tuning::EconomyTuning;
use crate::{ChaCha8, SEED_BYTES};

const TEAMS: u16 = 3;
const PER_TEAM: u16 = 12;
const MINUTES: u32 = 20;

/// Player `n` (from 1) plays for team `(n - 1) / 12`.
fn team_of(player: PlayerId) -> TeamId {
    TeamId(u8::try_from((player.0 - 1) / PER_TEAM).expect("three teams"))
}

fn players() -> impl Iterator<Item = PlayerId> {
    (1..=TEAMS * PER_TEAM).map(PlayerId)
}

/// The stand-in for the players and the main line: it draws each tick's inputs from what it has seen happen.
struct Script {
    draw: ChaCha8,
    harvesters: Vec<HarvesterId>,
    bots: Vec<RepairBotId>,
    stale: Vec<HarvesterId>,
}

impl Script {
    fn new(economy: &Economy) -> Self {
        let harvesters = (0..3)
            .map(|team| economy.free_harvester(TeamId(team)).expect("a team"))
            .collect();
        Self {
            draw: ChaCha8::new(&[7; SEED_BYTES], 1),
            harvesters,
            bots: Vec::new(),
            stale: Vec::new(),
        }
    }

    fn below(&mut self, count: usize) -> usize {
        usize::try_from(self.draw.next_u32()).expect("32 bits fit") % count
    }

    fn chance(&mut self, per_thousand: usize) -> bool {
        self.below(1_000) < per_thousand
    }

    fn inputs(&mut self, tick: u32) -> Vec<Input> {
        let mut out = Vec::new();
        for player in players() {
            let team = team_of(player);
            if tick == 0 || self.chance(4) {
                out.push(Input::Joined { player, team });
            }
            if self.chance(1) {
                out.push(Input::Left { player });
            }
            if self.chance(3) {
                let other = TeamId((team.0 + 1) % 3);
                out.push(Input::Joined {
                    player,
                    team: other,
                });
            }
            if self.chance(8) {
                out.push(Input::Presence {
                    player,
                    zone: ZoneId::BuyTerminal(team),
                });
                out.push(Input::BuyHarvester { player });
            }
            if self.chance(25) {
                let building = BuildingId(team.0);
                out.push(Input::Presence {
                    player,
                    zone: ZoneId::RepairStation(building),
                });
                out.push(Input::ChipIn {
                    player,
                    target: ChipInTarget::RepairBot(building),
                });
            }
        }
        for at in 0..self.harvesters.len() {
            let harvester = self.harvesters[at];
            if self.chance(15) {
                let point = PointId(u8::try_from(self.below(4)).expect("small"));
                let driver = PlayerId(u16::try_from(self.below(36) + 1).expect("small"));
                out.push(Input::HarvesterPlaced {
                    harvester,
                    point,
                    driver,
                });
            }
            if self.chance(40) {
                out.push(Input::HarvesterLoaded { harvester });
            }
            if self.chance(40) {
                out.push(Input::HarvesterDeposited { harvester });
            }
            if self.chance(2) {
                out.push(Input::HarvesterDestroyed { harvester });
            }
        }
        for at in 0..self.bots.len() {
            let bot = self.bots[at];
            if self.chance(60) {
                let credits = u32::try_from(self.below(10)).expect("small");
                out.push(Input::RepairTickPaid { bot, credits });
            }
            if self.chance(1) {
                out.push(Input::RepairBotDestroyed { bot });
            }
        }
        if !self.stale.is_empty() && self.chance(20) {
            let pick = self.below(self.stale.len());
            let harvester = self.stale[pick];
            out.push(Input::HarvesterDeposited { harvester });
        }
        out
    }

    fn learn(&mut self, events: &[Stamped]) {
        for stamped in events {
            match stamped.event {
                Event::HarvesterBought { harvester, .. }
                | Event::HarvesterReturned { harvester, .. } => {
                    self.harvesters.push(harvester);
                }
                Event::HarvesterLost { harvester, .. } => {
                    self.harvesters.retain(|known| *known != harvester);
                    self.stale.push(harvester);
                }
                Event::RepairBotBuilt { bot, .. } => self.bots.push(bot),
                Event::RepairBotGone { bot, .. } => self.bots.retain(|known| *known != bot),
                _ => {}
            }
        }
    }

    fn shuffle(&mut self, inputs: &mut [Input]) {
        for top in (1..inputs.len()).rev() {
            let other = self.below(top + 1);
            inputs.swap(top, other);
        }
    }
}

/// What the events say moved: money made and spent, and what went into pots and out as bots.
#[derive(Default)]
struct Ledger {
    made: u64,
    spent: u64,
    chipped: u64,
    built: u64,
    runs: u32,
    bought: u32,
    bots: u32,
    refused: u32,
}

impl Ledger {
    fn read(&mut self, events: &[Stamped]) {
        for stamped in events {
            match stamped.event {
                Event::MoneyMoved {
                    credits,
                    way,
                    reason,
                    ..
                } => {
                    match way {
                        Way::In => self.made += u64::from(credits),
                        Way::Out => self.spent += u64::from(credits),
                    }
                    if way == Way::Out && reason == Reason::ChipIn {
                        self.chipped += u64::from(credits);
                    }
                }
                Event::RepairBotBuilt { price, .. } => {
                    self.built += u64::from(price);
                    self.bots += 1;
                }
                Event::RunPaid { .. } => self.runs += 1,
                Event::HarvesterBought { .. } => self.bought += 1,
                Event::Refused { .. } | Event::Ignored { .. } => self.refused += 1,
                _ => {}
            }
        }
    }
}

#[test]
fn twenty_minutes_in_any_order_give_the_same_economy_and_keep_every_credit() {
    let tuning = EconomyTuning::PLACEHOLDER
        .check()
        .expect("a table that passes");
    let start = Economy::new(&SETUP).expect("a setup that passes");
    let (mut drawn, mut shuffled, mut reversed) = (start.clone(), start.clone(), start);
    let mut script = Script::new(&drawn);
    let mut order = Script::new(&drawn);
    order.draw = ChaCha8::new(&[9; SEED_BYTES], 2);
    let mut ledger = Ledger::default();
    for tick in 0..MINUTES * 60 * SECOND {
        let inputs = script.inputs(tick);
        let mut first = inputs.clone();
        let mut second = inputs.clone();
        order.shuffle(&mut second);
        let mut third = inputs;
        third.reverse();
        let (mut one, mut two, mut three) = (Vec::new(), Vec::new(), Vec::new());
        drawn.step(&tuning, &mut first, &mut one);
        shuffled.step(&tuning, &mut second, &mut two);
        reversed.step(&tuning, &mut third, &mut three);
        assert_eq!(
            drawn, shuffled,
            "tick {tick}: shuffled inputs changed the economy"
        );
        assert_eq!(
            drawn, reversed,
            "tick {tick}: reversed inputs changed the economy"
        );
        assert_eq!(one, two, "tick {tick}: shuffled inputs changed the events");
        assert_eq!(
            one, three,
            "tick {tick}: reversed inputs changed the events"
        );
        ledger.read(&one);
        script.learn(&one);
        let wallets: u64 = players()
            .filter_map(|player| drawn.hud(player))
            .map(|seen| u64::from(seen.value.wallet))
            .sum();
        assert_eq!(
            wallets,
            ledger.made - ledger.spent,
            "tick {tick}: a credit was lost or made"
        );
        let pots: u64 = (0..3)
            .filter_map(|building| {
                drawn.chip_in(&tuning, ChipInTarget::RepairBot(BuildingId(building)))
            })
            .map(|seen| u64::from(seen.value.pot))
            .sum();
        assert_eq!(
            pots,
            ledger.chipped - ledger.built,
            "tick {tick}: a pot lost or made a credit"
        );
    }
    // The script reached every rule, so the checks above held something.
    assert!(ledger.runs > 100, "runs paid: {}", ledger.runs);
    assert!(ledger.bought > 3, "harvesters bought: {}", ledger.bought);
    assert!(ledger.bots > 3, "repair bots built: {}", ledger.bots);
    assert!(ledger.refused > 100, "inputs refused: {}", ledger.refused);
}

#[test]
fn a_harvester_destroyed_in_the_tick_of_its_deposit_loses_the_run() {
    let mut game = four_players(no_silo());
    let harvester = free(&game, T0);
    game.tick(&[Input::HarvesterPlaced {
        harvester,
        point: PointId(0),
        driver: A,
    }]);
    game.tick(&[Input::HarvesterLoaded { harvester }]);
    // Given in either order, the destruction comes first: the deposit finds no harvester.
    let events = game.tick(&[
        Input::HarvesterDeposited { harvester },
        Input::HarvesterDestroyed { harvester },
    ]);
    assert_eq!(money_in(&events, A, Reason::Run), 0);
    assert_eq!(refusal(&events), Some(Refusal::UnknownId));
}

#[test]
fn of_two_buys_for_the_last_harvester_in_one_tick_the_lower_player_id_buys() {
    const CHEAP: [u32; 3] = [10, 20, 30];
    let tuning = EconomyTuning {
        harvester_prices: &CHEAP,
        ..no_silo()
    };
    let mut game = four_players(tuning);
    let terminal = |player| Input::Presence {
        player,
        zone: ZoneId::BuyTerminal(T0),
    };
    game.tick(&[terminal(A), Input::BuyHarvester { player: A }]);
    game.tick(&[terminal(A), Input::BuyHarvester { player: A }]);
    let events = game.tick(&[
        terminal(B),
        Input::BuyHarvester { player: B },
        terminal(A),
        Input::BuyHarvester { player: A },
    ]);
    assert!(events.iter().any(|stamped| matches!(
        stamped.event,
        Event::HarvesterBought {
            buyer: A,
            price: 30,
            ..
        }
    )));
    assert!(events.iter().any(|stamped| matches!(
        stamped.event,
        Event::Refused {
            player: B,
            why: Refusal::CapReached,
            ..
        }
    )));
    assert_eq!([game.wallet(A), game.wallet(B)], [240, 300]);
}

#[test]
fn players_joining_in_another_order_make_the_same_economy() {
    let mut forward = Match::new(no_silo());
    let mut backward = Match::new(no_silo());
    for player in players() {
        forward.tick(&[Input::Joined {
            player,
            team: team_of(player),
        }]);
    }
    for player in players().collect::<Vec<_>>().into_iter().rev() {
        backward.tick(&[Input::Joined {
            player,
            team: team_of(player),
        }]);
    }
    assert_eq!(forward.economy, backward.economy);
    let harvester = free(&forward, T0);
    run(&mut forward, harvester, PointId(0));
    run(&mut backward, harvester, PointId(0));
    assert_eq!(forward.economy, backward.economy);
}

/// The kind of an input, by the name the order rule uses (`loop_rules`' header).
fn kind(input: &Input) -> &'static str {
    match input {
        Input::Left { .. } => "left",
        Input::Joined { .. } => "joined",
        Input::Presence { .. } => "presence",
        Input::HarvesterDestroyed { .. } => "harvester destroyed",
        Input::RepairBotDestroyed { .. } => "bot destroyed",
        Input::HarvesterPlaced { .. } => "placed",
        Input::HarvesterLoaded { .. } => "loaded",
        Input::HarvesterDeposited { .. } => "deposited",
        Input::RepairTickPaid { .. } => "bot paid",
        Input::BuyHarvester { .. } => "buy",
        Input::ChipIn { .. } => "chip in",
    }
}

#[test]
fn a_tick_applies_the_kinds_of_input_in_the_order_the_rule_names() {
    let player = PlayerId(9);
    let harvester = HarvesterId {
        slot: 0,
        generation: 1,
    };
    let bot = RepairBotId {
        slot: 0,
        generation: 1,
    };
    // One input of each kind, given last kind first; a player of a higher id ahead of each kind.
    let mut inputs = vec![
        Input::ChipIn {
            player,
            target: ChipInTarget::RepairBot(BuildingId(0)),
        },
        Input::BuyHarvester { player },
        Input::RepairTickPaid { bot, credits: 1 },
        Input::HarvesterDeposited { harvester },
        Input::HarvesterLoaded { harvester },
        Input::HarvesterPlaced {
            harvester,
            point: PointId(0),
            driver: player,
        },
        Input::RepairBotDestroyed { bot },
        Input::HarvesterDestroyed { harvester },
        Input::Presence {
            player,
            zone: ZoneId::BuyTerminal(TeamId(0)),
        },
        Input::Joined {
            player,
            team: TeamId(0),
        },
        Input::Left { player },
        Input::BuyHarvester {
            player: PlayerId(2),
        },
    ];
    inputs.sort_unstable();
    let order: Vec<&str> = inputs.iter().map(kind).collect();
    assert_eq!(
        order,
        [
            "left",
            "joined",
            "presence",
            "harvester destroyed",
            "bot destroyed",
            "placed",
            "loaded",
            "deposited",
            "bot paid",
            "buy",
            "buy",
            "chip in",
        ]
    );
    assert_eq!(
        inputs[9],
        Input::BuyHarvester {
            player: PlayerId(2)
        },
        "the lower id first"
    );
}
