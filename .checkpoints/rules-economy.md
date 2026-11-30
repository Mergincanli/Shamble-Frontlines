# Card: rules-economy (the rules builder's rules 8a, THE ECONOMY)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines.

## Goal
Mustafa's block "FOR THE RULES BUILDER" (29 November): the economy's rules as plain deterministic Rust in one new
folder `crates/sim/src/loop_rules/`, called by tests only, plus the data the UI needs with visibility tags; one
`pub mod loop_rules;` line in `crates/sim/src/lib.rs`. Not wired: no world state, hash, snapshot, message or TypeScript.

## Branch and PR
`claude/gracious-davinci-wxk1x0` (stands in for `cs/rules-economy`), base old main 811a9cd (MAIN-IN: he says leave it).
Code: 72eb9ff (build), f9ffb25 (fix pass; CI green; the advisor agent APPROVE). DRAFT PR #82, watched.

## His words received (whole in `.gate/notes/rules-economy/mustafa-words.md`, ignored by git)
- 29 Nov: the start block; message 2 (#80 merged, take main in, the docs PR may start); message 3 (SPLIT, TAGS,
  BRANCHES); message 4, his Walk results (6 sections; section 4 the economy).
- 30 Nov: message 5, his answers to the rules list, relayed in the third person ("Musti's answers ..."): quote exactly.
  RUN-30 local shuttle (about 30 s a run, 500 at each unload); DEPLETION 20 runs; FIRST-SPOT protected until the free
  harvester's first death, the free one respawns only while its spot is free, never pays the 25 %; CAP = the map's
  spots, shared; the building core (renamed repair station); HOLD 3 s (E alone, T team buy, chip-in hold a setting);
  placeholders at the core, one per free bot slot, full refund; BOT-CAP 4 per building; SPLIT-SMALL (c) running total;
  MONEY-HOME (a); LANE-DOCS yes; MAIN-IN leave; ADVISOR-MERGE-FOLDER yes (deleted 30 Nov); EIGHT-POINTS: 6 sections.

## Now: plan delta 1 (`.gate/notes/rules-economy/plan-delta-1.md`), for the advisor agent's plan review
Its shape:
- 20 full runs, then the 27 Nov floor.
- The free harvester: 60 s, waits for its spot, free or bought shown in every event and view.
- First spots: map data, protected until the first death.
- The cap: harvesters on the map, the returning free one included.
- `ZoneId::BuildingCore`.
- Holds timed by the rules: `Input::Hold`, last in the order, one action per hold, and a release before the next.
- Placeholders in the 4 bot slots, a refund on death.
- `RepairTick { bot, player_payout }`: half, split as exact shares in a running total.
- The bookkeeping:
  - a buy alone debits `BotBought`;
  - pots = chipped - built - refunded;
  - a refund is not income;
  - sub-credit remainders vanish with the bot.
- The docs lines only after a trial merge with `origin/main` passes the merge, STATUS's 100 lines and
  `repo-map-check`.
- Review: rust-reviewer and game-designer on the delta (probe rerun); the budget is the advisor agent's to rule.

## Next
1. The advisor agent's plan review of the delta; build only after its APPROVE.
2. Build, tests, gate, CI; the review; the advisor agent's look at the head; the card out; the PR ready; his go.
3. The docs PR (item 10), in a worktree branch under `.gate/`, after the rules.
4. No work on Tuesday 1 December until he says the netcode chat is done (push the card first, then stop).

## Open questions for him (asked in the next report)
EMPTY (does the floor still pay after the 20 runs?); HOLD-REPEAT; CAP-RETURN; STATION (a thing of its own?);
FREE-DRIVE; PROTECT-OWN (a teammate's harvester on the first spot blocks the free one's return).
