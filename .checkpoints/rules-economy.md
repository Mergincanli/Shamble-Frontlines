# Card: rules-economy (the rules builder's rules 8a, THE ECONOMY)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines.

## Goal
Mustafa's block "FOR THE RULES BUILDER" (29 November): the economy's rules as plain deterministic Rust in one new
folder `crates/sim/src/loop_rules/`, called by tests only, plus the data the UI needs with visibility tags; one
`pub mod loop_rules;` line in `crates/sim/src/lib.rs`. Not wired: no world state, hash, snapshot, message or TypeScript.

## Branch and PR
`claude/gracious-davinci-wxk1x0` (stands in for `cs/rules-economy`), base old main 811a9cd (MAIN-IN: leave it).
Draft PR #82. Last approved head: ee6482c (CI green; the advisor agent APPROVE; the card had left the tree). This card
is back because his answers of 30 Nov (evening) reopen #82 by his "C".
GitHub writes: the guard refuses `gh api` writes and the GitHub MCP tools are retired, so PR text goes to him to paste
(the approved text of ee6482c is superseded: do not paste it).

## His words (whole in `.gate/notes/rules-economy/mustafa-words.md`, ignored by git)
29 Nov: start block; message 2; message 3 (SPLIT, TAGS, BRANCHES); message 4 (Walk results). 30 Nov: message 5
(answers to the rules list, relayed); message 6 (match rules for 8b); message 7 (answers to the two follow-up lists,
relayed: economy, 8b, 8c); message 8 ("C": where delta 2 goes). The rules list message 5 answers is saved there too.

## Done
Plan, build, review, fix (72eb9ff, f9ffb25); delta 1 for his Walk results and answers (8403175), its review pass and fix
pass (1978a22), the card out (ee6482c). 59 economy tests; CI green on ee6482c.

## Now: delta 2, part (C) on #82 (`.gate/notes/rules-economy/plan-delta-2.md`; the advisor agent reviewing)
- COST (b): a free harvester may not take another team's opened first spot.
- The leave rule: `Input::HarvesterLeft` (frees the point); the free harvester leaving its home spot ends protection.
- The away-earning switch: away players earn the silo and runs too (the builder's reading, AWAY-ALL asked); one
  switch with the investors' one.
- Labels: EMPTY, HOLD-REPEAT, FREE-DRIVE, RESPAWN-WAIT as his decisions.
Then: tests, gate, CI, one review pass on these lines, fix pass, the advisor agent's final look, the card out, new PR
text for him to paste, his go.

## After #82 merges (its own change-set, plan first)
The slot fill (5 min window, a transfer, 15 % bonus, stakes move), damage pay plus 25 a kill, power prices +50 %, earned
per team (everything but refunds). Then the docs PR (item 10 and message 6 item 5), then 8b, then 8c.

## Open questions for him
AWAY-ALL, PARK-FREE, FILL-TWICE, POWER-BACK, STATION-USE (sent 30 Nov evening); CAP-PARK, HOLOGRAM-SEEN, HANDOVER-STAKES
(in the superseded #82 text); POSTING (how PR text reaches GitHub).
Usage: no work on Tuesday 1 or Thursday 3 December until he says the netcode chat is done (push the card, then stop).
