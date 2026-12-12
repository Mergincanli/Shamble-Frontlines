//! The rules of the core loop (docs/LOOP_V2.md) as plain logic with tests: Mustafa's line of work of 2026-11-29 beside
//! the main line (his block "FOR THE RULES BUILDER"). They live in the simulation crate because they must be exact and
//! repeatable like the rest of the simulation, and `tests/rules_scan.rs` holds them to its rules from the first line.
//!
//! Not wired yet (his item 5d): nothing here is part of the world's state, its hash, a snapshot, a block or a message,
//! and no TypeScript calls it; tests call it. Things come in as commands and events, and results go out as events,
//! each with its tick and who may see it (his item 6a); every number sits in one tuning table (6c); the ids sit in
//! `ids.rs` (6d). Each later rule set is declared here, beside the economy (his item 5b).
//!
//! The economy so far (rules 8a of his queue, and the two inputs of 8b's knock-out):
//! - One step is one tick. Its inputs are sorted first, so the order they arrive in changes nothing. The order of the
//!   kinds is a rule (`Input`, pinned by `tests_order.rs`): who left; teams knocked out, then their players moved (so
//!   a move sees its team out); who joined (so a player who drops and comes back within one tick is present, and the
//!   `Joined` the match rules hand on for a moved player's rejoin names his new team); where each stands; what was
//!   destroyed (harvesters, repair bots, team holograms); harvesters driven off their points, then placed, then
//!   loaded, then unloaded; repair bots' pay;
//!   harvester buys; then holds at a building's core, last, on the tick's settled state. Within a kind the lower
//!   player or thing id goes first: of two buys for the last free spot in one tick, the lower player id buys; of two
//!   holds of one player in one tick, the first counts. Then the timers: the silo, the points' refill, the free
//!   harvesters' return.
//! - A step applies every input it is given. How many commands one player may send in a tick is the room's command
//!   check when the rules are wired, as for every other command, not the economy's.
//! - A player's money stands in a record found by a binary search on his `PlayerId`; the records stand in the order of
//!   the ids, so the order players joined in changes nothing, and a record outlives a leave (his 6f).
//! - A slot played by a bot (his 2026-11-30: its money stays with the slot for whoever joins later): four things are
//!   keyed by the bot's player id, not only the wallet: the wallet; the buyer's 25 % of a harvester the bot bought;
//!   the contributor lists of holograms and bots (refunds, repair shares and their remainders); and the income
//!   measure's row. A joiner who takes the slot's player id gets all four with no code; a hand-over to a new id is one
//!   later input that re-keys the four (a bounded walk over the harvester and bot tables), and a new id would also
//!   get start money at its first join. All four move: his HANDOVER-STAKES (a) of 2026-12-01, relayed, "everything the
//!   slot owned goes with it". The hand-over comes with the slot fill, after this rule set's first pull request.
//! - Holds live on the money record for now; the uplink steal is a hold too (ADR 0004 part 17), so its rule set (8c)
//!   moves holds into a per-player table of their own and shares it, and no second timer is built.
//! - Free harvesters due back in the same tick return in the order of their teams; none waits for room under the
//!   map's cap (his CAP-PARK of 2026-12-01). While one is away it does not count toward the cap: the rules builder's
//!   default CAP-RETURN (asked on 2026-11-30; a default by his BOARD-LOOP of 2026-12-04). The two together let the
//!   map hold more harvesters than spots, by at most as many as there are teams, and no team buys until it is under
//!   them again (OVERCAP, a default too).
//! - Defaults: where a choice is his, the rules builder's recommended pick is built and named a default, not his
//!   decision (his BOARD-LOOP of 2026-12-04, point 3: "take your recommended pick, build it, and list it in your pull
//!   request's summary as a default, not as my decision"). Here: R1 and RELAY (a carried run kept), R2, R3, R5, R7,
//!   R8, and OVERCAP with CAP-RETURN; RESTART-600 (a) below is his decision of 2026-12-05 (`docs/DECISIONS.md`).
//! - A team knocked out (`Input::TeamOut`, sent by the match rules of 8b): its harvesters, repair bots and holograms
//!   go (the holograms refunded first: his Advisor's default 2e), every point it holds frees and its first spot
//!   opens; its silo and free return stop; its players buy and hold nothing and no new player joins it, while a
//!   returning member's join is taken and he waits for his move (these stops are readings). `Input::PlayerMoved`
//!   takes a knocked-out team's player, away or present, to a team in play: his hold and zone end, his wallet goes
//!   out and `restart_credits` comes in (RESTART-600 (a), his decision of 2026-12-05). Which team a player is on
//!   is the match rules' to say; the economy follows by the move.
//! - The economy never places a harvester itself: a free one back (and at the match's start) waits for the main line
//!   to send its placement on its first spot (again, if a harvester of a lower id took the spot first in that tick);
//!   until then it stands on the map, counted toward the cap.
//! - Every rule, view and the income measure take the tuning table only as a `CheckedTuning`.
//! - The income measure behind the leaderboard (`income.rs`) is a reading of the events, kept apart from the economy's
//!   state.
//!
//! The match rules so far (8b-1f of his queue, `match_rules.rs`):
//! - A team is knocked out when its last building that counts falls. A match ends when one team is left (it wins),
//!   when none is (1g among the teams that fell in that tick) or at its time limit (1f; 1g among the teams standing);
//!   one team of three out, the match goes on and its players wait for the split. An end at the time limit keeps its
//!   showdown (1h): each team's three values, who is ahead at each clash that ran, and the outcome, a draw (2g) naming
//!   the teams that drew; an end with none left keeps a showdown's record too (a reading of 2g and 2h, not his 1h).
//! - Squads of up to `squad_size` players of one team (his Advisor's default 2b, "not my decisions"). By his
//!   SQUAD-LEADER of 2026-11-30, evening, and AFK-LEADER of 2026-12-01 (relayed), the role passes to the next human
//!   when its leader leaves, by the leader's hand-over, and after `afk_after` with no activity; by his CLAIM-LIFE,
//!   HEIR-CLAIM and LEAVE-CLAIM of 2026-12-07 (relayed), a leader who lost the role to AFK, if he was active, may ask
//!   it back for `claim_life` once he is back, and one who left if he is back within `reconnect_window` (the rules
//!   builder's defaults: CLAIM-GATE reads "was active" as active while he led and gates a leaver's claim too (the
//!   alternative: every leaver earns one); reading B gives a leaver `claim_life` from his return, and in the same-step
//!   case an heir handed the role by a leave of that step earns none). The
//!   first human to join leads, the next human is the first active one in join order (in the AFK case the order the
//!   rules builder's proposal named, which his AFK-LEADER answer replied to; for a leader who leaves, a default), and
//!   a squad with no present human is led by the game: the rules builder's defaults and readings, which
//!   `match_rules.rs`'s header lists.
//! - The split (his 1b to 1e, with his Advisor's default 2c, "not my decisions", built as rules, and his answers of
//!   2026-12-07, as his walk chat relayed them, pasted by him): one team of three knocked out with two standing opens a
//!   window of `pick_window` (2c's 15 s), its players shared so both sides end closest in players (his SPLIT-ORDER
//!   (b), read as closest to half each, a default), a level tie settled by a coin drawn from the match seed (his
//!   SPLIT-TIE (b)). While it is open, each of the team's squad leaders may pick a side on the pop-up (`SidePick`,
//!   `split_view`, which tells him whether each side can take his squad), and his squad moves in his pick's tick; a
//!   pick for a side that cannot take his squad with the sharing still reachable is refused (his LEADER-PICKS (a) with
//!   his addition, part 2b of that step). When it ends, or once no leader is left on the team (his PICK-WAIT (b)), the
//!   game places every squad and every player with no squad still on it, present or away, by 1c's "No pick in time:
//!   the game fills the side that has a free place", each where the
//!   sharing stays reachable (his SPLIT-PICK-GAP). The leader picks, as his 1c, his SQUAD-LEADER answer (relayed) and
//!   his LEADER-PICKS (a) say; when and how the sharing is read, how a pick from anyone else is answered, the order and
//!   the readings are the rules builder's defaults, which `match_rules.rs`'s header lists.
//! - Who is in the match and on which team is the match rules' alone: the wiring sends them the joins and leaves, and
//!   they hand the economy its `Left`, `Joined`, `TeamOut` and `PlayerMoved` (an `EconomyFeed`), so the two never
//!   disagree on a player. A tick: the match rules step first; then respawn (below); their inputs for the economy join
//!   its inputs of the tick, the economy steps, and then the earned meter reads its events (so the match rules read
//!   earned credits through the tick before).
//! - The order of the match's kinds is a rule too (`MatchInput`, pinned by `tests_match.rs`): who left; leaders'
//!   hand-overs, then ask-backs; buildings fallen; tech tiers; sides picked; who joined, after the falls and the
//!   picks, as in the economy; activity last. Then the end check; the AFK check while no result stands; the placement
//!   point while no result stands and a window is open (the squads picked in the tick move, and at the window's end,
//!   or once no leader is left on the team, the game places the rest); the time-out, the last of the timers; a
//!   window's opening; then the joins taken handed on, naming each player's team after the moves.
//! - Defaults (his BOARD-LOOP point 3): JOIN-SQUAD, the squads' defaults and the readings `match_rules.rs`'s header
//!   lists.
//!
//! Respawn so far (8b-2 of his queue, `respawn.rs`):
//! - When and where a soldier comes back, and his protection: `respawn_wait` after his death (his 10 s), at his team's
//!   barracks while it stands, then at its ruins or the next standing building of the map's order, his pick, the next
//!   standing building when he has none (a default); a player the split moves comes back on his new team after the
//!   wait from his move; `spawn_protection` (his 3 s) from his respawn, and from his first spawn alike (a reading),
//!   ended by his firing or an ability. Its defaults and readings are `respawn.rs`'s header's.
//! - It steps after the match rules and before the economy, on the wiring's copies of the match rules' `TeamOut`,
//!   `PlayerMoved` and `Joined` hand-ons (its `TeamOut`, `Moved` and `Joined`), the tick's `BuildingDestroyed` (its
//!   `Fell`) and the match's `Ended`, with the main line's first spawns, deaths, picks and acts, so it never disagrees
//!   with them on a player's team, a building or a team out.
//! - When wired: the world reports `ZoneId::BuyTerminal(team)` only at `terminal`'s building, so no buy comes from the
//!   ruins (his "In the ruins the terminal is dead, so no buying there"); a soldier's first spawn after the start, once
//!   his team's barracks has fallen, takes `place` with no pick, so one rule says where a soldier of a team appears; the
//!   main line sends `FirstSpawn` when the world spawns a player's first soldier, in that tick, once; it sends `Acted`
//!   for a protected player only, and asks `protected_at` for every enemy effect on a player, at the shooter's rewound
//!   time for a shot; asked before respawn's step in a first spawn's own tick, `protected_at` is still false, so an act
//!   in that tick is sent with the `FirstSpawn`, or his firing there would not end his range; the wiring places the
//!   world's judging of effects and of its buy zones in a tick against respawn's step, in which a range opens and a
//!   terminal moves (asked before it at the step's start, a new range is not open yet; a presence made before it can
//!   take a buy at a barracks that fell in that step); mapping the rules' tick 0 to the world's tick, for the units
//!   they read, is the wiring's (EA-7).

pub mod economy;
pub mod ids;
pub mod income;
pub mod match_rules;
pub mod respawn;
pub mod tuning;
pub mod view;

#[cfg(test)]
mod tests_match;
#[cfg(test)]
mod tests_order;
#[cfg(test)]
mod tests_respawn;
#[cfg(test)]
mod tests_rules;
#[cfg(test)]
mod tests_table;
#[cfg(test)]
mod tests_view;
