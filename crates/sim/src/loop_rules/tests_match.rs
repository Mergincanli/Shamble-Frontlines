#![cfg(test)]
//! The match rules of 8b-1b to 8b-1f with exact events: a team knocked out when its last building that counts falls,
//! a match's end by it (the last team standing, or 1g among the teams that fell in one tick) or by its time limit (1g
//! among the teams standing), the showdown's record, who joins and leaves, squads and their leaders, the split of a
//! knocked-out team of three by its leaders' picks and the game, and who may see what; the order of `MatchInput`'s
//! kinds; and scripted matches played in three input orders. Every test steps the match rules, respawn (8b-2) and the
//! economy together, as the wiring will, in the tick order `mod.rs` states, and checks after every tick that the three
//! agree on every player, team, knock-out and tick, respawn on every building too, and that each team's credits add up
//! (the advisor agent's conditions 5 and 6 of 2026-12-04, with the look's L6, and its condition 5 of 2026-12-06 for
//! respawn). Each showdown is checked against values written by hand, never against `decide`.
//! The match's events are read through a filter of the kinds 8b-1b to 8b-1f tell (8b-1b's condition 13): later parts
//! add kinds that no test here reads.

use super::economy::{
    BuildingSetup, Economy, EconomySetup, Event, Input, MAX_BUILDINGS, MAX_PLAYER_RECORDS,
    PointSetup, Reason, Refusal, Stamped, Way, units_at,
};
use super::ids::{BuildingId, PlayerId, PointId, SquadId, TeamId};
use super::match_rules::{
    Claim, ClaimClock, Clash, EarnedMeter, Ending, LeaderWhy, MatchEvent, MatchInput, MatchRefusal,
    MatchRules, MatchSetup, MatchSetupError, MatchStamped, Outcome, Placed, PlayerTeams, Showdown,
    SplitCoin, SquadView, Standing, decide, reach,
};
use super::respawn::{
    ActKind, Life, Protection, RespawnEvent, RespawnInput, RespawnRefusal, RespawnSetup,
    RespawnStamped, Respawns, SpawnPick, SpawnPlace, TeamOrder,
};
use super::tests_order::{OUT, OUT_AT, Script};
use super::tests_rules::{A, B, C, ENEMY, POINTS, SECOND, SETUP, T0, T1, T2, drive, has, no_silo};
use super::tuning::{
    CheckedMatchTuning, CheckedRespawnTuning, CheckedTuning, EconomyTuning, MAX_SQUAD, MatchTuning,
    MatchTuningError, RespawnTuning,
};
use super::view::{Seen, Visibility};
use crate::time::{UNITS_PER_SECOND, UNITS_PER_TICK};
use crate::{ChaCha8, SEED_BYTES};

/// A player of team 2, and a newcomer.
const X: PlayerId = PlayerId(60);
const NEW: PlayerId = PlayerId(70);
/// A fourth human, and two bots, for the squads.
const D: PlayerId = PlayerId(4);
const BOT: PlayerId = PlayerId(90);
const BOT2: PlayerId = PlayerId(91);
/// Two squads.
const S: SquadId = SquadId(7);
const S2: SquadId = SquadId(9);
/// The placeholder's split window, 15 s, in steps: a window opened in the knock-out's step K ends in step K + 450.
const WINDOW: u32 = 15 * SECOND;

const fn of(team: TeamId) -> BuildingSetup {
    BuildingSetup { team }
}

/// Three teams: buildings 0 and 3 count for team 0, 1 and 4 for team 1, 2 and 5 for team 2; 6 (team 0's) and 7 (team
/// 1's) never count (2a: a kind that does not count).
const BUILDINGS: [BuildingSetup; 8] = [
    of(T0),
    of(T1),
    of(T2),
    of(T0),
    of(T1),
    of(T2),
    of(T0),
    of(T1),
];
const COUNTS: [bool; 8] = [true, true, true, true, true, true, false, false];
/// The tests' coin: a level tie's bigger share to the lower team id, so a fixture's sides change only where the
/// sharing does; the coin's own tests set it either way.
const LOWER: SplitCoin = SplitCoin::fixed(false);
pub(super) const THREE: MatchSetup<'static> = MatchSetup {
    economy: EconomySetup {
        teams: 3,
        points: &POINTS,
        buildings: &BUILDINGS,
    },
    counts: &COUNTS,
    split_coin: LOWER,
};

const fn spot(first_spot_of: Option<TeamId>) -> PointSetup {
    PointSetup {
        richness_percent: 100,
        first_spot_of,
    }
}

/// Two teams (his walk of 2026-12-02: three by default, two an option): buildings 0 and 2 count for team 0, 1 for team
/// 1, and 3 (team 1's) never counts. The first spots are points 1 and 2.
const TWO_POINTS: [PointSetup; 3] = [spot(None), spot(Some(T0)), spot(Some(T1))];
const TWO_BUILDINGS: [BuildingSetup; 4] = [of(T0), of(T1), of(T0), of(T1)];
const TWO_COUNTS: [bool; 4] = [true, true, true, false];
pub(super) const TWO: MatchSetup<'static> = MatchSetup {
    economy: EconomySetup {
        teams: 2,
        points: &TWO_POINTS,
        buildings: &TWO_BUILDINGS,
    },
    counts: &TWO_COUNTS,
    split_coin: LOWER,
};

/// The economy's scripted match (`tests_order.rs`): one building per team, each counting.
const SCRIPTED: MatchSetup<'static> = MatchSetup {
    economy: SETUP,
    counts: &[true, true, true],
    split_coin: LOWER,
};

pub(super) fn joined(player: PlayerId, team: TeamId) -> MatchInput {
    MatchInput::Joined {
        player,
        team,
        squad: None,
        human: true,
    }
}

pub(super) const fn left(player: PlayerId) -> MatchInput {
    MatchInput::Left { player }
}

pub(super) const fn fell(building: u8) -> MatchInput {
    MatchInput::BuildingDestroyed {
        building: BuildingId(building),
    }
}

const fn tier(team: TeamId, tier: u8) -> MatchInput {
    MatchInput::TechTier { team, tier }
}

const fn out(team: TeamId) -> MatchEvent {
    MatchEvent::KnockedOut { team }
}

const fn won(winner: TeamId) -> MatchEvent {
    MatchEvent::Ended {
        ending: Ending::LastStanding { winner },
    }
}

/// The placeholder's match table with the time limit `units`.
fn limited(units: Option<u32>) -> CheckedMatchTuning {
    MatchTuning {
        time_limit: units,
        ..MatchTuning::PLACEHOLDER
    }
    .check()
    .expect("a table that passes")
}

/// A showdown's winner and the clash that decided; (None, None): a draw.
fn verdict(showdown: &Showdown) -> (Option<TeamId>, Option<Clash>) {
    match showdown.outcome() {
        Outcome::Won { team, by } => (Some(team), Some(by)),
        Outcome::Draw { .. } => (None, None),
    }
}

/// A team's three values in a showdown: its buildings that count standing, its tier, its credits earned.
type Values = (u8, u8, u64);

/// A showdown read whole: each team's values by team id (None: not listed), who is ahead at each clash in his order
/// (None: not run), and the outcome.
type Whole = ([Option<Values>; 3], [Option<[bool; 3]>; 3], Outcome);

/// A showdown read whole through its accessors.
fn whole(showdown: &Showdown) -> Whole {
    // A team id past the match's is never listed, whatever it is.
    for team in [TeamId(3), TeamId(255)] {
        assert!(!showdown.listed(team), "{team:?}");
        assert_eq!(showdown.standing(team), None, "{team:?}");
    }
    let values = [T0, T1, T2].map(|team| {
        let standing = showdown.standing(team);
        assert_eq!(showdown.listed(team), standing.is_some(), "{team:?}");
        standing.map(|standing| (standing.buildings(), standing.tier(), standing.earned()))
    });
    (
        values,
        Clash::ALL.map(|clash| showdown.ahead(clash)),
        showdown.outcome(),
    )
}

const fn ignored(input: MatchInput, why: MatchRefusal) -> MatchEvent {
    MatchEvent::Ignored { input, why }
}

/// A join refused: the player and the team it names.
fn refused(input: MatchInput, why: MatchRefusal) -> MatchEvent {
    let MatchInput::Joined { player, team, .. } = input else {
        panic!("a join: {input:?}");
    };
    turned(player, team, input, why)
}

/// A hand-over or an ask-back refused: its sender and his team.
const fn turned(
    player: PlayerId,
    team: TeamId,
    input: MatchInput,
    why: MatchRefusal,
) -> MatchEvent {
    MatchEvent::Refused {
        player,
        team,
        input,
        why,
    }
}

/// A human's first join, to a squad.
const fn member(player: PlayerId, team: TeamId, squad: SquadId) -> MatchInput {
    MatchInput::Joined {
        player,
        team,
        squad: Some(squad),
        human: true,
    }
}

/// A bot's first join, to a squad.
const fn bot(player: PlayerId, team: TeamId, squad: SquadId) -> MatchInput {
    MatchInput::Joined {
        player,
        team,
        squad: Some(squad),
        human: false,
    }
}

const fn hand(from: PlayerId, to: PlayerId) -> MatchInput {
    MatchInput::HandOver { from, to }
}

const fn ask(player: PlayerId) -> MatchInput {
    MatchInput::AskBack { player }
}

const fn act(player: PlayerId) -> MatchInput {
    MatchInput::Activity { player }
}

const fn led(squad: SquadId, leader: Option<PlayerId>, why: LeaderWhy) -> MatchEvent {
    MatchEvent::LeaderChanged { squad, leader, why }
}

/// The placeholder's match table with the AFK time `units`.
fn afk(units: u32) -> CheckedMatchTuning {
    MatchTuning {
        afk_after: units,
        ..MatchTuning::PLACEHOLDER
    }
    .check()
    .expect("a table that passes")
}

/// The placeholder's match table with the split window `units`.
fn window(units: u32) -> CheckedMatchTuning {
    MatchTuning {
        pick_window: units,
        ..MatchTuning::PLACEHOLDER
    }
    .check()
    .expect("a table that passes")
}

/// The kinds of match event 8b-1b to 8b-1f tell (8b-1b's condition 13): later parts add kinds that no test here reads.
const fn told(event: &MatchEvent) -> bool {
    matches!(
        event,
        MatchEvent::KnockedOut { .. }
            | MatchEvent::SquadPlaced { .. }
            | MatchEvent::Ended { .. }
            | MatchEvent::LeaderChanged { .. }
            | MatchEvent::Refused { .. }
            | MatchEvent::Ignored { .. }
    )
}

/// A tick's match events without their stamps, of the kinds the tests read (`told`).
fn said(stamped: &[MatchStamped]) -> Vec<MatchEvent> {
    stamped
        .iter()
        .map(|stamped| stamped.event)
        .filter(told)
        .collect()
}

/// What a tick handed the economy, of the kinds 8b-1b to 8b-1f hand on (8b-1b's condition 13, kept for the hand-offs
/// too).
fn handed(inputs: &[Input]) -> Vec<Input> {
    inputs
        .iter()
        .copied()
        .filter(|input| {
            matches!(
                input,
                Input::Left { .. }
                    | Input::Joined { .. }
                    | Input::TeamOut { .. }
                    | Input::PlayerMoved { .. }
            )
        })
        .collect()
}

/// The split placed a squad, or a player with no squad, from the team that fell on a side.
const fn sent(placed: Placed, from: TeamId, to: TeamId) -> MatchEvent {
    MatchEvent::SquadPlaced { placed, from, to }
}

/// A player handed to the economy as moved to a side.
const fn moved(player: PlayerId, team: TeamId) -> Input {
    Input::PlayerMoved { player, team }
}

/// The restart credits the economy's events paid in, by the team they were booked to.
fn restarts(events: &[Stamped]) -> [u64; 3] {
    let mut paid = [0; 3];
    for stamped in events {
        if let Event::MoneyMoved {
            team,
            credits,
            way: Way::In,
            reason: Reason::Restart,
            ..
        } = stamped.event
        {
            paid[usize::from(team.0)] += u64::from(credits);
        }
    }
    paid
}

fn seen<T>(visibility: Visibility, value: T) -> Option<Seen<T>> {
    Some(Seen { visibility, value })
}

/// Credits the economy's events booked to a team: in (refunds apart), refunds, and out.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
struct Book {
    earned: u64,
    refunds: u64,
    out: u64,
}

/// What one tick gave: the match's events, what the match rules handed the economy, the economy's events, and
/// respawn's.
#[derive(Debug, PartialEq, Eq)]
pub(super) struct Tick {
    pub(super) said: Vec<MatchStamped>,
    pub(super) handed: Vec<Input>,
    events: Vec<Stamped>,
    pub(super) respawn: Vec<RespawnStamped>,
}

/// The three rule modules, stepped as the wiring will step them, with the earned meter and the tests' own books.
#[derive(Debug, Clone)]
pub(super) struct Game {
    pub(super) rules: MatchRules,
    economy: Economy,
    meter: EarnedMeter,
    books: [Book; 3],
    tuning: CheckedTuning<'static>,
    pub(super) table: CheckedMatchTuning,
    pub(super) respawn: Respawns,
    pub(super) spawn_table: CheckedRespawnTuning,
}

/// Respawn made from `setup` as the tests' wiring makes it: each team's order its buildings in id order, so its lowest
/// building is its barracks and every building that counts is in it.
fn respawn_on(setup: &MatchSetup<'_>) -> Respawns {
    let buildings = setup.economy.buildings;
    let lists: Vec<Vec<BuildingId>> = (0..setup.economy.teams)
        .map(|team| {
            (0..buildings.len())
                .filter(|at| buildings[*at].team == TeamId(team))
                .map(|at| BuildingId(u8::try_from(at).expect("a building id")))
                .collect()
        })
        .collect();
    let orders: Vec<TeamOrder<'_>> = lists
        .iter()
        .zip(0..)
        .map(|(buildings, team)| TeamOrder {
            team: TeamId(team),
            buildings,
        })
        .collect();
    Respawns::new(&RespawnSetup { orders: &orders }, setup).expect("a setup that passes")
}

/// The wiring's copies for respawn (mod.rs): the knock-outs, moves and joins the match rules handed the economy, the
/// falls they were given, and their end.
fn copies(inputs: &[MatchInput], said: &[MatchStamped], handed: &[Input]) -> Vec<RespawnInput> {
    let handed_on = handed.iter().filter_map(|input| match *input {
        Input::TeamOut { team } => Some(RespawnInput::TeamOut { team }),
        Input::PlayerMoved { player, team } => Some(RespawnInput::Moved { player, team }),
        Input::Joined { player, team } => Some(RespawnInput::Joined { player, team }),
        _ => None,
    });
    let falls = inputs.iter().filter_map(|input| match *input {
        MatchInput::BuildingDestroyed { building } => Some(RespawnInput::Fell { building }),
        _ => None,
    });
    let end = said
        .iter()
        .filter(|stamped| matches!(stamped.event, MatchEvent::Ended { .. }))
        .map(|_| RespawnInput::Ended);
    handed_on.chain(falls).chain(end).collect()
}

impl Game {
    /// The three modules made from one setup (the engine architect's EA 10).
    pub(super) fn on(setup: &MatchSetup<'_>, tuning: EconomyTuning<'static>) -> Self {
        Self {
            rules: MatchRules::new(setup).expect("a setup that passes"),
            economy: Economy::new(&setup.economy).expect("a setup that passes"),
            meter: EarnedMeter::new(),
            books: [Book::default(); 3],
            tuning: tuning.check().expect("a table that passes"),
            table: MatchTuning::PLACEHOLDER
                .check()
                .expect("a table that passes"),
            respawn: respawn_on(setup),
            spawn_table: RespawnTuning::PLACEHOLDER
                .check()
                .expect("a table that passes"),
        }
    }

    /// Three teams with no silo pay, so a team's credits are its start money and what a test pays it.
    pub(super) fn new() -> Self {
        Self::on(&THREE, no_silo())
    }

    /// One tick, with no input for respawn but the wiring's copies (`step_with`).
    pub(super) fn step(&mut self, inputs: &[MatchInput], economy: &[Input]) -> Tick {
        self.step_with(inputs, economy, &[])
    }

    /// One tick in mod.rs's order: the match rules step on `inputs`, reading the economy's events through the tick
    /// before; respawn steps on the wiring's copies of what they were given, said and handed on (`copies`) and on
    /// `respawn`, the main line's deaths, picks and acts; what the match rules handed the economy joins `economy`; the
    /// economy steps, and the meter reads its events. Then the three modules are checked to agree. The wiring stops
    /// the economy and the meter after the end's tick; the tests step on past it only to show that every input is
    /// ignored and that the showdown does not move, while the economy and the live earned view go on
    /// (`the_showdown_keeps_its_values_while_the_economy_steps_on`).
    pub(super) fn step_with(
        &mut self,
        inputs: &[MatchInput],
        economy: &[Input],
        respawn: &[RespawnInput],
    ) -> Tick {
        let mut inputs = inputs.to_vec();
        let (mut said, mut handed, mut events, mut spawns) =
            (Vec::new(), Vec::new(), Vec::new(), Vec::new());
        self.rules.step(
            &self.table,
            &self.meter,
            &mut inputs,
            &mut said,
            &mut handed,
        );
        let mut copied = copies(&inputs, &said, &handed);
        copied.extend_from_slice(respawn);
        self.respawn
            .step(&self.spawn_table, &mut copied, &mut spawns);
        let mut fed = handed.clone();
        fed.extend_from_slice(economy);
        self.economy.step(&self.tuning, &mut fed, &mut events);
        for stamped in &events {
            self.meter.observe(stamped);
            self.book(stamped);
        }
        self.agree(&events, &spawns);
        Tick {
            said,
            handed,
            events,
            respawn: spawns,
        }
    }

    /// One tick of match inputs alone: the match's events.
    pub(super) fn go(&mut self, inputs: &[MatchInput]) -> Vec<MatchEvent> {
        said(&self.step(inputs, &[]).said)
    }

    pub(super) fn idle(&mut self, ticks: u32) {
        for _ in 0..ticks {
            self.step(&[], &[]);
        }
    }

    /// Steps with no input until tick `tick` is the next to step: what they told and handed on, of the kinds the tests
    /// read.
    fn until(&mut self, tick: u32) -> (Vec<MatchEvent>, Vec<Input>) {
        let (mut told, mut given) = (Vec::new(), Vec::new());
        while self.rules.tick() < tick {
            let step = self.step(&[], &[]);
            told.extend(said(&step.said));
            given.extend(handed(&step.handed));
        }
        (told, given)
    }

    fn book(&mut self, stamped: &Stamped) {
        let Event::MoneyMoved {
            team,
            credits,
            way,
            reason,
            ..
        } = stamped.event
        else {
            return;
        };
        let book = &mut self.books[usize::from(team.0)];
        let credits = u64::from(credits);
        match (way, reason) {
            (Way::In, Reason::Refund) => book.refunds += credits,
            (Way::In, _) => book.earned += credits,
            (Way::Out, _) => book.out += credits,
        }
    }

    /// The advisor agent's condition 5 of 2026-12-04, after every tick: both modules hold the same players, each on the
    /// same team and present alike (so each way round); the same teams out; the same tick; and the economy ignored or
    /// refused none of the leaves, knock-outs and joins handed to it. With the look's L6: the meter is each team's
    /// credits in but its refunds, and that with its refunds is what went out plus its players' wallets. With its
    /// condition 5 of 2026-12-06: respawn holds the same players on the same teams (each way round), each building of
    /// the match standing or down alike, the same teams out and the same tick, and ignored none of the copies of the
    /// knock-outs, moves and joins handed on; and (the netcode review's NC-7) it has ended exactly when the match rules
    /// hold a result.
    fn agree(&self, events: &[Stamped], spawns: &[RespawnStamped]) {
        let (rules, economy) = (&self.rules, &self.economy);
        let tick = economy.tick();
        let ours: Vec<_> = rules.players[..rules.player_count]
            .iter()
            .map(|record| (record.player, record.team, record.present))
            .collect();
        let theirs: Vec<_> = economy.players[..economy.player_count]
            .iter()
            .map(|record| (record.player, record.team, record.present))
            .collect();
        assert_eq!(ours, theirs, "tick {tick}: the players");
        assert_eq!(rules.team_count, economy.team_count);
        for team in 0..rules.team_count {
            assert_eq!(
                rules.teams[team].fell_at.is_some(),
                economy.teams[team].out,
                "tick {tick}: team {team} out"
            );
        }
        assert_eq!(rules.tick(), tick, "the ticks");
        for stamped in events {
            if let Event::Refused { input, .. } | Event::Ignored { input, .. } = stamped.event {
                assert!(
                    !matches!(
                        input,
                        Input::Left { .. }
                            | Input::TeamOut { .. }
                            | Input::PlayerMoved { .. }
                            | Input::Joined { .. }
                    ),
                    "tick {tick}: {stamped:?}"
                );
            }
        }
        for (team, book) in self.books.iter().enumerate().take(economy.team_count) {
            let id = TeamId(u8::try_from(team).expect("three teams"));
            assert_eq!(
                self.meter.earned(id),
                book.earned,
                "tick {tick}: team {team} earned"
            );
            let wallets: u64 = economy.players[..economy.player_count]
                .iter()
                .filter(|record| record.team == id)
                .map(|record| u64::from(record.wallet))
                .sum();
            assert_eq!(
                book.earned + book.refunds,
                book.out + wallets,
                "tick {tick}: team {team}'s credits"
            );
        }
        let respawn = &self.respawn;
        let teams: Vec<_> = rules.players[..rules.player_count]
            .iter()
            .map(|record| (record.player, record.team))
            .collect();
        let spawned: Vec<_> = respawn.records[..respawn.record_count]
            .iter()
            .map(|record| (record.player, record.team))
            .collect();
        assert_eq!(spawned, teams, "tick {tick}: respawn's players");
        assert_eq!(respawn.building_count, rules.building_count);
        for (at, building) in rules.buildings[..rules.building_count].iter().enumerate() {
            let id = BuildingId(u8::try_from(at).expect("a building id"));
            assert_eq!(
                respawn.standing(id),
                Some(!building.down),
                "tick {tick}: building {at} in respawn"
            );
        }
        assert_eq!(respawn.team_count, rules.team_count);
        for team in 0..rules.team_count {
            assert_eq!(
                respawn.teams[team].out,
                rules.teams[team].fell_at.is_some(),
                "tick {tick}: team {team} out in respawn"
            );
        }
        assert_eq!(respawn.tick(), tick, "tick {tick}: respawn's tick");
        assert_eq!(
            respawn.ended,
            rules.result().is_some(),
            "tick {tick}: the end in respawn"
        );
        for stamped in spawns {
            if let RespawnEvent::Ignored { input, .. } = stamped.event {
                assert!(
                    !matches!(
                        input,
                        RespawnInput::TeamOut { .. }
                            | RespawnInput::Moved { .. }
                            | RespawnInput::Joined { .. }
                    ),
                    "tick {tick}: {stamped:?}"
                );
            }
        }
    }

    /// Each player's id, first team and team now, as the match's view gives them.
    fn teams(&self) -> Vec<(PlayerId, TeamId, TeamId)> {
        self.rules
            .players()
            .map(|seen| (seen.value.player, seen.value.first, seen.value.team))
            .collect()
    }

    /// Present in the economy, and so in the match rules (`agree`).
    pub(super) fn present(&self, player: PlayerId) -> bool {
        self.economy.present_index(player).is_some()
    }

    fn result(&self) -> Option<(u32, Option<TeamId>, Ending)> {
        self.rules
            .result()
            .map(|seen| (seen.value.tick(), seen.value.winner(), seen.value.ending()))
    }

    /// A squad, as the view gives it.
    fn squad(&self, squad: SquadId) -> SquadView {
        self.rules.squad(&self.table, squad).expect("a squad").value
    }

    fn leader(&self, squad: SquadId) -> Option<PlayerId> {
        self.squad(squad).leader()
    }

    fn claim(&self, squad: SquadId) -> Option<PlayerId> {
        self.squad(squad).claim()
    }

    /// A squad's claim with its clock, as its record holds it (the view shows the holder of one that stands).
    fn held(&self, squad: SquadId) -> Option<Claim> {
        let rules = &self.rules;
        rules.squads[..rules.squad_count]
            .iter()
            .find(|record| record.id == squad)
            .and_then(|record| record.claim)
    }

    fn members(&self, squad: SquadId) -> Vec<PlayerId> {
        self.squad(squad).members().collect()
    }

    /// One tick of `inputs` that change nothing: the match, and respawn on its copies, end it equal to a copy stepped
    /// with no inputs. Their events.
    fn unchanged(&mut self, inputs: &[MatchInput]) -> Vec<MatchEvent> {
        let mut idle = self.clone();
        idle.go(&[]);
        let events = self.go(inputs);
        assert_eq!(self.rules, idle.rules, "{inputs:?} changed the match");
        assert_eq!(self.respawn, idle.respawn, "{inputs:?} changed respawn");
        events
    }
}

// ---- a team knocked out ---------------------------------------------------------------------------------------------

#[test]
fn a_team_is_knocked_out_when_its_last_building_that_counts_falls_and_nothing_else_holds_it() {
    let mut game = Game::new();
    // A leads a squad and never picks, so team 0's window waits on him (his PICK-WAIT (b)).
    game.go(&[member(A, T0, S), joined(ENEMY, T1), joined(X, T2)]);
    // Team 1's building that does not count falls, and one of team 0's two that count: nobody is out.
    assert!(game.go(&[fell(7), fell(0)]).is_empty());
    assert_eq!(game.rules.knocked_out(T1), seen(Visibility::Public, false));
    assert_eq!(game.rules.knocked_out(T0), seen(Visibility::Public, false));
    // Team 0's last one falls while its building that does not count stands, beside the ruins of the two that fell
    // (RUINS-COUNT): it is out, in the economy in the same tick (its free harvester goes with it), and with two teams
    // left the match goes on.
    let free = game.economy.free_harvester(T0).expect("a team");
    let tick = game.step(&[fell(3)], &[]);
    assert_eq!(said(&tick.said), [out(T0)]);
    assert_eq!(handed(&tick.handed), [Input::TeamOut { team: T0 }]);
    assert!(has(&tick.events, Event::TeamOut { team: T0 }));
    assert!(has(
        &tick.events,
        Event::HarvesterLost {
            team: T0,
            harvester: free,
            free: true,
            returns_in: None
        }
    ));
    assert_eq!(game.rules.knocked_out(T0), seen(Visibility::Public, true));
    assert_eq!(game.result(), None);
    // That building's fall changes nothing either.
    assert!(game.go(&[fell(6)]).is_empty());
}

#[test]
fn a_fall_of_a_building_already_down_or_not_in_the_match_is_ignored_and_counts_once() {
    let mut game = Game::new();
    assert!(game.go(&[fell(0)]).is_empty());
    assert_eq!(
        game.go(&[fell(0)]),
        [ignored(fell(0), MatchRefusal::AlreadyDown)]
    );
    // One past the setup's last building, and one past any map's.
    for building in [8, 200] {
        assert_eq!(
            game.go(&[fell(building)]),
            [ignored(fell(building), MatchRefusal::UnknownBuilding)]
        );
    }
    assert_eq!(
        game.go(&[fell(6), fell(6)]),
        [ignored(fell(6), MatchRefusal::AlreadyDown)]
    );
    // Team 0's last building twice in one tick: one knock-out, handed on once.
    let tick = game.step(&[fell(3), fell(3)], &[]);
    assert_eq!(
        said(&tick.said),
        [out(T0), ignored(fell(3), MatchRefusal::AlreadyDown)]
    );
    assert_eq!(handed(&tick.handed), [Input::TeamOut { team: T0 }]);
}

#[test]
fn a_team_of_three_knocked_out_waits_on_its_team_until_the_split_window_ends() {
    let mut game = Game::new();
    game.go(&[
        member(A, T0, S),
        joined(B, T0),
        joined(ENEMY, T1),
        joined(X, T2),
    ]);
    game.go(&[left(B)]);
    let tick = game.step(&[fell(0), fell(3)], &[]);
    assert_eq!(said(&tick.said), [out(T0)]);
    assert_eq!(handed(&tick.handed), [Input::TeamOut { team: T0 }]);
    // A's pop-up, read for his squad: its sides are teams 1 and 2, and each can take it.
    assert_eq!(fits(&game, S), Some([true, true]));
    // Its players stay on it, present or away, and wait while the match goes on, until the split's window ends 15 s
    // after the knock-out's step (step 452), as A leads a squad and never picks (his PICK-WAIT (b)): nothing is told
    // or handed on before it.
    let (told, given) = game.until(2 + WINDOW - 3);
    assert!(told.is_empty() && given.is_empty(), "{told:?}, {given:?}");
    assert_eq!(game.result(), None);
    assert_eq!(
        game.teams(),
        [(A, T0, T0), (B, T0, T0), (ENEMY, T1, T1), (X, T2, T2)]
    );
    // A new player is refused it; B comes back to it.
    let newcomer = joined(NEW, T0);
    assert_eq!(
        game.go(&[newcomer]),
        [refused(newcomer, MatchRefusal::TeamIsOut)]
    );
    assert!(game.go(&[joined(B, T0)]).is_empty());
    assert!(game.present(B));
    // The teams in play take tiers and newcomers, in the window's last step but one too.
    assert!(game.go(&[tier(T1, 2), joined(NEW, T1)]).is_empty());
    assert_eq!(game.rules.tier(T1).map(|seen| seen.value), Some(2));
    // In step 452 the game places A's squad and B, one to each side (the tests of the split below show how).
    assert_eq!(
        game.go(&[]),
        [
            sent(Placed::Squad(S), T0, T2),
            sent(Placed::Alone(B), T0, T1)
        ]
    );
    // The next knock-out ends the match.
    assert_eq!(game.go(&[fell(1), fell(4)]), [out(T1), won(T2)]);
    assert_eq!(
        game.teams(),
        [
            (A, T0, T2),
            (B, T0, T1),
            (ENEMY, T1, T1),
            (X, T2, T2),
            (NEW, T1, T1)
        ]
    );
}

// ---- a match's end --------------------------------------------------------------------------------------------------

#[test]
fn a_match_of_two_teams_ends_at_the_first_knock_out_and_moves_nobody() {
    let mut game = Game::on(&TWO, no_silo());
    game.go(&[joined(A, T0), joined(B, T0), joined(ENEMY, T1)]);
    // Team 1's building that does not count and one of team 0's that count fall: the match goes on.
    assert!(game.go(&[fell(3), fell(2)]).is_empty());
    let tick = game.step(&[fell(1)], &[]);
    assert_eq!(said(&tick.said), [out(T1), won(T0)]);
    // The economy is handed the knock-out alone (2i): no move, in that tick or later.
    assert_eq!(tick.handed, [Input::TeamOut { team: T1 }]);
    assert_eq!(
        game.result(),
        Some((2, Some(T0), Ending::LastStanding { winner: T0 }))
    );
    game.idle(SECOND);
    assert_eq!(game.teams(), [(A, T0, T0), (B, T0, T0), (ENEMY, T1, T1)]);
}

#[test]
fn a_match_of_two_teams_has_no_third_team() {
    let mut game = Game::on(&TWO, no_silo());
    game.go(&[joined(A, T0)]);
    // A join to team 2 and its tier are ignored, nothing is handed on, and no view shows a team 2.
    let tick = game.step(&[joined(NEW, T2), tier(T2, 3)], &[]);
    assert_eq!(
        said(&tick.said),
        [
            ignored(tier(T2, 3), MatchRefusal::UnknownTeam),
            ignored(joined(NEW, T2), MatchRefusal::UnknownTeam)
        ]
    );
    assert!(tick.handed.is_empty());
    assert_eq!(game.rules.knocked_out(T2), None);
    assert_eq!(game.rules.tier(T2), None);
    assert_eq!(game.rules.earned(&game.meter, T2), None);
}

#[test]
fn two_teams_that_fall_in_one_tick_are_neither_first_and_the_team_left_wins() {
    let mut game = Game::new();
    game.go(&[
        joined(A, T0),
        joined(ENEMY, T1),
        joined(X, T2),
        fell(0),
        fell(1),
    ]);
    let tick = game.step(&[fell(4), fell(3)], &[]);
    // In the order of the buildings' ids, as every input of a kind (2h: "neither is first").
    assert_eq!(said(&tick.said), [out(T0), out(T1), won(T2)]);
    assert_eq!(
        tick.handed,
        [Input::TeamOut { team: T0 }, Input::TeamOut { team: T1 }]
    );
    assert_eq!(
        game.result(),
        Some((1, Some(T2), Ending::LastStanding { winner: T2 }))
    );
}

#[test]
fn of_two_knock_outs_ticks_apart_the_last_team_standing_wins() {
    let mut game = Game::new();
    // A leads a squad and never picks, so team 0's window waits on him (his PICK-WAIT (b)).
    game.go(&[
        member(A, T0, S),
        joined(ENEMY, T1),
        joined(X, T2),
        tier(T0, 3),
    ]);
    assert_eq!(game.go(&[fell(0), fell(3)]), [out(T0)]);
    game.idle(5 * SECOND);
    assert_eq!(game.go(&[fell(4), fell(1)]), [out(T1), won(T2)]);
    // The first team out had the highest tier: 1g is not asked when one team is left (2h).
    assert_eq!(
        game.result(),
        Some((
            2 + 5 * SECOND,
            Some(T2),
            Ending::LastStanding { winner: T2 }
        ))
    );
    // The second fall came 5 s into team 0's split window: nobody moved, then or after, and A ends on team 0 (2j).
    let (told, given) = game.until(1 + WINDOW + 1);
    assert!(told.is_empty() && given.is_empty(), "{told:?}, {given:?}");
    assert_eq!(game.teams(), [(A, T0, T0), (ENEMY, T1, T1), (X, T2, T2)]);
}

/// A match on `setup` with a player for each team of `players` joined at tick 0 (ids from 1), then a tick of each of
/// `ticks`, on the match table `table`.
fn played(
    setup: &MatchSetup<'_>,
    table: CheckedMatchTuning,
    players: &[TeamId],
    ticks: &[&[MatchInput]],
) -> Game {
    let mut game = Game::on(setup, no_silo());
    game.table = table;
    let joins: Vec<_> = players
        .iter()
        .zip(1..)
        .map(|(team, id)| joined(PlayerId(id), *team))
        .collect();
    game.go(&joins);
    for inputs in ticks {
        game.go(inputs);
    }
    game
}

/// How 1g decided a match that ended with none left: its winner and the clash that decided ((None, None): a draw).
fn none_left(game: &Game) -> (Option<TeamId>, Option<Clash>) {
    match game.result() {
        Some((_, winner, Ending::NoneLeft(showdown))) => {
            assert_eq!(winner, verdict(&showdown).0, "the result's winner");
            verdict(&showdown)
        }
        other => panic!("none left: {other:?}"),
    }
}

#[test]
fn when_no_team_is_left_1g_decides_among_the_teams_that_fell_in_that_tick() {
    let first = [fell(0), fell(1), fell(2)];
    let last = [fell(3), fell(4), fell(5)];
    let ended = |setup, players: &[TeamId], ticks: &[&[MatchInput]]| {
        none_left(&played(setup, limited(None), players, ticks))
    };
    // Three teams of one fall in one tick: no building stands among them, so the highest tier wins.
    let tiers = [tier(T0, 1), tier(T1, 3), tier(T2, 2)];
    assert_eq!(
        ended(&THREE, &[T0, T1, T2], &[&first, &tiers, &last]),
        (Some(T1), Some(Clash::Tier))
    );
    // Equal tiers: the most credits earned, start money counted (his EARNED: "Start money counts"), and team 0 has two
    // players.
    let even = [tier(T0, 2), tier(T1, 2), tier(T2, 2)];
    assert_eq!(
        ended(&THREE, &[T0, T0, T1, T2], &[&first, &even, &last]),
        (Some(T0), Some(Clash::Earned))
    );
    // All three of 1g equal: a draw (2g).
    assert_eq!(ended(&THREE, &[T0, T1, T2], &[&first, &last]), (None, None));
    // Both teams of a two-team match in one tick.
    assert_eq!(
        ended(
            &TWO,
            &[T0, T1],
            &[&[fell(0), tier(T1, 1)], &[fell(2), fell(1)]]
        ),
        (Some(T1), Some(Clash::Tier))
    );
    // A team out before that tick is not compared: team 0, out first with the highest tier, does not win.
    let tiers = [tier(T0, 9), tier(T1, 1), tier(T2, 2)];
    assert_eq!(
        ended(
            &THREE,
            &[T0, T1, T2],
            &[&tiers, &[fell(0), fell(3)], &first[1..], &last[1..]]
        ),
        (Some(T2), Some(Clash::Tier))
    );
    // A tier sent in the tick of the falls counts: the end check reads the tick after its inputs.
    let late = [
        tier(T0, 2),
        tier(T1, 1),
        tier(T2, 3),
        fell(3),
        fell(4),
        fell(5),
    ];
    assert_eq!(
        ended(&THREE, &[T0, T1, T2], &[&first, &late]),
        (Some(T2), Some(Clash::Tier))
    );
}

#[test]
fn credits_earned_before_the_fall_tick_count_and_a_team_earns_nothing_in_its_fall() {
    // Two teams of one on equal tiers; team 1's free harvester on its first spot with a run aboard.
    let mut game = Game::on(&TWO, no_silo());
    game.go(&[joined(A, T0), joined(ENEMY, T1)]);
    let theirs = game.economy.free_harvester(T1).expect("a team");
    game.step(&[], &[drive(theirs, PointId(2))]);
    game.step(&[], &[Input::HarvesterLoaded { harvester: theirs }]);
    let mut same_tick = game.clone();
    let unload = Input::HarvesterDeposited { harvester: theirs };
    let all = [fell(0), fell(2), fell(1)];
    // Unloaded in the tick before both teams fall, its 500 counts: 800 against 300.
    game.step(&[], &[unload]);
    assert_eq!(game.meter.earned(T1), 800);
    game.go(&all);
    assert_eq!(none_left(&game), (Some(T1), Some(Clash::Earned)));
    // Sent in the falls' own tick, the unload is not read: the match rules step first, and the economy, knocking team
    // 1 out first, has no harvester left to unload. All equal: a draw.
    let tick = same_tick.step(&all, &[unload]);
    assert!(has(
        &tick.events,
        Event::Ignored {
            input: unload,
            why: Refusal::UnknownId
        }
    ));
    assert_eq!(none_left(&same_tick), (None, None));
}

#[test]
fn the_meter_counts_every_credit_in_but_a_refund_booked_to_the_team_its_event_names() {
    let money = |player, team, credits, way, reason| Stamped {
        tick: 0,
        visibility: Visibility::Owner(player),
        event: Event::MoneyMoved {
            player,
            team,
            credits,
            way,
            reason,
        },
    };
    let events = [
        money(A, T0, 300, Way::In, Reason::Start),
        money(A, T0, 500, Way::In, Reason::Run),
        money(A, T0, 50, Way::In, Reason::Refund),
        money(A, T0, 10, Way::Out, Reason::HarvesterBought),
        // A move: his wallet goes out, booked to his old team, and never lowers it; the 600 in counts for the new team
        // (his MOVED-600 of 2026-12-05, kept as built).
        money(A, T0, 840, Way::Out, Reason::Restart),
        money(A, T1, 600, Way::In, Reason::Restart),
        money(ENEMY, T2, 3, Way::In, Reason::Silo),
        money(ENEMY, T2, 7, Way::In, Reason::BuyerShare),
        money(ENEMY, T2, 2, Way::In, Reason::RepairShare),
        // A team the match does not have counts nowhere, and an event that moves no money counts for nobody.
        money(ENEMY, TeamId(7), 99, Way::In, Reason::Run),
        Stamped {
            tick: 0,
            visibility: Visibility::Public,
            event: Event::TeamOut { team: T0 },
        },
    ];
    let mut meter = EarnedMeter::new();
    for stamped in &events {
        meter.observe(stamped);
    }
    assert_eq!(
        [T0, T1, T2, TeamId(7)].map(|team| meter.earned(team)),
        [800, 600, 12, 0]
    );
}

#[test]
fn one_g_compares_buildings_then_tier_then_earned_and_all_equal_is_a_draw() {
    let at = |buildings, tier, earned| Standing {
        buildings,
        tier,
        earned,
    };
    let cases: [(&[(TeamId, Standing)], _); 9] = [
        (
            &[(T0, at(2, 0, 0)), (T1, at(1, 9, 9_999))],
            (Some(T0), Some(Clash::Buildings)),
        ),
        (
            &[(T0, at(1, 1, 9_999)), (T1, at(1, 2, 0))],
            (Some(T1), Some(Clash::Tier)),
        ),
        (
            &[(T0, at(0, 2, 301)), (T1, at(0, 2, 300))],
            (Some(T0), Some(Clash::Earned)),
        ),
        (&[(T0, at(0, 2, 300)), (T1, at(0, 2, 300))], (None, None)),
        // A clash keeps only the teams at its best: team 2, behind on buildings, is out of the tier clash it would win.
        (
            &[(T0, at(1, 0, 0)), (T1, at(1, 1, 0)), (T2, at(0, 9, 9_999))],
            (Some(T1), Some(Clash::Tier)),
        ),
        (
            &[
                (T0, at(0, 3, 500)),
                (T1, at(0, 3, 700)),
                (T2, at(0, 3, 600)),
            ],
            (Some(T1), Some(Clash::Earned)),
        ),
        // Two equal on all three ahead of the third: a draw, no winner.
        (
            &[
                (T0, at(0, 1, 300)),
                (T1, at(0, 1, 300)),
                (T2, at(0, 0, 900)),
            ],
            (None, None),
        ),
        (
            &[(T0, at(0, 0, 0)), (T1, at(0, 0, 0)), (T2, at(0, 0, 0))],
            (None, None),
        ),
        // The order the teams come in changes nothing.
        (
            &[
                (T2, at(0, 0, 900)),
                (T1, at(0, 1, 300)),
                (T0, at(0, 1, 301)),
            ],
            (Some(T0), Some(Clash::Earned)),
        ),
    ];
    for (teams, decided) in cases {
        assert_eq!(verdict(&decide(teams)), decided, "{teams:?}");
    }
}

#[test]
fn after_the_end_every_input_is_ignored_and_the_ticks_go_on() {
    let mut game = Game::on(&TWO, no_silo());
    game.go(&[joined(A, T0), joined(ENEMY, T1)]);
    game.go(&[fell(1)]);
    let (before, result) = (game.rules.clone(), game.result());
    let mut inputs = [
        joined(NEW, T0),
        joined(A, T0),
        tier(T0, 4),
        fell(2),
        fell(0),
        left(A),
    ];
    let tick = game.step(&inputs, &[]);
    inputs.sort_unstable();
    assert_eq!(
        said(&tick.said),
        inputs.map(|input| ignored(input, MatchRefusal::MatchOver))
    );
    assert!(tick.handed.is_empty());
    assert_eq!(
        (game.rules.tick(), game.result()),
        (before.tick() + 1, result)
    );
    let mut after = game.rules.clone();
    after.tick = before.tick;
    assert_eq!(after, before);
}

#[test]
fn the_result_names_every_players_first_team_and_last_team() {
    let mut game = Game::on(&TWO, no_silo());
    game.go(&[joined(ENEMY, T1), joined(B, T0), joined(A, T0)]);
    game.go(&[left(B)]);
    game.go(&[fell(1)]);
    assert!(game.result().is_some());
    // Everyone's to see, in the order of their ids, the away player too (2j). Before the split (8b-1e) a player's last
    // team is his first.
    let named: Vec<_> = game.rules.players().collect();
    let teams = |player, team| Seen {
        visibility: Visibility::Public,
        value: PlayerTeams {
            player,
            first: team,
            team,
        },
    };
    assert_eq!(named, [teams(A, T0), teams(B, T0), teams(ENEMY, T1)]);
}

// ---- the time-out and its showdown ----------------------------------------------------------------------------------

/// A three-team match with a player for each team of `players` (ids from 1) and a tick of each of `ticks` after the
/// joins' tick, its time limit at the start of the last of them: the showdown of the time-out in that tick.
fn timed_out(players: &[TeamId], ticks: &[&[MatchInput]]) -> Showdown {
    let limit = u32::try_from(ticks.len()).expect("few") * UNITS_PER_TICK;
    let game = played(&THREE, limited(Some(limit)), players, ticks);
    match game.result() {
        Some((tick, winner, Ending::TimeOut(showdown))) if tick * UNITS_PER_TICK == limit => {
            assert_eq!(winner, verdict(&showdown).0, "the result's winner");
            showdown
        }
        other => panic!("a time-out at {limit} units: {other:?}"),
    }
}

#[test]
fn at_the_time_limit_1g_decides_among_the_teams_standing() {
    let teams = [T0, T1, T2];
    let listed = |showdown: &Showdown| [T0, T1, T2].map(|team| showdown.listed(team));
    // The most buildings standing: team 2 keeps both of its own.
    let showdown = timed_out(&teams, &[&[fell(0), fell(1)], &[]]);
    assert_eq!(
        (verdict(&showdown), listed(&showdown)),
        ((Some(T2), Some(Clash::Buildings)), [true; 3])
    );
    // Tied on buildings: the highest tier.
    let showdown = timed_out(&teams, &[&[tier(T0, 1), tier(T1, 3), tier(T2, 2)]]);
    assert_eq!(verdict(&showdown), (Some(T1), Some(Clash::Tier)));
    // Still tied: the most credits earned, start money counted, and team 0 has two players.
    let showdown = timed_out(&[T0, T0, T1, T2], &[&[]]);
    assert_eq!(verdict(&showdown), (Some(T0), Some(Clash::Earned)));
    // All three equal among all three: a draw between them.
    let showdown = timed_out(&teams, &[&[]]);
    assert_eq!(
        showdown.outcome(),
        Outcome::Draw {
            level: [true, true, true]
        }
    );
    // A team knocked out before the limit's tick lost and is not listed, its tier of 9 apart: team 1 wins on the tier.
    let showdown = timed_out(
        &teams,
        &[
            &[tier(T0, 9), fell(0), fell(3)],
            &[tier(T1, 2), tier(T2, 1)],
        ],
    );
    assert_eq!(
        (verdict(&showdown), listed(&showdown)),
        ((Some(T1), Some(Clash::Tier)), [false, true, true])
    );
}

#[test]
fn the_showdown_records_every_teams_value_and_who_is_ahead_at_each_clash() {
    // Team 2 a building behind with the highest tier; teams 0 and 1 level on buildings and tiers; team 0's two players'
    // start money ahead on credits. Team 2 is not ahead at the tier clash it would lead: it was no longer level.
    let showdown = timed_out(
        &[T0, T0, T1, T2],
        &[&[fell(2)], &[tier(T0, 3), tier(T1, 3), tier(T2, 4)]],
    );
    assert_eq!(
        whole(&showdown),
        (
            [Some((2, 3, 600)), Some((2, 3, 300)), Some((1, 4, 300))],
            [
                Some([true, true, false]),
                Some([true, true, false]),
                Some([true, false, false])
            ],
            Outcome::Won {
                team: T0,
                by: Clash::Earned
            }
        )
    );
    // Decided at the first clash: the two after it do not run, and every team's three values are still recorded.
    let showdown = timed_out(&[T0, T1, T2], &[&[fell(0), fell(2), tier(T0, 4)], &[]]);
    assert_eq!(
        whole(&showdown),
        (
            [Some((1, 4, 300)), Some((2, 0, 300)), Some((1, 0, 300))],
            [Some([false, true, false]), None, None],
            Outcome::Won {
                team: T1,
                by: Clash::Buildings
            }
        )
    );
}

#[test]
fn the_time_out_comes_in_the_first_step_that_starts_at_or_after_the_limit() {
    // Steps start every 100 units. A limit of three whole steps (300 units) is met by step 3, one between two steps'
    // starts (150) by step 2, and the least the table takes (1 unit) by step 1: step 0 never times out.
    assert_eq!(UNITS_PER_TICK, 100);
    for (units, at) in [(300, 3), (150, 2), (100, 1), (1, 1)] {
        let mut game = Game::new();
        game.table = limited(Some(units));
        game.go(&[joined(A, T0)]);
        for _ in 1..at {
            game.go(&[]);
        }
        assert_eq!(game.result(), None, "{units} units: before step {at}");
        let events = game.go(&[]);
        assert!(
            matches!(
                events.as_slice(),
                [MatchEvent::Ended {
                    ending: Ending::TimeOut(_)
                }]
            ),
            "{units} units: {events:?}"
        );
        assert_eq!(
            game.result().map(|(tick, ..)| tick),
            Some(at),
            "{units} units"
        );
    }
    // With no limit the match never times out: past 35 minutes, on.
    let mut game = Game::new();
    game.table = limited(None);
    game.go(&[joined(A, T0)]);
    game.idle(36 * 60 * SECOND);
    assert_eq!(game.result(), None);
    // A step's start is read in u64: step 42,949,672 starts at 4,294,967,200 units, under a limit at u32's top
    // (4,294,967,295), and the next at 4,294,967,300, past what a u32 holds. The rules step alone from that tick,
    // which no match in these tests reaches.
    let mut rules = game.rules.clone();
    rules.tick = 42_949_672;
    let table = limited(Some(u32::MAX));
    let (mut said, mut handed): (Vec<MatchStamped>, Vec<Input>) = (Vec::new(), Vec::new());
    rules.step(&table, &game.meter, &mut [], &mut said, &mut handed);
    assert_eq!(rules.result(), None);
    rules.step(&table, &game.meter, &mut [], &mut said, &mut handed);
    let ended = rules
        .result()
        .map(|seen| (seen.value.tick(), seen.value.ending()));
    assert!(
        matches!(ended, Some((42_949_673, Ending::TimeOut(_)))),
        "{ended:?}"
    );
}

#[test]
fn at_the_time_out_credits_are_read_through_the_tick_before_and_the_tier_after_the_inputs() {
    // Two teams of one with one building that counts each (team 0's second falls first) on equal tiers, and team 1's
    // free harvester on its first spot with a run aboard; the limit at step 4.
    let mut game = Game::on(&TWO, no_silo());
    game.table = limited(Some(4 * UNITS_PER_TICK));
    game.go(&[joined(A, T0), joined(ENEMY, T1)]);
    let theirs = game.economy.free_harvester(T1).expect("a team");
    game.step(&[fell(2)], &[drive(theirs, PointId(2))]);
    game.step(&[], &[Input::HarvesterLoaded { harvester: theirs }]);
    let mut same_tick = game.clone();
    let unload = Input::HarvesterDeposited { harvester: theirs };
    // Unloaded in the step before the limit's, its 500 counts: 800 against 300 decides.
    game.step(&[], &[unload]);
    game.go(&[]);
    let Some((4, Some(T1), Ending::TimeOut(showdown))) = game.result() else {
        panic!("{:?}", game.result());
    };
    assert_eq!(
        whole(&showdown),
        (
            [Some((1, 0, 300)), Some((1, 0, 800)), None],
            [
                Some([true, true, false]),
                Some([true, true, false]),
                Some([false, true, false])
            ],
            Outcome::Won {
                team: T1,
                by: Clash::Earned
            }
        )
    );
    // Unloaded in the limit's own step, the run is paid after the rules read the credits, so the showdown has 300; a
    // tier sent in that step counts, as the rules read the tiers after the step's inputs: team 0 wins on it.
    same_tick.go(&[]);
    let tick = same_tick.step(&[tier(T0, 1)], &[unload]);
    assert!(
        tick.events
            .iter()
            .any(|stamped| matches!(stamped.event, Event::RunPaid { .. }))
    );
    assert_eq!(same_tick.meter.earned(T1), 800);
    let Some((4, Some(T0), Ending::TimeOut(showdown))) = same_tick.result() else {
        panic!("{:?}", same_tick.result());
    };
    assert_eq!(
        whole(&showdown),
        (
            [Some((1, 1, 300)), Some((1, 0, 300)), None],
            [Some([true, true, false]), Some([true, false, false]), None],
            Outcome::Won {
                team: T0,
                by: Clash::Tier
            }
        )
    );
}

#[test]
fn a_teams_tier_and_credits_turn_public_with_the_showdown() {
    let mut game = Game::new();
    game.table = limited(Some(2 * UNITS_PER_TICK));
    game.go(&[joined(A, T0), tier(T1, 2)]);
    game.go(&[]);
    // Until the time-out each team's tier and credits are its own.
    assert_eq!(game.rules.tier(T1), seen(Visibility::Team(T1), 2));
    assert_eq!(
        game.rules.earned(&game.meter, T0),
        seen(Visibility::Team(T0), 300)
    );
    // The end with its showdown is everyone's, stamped with its step, and so from then is each team's tier and credits.
    let tick = game.step(&[], &[]);
    assert!(matches!(
        said(&tick.said).as_slice(),
        [MatchEvent::Ended {
            ending: Ending::TimeOut(_)
        }]
    ));
    let stamps: Vec<_> = tick
        .said
        .iter()
        .filter(|stamped| matches!(stamped.event, MatchEvent::Ended { .. }))
        .map(|stamped| (stamped.tick, stamped.visibility))
        .collect();
    assert_eq!(stamps, [(2, Visibility::Public)]);
    assert_eq!(
        game.rules.result().map(|seen| seen.visibility),
        Some(Visibility::Public)
    );
    assert_eq!(game.rules.tier(T1), seen(Visibility::Public, 2));
    assert_eq!(
        game.rules.earned(&game.meter, T0),
        seen(Visibility::Public, 300)
    );
}

#[test]
fn a_fall_that_ends_the_match_in_the_time_outs_tick_decides() {
    // Two teams: team 1's last building falls in the limit's step. The last team standing wins, and one end is told.
    let mut game = Game::on(&TWO, no_silo());
    game.table = limited(Some(UNITS_PER_TICK));
    game.go(&[joined(A, T0), joined(ENEMY, T1)]);
    assert_eq!(game.go(&[fell(1)]), [out(T1), won(T0)]);
    assert_eq!(
        game.result(),
        Some((1, Some(T0), Ending::LastStanding { winner: T0 }))
    );
    // Three teams whose last buildings all fall in the limit's step: none is left, and 1g decides among them (2h).
    let mut game = played(
        &THREE,
        limited(Some(2 * UNITS_PER_TICK)),
        &[T0, T1, T2],
        &[&[fell(0), fell(1), fell(2)]],
    );
    let events = game.go(&[tier(T2, 1), fell(3), fell(4), fell(5)]);
    let [first, second, third, MatchEvent::Ended { ending }] = events.as_slice() else {
        panic!("{events:?}");
    };
    assert_eq!([*first, *second, *third], [out(T0), out(T1), out(T2)]);
    assert!(matches!(ending, Ending::NoneLeft(_)));
    assert_eq!(none_left(&game), (Some(T2), Some(Clash::Tier)));
    assert_eq!(game.result().map(|(tick, ..)| tick), Some(2));
}

#[test]
fn one_fall_of_three_in_the_time_outs_tick_leaves_two_teams_to_the_showdown() {
    let mut game = Game::new();
    game.table = limited(Some(2 * UNITS_PER_TICK));
    // Team 2 down to its last building, with the highest tier; team 1 a tier up on team 0; A away.
    game.go(&[
        joined(A, T0),
        joined(ENEMY, T1),
        joined(X, T2),
        fell(2),
        tier(T2, 9),
    ]);
    game.go(&[tier(T1, 1), left(A)]);
    // The limit's step: team 2's last building falls, A comes back and a newcomer joins team 1. Team 2 is out, the two
    // teams standing go to the showdown, and the joins the step took are handed on after its knock-out.
    let tick = game.step(&[fell(5), joined(A, T0), joined(NEW, T1)], &[]);
    let events = said(&tick.said);
    let [
        knocked,
        MatchEvent::Ended {
            ending: Ending::TimeOut(showdown),
        },
    ] = events.as_slice()
    else {
        panic!("{events:?}");
    };
    assert_eq!(*knocked, out(T2));
    assert_eq!(
        handed(&tick.handed),
        [
            Input::TeamOut { team: T2 },
            Input::Joined {
                player: A,
                team: T0
            },
            Input::Joined {
                player: NEW,
                team: T1
            }
        ]
    );
    assert_eq!(
        whole(showdown),
        (
            [Some((2, 0, 300)), Some((2, 1, 300)), None],
            [Some([true, true, false]), Some([false, true, false]), None],
            Outcome::Won {
                team: T1,
                by: Clash::Tier
            }
        )
    );
    // A and the newcomer are in. A knock-out in the time-out's step opens no window: team 2's players end on it, and
    // nobody is placed, then or after.
    assert!(game.present(A) && game.present(NEW));
    assert_eq!(game.rules.split, None);
    let (told, given) = game.until(2 + WINDOW + 1);
    assert!(told.is_empty() && given.is_empty(), "{told:?}, {given:?}");
    assert!(game.teams().contains(&(X, T2, T2)));
}

#[test]
fn a_draw_names_the_teams_that_drew_and_a_team_behind_them_lost() {
    // None left (the reading of 2g and 2h): three teams fall in one tick, teams 0 and 1 level on all three, team 2 a
    // tier behind. A draw between teams 0 and 1; team 2 lost.
    let game = played(
        &THREE,
        limited(None),
        &[T0, T1, T2],
        &[
            &[fell(0), fell(1), fell(2)],
            &[
                tier(T0, 2),
                tier(T1, 2),
                tier(T2, 1),
                fell(3),
                fell(4),
                fell(5),
            ],
        ],
    );
    let Some((2, None, Ending::NoneLeft(showdown))) = game.result() else {
        panic!("{:?}", game.result());
    };
    assert_eq!(
        whole(&showdown),
        (
            [Some((0, 2, 300)), Some((0, 2, 300)), Some((0, 1, 300))],
            [
                Some([true, true, true]),
                Some([true, true, false]),
                Some([true, true, false])
            ],
            Outcome::Draw {
                level: [true, true, false]
            }
        )
    );
    // At the time-out: team 2 a building behind; teams 0 and 1, level on all three, draw, and team 2 lost.
    let showdown = timed_out(&[T0, T1, T2], &[&[fell(2)]]);
    assert_eq!(
        whole(&showdown),
        (
            [Some((2, 0, 300)), Some((2, 0, 300)), Some((1, 0, 300))],
            [
                Some([true, true, false]),
                Some([true, true, false]),
                Some([true, true, false])
            ],
            Outcome::Draw {
                level: [true, true, false]
            }
        )
    );
}

#[test]
fn the_showdown_keeps_its_values_while_the_economy_steps_on() {
    // Silo pay on, so every team's credits grow each second; the limit at 10 s.
    let mut game = Game::on(&THREE, EconomyTuning::PLACEHOLDER);
    game.table = limited(Some(10 * UNITS_PER_SECOND));
    game.go(&[joined(A, T0), joined(ENEMY, T1), joined(X, T2)]);
    game.idle(10 * SECOND);
    let ended = game.result();
    let Some((at, _, Ending::TimeOut(showdown))) = ended else {
        panic!("{ended:?}");
    };
    assert_eq!(at, 10 * SECOND);
    let earned = showdown.standing(T0).expect("listed").earned();
    // The tests step on as the wiring will not: the economy pays on and the live view counts on; the result stays.
    game.idle(30 * SECOND);
    assert_eq!(game.result(), ended);
    let live = game.rules.earned(&game.meter, T0).expect("a team").value;
    assert!(live > earned, "{live} live, {earned} in the showdown");
}

// ---- who joins and leaves -------------------------------------------------------------------------------------------

/// What a join came to in either module: taken, or ignored or refused, with the reason's name.
#[derive(Debug, PartialEq, Eq)]
enum JoinOutcome {
    Taken,
    Ignored(String),
    Refused(String),
}

fn match_outcome(events: &[MatchEvent]) -> JoinOutcome {
    match events {
        [] => JoinOutcome::Taken,
        [MatchEvent::Ignored { why, .. }] => JoinOutcome::Ignored(format!("{why:?}")),
        [MatchEvent::Refused { why, .. }] => JoinOutcome::Refused(format!("{why:?}")),
        other => panic!("{other:?}"),
    }
}

fn economy_outcome(events: &[Stamped]) -> JoinOutcome {
    events
        .iter()
        .find_map(|stamped| match stamped.event {
            Event::Ignored { why, .. } => Some(JoinOutcome::Ignored(format!("{why:?}"))),
            Event::Refused { why, .. } => Some(JoinOutcome::Refused(format!("{why:?}"))),
            _ => None,
        })
        .unwrap_or(JoinOutcome::Taken)
}

/// One tick of an economy alone.
fn feed(alone: &mut Economy, tuning: &CheckedTuning<'_>, inputs: &[Input]) -> Vec<Stamped> {
    let mut inputs = inputs.to_vec();
    let mut events = Vec::new();
    alone.step(tuning, &mut inputs, &mut events);
    events
}

/// Each record of an economy: the player, his team, whether he is present, his wallet.
fn records(economy: &Economy) -> Vec<(PlayerId, TeamId, bool, u32)> {
    economy.players[..economy.player_count]
        .iter()
        .map(|record| (record.player, record.team, record.present, record.wallet))
        .collect()
}

#[test]
fn both_rule_modules_judge_every_join_alike() {
    // The match rules with the economy behind them, beside an economy fed the same joins itself, as before the match
    // rules: team 2 knocked out, A and X away, and D leading a squad of team 2 who never picks, so its window waits
    // (his PICK-WAIT (b)).
    let mut game = Game::new();
    let tuning = no_silo().check().expect("a table that passes");
    let mut alone = Economy::new(&THREE.economy).expect("a setup that passes");
    let first = [(A, T0), (ENEMY, T1), (X, T2), (D, T2)];
    let mut joins = first.map(|(player, team)| joined(player, team));
    joins[3] = member(D, T2, S);
    game.go(&joins);
    feed(
        &mut alone,
        &tuning,
        &first.map(|(player, team)| Input::Joined { player, team }),
    );
    game.go(&[fell(2), fell(5), left(A), left(X)]);
    feed(
        &mut alone,
        &tuning,
        &[
            Input::TeamOut { team: T2 },
            Input::Left { player: A },
            Input::Left { player: X },
        ],
    );
    let named = |name: &str| name.to_string();
    // In the order both check: an unknown team (even for a known player), a known player on his own team or another, a
    // new player to a team that is out, a full table, else a new record. A rejoin's squad and human flag are not read.
    let late = PlayerId(300);
    let rows = [
        (
            A,
            TeamId(3),
            None,
            JoinOutcome::Ignored(named("UnknownTeam")),
        ),
        (A, T1, None, JoinOutcome::Refused(named("OtherTeam"))),
        (A, T0, None, JoinOutcome::Taken),
        (NEW, T2, None, JoinOutcome::Refused(named("TeamIsOut"))),
        (NEW, T1, Some(SquadId(4)), JoinOutcome::Taken),
        (X, T2, Some(SquadId(9)), JoinOutcome::Taken),
    ];
    for (player, team, squad, outcome) in rows {
        let human = squad.is_none();
        let input = MatchInput::Joined {
            player,
            team,
            squad,
            human,
        };
        let ours = match_outcome(&game.go(&[input]));
        let theirs = economy_outcome(&feed(
            &mut alone,
            &tuning,
            &[Input::Joined { player, team }],
        ));
        assert_eq!((&ours, &theirs), (&outcome, &outcome), "{input:?}");
        assert_eq!(records(&game.economy), records(&alone), "{input:?}");
    }
    let record = |player| {
        let rules = &game.rules;
        let found = rules.players[..rules.player_count]
            .iter()
            .find(|record| record.player == player)
            .expect("a record");
        (found.squad, found.human)
    };
    assert_eq!(record(NEW), (Some(SquadId(4)), false), "recorded");
    assert_eq!(record(X), (None, true), "his first join's");
    // The table filled to the economy's own size: a new player is refused, and to a team that is out, still for that.
    let fill: Vec<_> = (0..MAX_PLAYER_RECORDS - game.rules.player_count)
        .map(|n| {
            let player = PlayerId(100 + u16::try_from(n).expect("small"));
            (player, if n % 2 == 0 { T0 } else { T1 })
        })
        .collect();
    let fill_ours: Vec<_> = fill
        .iter()
        .map(|&(player, team)| joined(player, team))
        .collect();
    let fill_theirs: Vec<_> = fill
        .iter()
        .map(|&(player, team)| Input::Joined { player, team })
        .collect();
    game.go(&fill_ours);
    feed(&mut alone, &tuning, &fill_theirs);
    assert_eq!(game.rules.player_count, MAX_PLAYER_RECORDS);
    for (team, outcome) in [
        (T0, JoinOutcome::Refused(named("TableFull"))),
        (T2, JoinOutcome::Refused(named("TeamIsOut"))),
    ] {
        let ours = match_outcome(&game.go(&[joined(late, team)]));
        let theirs = economy_outcome(&feed(
            &mut alone,
            &tuning,
            &[Input::Joined { player: late, team }],
        ));
        assert_eq!((&ours, &theirs), (&outcome, &outcome), "{team:?}");
    }
    assert_eq!(records(&game.economy), records(&alone));
}

#[test]
fn a_new_players_join_in_his_teams_fall_tick_is_refused_and_leaves_no_record_in_either_module() {
    let mut game = Game::new();
    game.go(&[joined(A, T0), fell(0)]);
    game.go(&[left(A)]);
    let newcomer = joined(NEW, T0);
    // The falls come before the joins: the newcomer meets his team out; A rejoins his own team, and waits.
    let tick = game.step(&[newcomer, joined(A, T0), fell(3)], &[]);
    assert_eq!(
        said(&tick.said),
        [out(T0), refused(newcomer, MatchRefusal::TeamIsOut)]
    );
    assert_eq!(
        handed(&tick.handed),
        [
            Input::TeamOut { team: T0 },
            Input::Joined {
                player: A,
                team: T0
            }
        ]
    );
    assert!(game.economy.hud(NEW).is_none());
    assert!(game.rules.players().all(|seen| seen.value.player != NEW));
    assert!(game.present(A));
}

#[test]
fn a_leave_is_handed_on_a_leave_of_nobody_is_ignored_and_a_drop_and_return_in_one_tick_is_present()
{
    let mut game = Game::new();
    game.go(&[joined(A, T0), joined(B, T0)]);
    let tick = game.step(&[left(A)], &[]);
    assert_eq!(tick.handed, [Input::Left { player: A }]);
    assert!(!game.present(A));
    let nobody = left(PlayerId(77));
    let tick = game.step(&[nobody], &[]);
    assert_eq!(
        said(&tick.said),
        [ignored(nobody, MatchRefusal::NotInMatch)]
    );
    assert!(tick.handed.is_empty());
    // B drops and comes back in one tick, sent in either order: present after it.
    let tick = game.step(&[joined(B, T0), left(B)], &[]);
    assert_eq!(
        tick.handed,
        [
            Input::Left { player: B },
            Input::Joined {
                player: B,
                team: T0
            }
        ]
    );
    assert!(game.present(B));
    // A leave in the tick of a player's first join comes before it: he is not in the match yet, then joins.
    let first = PlayerId(80);
    assert_eq!(
        game.go(&[joined(first, T1), left(first)]),
        [ignored(left(first), MatchRefusal::NotInMatch)]
    );
    assert!(game.present(first));
}

// ---- who may see, the setup and the order ---------------------------------------------------------------------------

#[test]
fn who_may_see_each_event_and_each_view_of_the_match() {
    let join = joined(A, T0);
    let even = Standing {
        buildings: 1,
        tier: 0,
        earned: 300,
    };
    let showdown = decide(&[(T0, even), (T1, even)]);
    let (draw, time_out) = (
        MatchEvent::Ended {
            ending: Ending::NoneLeft(showdown),
        },
        MatchEvent::Ended {
            ending: Ending::TimeOut(showdown),
        },
    );
    for (event, class) in [
        (out(T0), Visibility::Public),
        (sent(Placed::Squad(S), T2, T0), Visibility::Public),
        (sent(Placed::Alone(X), T2, T1), Visibility::Public),
        (won(T1), Visibility::Public),
        (draw, Visibility::Public),
        (time_out, Visibility::Public),
        (refused(join, MatchRefusal::OtherTeam), Visibility::Owner(A)),
        (
            ignored(fell(9), MatchRefusal::UnknownBuilding),
            Visibility::AuthorityOnly,
        ),
    ] {
        assert_eq!(event.visibility(), class, "{event:?}");
    }
    let mut game = Game::new();
    game.go(&[join, joined(ENEMY, T1), joined(X, T2), tier(T1, 2)]);
    // Each event is stamped with its tick and its class.
    let tick = game.step(&[fell(0), fell(3), fell(9)], &[]);
    assert_eq!(said(&tick.said).len(), 2);
    assert!(
        tick.said
            .iter()
            .all(|stamped| stamped.tick == 1 && stamped.visibility == stamped.event.visibility())
    );
    // A team's tier and earned credits are its own until the end; who is out and each player's teams are everyone's.
    assert_eq!(game.rules.tier(T1), seen(Visibility::Team(T1), 2));
    assert_eq!(
        game.rules.earned(&game.meter, T1),
        seen(Visibility::Team(T1), 300)
    );
    assert_eq!(game.rules.knocked_out(T0), seen(Visibility::Public, true));
    assert!(
        game.rules
            .players()
            .all(|seen| seen.visibility == Visibility::Public)
    );
    assert_eq!(game.rules.result(), None);
    // A team the match does not have has no view.
    let none = TeamId(3);
    assert_eq!(game.rules.tier(none), None);
    assert_eq!(game.rules.earned(&game.meter, none), None);
    assert_eq!(game.rules.knocked_out(none), None);
    // Once the match ends, its result and every team's tier and earned credits are everyone's.
    game.go(&[fell(1), fell(4)]);
    assert_eq!(
        game.rules.result().map(|seen| seen.visibility),
        Some(Visibility::Public)
    );
    assert_eq!(game.rules.tier(T1), seen(Visibility::Public, 2));
    assert_eq!(
        game.rules.earned(&game.meter, T0),
        seen(Visibility::Public, 300)
    );
    // A squad's move is everyone's, stamped with the window's last step: here a window of one step.
    let mut game = Game::new();
    game.table = window(UNITS_PER_TICK);
    game.go(&[joined(A, T0), joined(ENEMY, T1), member(X, T2, S)]);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    let tick = game.step(&[], &[]);
    assert_eq!(said(&tick.said), [sent(Placed::Squad(S), T2, T0)]);
    assert!(
        tick.said
            .iter()
            .all(|stamped| stamped.tick == 2 && stamped.visibility == Visibility::Public)
    );
}

#[test]
fn every_setup_and_table_the_match_rules_cannot_use_is_refused_by_name() {
    const MANY: [BuildingSetup; MAX_BUILDINGS + 1] = [of(T0); MAX_BUILDINGS + 1];
    const ALL_COUNT: [bool; MAX_BUILDINGS + 1] = [true; MAX_BUILDINGS + 1];
    let setup = |teams, buildings: &'static [BuildingSetup], counts: &'static [bool]| MatchSetup {
        economy: EconomySetup {
            teams,
            points: &POINTS,
            buildings,
        },
        counts,
        split_coin: LOWER,
    };
    let error = |setup: MatchSetup<'static>| MatchRules::new(&setup).err();
    for teams in [0, 1, 4] {
        assert_eq!(
            error(setup(teams, &BUILDINGS, &COUNTS)),
            Some(MatchSetupError::Teams),
            "{teams} teams"
        );
    }
    for (buildings, counts) in [
        (&BUILDINGS[..], &COUNTS[..7]),
        (&BUILDINGS[..7], &COUNTS[..]),
        (&MANY[..], &ALL_COUNT[..]),
    ] {
        assert_eq!(
            error(setup(3, buildings, counts)),
            Some(MatchSetupError::Buildings),
            "{} buildings, {} flags",
            buildings.len(),
            counts.len()
        );
    }
    // Team 2's buildings in a match of two teams.
    assert_eq!(
        error(setup(2, &BUILDINGS, &COUNTS)),
        Some(MatchSetupError::BuildingTeam)
    );
    // A team with no building that counts, or with none at all, could never be knocked out.
    const NONE_FOR_TWO: [bool; 8] = [true, true, false, true, true, false, false, false];
    assert_eq!(
        error(setup(3, &BUILDINGS, &NONE_FOR_TWO)),
        Some(MatchSetupError::NothingCounts)
    );
    assert_eq!(
        error(setup(3, &BUILDINGS[..2], &COUNTS[..2])),
        Some(MatchSetupError::NothingCounts)
    );
    // The setups played here start both modules (one source, EA 10).
    for taken in [THREE, TWO, SCRIPTED] {
        assert!(MatchRules::new(&taken).is_ok() && Economy::new(&taken.economy).is_ok());
    }
    // The table: its placeholder passes, as do no time limit, each squad size in range, and a claim's life or a window
    // of one tick and one unit; a number no rule can use is refused by name (for those two, one tick is too short).
    let placeholder = MatchTuning::PLACEHOLDER;
    let error = |table: MatchTuning| table.check().err();
    assert_eq!(error(placeholder), None);
    assert_eq!(
        error(MatchTuning {
            time_limit: None,
            ..placeholder
        }),
        None
    );
    for squad_size in 1..=MAX_SQUAD {
        assert_eq!(
            error(MatchTuning {
                squad_size,
                ..placeholder
            }),
            None
        );
    }
    for table in [
        MatchTuning {
            claim_life: UNITS_PER_TICK + 1,
            ..placeholder
        },
        MatchTuning {
            reconnect_window: UNITS_PER_TICK + 1,
            ..placeholder
        },
    ] {
        assert_eq!(error(table), None, "{table:?}");
    }
    for (table, refused) in [
        (
            MatchTuning {
                pick_window: 0,
                ..placeholder
            },
            MatchTuningError::ZeroPickWindow,
        ),
        (
            MatchTuning {
                afk_after: 0,
                ..placeholder
            },
            MatchTuningError::ZeroAfk,
        ),
        (
            MatchTuning {
                time_limit: Some(0),
                ..placeholder
            },
            MatchTuningError::ZeroTimeLimit,
        ),
        (
            MatchTuning {
                squad_size: 0,
                ..placeholder
            },
            MatchTuningError::SquadSizeOutOfRange,
        ),
        (
            MatchTuning {
                squad_size: MAX_SQUAD + 1,
                ..placeholder
            },
            MatchTuningError::SquadSizeOutOfRange,
        ),
        (
            MatchTuning {
                claim_life: 0,
                ..placeholder
            },
            MatchTuningError::ZeroClaimLife,
        ),
        (
            MatchTuning {
                claim_life: UNITS_PER_TICK,
                ..placeholder
            },
            MatchTuningError::ZeroClaimLife,
        ),
        (
            MatchTuning {
                reconnect_window: 0,
                ..placeholder
            },
            MatchTuningError::ZeroReconnect,
        ),
        (
            MatchTuning {
                reconnect_window: UNITS_PER_TICK,
                ..placeholder
            },
            MatchTuningError::ZeroReconnect,
        ),
    ] {
        assert_eq!(error(table), Some(refused), "{table:?}");
    }
    // The placeholder's numbers as its marks give them: 15 s, 60 s, 35 minutes, 4, and the claims' 60 s and 5 minutes.
    assert_eq!(
        (
            placeholder.pick_window,
            placeholder.afk_after,
            placeholder.time_limit,
            placeholder.squad_size,
            placeholder.claim_life,
            placeholder.reconnect_window
        ),
        (
            15 * UNITS_PER_SECOND,
            60 * UNITS_PER_SECOND,
            Some(35 * 60 * UNITS_PER_SECOND),
            4,
            60 * UNITS_PER_SECOND,
            5 * 60 * UNITS_PER_SECOND
        )
    );
}

// ---- squads and their leaders (8b-1d) -------------------------------------------------------------------------------

/// 2b (his Advisor's default, "not my decisions"): "up to 4 players" of one team. A fifth is refused, his to see; a
/// squad of another team is the room's error; a leaver keeps his place; the table is searched by id, never indexed.
#[test]
fn a_squad_holds_its_size_and_one_team() {
    let mut game = Game::new();
    assert_eq!(
        game.go(&[
            member(A, T0, S),
            member(B, T0, S),
            member(C, T0, S),
            bot(BOT, T0, S)
        ]),
        [led(S, Some(A), LeaderWhy::Joined)]
    );
    // Neither the fifth nor a join naming squad 7 for team 1 reaches the economy.
    let (fifth, other) = (member(NEW, T0, S), member(ENEMY, T1, S));
    let tick = game.step(&[fifth, other], &[]);
    assert_eq!(
        said(&tick.said),
        [
            ignored(other, MatchRefusal::SquadOtherTeam),
            refused(fifth, MatchRefusal::SquadFull)
        ]
    );
    assert!(tick.handed.is_empty());
    assert_eq!(game.teams().len(), 4);
    // C leaves and keeps his place: the newcomer is still refused, and C comes back to it (his join's squad unread).
    assert!(game.go(&[left(C)]).is_empty());
    assert_eq!(game.go(&[fifth]), [refused(fifth, MatchRefusal::SquadFull)]);
    assert!(game.go(&[joined(C, T0)]).is_empty());
    assert_eq!(
        (game.squad(S).team(), game.members(S)),
        (T0, vec![A, B, C, BOT])
    );
    // The table's size: two.
    let mut small = Game::new();
    small.table = MatchTuning {
        squad_size: 2,
        ..MatchTuning::PLACEHOLDER
    }
    .check()
    .expect("a table that passes");
    small.go(&[member(A, T0, S), bot(BOT, T0, S)]);
    let third = member(B, T0, S);
    assert_eq!(
        small.go(&[third]),
        [refused(third, MatchRefusal::SquadFull)]
    );
    // Squads 255 and 0, of two teams, past the table's 96 places by id.
    let mut game = Game::new();
    game.go(&[member(A, T0, SquadId(255)), member(ENEMY, T1, SquadId(0))]);
    assert_eq!(
        (game.squad(SquadId(255)).team(), game.members(SquadId(255))),
        (T0, vec![A])
    );
    assert_eq!(
        (game.squad(SquadId(0)).team(), game.members(SquadId(0))),
        (T1, vec![ENEMY])
    );
    assert_eq!(game.rules.squad(&game.table, SquadId(254)), None);
}

/// The squad's two checks come after the economy's (the plan's order): with the table full, a newcomer naming a full
/// squad or another team's squad is refused for the table.
#[test]
fn a_full_table_is_judged_before_the_squads_checks() {
    let mut game = Game::new();
    game.go(&[
        member(A, T0, S),
        member(B, T0, S),
        member(C, T0, S),
        member(D, T0, S),
        member(ENEMY, T1, S2),
    ]);
    let fill: Vec<_> = (0..MAX_PLAYER_RECORDS - 5)
        .map(|n| joined(PlayerId(100 + u16::try_from(n).expect("small")), T1))
        .collect();
    game.go(&fill);
    assert_eq!(game.rules.player_count, MAX_PLAYER_RECORDS);
    for squad in [S, S2] {
        let late = member(NEW, T0, squad);
        assert_eq!(
            game.go(&[late]),
            [refused(late, MatchRefusal::TableFull)],
            "{squad:?}"
        );
    }
}

/// 2b: "named Alpha, Bravo, Charlie and so on per team": each team's squads take its numbers in the order they are
/// made (0 is Alpha, the UI's word), whatever their ids and other teams' squads; within a tick, in the step's order.
#[test]
fn squads_are_numbered_per_team_in_the_order_they_are_made() {
    // A new squad's id below another team's squad's (8b-1d's RR-1): squad 3 of team 0, 9 of team 1, then squad 1 of
    // either team takes its own team's next number.
    for (team, names) in [
        (T1, [(T0, 0), (T1, 0), (T1, 1)]),
        (T0, [(T0, 0), (T1, 0), (T0, 1)]),
    ] {
        let mut game = Game::new();
        game.go(&[member(A, T0, SquadId(3))]);
        game.go(&[member(ENEMY, T1, SquadId(9))]);
        game.go(&[member(NEW, team, SquadId(1))]);
        let made = [3, 9, 1].map(|id| {
            let squad = game.squad(SquadId(id));
            (squad.team(), squad.name())
        });
        assert_eq!(made, names, "squad 1 for {team:?}");
    }
    let mut game = Game::new();
    // In one tick B's join makes squad 3 and A's squad 9: A's applies first, so squad 9 is team 0's Alpha.
    game.go(&[
        member(B, T0, SquadId(3)),
        member(A, T0, SquadId(9)),
        member(ENEMY, T1, SquadId(5)),
    ]);
    game.go(&[bot(BOT, T0, SquadId(1))]);
    game.go(&[member(X, T2, SquadId(2))]);
    let names = [9, 3, 1, 5, 2].map(|id| {
        let squad = game.squad(SquadId(id));
        (squad.team(), squad.name())
    });
    assert_eq!(names, [(T0, 0), (T0, 1), (T0, 2), (T1, 0), (T2, 0)]);
}

/// 2b: "A player without a squad counts as a squad of one and is placed by the game": a join that names no squad makes
/// no record and no leader, and its player leads nothing.
#[test]
fn a_join_with_no_squad_is_a_squad_of_one_with_no_record() {
    let mut game = Game::new();
    let alone = MatchInput::Joined {
        player: BOT,
        team: T0,
        squad: None,
        human: false,
    };
    assert!(game.go(&[joined(A, T0), alone]).is_empty());
    assert_eq!(game.rules.squad_count, 0);
    for id in [0, 7, 255] {
        assert_eq!(game.rules.squad(&game.table, SquadId(id)), None);
    }
    let (give, back) = (hand(A, BOT), ask(A));
    assert_eq!(
        game.unchanged(&[give, back]),
        [
            turned(A, T0, give, MatchRefusal::NotLeader),
            turned(A, T0, back, MatchRefusal::NoClaim)
        ]
    );
}

/// The first human to join a squad leads it, and a later one does not take the role. A squad made by bots' joins has
/// no leader: the game leads (a reading of SQUAD-LEADER's "the game picks for an all-bot squad"), and nothing is told.
#[test]
fn the_first_human_leads_and_an_all_bot_squad_is_led_by_the_game() {
    let mut game = Game::new();
    assert_eq!(
        game.go(&[member(A, T0, S)]),
        [led(S, Some(A), LeaderWhy::Joined)]
    );
    assert!(game.go(&[member(B, T0, S)]).is_empty());
    assert_eq!(game.leader(S), Some(A));
    assert!(game.go(&[bot(BOT, T0, S2), bot(BOT2, T0, S2)]).is_empty());
    assert_eq!((game.leader(S2), game.members(S2)), (None, vec![BOT, BOT2]));
    // In one tick a bot's join, the lower id, makes a squad, and a human's takes the role.
    let squad = SquadId(11);
    let early = PlayerId(69);
    assert_eq!(
        game.go(&[member(NEW, T0, squad), bot(early, T0, squad)]),
        [led(squad, Some(NEW), LeaderWhy::Joined)]
    );
    assert_eq!(game.members(squad), [early, NEW]);
}

/// A human who joins, or comes back to, a squad the game leads leads it. A rejoin keeps the tick of his first join, so
/// his place in join order.
#[test]
fn a_human_who_joins_or_comes_back_to_a_squad_with_no_leader_leads() {
    let mut game = Game::new();
    game.go(&[bot(BOT, T0, S)]);
    assert_eq!(
        game.go(&[member(A, T0, S)]),
        [led(S, Some(A), LeaderWhy::Joined)]
    );
    assert_eq!(game.go(&[left(A)]), [led(S, None, LeaderWhy::Left)]);
    assert_eq!(
        game.go(&[joined(A, T0)]),
        [led(S, Some(A), LeaderWhy::Joined)]
    );
    // B (tick 4) and C (tick 5) join; A leaves (B leads) and comes back; when B leaves, A leads, first in join order by
    // his first join's tick (1), not C.
    game.go(&[member(B, T0, S)]);
    game.go(&[member(C, T0, S)]);
    assert_eq!(game.go(&[left(A)]), [led(S, Some(B), LeaderWhy::Left)]);
    assert!(game.go(&[joined(A, T0)]).is_empty());
    assert_eq!(game.go(&[left(B)]), [led(S, Some(A), LeaderWhy::Left)]);
    assert_eq!(game.members(S), [BOT, A, B, C]);
    let rules = &game.rules;
    let first = rules.players[..rules.player_count]
        .iter()
        .find(|record| record.player == A)
        .map(|record| record.joined_at);
    assert_eq!(first, Some(1));
}

/// SQUAD-LEADER, relayed: "when a leader leaves ... the role passes to the next human automatically": at once, to the
/// next present human in join order (the tick of the first join, then the lower id; readings), the first active one
/// (a default), else the first; with none, to the game. Active while he led (CLAIM-GATE, a default), he holds a claim
/// when he comes back (his LEAVE-CLAIM (b)).
#[test]
fn a_leader_who_leaves_hands_on_at_once_to_the_next_human() {
    // Join order over the id: D (id 4) joined a tick before C (id 3).
    let mut game = Game::new();
    game.go(&[member(A, T0, S)]);
    game.go(&[member(D, T0, S)]);
    game.go(&[member(C, T0, S)]);
    assert_eq!(game.go(&[left(A)]), [led(S, Some(D), LeaderWhy::Left)]);
    // Back, A holds the claim: D keeps the role until A's ask takes it.
    assert!(game.go(&[joined(A, T0)]).is_empty());
    assert_eq!((game.leader(S), game.claim(S)), (Some(D), Some(A)));
    assert_eq!(game.go(&[ask(A)]), [led(S, Some(A), LeaderWhy::AskedBack)]);
    // Then the lower id: C and D joined in one tick.
    let mut game = Game::new();
    game.go(&[member(A, T0, S)]);
    game.go(&[member(D, T0, S), member(C, T0, S)]);
    assert_eq!(game.go(&[left(A)]), [led(S, Some(C), LeaderWhy::Left)]);
    // Active first: C, first in join order, is idle by step 3; D, if he moves, leads; with both idle, C does.
    for (moves, next) in [(true, D), (false, C)] {
        let mut game = Game::new();
        game.table = afk(150);
        game.go(&[member(A, T0, S)]);
        game.go(&[member(C, T0, S), act(A)]);
        game.go(&[member(D, T0, S), act(A)]);
        let tick = if moves {
            vec![act(A), act(D)]
        } else {
            vec![act(A)]
        };
        game.go(&tick);
        game.go(&tick);
        assert_eq!(
            game.go(&[left(A)]),
            [led(S, Some(next), LeaderWhy::Left)],
            "D moves: {moves}"
        );
    }
    // No other human present: the game leads.
    let mut game = Game::new();
    game.go(&[member(A, T0, S), member(B, T0, S), bot(BOT, T0, S)]);
    assert!(game.go(&[left(B)]).is_empty());
    assert_eq!(game.go(&[left(A)]), [led(S, None, LeaderWhy::Left)]);
}

/// SQUAD-LEADER, relayed: "leaders can hand it over themselves".
#[test]
fn a_leader_hands_the_role_to_a_member() {
    let mut game = Game::new();
    game.go(&[member(A, T0, S), member(B, T0, S)]);
    let tick = game.step(&[hand(A, B)], &[]);
    assert_eq!(said(&tick.said), [led(S, Some(B), LeaderWhy::HandedOver)]);
    assert!(tick.handed.is_empty());
    assert_eq!(
        game.go(&[hand(B, A)]),
        [led(S, Some(A), LeaderWhy::HandedOver)]
    );
    assert_eq!((game.leader(S), game.claim(S)), (Some(A), None));
}

/// The role is only ever a present human's of the squad (a default): every other hand-over is refused, its sender's to
/// see, and changes nothing. A member idle for the AFK time is refused too (Idle, a default), and a hand-over reads
/// who is active before its tick's activity.
#[test]
fn every_other_hand_over_is_refused() {
    let mut game = Game::new();
    let lone = PlayerId(20);
    game.go(&[
        member(A, T0, S),
        member(B, T0, S),
        member(C, T0, S),
        bot(BOT, T0, S),
        member(D, T0, S2),
        joined(lone, T0),
        member(ENEMY, T1, SquadId(1)),
    ]);
    game.go(&[left(C)]);
    for (input, sender, why) in [
        (hand(B, A), B, MatchRefusal::NotLeader),
        (hand(lone, A), lone, MatchRefusal::NotLeader),
        (hand(A, BOT), A, MatchRefusal::NotAMember),
        (hand(A, C), A, MatchRefusal::NotAMember),
        (hand(A, D), A, MatchRefusal::NotAMember),
        (hand(A, ENEMY), A, MatchRefusal::NotAMember),
        (hand(A, NEW), A, MatchRefusal::NotAMember),
        (hand(A, A), A, MatchRefusal::NotAMember),
    ] {
        assert_eq!(
            game.unchanged(&[input]),
            [turned(sender, T0, input, why)],
            "{input:?}"
        );
    }
    let mut game = Game::new();
    game.table = afk(150);
    game.go(&[member(A, T0, S), member(B, T0, S)]);
    game.go(&[act(A)]);
    game.go(&[act(A)]);
    let to_b = hand(A, B);
    assert_eq!(
        game.unchanged(&[to_b]),
        [turned(A, T0, to_b, MatchRefusal::Idle)]
    );
    // B moves in the hand-over's own tick: still idle for it. A tick later it is taken.
    assert_eq!(
        game.go(&[to_b, act(B), act(A)]),
        [turned(A, T0, to_b, MatchRefusal::Idle)]
    );
    assert_eq!(game.go(&[to_b]), [led(S, Some(B), LeaderWhy::HandedOver)]);
}

/// AFK-LEADER, relayed: "60 s with no movement, aim or key press", "The role goes to the next human"; its timing and
/// the next human are defaults: in the first step that starts at or after his last activity's time plus `afk_after`
/// (u64), the next active human leads.
#[test]
fn a_leader_with_no_activity_for_the_afk_time_loses_the_role() {
    // The placeholder's 60 s: A's last activity is his join, in step 0; B moves in step 1,000. Step 1,799 starts at
    // 179,900 units, under 180,000; step 1,800 at it.
    assert_eq!(MatchTuning::PLACEHOLDER.afk_after, 180_000);
    let mut game = Game::new();
    game.go(&[member(A, T0, S), member(B, T0, S)]);
    game.idle(999);
    game.go(&[act(B)]);
    game.idle(798);
    assert_eq!(game.rules.tick(), 1_799);
    assert!(game.go(&[]).is_empty());
    assert_eq!(game.go(&[]), [led(S, Some(B), LeaderWhy::Afk)]);
    assert_eq!((game.leader(S), game.claim(S)), (Some(B), Some(A)));
    // 150 units, not a whole number of steps: due two steps after his activity.
    let mut game = Game::new();
    game.table = afk(150);
    game.go(&[member(A, T0, S), member(B, T0, S)]);
    game.go(&[act(A), act(B)]);
    assert!(game.go(&[act(B)]).is_empty());
    assert_eq!(game.go(&[act(B)]), [led(S, Some(B), LeaderWhy::Afk)]);
    // The same past a u32's units: step 42,949,673 starts at 4,294,967,300. The rules step alone from there, which no
    // match in these tests reaches, on no time limit.
    let mut fresh = Game::new();
    fresh.go(&[member(A, T0, S), member(B, T0, S)]);
    let mut rules = fresh.rules.clone();
    rules.tick = 42_949_672;
    let table = MatchTuning {
        afk_after: 150,
        time_limit: None,
        ..MatchTuning::PLACEHOLDER
    }
    .check()
    .expect("a table that passes");
    let mut alone = |inputs: &[MatchInput]| {
        let (mut stamped, mut handed): (Vec<MatchStamped>, Vec<Input>) = (Vec::new(), Vec::new());
        rules.step(
            &table,
            &fresh.meter,
            &mut inputs.to_vec(),
            &mut stamped,
            &mut handed,
        );
        said(&stamped)
    };
    assert!(alone(&[act(A), act(B)]).is_empty());
    assert!(alone(&[act(B)]).is_empty());
    assert_eq!(alone(&[act(B)]), [led(S, Some(B), LeaderWhy::Afk)]);
    // "Playing a bot you took over counts as active": A plays the bot, and the wiring sends his own activity, which
    // keeps the role his; the bot's id moving is not A.
    let mut game = Game::new();
    game.table = afk(150);
    game.go(&[member(A, T0, S), member(B, T0, S), bot(BOT, T0, S)]);
    for _ in 0..3 {
        assert!(game.go(&[act(A), act(B)]).is_empty());
    }
    assert!(game.go(&[act(BOT), act(B)]).is_empty());
    assert_eq!(
        game.go(&[act(BOT), act(B)]),
        [led(S, Some(B), LeaderWhy::Afk)]
    );
}

/// With no other active human the AFK leader keeps the role (a default), and the check runs every step: he loses it in
/// the first step another present human is active. A join, first, again or repeated while present, starts a clock (a
/// default).
#[test]
fn with_no_other_active_human_an_afk_leader_keeps_the_role() {
    let mut game = Game::new();
    game.table = afk(150);
    game.go(&[
        member(A, T0, S),
        member(B, T0, S),
        member(C, T0, S),
        bot(BOT, T0, S),
    ]);
    game.go(&[left(C)]);
    // From step 2 A and B are idle; a bot's activity is no human's, and C is away.
    for _ in 0..5 {
        assert!(game.go(&[act(BOT)]).is_empty());
    }
    assert_eq!((game.leader(S), game.claim(S)), (Some(A), None));
    // C comes back: his join starts his clock, and in that step the role passes to him.
    assert_eq!(game.go(&[joined(C, T0)]), [led(S, Some(C), LeaderWhy::Afk)]);
    assert_eq!(game.claim(S), Some(A));
}

/// A join repeated while present restarts his clock, as a return does (a default): a room that sends an idle leader's
/// join again keeps him leading.
#[test]
fn a_join_repeated_while_present_restarts_his_clock() {
    let start = |game: &mut Game| {
        game.table = afk(150);
        game.go(&[member(A, T0, S), member(B, T0, S)]);
    };
    // Without it A is idle in step 2, and B, active, leads.
    let mut game = Game::new();
    start(&mut game);
    assert!(game.go(&[act(B)]).is_empty());
    assert_eq!(game.go(&[act(B)]), [led(S, Some(B), LeaderWhy::Afk)]);
    // His join sent again in step 1, while he is present: active in step 2, he keeps the role.
    let mut game = Game::new();
    start(&mut game);
    assert!(game.go(&[act(B), joined(A, T0)]).is_empty());
    assert!(game.go(&[act(B)]).is_empty());
    assert_eq!(game.leader(S), Some(A));
}

/// The AFK check reaches every squad: a squad the game leads, sorted before the others, is passed over; two squads due
/// in one step both change; and a knocked-out team's squads keep the rule while it waits (a default).
#[test]
fn the_afk_check_reaches_every_squad_a_knocked_out_teams_too() {
    let mut game = Game::new();
    game.table = afk(150);
    game.go(&[
        bot(BOT, T0, SquadId(1)),
        member(A, T0, S),
        member(B, T0, S),
        member(C, T0, S2),
        member(D, T0, S2),
    ]);
    game.go(&[act(B), act(D)]);
    assert_eq!(
        game.go(&[act(B), act(D)]),
        [
            led(S, Some(B), LeaderWhy::Afk),
            led(S2, Some(D), LeaderWhy::Afk)
        ]
    );
    // Team 2 falls in step 1; in step 2 its squad's idle leader loses the role to the active member.
    let mut game = Game::new();
    game.table = afk(150);
    game.go(&[
        member(X, T2, S),
        member(NEW, T2, S),
        joined(A, T0),
        joined(ENEMY, T1),
    ]);
    assert_eq!(game.go(&[fell(2), fell(5), act(NEW)]), [out(T2)]);
    assert_eq!(game.go(&[act(NEW)]), [led(S, Some(NEW), LeaderWhy::Afk)]);
}

/// A leader who leaves with no one active at the step's start hands the role to the first idle human; that tick's
/// `Activity` makes another active, so the same step's AFK check passes it on, and the idle one, never active while
/// he led, earns no claim (his HEIR-CLAIM (b), CLAIM-GATE): the leaver's, earned as he left, stands (CLAIM-ONE).
#[test]
fn a_leave_then_an_afk_pass_in_one_tick() {
    let mut game = Game::new();
    game.table = afk(150);
    game.go(&[member(A, T0, S), member(B, T0, S), member(C, T0, S)]);
    game.idle(2);
    assert_eq!(
        game.go(&[left(A), act(C)]),
        [
            led(S, Some(B), LeaderWhy::Left),
            led(S, Some(C), LeaderWhy::Afk)
        ]
    );
    assert_eq!(game.claim(S), Some(A));
    // B's ask is refused; A, back, takes the role from C.
    let late = ask(B);
    assert_eq!(
        game.unchanged(&[late]),
        [turned(B, T0, late, MatchRefusal::NoClaim)]
    );
    game.go(&[joined(A, T0), act(C)]);
    assert_eq!(game.go(&[ask(A)]), [led(S, Some(A), LeaderWhy::AskedBack)]);
}

/// AFK-LEADER, relayed: "the old leader can ask for it back": at once, and the ask counts as his activity, as his
/// hand-over does, each when taken (defaults). A second AFK loss in the squad replaces the claim (a default).
#[test]
fn the_leader_who_lost_the_role_to_afk_asks_for_it_back_at_once() {
    let mut game = Game::new();
    game.table = afk(150);
    game.go(&[member(A, T0, S), member(B, T0, S), member(C, T0, S)]);
    game.go(&[act(B), act(C)]);
    assert_eq!(
        game.go(&[act(B), act(C)]),
        [led(S, Some(B), LeaderWhy::Afk)]
    );
    assert_eq!(game.claim(S), Some(A));
    // His ask: the role at once, and the same step's check finds him active.
    let back = game.step(&[ask(A), act(B), act(C)], &[]);
    assert_eq!(said(&back.said), [led(S, Some(A), LeaderWhy::AskedBack)]);
    assert!(back.handed.is_empty());
    assert_eq!(game.claim(S), None);
    // His hand-over counts too: by his ask alone he is idle two steps after it, but by the hand-over a step later he
    // is active, so when B idles the role comes back to him, not to C, idle.
    assert_eq!(
        game.go(&[hand(A, B)]),
        [led(S, Some(B), LeaderWhy::HandedOver)]
    );
    assert_eq!(game.go(&[]), [led(S, Some(A), LeaderWhy::Afk)]);
    assert_eq!(game.claim(S), Some(B));
    // A second loss replaces the claim: A idles while C moves; B's ask is refused, and A's is taken.
    assert_eq!(game.go(&[act(C)]), [led(S, Some(C), LeaderWhy::Afk)]);
    assert_eq!(game.claim(S), Some(A));
    let late = ask(B);
    assert_eq!(
        game.unchanged(&[late]),
        [turned(B, T0, late, MatchRefusal::NoClaim)]
    );
    assert_eq!(game.go(&[ask(A)]), [led(S, Some(A), LeaderWhy::AskedBack)]);
}

/// Only the holder of the squad's claim may ask it back (refused NoClaim, his to see, changing nothing). His claim
/// ends when he leads again, by a hand-over or the AFK check's pass; a hand-over to a third member leaves it standing
/// (defaults), and so does his leave (CLAIM-LEAVE).
#[test]
fn any_other_ask_back_is_refused_and_a_claim_ends_when_its_holder_leads() {
    let lone = PlayerId(20);
    // A loses the role to B in step 2.
    let start = || {
        let mut game = Game::new();
        game.table = afk(150);
        game.go(&[
            member(A, T0, S),
            member(B, T0, S),
            member(C, T0, S),
            member(D, T0, S2),
            joined(lone, T0),
        ]);
        game.go(&[act(B), act(C)]);
        assert_eq!(
            game.go(&[act(B), act(C)]),
            [led(S, Some(B), LeaderWhy::Afk)]
        );
        game
    };
    // The leader, another member, another squad's leader and a squad of one hold no claim.
    let mut game = start();
    for player in [B, C, D, lone] {
        let input = ask(player);
        assert_eq!(
            game.unchanged(&[input]),
            [turned(player, T0, input, MatchRefusal::NoClaim)],
            "{player:?}"
        );
    }
    // He leaves: he keeps the claim, away, and back he takes the role.
    let mut game = start();
    game.go(&[left(A), act(B)]);
    assert_eq!(game.claim(S), Some(A));
    game.go(&[joined(A, T0), act(B)]);
    assert_eq!(game.go(&[ask(A)]), [led(S, Some(A), LeaderWhy::AskedBack)]);
    // A hand-over to a third member keeps it: B hands to C, and A's ask takes the role from C.
    let mut game = start();
    assert_eq!(
        game.go(&[hand(B, C)]),
        [led(S, Some(C), LeaderWhy::HandedOver)]
    );
    assert_eq!(game.claim(S), Some(A));
    assert_eq!(game.go(&[ask(A)]), [led(S, Some(A), LeaderWhy::AskedBack)]);
    // A hand-over to him ends it: he leads again.
    let mut game = start();
    assert!(game.go(&[act(A), act(B)]).is_empty());
    assert_eq!(
        game.go(&[hand(B, A)]),
        [led(S, Some(A), LeaderWhy::HandedOver)]
    );
    assert_eq!(game.claim(S), None);
    // So does the AFK check's pass to him: B idles while A moves, and the claim becomes B's.
    let mut game = start();
    assert!(game.go(&[act(A)]).is_empty());
    assert_eq!(game.go(&[act(A)]), [led(S, Some(A), LeaderWhy::Afk)]);
    assert_eq!(game.claim(S), Some(B));
}

/// CLAIM-LIFE (b), his words of 2026-12-07: "A returning idle leader can ask for the role back for about 60 seconds
/// after he's back." The claim of a leader who lost the role to AFK has no clock while he stays idle; from his first
/// activity it stands for `claim_life`, the placeholder's 60 s: his ask in its last step is taken, and in the step
/// that starts at its end refused NoClaim, the view hiding it from the step before. His activity and a join again
/// inside it do not restart it (CLAIM-LEAVE, a default: a running `claim_life` runs on).
#[test]
fn an_idle_leaders_claim_waits_on_his_return_and_lives_60_s_from_it() {
    let mut game = Game::new();
    game.table = afk(150);
    game.go(&[member(A, T0, S), member(B, T0, S)]);
    game.go(&[act(B)]);
    assert_eq!(game.go(&[act(B)]), [led(S, Some(B), LeaderWhy::Afk)]);
    game.idle(2 * 60 * SECOND);
    let idle = Claim {
        holder: A,
        clock: ClaimClock::Idle,
    };
    assert_eq!(game.held(S), Some(idle));
    // Back in step `back`, B acting with him so that the AFK check keeps B the leader.
    let back = game.rules.tick();
    let end = back + 60 * SECOND;
    game.go(&[act(A), act(B)]);
    game.until(back + 30 * SECOND);
    game.go(&[act(A), joined(A, T0), act(B)]);
    game.until(end - 1);
    let clock = ClaimClock::Back { at: back };
    assert_eq!(game.held(S), Some(Claim { holder: A, clock }));
    assert_eq!(game.claim(S), Some(A));
    let mut late = game.clone();
    assert_eq!(game.go(&[ask(A)]), [led(S, Some(A), LeaderWhy::AskedBack)]);
    late.go(&[]);
    assert_eq!(late.claim(S), None);
    let refused = ask(A);
    assert_eq!(
        late.unchanged(&[refused]),
        [turned(A, T0, refused, MatchRefusal::NoClaim)]
    );
}

/// LEAVE-CLAIM (b), his words of 2026-12-07: "A leader who disconnects can reclaim the role within the 5-minute
/// reconnect window." A leader who leaves, active while he led (CLAIM-GATE, a default), holds the claim away for
/// `reconnect_window`, the placeholder's 5 minutes from his leave, which his leave sent again does not move: back in
/// its last step he holds it, `claim_life` from then (reading B, a default), and asks it back from the next step (a
/// join applies after the asks); back in the step that starts at its end, he finds none; never back, the view shows
/// it until that step, in which the record drops it.
#[test]
fn a_leader_who_left_holds_his_claim_for_5_minutes_from_his_leave() {
    let mut game = Game::new();
    game.table = afk(150);
    game.go(&[member(A, T0, S), member(B, T0, S)]);
    assert_eq!(game.go(&[left(A)]), [led(S, Some(B), LeaderWhy::Left)]);
    game.until(60 * SECOND);
    assert!(game.go(&[left(A)]).is_empty());
    let end = 1 + 5 * 60 * SECOND;
    game.until(end - 1);
    let away = Some(Claim {
        holder: A,
        clock: ClaimClock::Away { left_at: 1 },
    });
    assert_eq!(game.held(S), away);
    let (mut late, mut never) = (game.clone(), game.clone());
    let early = ask(A);
    assert_eq!(
        game.go(&[early, joined(A, T0), act(B)]),
        [ignored(early, MatchRefusal::Away)]
    );
    let clock = ClaimClock::Back { at: end - 1 };
    assert_eq!(game.held(S), Some(Claim { holder: A, clock }));
    assert_eq!(game.go(&[ask(A)]), [led(S, Some(A), LeaderWhy::AskedBack)]);
    late.go(&[]);
    assert!(late.go(&[joined(A, T0), act(B)]).is_empty());
    assert_eq!(late.held(S), None);
    let refused = ask(A);
    assert_eq!(
        late.unchanged(&[refused]),
        [turned(A, T0, refused, MatchRefusal::NoClaim)]
    );
    assert_eq!(never.claim(S), Some(A));
    never.go(&[]);
    assert_eq!((never.claim(S), never.held(S)), (None, away));
    never.go(&[]);
    assert_eq!(never.held(S), None);
}

/// HEIR-CLAIM (b), his words of 2026-12-07: "Only a leader who was active earns that right." By CLAIM-GATE (a default),
/// "was active" read as active in the step he took the role or by an activity of his since, and gating every claim, a
/// leaver's too: an heir last active exactly
/// `afk_after` before that step, never active while he leads, earns none, and one last active a step later earns one,
/// as he loses the role to AFK and as he leaves. An earned claim replaces the squad's older one, here that of the
/// leaver whose leave passed him the role, and a loss that earns none leaves it (CLAIM-ONE, a default). The same-step
/// case (a default): an heir handed the role by a leave of the step led for no step, so his own leave in it earns
/// none, and the leader's claim stands whatever their ids.
#[test]
fn only_a_leader_active_while_he_led_earns_a_claim() {
    // A leads from step 0 and B is last active in step `last` (his join, or an act); A, leaving in step 3, earns a
    // claim and passes the role to the first human active or, none active, the first: B.
    let start = |last: u32| {
        let mut game = Game::new();
        game.table = afk(3 * UNITS_PER_TICK);
        game.go(&[member(A, T0, S), member(B, T0, S), member(C, T0, S)]);
        game.until(last);
        if last > 0 {
            game.go(&[act(B)]);
        }
        game.until(3);
        assert_eq!(game.go(&[left(A)]), [led(S, Some(B), LeaderWhy::Left)]);
        game
    };
    for (last, holder) in [(0, A), (1, B)] {
        let mut game = start(last);
        assert_eq!(
            game.go(&[act(C)]),
            [led(S, Some(C), LeaderWhy::Afk)],
            "{last}"
        );
        assert_eq!(game.claim(S), Some(holder), "{last}");
        let mut game = start(last);
        assert_eq!(
            game.go(&[left(B)]),
            [led(S, Some(C), LeaderWhy::Left)],
            "{last}"
        );
        assert_eq!(game.claim(S), Some(holder), "{last}");
    }
    // The same-step case. The leader's id lower: A leads, and his leave hands the role to B, whose leave in the same
    // step earns none.
    let mut game = Game::new();
    game.table = afk(150);
    game.go(&[member(A, T0, S), member(B, T0, S)]);
    assert_eq!(
        game.go(&[left(A), left(B)]),
        [
            led(S, Some(B), LeaderWhy::Left),
            led(S, None, LeaderWhy::Left)
        ]
    );
    let clock = ClaimClock::Away { left_at: 1 };
    assert_eq!(game.held(S), Some(Claim { holder: A, clock }));
    // The heir's id lower: B leads, A joins a step later, and A's leave comes first, as no leader's.
    let mut game = Game::new();
    game.table = afk(150);
    game.go(&[member(B, T0, S)]);
    game.go(&[member(A, T0, S)]);
    assert_eq!(
        game.go(&[left(A), left(B)]),
        [led(S, None, LeaderWhy::Left)]
    );
    let clock = ClaimClock::Away { left_at: 2 };
    assert_eq!(game.held(S), Some(Claim { holder: B, clock }));
    // A third member present leads after both leaves; with him leaving too, the game leads. The claim stays A's.
    let three = || {
        let mut game = Game::new();
        game.table = afk(150);
        game.go(&[member(A, T0, S), member(B, T0, S), member(C, T0, S)]);
        game
    };
    let (mut two_leave, mut three_leave) = (three(), three());
    assert_eq!(
        two_leave.go(&[left(A), left(B)]),
        [
            led(S, Some(B), LeaderWhy::Left),
            led(S, Some(C), LeaderWhy::Left)
        ]
    );
    assert_eq!(
        three_leave.go(&[left(A), left(B), left(C)]),
        [
            led(S, Some(B), LeaderWhy::Left),
            led(S, Some(C), LeaderWhy::Left),
            led(S, None, LeaderWhy::Left)
        ]
    );
    let clock = ClaimClock::Away { left_at: 1 };
    for game in [two_leave, three_leave] {
        assert_eq!(game.held(S), Some(Claim { holder: A, clock }));
    }
}

/// CLAIM-LEAVE (a default): a holder who leaves keeps the claim. Idle since his AFK loss, his clock turns into a
/// leaver's, the window from his leave; back, his `claim_life` runs from then, and a leave and a rejoin inside it do
/// not restart it.
#[test]
fn a_holder_who_leaves_keeps_his_claim() {
    let mut game = Game::new();
    game.table = afk(150);
    game.go(&[member(A, T0, S), member(B, T0, S)]);
    game.go(&[act(B)]);
    assert_eq!(game.go(&[act(B)]), [led(S, Some(B), LeaderWhy::Afk)]);
    assert!(game.go(&[left(A)]).is_empty());
    let clock = ClaimClock::Away { left_at: 3 };
    assert_eq!(game.held(S), Some(Claim { holder: A, clock }));
    game.go(&[joined(A, T0), act(B)]);
    game.go(&[left(A)]);
    game.go(&[joined(A, T0), act(B)]);
    let clock = ClaimClock::Back { at: 4 };
    assert_eq!(game.held(S), Some(Claim { holder: A, clock }));
    game.until(4 + 60 * SECOND);
    let refused = ask(A);
    assert_eq!(
        game.unchanged(&[refused]),
        [turned(A, T0, refused, MatchRefusal::NoClaim)]
    );
}

/// An activity, a hand-over or an ask-back of a player the match has no record of, or of one away, is ignored, no
/// player's to see, and changes nothing.
#[test]
fn activity_hand_over_and_ask_back_of_a_player_away_or_unknown_are_ignored() {
    let mut game = Game::new();
    game.go(&[member(A, T0, S), member(B, T0, S)]);
    for input in [act(NEW), hand(NEW, A), ask(NEW)] {
        assert_eq!(
            game.unchanged(&[input]),
            [ignored(input, MatchRefusal::NotInMatch)]
        );
    }
    assert_eq!(game.go(&[left(A)]), [led(S, Some(B), LeaderWhy::Left)]);
    for input in [act(A), hand(A, B), ask(A)] {
        assert_eq!(
            game.unchanged(&[input]),
            [ignored(input, MatchRefusal::Away)]
        );
    }
}

/// Who may see the squads (his Advisor's 2l: "add "squad" and "squad leaders" to your tags"): a new leader and the
/// squad's view its members (Squad, a default); a refused input its sender; an input that changed nothing no player.
#[test]
fn who_may_see_the_squads() {
    let classes = |tick: &Tick| -> Vec<(MatchEvent, Visibility)> {
        tick.said
            .iter()
            .filter(|stamped| told(&stamped.event))
            .map(|stamped| (stamped.event, stamped.visibility))
            .collect()
    };
    let mut game = Game::new();
    let tick = game.step(
        &[
            member(A, T0, S),
            member(B, T0, S),
            member(C, T0, S),
            member(D, T0, S),
        ],
        &[],
    );
    assert_eq!(
        classes(&tick),
        [(led(S, Some(A), LeaderWhy::Joined), Visibility::Squad(S))]
    );
    assert_eq!(
        game.rules.squad(&game.table, S).map(|seen| seen.visibility),
        Some(Visibility::Squad(S))
    );
    let (full, other, give, back) = (member(NEW, T0, S), member(ENEMY, T1, S), hand(B, C), ask(C));
    let tick = game.step(&[full, other, give, back], &[]);
    assert_eq!(
        classes(&tick),
        [
            (
                turned(B, T0, give, MatchRefusal::NotLeader),
                Visibility::Owner(B)
            ),
            (
                turned(C, T0, back, MatchRefusal::NoClaim),
                Visibility::Owner(C)
            ),
            (
                ignored(other, MatchRefusal::SquadOtherTeam),
                Visibility::AuthorityOnly
            ),
            (
                refused(full, MatchRefusal::SquadFull),
                Visibility::Owner(NEW)
            ),
        ]
    );
    let tick = game.step(&[hand(A, B)], &[]);
    assert_eq!(
        classes(&tick),
        [(led(S, Some(B), LeaderWhy::HandedOver), Visibility::Squad(S))]
    );
    game.go(&[left(D)]);
    let tick = game.step(&[act(D), act(X)], &[]);
    assert_eq!(
        classes(&tick),
        [
            (
                ignored(act(D), MatchRefusal::Away),
                Visibility::AuthorityOnly
            ),
            (
                ignored(act(X), MatchRefusal::NotInMatch),
                Visibility::AuthorityOnly
            ),
        ]
    );
}

#[test]
fn a_tick_applies_the_kinds_of_input_in_the_order_the_rule_names() {
    let join = joined(A, T0);
    let mut inputs = [
        act(A),
        join,
        pick(A, T1),
        tier(T0, 1),
        fell(0),
        ask(A),
        hand(A, B),
        left(A),
    ];
    inputs.sort_unstable();
    assert_eq!(
        inputs,
        [
            left(A),
            hand(A, B),
            ask(A),
            fell(0),
            tier(T0, 1),
            pick(A, T1),
            join,
            act(A)
        ]
    );
    // Within a kind, by its fields in order: a lower team, then a lower tier; a lower player, then a lower team.
    let mut inputs = [
        tier(T1, 0),
        tier(T0, 2),
        tier(T0, 1),
        pick(B, T0),
        pick(A, T1),
        pick(A, T0),
        joined(B, T0),
        joined(A, T1),
    ];
    inputs.sort_unstable();
    assert_eq!(
        inputs,
        [
            tier(T0, 1),
            tier(T0, 2),
            tier(T1, 0),
            pick(A, T0),
            pick(A, T1),
            pick(B, T0),
            joined(A, T1),
            joined(B, T0)
        ]
    );
    // So of two tiers for one team in a tick the higher stands, and of two newcomers for the table's last record the
    // lower id joins.
    let mut game = Game::new();
    game.go(&[tier(T0, 3), tier(T0, 1)]);
    assert_eq!(game.rules.tier(T0).map(|seen| seen.value), Some(3));
    let fill: Vec<_> = (0..MAX_PLAYER_RECORDS - 1)
        .map(|n| joined(PlayerId(100 + u16::try_from(n).expect("small")), T1))
        .collect();
    game.go(&fill);
    let (lower, higher) = (joined(PlayerId(300), T0), joined(PlayerId(400), T0));
    assert_eq!(
        game.go(&[higher, lower]),
        [refused(higher, MatchRefusal::TableFull)]
    );
    assert!(game.present(PlayerId(300)));
    // Two hand-overs by one leader in a tick: the lower `to` takes it, and the other finds A no longer leading.
    let mut game = Game::new();
    game.go(&[member(A, T0, S), member(B, T0, S), member(C, T0, S)]);
    let (to_b, to_c) = (hand(A, B), hand(A, C));
    assert_eq!(
        game.go(&[to_c, to_b]),
        [
            led(S, Some(B), LeaderWhy::HandedOver),
            turned(A, T0, to_c, MatchRefusal::NotLeader)
        ]
    );
    // Two newcomers for a squad's last place: the lower id joins.
    let (lower, higher) = (member(PlayerId(30), T0, S), member(PlayerId(31), T0, S));
    assert_eq!(
        game.go(&[higher, lower]),
        [refused(higher, MatchRefusal::SquadFull)]
    );
    assert_eq!(game.members(S), [A, B, C, PlayerId(30)]);
    // A leader's leave and return in one tick: with another human present the role passes and stays, and he holds a
    // claim, back at once (LEAVE-CLAIM, with CLAIM-GATE and reading B); with none, he leads again, and holds none.
    assert_eq!(
        game.go(&[joined(B, T0), left(B)]),
        [led(S, Some(A), LeaderWhy::Left)]
    );
    assert_eq!((game.leader(S), game.claim(S)), (Some(A), Some(B)));
    game.go(&[member(D, T0, S2)]);
    assert_eq!(
        game.go(&[joined(D, T0), left(D)]),
        [
            led(S2, None, LeaderWhy::Left),
            led(S2, Some(D), LeaderWhy::Joined)
        ]
    );
    assert_eq!(game.claim(S2), None);
    // A fall that ends the match in an AFK check's due step: the end, and no new leader (the twin with no fall shows
    // the check due). The time-out's step with an AFK due: the new leader, then the end.
    let mut game = Game::on(&TWO, no_silo());
    game.table = afk(150);
    game.go(&[member(A, T0, S), member(B, T0, S), joined(ENEMY, T1)]);
    game.go(&[act(B)]);
    let mut twin = game.clone();
    assert_eq!(twin.go(&[act(B)]), [led(S, Some(B), LeaderWhy::Afk)]);
    assert_eq!(game.go(&[fell(1), act(B)]), [out(T1), won(T0)]);
    assert_eq!(game.leader(S), Some(A));
    let mut game = Game::new();
    game.table = MatchTuning {
        afk_after: 150,
        time_limit: Some(3 * UNITS_PER_TICK),
        ..MatchTuning::PLACEHOLDER
    }
    .check()
    .expect("a table that passes");
    game.go(&[member(A, T0, S), member(B, T0, S)]);
    game.go(&[act(A), act(B)]);
    assert!(game.go(&[act(B)]).is_empty());
    let events = game.go(&[act(B)]);
    assert!(
        matches!(
            events.as_slice(),
            [
                MatchEvent::LeaderChanged {
                    squad: S,
                    leader: Some(B),
                    why: LeaderWhy::Afk
                },
                MatchEvent::Ended {
                    ending: Ending::TimeOut(_)
                }
            ]
        ),
        "{events:?}"
    );
    // The split's window ending in an AFK check's due step (a window of one step from the knock-out's step 1): the new
    // leader, then the squad's move (8b-1e).
    let mut game = Game::new();
    game.table = MatchTuning {
        afk_after: 150,
        pick_window: UNITS_PER_TICK,
        ..MatchTuning::PLACEHOLDER
    }
    .check()
    .expect("a table that passes");
    game.go(&[
        joined(A, T0),
        joined(ENEMY, T1),
        member(X, T2, S),
        member(NEW, T2, S),
    ]);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    assert_eq!(
        game.go(&[act(NEW)]),
        [
            led(S, Some(NEW), LeaderWhy::Afk),
            sent(Placed::Squad(S), T2, T0)
        ]
    );
}

// ---- the split, as the game places it (8b-1e) -----------------------------------------------------------------------

/// Team 2's squads of the sizes `sizes` (ids from 1, members players 100 on) and `alone` players with no squad (players
/// 200 on): their first joins.
fn team_two(sizes: &[u16], alone: u16) -> Vec<MatchInput> {
    let mut joins = Vec::new();
    let mut next = 100;
    for (id, size) in (1..).zip(sizes) {
        for _ in 0..*size {
            joins.push(member(PlayerId(next), T2, SquadId(id)));
            next += 1;
        }
    }
    joins.extend((0..alone).map(|n| joined(PlayerId(200 + n), T2)));
    joins
}

/// A match of three after the ticks `before`: team 2 falls, `inside` comes in the step after, and the steps run, with
/// nothing told or handed on, to the window's end. The game, the places counted when the window opened, and the
/// window's last step.
fn to_the_end(before: &[&[MatchInput]], inside: &[MatchInput]) -> (Game, [u8; 3], Tick) {
    let mut game = Game::new();
    for inputs in before {
        game.go(inputs);
    }
    let fell_at = game.rules.tick();
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    let places = game.rules.split.expect("a window").places;
    game.go(inside);
    let (told, given) = game.until(fell_at + WINDOW);
    assert!(told.is_empty() && given.is_empty(), "{told:?}, {given:?}");
    let last = game.step(&[], &[]);
    assert_eq!(game.rules.split, None, "the window closed");
    (game, places, last)
}

/// 1b and 1c's "No pick in time: the game fills the side that has a free place", with no leader picking: a team of
/// three knocked out with two standing waits on its team for the window (2c's 15 s, `pick_window`), and in its last
/// step the game places all of it: each squad whole, its away members and bots in it (2c, AWAY-SPLIT), and its
/// players with no squad. Each moved player restarts in the economy, booked to his new team (RESTART-600 (a)), several
/// in one tick; a squad keeps its id, its leader and the claim of the one who lost the role to AFK.
#[test]
fn a_knocked_out_team_of_three_is_placed_on_the_teams_in_play_when_the_window_ends() {
    assert_eq!(MatchTuning::PLACEHOLDER.pick_window, 15 * UNITS_PER_SECOND);
    let (y, z, w) = (PlayerId(61), PlayerId(62), PlayerId(63));
    let mut game = Game::new();
    game.table = afk(150);
    // Team 2: squad 7 of X, Y, Z and a bot, which X leads, and W with no squad.
    game.go(&[
        joined(A, T0),
        joined(ENEMY, T1),
        member(X, T2, S),
        member(y, T2, S),
        member(z, T2, S),
        bot(BOT, T2, S),
        joined(w, T2),
    ]);
    // X idles while Y moves: the role passes to Y, X holding a claim. Z leaves.
    game.go(&[act(y)]);
    assert_eq!(game.go(&[]), [led(S, Some(y), LeaderWhy::Afk)]);
    game.go(&[left(z)]);
    // Team 2 falls in step 4: the economy is handed its knock-out alone (EA-9), and nobody moves.
    let tick = game.step(&[fell(2), fell(5)], &[]);
    assert_eq!(said(&tick.said), [out(T2)]);
    assert_eq!(tick.handed, [Input::TeamOut { team: T2 }]);
    let waiting = game.teams();
    // Through step 453 it waits: nothing told or handed on, nobody moved.
    let (told, given) = game.until(4 + WINDOW);
    assert!(told.is_empty() && given.is_empty(), "{told:?}, {given:?}");
    assert_eq!(game.teams(), waiting);
    assert!(game.rules.split.is_some());
    // Step 454 starts 15 s after step 4's start. Shared 4 and 1, the bigger to team 0 (players and buildings level:
    // the coin's side, the lower id here): the squad, the most members, goes there, and W to team 1. Every member moves
    // with the squad, in the order of their ids, Z away and the bot too.
    let tick = game.step(&[], &[]);
    assert_eq!(game.rules.tick(), 4 + WINDOW + 1);
    assert_eq!(
        said(&tick.said),
        [
            sent(Placed::Squad(S), T2, T0),
            sent(Placed::Alone(w), T2, T1)
        ]
    );
    assert_eq!(
        tick.handed,
        [
            moved(X, T0),
            moved(y, T0),
            moved(z, T0),
            moved(BOT, T0),
            moved(w, T1)
        ]
    );
    // In the economy each restarts with 600, booked to his new team, in this one tick.
    assert_eq!(restarts(&tick.events), [2_400, 600, 0]);
    for player in [X, y, z, BOT, w] {
        assert_eq!(
            game.economy.hud(player).map(|seen| seen.value.wallet),
            Some(600),
            "{player:?}"
        );
    }
    assert!(has(
        &tick.events,
        Event::PlayerMoved {
            player: z,
            from: T2,
            to: T0
        }
    ));
    assert_eq!(
        game.teams(),
        [
            (A, T0, T0),
            (ENEMY, T1, T1),
            (X, T2, T0),
            (y, T2, T0),
            (z, T2, T0),
            (w, T2, T1),
            (BOT, T2, T0)
        ]
    );
    assert!(!game.present(z));
    // The squad keeps its id, its members, its leader and X's claim, on its new team.
    let squad = game.squad(S);
    assert_eq!(
        (squad.team(), squad.leader(), squad.claim()),
        (T0, Some(y), Some(X))
    );
    assert_eq!(game.members(S), [X, y, z, BOT]);
    // The window closed: nothing more moves.
    assert_eq!(game.rules.split, None);
    let (told, given) = game.until(4 + 2 * WINDOW);
    assert!(told.is_empty() && given.is_empty(), "{told:?}, {given:?}");
    // A team of three with no player record opens no window: nothing to place.
    let mut game = Game::new();
    game.go(&[joined(A, T0), joined(ENEMY, T1)]);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    assert_eq!(game.rules.split, None);
    let (told, given) = game.until(1 + WINDOW + 1);
    assert!(told.is_empty() && given.is_empty(), "{told:?}, {given:?}");
    // A window of 150 units, not a whole number of steps: from the knock-out's step 1 it ends in step 3, the first that
    // starts at or after step 1's start plus 150. X's squad of one, which he leads and never picks for, is the bigger
    // share, 1 and 0: players and buildings level, the coin's side, the lower id here.
    let mut game = Game::new();
    game.table = window(150);
    game.go(&[joined(A, T0), joined(ENEMY, T1), member(X, T2, S)]);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    assert!(game.go(&[]).is_empty());
    assert_eq!(game.go(&[]), [sent(Placed::Squad(S), T2, T0)]);
    // The same past a u32's units: a knock-out in step 42,949,673, which starts at 4,294,967,300. The rules step alone
    // from there, which no match in these tests reaches, on no time limit.
    let mut fresh = Game::new();
    fresh.go(&[joined(A, T0), joined(ENEMY, T1), member(X, T2, S)]);
    let mut rules = fresh.rules.clone();
    rules.tick = 42_949_673;
    let table = MatchTuning {
        pick_window: 150,
        time_limit: None,
        ..MatchTuning::PLACEHOLDER
    }
    .check()
    .expect("a table that passes");
    let mut alone = |inputs: &[MatchInput]| {
        let (mut stamped, mut handed): (Vec<MatchStamped>, Vec<Input>) = (Vec::new(), Vec::new());
        rules.step(
            &table,
            &fresh.meter,
            &mut inputs.to_vec(),
            &mut stamped,
            &mut handed,
        );
        (said(&stamped), handed)
    };
    assert_eq!(
        alone(&[fell(2), fell(5)]),
        (vec![out(T2)], vec![Input::TeamOut { team: T2 }])
    );
    let (told, given) = alone(&[]);
    assert!(told.is_empty() && given.is_empty(), "{told:?}, {given:?}");
    assert_eq!(
        alone(&[]),
        (vec![sent(Placed::Squad(S), T2, T0)], vec![moved(X, T0)])
    );
}

/// His SPLIT-ORDER (b) of 2026-12-07 ("Share so both sides end closest in players: yes.") with 1b's "half to each
/// side": the sharing is fixed in players when the window opens, at the end of the knock-out's step, after its joins
/// (a default), from its squads, whole (2c), and its players with no squad, one each; "closest in players" read as
/// the shares closest to half each (a default; the alternative, the sides' totals closest). A bigger share goes to
/// the side with fewer players at that moment, then fewer buildings (2c's order), then the coin's (his SPLIT-TIE (b),
/// here the lower id's); "players" are a team's records, present or away, and "buildings" its buildings that count,
/// standing (readings).
#[test]
fn each_side_takes_the_closest_share_and_a_bigger_one_goes_to_the_side_with_fewer_players() {
    // The sharing, and the players each side took at the window's end.
    let took = |before: &[&[MatchInput]], inside: &[MatchInput]| {
        let (_, places, last) = to_the_end(before, inside);
        let mut took = [0; 3];
        for input in &last.handed {
            if let Input::PlayerMoved { team, .. } = input {
                took[usize::from(team.0)] += 1;
            }
        }
        (places, took)
    };
    let sides = [joined(A, T0), joined(ENEMY, T1)];
    // 1b's example: "16 players in 4 squads of 4, so 2 squads join each side".
    assert_eq!(
        took(&[&sides, &team_two(&[4, 4, 4, 4], 0)], &[]),
        ([8, 8, 0], [8, 8, 0])
    );
    // Equal shares, not the sides' totals: sides of 12 and 4 take 8 and 8 of four squads of 4, ending 20 and 12.
    let uneven: Vec<MatchInput> = (10..22)
        .map(|id| joined(PlayerId(id), T0))
        .chain((30..34).map(|id| joined(PlayerId(id), T1)))
        .collect();
    assert_eq!(
        took(&[&uneven, &team_two(&[4, 4, 4, 4], 0)], &[]),
        ([8, 8, 0], [8, 8, 0])
    );
    // Three players: the bigger share to the side with fewer players, its records present or away (B is away).
    let more = [joined(A, T0), joined(B, T0), joined(ENEMY, T1)];
    assert_eq!(
        took(&[&more, &team_two(&[1, 1, 1], 0), &[left(B)]], &[]),
        ([1, 2, 0], [1, 2, 0])
    );
    // Players level: to the side with fewer buildings that count standing (one of team 1's fell).
    assert_eq!(
        took(&[&sides, &team_two(&[1, 1, 1], 0), &[fell(1)]], &[]),
        ([1, 2, 0], [1, 2, 0])
    );
    // Level on both, team 1's building that does not count down: the coin's side, the lower id here.
    assert_eq!(
        took(&[&sides, &team_two(&[1, 1, 1], 0), &[fell(7)]], &[]),
        ([2, 1, 0], [2, 1, 0])
    );
    // A player with no squad counts one: a squad of two and two such players share 2 and 2, so no side is bigger.
    let fewer = [joined(A, T0), joined(ENEMY, T1), joined(B, T1)];
    assert_eq!(
        took(&[&fewer, &team_two(&[2], 2)], &[]),
        ([2, 2, 0], [2, 2, 0])
    );
    // Fewer players before fewer buildings: team 0 has fewer players, team 1 fewer buildings (one of its fell), and the
    // bigger share goes to team 0.
    assert_eq!(
        took(&[&fewer, &team_two(&[1, 1, 1], 0), &[fell(1)]], &[]),
        ([2, 1, 0], [2, 1, 0])
    );
    // The sharing is fixed when the window opens, at the end of the knock-out's step: two newcomers to team 0 inside
    // it, which then has more players than team 1, move no share.
    assert_eq!(
        took(
            &[&sides, &team_two(&[1, 1, 1], 0)],
            &[joined(B, T0), joined(C, T0)]
        ),
        ([2, 1, 0], [2, 1, 0])
    );
    // ... and after the joins of the knock-out's own step: the same two newcomers in that step send the bigger share
    // to team 1.
    let mut game = Game::new();
    game.go(&sides);
    game.go(&team_two(&[1, 1, 1], 0));
    assert_eq!(
        game.go(&[fell(2), fell(5), joined(B, T0), joined(C, T0)]),
        [out(T2)]
    );
    assert_eq!(game.rules.split.expect("a window").places, [1, 2, 0]);
}

/// His SPLIT-TIE (b) of 2026-12-07 ("A seeded coin flip decides the odd squad: yes."): the coin is drawn from the match
/// seed when the match is set up, on the split coin's own stream (`SplitCoin::from_seed`), and with players and
/// buildings level it gives the bigger share to the lower team id on false, the higher on true (a default; the
/// alternative, the other way round). Seed 0 gives true, which pins the stream on the published keystream (rng.rs's
/// TC3: key 0 on stream id 1, its first word 0xb34b8f2b, the top bit set); seed 3 gives false.
#[test]
fn a_level_tie_goes_to_the_side_the_match_seeds_coin_names() {
    let coin = |seed: u8| SplitCoin::from_seed(&[seed; SEED_BYTES]);
    assert_eq!(
        (coin(0), coin(3)),
        (SplitCoin::fixed(true), SplitCoin::fixed(false))
    );
    for (seed, places) in [(0, [1, 2, 0]), (3, [2, 1, 0])] {
        let setup = MatchSetup {
            split_coin: coin(seed),
            ..THREE
        };
        let mut game = Game::on(&setup, no_silo());
        game.go(&[joined(A, T0), joined(ENEMY, T1)]);
        game.go(&team_two(&[1, 1, 1], 0));
        assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
        assert_eq!(game.rules.split.expect("a window").places, places);
    }
}

/// His LEADER-PICKS (a) of 2026-12-07 with his addition, "only from the open slots, so a full side can't be picked"
/// (part 2b): a squad of 2 and a player with no squad share 2 and 1, so only the side of 2 can take the squad with the
/// sharing still reachable. Its leader's pick of the other side is refused SideFull, naming him and his own team; it
/// reserves nothing and is not his activity (the match as if he sent nothing). His pick of the side of 2 a step later
/// is taken, and with no leader left on team 2 the game places the player with no squad in that step (his PICK-WAIT
/// (b)). The coin decides which side takes 2. His two picks in one step, in either order, are judged in team order
/// (reading (d)): the first refused SideFull leaves the other to be judged; the first taken leaves the other its
/// squad's side reserved (Placed). Refused in the window's last step, his squad is the game's to place in that step,
/// on the side that can take it.
#[test]
fn a_leader_may_pick_only_a_side_that_can_take_his_squad() {
    let leader = PlayerId(100);
    let knocked_out = |higher: bool| {
        let setup = MatchSetup {
            split_coin: SplitCoin::fixed(higher),
            ..THREE
        };
        let mut game = Game::on(&setup, no_silo());
        game.go(&[joined(A, T0), joined(ENEMY, T1)]);
        game.go(&team_two(&[2], 1));
        assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
        game
    };
    for (higher, places, full, to) in [(false, [2, 1, 0], T1, T0), (true, [1, 2, 0], T0, T1)] {
        let mut game = knocked_out(higher);
        assert_eq!(game.rules.split.expect("a window").places, places);
        assert_eq!(fits(&game, SquadId(1)), Some([to == T0, to == T1]));
        let wrong = pick(leader, full);
        assert_eq!(
            game.unchanged(&[wrong]),
            [turned(leader, T2, wrong, MatchRefusal::SideFull)]
        );
        let placed = [
            sent(Placed::Squad(SquadId(1)), T2, to),
            sent(Placed::Alone(PlayerId(200)), T2, full),
        ];
        assert_eq!(game.go(&[pick(leader, to)]), placed);
        assert_eq!(game.rules.split, None);
        // Both picks in one step: team 0's is judged first. With team 0 full it is refused SideFull and team 1's is
        // taken; with team 1 full, team 0's is taken and team 1's finds the squad's side reserved.
        let why = if full == T0 {
            MatchRefusal::SideFull
        } else {
            MatchRefusal::Placed
        };
        for both in [[wrong, pick(leader, to)], [pick(leader, to), wrong]] {
            let mut game = knocked_out(higher);
            let mut told = game.go(&both);
            assert_eq!(told.remove(0), turned(leader, T2, wrong, why));
            assert_eq!(told, placed);
        }
        // Refused in the window's last step (the knock-out's was step 2), his squad goes where it fits in that step.
        let mut game = knocked_out(higher);
        let (told, given) = game.until(2 + WINDOW);
        assert!(told.is_empty() && given.is_empty(), "{told:?}, {given:?}");
        let mut told = game.go(&[wrong]);
        assert_eq!(
            told.remove(0),
            turned(leader, T2, wrong, MatchRefusal::SideFull)
        );
        assert_eq!(told, placed);
        assert_eq!(game.rules.split, None);
    }
}

/// The game's order at the window's end (condition 3's pick, a default): the most members first, present or away, then
/// a squad before a player with no squad, then the lower id; each to a side where the sharing stays reachable, then
/// more players open, then fewer players at that moment, then the lower id. Squads of 4, 2, 2 and 4 by id go 6 and 6,
/// the squads of 4 first; squads of 4, 4 and 2 and two players with no squad go 6 and 6 too, where 8b-1e's places in
/// squads gave 7 and 5; squads of 4, 4, 3, 3 and 2 go 8 and 8, where more players open first would give 9 and 7.
#[test]
fn the_game_places_the_biggest_squads_first_then_players_with_no_squad() {
    let sides = [joined(A, T0), joined(ENEMY, T1)];
    let (_, _, last) = to_the_end(&[&sides, &team_two(&[4, 2, 2, 4], 0)], &[]);
    assert_eq!(
        said(&last.said),
        [
            sent(Placed::Squad(SquadId(1)), T2, T0),
            sent(Placed::Squad(SquadId(4)), T2, T1),
            sent(Placed::Squad(SquadId(2)), T2, T0),
            sent(Placed::Squad(SquadId(3)), T2, T1)
        ]
    );
    assert_eq!(restarts(&last.events), [3_600, 3_600, 0]);
    // Squads of 4, 4 and 2 and players 200 and 201 with no squad, shared 6 and 6: 4 and 2 to team 0, 4, 1 and 1 to
    // team 1. The second squad of 4 cannot go to team 0, where the first left 2 open; the squad of 2 fills those 2.
    let (_, places, last) = to_the_end(&[&sides, &team_two(&[4, 4, 2], 2)], &[]);
    assert_eq!(places, [6, 6, 0]);
    assert_eq!(
        said(&last.said),
        [
            sent(Placed::Squad(SquadId(1)), T2, T0),
            sent(Placed::Squad(SquadId(2)), T2, T1),
            sent(Placed::Squad(SquadId(3)), T2, T0),
            sent(Placed::Alone(PlayerId(200)), T2, T1),
            sent(Placed::Alone(PlayerId(201)), T2, T1)
        ]
    );
    assert_eq!(restarts(&last.events), [3_600, 3_600, 0]);
    // Squads of 4, 4, 3, 3 and 2, shared 8 and 8: the second squad of 4 fills team 0 although team 1 has more open, as
    // the 3, 3 and 2 left could not make the 4 team 1 would then have open; those three fill team 1.
    let (_, places, last) = to_the_end(&[&sides, &team_two(&[4, 4, 3, 3, 2], 0)], &[]);
    assert_eq!(places, [8, 8, 0]);
    assert_eq!(
        said(&last.said),
        [
            sent(Placed::Squad(SquadId(1)), T2, T0),
            sent(Placed::Squad(SquadId(2)), T2, T0),
            sent(Placed::Squad(SquadId(3)), T2, T1),
            sent(Placed::Squad(SquadId(4)), T2, T1),
            sent(Placed::Squad(SquadId(5)), T2, T1)
        ]
    );
    // Members present or away: squad 2's four, two of them away, go before squad 1's three.
    let away = [left(PlayerId(103)), left(PlayerId(104))];
    let (_, _, last) = to_the_end(&[&sides, &team_two(&[3, 4], 0), &away], &[]);
    assert_eq!(
        said(&last.said),
        [
            sent(Placed::Squad(SquadId(2)), T2, T0),
            sent(Placed::Squad(SquadId(1)), T2, T1)
        ]
    );
    // A squad of one before a player with no squad, and players with no squad by the lower id: squad 9 of player 150,
    // then players 110 and 120.
    let three = [
        member(PlayerId(150), T2, SquadId(9)),
        joined(PlayerId(120), T2),
        joined(PlayerId(110), T2),
    ];
    let (_, _, last) = to_the_end(&[&sides, &three], &[]);
    assert_eq!(
        said(&last.said),
        [
            sent(Placed::Squad(SquadId(9)), T2, T0),
            sent(Placed::Alone(PlayerId(110)), T2, T1),
            sent(Placed::Alone(PlayerId(120)), T2, T0)
        ]
    );
    // Players open level: the side with fewer players at that moment, team 1 here, then the other.
    let more = [joined(A, T0), joined(B, T0), joined(ENEMY, T1)];
    let (_, _, last) = to_the_end(&[&more, &team_two(&[1, 1], 0)], &[]);
    assert_eq!(
        said(&last.said),
        [
            sent(Placed::Squad(SquadId(1)), T2, T1),
            sent(Placed::Squad(SquadId(2)), T2, T0)
        ]
    );
}

/// The game designer's SPLIT-PICK-GAP probe on the runs' units (the advisor agent's condition 6 of 2026-12-10), under
/// his "Picks may leave sides uneven: no. The equal split comes first.": squads of 4 and 4 that humans lead, a squad of
/// two bots and two players with no squad, the sides level, share 6 and 6. Whichever side both leaders pick in one
/// step, for its last places, the lower leader id's squad takes it and the other's pick is refused SideFull (his
/// LEADER-PICKS (a), part 2b); its leader picks no more, and the game places his squad on the other side when the
/// window ends, with the rest: 6 and 6, where 8b-1f's places in squads gave 9 and 3 when both picked the side with
/// three places, and 4 and 8 when both picked the other.
#[test]
fn the_runs_units_end_6_and_6_whichever_side_both_leaders_pick() {
    let mut units = team_two(&[4, 4], 2);
    units.extend([bot(BOT, T2, SquadId(3)), bot(BOT2, T2, SquadId(3))]);
    for (side, other) in [(T0, T1), (T1, T0)] {
        let mut game = Game::new();
        game.go(&[joined(A, T0), joined(ENEMY, T1)]);
        game.go(&units);
        let fell_at = game.rules.tick();
        assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
        assert_eq!(game.rules.split.expect("a window").places, [6, 6, 0]);
        let late = pick(PlayerId(104), side);
        let picked = game.step(&[late, pick(PlayerId(100), side)], &[]);
        assert_eq!(
            said(&picked.said),
            [
                turned(PlayerId(104), T2, late, MatchRefusal::SideFull),
                sent(Placed::Squad(SquadId(1)), T2, side)
            ]
        );
        assert_eq!(fits(&game, SquadId(2)), Some([side == T1, side == T0]));
        let (told, given) = game.until(fell_at + WINDOW);
        assert!(told.is_empty() && given.is_empty(), "{told:?}, {given:?}");
        let last = game.step(&[], &[]);
        assert_eq!(
            said(&last.said)[0],
            sent(Placed::Squad(SquadId(2)), T2, other)
        );
        let mut took = [0; 3];
        for input in picked.handed.iter().chain(&last.handed) {
            if let Input::PlayerMoved { team, .. } = input {
                took[usize::from(team.0)] += 1;
            }
        }
        assert_eq!(took, [6, 6, 0], "{side:?}");
        assert_eq!(game.rules.split, None);
    }
}

/// A moved squad keeps its id and takes its new team's next number, counted before the move (8b-1d's RR-1); a team's
/// numbers are never reused, and a squad made there later takes the next.
#[test]
fn a_moved_squad_keeps_its_id_and_takes_its_new_teams_next_number() {
    let mut game = Game::new();
    // Team 0's squads 3 and 5 are its numbers 0 and 1; team 1 has three players, no squad; team 2's squad 7 is its 0.
    game.go(&[
        member(A, T0, SquadId(3)),
        member(B, T0, SquadId(5)),
        joined(ENEMY, T1),
        joined(C, T1),
        joined(D, T1),
        member(X, T2, S),
    ]);
    assert_eq!((game.squad(S).team(), game.squad(S).name()), (T2, 0));
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    game.until(1 + WINDOW);
    // Its one player is the bigger share, team 0's, which has fewer players, and it takes number 2 there.
    assert_eq!(game.go(&[]), [sent(Placed::Squad(S), T2, T0)]);
    let squad = game.squad(S);
    assert_eq!(
        (squad.team(), squad.name(), squad.leader()),
        (T0, 2, Some(X))
    );
    assert_eq!(game.members(S), [X]);
    // Its view, on its new team, is still its members' to see.
    assert_eq!(
        game.rules.squad(&game.table, S).map(|seen| seen.visibility),
        Some(Visibility::Squad(S))
    );
    // A squad made on team 0 later, its id below 7, takes number 3; team 1's first takes 0.
    game.go(&[
        member(NEW, T0, SquadId(1)),
        member(PlayerId(71), T1, SquadId(2)),
    ]);
    let names = [1, 2, 3, 5, 7].map(|id| {
        let squad = game.squad(SquadId(id));
        (squad.team(), squad.name())
    });
    assert_eq!(names, [(T0, 3), (T1, 0), (T0, 0), (T0, 1), (T0, 2)]);
}

/// A second knock-out inside the window ends the match at the end check, before the placement point, the window's last
/// step included: nobody moves, then or after, so nobody goes to a team that fell, and the unplaced end on the team
/// that fell first (2j).
#[test]
fn a_second_knock_out_inside_the_window_ends_the_match_and_moves_nobody() {
    for after in [200, WINDOW] {
        let mut game = Game::new();
        game.go(&[
            joined(A, T0),
            joined(ENEMY, T1),
            member(X, T2, S),
            joined(NEW, T2),
        ]);
        assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
        game.until(1 + after);
        let tick = game.step(&[fell(1), fell(4)], &[]);
        assert_eq!(said(&tick.said), [out(T1), won(T0)], "{after}");
        assert_eq!(tick.handed, [Input::TeamOut { team: T1 }], "{after}");
        assert_eq!(
            game.result(),
            Some((1 + after, Some(T0), Ending::LastStanding { winner: T0 })),
            "{after}"
        );
        let (told, given) = game.until(1 + 2 * WINDOW);
        assert!(told.is_empty() && given.is_empty(), "{after}");
        assert_eq!(
            game.teams(),
            [(A, T0, T0), (ENEMY, T1, T1), (X, T2, T2), (NEW, T2, T2)],
            "{after}"
        );
    }
}

/// The time-out inside the window ends the match with nobody moved: the showdown lists the two sides, and team 2's
/// players end on it. A window that ends in the time-out's step places first, then the match ends, and 1g reads the
/// credits through the step before, so the moved players' 600s are not among them.
#[test]
fn the_time_out_inside_the_window_ends_the_match_with_nobody_moved() {
    // Team 0 has two players and team 1 one, so on credits team 0 leads, 600 to 300. X leads a squad of team 2 and
    // never picks, so its window waits on him (his PICK-WAIT (b)).
    let joins = [
        joined(A, T0),
        joined(B, T0),
        joined(ENEMY, T1),
        member(X, T2, S),
    ];
    let even = |showdown: &Showdown| {
        assert_eq!(
            whole(showdown),
            (
                [Some((2, 0, 600)), Some((2, 0, 300)), None],
                [
                    Some([true, true, false]),
                    Some([true, true, false]),
                    Some([true, false, false])
                ],
                Outcome::Won {
                    team: T0,
                    by: Clash::Earned
                }
            )
        );
    };
    // The limit 200 steps into the window.
    let mut game = Game::new();
    game.table = limited(Some(201 * UNITS_PER_TICK));
    game.go(&joins);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    let (told, given) = game.until(201);
    assert!(told.is_empty() && given.is_empty(), "{told:?}, {given:?}");
    let events = game.go(&[]);
    let [
        MatchEvent::Ended {
            ending: Ending::TimeOut(showdown),
        },
    ] = events.as_slice()
    else {
        panic!("{events:?}");
    };
    even(showdown);
    let (told, given) = game.until(1 + 2 * WINDOW);
    assert!(told.is_empty() && given.is_empty(), "{told:?}, {given:?}");
    assert!(game.teams().contains(&(X, T2, T2)));
    // A window of 150 units from step 1 and a limit of 300 units both come due in step 3: X's squad goes to team 1,
    // which has fewer players, then the match ends on the credits through step 2, X's 600 not among them.
    let mut game = Game::new();
    game.table = MatchTuning {
        pick_window: 150,
        time_limit: Some(3 * UNITS_PER_TICK),
        ..MatchTuning::PLACEHOLDER
    }
    .check()
    .expect("a table that passes");
    game.go(&joins);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    assert!(game.go(&[]).is_empty());
    let tick = game.step(&[], &[]);
    let events = said(&tick.said);
    let [
        placed,
        MatchEvent::Ended {
            ending: Ending::TimeOut(showdown),
        },
    ] = events.as_slice()
    else {
        panic!("{events:?}");
    };
    assert_eq!(*placed, sent(Placed::Squad(S), T2, T1));
    assert_eq!(tick.handed, [moved(X, T1)]);
    even(showdown);
    // The live earned view, a step ahead of what 1g read, holds X's 600.
    assert_eq!(
        game.rules.earned(&game.meter, T1),
        seen(Visibility::Public, 900)
    );
}

/// One rule for a rejoin in a move's tick (EA-8): the moves come after the tick's inputs, so his rejoin names his old
/// team, the only one the room knows yet, and is taken; he moves with his squad, and the join handed on names his new
/// team, which the economy takes after his move. Naming the side in that tick, he is refused (OtherTeam).
#[test]
fn a_rejoin_in_a_moves_tick_names_his_old_team_and_he_moves_with_his_squad() {
    let y = PlayerId(61);
    let start = || {
        let mut game = Game::new();
        game.go(&[
            joined(A, T0),
            joined(ENEMY, T1),
            member(X, T2, S),
            member(y, T2, S),
        ]);
        game.go(&[left(y)]);
        assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
        game.until(2 + WINDOW);
        game
    };
    let mut game = start();
    let tick = game.step(&[joined(y, T2)], &[]);
    assert_eq!(said(&tick.said), [sent(Placed::Squad(S), T2, T0)]);
    assert_eq!(
        tick.handed,
        [
            moved(X, T0),
            moved(y, T0),
            Input::Joined {
                player: y,
                team: T0
            }
        ]
    );
    assert!(game.present(y));
    assert_eq!(game.teams()[3], (y, T2, T0));
    // Naming the side: his record is still on team 2 when his join applies, so it is refused, and he moves away.
    let mut game = start();
    let side = joined(y, T0);
    let tick = game.step(&[side], &[]);
    assert_eq!(
        said(&tick.said),
        [
            refused(side, MatchRefusal::OtherTeam),
            sent(Placed::Squad(S), T2, T0)
        ]
    );
    assert_eq!(tick.handed, [moved(X, T0), moved(y, T0)]);
    assert!(!game.present(y));
    // In the next tick that join is taken.
    assert!(game.go(&[side]).is_empty());
    assert!(game.present(y));
}

/// A new player joins a moved squad on its new team while it has room, and never the team that fell (TeamIsOut,
/// 8b-1b). In the move's own tick his join naming the squad on its new team is ignored, as the room's error: the squad
/// is still on team 2 when the join applies (SquadOtherTeam, a default); in the next tick it is taken.
#[test]
fn a_new_player_joins_a_moved_squad_on_its_new_team_and_never_the_out_team() {
    let mut game = Game::new();
    game.go(&[joined(A, T0), joined(ENEMY, T1), member(X, T2, S)]);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    for join in [member(NEW, T2, S), joined(NEW, T2)] {
        assert_eq!(game.go(&[join]), [refused(join, MatchRefusal::TeamIsOut)]);
    }
    game.until(1 + WINDOW);
    let join = member(NEW, T0, S);
    let tick = game.step(&[join], &[]);
    assert_eq!(
        said(&tick.said),
        [
            ignored(join, MatchRefusal::SquadOtherTeam),
            sent(Placed::Squad(S), T2, T0)
        ]
    );
    assert_eq!(tick.handed, [moved(X, T0)]);
    let tick = game.step(&[join], &[]);
    assert!(said(&tick.said).is_empty());
    assert_eq!(
        tick.handed,
        [Input::Joined {
            player: NEW,
            team: T0
        }]
    );
    assert_eq!(game.members(S), [X, NEW]);
    // After the move a new player's join to team 2 is still refused, its squad named or not.
    let late = member(PlayerId(71), T2, S);
    assert_eq!(game.go(&[late]), [refused(late, MatchRefusal::TeamIsOut)]);
}

// ---- the leaders' picks (8b-1f) -------------------------------------------------------------------------------------

/// A side's pick, by a squad leader of the team that fell.
const fn pick(player: PlayerId, team: TeamId) -> MatchInput {
    MatchInput::SidePick { player, team }
}

/// A side on the pop-up: the team, its places, those taken and those open.
type Side = (TeamId, u8, u8, u8);

/// The pop-up as its accessors give it: the team that fell, each side, and the seconds left; each side's places taken
/// never above its places, and those open the rest. Read for squad 7 (these are the same for any squad). None: no
/// window open, or a result stands.
fn pop_up(game: &Game) -> Option<(TeamId, [Side; 2], u64)> {
    let view = game.rules.split_view(&game.table, S)?.value;
    let sides = view.sides().map(|side| {
        let (places, taken, open) = (view.places(side), view.taken(side), view.open(side));
        let (Some(places), Some(taken), Some(open)) = (places, taken, open) else {
            panic!("{side:?}: a side");
        };
        assert!(taken <= places, "{side:?}: {taken} of {places} taken");
        assert_eq!(open, places - taken, "{side:?}");
        (side, places, taken, open)
    });
    for team in [view.out(), TeamId(3)] {
        assert_eq!(
            (view.places(team), view.taken(team), view.open(team)),
            (None, None, None),
            "{team:?}"
        );
    }
    Some((view.out(), sides, view.seconds_left()))
}

/// Whether each side, by team id, can take `squad` on the pop-up read for it (part 2b's per-squad view). None: no
/// window open, or a result stands.
fn fits(game: &Game, squad: SquadId) -> Option<[bool; 2]> {
    let view = game.rules.split_view(&game.table, squad)?.value;
    for team in [view.out(), TeamId(3)] {
        assert_eq!(view.fits(team), None, "{team:?}");
    }
    Some(view.sides().map(|side| view.fits(side).expect("a side")))
}

/// Two more players of team 2, with no squad.
const MORE: [PlayerId; 2] = [PlayerId(64), PlayerId(65)];

/// Team 2: squad 7 of X, who leads, Y and a bot; squad 9 of W, who leads it and never picks, so the window waits on
/// him (his PICK-WAIT (b)); and `MORE` with no squad; beside A on team 0 and ENEMY on team 1. With `away`, Y leaves.
/// Team 2 falls in step 2 and shares its six players 3 and 3, so either side can take squad 7.
fn two_places(away: bool) -> (Game, PlayerId, PlayerId) {
    let (y, w) = (PlayerId(61), PlayerId(63));
    let mut game = Game::new();
    game.go(&[
        joined(A, T0),
        joined(ENEMY, T1),
        member(X, T2, S),
        member(y, T2, S),
        bot(BOT, T2, S),
        member(w, T2, S2),
        joined(MORE[0], T2),
        joined(MORE[1], T2),
    ]);
    let leave = if away { vec![left(y)] } else { Vec::new() };
    game.go(&leave);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    assert_eq!(game.rules.split.expect("a window").places, [3, 3, 0]);
    (game, y, w)
}

/// The game placing W's squad and `MORE`, all three to `side`.
fn the_rest_to(side: TeamId) -> [MatchEvent; 3] {
    [
        sent(Placed::Squad(S2), T2, side),
        sent(Placed::Alone(MORE[0]), T2, side),
        sent(Placed::Alone(MORE[1]), T2, side),
    ]
}

/// His 1c ("Each squad leader picks a side on a quick pop-up") and 2c ("Leaders pick first come, first served"): a
/// leader of the team that fell picks a side while the window is open, and his squad moves at that tick's placement
/// point, its away members and bots with it, each handed to the economy as moved and restarting there; while a leader
/// is left on the team that fell (here W, who never picks) the window stays open for what is left, which the game
/// places when it ends, and when none is, in that tick (his PICK-WAIT (b)). A pick in the window's last tick moves
/// before the game places the rest. A pick taken counts as his activity before the AFK check reads it (a default). A
/// squad left on the team that fell keeps its number when one below it moves off.
#[test]
fn a_leader_picks_a_side_and_his_squad_moves_in_that_tick() {
    // In step 3, the window's first, X picks team 1: his squad moves in that step, Y away and the bot too.
    let (mut game, y, w) = two_places(true);
    let tick = game.step(&[pick(X, T1)], &[]);
    assert_eq!(said(&tick.said), [sent(Placed::Squad(S), T2, T1)]);
    assert_eq!(tick.handed, [moved(X, T1), moved(y, T1), moved(BOT, T1)]);
    assert_eq!(restarts(&tick.events), [0, 1_800, 0]);
    let squad = game.squad(S);
    assert_eq!(
        (squad.team(), squad.name(), squad.leader()),
        (T1, 0, Some(X))
    );
    assert!(!game.present(y));
    assert_eq!(
        pop_up(&game),
        Some((T2, [(T0, 3, 0, 3), (T1, 3, 3, 0)], 15))
    );
    // W's squad and the two others are left, W leading it: the game places them on team 0, the side with players open,
    // when the window ends in step 452.
    let (told, given) = game.until(2 + WINDOW);
    assert!(told.is_empty() && given.is_empty(), "{told:?}, {given:?}");
    let tick = game.step(&[], &[]);
    assert_eq!(said(&tick.said), the_rest_to(T0));
    assert_eq!(
        tick.handed,
        [moved(w, T0), moved(MORE[0], T0), moved(MORE[1], T0)]
    );
    assert_eq!(game.rules.split, None);
    assert_eq!(
        game.teams(),
        [
            (A, T0, T0),
            (ENEMY, T1, T1),
            (X, T2, T1),
            (y, T2, T1),
            (w, T2, T0),
            (MORE[0], T2, T0),
            (MORE[1], T2, T0),
            (BOT, T2, T1)
        ]
    );
    // X's pick in the window's last step moves first: the game, which would send the squad to team 0 (players open
    // and players level: the lower id), then places the three others on team 0, the side with players open.
    let (mut game, _, _) = two_places(true);
    game.until(2 + WINDOW);
    let mut twin = game.clone();
    let mut alone = twin.go(&[]);
    assert_eq!(alone.remove(0), sent(Placed::Squad(S), T2, T0));
    assert_eq!(alone, the_rest_to(T1));
    let mut picked = game.go(&[pick(X, T1)]);
    assert_eq!(picked.remove(0), sent(Placed::Squad(S), T2, T1));
    assert_eq!(picked, the_rest_to(T0));
    // X idles from his join while Y moves in the fall's step; in the next step the AFK check would pass the role to Y
    // (the twin), but X's pick in it counts as his activity, and he keeps it. Shared 2 and 2: either side can take the
    // squad. No leader is left then, so the game places W and player 64 in that step (his PICK-WAIT (b)).
    let mut game = Game::new();
    game.table = afk(150);
    game.go(&[
        joined(A, T0),
        joined(ENEMY, T1),
        member(X, T2, S),
        member(y, T2, S),
        joined(w, T2),
        joined(MORE[0], T2),
    ]);
    assert_eq!(game.go(&[fell(2), fell(5), act(y)]), [out(T2)]);
    let mut twin = game.clone();
    assert_eq!(twin.go(&[]), [led(S, Some(y), LeaderWhy::Afk)]);
    assert_eq!(
        game.go(&[pick(X, T1)]),
        [
            sent(Placed::Squad(S), T2, T1),
            sent(Placed::Alone(w), T2, T0),
            sent(Placed::Alone(MORE[0]), T2, T0)
        ]
    );
    assert_eq!(game.leader(S), Some(X));
    // Squad 2, number 0 on team 2, moves at player 100's pick; squad 1, still on team 2, keeps its number 1.
    let mut game = three_places();
    assert_eq!(
        (game.squad(SquadId(2)).name(), game.squad(SquadId(1)).name()),
        (0, 1)
    );
    assert_eq!(
        game.go(&[pick(PlayerId(100), T1)]),
        [sent(Placed::Squad(SquadId(2)), T2, T1)]
    );
    assert_eq!(
        (game.squad(SquadId(1)).team(), game.squad(SquadId(1)).name()),
        (T2, 1)
    );
}

/// Team 2: squad 1 led by player 101 and squad 2 led by player 100 (squad ids inverse to leader ids), and player 200
/// with no squad, beside A on team 0 and ENEMY on team 1. Team 2 falls in step 1 and shares its three players 2 and 1,
/// the bigger to team 0 (players and buildings level: the coin's side, the lower id here).
fn three_places() -> Game {
    let mut game = Game::new();
    game.go(&[
        joined(A, T0),
        joined(ENEMY, T1),
        member(PlayerId(101), T2, SquadId(1)),
        member(PlayerId(100), T2, SquadId(2)),
        joined(PlayerId(200), T2),
    ]);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    assert_eq!(game.rules.split.expect("a window").places, [2, 1, 0]);
    game
}

/// 2c's "Leaders pick first come, first served until a side is full", with his LEADER-PICKS (a) of 2026-12-07, "only
/// from the open slots, so a full side can't be picked" (part 2b): a pick for a side that cannot take his squad with
/// the sharing still reachable is refused SideFull and his squad stays, whether the side filled in an earlier tick or
/// earlier in the same one, and also where the side has players open. In a tick, the picks apply by the lower leader
/// id first, so of two for a side's last place the lower leader id takes it, whatever order they arrive in; the squads
/// picked in a tick move in squad id order, each taking its side's next free number (defaults). The pop-up read for a
/// squad tells which sides can take it (part 2b's per-squad view).
#[test]
fn picks_are_first_come_first_served_until_a_side_is_full() {
    let (low, high) = (PlayerId(100), PlayerId(101));
    // Both pick team 1's one place in one step, in either order: player 100 takes it, and player 101's pick is refused
    // SideFull; squad 1 stays, and its pop-up shows team 0 only can take it.
    let mut game = three_places();
    assert_eq!(fits(&game, SquadId(1)), Some([true, true]));
    let mut other = game.clone();
    let tick = game.step(&[pick(high, T1), pick(low, T1)], &[]);
    let twin = other.step(&[pick(low, T1), pick(high, T1)], &[]);
    assert_eq!(tick, twin);
    assert_eq!(game.rules, other.rules);
    assert_eq!(
        said(&tick.said),
        [
            turned(high, T2, pick(high, T1), MatchRefusal::SideFull),
            sent(Placed::Squad(SquadId(2)), T2, T1)
        ]
    );
    assert_eq!(tick.handed, [moved(low, T1)]);
    assert_eq!(
        (game.squad(SquadId(1)).team(), game.squad(SquadId(2)).team()),
        (T2, T1)
    );
    assert_eq!(
        pop_up(&game),
        Some((T2, [(T0, 2, 0, 2), (T1, 1, 1, 0)], 15))
    );
    assert_eq!(fits(&game, SquadId(1)), Some([true, false]));
    assert_eq!(fits(&game, SquadId(2)), Some([false, false]));
    // Player 101 picks no more and still leads squad 1, so the window waits; at its end the game places squad 1 and
    // player 200 on team 0 (the knock-out's was step 1).
    let (told, given) = game.until(1 + WINDOW);
    assert!(told.is_empty() && given.is_empty(), "{told:?}, {given:?}");
    assert_eq!(
        game.go(&[]),
        [
            sent(Placed::Squad(SquadId(1)), T2, T0),
            sent(Placed::Alone(PlayerId(200)), T2, T0)
        ]
    );
    // Team 1 filled in an earlier step: player 100's pick for it is refused, as if he sent nothing.
    let mut game = three_places();
    assert_eq!(
        game.go(&[pick(high, T1)]),
        [sent(Placed::Squad(SquadId(1)), T2, T1)]
    );
    let late = pick(low, T1);
    assert_eq!(
        game.unchanged(&[late]),
        [turned(low, T2, late, MatchRefusal::SideFull)]
    );
    assert_eq!(
        pop_up(&game),
        Some((T2, [(T0, 2, 0, 2), (T1, 1, 1, 0)], 15))
    );
    // Both pick team 0's two places in one step: both go there, squad 1 first, so it takes team 0's number 0 and
    // squad 2 the number 1, where the input order would give squad 2 the first. No leader is left, so the game places
    // player 200 on team 1 in that step (his PICK-WAIT (b)), and the window closes.
    let mut game = three_places();
    assert_eq!(
        game.go(&[pick(high, T0), pick(low, T0)]),
        [
            sent(Placed::Squad(SquadId(1)), T2, T0),
            sent(Placed::Squad(SquadId(2)), T2, T0),
            sent(Placed::Alone(PlayerId(200)), T2, T1)
        ]
    );
    assert_eq!(
        (game.squad(SquadId(1)).name(), game.squad(SquadId(2)).name()),
        (0, 1)
    );
    assert_eq!(pop_up(&game), None);
    // Players open are not enough: squads of 2, 2, 3 and 3 (leaders 100, 102, 104 and 107) share 5 and 5. Once squad 1
    // took team 1, squad 2's pick for it meets 3 open there, which would leave 1 that the squads of 3 cannot fill: it
    // is refused, and the pop-up read for squad 2 shows team 1 cannot take it, while the squads of 3 see both sides.
    let mut game = Game::new();
    game.go(&[joined(A, T0), joined(ENEMY, T1)]);
    game.go(&team_two(&[2, 2, 3, 3], 0));
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    assert_eq!(
        game.go(&[pick(low, T1)]),
        [sent(Placed::Squad(SquadId(1)), T2, T1)]
    );
    assert_eq!(
        pop_up(&game),
        Some((T2, [(T0, 5, 0, 5), (T1, 5, 2, 3)], 15))
    );
    let seen = [1, 2, 3, 4, 5].map(|id| fits(&game, SquadId(id)));
    assert_eq!(
        seen,
        [
            Some([false, false]),
            Some([true, false]),
            Some([true, true]),
            Some([true, true]),
            Some([false, false])
        ]
    );
    let full = pick(PlayerId(102), T1);
    assert_eq!(
        game.unchanged(&[full]),
        [turned(PlayerId(102), T2, full, MatchRefusal::SideFull)]
    );
}

/// Who may pick, a partition (a default): the leader of a squad still on the team that fell whose side is not reserved,
/// naming a side in play, is taken; the leader of a squad still on it with its side reserved in the tick, or moved off
/// it while his own first team is the team that fell, is refused Placed; every other sender is refused NotLeader. The
/// checks run in the order the rule names, and each refusal names the sender and his own team and changes nothing.
#[test]
fn only_the_leader_of_a_squad_still_to_place_may_pick() {
    let (y, w) = (PlayerId(61), PlayerId(63));
    let mut game = Game::new();
    // Team 0: A, who leads squad 9, and B, who leaves; team 1: ENEMY; team 2: squad 7 of X, who leads, and Y, squad 8
    // of W, who leads it and never picks, so the window waits on him (his PICK-WAIT (b)), and player 64 with no squad,
    // shared 2 and 2, so either side can take squad 7.
    game.go(&[
        member(A, T0, S2),
        joined(B, T0),
        joined(ENEMY, T1),
        member(X, T2, S),
        member(y, T2, S),
        member(w, T2, SquadId(8)),
        joined(MORE[0], T2),
    ]);
    game.go(&[left(B)]);
    // Before a window: an unknown sender or team is ignored, any other pick refused NoWindow, a member's too.
    let (stranger, nowhere) = (pick(NEW, T0), pick(X, TeamId(3)));
    assert_eq!(
        game.unchanged(&[stranger]),
        [ignored(stranger, MatchRefusal::NotInMatch)]
    );
    assert_eq!(
        game.unchanged(&[nowhere]),
        [ignored(nowhere, MatchRefusal::UnknownTeam)]
    );
    for (player, team) in [(X, T2), (y, T2)] {
        let early = pick(player, T0);
        assert_eq!(
            game.unchanged(&[early]),
            [turned(player, team, early, MatchRefusal::NoWindow)]
        );
    }
    // In the knock-out's own step there is none yet: the window opens at the step's end.
    let (early, fell_at) = (pick(X, T0), game.rules.tick());
    assert_eq!(
        game.go(&[fell(2), fell(5), early]),
        [out(T2), turned(X, T2, early, MatchRefusal::NoWindow)]
    );
    assert_eq!(game.rules.split.expect("a window").places, [2, 2, 0]);
    // In the window: a member, a player with no squad, a side's player and a side's squad leader are refused
    // NotLeader; X naming the team that fell is refused TeamIsOut; a team the match does not have, or a sender away,
    // is ignored.
    for (player, team) in [(y, T2), (MORE[0], T2), (ENEMY, T1), (A, T0)] {
        let input = pick(player, T1);
        assert_eq!(
            game.unchanged(&[input]),
            [turned(player, team, input, MatchRefusal::NotLeader)]
        );
    }
    let fallen = pick(X, T2);
    assert_eq!(
        game.unchanged(&[fallen]),
        [turned(X, T2, fallen, MatchRefusal::TeamIsOut)]
    );
    for input in [pick(X, TeamId(3)), pick(X, TeamId(255))] {
        assert_eq!(
            game.unchanged(&[input]),
            [ignored(input, MatchRefusal::UnknownTeam)]
        );
    }
    let gone = pick(B, T1);
    assert_eq!(game.unchanged(&[gone]), [ignored(gone, MatchRefusal::Away)]);
    // Two picks by X in one step, team 1's first: the one first in team order stands and his squad goes to team 0;
    // the other finds its side reserved (Placed).
    let (second, first) = (pick(X, T1), pick(X, T0));
    assert_eq!(
        game.go(&[second, first]),
        [
            turned(X, T2, second, MatchRefusal::Placed),
            sent(Placed::Squad(S), T2, T0)
        ]
    );
    // W keeps the window open. X picks again a step after the move, a side or the team that fell: Placed, from team 0.
    for input in [pick(X, T1), pick(X, T2)] {
        assert_eq!(
            game.unchanged(&[input]),
            [turned(X, T0, input, MatchRefusal::Placed)]
        );
    }
    // Y, whose first team is team 2, leads the moved squad after X's hand-over: Placed.
    assert_eq!(
        game.go(&[hand(X, y)]),
        [led(S, Some(y), LeaderWhy::HandedOver)]
    );
    let again = pick(y, T1);
    assert_eq!(
        game.unchanged(&[again]),
        [turned(y, T0, again, MatchRefusal::Placed)]
    );
    // A newcomer to the moved squad on team 0 who comes to lead it: NotLeader (his first team is team 0).
    game.go(&[member(NEW, T0, S)]);
    assert_eq!(
        game.go(&[hand(y, NEW)]),
        [led(S, Some(NEW), LeaderWhy::HandedOver)]
    );
    let late = pick(NEW, T1);
    assert_eq!(
        game.unchanged(&[late]),
        [turned(NEW, T0, late, MatchRefusal::NotLeader)]
    );
    // After the window closes, NoWindow comes first; after the end, every pick is ignored.
    game.until(fell_at + WINDOW + 1);
    assert_eq!(game.rules.split, None);
    let closed = pick(NEW, T1);
    assert_eq!(
        game.unchanged(&[closed]),
        [turned(NEW, T0, closed, MatchRefusal::NoWindow)]
    );
    assert_eq!(game.go(&[fell(1), fell(4)]), [out(T1), won(T0)]);
    let over = pick(NEW, T1);
    assert_eq!(
        game.unchanged(&[over]),
        [ignored(over, MatchRefusal::MatchOver)]
    );
    // A side that fell earlier in the tick is out too: TeamIsOut, and the match ends with nobody moved.
    let (mut game, _, _) = two_places(false);
    let late = pick(X, T1);
    let tick = game.step(&[fell(1), fell(4), late], &[]);
    assert_eq!(
        said(&tick.said),
        [
            out(T1),
            turned(X, T2, late, MatchRefusal::TeamIsOut),
            won(T0)
        ]
    );
    assert_eq!(tick.handed, [Input::TeamOut { team: T1 }]);
}

/// A leader who leaves inside the window hands the role on at once to the next human (8b-1d), who may pick: a leave,
/// a hand-over and an ask-back apply before the tick's picks. His own pick in a leave's tick is ignored (Away), and in
/// a hand-over's tick refused (NotLeader). With no human left the game leads, and with no leader left on the team that
/// fell it places the squad in that tick (his PICK-WAIT (b)).
#[test]
fn a_leader_who_leaves_inside_the_window_passes_the_pick_on() {
    let (mut game, y, _) = two_places(false);
    let (gone, kept) = (pick(X, T1), pick(y, T0));
    let tick = game.step(&[gone, kept, left(X)], &[]);
    assert_eq!(
        said(&tick.said),
        [
            led(S, Some(y), LeaderWhy::Left),
            ignored(gone, MatchRefusal::Away),
            sent(Placed::Squad(S), T2, T0)
        ]
    );
    assert_eq!(
        tick.handed,
        [
            Input::Left { player: X },
            moved(X, T0),
            moved(y, T0),
            moved(BOT, T0)
        ]
    );
    let (mut game, y, _) = two_places(false);
    let (late, taken) = (pick(X, T0), pick(y, T1));
    assert_eq!(
        game.go(&[late, taken, hand(X, y)]),
        [
            led(S, Some(y), LeaderWhy::HandedOver),
            turned(X, T2, late, MatchRefusal::NotLeader),
            sent(Placed::Squad(S), T2, T1)
        ]
    );
    // X alone with a bot: when he leaves, the game leads; a bot's pick in that tick is refused, and the game places the
    // squad at once.
    let mut game = Game::new();
    game.go(&[
        joined(A, T0),
        joined(ENEMY, T1),
        member(X, T2, S),
        bot(BOT, T2, S),
    ]);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    let input = pick(BOT, T1);
    assert_eq!(
        game.go(&[left(X), input]),
        [
            led(S, None, LeaderWhy::Left),
            turned(BOT, T2, input, MatchRefusal::NotLeader),
            sent(Placed::Squad(S), T2, T0)
        ]
    );
    assert_eq!(game.rules.split, None);
}

/// Inside the window the AFK rule and the ask-back hold as outside it (his PICK-IDLE (a), as built): a leader idle when
/// the window opens keeps the role and the pick until he has been idle for the AFK time, so on the placeholder's 60 s
/// the game places his squad when the window ends although an active member could have picked. A member who lost the
/// role to AFK asks it back and picks in one step: the ask-back applies first.
#[test]
fn an_idle_leader_keeps_the_pick_and_an_ask_back_takes_it() {
    let (mut game, y, w) = two_places(false);
    for _ in 1..WINDOW {
        assert!(game.go(&[act(y)]).is_empty());
    }
    let input = pick(y, T1);
    let mut last = game.go(&[act(y), input]);
    assert_eq!(
        last.drain(..2).collect::<Vec<_>>(),
        [
            turned(y, T2, input, MatchRefusal::NotLeader),
            sent(Placed::Squad(S), T2, T0)
        ]
    );
    assert_eq!(last, the_rest_to(T1));
    assert_eq!(game.leader(S), Some(X));
    // On an AFK time of 150 units X loses the role to Y in the fall's step; in the next he asks it back and picks.
    // Shared 2 and 2: either side can take the squad. No leader is left then, so the game places W and player 64 in
    // that step (his PICK-WAIT (b)).
    let mut game = Game::new();
    game.table = afk(150);
    game.go(&[
        joined(A, T0),
        joined(ENEMY, T1),
        member(X, T2, S),
        member(y, T2, S),
        joined(w, T2),
        joined(MORE[0], T2),
    ]);
    game.go(&[act(y)]);
    assert_eq!(
        game.go(&[fell(2), fell(5)]),
        [out(T2), led(S, Some(y), LeaderWhy::Afk)]
    );
    assert_eq!(
        game.go(&[pick(X, T1), ask(X)]),
        [
            led(S, Some(X), LeaderWhy::AskedBack),
            sent(Placed::Squad(S), T2, T1),
            sent(Placed::Alone(w), T2, T0),
            sent(Placed::Alone(MORE[0]), T2, T0)
        ]
    );
}

/// His PICK-WAIT (b) with no leader at the knock-out: the window opens at the end of the knock-out's step, and the game
/// places the whole team in the next step (reading (a), a default; the alternative, in the knock-out's own step). A
/// squad the game leads keeps nothing open, nor do players with no squad (reading (c)), nor a standing claim to the
/// role (reading (b), a default; the alternative, until the claim lapses or the timer).
#[test]
fn with_no_leader_on_the_team_that_fell_the_game_places_it_in_the_next_step() {
    // Squad 7 of a bot, which the game leads, and NEW with no squad: shared 1 and 1.
    let mut game = Game::new();
    game.go(&[
        joined(A, T0),
        joined(ENEMY, T1),
        bot(BOT, T2, S),
        joined(NEW, T2),
    ]);
    assert_eq!(game.leader(S), None);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    assert_eq!(game.rules.split.expect("a window").places, [1, 1, 0]);
    // The pop-up read for squad 7, which the game leads: each side can take it.
    assert_eq!(fits(&game, S), Some([true, true]));
    let tick = game.step(&[], &[]);
    assert_eq!(
        said(&tick.said),
        [
            sent(Placed::Squad(S), T2, T0),
            sent(Placed::Alone(NEW), T2, T1)
        ]
    );
    assert_eq!(tick.handed, [moved(BOT, T0), moved(NEW, T1)]);
    assert_eq!(game.rules.split, None);
    // X left squad 7, which he led: the game leads it, and his claim stands, away. The game places the team in the next
    // step all the same: squad 7, X and the bot, to team 0, which takes 2.
    let mut game = Game::new();
    game.go(&[
        joined(A, T0),
        joined(ENEMY, T1),
        member(X, T2, S),
        bot(BOT, T2, S),
        joined(NEW, T2),
    ]);
    assert_eq!(game.go(&[left(X)]), [led(S, None, LeaderWhy::Left)]);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    assert_eq!(game.rules.split.expect("a window").places, [2, 1, 0]);
    assert_eq!((game.leader(S), game.claim(S)), (None, Some(X)));
    assert_eq!(
        game.go(&[]),
        [
            sent(Placed::Squad(S), T2, T0),
            sent(Placed::Alone(NEW), T2, T1)
        ]
    );
    assert_eq!(game.rules.split, None);
}

/// Reading (a)'s exception: a member back in the step after a knock-out with no leader leads his squad again before
/// that step's placement point (its joins apply first), so the window waits on his pick, or the timer, as on any
/// leader's.
#[test]
fn a_member_back_in_the_step_after_a_knock_out_with_no_leader_leads_and_the_window_waits() {
    let mut game = Game::new();
    game.go(&[
        joined(A, T0),
        joined(ENEMY, T1),
        member(X, T2, S),
        bot(BOT, T2, S),
        joined(NEW, T2),
    ]);
    assert_eq!(game.go(&[left(X)]), [led(S, None, LeaderWhy::Left)]);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    assert_eq!(
        game.go(&[joined(X, T2)]),
        [led(S, Some(X), LeaderWhy::Joined)]
    );
    assert!(game.go(&[]).is_empty());
    assert!(game.rules.split.is_some());
    assert_eq!(
        game.go(&[pick(X, T0)]),
        [
            sent(Placed::Squad(S), T2, T0),
            sent(Placed::Alone(NEW), T2, T1)
        ]
    );
    assert_eq!(game.rules.split, None);
}

/// EA-8's rule, the pick's half: a picked squad moves at the placement point, after the tick's joins, so a member's
/// rejoin in that tick names his old team and is taken, and he moves with his squad; the join handed on names the side.
/// Naming the side in that tick he is refused (OtherTeam) and moves away; in the next tick that join is taken.
#[test]
fn a_rejoin_in_a_picks_tick_names_his_old_team_and_he_moves_with_his_squad() {
    let (mut game, y, _) = two_places(true);
    let tick = game.step(&[joined(y, T2), pick(X, T1)], &[]);
    assert_eq!(said(&tick.said), [sent(Placed::Squad(S), T2, T1)]);
    assert_eq!(
        tick.handed,
        [
            moved(X, T1),
            moved(y, T1),
            moved(BOT, T1),
            Input::Joined {
                player: y,
                team: T1
            }
        ]
    );
    assert!(game.present(y));
    assert_eq!(game.teams()[3], (y, T2, T1));
    let (mut game, y, _) = two_places(true);
    let side = joined(y, T1);
    let tick = game.step(&[side, pick(X, T1)], &[]);
    assert_eq!(
        said(&tick.said),
        [
            refused(side, MatchRefusal::OtherTeam),
            sent(Placed::Squad(S), T2, T1)
        ]
    );
    assert_eq!(tick.handed, [moved(X, T1), moved(y, T1), moved(BOT, T1)]);
    assert!(!game.present(y));
    assert!(game.go(&[side]).is_empty());
    assert!(game.present(y));
}

/// A pick in the tick the match ends moves nobody: a second knock-out in its tick ends the match at the end check,
/// before the placement point, so the squad stays on the team that fell (2j) and the economy is handed the knock-out
/// alone. A pick for a side that cannot take the squad, whose other side falls earlier in that tick, is refused
/// SideFull (part 2b): the side that fell could take it, so some side of the split still can.
#[test]
fn a_pick_in_the_tick_the_match_ends_moves_nobody() {
    let (mut game, y, w) = two_places(false);
    let tick = game.step(&[fell(0), fell(3), pick(X, T1)], &[]);
    assert_eq!(said(&tick.said), [out(T0), won(T1)]);
    assert_eq!(tick.handed, [Input::TeamOut { team: T0 }]);
    let (told, given) = game.until(2 + 2 * WINDOW);
    assert!(told.is_empty() && given.is_empty(), "{told:?}, {given:?}");
    assert_eq!(
        game.teams(),
        [
            (A, T0, T0),
            (ENEMY, T1, T1),
            (X, T2, T2),
            (y, T2, T2),
            (w, T2, T2),
            (MORE[0], T2, T2),
            (MORE[1], T2, T2),
            (BOT, T2, T2)
        ]
    );
    // Team 1's one place taken, player 100 picks it as team 0, the other side, falls in that step.
    let mut game = three_places();
    game.go(&[pick(PlayerId(101), T1)]);
    let late = pick(PlayerId(100), T1);
    let tick = game.step(&[fell(0), fell(3), late], &[]);
    assert_eq!(
        said(&tick.said),
        [
            out(T0),
            turned(PlayerId(100), T2, late, MatchRefusal::SideFull),
            won(T1)
        ]
    );
    assert_eq!(tick.handed, [Input::TeamOut { team: T0 }]);
    assert_eq!(game.squad(SquadId(2)).team(), T2);
}

/// A pick in the time-out's tick moves first, at the placement point, before the time-out ends the match, and with no
/// leader left the game places the rest in that tick, also before the end (his PICK-WAIT (b)); 1g reads the credits
/// through the tick before, so the moved players' 600s are not among them.
#[test]
fn a_pick_in_the_time_outs_tick_moves_before_the_end() {
    let mut game = Game::new();
    game.table = limited(Some(3 * UNITS_PER_TICK));
    // Team 0 has two players and team 1 one, so on credits team 0 leads, 600 to 300.
    game.go(&[
        joined(A, T0),
        joined(B, T0),
        joined(ENEMY, T1),
        member(X, T2, S),
        joined(NEW, T2),
    ]);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    assert!(game.go(&[]).is_empty());
    let tick = game.step(&[pick(X, T1)], &[]);
    let events = said(&tick.said);
    let [
        picked,
        placed,
        MatchEvent::Ended {
            ending: Ending::TimeOut(showdown),
        },
    ] = events.as_slice()
    else {
        panic!("{events:?}");
    };
    assert_eq!(
        [*picked, *placed],
        [
            sent(Placed::Squad(S), T2, T1),
            sent(Placed::Alone(NEW), T2, T0)
        ]
    );
    assert_eq!(tick.handed, [moved(X, T1), moved(NEW, T0)]);
    assert_eq!(
        whole(showdown),
        (
            [Some((2, 0, 600)), Some((2, 0, 300)), None],
            [
                Some([true, true, false]),
                Some([true, true, false]),
                Some([true, false, false])
            ],
            Outcome::Won {
                team: T0,
                by: Clash::Earned
            }
        )
    );
    assert!(game.teams().contains(&(NEW, T2, T0)));
    // The live earned view, a step ahead of what 1g read, holds X's 600.
    assert_eq!(
        game.rules.earned(&game.meter, T1),
        seen(Visibility::Public, 900)
    );
}

/// The window closes as soon as nothing of the team is left to place (a default): when the last squad still on it is
/// picked, in that tick. A later pick is refused NoWindow, the pop-up is gone, and the window's end moves nobody.
#[test]
fn the_window_closes_when_every_squad_is_placed() {
    let y = PlayerId(61);
    let mut game = Game::new();
    game.go(&[
        joined(A, T0),
        joined(ENEMY, T1),
        member(X, T2, S),
        member(y, T2, S2),
    ]);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    assert_eq!(game.go(&[pick(X, T0)]), [sent(Placed::Squad(S), T2, T0)]);
    assert!(pop_up(&game).is_some());
    // Team 0's one player taken, Y's pick for it is refused (SideFull); his pick for team 1 is taken.
    let full = pick(y, T0);
    assert_eq!(
        game.unchanged(&[full]),
        [turned(y, T2, full, MatchRefusal::SideFull)]
    );
    assert_eq!(game.go(&[pick(y, T1)]), [sent(Placed::Squad(S2), T2, T1)]);
    assert_eq!(game.rules.split, None);
    assert_eq!(pop_up(&game), None);
    let input = pick(X, T1);
    assert_eq!(
        game.unchanged(&[input]),
        [turned(X, T0, input, MatchRefusal::NoWindow)]
    );
    let (told, given) = game.until(1 + 2 * WINDOW);
    assert!(told.is_empty() && given.is_empty(), "{told:?}, {given:?}");
}

/// The present human leaders of the squads on `team`, as `Visibility::SquadLeaders` names them when a value is read.
fn squad_leaders(game: &Game, team: TeamId) -> Vec<PlayerId> {
    let rules = &game.rules;
    rules.squads[..rules.squad_count]
        .iter()
        .filter(|record| record.team == team)
        .filter_map(|record| record.leader)
        .collect()
}

/// Who may see the pop-up (his Advisor's 2l: "squad leaders"; a default): the leaders of the squads still on the team
/// that fell, as they stand when it is read (SquadLeaders), so a leader who took over inside the window reads it and
/// one whose squad moved no longer does; a player with no squad leads none. It shows each side's places, those taken
/// and those open, and the seconds left from the next step's start, rounded up, in u64 past a u32's units too; none
/// once the match has ended. A player's squad is his own to read (Owner). A refused pick is its sender's to see, an
/// ignored one no player's.
#[test]
fn who_may_see_the_pop_up() {
    let (y, w) = (PlayerId(61), PlayerId(63));
    let mut game = Game::new();
    game.go(&[
        joined(A, T0),
        joined(ENEMY, T1),
        member(X, T2, S),
        member(y, T2, S),
        member(C, T2, S2),
        joined(w, T2),
    ]);
    assert_eq!(pop_up(&game), None);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    // Read after the knock-out's step 1: 45,000 units less one step's 100, 15 s rounded up. Read for any squad, the
    // leaders' to see (a default: not narrowed to the squad's own leader).
    for squad in [S, S2, SquadId(200)] {
        assert_eq!(
            game.rules
                .split_view(&game.table, squad)
                .map(|seen| seen.visibility),
            Some(Visibility::SquadLeaders(T2))
        );
    }
    // Its four players shared 2 and 2.
    assert_eq!(
        pop_up(&game),
        Some((T2, [(T0, 2, 0, 2), (T1, 2, 0, 2)], 15))
    );
    assert_eq!(squad_leaders(&game, T2), [X, C]);
    // Y takes over: he reads it, and X no longer does.
    game.go(&[hand(X, y)]);
    assert_eq!(squad_leaders(&game, T2), [y, C]);
    // Y picks: squad 7 is no longer on team 2, so its leader no longer reads it.
    game.go(&[pick(y, T1)]);
    assert_eq!(squad_leaders(&game, T2), [C]);
    assert_eq!(
        pop_up(&game),
        Some((T2, [(T0, 2, 0, 2), (T1, 2, 2, 0)], 15))
    );
    // Read before the due step 451, the window's last: 0 s, and a pick in it still goes before the game's.
    game.until(1 + WINDOW);
    assert_eq!(pop_up(&game), Some((T2, [(T0, 2, 0, 2), (T1, 2, 2, 0)], 0)));
    // A player's squad, his own to read; none for a player with no squad; nothing for a stranger.
    assert_eq!(game.rules.squad_of(y), seen(Visibility::Owner(y), Some(S)));
    assert_eq!(game.rules.squad_of(w), seen(Visibility::Owner(w), None));
    assert_eq!(game.rules.squad_of(NEW), None);
    // A refused pick is its sender's, an ignored one no player's.
    let classes = |tick: &Tick| -> Vec<(MatchEvent, Visibility)> {
        tick.said
            .iter()
            .filter(|stamped| told(&stamped.event))
            .map(|stamped| (stamped.event, stamped.visibility))
            .collect()
    };
    let (member_pick, stranger) = (pick(w, T0), pick(NEW, T0));
    let tick = game.step(&[member_pick, stranger], &[]);
    assert_eq!(
        classes(&tick),
        [
            (
                turned(w, T2, member_pick, MatchRefusal::NotLeader),
                Visibility::Owner(w)
            ),
            (
                ignored(stranger, MatchRefusal::NotInMatch),
                Visibility::AuthorityOnly
            ),
            (sent(Placed::Squad(S2), T2, T0), Visibility::Public),
            (sent(Placed::Alone(w), T2, T0), Visibility::Public),
        ]
    );
    // A window of 150 units from the knock-out's step 1: 1 s after that step, 0 s before the due step 3 (X leads a
    // squad and never picks, so it waits on him); none after the end.
    let mut game = Game::new();
    game.table = window(150);
    game.go(&[joined(A, T0), joined(ENEMY, T1), member(X, T2, S)]);
    assert_eq!(game.go(&[fell(2), fell(5)]), [out(T2)]);
    assert_eq!(pop_up(&game), Some((T2, [(T0, 1, 0, 1), (T1, 0, 0, 0)], 1)));
    assert!(game.go(&[]).is_empty());
    assert_eq!(pop_up(&game), Some((T2, [(T0, 1, 0, 1), (T1, 0, 0, 0)], 0)));
    let mut ended = game.clone();
    assert_eq!(ended.go(&[fell(1), fell(4)]), [out(T1), won(T0)]);
    assert_eq!(pop_up(&ended), None);
    // Past a u32's units: a knock-out in step 42,949,673, read after it, on the placeholder's 15 s.
    let mut fresh = Game::new();
    fresh.go(&[joined(A, T0), joined(ENEMY, T1), joined(X, T2)]);
    let mut rules = fresh.rules.clone();
    rules.tick = 42_949_673;
    let table = limited(None);
    let (mut stamped, mut handed): (Vec<MatchStamped>, Vec<Input>) = (Vec::new(), Vec::new());
    rules.step(
        &table,
        &fresh.meter,
        &mut [fell(2), fell(5)],
        &mut stamped,
        &mut handed,
    );
    assert_eq!(said(&stamped), [out(T2)]);
    let view = rules.split_view(&table, S).expect("a window").value;
    assert_eq!(view.seconds_left(), 15);
}

/// Each size's count among `sizes`, sizes 1 to `MAX_SQUAD` (4): the units of k + 1 players at k.
fn by_size(sizes: impl Iterator<Item = u16>) -> [u16; 4] {
    let mut counts = [0; 4];
    for size in sizes {
        counts[usize::from(size) - 1] += 1;
    }
    counts
}

/// What whole units make, from their counts by size (`by_size`): every count of the 4s, 3s and 2s tried, the 1s
/// filling the rest. The property test's oracle, apart from `reach`'s bitset, which adds one unit at a time.
fn made_by_count(counts: [u16; 4]) -> [bool; 128] {
    let [ones, twos, threes, fours] = counts;
    let mut made = [false; 128];
    for four in 0..=fours {
        for three in 0..=threes {
            for two in 0..=twos {
                let base = usize::from(4 * four + 3 * three + 2 * two);
                made[base..=base + usize::from(ones)].fill(true);
            }
        }
    }
    made
}

/// One step of the match rules alone on `table`: what they told and handed on.
fn rules_alone(
    rules: &mut MatchRules,
    table: &CheckedMatchTuning,
    inputs: &[MatchInput],
) -> (Vec<MatchEvent>, Vec<Input>) {
    let (mut stamped, mut handed): (Vec<MatchStamped>, Vec<Input>) = (Vec::new(), Vec::new());
    rules.step(
        table,
        &EarnedMeter::new(),
        &mut inputs.to_vec(),
        &mut stamped,
        &mut handed,
    );
    (said(&stamped), handed)
}

/// A unit of the property test: what moves, its players and its leader.
type Unit = (Placed, u16, Option<PlayerId>);

/// Whether the unit at `at` fits each side, as the count says: the side's open players less its own are a share the
/// units still to place, it aside, make (`made_by_count`).
fn fits_by_count(
    units: &[Unit],
    side_of: &[Option<usize>],
    open: [u16; 3],
    at: usize,
) -> [bool; 2] {
    let rest = made_by_count(by_size(
        (0..units.len())
            .filter(|other| *other != at && side_of[*other].is_none())
            .map(|other| units[other].1),
    ));
    [0, 1].map(|side| {
        open[side]
            .checked_sub(units[at].1)
            .is_some_and(|left| rest[usize::from(left)])
    })
}

/// The sharing's property test (the advisor agent's condition 8 of 2026-12-10, and its condition 4 of 2026-12-11 for
/// part 2b): 3,000 matches from a fixed seed, the match rules stepped alone on a window of 6 steps, one in eight at the
/// table's bound (96 records); each with sides of 1 to 4 players (10 to 30 at the bound), now and then a building down
/// on either side, the coin either way, and team 2's squads of 1 to 4, each led by its first member, and players with
/// no squad; in the window's steps 1 to 5, now and then up to three picks by its squads' leaders, each for team 0 or 1,
/// a leader now and then picking twice in a step. Against an oracle apart from `reach`'s bitset (`made_by_count`, which
/// tries every count of each size): (i) `reach` makes exactly what the units make; (ii) the sharing is the closest they
/// allow, the bigger share to the side with fewer players, then fewer buildings standing, then the coin's, and the
/// picks and the game's placing end on it; (iii) each pick is taken exactly when its squad fits the side it names with
/// the sharing still reachable, else refused SideFull (his LEADER-PICKS (a)), as the rules apply a step's picks: the
/// lower leader id first, then the lower team; (iv) the game places what is left in the first step with no squad left
/// to place, so no leader, step 1 when the team has none (his PICK-WAIT (b)), else in step 6, the window's last; (v)
/// while a squad is left the window stays open, its pop-up's players taken follow the picks, and read for each squad it
/// shows the sides that fit it as the count says: one at least for a squad still to place, none for one placed. Each
/// kind is counted and asserted met: a bigger share by players, by buildings and by each side of the coin; picks taken;
/// picks refused SideFull; a leader's pick refused SideFull, then his next in the step taken; a pick refused SideFull
/// that fit at the step's start, another leader having taken the side's last places in the step; a leader's second
/// pick in a step (Placed); a step with two picks taken naming one side; the game's placing before the window's last
/// step. At this seed: 1,340, 167, 105 and 90; 6,571; 1,116; 143; 191; 1,284; 956; 1,003. About 1.6 s in debug, its
/// debug_asserts on, and 0.12 s in release, in this container (2026-12-12).
#[test]
fn the_sharing_is_the_closest_and_every_pick_and_placing_keeps_it_reachable() {
    assert_eq!(MAX_SQUAD, 4, "the oracle counts squads of 1 to 4");
    let table = window(6 * UNITS_PER_TICK);
    let on = |side: usize| [T0, T1][side];
    let mut draw = ChaCha8::new(&[23; SEED_BYTES], 25);
    // In the doc's order: the bigger share's four; taken; SideFull; SideFull then taken; the last places; Placed; two
    // taken naming one side; an early placing.
    let mut seen = [0_u32; 11];
    for case in 0..3_000 {
        let bound = case % 8 == 0;
        let heads = if bound {
            [10 + small(&mut draw, 21), 10 + small(&mut draw, 21)]
        } else {
            [1 + small(&mut draw, 4), 1 + small(&mut draw, 4)]
        };
        let down = [small(&mut draw, 3) == 0, small(&mut draw, 3) == 0];
        let coin = small(&mut draw, 2) == 1;
        // Team 2's units: squads of 1 to 4 (ids 1 on, members 100 on, the first leading), then players with no squad
        // (500 on); at the bound, the table's last records.
        let mut sizes: Vec<u16> = Vec::new();
        let mut alone = 0_u16;
        if bound {
            let mut left = 96 - u16::from(heads[0]) - u16::from(heads[1]);
            while left > 0 {
                if small(&mut draw, 4) == 0 {
                    alone += 1;
                    left -= 1;
                } else {
                    let size = u16::min(u16::from(1 + small(&mut draw, 4)), left);
                    sizes.push(size);
                    left -= size;
                }
            }
        } else {
            let squads = small(&mut draw, 7);
            sizes = (0..squads)
                .map(|_| u16::from(1 + small(&mut draw, 4)))
                .collect();
            alone = u16::max(u16::from(small(&mut draw, 5)), u16::from(sizes.is_empty()));
        }
        let mut joins: Vec<MatchInput> = (0..u16::from(heads[0]))
            .map(|n| joined(PlayerId(1_000 + n), T0))
            .chain((0..u16::from(heads[1])).map(|n| joined(PlayerId(2_000 + n), T1)))
            .collect();
        let mut units: Vec<Unit> = Vec::new();
        let mut next = 100;
        for (id, size) in (1..).zip(&sizes) {
            units.push((Placed::Squad(SquadId(id)), *size, Some(PlayerId(next))));
            for _ in 0..*size {
                joins.push(member(PlayerId(next), T2, SquadId(id)));
                next += 1;
            }
        }
        for n in 0..alone {
            units.push((Placed::Alone(PlayerId(500 + n)), 1, None));
            joins.push(joined(PlayerId(500 + n), T2));
        }
        joins.extend(
            down.iter()
                .zip([3, 4])
                .filter(|(down, _)| **down)
                .map(|(_, building)| fell(building)),
        );
        let setup = MatchSetup {
            split_coin: SplitCoin::fixed(coin),
            ..THREE
        };
        let mut rules = MatchRules::new(&setup).expect("a setup that passes");
        let (told, _) = rules_alone(&mut rules, &table, &joins);
        assert!(
            told.iter()
                .all(|event| matches!(event, MatchEvent::LeaderChanged { .. })),
            "case {case}: {told:?}"
        );
        let (told, _) = rules_alone(&mut rules, &table, &[fell(2), fell(5)]);
        assert_eq!(told, [out(T2)], "case {case}");
        // (i) The bitset makes exactly what the count makes.
        let total: u16 = units.iter().map(|unit| unit.1).sum();
        let made = made_by_count(by_size(units.iter().map(|unit| unit.1)));
        let bits = reach(
            units
                .iter()
                .map(|unit| u8::try_from(unit.1).expect("a squad's size")),
        );
        assert!(
            (0..128).all(|players| (bits >> players & 1 == 1) == made[players]),
            "case {case}"
        );
        // (ii) The closest sharing, its bigger share by players, then buildings standing, then the coin.
        let low = (0..=total / 2)
            .rev()
            .find(|share| made[usize::from(*share)])
            .expect("0 is made");
        let (by, bigger) = if heads[0] != heads[1] {
            (0, usize::from(heads[1] < heads[0]))
        } else if down[0] != down[1] {
            (1, usize::from(down[1]))
        } else {
            (2 + usize::from(coin), usize::from(coin))
        };
        seen[by] += u32::from(2 * low != total);
        let mut places = [low, low, 0];
        places[bigger] = total - low;
        assert_eq!(
            rules.split.expect("a window").places.map(u16::from),
            places,
            "case {case}"
        );
        // (iii) to (v): the window's steps 1 to 5, picks now and then; the game places what is left in the first step
        // with no squad left to place, at the latest in step 6, its last.
        let (mut open, mut side_of, mut moved) = (places, vec![None; units.len()], [0_u16; 3]);
        for step in 1..=6 {
            let mut picks: Vec<(PlayerId, TeamId)> = Vec::new();
            if step < 6 && !sizes.is_empty() && small(&mut draw, 2) == 0 {
                let squads = u32::try_from(sizes.len()).expect("small");
                for _ in 0..=small(&mut draw, 3) {
                    let leader = units[usize::from(small(&mut draw, squads))].2;
                    picks.push((leader.expect("a leader"), TeamId(small(&mut draw, 2))));
                }
            }
            let inputs: Vec<MatchInput> = picks
                .iter()
                .map(|&(leader, named)| pick(leader, named))
                .collect();
            // As the rules apply them: `MatchInput`'s order, the lower leader id first, then the lower team.
            picks.sort_unstable();
            let (start_open, start_side_of) = (open, side_of.clone());
            let (mut expected, mut moves, mut now, mut full_now, mut named_now) =
                (Vec::new(), Vec::new(), Vec::new(), Vec::new(), [0; 2]);
            for &(leader, named) in &picks {
                let at = units
                    .iter()
                    .position(|unit| unit.2 == Some(leader))
                    .expect("his squad");
                let input = pick(leader, named);
                if let Some(side) = side_of[at] {
                    let again = now.contains(&at);
                    seen[8] += u32::from(again);
                    let own = if again { T2 } else { on(side) };
                    expected.push(turned(leader, own, input, MatchRefusal::Placed));
                    continue;
                }
                let wanted = usize::from(named.0);
                if !fits_by_count(&units, &side_of, open, at)[wanted] {
                    seen[5] += 1;
                    seen[7] +=
                        u32::from(fits_by_count(&units, &start_side_of, start_open, at)[wanted]);
                    full_now.push(at);
                    expected.push(turned(leader, T2, input, MatchRefusal::SideFull));
                    continue;
                }
                seen[4] += 1;
                seen[6] += u32::from(full_now.contains(&at));
                named_now[wanted] += 1;
                side_of[at] = Some(wanted);
                open[wanted] -= units[at].1;
                now.push(at);
                moves.push((units[at].0, wanted));
            }
            seen[9] += u32::from(named_now.iter().any(|count| *count >= 2));
            moves.sort_unstable();
            expected.extend(
                moves
                    .iter()
                    .map(|&(placed, side)| sent(placed, T2, on(side))),
            );
            // A squad left to place has its leader: its first member, who stays and is never idle long enough to lose
            // the role.
            let led = (0..units.len()).any(|at| units[at].2.is_some() && side_of[at].is_none());
            let left = side_of.iter().filter(|side| side.is_none()).count();
            let (told, handed) = rules_alone(&mut rules, &table, &inputs);
            for input in &handed {
                if let Input::PlayerMoved { team, .. } = input {
                    moved[usize::from(team.0)] += 1;
                }
            }
            if !led || step == 6 {
                // The game places what is left, all of it in this step, after the picks' moves.
                seen[10] += u32::from(step < 6 && left > 0);
                let (picked, placed) = told.split_at(usize::min(expected.len(), told.len()));
                assert_eq!(picked, expected, "case {case}, step {step}");
                assert!(
                    placed.len() == left
                        && placed.iter().all(|event| {
                            matches!(event, MatchEvent::SquadPlaced { from, .. } if *from == T2)
                        }),
                    "case {case}, step {step}: {told:?}"
                );
                break;
            }
            assert_eq!(told, expected, "case {case}, step {step}");
            let read = |squad: SquadId| rules.split_view(&table, squad).expect("a window").value;
            let view = read(SquadId(1));
            assert_eq!(
                [view.taken(T0), view.taken(T1)].map(|taken| taken.map(u16::from)),
                [Some(places[0] - open[0]), Some(places[1] - open[1])],
                "case {case}, step {step}"
            );
            for (at, unit) in units.iter().enumerate() {
                let Placed::Squad(squad) = unit.0 else {
                    continue;
                };
                let view = read(squad);
                let fits = [T0, T1].map(|side| view.fits(side).expect("a side"));
                let model = match side_of[at] {
                    Some(_) => [false, false],
                    None => fits_by_count(&units, &side_of, open, at),
                };
                assert_eq!(fits, model, "case {case}, step {step}: {squad:?}");
                assert!(
                    side_of[at].is_some() || fits.contains(&true),
                    "case {case}, step {step}: {squad:?} fits no side"
                );
            }
        }
        assert_eq!(rules.split, None, "case {case}");
        assert_eq!(moved, places, "case {case}");
    }
    assert!(seen.iter().all(|count| *count > 0), "{seen:?}");
}

// ---- scripted matches -----------------------------------------------------------------------------------------------

fn below(draw: &mut ChaCha8, count: u32) -> u32 {
    draw.next_u32() % count
}

fn small(draw: &mut ChaCha8, count: u32) -> u8 {
    u8::try_from(below(draw, count)).expect("small")
}

fn shuffle<T>(draw: &mut ChaCha8, items: &mut [T]) {
    for top in (1..items.len()).rev() {
        let other = usize::try_from(draw.next_u32()).expect("32 bits fit") % (top + 1);
        items.swap(top, other);
    }
}

/// Three games given one tick's inputs as drawn, shuffled and reversed: after it the three are equal, and so is what
/// each tick gave. The drawn game's tick. Respawn's inputs are shuffled from the same stream, after the other two.
fn lockstep(
    games: &mut [Game; 3],
    order: &mut ChaCha8,
    ours: &[MatchInput],
    economy: &[Input],
    respawn: &[RespawnInput],
) -> Tick {
    let (mut second, mut second_economy) = (ours.to_vec(), economy.to_vec());
    shuffle(order, &mut second);
    shuffle(order, &mut second_economy);
    let mut second_respawn = respawn.to_vec();
    shuffle(order, &mut second_respawn);
    let (mut third, mut third_economy) = (ours.to_vec(), economy.to_vec());
    third.reverse();
    third_economy.reverse();
    let third_respawn: Vec<_> = respawn.iter().rev().copied().collect();
    let [drawn, shuffled, reversed] = games;
    let one = drawn.step_with(ours, economy, respawn);
    let tick = drawn.economy.tick();
    for (game, ticked, how) in [
        (shuffled, &second, "shuffled"),
        (reversed, &third, "reversed"),
    ] {
        let (given, spawned) = if how == "shuffled" {
            (&second_economy, &second_respawn)
        } else {
            (&third_economy, &third_respawn)
        };
        let other = game.step_with(ticked, given, spawned);
        assert_eq!(game.rules, drawn.rules, "tick {tick}: {how}, the match");
        assert_eq!(
            game.economy, drawn.economy,
            "tick {tick}: {how}, the economy"
        );
        assert_eq!(game.meter, drawn.meter, "tick {tick}: {how}, the meter");
        assert_eq!(game.respawn, drawn.respawn, "tick {tick}: {how}, respawn");
        assert_eq!(other, one, "tick {tick}: {how}, the events");
    }
    one
}

/// The scripted runs' squads (the advisor agent's condition 5 of 2026-12-05). Per team, from a seeded stream of their
/// own, so the script's draws and 8b-1c's numbers do not shift: its twelve players shuffled into a squad of four
/// humans, a squad of two humans and two bots, a squad of two bots, and two humans with no squad; a third of the humans
/// sleepy. A scripted join names the player's squad only when it names his own team: no join is refused for its squad
/// then, and the economy is handed what it was before.
struct Squads {
    draw: ChaCha8,
    /// Per player id (0 unused): his own team, his squad, whether he is a human, whether he is sleepy.
    seats: Vec<(TeamId, Option<SquadId>, bool, bool)>,
    /// Each squad and the players it seats.
    squads: Vec<(SquadId, Vec<PlayerId>)>,
}

impl Squads {
    fn new() -> Self {
        let mut draw = ChaCha8::new(&[11; SEED_BYTES], 7);
        let mut ids: Vec<u8> = (0..=u8::MAX).collect();
        shuffle(&mut draw, &mut ids);
        let mut seats = vec![(T0, None, true, false); 37];
        let mut squads = Vec::new();
        for (team, ids) in [T0, T1, T2].into_iter().zip(ids.chunks(3)) {
            let ids = [ids[0], ids[1], ids[2]].map(SquadId);
            let mut players: Vec<PlayerId> = (1..=12)
                .map(|n| PlayerId(u16::from(team.0) * 12 + n))
                .collect();
            shuffle(&mut draw, &mut players);
            for (at, player) in players.into_iter().enumerate() {
                let (squad, human) = match at {
                    0..4 => (Some(ids[0]), true),
                    4..6 => (Some(ids[1]), true),
                    6..8 => (Some(ids[1]), false),
                    8..10 => (Some(ids[2]), false),
                    _ => (None, true),
                };
                let sleepy = human && below(&mut draw, 3) == 0;
                seats[usize::from(player.0)] = (team, squad, human, sleepy);
            }
            for id in ids {
                let seated = (1..=36)
                    .filter(|at| seats[usize::from(*at)].1 == Some(id))
                    .map(PlayerId)
                    .collect();
                squads.push((id, seated));
            }
        }
        Self {
            draw,
            seats,
            squads,
        }
    }

    /// A scripted join: the player's squad when it names his own team, and whether he is a human.
    fn join(&self, player: PlayerId, team: TeamId) -> MatchInput {
        let (own, squad, human, _) = self.seats[usize::from(player.0)];
        MatchInput::Joined {
            player,
            team,
            squad: squad.filter(|_| team == own),
            human,
        }
    }

    /// A tick's squad inputs, from tick 1: each human's activity (one tick in 10, a sleepy one's one in 2,000) and now
    /// and then his ask-back (one tick in 300); a hand-over in each squad now and then (one tick in 200), from and to
    /// drawn among the players it seats, bots too.
    fn inputs(&mut self, tick: u32) -> Vec<MatchInput> {
        let mut out = Vec::new();
        if tick == 0 {
            return out;
        }
        for (at, (_, _, human, sleepy)) in self.seats.iter().enumerate().skip(1) {
            if !human {
                continue;
            }
            let player = PlayerId(u16::try_from(at).expect("small"));
            if below(&mut self.draw, if *sleepy { 2_000 } else { 10 }) == 0 {
                out.push(act(player));
            }
            if below(&mut self.draw, 300) == 0 {
                out.push(ask(player));
            }
        }
        for (_, seated) in &self.squads {
            if below(&mut self.draw, 200) == 0 {
                let count = u32::try_from(seated.len()).expect("small");
                let mut pick =
                    || seated[usize::try_from(below(&mut self.draw, count)).expect("small")];
                let (from, to) = (pick(), pick());
                out.push(hand(from, to));
            }
        }
        out
    }
}

/// A leader change's place in `Run::leaders`.
const fn reason(why: LeaderWhy) -> usize {
    match why {
        LeaderWhy::Joined => 0,
        LeaderWhy::Left => 1,
        LeaderWhy::HandedOver => 2,
        LeaderWhy::Afk => 3,
        LeaderWhy::AskedBack => 4,
    }
}

/// Condition 5's checks after each tick of a scripted run: each squad whole (its members those the player table puts in
/// it, all on its team, at most its size); its leader a present human member, none only with no present human; that
/// leader the one its `LeaderChanged` events told; a claim a present human member who does not lead; each team's
/// squads numbered from 0, each number once (2b), but the team that fell, whose squads still on it keep theirs; and
/// each squad's number the one it had while it stays on its team (`named`: each squad's team and number at its last
/// check).
fn squads_hold(
    game: &Game,
    told: &[Option<PlayerId>; 256],
    named: &mut [Option<(TeamId, u8)>; 256],
    tick: u32,
) {
    let rules = &game.rules;
    for record in &rules.squads[..rules.squad_count] {
        let last = &mut named[usize::from(record.id.0)];
        if let Some((team, name)) = *last {
            assert!(
                team != record.team || name == record.name,
                "tick {tick}: {record:?} renumbered on its team"
            );
        }
        *last = Some((record.team, record.name));
        let view = game.squad(record.id);
        let members: Vec<_> = rules.players[..rules.player_count]
            .iter()
            .filter(|player| player.squad == Some(record.id))
            .collect();
        let mut listed: Vec<_> = view.members().collect();
        assert!(
            listed.len() <= usize::from(game.table.squad_size),
            "tick {tick}: {record:?}"
        );
        listed.sort_unstable();
        let seated: Vec<_> = members.iter().map(|player| player.player).collect();
        assert_eq!(listed, seated, "tick {tick}: {record:?}");
        assert!(
            members.iter().all(|player| player.team == view.team()),
            "tick {tick}: {record:?}"
        );
        let present: Vec<_> = members
            .iter()
            .filter(|player| player.present && player.human)
            .map(|player| player.player)
            .collect();
        match view.leader() {
            Some(leader) => assert!(present.contains(&leader), "tick {tick}: {record:?}"),
            None => assert!(present.is_empty(), "tick {tick}: {record:?}"),
        }
        assert_eq!(
            view.leader(),
            told[usize::from(record.id.0)],
            "tick {tick}: {record:?}"
        );
        // A claim's holder is a human member who does not lead, present or away; present, his clock is idle or back,
        // away, it waits on his return or runs on (CLAIM-LEAVE).
        if let Some(Claim { holder, clock }) = record.claim {
            let human = members
                .iter()
                .find(|player| player.player == holder && player.human);
            assert!(
                human.is_some() && record.leader != Some(holder),
                "tick {tick}: {record:?}"
            );
            assert!(
                matches!(
                    (present.contains(&holder), clock),
                    (true, ClaimClock::Idle | ClaimClock::Back { .. })
                        | (false, ClaimClock::Away { .. } | ClaimClock::Back { .. })
                ),
                "tick {tick}: {record:?}"
            );
        }
        if let Some(claim) = view.claim() {
            assert_eq!(
                record.claim.map(|claim| claim.holder),
                Some(claim),
                "tick {tick}"
            );
        }
    }
    for team in [T0, T1, T2] {
        let mut names: Vec<u8> = rules.squads[..rules.squad_count]
            .iter()
            .filter(|record| record.team == team)
            .map(|record| record.name)
            .collect();
        names.sort_unstable();
        // The team that fell keeps the numbers of its squads still on it as its leaders' picks move the others off
        // (8b-1f; numbers are never reused): each once. Every other team numbers its squads from 0.
        let numbers: Vec<u8> = if team == OUT && rules.teams[usize::from(team.0)].fell_at.is_some()
        {
            let mut kept = names.clone();
            kept.dedup();
            kept
        } else {
            (0..).take(names.len()).collect()
        };
        assert_eq!(names, numbers, "tick {tick}: {team:?}'s squad names");
    }
}

/// Teams 0 and 1 fall together at 19:30, after team 2 fell at 15:00; the run's last 30 s meet a match that has ended.
const BOTH_OUT_AT: u32 = (19 * 60 + 30) * SECOND;
/// The placeholder's time limit of 35 minutes is met by step 63,000, the first that starts at it.
const TIME_OUT_AT: u32 = 35 * 60 * SECOND;
/// Team 2's split window, opened by its fall at 15:00, ends in the step that starts at 15:15: the game places what
/// its leaders' picks have left then, if a leader is left on it till then (his PICK-WAIT (b)).
const PLACED_AT: u32 = OUT_AT + WINDOW;
/// The 35-minute run's held squad (the 7 December step's part 1), from the step before 21:00: team 0's squad of two
/// humans and two bots, so that one claim lapses `claim_life` after its holder was back and another `reconnect_window`
/// after its holder left, which the script's joins (each player's about every 8 s) never let happen. In the hold's
/// step 0 both humans join; in step 1 the one who leads leaves, his claim earned; in step 2 he is back, and in step 3
/// he leaves again, his 60 s running on while the other leads, so it lapses in step 1,802; in step `LEFT_AGAIN` the
/// other leaves, the squad left with no human, and his claim lapses 5 minutes later, in `HELD_END`. Till then the
/// script's joins of the one away and leaves of the one who leads are dropped.
const HELD_AT: u32 = 21 * 60 * SECOND;
const LEFT_AGAIN: u32 = 3 + 60 * SECOND;
const HELD_END: u32 = LEFT_AGAIN + 5 * 60 * SECOND;

/// What a scripted run's split did (8b-1e; the advisor agent's condition 5 of 2026-12-05): the squads and the players
/// with no squad placed, those a leader's pick moved and those the game placed, the units (squads and players with no
/// squad) and the players each side took, the players moved who were away and who were bots, and the restart credits
/// paid in by team, in all and through the tick before the deciding one.
#[derive(Debug, Default)]
struct Split {
    squads: u32,
    alone: u32,
    picked: u32,
    by_game: u32,
    early: u32,
    units: [u32; 3],
    moved: [u32; 3],
    away: u32,
    bots: u32,
    restarts: [u64; 3],
    restarts_before: [u64; 3],
}

/// What a scripted run's picks met (8b-1f): those taken, and those refused or ignored, by why (`side_full`, a side
/// that cannot take the squad with the sharing still reachable: part 2b).
#[derive(Debug, Default)]
struct Picks {
    taken: u32,
    side_full: u32,
    not_leader: u32,
    placed: u32,
    team_is_out: u32,
    no_window: u32,
    unknown_team: u32,
    away: u32,
}

impl Picks {
    /// A pick refused or ignored.
    fn count(&mut self, why: MatchRefusal, tick: u32) {
        let count = match why {
            MatchRefusal::SideFull => &mut self.side_full,
            MatchRefusal::NotLeader => &mut self.not_leader,
            MatchRefusal::Placed => &mut self.placed,
            MatchRefusal::TeamIsOut => &mut self.team_is_out,
            MatchRefusal::NoWindow => &mut self.no_window,
            MatchRefusal::UnknownTeam => &mut self.unknown_team,
            MatchRefusal::Away => &mut self.away,
            other => panic!("tick {tick}: a pick answered {other:?}"),
        };
        *count += 1;
    }
}

/// What a scripted run's claims met (the 7 December step's part 1), read from each squad's record before and after each
/// step, as no event marks them: claims earned at a leave, and of those the ones asked back; claims replaced by a newer
/// one (CLAIM-ONE); idle claims kept by a holder who left (CLAIM-LEAVE); claims lapsed `claim_life` after their holder
/// was back and `reconnect_window` after he left; and AFK losses that earned none (HEIR-CLAIM (b), CLAIM-GATE).
#[derive(Debug, Default)]
struct Claims {
    at_leave: u32,
    leave_asked: u32,
    replaced: u32,
    kept_away: u32,
    lapsed_back: u32,
    lapsed_away: u32,
    unearned: u32,
    /// The squads whose claim now was earned at a leave.
    from_leave: Vec<SquadId>,
}

/// A squad's id, leader and claim before a step.
type Before = (SquadId, Option<PlayerId>, Option<Claim>);

impl Claims {
    /// The step at `tick`: `before`, each squad as it stood before it; `events`, what it told.
    fn step(&mut self, game: &Game, tick: u32, before: &[Before], events: &[MatchEvent]) {
        for &(id, leader, was) in before {
            let after = game.held(id);
            // An AFK loss earned none if the claim after the step is not the loser's (the leader its earlier changes
            // left), as a leader never holds the claim.
            let mut current = leader;
            for event in events {
                if let MatchEvent::LeaderChanged { squad, leader, why } = *event
                    && squad == id
                {
                    let his = after.map(|claim| claim.holder) == current;
                    self.unearned += u32::from(why == LeaderWhy::Afk && !his);
                    current = leader;
                }
            }
            if let (Some(was), Some(after)) = (was, after)
                && was.holder == after.holder
            {
                let away = matches!(after.clock, ClaimClock::Away { .. });
                self.kept_away += u32::from(was.clock == ClaimClock::Idle && away);
                continue;
            }
            if let Some(was) = was {
                let table = &game.table;
                let ends = match was.clock {
                    ClaimClock::Idle => None,
                    ClaimClock::Back { at } => Some(units_at(at) + u64::from(table.claim_life)),
                    ClaimClock::Away { left_at } => {
                        Some(units_at(left_at) + u64::from(table.reconnect_window))
                    }
                };
                let back = matches!(was.clock, ClaimClock::Back { .. });
                if events.contains(&led(id, Some(was.holder), LeaderWhy::AskedBack)) {
                    self.leave_asked += u32::from(self.from_leave.contains(&id));
                } else if ends.is_some_and(|ends| units_at(tick) >= ends) {
                    self.lapsed_back += u32::from(back);
                    self.lapsed_away += u32::from(!back);
                } else {
                    // A newer claim replaced it (CLAIM-ONE), unless its holder took the role in this step.
                    let led = events.iter().any(|event| {
                        matches!(*event, MatchEvent::LeaderChanged { squad, leader, .. }
                            if squad == id && leader == Some(was.holder))
                    });
                    self.replaced += u32::from(after.is_some() && !led);
                }
            }
            self.from_leave.retain(|squad| *squad != id);
            // An AFK loss's claim starts idle; one first seen away, or back if he rejoined in the leave's own step, was
            // earned at a leave.
            if after.is_some_and(|claim| claim.clock != ClaimClock::Idle) {
                self.from_leave.push(id);
                self.at_leave += 1;
            }
        }
    }
}

/// What a scripted run's respawn met (8b-2): soldiers back, those back on a team the split moved them to and those
/// back while away; each moved player's first return, at his move plus the wait; waits ended while team 2 was out;
/// protections ended by an act; deaths of a soldier already dead; and inputs after the end.
#[derive(Debug, Default)]
struct Spawned {
    back: u32,
    on_new_team: u32,
    away: u32,
    after_move: u32,
    blocked: u32,
    ended: u32,
    already_dead: u32,
    after_end: u32,
}

/// The runs' respawn inputs (8b-2), from a stream of their own and read from the game before the step, so the other
/// streams' draws do not move: each record's soldier dies one step in 600 (about every 20 s), whatever his life;
/// picks a place one step in 3,000; and while protected fires or uses an ability one step in 45, the main line
/// sending `Acted` for a protected player only. In the step before team 2's fall every soldier of it in play dies,
/// so its waits end while it is out.
fn spawns_now(game: &Game, draw: &mut ChaCha8, tick: u32) -> Vec<RespawnInput> {
    let respawn = &game.respawn;
    let mut inputs = Vec::new();
    for record in &respawn.records[..respawn.record_count] {
        let player = record.player;
        let forced = tick + 1 == OUT_AT && record.team == OUT && record.life == Life::Playing;
        if below(draw, 600) == 0 || forced {
            inputs.push(RespawnInput::Died { player });
        }
        if below(draw, 3_000) == 0 {
            let pick = if below(draw, 2) == 0 {
                SpawnPick::Ruins
            } else {
                SpawnPick::NextBuilding
            };
            inputs.push(RespawnInput::Picked { player, pick });
        }
        if respawn.protected_at(player, units_at(tick)) && below(draw, 45) == 0 {
            let kind = if below(draw, 2) == 0 {
                ActKind::Fired
            } else {
                ActKind::Ability
            };
            inputs.push(RespawnInput::Acted { player, kind });
        }
    }
    inputs
}

/// What a scripted run gave: its first game at the end, the knock-outs and the end with their ticks, the tests' books
/// at the start of the deciding tick (so the credits through the tick before), and counts of what the run met:
/// `after_end` the economy's kinds ignored after the end, `squads_after_end` the squads' kinds, `split` the split's,
/// `picks` the picks', `spawned` respawn's, `claims` the claims'.
struct Run {
    game: Game,
    /// Whether team 2's last leader waited out its window (`picks_now`).
    last_waits: bool,
    ends: Vec<(u32, MatchEvent)>,
    books_before: [Book; 3],
    joins: u32,
    leaves: u32,
    waiting: u32,
    other_team: u32,
    unknown_tier: u32,
    after_end: u32,
    /// Leader changes, by `reason`.
    leaders: [u32; 5],
    /// Changes to no leader in a squad that seats a human.
    leaderless: u32,
    refused_hand_overs: u32,
    refused_asks: u32,
    squads_after_end: u32,
    split: Split,
    picks: Picks,
    spawned: Spawned,
    claims: Claims,
}

/// Condition 5's scripted leave: whether a record of team 2 is away when its window ends, the step's own leaves and
/// joins applied; if none is, one of its players with no join in that step, drawn from the run's own stream, leaves in
/// it, before the placement point. At the runs' seeds none of its records is still on it then in the 20-minute run
/// (the game placed them in the window's step 56, his PICK-WAIT (b)), and eight are in the 35-minute run
/// (`last_waits`), its first squad picked off it, two of them away (a player with no squad and a bot), so it leaves
/// nobody in either: its fallback leave is not reached.
fn leave_one(game: &Game, ours: &[MatchInput], draw: &mut ChaCha8) -> Option<MatchInput> {
    let sends = |player: PlayerId, leave: bool| {
        ours.iter().any(|input| match *input {
            MatchInput::Left { player: who } => leave && who == player,
            MatchInput::Joined { player: who, .. } => !leave && who == player,
            _ => false,
        })
    };
    let rules = &game.rules;
    let team: Vec<(PlayerId, bool)> = rules.players[..rules.player_count]
        .iter()
        .filter(|record| record.team == OUT)
        .map(|record| (record.player, record.present))
        .collect();
    if team
        .iter()
        .any(|(player, present)| (!present || sends(*player, true)) && !sends(*player, false))
    {
        return None;
    }
    let free: Vec<PlayerId> = team
        .iter()
        .map(|(player, _)| *player)
        .filter(|player| !sends(*player, false))
        .collect();
    let count = u32::try_from(free.len()).expect("small");
    let at = usize::try_from(below(draw, u32::max(count, 1))).expect("small");
    free.get(at).map(|player| left(*player))
}

/// The runs' picks (8b-1f; the advisor agent's condition 5 of 2026-12-06), around team 2's window only. Now and then
/// one drawn from a stream of their own: one step in 30, about one a second, from 1 s before team 2's fall to 1 s
/// after its window's end, so about 15 inside the window; by one of team 2's twelve seated players, naming team 0, 1 or
/// 2 or a team the match does not have. And, read from the game before the step, one of each kind `Run::reached`
/// asserts: in the fall's own step, by a present player of team 2 (NoWindow: the window opens at the step's end); in
/// the window's first step, by each leader of a squad on team 2, naming it (TeamIsOut), by a present bot of team 2
/// (NotLeader), by a present player of team 0, naming a team the match does not have (UnknownTeam), and by a player
/// away (Away); in its second, by the leader of the first squad still on team 2, naming team 1 (taken); in its third,
/// by the leader of the squad that moved (Placed), and by the leader of the squad still on team 2 that a human leads,
/// naming the side the first took: at these seeds a squad of 4 that the side's 2 open places cannot take, so the pick
/// is refused (SideFull, part 2b; sent on purpose, as the drawn picks meet none). No drawn pick goes in those four
/// steps, so no pick comes twice in a step; with `wait`, none goes in the rest of the window either, and `scripted`
/// drops the leaves of team 2's leaders in it, so a leader is left to the end and the game places at the window's end
/// (sent on purpose: at these seeds his drawn pick in the window's step 56 is taken, or with no drawn pick his leave in
/// its step 105 passes the role to none, and the game places the rest at once, his PICK-WAIT (b)).
fn picks_now(
    game: &Game,
    squads: &Squads,
    draw: &mut ChaCha8,
    tick: u32,
    wait: bool,
) -> Vec<MatchInput> {
    let mut out = Vec::new();
    if !(OUT_AT - SECOND..=PLACED_AT + SECOND).contains(&tick) {
        return out;
    }
    let drawn = below(draw, 30) == 0 && !(wait && (OUT_AT..=PLACED_AT).contains(&tick));
    let player = PlayerId(25 + u16::from(small(draw, 12)));
    let team = TeamId(small(draw, 4));
    let rules = &game.rules;
    let records = &rules.players[..rules.player_count];
    let seated_on_two = |squad: SquadId| {
        squads
            .squads
            .iter()
            .any(|(id, seated)| *id == squad && squads.seats[usize::from(seated[0].0)].0 == OUT)
    };
    let theirs: Vec<(TeamId, Option<PlayerId>)> = rules.squads[..rules.squad_count]
        .iter()
        .filter(|record| seated_on_two(record.id))
        .map(|record| (record.team, record.leader))
        .collect();
    // The first present player of a team, or with `anyone` false its first present bot.
    let first = |on: TeamId, anyone: bool| {
        records
            .iter()
            .find(|record| record.team == on && record.present && (anyone || !record.human))
            .map(|record| record.player)
    };
    match tick.checked_sub(OUT_AT) {
        Some(0) => out.extend(first(OUT, true).map(|sender| pick(sender, T0))),
        Some(1) => {
            out.extend(
                theirs
                    .iter()
                    .filter(|(on, _)| *on == OUT)
                    .filter_map(|(_, leader)| *leader)
                    .map(|leader| pick(leader, OUT)),
            );
            out.extend(first(OUT, false).map(|bot| pick(bot, T0)));
            out.extend(first(T0, true).map(|sender| pick(sender, TeamId(3))));
            let away = records.iter().find(|record| !record.present);
            out.extend(away.map(|record| pick(record.player, T1)));
        }
        Some(2) => {
            let leader = theirs
                .iter()
                .find(|(on, leader)| *on == OUT && leader.is_some());
            out.extend(
                leader
                    .and_then(|(_, leader)| *leader)
                    .map(|leader| pick(leader, T1)),
            );
        }
        Some(3) => {
            let moved = theirs
                .iter()
                .find(|(on, leader)| *on != OUT && leader.is_some());
            out.extend(
                moved
                    .and_then(|(_, leader)| *leader)
                    .map(|leader| pick(leader, T0)),
            );
            let still = theirs
                .iter()
                .find(|(on, leader)| *on == OUT && leader.is_some());
            if let (Some((took, _)), Some((_, Some(leader)))) = (moved, still) {
                out.push(pick(*leader, *took));
            }
        }
        _ if drawn => out.push(pick(player, team)),
        _ => {}
    }
    out
}

/// Whether a step's events refuse or ignore this input.
fn answered(events: &[MatchEvent], input: &MatchInput) -> bool {
    events.iter().any(|event| match event {
        MatchEvent::Refused { input: was, .. } | MatchEvent::Ignored { input: was, .. } => {
            was == input
        }
        _ => false,
    })
}

/// The economy's scripted match (`tests_order.rs`: three teams of twelve, joins, leaves, joins naming another team,
/// buys, holds, harvesters, repair bots and holograms) for `ticks` steps, played through both rule modules in three
/// input orders: its joins and leaves go to the match rules alone, which hand the economy what it follows; its own
/// knock-out and moves (8b-1a's stand-ins) are left out. Team 2 falls when that script knocks it out (`OUT_AT`, 15:00),
/// and the match goes on: its players wait on it while picks come now and then, refused, ignored and taken, and a
/// squad whose leader's pick is taken moves in its step (8b-1f, `picks_now`); when no leader is left on it (his
/// PICK-WAIT (b), part 2b), or with `last_waits` when the window ends (`PLACED_AT`, 15:15), the game places what is
/// left of its three squads and its two players with no squad on teams 0 and 1 (8b-1e), the script learning each move
/// from the economy's events; if none of those left at the window's end is away then, the run makes one leave in that
/// step (`leave_one`). A tier now and then, for a team of the match or none; in step `decides`, teams 0 and 1
/// set even on tiers, and with `fall` their last buildings fall in it. Its joins name squads and bots, with
/// activities, hand-overs and ask-backs (`Squads`), on an AFK time of 2 s: the script's joins (4 in 1,000 a tick for
/// each player) restart each clock about every 8 s, so the placeholder's 60 s would rarely come due. After each tick,
/// `squads_hold`; nothing placed or moved but inside the window (`OUT_AT` + 1 to `PLACED_AT`), a squad picked moved in
/// its leader's pick's step to the side the pick names, the game placing only at `PLACED_AT` or in a step after which
/// no leader is left on team 2, its squads placed then with none, and a leader left on it after any other step of the
/// window while a record of it waits; no record left on team 2 from `PLACED_AT` on. Respawn steps in every game too
/// (8b-2), on the main line's deaths, picks and acts from a stream of its own (`spawns_now`): after each tick, every
/// soldier back stands at his team's barracks (its one building) with his protection from that tick; none comes back
/// on team 2 from its fall on; a wait ends blocked only while team 2 is out, on it; and a moved player first comes
/// back on his new team at his move plus the wait.
/// The claims are read each step (`Claims`); a run past 21:00 holds a squad (`HELD_AT`) till two claims lapse in it.
fn scripted(ticks: u32, decides: u32, fall: bool, last_waits: bool) -> Run {
    let mut start = Game::on(&SCRIPTED, EconomyTuning::PLACEHOLDER);
    start.table = afk(2 * UNITS_PER_SECOND);
    let mut games = [start.clone(), start.clone(), start];
    let mut script = Script::new(&games[0].economy);
    let mut squads = Squads::new();
    let mut order = ChaCha8::new(&[9; SEED_BYTES], 3);
    let mut tiers = ChaCha8::new(&[5; SEED_BYTES], 4);
    let mut leaver = ChaCha8::new(&[13; SEED_BYTES], 9);
    let mut chooser = ChaCha8::new(&[17; SEED_BYTES], 15);
    let mut deaths = ChaCha8::new(&[19; SEED_BYTES], 21);
    let (wait, shield) = (
        games[0].spawn_table.respawn_wait.div_ceil(UNITS_PER_TICK),
        u64::from(games[0].spawn_table.spawn_protection),
    );
    let (mut spawned, mut moved_at) = (Spawned::default(), [None; 256]);
    let (mut split, mut picks, mut claims) =
        (Split::default(), Picks::default(), Claims::default());
    let (mut ends, mut books_before) = (Vec::new(), [Book::default(); 3]);
    let (mut joins, mut leaves, mut waiting, mut other_team, mut unknown_tier, mut after_end) =
        (0, 0, 0, 0, 0, 0);
    let (mut told, mut named, mut leaders) = ([None; 256], [None; 256], [0; 5]);
    let (mut leaderless, mut refused_hand_overs, mut refused_asks, mut squads_after_end) =
        (0, 0, 0, 0);
    // The held squad (`HELD_AT`) and its two humans: from the hold's step 1, the one who led then and the other.
    let held = squads.squads[1].0;
    let pair: Vec<PlayerId> = squads.squads[1]
        .1
        .iter()
        .copied()
        .filter(|player| squads.seats[usize::from(player.0)].2)
        .collect();
    let (mut first, mut other) = (pair[0], pair[1]);
    for tick in 0..ticks {
        let (mut ours, mut economy) = (Vec::new(), Vec::new());
        let step = tick.checked_sub(HELD_AT - 1).unwrap_or(u32::MAX);
        if step == 1 {
            first = games[0].leader(held).expect("a human leads");
            other = if pair[0] == first { pair[1] } else { pair[0] };
        }
        // With `last_waits`, the script's leaves of a leader of a squad on team 2 are dropped inside its window too.
        let leading = if last_waits && (OUT_AT..PLACED_AT).contains(&tick) {
            squad_leaders(&games[0], OUT)
        } else {
            Vec::new()
        };
        let dropped = |input: &Input| match *input {
            Input::Joined { player, .. } => {
                (1..=HELD_END).contains(&step) && player == first
                    || (LEFT_AGAIN..=HELD_END).contains(&step) && player == other
            }
            Input::Left { player } => {
                (1..LEFT_AGAIN).contains(&step) && player == other || leading.contains(&player)
            }
            _ => false,
        };
        let drawn = script.inputs(tick);
        for input in drawn.into_iter().filter(|input| !dropped(input)) {
            match input {
                Input::Joined { player, team } => ours.push(squads.join(player, team)),
                Input::Left { player } => ours.push(left(player)),
                Input::TeamOut { .. } | Input::PlayerMoved { .. } => {}
                other => economy.push(other),
            }
        }
        ours.extend(match step {
            0 => vec![squads.join(first, T0), squads.join(other, T0)],
            1 | 3 => vec![left(first)],
            2 => vec![squads.join(first, T0)],
            LEFT_AGAIN => vec![left(other)],
            _ => Vec::new(),
        });
        ours.extend(squads.inputs(tick));
        if tick != decides && below(&mut tiers, 300) == 0 {
            let team = TeamId(small(&mut tiers, 4));
            ours.push(tier(team, small(&mut tiers, 4)));
        }
        if tick == OUT_AT {
            ours.push(fell(OUT.0));
        }
        if tick == PLACED_AT {
            ours.extend(leave_one(&games[0], &ours, &mut leaver));
        }
        // Each pick with its sender's squad before the step.
        let asked: Vec<(MatchInput, Option<SquadId>)> =
            picks_now(&games[0], &squads, &mut chooser, tick, last_waits)
                .into_iter()
                .map(|input| {
                    let sender = match input {
                        MatchInput::SidePick { player, .. } => Some(player),
                        _ => None,
                    };
                    let rules = &games[0].rules;
                    let squad = rules.players[..rules.player_count]
                        .iter()
                        .find(|record| Some(record.player) == sender)
                        .and_then(|record| record.squad);
                    (input, squad)
                })
                .collect();
        ours.extend(asked.iter().map(|(input, _)| *input));
        if tick == decides {
            ours.extend([tier(T0, 2), tier(T1, 2)]);
            if fall {
                ours.extend([fell(0), fell(1)]);
            }
            books_before = games[0].books;
            split.restarts_before = split.restarts;
        }
        let spawns = spawns_now(&games[0], &mut deaths, tick);
        let rules = &games[0].rules;
        let before: Vec<Before> = rules.squads[..rules.squad_count]
            .iter()
            .map(|record| (record.id, record.leader, record.claim))
            .collect();
        let one = lockstep(&mut games, &mut order, &ours, &economy, &spawns);
        let events = said(&one.said);
        claims.step(&games[0], tick, &before, &events);
        // The held squad's two claims stand until their steps and lapse in them: the record drops each in its step.
        if [LEFT_AGAIN - 1, HELD_END].contains(&step) {
            let holder = if step == HELD_END { other } else { first };
            let was = before
                .iter()
                .find_map(|&(id, _, claim)| claim.filter(|_| id == held));
            assert_eq!(
                (
                    was.map(|claim| claim.holder),
                    games[0].claim(held),
                    games[0].held(held)
                ),
                (Some(holder), None, None),
                "tick {tick}"
            );
        }
        // A pick neither refused nor ignored was taken: his squad moves in this step, to the side it names (a side that
        // cannot take it is refused SideFull, part 2b, which the window's third step sends on purpose: `picks_now`).
        let mut picked = Vec::new();
        for (input, squad) in &asked {
            if answered(&events, input) {
                continue;
            }
            let (MatchInput::SidePick { team, .. }, Some(squad)) = (*input, *squad) else {
                panic!("tick {tick}: {input:?} taken with no squad");
            };
            assert!(
                events.contains(&sent(Placed::Squad(squad), OUT, team)),
                "tick {tick}: {input:?} taken, {events:?}"
            );
            picked.push(squad);
            picks.taken += 1;
        }
        for event in events {
            match event {
                MatchEvent::KnockedOut { .. } | MatchEvent::Ended { .. } => {
                    ends.push((tick, event));
                }
                MatchEvent::SquadPlaced { placed, from, to } => {
                    assert!(
                        from == OUT && (OUT_AT + 1..=PLACED_AT).contains(&tick),
                        "tick {tick}: {event:?}"
                    );
                    // A squad its leader picked moves in his pick's step; the game places the rest, the players with
                    // no squad and the bots' squad among them, in the window's last step, or before it only in the
                    // step no leader is left on team 2 (his PICK-WAIT (b)), so each squad it places then has none.
                    match placed {
                        Placed::Squad(squad) if picked.contains(&squad) => split.picked += 1,
                        Placed::Squad(_) | Placed::Alone(_) => {
                            if tick < PLACED_AT {
                                if let Placed::Squad(squad) = placed {
                                    assert_eq!(
                                        games[0].leader(squad),
                                        None,
                                        "tick {tick}: {event:?}"
                                    );
                                }
                                split.early += 1;
                            }
                            split.by_game += 1;
                        }
                    }
                    match placed {
                        Placed::Squad(_) => split.squads += 1,
                        Placed::Alone(_) => split.alone += 1,
                    }
                    split.units[usize::from(to.0)] += 1;
                }
                MatchEvent::Refused {
                    why,
                    input: MatchInput::SidePick { .. },
                    ..
                }
                | MatchEvent::Ignored {
                    why,
                    input: MatchInput::SidePick { .. },
                } => picks.count(why, tick),
                MatchEvent::LeaderChanged { squad, leader, why } => {
                    assert!(
                        tick <= decides,
                        "tick {tick}: a leader changed after the end"
                    );
                    let place = &mut told[usize::from(squad.0)];
                    assert_ne!(
                        *place, leader,
                        "tick {tick}: {squad:?}, the leader in place"
                    );
                    *place = leader;
                    leaders[reason(why)] += 1;
                    let rules = &games[0].rules;
                    if leader.is_none()
                        && rules.players[..rules.player_count]
                            .iter()
                            .any(|player| player.squad == Some(squad) && player.human)
                    {
                        leaderless += 1;
                    }
                }
                MatchEvent::Refused {
                    why: MatchRefusal::OtherTeam,
                    ..
                } => other_team += 1,
                MatchEvent::Refused {
                    why: MatchRefusal::NotLeader | MatchRefusal::NotAMember | MatchRefusal::Idle,
                    input: MatchInput::HandOver { .. },
                    ..
                } => refused_hand_overs += 1,
                MatchEvent::Refused {
                    why: MatchRefusal::NoClaim,
                    input: MatchInput::AskBack { .. },
                    ..
                } => refused_asks += 1,
                MatchEvent::Ignored {
                    why: MatchRefusal::UnknownTeam,
                    input: MatchInput::TechTier { .. },
                } => unknown_tier += 1,
                MatchEvent::Ignored {
                    why: MatchRefusal::Away,
                    input:
                        MatchInput::Activity { .. }
                        | MatchInput::HandOver { .. }
                        | MatchInput::AskBack { .. },
                } => {}
                MatchEvent::Ignored {
                    why: MatchRefusal::MatchOver,
                    input:
                        MatchInput::Activity { .. }
                        | MatchInput::HandOver { .. }
                        | MatchInput::AskBack { .. },
                } => squads_after_end += 1,
                MatchEvent::Ignored {
                    why: MatchRefusal::MatchOver,
                    ..
                } => after_end += 1,
                other => panic!("tick {tick}: {other:?}"),
            }
        }
        squads_hold(&games[0], &told, &mut named, tick);
        let rules = &games[0].rules;
        let records = &rules.players[..rules.player_count];
        for input in &one.handed {
            match *input {
                Input::Joined { team, .. } => {
                    joins += 1;
                    if team == OUT && tick > OUT_AT {
                        waiting += 1;
                    }
                }
                Input::Left { .. } => leaves += 1,
                Input::PlayerMoved { player, team } => {
                    assert!(
                        (OUT_AT + 1..=PLACED_AT).contains(&tick),
                        "tick {tick}: {input:?}"
                    );
                    split.moved[usize::from(team.0)] += 1;
                    let record = records
                        .iter()
                        .find(|record| record.player == player)
                        .expect("a record");
                    split.away += u32::from(!record.present);
                    split.bots += u32::from(!record.human);
                    moved_at[usize::from(player.0)] = Some(tick);
                }
                Input::TeamOut { .. } => {}
                other => panic!("tick {tick}: handed {other:?}"),
            }
        }
        if tick >= PLACED_AT {
            assert!(
                records.iter().all(|record| record.team != OUT),
                "tick {tick}: a record on team 2 after its window"
            );
        }
        // And always then: while a record of team 2 waits inside its window, a leader is left on it, who may pick.
        if (OUT_AT + 1..PLACED_AT).contains(&tick)
            && records.iter().any(|record| record.team == OUT)
        {
            assert!(
                !squad_leaders(&games[0], OUT).is_empty(),
                "tick {tick}: no leader left on team 2"
            );
        }
        for stamped in &one.respawn {
            let record = |player: PlayerId| {
                records
                    .iter()
                    .find(|record| record.player == player)
                    .expect("a record")
            };
            match stamped.event {
                RespawnEvent::Respawned {
                    player,
                    team,
                    place,
                    protection,
                } => {
                    let start = units_at(tick);
                    assert_eq!(
                        (place, protection),
                        (
                            SpawnPlace::Standing(BuildingId(team.0)),
                            Protection {
                                start,
                                end: start + shield
                            }
                        ),
                        "tick {tick}: {stamped:?}"
                    );
                    assert!(team != OUT || tick < OUT_AT, "tick {tick}: {stamped:?}");
                    assert_eq!(team, record(player).team, "tick {tick}: {stamped:?}");
                    spawned.back += 1;
                    spawned.on_new_team += u32::from(team != squads.seats[usize::from(player.0)].0);
                    spawned.away += u32::from(!record(player).present);
                    if let Some(moved) = moved_at[usize::from(player.0)].take() {
                        assert_eq!(
                            tick,
                            moved + wait,
                            "tick {tick}: {stamped:?}, moved at {moved}"
                        );
                        spawned.after_move += 1;
                    }
                }
                RespawnEvent::SpawnBlocked { player } => {
                    assert!(
                        (OUT_AT..PLACED_AT).contains(&tick) && record(player).team == OUT,
                        "tick {tick}: {stamped:?}"
                    );
                    spawned.blocked += 1;
                }
                RespawnEvent::ProtectionEnded { .. } => spawned.ended += 1,
                RespawnEvent::Ignored {
                    why: RespawnRefusal::Ended,
                    ..
                } => {
                    assert!(tick > decides, "tick {tick}: {stamped:?}");
                    spawned.after_end += 1;
                }
                RespawnEvent::Ignored {
                    why: RespawnRefusal::AlreadyDead,
                    input: RespawnInput::Died { .. },
                } => spawned.already_dead += 1,
                // An act in the step its soldier died or moved in: his protection ended with no event.
                RespawnEvent::Ignored {
                    why: RespawnRefusal::NotProtected,
                    input: RespawnInput::Acted { .. },
                } => {}
                other => panic!("tick {tick}: respawn {other:?}"),
            }
        }
        for (total, paid) in split.restarts.iter_mut().zip(restarts(&one.events)) {
            *total += paid;
        }
        if tick > decides {
            assert!(one.handed.is_empty(), "tick {tick}: handed after the end");
        }
        script.learn(&one.events);
    }
    assert!(
        moved_at.iter().all(Option::is_none),
        "a moved player not back: {moved_at:?}"
    );
    let [game, ..] = games;
    Run {
        game,
        last_waits,
        ends,
        books_before,
        joins,
        leaves,
        waiting,
        other_team,
        unknown_tier,
        after_end,
        leaders,
        leaderless,
        refused_hand_overs,
        refused_asks,
        squads_after_end,
        split,
        picks,
        spawned,
        claims,
    }
}

impl Run {
    /// The run reached what the checks hold: joins and leaves handed on, team 2's players back on it while it waited,
    /// joins naming another team refused, tiers of no team ignored, inputs after the end ignored, and refunds and
    /// spending on every team before the end. Of the squads (condition 5): a leader change for each of the five
    /// reasons, a change to no leader in a squad that seats a human, a refused hand-over and a refused ask-back. Of the
    /// split (condition 5 of 2026-12-05, in players since 2a): team 2's three squads and two players with no squad
    /// placed, its twelve players shared 6 and 6 (players and buildings level, so the coin is read, but the closest
    /// sharing is exact and it decides nothing at these seeds), two units to team 0 (the second squad and the bots'
    /// squad) and three to team 1 (the first squad, picked, and the two players with no squad), its four bots and a
    /// player away among them (`leave_one` makes one away if the draw leaves none); each side's restart credits 600
    /// for each player it took, every one of them paid before the deciding tick, so among the credits 1g read. Of the
    /// picks (8b-1f's condition 5): one taken or more, the one sent on purpose to a side that cannot take its squad
    /// refused (SideFull, part 2b), and each refusal and ignored pick the run sends met (NotLeader, Placed, TeamIsOut,
    /// NoWindow, UnknownTeam, Away); each squad a pick moved counted once, and the game placing the rest, the bots'
    /// squad and the two players with no squad among them (at most two squads have a leader to pick: the bots' squad
    /// has none): in the step the second squad's leader picked, at these seeds, as no leader is left then (his
    /// PICK-WAIT (b)), or with `last_waits` at the window's end (the timer), one run each. Of respawn (8b-2):
    /// soldiers back, also on the team the split moved them to and while away, each moved player's first return,
    /// waits blocked, protections ended by an act, deaths of a soldier already dead and inputs after the end. Of the
    /// claims (the 7 December step's part 1): earned at a leave and of those asked back, replaced, kept by an idle
    /// holder who left, and AFK losses that earned none; the lapses come with the held squad (`HELD_AT`).
    fn reached(&self) {
        let split = &self.split;
        assert_eq!(
            (split.squads, split.alone, split.units, split.moved),
            (3, 2, [2, 3, 0], [6, 6, 0]),
            "{split:?}"
        );
        let picks = &self.picks;
        assert!(
            picks.taken > 0
                && picks.side_full == 1
                && picks.not_leader > 0
                && picks.placed > 0
                && picks.team_is_out > 0
                && picks.no_window > 0
                && picks.unknown_team > 0
                && picks.away > 0,
            "{picks:?}"
        );
        assert_eq!(
            (split.picked, split.by_game),
            (picks.taken, 5 - picks.taken),
            "{split:?}, {picks:?}"
        );
        assert!(split.by_game >= 3, "{split:?}");
        let early = if self.last_waits { 0 } else { split.by_game };
        assert_eq!(split.early, early, "{split:?}");
        assert!(split.away > 0 && split.bots == 4, "{split:?}");
        assert_eq!(
            split.restarts,
            split.moved.map(|players| 600 * u64::from(players)),
            "{split:?}"
        );
        assert_eq!(split.restarts_before, split.restarts, "{split:?}");
        let (leaders, leaderless) = (self.leaders, self.leaderless);
        assert!(
            leaders.iter().all(|count| *count > 0) && leaderless > 0,
            "{leaders:?}, {leaderless}"
        );
        let (hand_overs, asks, squads_after_end) = (
            self.refused_hand_overs,
            self.refused_asks,
            self.squads_after_end,
        );
        assert!(
            hand_overs > 0 && asks > 0 && squads_after_end > 0,
            "{hand_overs}, {asks}, {squads_after_end}"
        );
        let (joins, leaves, waiting) = (self.joins, self.leaves, self.waiting);
        assert!(
            joins > 1_000 && leaves > 500,
            "{joins} joins, {leaves} leaves"
        );
        // Team 2's first squad leaves it at its leader's pick in the window's step 2, so its eight other records wait
        // on it until the game places them: in its step 56 (the 20-minute run) or 450 (`last_waits`, the 35-minute
        // run, the runs sharing their first 20 minutes but there): at the script's 4 joins in 1,000 steps for each,
        // about 8 x 54 x 0.004, 2, and 8 x 448 x 0.004, 14, are expected; 1 and 11 at these seeds (8b-1e's runs, where
        // all twelve waited, counted more than 10).
        assert_eq!(
            waiting,
            if self.last_waits { 11 } else { 1 },
            "{waiting} joins of team 2's players between its fall and its placing"
        );
        let (other_team, unknown_tier, after_end) =
            (self.other_team, self.unknown_tier, self.after_end);
        assert!(other_team > 1_000, "{other_team} joins naming another team");
        assert!(
            unknown_tier > 0 && after_end > 100,
            "{unknown_tier}, {after_end}"
        );
        assert!(
            self.books_before
                .iter()
                .all(|book| book.refunds > 0 && book.out > 0),
            "{:?}",
            self.books_before
        );
        // Respawn (8b-2): the twelve players team 2's split moved each first back at his move plus the wait; with
        // `last_waits`, the eight records left on it through its window (its second squad, its bots' squad and its two
        // players with no squad), all dead from the step before its fall, each blocked once, at these seeds, and none
        // in the 20-minute run, whose game places them before their waits end; and of the rest, more than a thousand
        // soldiers back (1,385 and 2,550 at these seeds), back again on a team the split moved them to, and while away.
        let spawned = &self.spawned;
        assert_eq!(
            (spawned.after_move, spawned.blocked),
            (12, if self.last_waits { 8 } else { 0 }),
            "{spawned:?}"
        );
        assert!(
            spawned.back > 1_000
                && spawned.on_new_team > spawned.after_move
                && spawned.away > 0
                && spawned.ended > 0
                && spawned.already_dead > 0
                && spawned.after_end > 0,
            "{spawned:?}"
        );
        let claims = &self.claims;
        assert!(
            claims.at_leave > 0
                && claims.leave_asked > 0
                && claims.replaced > 0
                && claims.kept_away > 0
                && claims.unearned > 0,
            "{claims:?}"
        );
    }

    /// Teams 0 and 1's credits through the tick before the deciding one, by the tests' own books; which is ahead on
    /// them, as `ahead` marks it; and so the winner.
    fn credits(&self) -> (u64, u64, [bool; 3], TeamId) {
        let (ours, theirs) = (self.books_before[0].earned, self.books_before[1].earned);
        assert_ne!(ours, theirs, "the credits decide");
        if ours > theirs {
            (ours, theirs, [true, false, false], T0)
        } else {
            (ours, theirs, [false, true, false], T1)
        }
    }
}

/// The scripted match for 20 minutes: team 2 falls at 15:00, its leaders pick sides, one refused as the side cannot
/// take his squad (SideFull, part 2b), and the game places the rest on teams 0 and 1 in the step his next pick is
/// taken, as no leader is left (his PICK-WAIT (b)); teams 0 and 1 fall together at 19:30 on equal tiers, and 1g
/// decides between them on the credits each earned through the tick before.
/// Its showdown's record, checked whole against the tests' books: no building stands among them, both are ahead at the
/// first two clashes, and team 2 is not listed.
#[test]
fn twenty_minutes_of_both_rule_modules_in_any_order_agree_and_end_by_1g_on_the_credits() {
    let run = scripted(20 * 60 * SECOND, BOTH_OUT_AT, true, false);
    let (ours, theirs, on_credits, winner) = run.credits();
    let Some((BOTH_OUT_AT, Some(won), ending @ Ending::NoneLeft(showdown))) = run.game.result()
    else {
        panic!("{:?}", run.game.result());
    };
    assert_eq!(won, winner);
    assert_eq!(
        run.ends,
        [
            (OUT_AT, out(OUT)),
            (BOTH_OUT_AT, out(T0)),
            (BOTH_OUT_AT, out(T1)),
            (BOTH_OUT_AT, MatchEvent::Ended { ending })
        ]
    );
    assert_eq!(
        whole(&showdown),
        (
            [Some((0, 2, ours)), Some((0, 2, theirs)), None],
            [
                Some([true, true, false]),
                Some([true, true, false]),
                Some(on_credits)
            ],
            Outcome::Won {
                team: winner,
                by: Clash::Earned
            }
        )
    );
    run.reached();
}

/// The scripted match for 35 minutes and 30 s on the placeholder's time limit: team 2 falls at 15:00, its leaders pick
/// sides, one refused as the side cannot take his squad (SideFull, part 2b), who then waits out the window
/// (`last_waits`), so the game places the rest on teams 0 and 1 at 15:15, and teams 0 and 1 stand with their one
/// building each on equal tiers when step 63,000, the first that starts at 35:00, times out, so all three clashes run
/// and the credits decide, each side's restart credits among them (RESTART-600 (a) with EARNED's letter:
/// `Run::reached`). Its showdown's record, checked whole against the tests' books; the last 30 s meet the match's end.
#[test]
fn thirty_five_minutes_in_any_order_end_at_the_time_limit_by_1g_on_the_credits() {
    assert_eq!(
        (TIME_OUT_AT, MatchTuning::PLACEHOLDER.time_limit),
        (63_000, Some(6_300_000))
    );
    let run = scripted(TIME_OUT_AT + 30 * SECOND, TIME_OUT_AT, false, true);
    let (ours, theirs, on_credits, winner) = run.credits();
    let Some((TIME_OUT_AT, Some(won), ending @ Ending::TimeOut(showdown))) = run.game.result()
    else {
        panic!("{:?}", run.game.result());
    };
    assert_eq!(won, winner);
    assert_eq!(
        run.ends,
        [
            (OUT_AT, out(OUT)),
            (TIME_OUT_AT, MatchEvent::Ended { ending })
        ]
    );
    assert_eq!(
        whole(&showdown),
        (
            [Some((1, 2, ours)), Some((1, 2, theirs)), None],
            [
                Some([true, true, false]),
                Some([true, true, false]),
                Some(on_credits)
            ],
            Outcome::Won {
                team: winner,
                by: Clash::Earned
            }
        )
    );
    run.reached();
    let claims = &run.claims;
    assert!(
        claims.lapsed_back > 0 && claims.lapsed_away > 0,
        "{claims:?}"
    );
}

/// Two teams of four and newcomers for 90 s: joins, leaves, joins naming the other team, tiers, and the free
/// harvesters' runs. Team 1's building that does not count falls at 0:20 and one of team 0's that count at 0:40; team
/// 1's last one that counts falls at 1:00 and ends the match, and the last 30 s of inputs meet its end.
#[test]
fn a_two_team_match_in_any_order_ends_at_its_first_knock_out() {
    let start = Game::on(&TWO, EconomyTuning::PLACEHOLDER);
    let free = [T0, T1].map(|team| start.economy.free_harvester(team).expect("a team"));
    let mut games = [start.clone(), start.clone(), start];
    let mut draw = ChaCha8::new(&[3; SEED_BYTES], 5);
    let mut order = ChaCha8::new(&[4; SEED_BYTES], 6);
    let (mut other_team, mut runs, mut after_end) = (0, 0, 0);
    for tick in 0..90 * SECOND {
        let (mut ours, mut economy) = (Vec::new(), Vec::new());
        for id in 1..=8 {
            let (player, team, other) = if id <= 4 {
                (PlayerId(id), T0, T1)
            } else {
                (PlayerId(id), T1, T0)
            };
            if tick == 0 || below(&mut draw, 100) < 2 {
                ours.push(joined(player, team));
            }
            if below(&mut draw, 100) == 0 {
                ours.push(left(player));
            }
            if below(&mut draw, 200) == 0 {
                ours.push(joined(player, other));
            }
        }
        if below(&mut draw, 300) == 0 {
            let newcomer = PlayerId(9 + u16::from(small(&mut draw, 8)));
            ours.push(joined(newcomer, TeamId(small(&mut draw, 2))));
        }
        if below(&mut draw, 100) == 0 {
            ours.push(tier(TeamId(small(&mut draw, 2)), small(&mut draw, 4)));
        }
        for (harvester, point) in free.into_iter().zip([PointId(1), PointId(2)]) {
            if tick == 1 {
                economy.push(drive(harvester, point));
            }
            if below(&mut draw, 100) < 3 {
                economy.push(Input::HarvesterLoaded { harvester });
            }
            if below(&mut draw, 100) < 3 {
                economy.push(Input::HarvesterDeposited { harvester });
            }
        }
        match tick {
            _ if tick == 20 * SECOND => ours.push(fell(3)),
            _ if tick == 40 * SECOND => ours.push(fell(2)),
            _ if tick == 60 * SECOND => ours.push(fell(1)),
            _ => {}
        }
        let one = lockstep(&mut games, &mut order, &ours, &economy, &[]);
        for event in said(&one.said) {
            match event {
                MatchEvent::Refused {
                    why: MatchRefusal::OtherTeam,
                    ..
                } => other_team += 1,
                MatchEvent::Ignored {
                    why: MatchRefusal::MatchOver,
                    ..
                } => after_end += 1,
                MatchEvent::KnockedOut { team: T1 } | MatchEvent::Ended { .. } => {
                    assert_eq!(tick, 60 * SECOND);
                }
                other => panic!("tick {tick}: {other:?}"),
            }
        }
        runs += one
            .events
            .iter()
            .filter(|stamped| matches!(stamped.event, Event::RunPaid { .. }))
            .count();
    }
    assert_eq!(
        games[0].result(),
        Some((60 * SECOND, Some(T0), Ending::LastStanding { winner: T0 }))
    );
    assert!(games[0].rules.player_count > 8, "newcomers joined");
    assert!(
        other_team > 0 && runs > 0 && after_end > 50,
        "{other_team} joins naming the other team, {runs} runs, {after_end} after the end"
    );
}
