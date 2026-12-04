# Card: rules-match (the rules builder; the match rules, 8b; the lane's active card)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole: `.gate/notes/rules-economy/
mustafa-words.md` (git-ignored, this container only; messages 1-17; later words at its end). Plans and verdicts:
`.gate/notes/rules-match/` (plan.md with conditions 1-13 written in; plan-8b2.md; advisor-plan-review.md, 18
conditions and the look at 8b-2). The docs task's card stays on `claude/rules-docs` (`.checkpoints/rules-docs.md`).

## Goal and order
The match rules for three teams (his start block's 8b, message 6, his answers of 30 Nov and 1 Dec; his BOARD-LOOP of
4 Dec: "go on: #82 to its READY commit, then the match rules"). Three change-sets, one at a time, each from main after
the one before merges: 8b-1a (the economy's two inputs), 8b-1b (the match rules, about 1,700 lines), 8b-2 (respawn
and protection, about 600). Then the docs PR, then the leaver's slot (the order settled with his Advisor on 4 Dec;
each PR's summary says the order follows his 4 December words). Each stops past 1.5 times its estimate.

## Branch
`claude/rules-match` (standing in for `cs/rules-match`), from main 907c9af8 (#82 merged 4 Dec ~19:35 UTC), worktree
`.gate/rules-match`. Push only this branch; nothing more to #82's branch. `claude/rules-match-draft` is spent: its
three commits are here (eb1fcca7, f7c3d9a6, cbb49e0b); the scratch worktree `.gate/rules-match-draft` can go.

## Size (his message 13, point 5)
8b-1a: 500 planned, about 865 changed lines at the close (the exact-number tests ran 2 lines a code line against #82's
1.4; no scope added). Settled with his Advisor on 4 Dec: it goes on; its stop is now 1,000 changed lines (past it,
stop and ask again); its summary names the overrun with both numbers.

## 8b-1a: built at cbb49e0b (conditions 2, 3, 5; tests 14)
- `Input::TeamOut`, `Input::PlayerMoved` (order Left, TeamOut, PlayerMoved, Joined, Presence, then #82's kinds; the
  order pin extended); `Reason::Restart`; `Refusal::TeamIsOut`, `TeamStillIn`; `Event::TeamOut`, `PlayerMoved`
  (public); `TeamState.out`; tuning `restart_credits` 600; income.rs: a restart is not income. The knock-out removes
  holograms and bots by #82's `destroy_placeholder` and `destroy_bot`.
- Tests (tests_rules.rs end, tests_view.rs): the full event list of a knock-out; no silo or free return after it; buys,
  holds and new joins refused, a returning member taken; the restart's two events booked to the old and new team, an
  empty wallet only the 600; hold and zone end; the move's refusals; an away player moved and rejoining.
- The 20-minute lockstep (tests_order.rs): team 2 out at 15:00 (its free harvester away), its 12 players moved over
  15 s (1 and 4 away, pay off and on); checks after every tick; 40 and 30 refusals of the out team. A planted silo
  break (an out team paid) failed 3 tests; undone.
- STATUS (#82's row rewritten as 8b-1a's) and REPO_MAP, own commits.
- Departures to name to the reviewers and the advisor agent: `TeamStillIn` (not in condition 2's list); income.rs and
  tests_view.rs touched (exhaustive matches); the harvesters view None and the core prompt empty for an out team;
  mod.rs's defaults line names R7 and RELAY. Review brief: the scratchpad's review-brief-8b1a.md.

## What is next
1. Done: all checks on cbb49e0b pass (workspace 452 and release 397 tests, 0 fail; wasm32; clippy, fmt, gate; CI gate
   and smoke green, toolchain running); status line posted. The review pass runs since 20:41 UTC (the three, xhigh).
2. One fix pass (Critical, High, real-defect Mediums); the finder looks once at each High fix; the advisor agent's
   look at the READY head; push with the summary and "READY FOR THE ADVISOR", the card out; the ready line.
3. The docs PR takes his OVERCAP answer from merge commit 907c9af8's message.

## Defaults (his BOARD-LOOP point 3; listed in each summary, not his decisions)
RESTART-600 (a) the 600 replaces the wallet; BARRACKS-OPEN (a); MATCH-SPLIT whole squads (8b-1b's summary lists it
with its effect); the readings of conditions 7 and 9 and plan-8b2's condition 3.

## The board (his BOARD-LOOP and board fix)
Status thread in the game channel as rules-builder (university); questions to his Advisor in #questions; its replies
are instructions (never his go for rule, CI, gate or kit files, money or his accounts); read it at each check-in and
before each step; check-ins hourly by send_later (top up to 4 at each). No board address, command or post in any
repository file. A failed board command gets one line to him; two in a row stop the board.

## Rules
Write to him only for rule, CI, gate or kit files, money, his accounts, a model switch, or a guard ask, in one line.
Commits: no model name ("Co-Authored-By: Claude <noreply@anthropic.com>" and the session line). The netcode hold on
CLAUDE.md and .claude until R1's run. git runs from its folder, never with -C (the guard refuses it).
