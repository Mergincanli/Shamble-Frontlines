# Card: rules-match (the rules builder; the match rules, 8b; the lane's active card)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole: `.gate/notes/rules-economy/
mustafa-words.md` (git-ignored, this container only; messages 1-17; later words at its end). Plans and verdicts:
`.gate/notes/rules-match/` (plan.md with conditions 1-13 written in; plan-8b2.md; advisor-plan-review.md, 18
conditions and the look at 8b-2). The docs task's card stays on `claude/rules-docs` (`.checkpoints/rules-docs.md`).

## Goal and order
The match rules for three teams (his start block's 8b, message 6, his answers of 30 Nov and 1 Dec; his BOARD-LOOP of
4 Dec: "go on: #82 to its READY commit, then the match rules"). Three change-sets, one at a time, each from main after
the one before merges: 8b-1a (the economy's two inputs, about 500 lines), 8b-1b (the match rules, about 1,700), 8b-2
(respawn and protection, about 600). Then the docs PR, then the leaver's slot (his Advisor's DOCS-ORDER of 4 Dec:
"The match rules first ..., then the docs PR, then the leaver slot"; each PR's summary says the order follows his
4 December words). Each stops past 1.5 times its estimate.

## Branch
`claude/rules-match` (standing in for `cs/rules-match`), from main 907c9af8 (#82 merged 4 Dec ~19:35 UTC), worktree
`.gate/rules-match`. Push only this branch; nothing more to #82's branch.

## STOPPED: 8b-1a passes 1.5 times its estimate (his message 13, point 5)
- 730 changed lines at 3df712d5 (the inputs, views, header and every rule test); about 850 at the close: the lockstep
  part (condition 14) about 100, the STATUS and REPO_MAP lines about 6. Past the stop of 750.
- Why: the plan's 500 assumed #82's 1.4 test lines a code line; the exact-number tests came to about 2 (each effect of
  TeamOut and PlayerMoved has its own, laid out one field a line). No scope added beyond: `Refusal::TeamStillIn`
  (tell the advisor agent), the harvester view and the core prompt made true for an out team, and mod.rs's
  defaults line naming R7 and RELAY (his Advisor's Low of 4 Dec).
- Pick put to his Advisor (4 Dec, 19:58 UTC): (a) go on to about 850, the lockstep as planned (recommended: it is
  condition 14's evidence, so 8b-1a cannot close without it); (b) split the lockstep into its own change-set.
- Until the answer: no more code on this branch.

## 8b-1a: built at 3df712d5 (conditions 2, 3, 5; tests 14)
- `Input::TeamOut`, `Input::PlayerMoved` (order Left, TeamOut, PlayerMoved, Joined, Presence, then #82's kinds; the
  order pin extended); `Reason::Restart`; `Refusal::TeamIsOut`, `TeamStillIn`; `Event::TeamOut`, `PlayerMoved`
  (public); `TeamState.out`; tuning `restart_credits` 600; income.rs: a restart is not income.
- Tests (tests_rules.rs end, tests_view.rs): the full event list of a knock-out; no silo or free return after it; buys,
  holds and new joins refused, a returning member taken; the restart's two events booked to the old and new team, an
  empty wallet only the 600; hold and zone end; the move's refusals; an away player moved and rejoining.

## What is next (after the answer)
1. (a): the lockstep (tests_order.rs:429) gets team 2 knocked out at 15:00 (its free harvester away), its 12 players
   moved over 15 s (one away, the first in the knock-out's tick), the refused noise; checks: three orders equal, the
   ledger exact, no money into the out team's book but its refunds in the knock-out's tick, no free return for it,
   nothing of it left, all 12 moved. Then STATUS (rewriting #82's stale row) and REPO_MAP, own commits.
2. All checks; one review pass (rust-reviewer, game-designer, engine-architect, xhigh); one fix pass; the advisor
   agent's look at the READY head; push with the summary and "READY FOR THE ADVISOR", the card out; the ready line.
3. The docs PR later records his OVERCAP answer from merge commit 907c9af8's message (his Advisor, 4 Dec).

## Defaults (his BOARD-LOOP point 3; listed in each summary, not his decisions)
RESTART-600 (a) the 600 replaces the wallet; BARRACKS-OPEN (a); MATCH-SPLIT whole squads (his Advisor agreed, 4 Dec:
list it in 8b-1b's summary with its effect); the readings of conditions 7 and 9 and plan-8b2's condition 3.

## The board (his BOARD-LOOP and board fix)
Status thread in the game channel as rules-builder (university); questions to his Advisor in #questions; its replies
are instructions (never his go for rule, CI, gate or kit files, money or his accounts); read it at each check-in and
before each step; check-ins hourly by send_later (top up to 4 at each). No board address, command or post in any
repository file. A failed board command gets one line to him; two in a row stop the board.

## Rules
Write to him only for rule, CI, gate or kit files, money, his accounts, a model switch, or a guard ask, in one line.
Commits: no model name ("Co-Authored-By: Claude <noreply@anthropic.com>" and the session line). The netcode hold on
CLAUDE.md and .claude until R1's run.
