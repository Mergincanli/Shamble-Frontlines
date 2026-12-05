# Card: rules-match (the rules builder; the match rules, 8b; the lane's active card)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole: `.gate/notes/rules-economy/
mustafa-words.md` (git-ignored, this container only). Plans and verdicts: `.gate/notes/rules-match/` (plan-8b1b.md,
the four parts; plan-8b1c.md, this part's plan with the advisor agent's 12 conditions written in, which win;
advisor-delta-8b1c.md, its verdict; review-8b1c-*.md; carry-later.md; plan-8b1d.md; plan-8b2.md). The docs task's
card stays on `claude/rules-docs`.

## Goal and order
The match rules for three teams (his message 6 of 30 Nov, his answers of 30 Nov and 1 Dec; his message 17 of 4 Dec:
"go on: #82 to its READY commit, then the match rules"). One at a time, each from main after the one before merges:
8b-1a merged (#90, cc8c48ee); 8b-1b merged (#91, 47105b81, the squash of aa1177f3, trees equal); 8b-1c (the time-out
and its showdown: this branch); 8b-1d (squads and their leaders); 8b-1e (the split). Each later part brings a short
delta to the advisor agent before its build. Then 8b-2 (respawn), the docs PR, the leaver's slot.

## Branch
`claude/rules-timeout-179644244025562` (standing in for `cs/rules-timeout`: this cloud session pushes claude/
branches only), from main 47105b81, main f49ad3ba (#92) taken in by a merge (no change of 8b-1c's); worktree
`.gate/rules-match`. `claude/rules-knockout-179642506330589` (#91), `claude/rules-match` and
`claude/gracious-davinci-wxk1x0` are merged and never reused; `claude/rules-match-draft` is spent (left as it is).

## The plan (plan-8b1c.md; the advisor agent's APPROVE with 12 conditions)
A match with a time limit ends in the first step that starts at or after it (his 1f; 35 min: tick 63,000), by 1g
among the teams standing, with the showdown's record (1h); none-left keeps a record too (my reading of 2g and 2h,
never his 1h: condition 4). `Standing`, `Showdown`, `Outcome`, `Ending` with `winner()`, `Ended { ending }`,
`decide(..) -> Showdown`; nine tests and a 35-minute script in three orders.

## Size (his message 13, point 5; condition 9)
8b-1c: estimate about 1,050 changed lines; stop at 1,575 (past it: stop, say so here, no work on the change-set on any
branch until the answer). At d9b172a5: 1,182 against main (crates and docs), the card aside.

## Done (all pushed; last pushed d9b172a5)
- 8ddd1a14 the code and tests; main f49ad3ba (#92) merged in; ff3963fb STATUS (row 17 as 8b-1c's; the lane line:
  #91, the draw's Medium out, his Advisor's defaults told apart from mine, OVERCAP and RELAY back) and REPO_MAP. At
  ff3963fb: workspace 487, release 432, wasm32, clippy, rustfmt, gate PASS; five mutations, each caught.
- The review pass at 396ba117: one High found by all three (two doc lines credited the none-left record to his 1h);
  d9b172a5 fixes it with GD-C2 (Medium) and the Lows; the u32 timer and the index past the teams, uncaught before,
  now fail tests. The shared build folder wiped and rebuilt (a reviewer's scratch builds had used it).

## What is next
1. The finders' look at the High's fix (rust-reviewer, engine-architect); workspace (running), release, wasm32, gate.
2. The READY commit (card out; the summary with the whole defaults list, GD-C4); CI green; the advisor agent's look
   at that head; the ready line to his Advisor. Then plan-8b1d.md (drafted) to the advisor agent.

## For the summary
- Defaults (his message 17 point 3, not his decisions): the time-out's tick, time counted from the rules' first step;
  a fall that ends the match in the time-out's tick decides; one fall of three in it leaves two to the showdown; the
  step at the limit applies its inputs first and hands on its joins; a team out before the time-out is not listed;
  "who is ahead" among the teams still level, nothing for clashes not run; the none-left record (my reading of 2g and
  2h); the economy and the meter stop with the end's tick; credits through the tick before, the tier after the inputs.
- Departure: mod.rs's doc lines (not in the plan's file list). For his veto list: TIER-SEEN, EARNED-CHURN (with
  away pay, GD-C2), SHOWDOWN-AHEAD, a moved player's 600 counted as earned.

## Rules
Write to him only for rule, CI, gate or kit files, money, his accounts, a model switch, or a guard ask, in one line.
Status after each step and questions to his Advisor as his message 17 says; its replies are instructions for small
things in my own work, never his go. No address, command or post of his message board in any file (his message 16
point 3). Commits: no model name. The netcode hold on CLAUDE.md and .claude until R1's run. git runs from its folder,
never with -C.
