# Card: rules-economy (the rules builder's rules 8a, THE ECONOMY)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines.

## Goal
Mustafa's block "FOR THE RULES BUILDER" (29 November): the economy's rules as plain deterministic Rust in one new
folder `crates/sim/src/loop_rules/`, called by tests only, plus the data the UI needs with visibility tags; one
`pub mod loop_rules;` line in `crates/sim/src/lib.rs`. Not wired: no world state, hash, snapshot, message or TypeScript.

## Branch
`claude/gracious-davinci-wxk1x0` (this session's branch; stands in for `cs/rules-economy`). Base: old main 811a9cd
(main is 9ac4950: `git merge --ff-only origin/main` impossible, a plain merge refused by the classifier; main changed
nothing under `crates/`). Last pushed commit: see `git log`; the code commit follows this card's step.

## Done
- Guard check refused (did not run); model line read from the session record; the reading list.
- First report; his answers (message 3): SPLIT (a), TAGS (own money on the HUD, team on the Tab board with a 5-10 s
  cooldown, income per second by source on hover, enemies see neither), BRANCHES (a) with two conditions (worktrees
  under `.gate/`, never switch the main folder; 8b waits if it touches 8a's files: it does, `loop_rules/mod.rs`).
- Plan review (advisor agent, xhigh): APPROVE with 13 conditions (`.gate/notes/rules-economy/advisor-plan-review.md`;
  summary in `review-brief.md`). Open for him: WALK-RESULTS (the PR stays a draft), LANE-DOCS (STATUS and REPO_MAP
  rows: his fence 5b against the loop's step 6; default they ride at the close, facts only).
- Built: `mod.rs`, `ids.rs`, `tuning.rs`, `split.rs` (his SPLIT (a) literally), `economy.rs`, `income.rs` (the meter,
  outside the economy's state), `view.rs`, tests `tests_rules.rs`, `tests_order.rs`, `tests_view.rs`,
  `tests_table.rs`. 45 tests pass; clippy clean; no float type, hashed map or clock in the folder.

## The table (60/90/120 s stand-in cycles; per player per minute: minutes 0-5, 5-10, 10-15, 15-20, all 20)
60 s: 1 harvester 460 340 170 165 | 283; 4 harvesters 1570 1090 410 390 | 865.
90 s: 1 harvester 380 300 210 155 | 261; 4 harvesters 1250 930 570 350 | 775.
Afford 600/900/1,300: one harvester at 60 s 1:00, 1:07, 2:00; two or more: all at the first deposit.

## Next
1. CI's cargo lines and the gate on this tree; commit the code; push.
2. One review pass on the final diff: rust-reviewer, game-designer, engine-architect (xhigh, brief in `review-brief.md`).
3. Fix pass for Critical and High (and Mediums in the Rust core); the trial merge with Builder V6's branch in a
   worktree (`--no-commit`, then abort and remove); the card leaves the tree; a DRAFT pull request; tell him its number.
4. The docs PR (item 10): blocked on his Walk results (quoted word for word) and on a worktree branch of its own.

## Open questions for Mustafa
- WALK-RESULTS (paste them, or say the defaults stand); LANE-DOCS; MAIN-IN (main not taken in, the merge was refused).
- Mine to list: §14's "which costs them too" against a free harvester placed on a point taken from an enemy; the
  defaults marked "not his" in `tuning.rs`.
- Usage days: no work on Tuesday 1 and Thursday 3 December until he says the netcode chat is done.
