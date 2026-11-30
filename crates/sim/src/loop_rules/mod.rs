//! The rules of the core loop (docs/LOOP_V2.md) as plain logic with tests: Mustafa's line of work of 2026-11-29 beside
//! the main line (his block "FOR THE RULES BUILDER"). They live in the simulation crate because they must be exact and
//! repeatable like the rest of the simulation, and `tests/rules_scan.rs` holds them to its rules from the first line.
//!
//! Not wired yet (his item 5d): nothing here is part of the world's state, its hash, a snapshot, a block or a message,
//! and no TypeScript calls it; tests call it. Things come in as commands and events, and results go out as events,
//! each with its tick and who may see it (his item 6a); every number sits in one tuning table (6c); the ids sit in
//! `ids.rs` (6d). Each later rule set is declared here, beside the economy (his item 5b).
//!
//! The economy so far (rules 8a of his queue):
//! - One step is one tick. Its inputs are sorted first, so the order they arrive in changes nothing. The order of the
//!   kinds is a rule (`Input`, pinned by `tests_order.rs`): who left, then who joined (so a player who drops and comes
//!   back within one tick is present); where each stands; what was destroyed (harvesters, repair bots, team holograms);
//!   harvesters placed, then loaded, then unloaded; repair bots' pay; harvester buys; then holds at a building's core,
//!   last, on the tick's settled state. Within a kind the lower player or thing id goes first: of two buys for the last
//!   free spot in one tick, the lower player id buys; of two holds of one player in one tick, the first counts. Then the
//!   timers: the silo, the points' refill, the free harvesters' return.
//! - A step applies every input it is given. How many commands one player may send in a tick is the room's command
//!   check when the rules are wired, as for every other command, not the economy's.
//! - A player's money stands in a record found by a binary search on his `PlayerId`; the records stand in the order of
//!   the ids, so the order players joined in changes nothing, and a record outlives a leave (his 6f). A slot played by
//!   a bot is a player id like any other, so handing its wallet to whoever joins later (his 2026-11-30) is one later
//!   input that moves a record's money; nothing here stands in its way.
//! - Every rule, view and the income measure take the tuning table only as a `CheckedTuning`.
//! - The income measure behind the leaderboard (`income.rs`) is a reading of the events, kept apart from the economy's
//!   state.

pub mod economy;
pub mod ids;
pub mod income;
pub mod tuning;
pub mod view;

#[cfg(test)]
mod tests_order;
#[cfg(test)]
mod tests_rules;
#[cfg(test)]
mod tests_table;
#[cfg(test)]
mod tests_view;
