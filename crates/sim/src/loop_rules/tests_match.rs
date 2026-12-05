#![cfg(test)]
//! The match rules of 8b-1b and 8b-1c with exact events: a team knocked out when its last building that counts falls,
//! a match's end by it (the last team standing, or 1g among the teams that fell in one tick) or by its time limit (1g
//! among the teams standing), the showdown's record, who joins and leaves, and who may see what; the order of
//! `MatchInput`'s kinds; and scripted matches played in three input orders. Every test steps the match rules and the
//! economy together, as the wiring will, in the tick order `match_rules.rs` states, and checks after every tick that
//! the two agree on every player, team, knock-out and tick, and that each team's credits add up (the advisor agent's
//! conditions 5 and 6 of 2026-12-04, with the look's L6). Each showdown is checked against values written by hand,
//! never against `decide`. The match's events are read through a filter of the kinds 8b-1b and 8b-1c tell (8b-1b's
//! condition 13): later parts add kinds that no test here reads.

use super::economy::{
    BuildingSetup, Economy, EconomySetup, Event, Input, MAX_BUILDINGS, MAX_PLAYER_RECORDS,
    PointSetup, Reason, Refusal, Stamped, Way,
};
use super::ids::{BuildingId, PlayerId, PointId, SquadId, TeamId};
use super::match_rules::{
    Clash, EarnedMeter, Ending, MatchEvent, MatchInput, MatchRefusal, MatchRules, MatchSetup,
    MatchSetupError, MatchStamped, Outcome, PlayerTeams, Showdown, Standing, decide,
};
use super::tests_order::{OUT, OUT_AT, Script};
use super::tests_rules::{A, B, ENEMY, POINTS, SECOND, SETUP, T0, T1, T2, drive, has, no_silo};
use super::tuning::{
    CheckedMatchTuning, CheckedTuning, EconomyTuning, MAX_SQUAD, MatchTuning, MatchTuningError,
};
use super::view::{Seen, Visibility};
use crate::time::{UNITS_PER_SECOND, UNITS_PER_TICK};
use crate::{ChaCha8, SEED_BYTES};

/// A player of team 2, and a newcomer.
const X: PlayerId = PlayerId(60);
const NEW: PlayerId = PlayerId(70);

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
const THREE: MatchSetup<'static> = MatchSetup {
    economy: EconomySetup {
        teams: 3,
        points: &POINTS,
        buildings: &BUILDINGS,
    },
    counts: &COUNTS,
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
const TWO: MatchSetup<'static> = MatchSetup {
    economy: EconomySetup {
        teams: 2,
        points: &TWO_POINTS,
        buildings: &TWO_BUILDINGS,
    },
    counts: &TWO_COUNTS,
};

/// The economy's scripted match (`tests_order.rs`): one building per team, each counting.
const SCRIPTED: MatchSetup<'static> = MatchSetup {
    economy: SETUP,
    counts: &[true, true, true],
};

fn joined(player: PlayerId, team: TeamId) -> MatchInput {
    MatchInput::Joined {
        player,
        team,
        squad: None,
        human: true,
    }
}

const fn left(player: PlayerId) -> MatchInput {
    MatchInput::Left { player }
}

const fn fell(building: u8) -> MatchInput {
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

fn refused(input: MatchInput, why: MatchRefusal) -> MatchEvent {
    let MatchInput::Joined { player, team, .. } = input else {
        panic!("only a join is refused: {input:?}");
    };
    MatchEvent::Refused {
        player,
        team,
        input,
        why,
    }
}

/// A tick's match events without their stamps, of this change-set's kinds only (its condition 13).
fn said(stamped: &[MatchStamped]) -> Vec<MatchEvent> {
    stamped
        .iter()
        .map(|stamped| stamped.event)
        .filter(|event| {
            matches!(
                event,
                MatchEvent::KnockedOut { .. }
                    | MatchEvent::Ended { .. }
                    | MatchEvent::Refused { .. }
                    | MatchEvent::Ignored { .. }
            )
        })
        .collect()
}

/// What a tick handed the economy, of this change-set's kinds only (its condition 13, kept for the hand-offs too: the
/// split, 8b-1e, hands on moves).
fn handed(inputs: &[Input]) -> Vec<Input> {
    inputs
        .iter()
        .copied()
        .filter(|input| {
            matches!(
                input,
                Input::Left { .. } | Input::Joined { .. } | Input::TeamOut { .. }
            )
        })
        .collect()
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

/// What one tick gave: the match's events, what the match rules handed the economy, and the economy's events.
#[derive(Debug, PartialEq, Eq)]
struct Tick {
    said: Vec<MatchStamped>,
    handed: Vec<Input>,
    events: Vec<Stamped>,
}

/// Both rule modules, stepped as the wiring will step them, with the earned meter and the tests' own books.
#[derive(Debug, Clone)]
struct Game {
    rules: MatchRules,
    economy: Economy,
    meter: EarnedMeter,
    books: [Book; 3],
    tuning: CheckedTuning<'static>,
    table: CheckedMatchTuning,
}

impl Game {
    /// Both modules made from one setup (the engine architect's EA 10).
    fn on(setup: &MatchSetup<'_>, tuning: EconomyTuning<'static>) -> Self {
        Self {
            rules: MatchRules::new(setup).expect("a setup that passes"),
            economy: Economy::new(&setup.economy).expect("a setup that passes"),
            meter: EarnedMeter::new(),
            books: [Book::default(); 3],
            tuning: tuning.check().expect("a table that passes"),
            table: MatchTuning::PLACEHOLDER
                .check()
                .expect("a table that passes"),
        }
    }

    /// Three teams with no silo pay, so a team's credits are its start money and what a test pays it.
    fn new() -> Self {
        Self::on(&THREE, no_silo())
    }

    /// One tick in `match_rules.rs`'s order: the match rules step on `inputs`, reading the economy's events through
    /// the tick before; what they hand the economy joins `economy`; the economy steps, and the meter reads its events.
    /// Then the two modules are checked to agree. The wiring stops the economy and the meter after the end's tick; the
    /// tests step on past it only to show that every input is ignored and that the showdown does not move, while the
    /// economy and the live earned view go on (`the_showdown_keeps_its_values_while_the_economy_steps_on`).
    fn step(&mut self, inputs: &[MatchInput], economy: &[Input]) -> Tick {
        let mut inputs = inputs.to_vec();
        let (mut said, mut handed, mut events) = (Vec::new(), Vec::new(), Vec::new());
        self.rules.step(
            &self.table,
            &self.meter,
            &mut inputs,
            &mut said,
            &mut handed,
        );
        let mut fed = handed.clone();
        fed.extend_from_slice(economy);
        self.economy.step(&self.tuning, &mut fed, &mut events);
        for stamped in &events {
            self.meter.observe(stamped);
            self.book(stamped);
        }
        self.agree(&events);
        Tick {
            said,
            handed,
            events,
        }
    }

    /// One tick of match inputs alone: the match's events.
    fn go(&mut self, inputs: &[MatchInput]) -> Vec<MatchEvent> {
        said(&self.step(inputs, &[]).said)
    }

    fn idle(&mut self, ticks: u32) {
        for _ in 0..ticks {
            self.step(&[], &[]);
        }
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
    /// credits in but its refunds, and that with its refunds is what went out plus its players' wallets.
    fn agree(&self, events: &[Stamped]) {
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
    }

    /// Each player's id, first team and team now, as the match's view gives them.
    fn teams(&self) -> Vec<(PlayerId, TeamId, TeamId)> {
        self.rules
            .players()
            .map(|seen| (seen.value.player, seen.value.first, seen.value.team))
            .collect()
    }

    /// Present in the economy, and so in the match rules (`agree`).
    fn present(&self, player: PlayerId) -> bool {
        self.economy.present_index(player).is_some()
    }

    fn result(&self) -> Option<(u32, Option<TeamId>, Ending)> {
        self.rules
            .result()
            .map(|seen| (seen.value.tick(), seen.value.winner(), seen.value.ending()))
    }
}

// ---- a team knocked out ---------------------------------------------------------------------------------------------

#[test]
fn a_team_is_knocked_out_when_its_last_building_that_counts_falls_and_nothing_else_holds_it() {
    let mut game = Game::new();
    game.go(&[joined(A, T0), joined(ENEMY, T1), joined(X, T2)]);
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
fn a_team_of_three_knocked_out_stays_on_its_team_and_waits_while_the_match_goes_on() {
    let mut game = Game::new();
    game.go(&[
        joined(A, T0),
        joined(B, T0),
        joined(ENEMY, T1),
        joined(X, T2),
    ]);
    game.go(&[left(B)]);
    let tick = game.step(&[fell(0), fell(3)], &[]);
    assert_eq!(said(&tick.said), [out(T0)]);
    assert_eq!(handed(&tick.handed), [Input::TeamOut { team: T0 }]);
    // Its players stay on it, present or away, and wait: moving them is the split's (8b-1e). Nothing ends the match.
    game.idle(60 * SECOND);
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
    // The teams in play take tiers and newcomers, and the next knock-out ends the match.
    assert!(game.go(&[tier(T1, 2), joined(NEW, T1)]).is_empty());
    assert_eq!(game.rules.tier(T1).map(|seen| seen.value), Some(2));
    assert_eq!(game.go(&[fell(1), fell(4)]), [out(T1), won(T2)]);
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
    game.go(&[joined(A, T0), joined(ENEMY, T1), joined(X, T2), tier(T0, 3)]);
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
        // (EARNED's letter, a default).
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
    // Its players stay on it, as after any knock-out of three; A and the newcomer are in.
    assert!(game.teams().contains(&(X, T2, T2)));
    assert!(game.present(A) && game.present(NEW));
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
    // rules: team 2 knocked out, A and X away.
    let mut game = Game::new();
    let tuning = no_silo().check().expect("a table that passes");
    let mut alone = Economy::new(&THREE.economy).expect("a setup that passes");
    let first = [(A, T0), (ENEMY, T1), (X, T2)];
    game.go(&first.map(|(player, team)| joined(player, team)));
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
    // The table: its placeholder passes, as do no time limit and each squad size in range; a number no rule can use is
    // refused by name.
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
    ] {
        assert_eq!(error(table), Some(refused), "{table:?}");
    }
    // The placeholder's numbers as its marks give them: 15 s, 60 s, 35 minutes, 4.
    assert_eq!(
        (
            placeholder.pick_window,
            placeholder.afk_after,
            placeholder.time_limit,
            placeholder.squad_size
        ),
        (
            15 * UNITS_PER_SECOND,
            60 * UNITS_PER_SECOND,
            Some(35 * 60 * UNITS_PER_SECOND),
            4
        )
    );
}

#[test]
fn a_tick_applies_the_kinds_of_input_in_the_order_the_rule_names() {
    let join = joined(A, T0);
    let mut inputs = [join, tier(T0, 1), fell(0), left(A)];
    inputs.sort_unstable();
    assert_eq!(inputs, [left(A), fell(0), tier(T0, 1), join]);
    // Within a kind, by its fields in order: a lower team, then a lower tier; a lower player.
    let mut inputs = [
        tier(T1, 0),
        tier(T0, 2),
        tier(T0, 1),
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
/// each tick gave. The drawn game's tick.
fn lockstep(
    games: &mut [Game; 3],
    order: &mut ChaCha8,
    ours: &[MatchInput],
    economy: &[Input],
) -> Tick {
    let (mut second, mut second_economy) = (ours.to_vec(), economy.to_vec());
    shuffle(order, &mut second);
    shuffle(order, &mut second_economy);
    let (mut third, mut third_economy) = (ours.to_vec(), economy.to_vec());
    third.reverse();
    third_economy.reverse();
    let [drawn, shuffled, reversed] = games;
    let one = drawn.step(ours, economy);
    let tick = drawn.economy.tick();
    for (game, ticked, how) in [
        (shuffled, &second, "shuffled"),
        (reversed, &third, "reversed"),
    ] {
        let given = if how == "shuffled" {
            &second_economy
        } else {
            &third_economy
        };
        let other = game.step(ticked, given);
        assert_eq!(game.rules, drawn.rules, "tick {tick}: {how}, the match");
        assert_eq!(
            game.economy, drawn.economy,
            "tick {tick}: {how}, the economy"
        );
        assert_eq!(game.meter, drawn.meter, "tick {tick}: {how}, the meter");
        assert_eq!(other, one, "tick {tick}: {how}, the events");
    }
    one
}

/// Teams 0 and 1 fall together at 19:30, after team 2 fell at 15:00; the run's last 30 s meet a match that has ended.
const BOTH_OUT_AT: u32 = (19 * 60 + 30) * SECOND;
/// The placeholder's time limit of 35 minutes is met by step 63,000, the first that starts at it.
const TIME_OUT_AT: u32 = 35 * 60 * SECOND;

/// What a scripted run gave: its first game at the end, the knock-outs and the end with their ticks, the tests' books
/// at the start of the deciding tick (so the credits through the tick before), and counts of what the run met.
struct Run {
    game: Game,
    ends: Vec<(u32, MatchEvent)>,
    books_before: [Book; 3],
    joins: u32,
    leaves: u32,
    waiting: u32,
    other_team: u32,
    unknown_tier: u32,
    after_end: u32,
}

/// The economy's scripted match (`tests_order.rs`: three teams of twelve, joins, leaves, joins naming another team,
/// buys, holds, harvesters, repair bots and holograms) for `ticks` steps, played through both rule modules in three
/// input orders: its joins and leaves go to the match rules alone, which hand the economy what it follows; its own
/// knock-out and moves (8b-1a's stand-ins) are left out. Team 2 falls when that script knocks it out (`OUT_AT`, 15:00),
/// and the match goes on with its players waiting. A tier now and then, for a team of the match or none; in step
/// `decides`, teams 0 and 1 set even on tiers, and with `fall` their last buildings fall in it.
fn scripted(ticks: u32, decides: u32, fall: bool) -> Run {
    let start = Game::on(&SCRIPTED, EconomyTuning::PLACEHOLDER);
    let mut games = [start.clone(), start.clone(), start];
    let mut script = Script::new(&games[0].economy);
    let mut order = ChaCha8::new(&[9; SEED_BYTES], 3);
    let mut tiers = ChaCha8::new(&[5; SEED_BYTES], 4);
    let (mut ends, mut books_before) = (Vec::new(), [Book::default(); 3]);
    let (mut joins, mut leaves, mut waiting, mut other_team, mut unknown_tier, mut after_end) =
        (0, 0, 0, 0, 0, 0);
    for tick in 0..ticks {
        let (mut ours, mut economy) = (Vec::new(), Vec::new());
        for input in script.inputs(tick) {
            match input {
                Input::Joined { player, team } => ours.push(joined(player, team)),
                Input::Left { player } => ours.push(left(player)),
                Input::TeamOut { .. } | Input::PlayerMoved { .. } => {}
                other => economy.push(other),
            }
        }
        if tick != decides && below(&mut tiers, 300) == 0 {
            let team = TeamId(small(&mut tiers, 4));
            ours.push(tier(team, small(&mut tiers, 4)));
        }
        if tick == OUT_AT {
            ours.push(fell(OUT.0));
        }
        if tick == decides {
            ours.extend([tier(T0, 2), tier(T1, 2)]);
            if fall {
                ours.extend([fell(0), fell(1)]);
            }
            books_before = games[0].books;
        }
        let one = lockstep(&mut games, &mut order, &ours, &economy);
        for event in said(&one.said) {
            match event {
                MatchEvent::KnockedOut { .. } | MatchEvent::Ended { .. } => {
                    ends.push((tick, event));
                }
                MatchEvent::Refused {
                    why: MatchRefusal::OtherTeam,
                    ..
                } => other_team += 1,
                MatchEvent::Ignored {
                    why: MatchRefusal::UnknownTeam,
                    input: MatchInput::TechTier { .. },
                } => unknown_tier += 1,
                MatchEvent::Ignored {
                    why: MatchRefusal::MatchOver,
                    ..
                } => after_end += 1,
                other => panic!("tick {tick}: {other:?}"),
            }
        }
        for input in &one.handed {
            match *input {
                Input::Joined { team, .. } => {
                    joins += 1;
                    if team == OUT && tick > OUT_AT {
                        waiting += 1;
                    }
                }
                Input::Left { .. } => leaves += 1,
                _ => {}
            }
        }
        if tick > decides {
            assert!(one.handed.is_empty(), "tick {tick}: handed after the end");
        }
        script.learn(&one.events);
    }
    let [game, ..] = games;
    Run {
        game,
        ends,
        books_before,
        joins,
        leaves,
        waiting,
        other_team,
        unknown_tier,
        after_end,
    }
}

impl Run {
    /// The run reached what the checks hold: joins and leaves handed on, team 2's players back on it while it waited,
    /// joins naming another team refused, tiers of no team ignored, inputs after the end ignored, and refunds and
    /// spending on every team before the end.
    fn reached(&self) {
        let (joins, leaves, waiting) = (self.joins, self.leaves, self.waiting);
        assert!(
            joins > 1_000 && leaves > 500,
            "{joins} joins, {leaves} leaves"
        );
        assert!(
            waiting > 10,
            "{waiting} joins of team 2's players after its fall"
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

/// The scripted match for 20 minutes: teams 0 and 1 fall together at 19:30 on equal tiers, and 1g decides between them
/// on the credits each earned through the tick before. Its showdown's record, checked whole against the tests' books:
/// no building stands among them, both are ahead at the first two clashes, and team 2, out at 15:00, is not listed.
#[test]
fn twenty_minutes_of_both_rule_modules_in_any_order_agree_and_end_by_1g_on_the_credits() {
    let run = scripted(20 * 60 * SECOND, BOTH_OUT_AT, true);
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

/// The scripted match for 35 minutes and 30 s on the placeholder's time limit: team 2 falls at 15:00, and teams 0 and
/// 1 stand with their one building each on equal tiers when step 63,000, the first that starts at 35:00, times out, so
/// all three clashes run and the credits decide. Its showdown's record, checked whole against the tests' books; the
/// last 30 s meet the match's end.
#[test]
fn thirty_five_minutes_in_any_order_end_at_the_time_limit_by_1g_on_the_credits() {
    assert_eq!(
        (TIME_OUT_AT, MatchTuning::PLACEHOLDER.time_limit),
        (63_000, Some(6_300_000))
    );
    let run = scripted(TIME_OUT_AT + 30 * SECOND, TIME_OUT_AT, false);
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
        let one = lockstep(&mut games, &mut order, &ours, &economy);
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
