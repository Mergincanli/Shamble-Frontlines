#![cfg(test)]
//! Respawn (8b-2) with exact events: when a dead soldier comes back (RESPAWN-TIME (a)), where (RESPAWN-WHERE, with the
//! terminal), his protection and what ends it (PROTECTION), a team knocked out, a player the split moves, the end, the
//! joins and falls the match rules refuse, the order of `RespawnInput`'s kinds, who may see what, and every refusal.
//! Every test but the order's and the refusals' steps respawn inside the tests' `Game` (tests_match.rs): after the
//! match rules, on the wiring's copies of their hand-ons, the tick's falls and their end, and before the economy, as
//! mod.rs's tick order states, with `Game::agree` after every tick (respawn and the match rules agree on every
//! player's team, every building and every team out). The numbers are the placeholder's, his: a wait of 10 s (300
//! steps, 30,000 units) and a protection of 3 s (90 steps, 9,000 units).

use super::economy::{Input, MAX_PLAYER_RECORDS, units_at};
use super::ids::{BuildingId, PlayerId, SquadId, TeamId};
use super::match_rules::{MatchEvent, MatchInput, MatchRules, MatchSetup, MatchSetupError};
use super::respawn::{
    ActKind, Protection, RespawnEvent, RespawnInput, RespawnRefusal, RespawnSetup,
    RespawnSetupError, RespawnStamped, Respawns, SpawnPick, SpawnPlace, TeamOrder,
};
use super::tests_match::{Game, THREE, TWO, Tick, fell, joined, left};
use super::tests_rules::{A, B, C, SECOND, T0, T1, T2, no_silo};
use super::tuning::{MatchTuning, RespawnTuning, RespawnTuningError};
use super::view::Visibility;
use crate::time::UNITS_PER_TICK;

/// The placeholder's wait and protection, in steps, and its split window.
const WAIT: u32 = 10 * SECOND;
const SHIELD: u32 = 3 * SECOND;
const WINDOW: u32 = 15 * SECOND;
/// Two more players, and a newcomer.
const E: PlayerId = PlayerId(61);
const F: PlayerId = PlayerId(62);
const NEW: PlayerId = PlayerId(70);
/// `THREE`'s orders, each team's buildings in id order (team 0: 0, 3, 6; team 1: 1, 4, 7; team 2: 2, 5; 6 and 7 never
/// count), as `Game` makes them.
const ORDERS: [(TeamId, &[u8]); 3] = [(T0, &[0, 3, 6]), (T1, &[1, 4, 7]), (T2, &[2, 5])];

const fn died(player: PlayerId) -> RespawnInput {
    RespawnInput::Died { player }
}

const fn picked(player: PlayerId, pick: SpawnPick) -> RespawnInput {
    RespawnInput::Picked { player, pick }
}

const fn acted(player: PlayerId, kind: ActKind) -> RespawnInput {
    RespawnInput::Acted { player, kind }
}

const fn first(player: PlayerId) -> RespawnInput {
    RespawnInput::FirstSpawn { player }
}

const fn ignored(input: RespawnInput, why: RespawnRefusal) -> RespawnEvent {
    RespawnEvent::Ignored { input, why }
}

const fn at(building: u8) -> SpawnPlace {
    SpawnPlace::Standing(BuildingId(building))
}

const fn ruins(building: u8) -> SpawnPlace {
    SpawnPlace::Ruins(BuildingId(building))
}

/// A soldier back in step `tick` at `place`, protected from that step's start for 9,000 units.
fn back(player: PlayerId, team: TeamId, place: SpawnPlace, tick: u32) -> RespawnEvent {
    let start = units_at(tick);
    RespawnEvent::Respawned {
        player,
        team,
        place,
        protection: Protection {
            start,
            end: start + 9_000,
        },
    }
}

fn unstamped(stamped: &[RespawnStamped]) -> Vec<RespawnEvent> {
    stamped.iter().map(|stamped| stamped.event).collect()
}

/// One step of match inputs and the main line's inputs for respawn: respawn's events, unstamped.
fn step(game: &mut Game, ours: &[MatchInput], theirs: &[RespawnInput]) -> Vec<RespawnEvent> {
    unstamped(&game.step_with(ours, &[], theirs).respawn)
}

/// Steps with no input until step `tick` is the next to step: respawn's events.
fn until(game: &mut Game, tick: u32) -> Vec<RespawnStamped> {
    let mut events = Vec::new();
    while game.respawn.tick() < tick {
        events.extend(game.step_with(&[], &[], &[]).respawn);
    }
    events
}

/// A human's first join, leading a squad of his own: one who never picks keeps his team's split window open to its end
/// (his PICK-WAIT (b), part 2b).
const fn leads(player: PlayerId, team: TeamId) -> MatchInput {
    MatchInput::Joined {
        player,
        team,
        squad: Some(SquadId(9)),
        human: true,
    }
}

/// Three teams on `THREE`, A on team 0, B on team 1 and C on team 2, joined in step 0.
fn three() -> Game {
    let mut game = Game::new();
    game.go(&[joined(A, T0), joined(B, T1), joined(C, T2)]);
    game
}

/// Whether `player` was protected one unit before step `tick`'s start, and at it.
fn edges(game: &Game, player: PlayerId, tick: u32) -> [bool; 2] {
    let units = units_at(tick);
    [
        game.respawn.protected_at(player, units - 1),
        game.respawn.protected_at(player, units),
    ]
}

/// The players a step's split moved, by id, each with the team he moved to.
fn moved(tick: &Tick) -> Vec<(PlayerId, TeamId)> {
    let mut moves: Vec<_> = tick
        .handed
        .iter()
        .filter_map(|input| match *input {
            Input::PlayerMoved { player, team } => Some((player, team)),
            _ => None,
        })
        .collect();
    moves.sort_unstable();
    moves
}

/// Respawn on `setup` with each team's order given by building ids, or the setup's refusal.
fn made(orders: &[(TeamId, &[u8])], setup: &MatchSetup<'_>) -> Result<Respawns, RespawnSetupError> {
    let lists: Vec<Vec<BuildingId>> = orders
        .iter()
        .map(|(_, ids)| ids.iter().copied().map(BuildingId).collect())
        .collect();
    let orders: Vec<TeamOrder<'_>> = orders
        .iter()
        .zip(&lists)
        .map(|((team, _), buildings)| TeamOrder {
            team: *team,
            buildings,
        })
        .collect();
    Respawns::new(&RespawnSetup { orders: &orders }, setup)
}

// ---- when, and the protection ---------------------------------------------------------------------------------------

/// RESPAWN-TIME (a) and PROTECTION at their edges: a death in step 1 brings A back at his barracks in step 301, the
/// first that starts at or after step 1's start plus 30,000 units, and nothing comes before; the respawn is his own
/// event, stamped with its step. He is protected over the units [30,100, 39,100): at its first and last unit, not one
/// before it nor at its end; so a shot the authority judges steps later, at its shooter's rewound time (ADR 0001), is
/// blocked if that time is inside the range, and not at its end.
#[test]
fn a_dead_soldier_comes_back_at_his_barracks_after_10_s_protected_for_3_s() {
    let placeholder = RespawnTuning::PLACEHOLDER;
    assert_eq!(
        (
            placeholder.respawn_wait,
            placeholder.spawn_protection,
            WAIT,
            SHIELD
        ),
        (30_000, 9_000, 300, 90)
    );
    let mut game = three();
    assert_eq!(step(&mut game, &[], &[died(A)]), []);
    assert_eq!(until(&mut game, 1 + WAIT), []);
    assert_eq!(
        game.step_with(&[], &[], &[]).respawn,
        [RespawnStamped {
            tick: 301,
            visibility: Visibility::Owner(A),
            event: back(A, T0, at(0), 301)
        }]
    );
    let protected = |units| game.respawn.protected_at(A, units);
    assert_eq!(
        [29_999, 30_000, 30_099, 30_100, 39_099, 39_100].map(protected),
        [false, false, false, true, true, false]
    );
    until(&mut game, 1 + WAIT + SHIELD + 15);
    assert_eq!(edges(&game, A, 1 + WAIT + SHIELD), [true, false]);
}

/// Condition 19: a wait ends in the first step that starts at or after its start plus `respawn_wait`, in units: of
/// 30,050 units, not a whole number of steps, a step after 30,000's; of 1 to 100 units, the next step; of 101, the step
/// after it. B dies in step 1.
#[test]
fn a_wait_ends_in_the_first_step_that_starts_at_or_after_its_end() {
    for (wait, steps) in [(30_000, 300), (30_050, 301), (1, 1), (100, 1), (101, 2)] {
        let mut game = three();
        game.spawn_table = RespawnTuning {
            respawn_wait: wait,
            ..RespawnTuning::PLACEHOLDER
        }
        .check()
        .expect("a table that passes");
        step(&mut game, &[], &[died(B)]);
        assert_eq!(
            unstamped(&until(&mut game, 1 + steps + 1)),
            [back(B, T1, at(1), 1 + steps)],
            "a wait of {wait}"
        );
    }
}

/// PROTECTION's "firing or any ability ends it": an act of a protected soldier moves the range's end to its step's
/// start, with `ProtectionEnded`, his own event; his next act, then or later, finds him not protected and changes
/// nothing; of two acts in one step the first in `ActKind`'s order ends it. An act in the step he comes back in finds
/// him not yet protected, the inputs coming before the timers. The effect named for the netcode review (4 Dec
/// condition 4): a shot judged later at a rewound time before his act is still blocked.
#[test]
fn firing_or_an_ability_ends_the_protection_in_its_step() {
    let mut game = three();
    step(&mut game, &[], &[died(A), died(B), died(C)]);
    until(&mut game, 1 + WAIT);
    let early = acted(A, ActKind::Fired);
    assert_eq!(
        step(&mut game, &[], &[early]),
        [
            ignored(early, RespawnRefusal::NotProtected),
            back(A, T0, at(0), 301),
            back(B, T1, at(1), 301),
            back(C, T2, at(2), 301)
        ]
    );
    until(&mut game, 311);
    assert_eq!(
        step(&mut game, &[], &[acted(A, ActKind::Fired)]),
        [RespawnEvent::ProtectionEnded {
            player: A,
            kind: ActKind::Fired
        }]
    );
    assert_eq!(edges(&game, A, 311), [true, false]);
    let again = acted(A, ActKind::Ability);
    assert_eq!(
        step(&mut game, &[], &[again]),
        [ignored(again, RespawnRefusal::NotProtected)]
    );
    // B's two acts in step 313: his firing ends it, and his ability finds it ended. C's ability alone ends his.
    let (fire, ability) = (acted(B, ActKind::Fired), acted(B, ActKind::Ability));
    assert_eq!(
        step(&mut game, &[], &[ability, acted(C, ActKind::Ability), fire]),
        [
            RespawnEvent::ProtectionEnded {
                player: B,
                kind: ActKind::Fired
            },
            ignored(ability, RespawnRefusal::NotProtected),
            RespawnEvent::ProtectionEnded {
                player: C,
                kind: ActKind::Ability
            }
        ]
    );
    until(&mut game, 400);
    assert_eq!(
        [
            edges(&game, A, 311),
            edges(&game, B, 313),
            edges(&game, C, 313)
        ],
        [[true, false]; 3]
    );
}

/// A death ends his protection in its step, with no event (a default: his soldier is gone): an act sent with it finds
/// him not protected, a shot at a rewound time before it is still blocked, and he comes back `respawn_wait` after it,
/// protected afresh. A death after his range ran out leaves its end where it was: A, back in step 301 and protected to
/// 39,100, dies in step 400, and a shot rewound to 39,100 or later is not blocked.
#[test]
fn a_death_ends_the_protection_with_no_event() {
    let mut game = three();
    step(&mut game, &[], &[died(A)]);
    until(&mut game, 306);
    let act = acted(A, ActKind::Fired);
    assert_eq!(
        step(&mut game, &[], &[act, died(A)]),
        [ignored(act, RespawnRefusal::NotProtected)]
    );
    assert_eq!(edges(&game, A, 306), [true, false]);
    assert_eq!(
        unstamped(&until(&mut game, 306 + WAIT + 1)),
        [back(A, T0, at(0), 306 + WAIT)]
    );
    assert_eq!(edges(&game, A, 306 + WAIT), [false, true]);
    let mut game = three();
    step(&mut game, &[], &[died(A)]);
    until(&mut game, 400);
    step(&mut game, &[], &[died(A)]);
    assert_eq!(
        [39_099, 39_100, units_at(400) - 1].map(|units| game.respawn.protected_at(A, units)),
        [true, false, false]
    );
}

/// A first spawn, a reading (LOOP_V2 §2's decided spawn protection of 2026-11-04 read as every spawn: the header's):
/// the main line tells it (`FirstSpawn`) and his range opens from that step's start for 9,000 units, as a respawn's,
/// with no event. At the match's start A, B and C join and spawn in step 0, each protected over [0, 9,000); a second
/// first spawn is `NotFirst`. Then on respawn alone, each case in one step with its inputs given out of the kinds'
/// order: E's join, first spawn and death leave him no range after the step, and his wait runs from it; F's join,
/// first spawn and act end his range in the step with `ProtectionEnded`; and NEW, a member of a team that goes out,
/// who never had a range, is taken in the knock-out's step.
#[test]
fn a_first_spawn_is_protected_for_3_s_as_a_respawn_is() {
    let mut game = Game::new();
    assert_eq!(
        step(
            &mut game,
            &[joined(A, T0), joined(B, T1), joined(C, T2)],
            &[first(C), first(B), first(A)]
        ),
        []
    );
    for player in [A, B, C] {
        assert_eq!(
            [0, 8_999, 9_000].map(|units| game.respawn.protected_at(player, units)),
            [true, true, false],
            "{player:?}"
        );
    }
    let again = first(A);
    assert_eq!(
        step(&mut game, &[], &[again]),
        [ignored(again, RespawnRefusal::NotFirst)]
    );
    let table = RespawnTuning::PLACEHOLDER
        .check()
        .expect("a table that passes");
    let mut respawn = made(&ORDERS, &THREE).expect("a setup that passes");
    let run = |respawn: &mut Respawns, inputs: &[RespawnInput]| {
        let mut events = Vec::new();
        respawn.step(&table, &mut inputs.to_vec(), &mut events);
        unstamped(&events)
    };
    let join = |player, team| RespawnInput::Joined { player, team };
    run(&mut respawn, &[join(NEW, T2)]);
    while respawn.tick() < 5 {
        run(&mut respawn, &[]);
    }
    assert_eq!(run(&mut respawn, &[died(E), first(E), join(E, T0)]), []);
    let fired = acted(F, ActKind::Fired);
    assert_eq!(
        run(&mut respawn, &[fired, first(F), join(F, T1)]),
        [RespawnEvent::ProtectionEnded {
            player: F,
            kind: ActKind::Fired
        }]
    );
    let out = RespawnInput::TeamOut { team: T2 };
    assert_eq!(run(&mut respawn, &[first(NEW), out]), []);
    assert_eq!(
        [
            respawn.protected_at(E, units_at(5)),
            respawn.protected_at(F, units_at(6)),
            respawn.protected_at(NEW, units_at(7)),
            respawn.protected_at(NEW, units_at(7) + 8_999),
        ],
        [false, false, true, true]
    );
    let mut events = Vec::new();
    while respawn.tick() <= 5 + WAIT {
        events.extend(run(&mut respawn, &[]));
    }
    assert_eq!(events, [back(E, T0, at(0), 5 + WAIT)]);
}

// ---- where ----------------------------------------------------------------------------------------------------------

/// RESPAWN-WHERE: at his barracks while it stands, whatever his pick; once it has fallen, with the team still in, at its
/// ruins or at the next standing building of the map's order, his pick, which holds until he changes it; with no pick,
/// the next standing building (a default: the ruins have no terminal). A pick in his respawn's step counts; of two in
/// one step the later in `SpawnPick`'s order stands. The terminal moves on with the barracks' fall.
#[test]
fn after_the_barracks_falls_he_comes_back_at_its_ruins_or_the_next_building_by_his_pick() {
    let mut game = three();
    step(
        &mut game,
        &[],
        &[picked(A, SpawnPick::Ruins), died(A), died(B)],
    );
    assert_eq!(
        unstamped(&until(&mut game, 302)),
        [back(A, T0, at(0), 301), back(B, T1, at(1), 301)]
    );
    // Teams 0 and 1 lose their barracks and keep buildings 3 and 4, which count.
    assert_eq!(
        step(&mut game, &[fell(0), fell(1)], &[died(A), died(B)]),
        []
    );
    let respawn = &game.respawn;
    assert_eq!(
        [None, Some(SpawnPick::Ruins), Some(SpawnPick::NextBuilding)]
            .map(|pick| respawn.place(T0, pick)),
        [Some(at(3)), Some(ruins(0)), Some(at(3))]
    );
    assert_eq!(
        [T0, T1, T2].map(|team| respawn.terminal(team)),
        [
            Some(BuildingId(3)),
            Some(BuildingId(4)),
            Some(BuildingId(2))
        ]
    );
    // A's pick held: the ruins. B with none: the next standing building.
    assert_eq!(
        unstamped(&until(&mut game, 603)),
        [back(A, T0, ruins(0), 602), back(B, T1, at(4), 602)]
    );
    // Both die again, B picking the ruins; in the step they come back, A picks the next building, and B sends both
    // picks, the later of which stands.
    step(
        &mut game,
        &[],
        &[died(A), died(B), picked(B, SpawnPick::Ruins)],
    );
    until(&mut game, 903);
    assert_eq!(
        step(
            &mut game,
            &[],
            &[
                picked(B, SpawnPick::NextBuilding),
                picked(A, SpawnPick::NextBuilding),
                picked(B, SpawnPick::Ruins)
            ]
        ),
        [back(A, T0, at(3), 903), back(B, T1, at(4), 903)]
    );
}

/// The map's order (RESPAWN-WHERE's "order set per map") and the terminal (4 Dec condition 1, a default): on a map
/// whose order for team 0 is 0, 6, 3, the next standing building after the barracks is 6, then 3 once 6 has fallen;
/// the terminal stands at the barracks, then at that next building, never in the ruins; and once team 0 is out, no
/// place and no terminal. Respawn alone, stepped on the falls.
#[test]
fn the_terminal_and_the_next_building_follow_the_falls_in_the_maps_order() {
    let mut respawn =
        made(&[(T0, &[0, 6, 3]), ORDERS[1], ORDERS[2]], &THREE).expect("a setup that passes");
    let table = RespawnTuning::PLACEHOLDER
        .check()
        .expect("a table that passes");
    let mut seen = Vec::new();
    let mut fall = |respawn: &mut Respawns, inputs: &[RespawnInput]| {
        respawn.step(&table, &mut inputs.to_vec(), &mut seen);
        let picks = [None, Some(SpawnPick::Ruins), Some(SpawnPick::NextBuilding)];
        (
            respawn.terminal(T0),
            picks.map(|pick| respawn.place(T0, pick)),
        )
    };
    let building = |id| RespawnInput::Fell {
        building: BuildingId(id),
    };
    assert_eq!(
        fall(&mut respawn, &[]),
        (Some(BuildingId(0)), [Some(at(0)); 3])
    );
    assert_eq!(
        fall(&mut respawn, &[building(0)]),
        (
            Some(BuildingId(6)),
            [Some(at(6)), Some(ruins(0)), Some(at(6))]
        )
    );
    assert_eq!(
        fall(&mut respawn, &[building(6)]),
        (
            Some(BuildingId(3)),
            [Some(at(3)), Some(ruins(0)), Some(at(3))]
        )
    );
    // Building 3 is team 0's last that counts: the match rules hand on its knock-out in the step it falls in.
    assert_eq!(
        fall(
            &mut respawn,
            &[building(3), RespawnInput::TeamOut { team: T0 }]
        ),
        (None, [None; 3])
    );
    assert!(seen.is_empty(), "{seen:?}");
    assert_eq!(
        (respawn.terminal(T1), respawn.place(T1, None)),
        (Some(BuildingId(1)), Some(at(1)))
    );
}

/// A late join (condition 11): his first soldier is the world's spawn, and once his team's barracks has fallen the
/// world asks `place` with no pick for it, the next standing building, as for a respawn; respawn takes his record with
/// no event. The main line tells the spawn with his join (`FirstSpawn`): his range opens in that step, for 9,000 units
/// and not before (a reading, as every first spawn's); his first death, in the next step, ends it and brings him back
/// there.
#[test]
fn a_late_join_after_the_barracks_fell_spawns_where_a_respawn_would() {
    let mut game = three();
    game.go(&[fell(0)]);
    assert_eq!(step(&mut game, &[joined(NEW, T0)], &[first(NEW)]), []);
    let respawn = &game.respawn;
    assert_eq!(
        (
            respawn.team_of(NEW),
            respawn.place(T0, None),
            respawn.terminal(T0)
        ),
        (Some(T0), Some(at(3)), Some(BuildingId(3)))
    );
    assert_eq!(
        [edges(&game, NEW, 2), edges(&game, NEW, 2 + SHIELD)],
        [[false, true], [true, false]]
    );
    step(&mut game, &[], &[died(NEW)]);
    assert_eq!(edges(&game, NEW, 3), [true, false]);
    assert_eq!(
        unstamped(&until(&mut game, 3 + WAIT + 1)),
        [back(NEW, T0, at(3), 3 + WAIT)]
    );
}

// ---- a team out, and a move -----------------------------------------------------------------------------------------

/// A team knocked out has no place (condition 17), at the plan's one moment, each wait's end: a wait that ends from the
/// knock-out's step on ends in `SpawnBlocked`, his own event, until his move; one that ends the step before brings him
/// back on the team as it stands then, the world's soldier until he dies or moves. Team 1 (order 1, 4, 7) loses its
/// barracks first, then building 4, its last that counts, in step 400 (K): waits due in K - 1, K and K + 5. Building
/// 7, which never counts, still stands, yet the team has no place and no terminal. A death while blocked is ignored;
/// B, alive on the out team, dies and is blocked in turn; when the window ends the game places all three, each back
/// `respawn_wait` after it at his new team's barracks (E leads a squad and never picks, so it waits on him).
#[test]
fn a_wait_that_ends_while_his_team_is_out_ends_blocked_until_his_move() {
    let mut game = three();
    game.go(&[leads(E, T1), joined(F, T1), fell(1)]);
    for (player, due) in [(B, 399), (E, 400), (F, 405)] {
        until(&mut game, due - WAIT);
        step(&mut game, &[], &[died(player)]);
    }
    assert_eq!(unstamped(&until(&mut game, 400)), [back(B, T1, at(4), 399)]);
    let tick = game.step_with(&[fell(4)], &[], &[]);
    assert!(tick.handed.contains(&Input::TeamOut { team: T1 }));
    assert_eq!(
        tick.respawn,
        [RespawnStamped {
            tick: 400,
            visibility: Visibility::Owner(E),
            event: RespawnEvent::SpawnBlocked { player: E }
        }]
    );
    let respawn = &game.respawn;
    let picks = [None, Some(SpawnPick::Ruins), Some(SpawnPick::NextBuilding)];
    assert_eq!(
        (
            respawn.standing(BuildingId(7)),
            respawn.terminal(T1),
            picks.map(|pick| respawn.place(T1, pick))
        ),
        (Some(true), None, [None; 3])
    );
    assert_eq!(
        unstamped(&until(&mut game, 406)),
        [RespawnEvent::SpawnBlocked { player: F }]
    );
    let again = died(E);
    assert_eq!(
        step(&mut game, &[], &[again, died(B)]),
        [ignored(again, RespawnRefusal::AlreadyDead)]
    );
    assert_eq!(
        unstamped(&until(&mut game, 400 + WINDOW)),
        [RespawnEvent::SpawnBlocked { player: B }]
    );
    let moves = moved(&game.step_with(&[], &[], &[]));
    assert_eq!(
        moves.iter().map(|(player, _)| *player).collect::<Vec<_>>(),
        [B, E, F]
    );
    let placed = 400 + WINDOW;
    assert_eq!(
        unstamped(&until(&mut game, placed + WAIT + 1)),
        moves
            .iter()
            .map(|&(player, team)| back(player, team, at(team.0), placed + WAIT))
            .collect::<Vec<_>>()
    );
}

/// A player the split moves (rule 4 and its defaults): his soldier leaves the team that fell at his move, alive or not;
/// his protection ends then, with no event; his pick is reset (it was made for another base); and he comes back on his
/// new team `respawn_wait` after the move, at its place, teams 0 and 1 having lost their barracks. On a split window of
/// 10 steps: C, back and protected when team 2 falls in step 310, and D, blocked, both move in step 320. D comes back
/// at the next standing building, not the ruins he had picked; C sends a pick of the ruins in his move's own step, and
/// it stands for his new team (a reading: the picks come after the moves), so he comes back at its ruins. D leads a
/// squad and never picks, so the window waits on him.
#[test]
fn a_moved_player_comes_back_on_his_new_team_after_the_wait_from_his_move() {
    let d = PlayerId(4);
    let mut game = three();
    game.table = MatchTuning {
        pick_window: 10 * UNITS_PER_TICK,
        ..MatchTuning::PLACEHOLDER
    }
    .check()
    .expect("a table that passes");
    game.go(&[leads(d, T2), fell(0), fell(1)]);
    step(
        &mut game,
        &[],
        &[
            died(C),
            picked(C, SpawnPick::Ruins),
            picked(d, SpawnPick::Ruins),
        ],
    );
    until(&mut game, 15);
    step(&mut game, &[], &[died(d)]);
    assert_eq!(unstamped(&until(&mut game, 310)), [back(C, T2, at(2), 302)]);
    game.go(&[fell(2), fell(5)]);
    assert_eq!(
        unstamped(&until(&mut game, 320)),
        [RespawnEvent::SpawnBlocked { player: d }]
    );
    let tick = game.step_with(&[], &[], &[picked(C, SpawnPick::Ruins)]);
    let moves = moved(&tick);
    assert_eq!(
        moves.iter().map(|(player, _)| *player).collect::<Vec<_>>(),
        [C, d]
    );
    assert_eq!(tick.respawn, []);
    assert_eq!(edges(&game, C, 320), [true, false]);
    let place = |player: PlayerId, team: TeamId| {
        if player == C {
            ruins(team.0)
        } else {
            at(team.0 + 3)
        }
    };
    assert_eq!(
        unstamped(&until(&mut game, 320 + WAIT + 1)),
        moves
            .iter()
            .map(|&(player, team)| back(player, team, place(player, team), 320 + WAIT))
            .collect::<Vec<_>>()
    );
}

/// A move restarts a wait still running (MOVED-WAIT, a default for his veto): G, dead in step 300, his wait due to end
/// in step 600, moves with C when the window of 10 steps that team 2's fall in step 301 opened ends, in step 311; both
/// come back `respawn_wait` after the move, in step 611, each at his new team's barracks; nothing comes in step 600. G
/// leads a squad and never picks, so the window waits on him.
#[test]
fn a_move_restarts_a_wait_still_running() {
    let g = PlayerId(5);
    let mut game = three();
    game.table = MatchTuning {
        pick_window: 10 * UNITS_PER_TICK,
        ..MatchTuning::PLACEHOLDER
    }
    .check()
    .expect("a table that passes");
    game.go(&[leads(g, T2)]);
    until(&mut game, 300);
    step(&mut game, &[], &[died(g)]);
    game.go(&[fell(2), fell(5)]);
    assert_eq!(until(&mut game, 311), []);
    let tick = game.step_with(&[], &[], &[]);
    let moves = moved(&tick);
    assert_eq!(
        moves.iter().map(|(player, _)| *player).collect::<Vec<_>>(),
        [C, g]
    );
    assert_eq!(tick.respawn, []);
    assert_eq!(
        unstamped(&until(&mut game, 611 + 1)),
        moves
            .iter()
            .map(|&(player, team)| back(player, team, at(team.0), 611))
            .collect::<Vec<_>>()
    );
}

// ---- the end, a player away, and what the match rules refuse --------------------------------------------------------

/// The end (condition 10): `Ended` is the last kind, so the end's own step applies its falls and its other inputs
/// first, and then no wait ends: A and B, due back in it, stay out. From the next step every input is ignored
/// (`Ended`), a fall the match rules ignore too, while respawn's tick counts on. A two-team match ends at its first
/// knock-out; a three-team match at its time limit alike.
#[test]
fn a_wait_due_in_the_ends_step_brings_nobody_back_and_every_input_after_is_ignored() {
    // `TWO`: buildings 0 and 2 count for team 0, 1 for team 1, and 3 (team 1's) never counts.
    let mut game = Game::on(&TWO, no_silo());
    game.go(&[joined(A, T0), joined(B, T1)]);
    step(&mut game, &[], &[died(A), died(B)]);
    until(&mut game, 301);
    let tick = game.step_with(&[fell(1), fell(3)], &[], &[picked(A, SpawnPick::Ruins)]);
    assert_eq!(game.rules.result().map(|seen| seen.value.tick()), Some(301));
    assert_eq!(tick.respawn, []);
    assert_eq!(
        [1, 3].map(|building| game.respawn.standing(BuildingId(building))),
        [Some(false); 2]
    );
    let after = [
        RespawnInput::Fell {
            building: BuildingId(0),
        },
        died(A),
        picked(B, SpawnPick::Ruins),
        acted(A, ActKind::Fired),
    ];
    assert_eq!(
        step(&mut game, &[fell(0)], &after[1..]),
        after.map(|input| ignored(input, RespawnRefusal::Ended))
    );
    assert_eq!(game.respawn.standing(BuildingId(0)), Some(true));
    assert_eq!(until(&mut game, 302 + 2 * WAIT), []);
    assert_eq!(game.respawn.tick(), 302 + 2 * WAIT);
    // Three teams whose time limit, 30,100 units, is met by step 301: C, due back in it, stays out.
    let mut game = three();
    game.table = MatchTuning {
        time_limit: Some(30_100),
        ..MatchTuning::PLACEHOLDER
    }
    .check()
    .expect("a table that passes");
    step(&mut game, &[], &[died(C)]);
    until(&mut game, 301);
    assert_eq!(step(&mut game, &[], &[]), []);
    assert_eq!(game.rules.result().map(|seen| seen.value.tick()), Some(301));
    let late = died(A);
    assert_eq!(
        step(&mut game, &[], &[late]),
        [ignored(late, RespawnRefusal::Ended)]
    );
}

/// A player away (AWAY-PAY, AWAY-SPLIT: his record kept) still dies and comes back after his wait, as a bot playing his
/// id would: a leave changes nothing here (delta 2 condition 15 (i), a default), nor his rejoin to his own team.
#[test]
fn a_player_away_dies_and_comes_back_as_he_would_present() {
    let mut game = three();
    assert_eq!(step(&mut game, &[left(A)], &[]), []);
    assert!(!game.present(A));
    step(&mut game, &[], &[died(A)]);
    assert_eq!(
        unstamped(&until(&mut game, 2 + WAIT + 1)),
        [back(A, T0, at(0), 2 + WAIT)]
    );
    assert!(!game.present(A));
    assert_eq!(step(&mut game, &[joined(A, T0)], &[]), []);
    assert!(game.present(A));
}

/// Respawn's joins and falls are the match rules' (delta 1 conditions 2 and 5): a new player's join they refuse, to a
/// team that is out or after the end, leaves respawn with no record of him, so his death is ignored; a known player's
/// join naming another team leaves his team as it was; a fall of a building the match does not have, or of one down,
/// is ignored by both. None of them changes respawn.
#[test]
fn a_join_or_a_fall_the_match_rules_refuse_changes_nothing_in_respawn() {
    let mut game = three();
    game.go(&[fell(2), fell(5)]);
    let mut idle = game.clone();
    idle.step_with(&[], &[], &[]);
    let tick = game.step_with(
        &[joined(NEW, T2), joined(A, T1), fell(8), fell(2)],
        &[],
        &[],
    );
    assert_eq!(game.respawn, idle.respawn);
    let fallen = |building| RespawnInput::Fell {
        building: BuildingId(building),
    };
    assert_eq!(
        unstamped(&tick.respawn),
        [
            ignored(fallen(2), RespawnRefusal::AlreadyDown),
            ignored(fallen(8), RespawnRefusal::UnknownBuilding)
        ]
    );
    let answered = tick
        .said
        .iter()
        .filter(|stamped| {
            matches!(
                stamped.event,
                MatchEvent::Refused { .. } | MatchEvent::Ignored { .. }
            )
        })
        .count();
    assert_eq!(answered, 4, "{:?}", tick.said);
    assert_eq!(
        (game.respawn.team_of(NEW), game.respawn.team_of(A)),
        (None, Some(T0))
    );
    let death = died(NEW);
    assert_eq!(
        step(&mut game, &[], &[death]),
        [ignored(death, RespawnRefusal::NoRecord)]
    );
    let mut game = Game::on(&TWO, no_silo());
    game.go(&[joined(A, T0), joined(B, T1)]);
    game.go(&[fell(1)]);
    assert!(game.rules.result().is_some());
    assert_eq!(step(&mut game, &[joined(NEW, T0)], &[]), []);
    assert_eq!(game.respawn.team_of(NEW), None);
}

// ---- the order, who may see, and the refusals -----------------------------------------------------------------------

/// A step applies its inputs in `RespawnInput`'s order (4 Dec condition 2, delta 1 condition 3): the knock-outs, the
/// moves, the joins (the economy's order, as the match rules hand them on), the first spawns, the falls, the deaths,
/// the picks, the acts, then the end; within a kind by its fields, a lower player first. One input of each kind but
/// the end, given in reverse in one step, each judged after those before it: C's join names the team his move gave
/// him; the newcomer's finds team 2 out; C's first spawn finds the wait his move started (`NotFirst`); A's act finds
/// his protection cut by his death; B comes back in the step, at the ruins of the barracks that fell in it, by the
/// pick made in it. Then the end, last, after a fall of its step. (A first spawn after the joins, and before the deaths
/// and the acts: `a_first_spawn_is_protected_for_3_s_as_a_respawn_is`.)
#[test]
fn a_step_applies_the_kinds_of_input_in_the_order_the_rule_names() {
    let out = RespawnInput::TeamOut { team: T2 };
    let moves = RespawnInput::Moved {
        player: C,
        team: T0,
    };
    let (rejoin, newcomer) = (
        RespawnInput::Joined {
            player: C,
            team: T0,
        },
        RespawnInput::Joined {
            player: NEW,
            team: T2,
        },
    );
    let fall = RespawnInput::Fell {
        building: BuildingId(1),
    };
    let (pick, act) = (picked(B, SpawnPick::Ruins), acted(A, ActKind::Fired));
    let spawn = first(C);
    let mut kinds = [
        RespawnInput::Ended,
        act,
        pick,
        died(A),
        fall,
        spawn,
        rejoin,
        moves,
        out,
    ];
    kinds.sort_unstable();
    assert_eq!(
        kinds,
        [
            out,
            moves,
            rejoin,
            spawn,
            fall,
            died(A),
            pick,
            act,
            RespawnInput::Ended
        ]
    );
    let move_to = |player, team| RespawnInput::Moved { player, team };
    let mut within = [
        acted(B, ActKind::Fired),
        acted(A, ActKind::Ability),
        acted(A, ActKind::Fired),
        picked(A, SpawnPick::NextBuilding),
        picked(A, SpawnPick::Ruins),
        first(B),
        first(A),
        move_to(B, T0),
        move_to(A, T1),
        move_to(A, T0),
    ];
    within.sort_unstable();
    assert_eq!(
        within,
        [
            move_to(A, T0),
            move_to(A, T1),
            move_to(B, T0),
            first(A),
            first(B),
            picked(A, SpawnPick::Ruins),
            picked(A, SpawnPick::NextBuilding),
            acted(A, ActKind::Fired),
            acted(A, ActKind::Ability),
            acted(B, ActKind::Fired)
        ]
    );
    let table = RespawnTuning::PLACEHOLDER
        .check()
        .expect("a table that passes");
    let mut respawn = made(&ORDERS, &THREE).expect("a setup that passes");
    let run = |respawn: &mut Respawns, inputs: &[RespawnInput]| {
        let mut events = Vec::new();
        respawn.step(&table, &mut inputs.to_vec(), &mut events);
        unstamped(&events)
    };
    let join = |player, team| RespawnInput::Joined { player, team };
    run(&mut respawn, &[join(A, T0), join(B, T1), join(C, T2)]);
    run(&mut respawn, &[died(A)]);
    while respawn.tick() < 10 {
        run(&mut respawn, &[]);
    }
    run(&mut respawn, &[died(B)]);
    while respawn.tick() < 310 {
        run(&mut respawn, &[]);
    }
    assert_eq!(
        run(
            &mut respawn,
            &[
                act,
                pick,
                died(A),
                fall,
                spawn,
                newcomer,
                rejoin,
                moves,
                out
            ]
        ),
        [
            ignored(newcomer, RespawnRefusal::TeamIsOut),
            ignored(spawn, RespawnRefusal::NotFirst),
            ignored(act, RespawnRefusal::NotProtected),
            back(B, T1, ruins(1), 310)
        ]
    );
    assert_eq!(respawn.team_of(C), Some(T0));
    let seven = RespawnInput::Fell {
        building: BuildingId(7),
    };
    assert_eq!(run(&mut respawn, &[RespawnInput::Ended, seven]), []);
    assert_eq!(respawn.standing(BuildingId(7)), Some(false));
    assert_eq!(
        run(&mut respawn, &[died(C)]),
        [ignored(died(C), RespawnRefusal::Ended)]
    );
}

/// Who may see respawn's events (a default): a respawn, a protection ended and a spawn blocked the player's own (his
/// client turns his camera to the centre on his respawn: LEVEL-C2's respawn half); an input that changed nothing no
/// player; each stamped with respawn's step.
#[test]
fn who_may_see_each_event() {
    let events = [
        back(A, T0, at(0), 3),
        RespawnEvent::ProtectionEnded {
            player: B,
            kind: ActKind::Ability,
        },
        RespawnEvent::SpawnBlocked { player: C },
        ignored(died(A), RespawnRefusal::AlreadyDead),
    ];
    assert_eq!(
        events.map(|event| event.visibility()),
        [
            Visibility::Owner(A),
            Visibility::Owner(B),
            Visibility::Owner(C),
            Visibility::AuthorityOnly
        ]
    );
    let mut game = three();
    step(&mut game, &[], &[died(A), died(B)]);
    until(&mut game, 301);
    assert_eq!(
        game.step_with(&[], &[], &[died(B)]).respawn,
        [
            RespawnStamped {
                tick: 301,
                visibility: Visibility::AuthorityOnly,
                event: ignored(died(B), RespawnRefusal::AlreadyDead)
            },
            RespawnStamped {
                tick: 301,
                visibility: Visibility::Owner(A),
                event: back(A, T0, at(0), 301)
            },
            RespawnStamped {
                tick: 301,
                visibility: Visibility::Owner(B),
                event: back(B, T1, at(1), 301)
            }
        ]
    );
}

/// Every setup, table and input respawn cannot use is refused by name (delta 1 condition 4, delta 2 conditions 16 and
/// 18): a match setup the match rules refuse, with their error; not one order for each team of the match; an order
/// naming a building the match does not have, another team's, or one twice; a building that counts left out (one
/// that never counts may be). A zero wait or protection (a default, its reason a choice). Each input that changes
/// nothing, in a step of its own, leaving respawn as an idle step leaves it: no record; a team the match does not
/// have, up to id 255, never an index out of range; a known player's join naming another team; a second knock-out,
/// and a newcomer's join to a team out; a newcomer's join on a full table, unless his team is out (judged first, in
/// the economy's order); a fall unknown or of a building down; a death of a player dead, waiting or blocked; a first
/// spawn of a player with a range on record (from a first spawn or a respawn), waiting or blocked; an act unprotected;
/// and after the end, every kind.
#[test]
fn every_setup_table_and_input_respawn_cannot_use_is_refused_by_name() {
    assert!(made(&ORDERS, &THREE).is_ok());
    assert!(made(&[(T0, &[3, 0]), (T1, &[1, 4]), (T2, &[5, 2])], &THREE).is_ok());
    let unfit = MatchSetup {
        counts: &[true; 3],
        ..THREE
    };
    let theirs = MatchRules::new(&unfit).expect_err("refused");
    assert_eq!(theirs, MatchSetupError::Buildings);
    assert_eq!(
        made(&ORDERS, &unfit).err(),
        Some(RespawnSetupError::Match(theirs))
    );
    let [zero, one, two] = ORDERS;
    for (orders, why) in [
        (&ORDERS[..2], RespawnSetupError::Teams),
        (&[zero, zero, one][..], RespawnSetupError::Teams),
        (&[(T0, &[][..]), zero, one][..], RespawnSetupError::Teams),
        (&[zero, one, two, two][..], RespawnSetupError::Teams),
        (
            &[zero, one, (TeamId(3), &[][..])][..],
            RespawnSetupError::Teams,
        ),
        (
            &[zero, one, (TeamId(255), &[2, 5][..])][..],
            RespawnSetupError::Teams,
        ),
        (
            &[(T0, &[0, 3, 8][..]), one, two][..],
            RespawnSetupError::UnknownBuilding,
        ),
        (
            &[(T0, &[0, 3, 255][..]), one, two][..],
            RespawnSetupError::UnknownBuilding,
        ),
        (
            &[(T0, &[0, 1, 3][..]), one, two][..],
            RespawnSetupError::BuildingTeam,
        ),
        (
            &[(T0, &[0, 3, 0][..]), one, two][..],
            RespawnSetupError::Repeated,
        ),
        (
            &[(T0, &[0, 6][..]), one, two][..],
            RespawnSetupError::Uncounted,
        ),
        (&[(T0, &[][..]), one, two][..], RespawnSetupError::Uncounted),
    ] {
        assert_eq!(made(orders, &THREE).err(), Some(why), "{orders:?}");
    }
    for (table, why) in [
        (0, 9_000, RespawnTuningError::ZeroWait),
        (30_000, 0, RespawnTuningError::ZeroProtection),
        (0, 0, RespawnTuningError::ZeroWait),
    ]
    .map(|(respawn_wait, spawn_protection, why)| {
        (
            RespawnTuning {
                respawn_wait,
                spawn_protection,
            },
            why,
        )
    }) {
        assert_eq!(table.check().err(), Some(why), "{table:?}");
    }
    let ones = RespawnTuning {
        respawn_wait: 1,
        spawn_protection: 1,
    };
    assert!(ones.check().is_ok());
    let table = RespawnTuning::PLACEHOLDER
        .check()
        .expect("a table that passes");
    let mut respawn = made(&ORDERS, &THREE).expect("a setup that passes");
    let taken = |respawn: &mut Respawns, inputs: &[RespawnInput]| {
        let mut events = Vec::new();
        respawn.step(&table, &mut inputs.to_vec(), &mut events);
        unstamped(&events)
    };
    let refused = |respawn: &mut Respawns, input: RespawnInput, why: RespawnRefusal| {
        let mut idle = respawn.clone();
        idle.step(&table, &mut [], &mut Vec::<RespawnStamped>::new());
        let mut events = Vec::new();
        respawn.step(&table, &mut [input], &mut events);
        assert_eq!(*respawn, idle, "{input:?}");
        assert_eq!(
            events,
            [RespawnStamped {
                tick: idle.tick() - 1,
                visibility: Visibility::AuthorityOnly,
                event: ignored(input, why)
            }],
            "{input:?}"
        );
    };
    let join = |player, team| RespawnInput::Joined { player, team };
    let fallen = |building| RespawnInput::Fell {
        building: BuildingId(building),
    };
    assert_eq!(
        taken(&mut respawn, &[join(A, T0), join(B, T1), join(C, T2)]),
        []
    );
    for team in [TeamId(3), TeamId(255)] {
        refused(
            &mut respawn,
            RespawnInput::TeamOut { team },
            RespawnRefusal::UnknownTeam,
        );
        refused(
            &mut respawn,
            RespawnInput::Moved { player: A, team },
            RespawnRefusal::UnknownTeam,
        );
        refused(&mut respawn, join(NEW, team), RespawnRefusal::UnknownTeam);
        refused(&mut respawn, join(A, team), RespawnRefusal::UnknownTeam);
    }
    for input in [
        RespawnInput::Moved {
            player: NEW,
            team: T0,
        },
        RespawnInput::Moved {
            player: NEW,
            team: TeamId(3),
        },
        first(NEW),
        died(NEW),
        picked(NEW, SpawnPick::Ruins),
        acted(NEW, ActKind::Fired),
    ] {
        refused(&mut respawn, input, RespawnRefusal::NoRecord);
    }
    refused(&mut respawn, join(A, T1), RespawnRefusal::OtherTeam);
    for building in [8, 255] {
        refused(
            &mut respawn,
            fallen(building),
            RespawnRefusal::UnknownBuilding,
        );
    }
    refused(
        &mut respawn,
        acted(A, ActKind::Fired),
        RespawnRefusal::NotProtected,
    );
    assert_eq!(taken(&mut respawn, &[first(B)]), []);
    refused(&mut respawn, first(B), RespawnRefusal::NotFirst);
    assert_eq!(taken(&mut respawn, &[fallen(0)]), []);
    refused(&mut respawn, fallen(0), RespawnRefusal::AlreadyDown);
    let deaths = respawn.tick();
    assert_eq!(taken(&mut respawn, &[died(A), died(C)]), []);
    refused(&mut respawn, died(A), RespawnRefusal::AlreadyDead);
    refused(&mut respawn, first(A), RespawnRefusal::NotFirst);
    let out = RespawnInput::TeamOut { team: T2 };
    assert_eq!(taken(&mut respawn, &[out]), []);
    refused(&mut respawn, out, RespawnRefusal::TeamIsOut);
    refused(&mut respawn, join(NEW, T2), RespawnRefusal::TeamIsOut);
    assert_eq!(taken(&mut respawn, &[join(C, T2)]), []);
    while respawn.tick() < deaths + WAIT {
        taken(&mut respawn, &[]);
    }
    assert_eq!(
        taken(&mut respawn, &[]),
        [
            back(A, T0, at(3), deaths + WAIT),
            RespawnEvent::SpawnBlocked { player: C }
        ]
    );
    refused(&mut respawn, died(C), RespawnRefusal::AlreadyDead);
    refused(&mut respawn, first(C), RespawnRefusal::NotFirst);
    refused(&mut respawn, first(A), RespawnRefusal::NotFirst);
    let fill: Vec<_> = (100..100 + MAX_PLAYER_RECORDS - 3)
        .map(|id| join(PlayerId(u16::try_from(id).expect("small")), T0))
        .collect();
    assert_eq!(taken(&mut respawn, &fill), []);
    assert_eq!(respawn.record_count, MAX_PLAYER_RECORDS);
    refused(&mut respawn, join(NEW, T1), RespawnRefusal::TableFull);
    refused(&mut respawn, join(NEW, T2), RespawnRefusal::TeamIsOut);
    assert_eq!(taken(&mut respawn, &[join(B, T1)]), []);
    assert_eq!(taken(&mut respawn, &[RespawnInput::Ended]), []);
    for input in [
        RespawnInput::TeamOut { team: T0 },
        RespawnInput::Moved {
            player: A,
            team: T1,
        },
        join(A, T0),
        first(B),
        fallen(3),
        died(B),
        picked(B, SpawnPick::Ruins),
        acted(B, ActKind::Fired),
        RespawnInput::Ended,
    ] {
        refused(&mut respawn, input, RespawnRefusal::Ended);
    }
}
