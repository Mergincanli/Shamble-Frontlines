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

## Next: delta 2, part (C) on #82: the advisor agent APPROVE (30 Nov 23:30), 10 conditions; not built yet
Plan `.gate/notes/rules-economy/plan-delta-2.md`, verdict `advisor-plan-review-delta-2.md` (both ignored by git).
1. COST (b): only on another team's opened first spot; tests flip; a test of a bought harvester taking it.
2. `Input::HarvesterLeft { harvester }`: a player drove it off its work or off its own first drive; never sent for
   shuttles or station trips; one not working is ignored with a named reason; documented.
3. Protection also ends when the free harvester is placed on another point.
4. Parked from the start: protection ends through 2, with a test; PARK-FREE asked with that default.
5. Two switches: `pay_away_investors` (decided, AWAY-PAY (a)) and a new silo-and-runs away switch, on, labelled
   a reading (AWAY-ALL).
6. Remove `hold_repeats` (and RepeatingPress if only for it). Labels quoted from message 7, marked relayed: EMPTY
   floor 75; "Chip-ins stay a 3 s hold, one 50 per hold"; FREE-DRIVE; RESPAWN-WAIT; PROTECT-OWN. STATION: "its own
   thing"; STATION-USE asks unload anywhere, rebuild, cost, who pays.
7. A new PR body (never paste the old one).
8. Done: the two follow-up lists saved whole in `mustafa-words.md`.
9. One review pass on the (C) lines (rust-reviewer, game-designer), one fix pass; the 20-min scripts with AWAY-ALL
   on and off.
10. Close: gate (smoke explained), CI green, the advisor agent's final look, body to him to paste, his go. A squash
    or rebase merge of #82 needs a new branch name after.
1 Dec: his message 9 (answers to both last lists, saved whole) changes this plan: the free harvester is never
driven (conditions 2-4 drop), it always returns when its spot is free (CAP-PARK), prices rise 500 a step, own-team
stations. First step after his release: revise plan delta 2, the advisor agent reviews it again, then build.
POSTING (b): give him the exact GitHub-access steps. No work on 1 Dec until he says the netcode chat is done.

## After #82 merges (its own change-set, plan first)
The slot fill (5 min window, a transfer, 15 % bonus, stakes move), damage pay plus 25 a kill, power prices +50 %, earned
per team (everything but refunds). Then the docs PR (item 10 and message 6 item 5), then 8b, then 8c.

## Open questions for him
AWAY-ALL, PARK-FREE, FILL-TWICE, POWER-BACK, STATION-USE (sent 30 Nov evening); CAP-PARK, HOLOGRAM-SEEN, HANDOVER-STAKES
(in the superseded #82 text); POSTING (how PR text reaches GitHub).
Usage: no work on Tuesday 1 or Thursday 3 December until he says the netcode chat is done (push the card, then stop).
