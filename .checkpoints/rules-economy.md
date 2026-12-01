# Card: rules-economy (the rules builder's rules 8a, THE ECONOMY)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines.

## Goal
Mustafa's block "FOR THE RULES BUILDER" (29 November): the economy's rules as plain deterministic Rust in one new
folder `crates/sim/src/loop_rules/`, called by tests only, plus the data the UI needs with visibility tags; one
`pub mod loop_rules;` line in `crates/sim/src/lib.rs`. Not wired: no world state, hash, snapshot, message or TypeScript.

## Branch and PR
`claude/gracious-davinci-wxk1x0` (stands in for `cs/rules-economy`), base old main 811a9cd (MAIN-IN: leave it).
Draft PR #82. Delta 2 code pushed at 3036cb1 (1 Dec 23:15). GitHub writes: the repository's guard refuses `gh api`
writes (`.claude/hooks/routine-guard.mjs:1467`) and the GitHub MCP tools are retired, so PR text goes to him to paste
(the old text of ee6482c is superseded: never paste it). POSTING-FIX asked (a guard repair he names, kit-work chat).

## His words (whole in `.gate/notes/rules-economy/mustafa-words.md`, ignored by git)
Messages 1-10 (29 Nov to 1 Dec evening) and lists 1-5 his answers reply to. Message 9: answers of 1 Dec (relayed).
Message 10: release, "rewrite the plan's delta 2 first", readings marked for him to confirm, then the docs block
(VISION_V2 §5 XP, UNITS ideas, LOOP_V2 rules, the tier mapping), ORDER-DOCS (a): docs PR right after delta 2 is built.

## Done
Plan, build, review, fix (72eb9ff, f9ffb25); delta 1 (8403175), its review and fix (1978a22); card out (ee6482c).
Delta 2: plan 2b (`.gate/notes/rules-economy/plan-delta-2b.md`), the advisor agent APPROVE with 12 conditions
(`advisor-plan-review-delta-2b.md`); built at 3036cb1: 64 economy tests pass, clippy clean, rustfmt.

## Now
- Workspace tests (-j 2) running; then release tests, the wasm32 build, the gate `--no-smoke`, CI on the head.
- One review pass: rust-reviewer and game-designer (brief `review-brief-delta-2.md`; findings to
  `rust-reviewer-delta-2.md`, `game-designer-delta-2.md`). Then one fix pass.
- Then: the advisor agent's final look (its 12 conditions), the card out of the tree, a new PR body (risk tier 1, the
  readings, the new table) to him to paste, and his answers to readings R1, R2, R3, R5, R7, R8 in his own words
  before #82 merges.

## Next
The docs PR (ORDER-DOCS (a)), plan first, on its own branch in a worktree under `.gate/`: LOOP_V2 §1, §3, §4, §8,
§14 with dated pointers, §3's rebuild pointer, DECISIONS entries quoting items 1a-1h, the 1 Dec rules, VISION_V2 §5,
UNITS ideas, one STATUS line for OQ-0006-21. Tier mapping: his Tier 1-4 = Tech 1-4, Tech 0 the start, a Tech 4 row.
Then the slot fill and the other new systems (plan first), then 8b, then 8c.

## Open questions for him
Readings R1, R2, R3, R5, R7, R8 (plan 2b); POSTING-FIX. Later: the free harvester's station (proposal owed), Tier 4's
box count, uplinks per team count, "restart with 600" replaces or adds (8b).
Usage: stop when he says on Wednesday (about noon) that the netcode chat starts; Thursday rest until he says its run
is done; at any usage-limit message push this card, stop, and give him its exact words.
