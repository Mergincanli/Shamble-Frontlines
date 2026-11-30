# Card: rules-economy (the rules builder's rules 8a, THE ECONOMY)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines.

## Goal
Mustafa's block "FOR THE RULES BUILDER" (29 November): the economy's rules as plain deterministic Rust in one new
folder `crates/sim/src/loop_rules/`, called by tests only, plus the data the UI needs with visibility tags; one
`pub mod loop_rules;` line in `crates/sim/src/lib.rs`. Not wired: no world state, hash, snapshot, message or TypeScript.

## Branch and PR
`claude/gracious-davinci-wxk1x0` (stands in for `cs/rules-economy`), base old main 811a9cd (MAIN-IN: he says leave it).
Code: 72eb9ff, f9ffb25 (CI green, advisor APPROVE), now 8403175 (delta 1, pushed). DRAFT PR #82, watched.
GitHub: the built-in MCP tools are retired; use `gh api` REST, each as its own command.

## His words (whole in `.gate/notes/rules-economy/mustafa-words.md`, ignored by git)
29 Nov: start block; message 2; message 3 (SPLIT, TAGS, BRANCHES); message 4, his Walk results. 30 Nov: message 5, his
answers to the rules list (relayed in the third person: quote exactly); message 6, the match rules for 8b ("Finish the
economy first"); the rules list his message 5 answers is saved beside them (the builder's words).

## Delta 1 (8403175): done
Plan delta 1 approved by the advisor agent with 12 conditions (`advisor-plan-review-delta-1.md`), all built:
- Runs counted at the unload, 20 full runs then the floor.
- The free harvester: 60 s, then it waits for its spot and for room; it is outside the cap while returning.
- First spots, protected until the free harvester's first death.
- The map's spots as the cap.
- The building core: holds by the rules, one action per hold, three hold times.
- Holograms in the bot slots, a full refund; the bot's half pay in exact running shares.
- The silo per player; `split.rs` removed.
- The table at 30 s.
- One row each in STATUS and REPO_MAP.

Evidence (local): workspace tests (41 binaries; 55 loop_rules); release; wasm32; clippy; the gate passes all but 5a
smoke (the pinned Playwright's Chromium 1194 is missing; the container has 1243; CI's smoke is the bar). A trial merge
of 8403175 with main 9ac4950: clean; the merged STATUS is 77 lines; repo-map-check passes.
The table: one harvester about 1,000 per player per minute for 10 min, then 240; a team of four reaches 4 harvesters by
1:00 and ends with 47,000 to 51,000 per player.

## Next
1. The review pass on f9ffb25..8403175 (running): rust-reviewer (probe rerun), game-designer, engine-architect.
2. One fix pass; the advisor agent's look at the final head (repeat the trial merge with main); the card out; the PR
   ready; his go (needs-mustafa).
3. The docs PR (item 10, plus message 6's item 5) in a worktree branch under `.gate/`; then 8b (match rules), plan first.
4. No work on Tuesday 1 or Thursday 3 December until he says the netcode chat is done (push the card first, then stop).

## Open questions for him (next report)
EMPTY; HOLD-REPEAT; CAP-RETURN; STATION; FREE-DRIVE; PROTECT-OWN; RESPAWN-WAIT (does the 60 s run while the spot is
held?); COST (may a free harvester take another team's opened first spot?); AWAY-PAY (the switch's new meaning).
