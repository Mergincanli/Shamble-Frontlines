#![cfg(test)]
//! The same input gives the same result in every order (Mustafa's item 6b), and no credit is lost or made (his 9e): a
//! scripted 20-minute match for three teams of twelve, its inputs drawn from the simulation's own seeded stream, played
//! three times in lockstep (as drawn, shuffled and reversed within each tick); after every tick the three economies
//! and their events are equal, and the money adds up. The main line's events are stand-ins drawn by the script. At
//! 15:00 the script knocks team 2 out and moves its twelve players to the teams in play over the next 15 s (8b-1a).

use super::economy::{
    Economy, Event, HarvesterState, HoldAction, HologramEnd, Input, MAX_HARVESTERS_PER_TEAM,
    Reason, Refusal, SlotState, Stamped, Way, harvester_place,
};
use super::ids::{
    BuildingId, HarvesterId, PlaceholderId, PlayerId, PointId, RepairBotId, TeamId, ZoneId,
};
use super::tests_rules::{
    A, B, F0, HOLD, HOME, Match, SECOND, SETUP, T0, drive, earn, four_players, free, money_in,
    no_silo, refusal, run,
};
use super::tuning::EconomyTuning;
use crate::{ChaCha8, SEED_BYTES};

const TEAMS: u16 = 3;
const PER_TEAM: u16 = 12;
const MINUTES: u32 = 20;
/// The knock-out (8b-1a): team 2 falls at 15:00, and one of its players moves every 37 ticks, the twelfth 13.6 s after
/// it, inside the 15 s window.
pub(super) const OUT: TeamId = TeamId(2);
pub(super) const OUT_AT: u32 = 15 * 60 * SECOND;
const MOVE_GAP: u32 = 37;

/// Player `n` (from 1) plays for team `(n - 1) / 12`.
fn team_of(player: PlayerId) -> TeamId {
    TeamId(u8::try_from((player.0 - 1) / PER_TEAM).expect("three teams"))
}

fn players() -> impl Iterator<Item = PlayerId> {
    (1..=TEAMS * PER_TEAM).map(PlayerId)
}

/// The stand-in for the players and the main line: it draws each tick's inputs from what it has seen happen.
/// `tests_match.rs` plays it through the match rules too.
pub(super) struct Script {
    draw: ChaCha8,
    harvesters: Vec<HarvesterId>,
    bots: Vec<RepairBotId>,
    /// Holograms standing, with their team.
    holograms: Vec<(TeamId, PlaceholderId)>,
    stale: Vec<HarvesterId>,
    /// Per player: the hold he keeps down, and for how many more ticks.
    holding: Vec<Option<(HoldAction, u32)>>,
    /// Per player: his team, as the economy's moves say.
    teams: Vec<TeamId>,
}

impl Script {
    pub(super) fn new(economy: &Economy) -> Self {
        let harvesters = (0..3)
            .map(|team| economy.free_harvester(TeamId(team)).expect("a team"))
            .collect();
        Self {
            draw: ChaCha8::new(&[7; SEED_BYTES], 1),
            harvesters,
            bots: Vec::new(),
            holograms: Vec::new(),
            stale: Vec::new(),
            holding: vec![None; usize::from(TEAMS * PER_TEAM) + 1],
            teams: std::iter::once(TeamId(0))
                .chain(players().map(team_of))
                .collect(),
        }
    }

    fn below(&mut self, count: usize) -> usize {
        usize::try_from(self.draw.next_u32()).expect("32 bits fit") % count
    }

    fn chance(&mut self, per_thousand: usize) -> bool {
        self.below(1_000) < per_thousand
    }

    pub(super) fn inputs(&mut self, tick: u32) -> Vec<Input> {
        let mut out = Vec::new();
        for player in players() {
            let team = self.teams[usize::from(player.0)];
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
            self.hold_for(player, &mut out);
        }
        for at in 0..self.harvesters.len() {
            let harvester = self.harvesters[at];
            let free = harvester_place(harvester).1 == 0;
            // The free one drives itself to its first spot (his PARK-FREE of 2026-12-01); now and then the script
            // tries to drive it or to take it elsewhere, which the rules ignore.
            let bad_try = free && self.chance(50);
            if self.chance(15) {
                let (point, driver) = if free && !bad_try {
                    let team = harvester_place(harvester).0;
                    (PointId(u8::try_from(4 + team).expect("small")), None)
                } else {
                    let point = PointId(u8::try_from(self.below(7)).expect("small"));
                    let driver = if self.chance(500) {
                        None
                    } else {
                        Some(PlayerId(u16::try_from(self.below(36) + 1).expect("small")))
                    };
                    (point, driver)
                };
                out.push(Input::HarvesterPlaced {
                    harvester,
                    point,
                    driver,
                });
            }
            // A bought one is now and then driven off its point and parked (the free one only by a bad try).
            if (!free && self.chance(10)) || (bad_try && self.chance(20)) {
                out.push(Input::HarvesterLeft { harvester });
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
                let player_payout = u32::try_from(self.below(10)).expect("small");
                out.push(Input::RepairTick { bot, player_payout });
            }
            if self.chance(1) {
                out.push(Input::RepairBotDestroyed { bot });
            }
        }
        for at in 0..self.holograms.len() {
            if self.chance(2) {
                out.push(Input::PlaceholderDestroyed {
                    placeholder: self.holograms[at].1,
                });
            }
        }
        if !self.stale.is_empty() && self.chance(20) {
            let pick = self.below(self.stale.len());
            let harvester = self.stale[pick];
            out.push(Input::HarvesterDeposited { harvester });
        }
        self.knock_out(tick, &mut out);
        out
    }

    /// A player starts a hold now and then (buy a bot alone, place a hologram, or chip in, most often to one of his own
    /// team's holograms and now and then to another team's) and keeps it down for up to four seconds, so some holds
    /// complete and some are let go early.
    fn hold_for(&mut self, player: PlayerId, out: &mut Vec<Input>) {
        let slot = usize::from(player.0);
        if self.holding[slot].is_none() && self.chance(10) {
            let team = self.teams[slot];
            let own = BuildingId(team.0);
            let ours: Vec<PlaceholderId> = self
                .holograms
                .iter()
                .filter(|(owner, _)| *owner == team)
                .map(|(_, id)| *id)
                .collect();
            let action = match self.below(6) {
                0 => HoldAction::BuildBot(own),
                1 => HoldAction::TeamBuy(own),
                2 if !self.holograms.is_empty() => {
                    let pick = self.below(self.holograms.len());
                    HoldAction::ChipIn(self.holograms[pick].1)
                }
                _ if !ours.is_empty() => HoldAction::ChipIn(ours[self.below(ours.len())]),
                _ => HoldAction::TeamBuy(own),
            };
            let ticks = u32::try_from(self.below(4 * 30)).expect("small");
            self.holding[slot] = Some((action, ticks));
        }
        if let Some((action, left)) = self.holding[slot] {
            let building = match action {
                HoldAction::BuildBot(building) | HoldAction::TeamBuy(building) => building,
                HoldAction::ChipIn(placeholder) => {
                    BuildingId(u8::try_from(placeholder.slot / 4).expect("small"))
                }
            };
            out.push(Input::Presence {
                player,
                zone: ZoneId::BuildingCore(building),
            });
            out.push(Input::Hold { player, action });
            self.holding[slot] = left.checked_sub(1).map(|left| (action, left));
        }
    }

    /// The knock-out (8b-1a): a tick before it, team 2's free harvester falls (so it is away when its team falls); at
    /// 15:00 the team is knocked out; then its players move to the teams in play, one every `MOVE_GAP` ticks, the first
    /// in the knock-out's own tick and the sixth as he leaves. Three tries change nothing: a second knock-out, a move
    /// of a player whose team is in play, and a move to the out team.
    fn knock_out(&self, tick: u32, out: &mut Vec<Input>) {
        if tick + 1 == OUT_AT {
            let free = self
                .harvesters
                .iter()
                .find(|harvester| harvester_place(**harvester) == (usize::from(OUT.0), 0));
            if let Some(&harvester) = free {
                out.push(Input::HarvesterDestroyed { harvester });
            }
        }
        if tick == OUT_AT {
            out.push(Input::TeamOut { team: OUT });
        }
        if tick == OUT_AT + 3 {
            out.push(Input::TeamOut { team: OUT });
            out.push(Input::PlayerMoved {
                player: PlayerId(1),
                team: OUT,
            });
            out.push(Input::PlayerMoved {
                player: PlayerId(TEAMS * PER_TEAM),
                team: OUT,
            });
        }
        let Some(since) = tick.checked_sub(OUT_AT) else {
            return;
        };
        let nth = since / MOVE_GAP;
        if since % MOVE_GAP == 0 && nth < u32::from(PER_TEAM) {
            let player = u16::from(OUT.0) * PER_TEAM + 1 + u16::try_from(nth).expect("small");
            let player = PlayerId(player);
            if nth == 5 {
                out.push(Input::Left { player });
            }
            let team = TeamId(u8::try_from(nth % 2).expect("small"));
            out.push(Input::PlayerMoved { player, team });
        }
    }

    pub(super) fn learn(&mut self, events: &[Stamped]) {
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
                Event::PlaceholderPlaced {
                    team, placeholder, ..
                } => self.holograms.push((team, placeholder)),
                Event::PlaceholderGone { placeholder, .. } => {
                    self.holograms.retain(|(_, known)| *known != placeholder)
                }
                Event::PlayerMoved { player, to, .. } => self.teams[usize::from(player.0)] = to,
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

/// What the events say moved: money made and spent, what went into pots and out of them, and what bots earned.
#[derive(Default)]
struct Ledger {
    made: u64,
    spent: u64,
    chipped: u64,
    paid_off: u64,
    refunded: u64,
    /// Repair shares paid, in credits, and what the bots earned, in hundredths of a credit.
    repair_paid: u64,
    repair_earned: u64,
    /// Contributors of every bot ever built: what may vanish with bots is below one credit each. (The bound holds with
    /// `pay_away` on, the default; off, an away contributor's share is never made, by design.)
    contributors_ever: u64,
    /// The most contributors a team-bought bot had.
    most_contributors: u8,
    runs: u32,
    bought: u32,
    bots: u32,
    refunds: u32,
    refused: u32,
    /// Income (the silo, runs, the buyer's share, repair shares) that reached a player who had left.
    away_income: u64,
    /// Leaves the rules took; runs unloaded by a harvester parked with them; ticks with more harvesters on the map
    /// than spots; the free harvester's placements and leaves ignored as `FreeIsAutomatic`.
    leaves: u32,
    parked_unloads: u32,
    over_cap: u32,
    free_placements_ignored: u32,
    free_leaves_ignored: u32,
    /// The knock-out: players moved, those moved while away, and the out team's buys, holds and joins refused.
    moved: u32,
    moved_away: u32,
    out_refused: u32,
}

impl Ledger {
    fn read(&mut self, events: &[Stamped], economy: &Economy) {
        for stamped in events {
            match stamped.event {
                Event::MoneyMoved {
                    credits,
                    way,
                    reason,
                    ..
                } => {
                    let credits = u64::from(credits);
                    match way {
                        Way::In => self.made += credits,
                        Way::Out => self.spent += credits,
                    }
                    match (way, reason) {
                        (Way::Out, Reason::ChipIn) => self.chipped += credits,
                        (Way::In, Reason::Refund) => self.refunded += credits,
                        (Way::In, Reason::RepairShare) => self.repair_paid += credits,
                        _ => {}
                    }
                }
                Event::RepairBotBuilt {
                    bot,
                    price,
                    team_bought,
                    ..
                } => {
                    if team_bought {
                        self.paid_off += u64::from(price);
                    }
                    self.bots += 1;
                    let (building, index) = (usize::from(bot.slot) / 4, usize::from(bot.slot) % 4);
                    if let SlotState::Bot { contributors, .. } =
                        economy.buildings[building].slots[index].state
                    {
                        self.contributors_ever += u64::from(contributors.count);
                        if team_bought {
                            self.most_contributors =
                                u8::max(self.most_contributors, contributors.count);
                        }
                    }
                }
                Event::RunPaid { .. } => self.runs += 1,
                Event::HarvesterBought { .. } => self.bought += 1,
                Event::Ignored {
                    input: Input::HarvesterPlaced { .. },
                    why: Refusal::FreeIsAutomatic,
                } => {
                    self.free_placements_ignored += 1;
                    self.refused += 1;
                }
                Event::Ignored {
                    input: Input::HarvesterLeft { .. },
                    why: Refusal::FreeIsAutomatic,
                } => {
                    self.free_leaves_ignored += 1;
                    self.refused += 1;
                }
                Event::PlaceholderGone {
                    cause: HologramEnd::Died,
                    ..
                } => self.refunds += 1,
                Event::Refused { .. } | Event::Ignored { .. } => self.refused += 1,
                _ => {}
            }
        }
    }

    /// After a step: income that reached a record not present (presence after the step is presence when it was paid:
    /// leaves and joins come first in a tick, pay after them), leaves the rules took, runs unloaded by harvesters
    /// parked with them before the step and not placed in it, and whether the map is over its spots.
    fn after_step(
        &mut self,
        inputs: &[Input],
        events: &[Stamped],
        economy: &Economy,
        parked_loaded: &[HarvesterId],
    ) {
        for stamped in events {
            match stamped.event {
                Event::MoneyMoved {
                    player,
                    credits,
                    way: Way::In,
                    reason: Reason::Silo | Reason::Run | Reason::BuyerShare | Reason::RepairShare,
                    ..
                } => {
                    let at = economy.record_index(player).expect("a record");
                    if !economy.players[at].present {
                        self.away_income += u64::from(credits);
                    }
                }
                Event::RunPaid { harvester, .. } => {
                    let placed = inputs.iter().any(|input| {
                        matches!(input, Input::HarvesterPlaced { harvester: moved, .. } if *moved == harvester)
                    });
                    if parked_loaded.contains(&harvester) && !placed {
                        self.parked_unloads += 1;
                    }
                }
                _ => {}
            }
        }
        for input in inputs {
            if let Input::HarvesterLeft { .. } = input {
                let ignored = events
                    .iter()
                    .any(|stamped| matches!(stamped.event, Event::Ignored { input: seen, .. } if seen == *input));
                if !ignored {
                    self.leaves += 1;
                }
            }
        }
        if economy.harvesters_on_map() > economy.point_count {
            self.over_cap += 1;
        }
    }

    /// From the knock-out's tick on: no money comes into the out team's book but its holograms' refunds in that tick,
    /// its free harvester never comes back, and nothing of it stands in the economy; each move counted, away ones too.
    fn knock_out(&mut self, tick: u32, events: &[Stamped], economy: &Economy) {
        if tick < OUT_AT {
            return;
        }
        for stamped in events {
            match stamped.event {
                Event::MoneyMoved {
                    team: OUT,
                    way: Way::In,
                    reason,
                    ..
                } => assert!(
                    tick == OUT_AT && reason == Reason::Refund,
                    "tick {tick}: {reason:?} into the out team's book"
                ),
                Event::HarvesterReturned { team: OUT, .. } => {
                    panic!("tick {tick}: the out team's free harvester came back")
                }
                Event::PlayerMoved { player, .. } => {
                    self.moved += 1;
                    let at = economy.record_index(player).expect("a record");
                    if !economy.players[at].present {
                        self.moved_away += 1;
                    }
                }
                Event::Refused {
                    why: Refusal::TeamIsOut,
                    ..
                } => self.out_refused += 1,
                _ => {}
            }
        }
        let team = &economy.teams[usize::from(OUT.0)];
        assert!(team.out, "tick {tick}");
        assert!(
            team.harvesters
                .iter()
                .all(|harvester| harvester.state == HarvesterState::Unused),
            "tick {tick}: a harvester of the out team"
        );
        assert!(
            economy.buildings[usize::from(OUT.0)]
                .slots
                .iter()
                .all(|slot| slot.state == SlotState::Empty),
            "tick {tick}: a bot or hologram of the out team"
        );
    }

    /// A repair tick the economy took (not ignored) earned its bot this many hundredths of a credit.
    fn earned(&mut self, inputs: &[Input], events: &[Stamped], percent: u8) {
        for input in inputs {
            if let Input::RepairTick { player_payout, .. } = *input {
                let ignored = events
                    .iter()
                    .any(|stamped| matches!(stamped.event, Event::Ignored { input: seen, .. } if seen == *input));
                if !ignored {
                    self.repair_earned += u64::from(player_payout) * u64::from(percent);
                }
            }
        }
    }
}

/// Harvesters parked with a run aboard.
fn parked_loaded(economy: &Economy) -> Vec<HarvesterId> {
    let mut found = Vec::new();
    for team in 0..economy.team_count {
        for (index, harvester) in economy.teams[team].harvesters.iter().enumerate() {
            if let HarvesterState::Waiting { load: Some(_) } = harvester.state {
                let slot = u16::try_from(team * MAX_HARVESTERS_PER_TEAM + index).expect("small");
                found.push(HarvesterId {
                    slot,
                    generation: harvester.generation,
                });
            }
        }
    }
    found
}

#[test]
fn twenty_minutes_in_any_order_give_the_same_economy_and_keep_every_credit_with_away_pay_on() {
    let ledger = twenty_minutes(true);
    assert!(ledger.away_income > 0, "away pay: {}", ledger.away_income);
}

#[test]
fn twenty_minutes_in_any_order_give_the_same_economy_and_keep_every_credit_with_away_pay_off() {
    let ledger = twenty_minutes(false);
    assert_eq!(ledger.away_income, 0, "no income reaches a player who left");
}

fn twenty_minutes(pay_away: bool) -> Ledger {
    let table = EconomyTuning {
        pay_away,
        ..EconomyTuning::PLACEHOLDER
    };
    let tuning = table.check().expect("a table that passes");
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
        let mut third = inputs.clone();
        third.reverse();
        let (mut one, mut two, mut three) = (Vec::new(), Vec::new(), Vec::new());
        let parked = parked_loaded(&drawn);
        if tick == OUT_AT {
            // Away when its team falls: without the knock-out it would be back within the minute (it never is).
            assert!(matches!(
                drawn.teams[usize::from(OUT.0)].harvesters[0].state,
                HarvesterState::Returning { .. }
            ));
        }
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
        ledger.read(&one, &drawn);
        ledger.earned(&inputs, &one, tuning.bot_repair_percent);
        ledger.after_step(&inputs, &one, &drawn, &parked);
        ledger.knock_out(tick, &one, &drawn);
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
            .flat_map(|building| drawn.placeholders(BuildingId(building)).collect::<Vec<_>>())
            .filter_map(|seen| drawn.placeholder(&tuning, seen.value))
            .map(|seen| u64::from(seen.value.pot))
            .sum();
        assert_eq!(
            pots,
            ledger.chipped - ledger.paid_off - ledger.refunded,
            "tick {tick}: a pot lost or made a credit"
        );
        // Bots never pay more than they earned, and what is still owed or vanished with a bot is below one credit
        // per contributor of every bot ever built.
        assert!(
            100 * ledger.repair_paid <= ledger.repair_earned,
            "tick {tick}: a bot paid more than it earned"
        );
        // With the away switch off, an away contributor's share is never made (by design), so this bound holds on
        // the switch's default, on.
        if pay_away {
            assert!(
                ledger.repair_earned - 100 * ledger.repair_paid
                    < 100 * u64::max(ledger.contributors_ever, 1),
                "tick {tick}: more than a credit per contributor went missing"
            );
        }
        for building in &drawn.buildings[..3] {
            for slot in &building.slots {
                if let SlotState::Bot { contributors, owed } = &slot.state {
                    let whole: u64 = contributors
                        .as_slice()
                        .iter()
                        .map(|entry| u64::from(entry.weight))
                        .sum();
                    assert!(
                        owed.iter().all(|left| *left < 100 * whole),
                        "tick {tick}: owed a credit or more"
                    );
                }
            }
        }
    }
    // The script reached the rules the checks above hold (pay-offs by several players included), so they held
    // something.
    assert!(
        ledger.paid_off > 0,
        "holograms paid off: {}",
        ledger.paid_off
    );
    assert!(
        ledger.most_contributors >= 2,
        "the most contributors of a team-bought bot: {}",
        ledger.most_contributors
    );
    assert!(ledger.runs > 100, "runs paid: {}", ledger.runs);
    assert!(ledger.bought > 3, "harvesters bought: {}", ledger.bought);
    assert!(ledger.bots > 3, "repair bots built: {}", ledger.bots);
    assert!(ledger.refunds > 0, "holograms refunded: {}", ledger.refunds);
    assert!(
        ledger.repair_paid > 0,
        "repair shares paid: {}",
        ledger.repair_paid
    );
    assert!(ledger.refused > 100, "inputs refused: {}", ledger.refused);
    assert!(
        ledger.leaves > 10,
        "bought harvesters driven off: {}",
        ledger.leaves
    );
    assert!(
        ledger.parked_unloads > 0,
        "parked harvesters unloading: {}",
        ledger.parked_unloads
    );
    assert!(
        ledger.over_cap > 0,
        "ticks over the cap: {}",
        ledger.over_cap
    );
    assert!(
        ledger.free_placements_ignored > 0 && ledger.free_leaves_ignored > 0,
        "the free harvester's bad tries: {} placements, {} leaves",
        ledger.free_placements_ignored,
        ledger.free_leaves_ignored
    );
    assert_eq!(
        ledger.moved,
        u32::from(PER_TEAM),
        "the out team's players moved"
    );
    assert!(
        ledger.moved_away > 0,
        "moved while away: {}",
        ledger.moved_away
    );
    assert!(
        ledger.out_refused > 0,
        "the out team's buys, holds and joins refused: {}",
        ledger.out_refused
    );
    assert_eq!(drawn.team_players(OUT).count(), 0, "nobody is left on it");
    ledger
}

#[test]
fn a_harvester_destroyed_in_the_tick_of_its_unload_loses_the_run() {
    let mut game = four_players(no_silo());
    let harvester = free(&game, T0);
    game.tick(&[drive(harvester, F0)]);
    game.tick(&[Input::HarvesterLoaded { harvester }]);
    // Given in either order, the destruction comes first: the unload finds no harvester.
    let events = game.tick(&[
        Input::HarvesterDeposited { harvester },
        Input::HarvesterDestroyed { harvester },
    ]);
    assert_eq!(money_in(&events, A, Reason::Run), 0);
    assert_eq!(refusal(&events), Some(Refusal::UnknownId));
}

#[test]
fn of_two_buys_for_the_last_free_spot_in_one_tick_the_lower_player_id_buys() {
    const CHEAP: [u32; 3] = [10, 20, 30];
    let tuning = EconomyTuning {
        harvester_prices: &CHEAP,
        harvester_price_step: 10,
        ..no_silo()
    };
    let mut game = four_players(tuning);
    let terminal = |player| Input::Presence {
        player,
        zone: ZoneId::BuyTerminal(T0),
    };
    // Seven spots, three free harvesters: three buys leave one spot.
    for _ in 0..3 {
        game.tick(&[terminal(A), Input::BuyHarvester { player: A }]);
    }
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
            price: 40,
            ..
        }
    )));
    assert!(events.iter().any(|stamped| matches!(
        stamped.event,
        Event::Refused {
            player: B,
            why: Refusal::NoFreeSpot,
            ..
        }
    )));
    assert_eq!([game.wallet(A), game.wallet(B)], [200, 300]);
}

#[test]
fn of_two_holds_of_one_player_in_one_tick_the_first_counts() {
    let mut game = four_players(no_silo());
    earn(&mut game, 1);
    let both = [
        Input::Presence {
            player: A,
            zone: ZoneId::BuildingCore(HOME),
        },
        Input::Hold {
            player: A,
            action: HoldAction::TeamBuy(HOME),
        },
        Input::Hold {
            player: A,
            action: HoldAction::BuildBot(HOME),
        },
    ];
    let events: Vec<Stamped> = (0..HOLD).flat_map(|_| game.tick(&both)).collect();
    // `BuildBot` comes first in the order of actions: it counts; the team buy is refused each tick.
    assert!(events.iter().any(|stamped| matches!(
        stamped.event,
        Event::RepairBotBuilt {
            team_bought: false,
            ..
        }
    )));
    assert!(
        !events
            .iter()
            .any(|stamped| matches!(stamped.event, Event::PlaceholderPlaced { .. }))
    );
    assert!(events.iter().any(|stamped| matches!(
        stamped.event,
        Event::Refused {
            why: Refusal::OtherHold,
            ..
        }
    )));
}

/// The kind of an input, by the name the order rule uses (`loop_rules`' header).
fn kind(input: &Input) -> &'static str {
    match input {
        Input::Left { .. } => "left",
        Input::TeamOut { .. } => "team out",
        Input::PlayerMoved { .. } => "player moved",
        Input::Joined { .. } => "joined",
        Input::Presence { .. } => "presence",
        Input::HarvesterDestroyed { .. } => "harvester destroyed",
        Input::RepairBotDestroyed { .. } => "bot destroyed",
        Input::PlaceholderDestroyed { .. } => "hologram destroyed",
        Input::HarvesterLeft { .. } => "left its point",
        Input::HarvesterPlaced { .. } => "placed",
        Input::HarvesterLoaded { .. } => "loaded",
        Input::HarvesterDeposited { .. } => "unloaded",
        Input::RepairTick { .. } => "repair tick",
        Input::BuyHarvester { .. } => "buy",
        Input::Hold { .. } => "hold",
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
    let placeholder = PlaceholderId {
        slot: 1,
        generation: 1,
    };
    // One input of each kind, given last kind first; a player of a lower id behind each kind that names one.
    let mut inputs = vec![
        Input::Hold {
            player,
            action: HoldAction::ChipIn(placeholder),
        },
        Input::Hold {
            player,
            action: HoldAction::BuildBot(BuildingId(0)),
        },
        Input::BuyHarvester { player },
        Input::RepairTick {
            bot,
            player_payout: 1,
        },
        Input::HarvesterDeposited { harvester },
        Input::HarvesterLoaded { harvester },
        Input::HarvesterPlaced {
            harvester,
            point: PointId(0),
            driver: Some(player),
        },
        Input::HarvesterLeft { harvester },
        Input::PlaceholderDestroyed { placeholder },
        Input::RepairBotDestroyed { bot },
        Input::HarvesterDestroyed { harvester },
        Input::Presence {
            player,
            zone: ZoneId::BuildingCore(BuildingId(0)),
        },
        Input::Joined {
            player,
            team: TeamId(0),
        },
        Input::PlayerMoved {
            player,
            team: TeamId(1),
        },
        Input::TeamOut { team: TeamId(0) },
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
            "team out",
            "player moved",
            "joined",
            "presence",
            "harvester destroyed",
            "bot destroyed",
            "hologram destroyed",
            "left its point",
            "placed",
            "loaded",
            "unloaded",
            "repair tick",
            "buy",
            "buy",
            "hold",
            "hold",
        ]
    );
    assert_eq!(
        inputs[13],
        Input::BuyHarvester {
            player: PlayerId(2)
        },
        "the lower id first"
    );
    assert_eq!(
        inputs[15],
        Input::Hold {
            player,
            action: HoldAction::BuildBot(BuildingId(0))
        },
        "of one player's holds, building a bot first, then a team buy, then a chip-in"
    );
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
    run(&mut forward, harvester, F0);
    run(&mut backward, harvester, F0);
    assert_eq!(forward.economy, backward.economy);
}
