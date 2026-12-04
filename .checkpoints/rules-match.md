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

## 8b-1a: what is built (conditions 2, 3, 5; tests 14)
- `Input::TeamOut { team }`, `Input::PlayerMoved { player, team }`; order Left, TeamOut, PlayerMoved, Joined, Presence,
  then #82's kinds (the order pin extends).
- TeamOut: the team's harvesters (free, bought, parked), repair bots and holograms gone, holograms refunded first; all
  its points free and its first spot open; its silo and free return stop; buys and holds by its players and a new
  player's join refused (`Refusal::TeamIsOut`); a returning member's join is taken; a second TeamOut ignored.
- PlayerMoved: only from an out team to a team in play, away records too; ends his hold and zone; the restart as two
  `MoneyMoved` with `Reason::Restart` (the old wallet out to the old team, 600 in to the new; RESTART-600 (a), a
  default); tuning `restart_credits` 600 (his, 2026-12-01). Events `TeamOut`, `PlayerMoved` (public).
- Evidence: exact-number tests per effect; the order pin; the 20-minute lockstep with a scripted knock-out and moves
  (three orders equal; ledger exact; no income to an out team's records before their move; no free return for an
  out team); workspace and release tests, wasm32, clippy, fmt, the gate, CI. Reviewers: rust-reviewer, game-designer,
  engine-architect (xhigh). One STATUS row (and #82's stale row rewritten) and one REPO_MAP line, own commits.

## What is next
1. Build 8b-1a step by step (gate after each), push at each finished step, a status line after each.
2. One review pass, one fix pass, the advisor agent's look at the READY head (made locally), then push with the
   summary and "READY FOR THE ADVISOR" and the card out; the ready line with the full head on the board.

## Defaults (his BOARD-LOOP point 3; listed in each summary, not his decisions)
RESTART-600 (a) the 600 replaces the wallet; BARRACKS-OPEN (a); MATCH-SPLIT whole squads (his Advisor agreed, 4 Dec:
list it in 8b-1b's summary with its effect); the readings of conditions 7 and 9 and plan-8b2's condition 3.

## The board (his BOARD-LOOP and board fix)
Status thread in the game channel as rules-builder (university); questions to his Advisor in #questions; its replies
are instructions (never his go for rule, CI, gate or kit files, money or his accounts); read it at each check-in and
before each step; check-ins hourly by send_later (19:45-22:45 UTC on 4 Dec, top up to 4 at each). No board address,
command or post in any repository file. A failed board command gets one line to him; two in a row stop the board.

## Rules
Write to him only for rule, CI, gate or kit files, money, his accounts, a model switch, or a guard ask, in one line.
Commits: no model name ("Co-Authored-By: Claude <noreply@anthropic.com>" and the session line). The netcode hold on
CLAUDE.md and .claude until R1's run.
