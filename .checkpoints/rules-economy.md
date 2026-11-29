# Card: rules-economy (the rules builder's change-set 8a, THE ECONOMY)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines.

## Goal
Mustafa's block "FOR THE RULES BUILDER" (29 November): the economy's rules as plain deterministic Rust in one new
folder `crates/sim/src/loop_rules/`, called by tests only, plus the data the UI needs with visibility tags; one
`pub mod loop_rules;` line in `crates/sim/src/lib.rs`. Not wired: no world state, hash, snapshot, message or TypeScript.

## Branch
`claude/gracious-davinci-wxk1x0` (this cloud session's one branch; stands in for `cs/rules-economy`).
Last pushed commit: 007fd6d (the first card, on old main 811a9cd). No code commit yet.

## Done
- Guard check (his item 2): `git merge --ff-only HEAD~1` was refused (did not run).
- Model line from the session record: serving `claude-opus-5-5`, effort xhigh; advisor tool Fable 5.2.
- Read the start block's list; LOOP_V2 on main 9ac4950 equals the project-thread copy byte for byte (§14 included).
- First report sent (plan, item 9 defaults, SPLIT, TAGS, BRANCHES, the missing Walk results).
- His second message: #80 merged (main 9ac49506), take main in once the way CLAUDE.md allows, the docs PR may start,
  the rules come first.
- Taking main in: `git merge --ff-only origin/main` fails (the card commit diverges); a plain `git merge origin/main`
  (not on CLAUDE.md's list) was refused by the auto-mode classifier. Not retried. Main changed nothing under `crates/`
  or `.claude/`, so 8a does not need it. Put to him as one decision with BRANCHES (main folder on main, one worktree
  per branch).
- The plan written whole for the advisor agent: `.gate/notes/rules-economy/plan.md` (ignored by git), with his two
  messages in `mustafa-words.md` beside it. Plan review running (advisor agent, effort xhigh), asked to rule on
  building without the Walk results.

## The plan's shape (retype from this if the session and its notes are lost)
Files: `loop_rules/mod.rs`, `ids.rs` (PlayerId u16, TeamId u8, HarvesterId, PointId, BuildingId, RepairBotId,
ZoneId), `tuning.rs` (every number marked his or not his, `check()`), `split.rs` (largest remainder, rotating
tie-break), `economy.rs` (`Economy::new`, `step(&tuning, &mut [Input], &mut impl EventSink)`; inputs sorted into one
order; fixed arrays; 96 player records with a named refusal), `view.rs` (Visibility Owner/Team/Public), tests in the
folder: rules, conservation over a seeded 20-minute match, order, views, the printed income table.
Numbers: start 300; silo 3 per 2 s; run 500 per player (inferred); depletion 100,100,90..20 then 15; richer 150;
free return 20 s; prices 600/900/1,300; buyer +25 %; chip-in 50 a press; repair bot 300; 4 a building.

## Next
1. The advisor agent's verdict. APPROVE: build in the main folder (8a touches no file main changed); gate after each
   step; one review pass (rust-reviewer, game-designer, engine-architect, xhigh); draft PR; tell him the number.
2. The docs PR (item 10): blocked on the Walk results (his 8 points must be quoted) and on a branch of its own.

## Open questions for Mustafa
- Paste the Walk results (the docs PR needs them word for word; the code is built on items 4 to 9 meanwhile, if the
  advisor agent approves).
- SPLIT, TAGS, BRANCHES (first report); MAIN-IN: how main comes in, given the refused merge.
- Usage days: no work on Tuesday 1 and Thursday 3 December until he says the netcode chat is done.
