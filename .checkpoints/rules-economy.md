# Card: rules-economy (the rules builder's rules 8a, THE ECONOMY)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines.

## Goal
Mustafa's block "FOR THE RULES BUILDER" (29 November): the economy's rules as plain deterministic Rust in one new
folder `crates/sim/src/loop_rules/`, called by tests only, plus the data the UI needs with visibility tags; one
`pub mod loop_rules;` line in `crates/sim/src/lib.rs`. Not wired: no world state, hash, snapshot, message or TypeScript.

## Branch and PR
`claude/gracious-davinci-wxk1x0` (stands in for `cs/rules-economy`), base old main 811a9cd (main 9ac4950 not taken in:
a fast-forward is impossible, a plain merge was refused by the classifier; main changed nothing under `crates/`).
Code: 72eb9ff (build), f9ffb25 (fix pass), both pushed. DRAFT pull request #82 (Mergincanli/Shamble-Frontlines#82),
subscribed to its activity.

## Done
- Guard check refused; model line from the session record; the reading list; first report; his answers SPLIT (a),
  TAGS, BRANCHES (a).
- Plan review: APPROVE with 13 conditions (notes `.gate/notes/rules-economy/`). Built; 49 tests.
- One review pass on 72eb9ff: rust-reviewer, game-designer, engine-architect all APPROVE, no Critical or High.
  rust-reviewer measured 0 allocations per step and fuzzed with no panic (its scratch worktree
  `.gate/rust-review-wt` left as evidence). Fix pass f9ffb25: CheckedTuning, the whole tick order pinned (Left before
  Joined), the station check always on (his DECIDED of 27 Nov), labels, the income window in the table, the table's
  real prices and growth part, small Lows.
- Local on f9ffb25: workspace tests (41 binaries), release tests (38), wasm32 build, clippy, gate --no-smoke PASS.
  The local smoke check cannot start (the pinned Playwright's Chromium build is missing here): CI's smoke job.
- Trial merge with Builder V6's branch (on 72eb9ff): lib.rs clean; conflicts only in four docs files outside this PR.

- The advisor agent's look at the final head f9ffb2527bc62442c1c93054179db2cfada35fbd: code APPROVE (13 conditions
  met, no new defect); PR text REVISE (H1: SPLIT-SMALL's option (b) misdescribed; M1: MAIN-IN missing), body edited,
  then APPROVE on the edited text. CI green on f9ffb25 (gate, smoke, toolchain; push and pull_request). Its trial
  merges on f9ffb25: V6 at 74295a8 no conflict, merged tree built and tested; main 9ac4950 clean. It left
  `.gate/advisor-merge` (copies of CLAUDE.md and .claude/; the guard refused its rm -rf): his OK asked before removal.

## Next
1. Waiting on him: WALK-RESULTS first, then the decisions below. A safety-net check-in on #82 is set (19:41 UTC).
2. Stays a draft until WALK-RESULTS is answered (plan review condition 1). On his answers: adjust the code if his
   Walk results or his decisions below change a rule (each is one switch or number), fix pass rules apply.
3. Before marking ready: LANE-DOCS's answer (STATUS and REPO_MAP lines or none); this card leaves the tree in the
   last commit (CI runs on it); the advisor agent's look at that head.
4. The docs PR (item 10): blocked on his Walk results (quoted word for word); its branch as a worktree under `.gate/`.
5. 8b (match rules) waits for 8a's merge (it declares its module in `loop_rules/mod.rs`; his BRANCHES condition 2).

## Open questions for Mustafa (full text in #82's body)
WALK-RESULTS; SILO (each player or a team sum); HOLD (the 5 s hold and the 50-credit presses); SPLIT-SMALL (his
SPLIT (a) ignores weights when a bot pays 1 or 2 credits at a time); COST (a free harvester takes an enemy point for
free); MONEY-HOME (wallets keyed by player against ADR 0004 part 18's slot record); LANE-DOCS; MAIN-IN.
Usage days: no work on Tuesday 1 and Thursday 3 December until he says the netcode chat is done.
