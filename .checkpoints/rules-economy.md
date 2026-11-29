# Card: rules-economy (the rules builder's change-set 8a, THE ECONOMY)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines.

## Goal
Mustafa's block "FOR THE RULES BUILDER" (29 November): the economy's rules as plain deterministic Rust in one new
folder `crates/sim/src/loop_rules/`, called by tests only, plus the data the UI needs with visibility tags; one
`pub mod loop_rules;` line in `crates/sim/src/lib.rs`. Not wired: no world state, hash, snapshot, message or TypeScript.

## Branch
`claude/gracious-davinci-wxk1x0` (this cloud session's one branch; stands in for `cs/rules-economy`).
Last pushed commit before this card: 811a9cd (main, #81). No code commit yet.

## Done
- Guard check (his item 2): `git merge --ff-only HEAD~1` was refused (did not run).
- Model line from the session record: serving `claude-opus-5-5` (configured and last served, effort xhigh); advisor
  tool set to Fable 5.2 (the `/advisor` command's output).
- Read: CLAUDE.md, REPO_MAP, STATUS, LOOP_V2 §2, 3, 4, 8, 13 and §14 (branch `claude/project-thread-l19fhl`), ADR 0004
  parts 4, 7, 8, 9, 17, 18, 19, ADR 0001 part 9 (e), `crates/sim/tests/rules_scan.rs`, Builder V6's `ids.rs`,
  `soldiers.rs` and `rules.rs` (read only).
- Plan drafted (the shape below); the advisor tool (Fable 5.2) read it: report first, the advisor agent's plan review
  after his "Walk results" arrive.

## The plan's shape (the full draft is retyped from this card if the session is lost)
Files: `loop_rules/mod.rs`, `ids.rs` (PlayerId u16, TeamId u8, HarvesterId, PointId, BuildingId), `tuning.rs` (every
number marked his/not his, `check()`), `split.rs` (largest remainder, rotating tie-break), `economy.rs` (`Economy::new`,
`step(&tuning, &mut [Input], &mut impl EventSink)`; inputs sorted into one total order; fixed arrays; player table
bounded at 96 with a named refusal), `view.rs` (Visibility Owner/Team/Public, ADR 0001 part 9 (e)), tests in the
folder (`#![cfg(test)]` files): rules, conservation over a seeded 20-minute match, order independence, views, the
printed income table. Evidence: CI's cargo lines, clippy, the gate; a read-only trial merge with Builder V6's branch.
Reviewers on the final diff: rust-reviewer, game-designer, engine-architect (xhigh).

## Next
1. His "Walk results" of 29 November (8 points): NOT received (his block ends at "paste your walk results ... whole").
   When they arrive: adjust the plan, then the advisor agent's plan review (brief it with his block and the Walk
   results whole, effort xhigh; ask it to rule on "no STATUS or REPO_MAP line" by his fence 5b).
2. Build after APPROVE; gate after every step; one review pass; draft PR (he gets the number; I never merge).
3. Item 10's docs PR: only after #80 is on main (not merged at 811a9cd).

## Open questions for Mustafa
- Paste the Walk results (blocks the build).
- One branch per session: item 10's docs PR and change-set 8b need branches of their own beside 8a's.
- Visibility tags (his R2-INT-OQ3) and the defaults of his item 9, listed in the first report.
- Usage days: no work on Tuesday 1 and Thursday 3 December until he says the netcode chat is done.
