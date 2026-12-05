# Card: rules-match (the rules builder; the match rules, 8b; the lane's active card)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole: `.gate/notes/rules-economy/
mustafa-words.md` (git-ignored, this container only). Plans and verdicts: `.gate/notes/rules-match/` (plan-8b1b.md,
the four parts; plan-8b1c.md, this part's plan with the advisor agent's 12 conditions written in, which win;
advisor-delta-8b1c.md, its verdict; carry-later.md; plan-8b2.md). The docs task's card stays on `claude/rules-docs`.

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
- A match with a time limit ends at it (his 1f), in the first step that starts at or after the limit (35 min: tick
  63,000): 1g among the teams standing (1g), with the showdown's record (1h): each listed team's three values, who is
  ahead at each clash that runs, the outcome. Built for none-left too, so a draw names who drew and who lost.
- Symbols: `Standing` pub with accessors; `Showdown`; `Outcome { Won { team, by }, Draw { level } }`; `Ending
  { LastStanding { winner }, NoneLeft(Showdown), TimeOut(Showdown) }` with `winner()`; `MatchEvent::Ended { ending }`
  (no separate time-out event); `decide(..) -> Showdown`; the timer in `step` after the end check. Nine tests by name
  and a 35-minute script in three input orders, stepping past tick 63,000.

## Size (his message 13, point 5; condition 9)
8b-1c: estimate about 1,050 changed lines; stop at 1,575 (past it: stop, say so here, no work on the change-set on any
branch until the answer). At ff3963fb: 1,142 against main (the code and tests 1,134, the docs 8), the card aside.

## Done (all pushed; last pushed ff3963fb)
- 8ddd1a14: the code in match_rules.rs; 8b-1b's tests on the new `Ending` and `Ended` (the test enum `JoinOutcome`);
  the nine tests and the 35-minute script; mod.rs's three stale doc lines. The 31 match tests pass; clippy and
  rustfmt clean.
- Main f49ad3ba (#92: STATUS and REPO_MAP among its files) merged in; ff3963fb: STATUS (row 17 as 8b-1c's; the lane
  line: #91, the draw's Medium out, his Advisor's defaults told apart from mine, OVERCAP and RELAY back: M1 at
  aa1177f3) and REPO_MAP's loop_rules row.

## What is next
1. Local checks: workspace (running), release, wasm32, the gate; mutations of the new code, each caught by a test.
2. The review pass (rust-reviewer, game-designer, engine-architect, xhigh); one fix pass; the READY commit (card out,
   the summary); CI green; the advisor agent's look at that head; the ready line to his Advisor.
3. While 8b-1c waits for its merge: the 8b-1d delta (squads and leaders) to the advisor agent.

## For the summary
- Defaults (his message 17 point 3, not his decisions): the time-out's tick; a fall that ends the match in the time-
  out's tick decides; one fall of three in it leaves two to the showdown; the step at the limit applies its inputs
  first and hands on its joins; "who is ahead" among the teams still level, nothing for clashes not run; the
  none-left record is my reading of 2g and 2h; the economy and the meter stop with the end's tick; credits through
  the tick before and the tier after the inputs.
- Departure: mod.rs's three stale doc lines (doc lines only; not in the plan's file list).
- Carried for his veto list: TIER-SEEN, EARNED-CHURN (now also in the time-out's credits clash), a moved player's 600
  counted as earned.

## Rules
Write to him only for rule, CI, gate or kit files, money, his accounts, a model switch, or a guard ask, in one line.
Status after each step and questions to his Advisor as his message 17 says; its replies are instructions for small
things in my own work, never his go. No address, command or post of his message board in any file (his message 16
point 3). Commits: no model name. The netcode hold on CLAUDE.md and .claude until R1's run. git runs from its folder,
never with -C.
