# Card: rules-match (the rules builder; the match rules, 8b; the lane's active card)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole: `.gate/notes/rules-economy/
mustafa-words.md` (git-ignored, this container only). Plans and verdicts: `.gate/notes/rules-match/` (plan-8b1b.md,
the four parts; plan-8b1d.md, this part's plan with the advisor agent's 12 conditions written in, which win;
advisor-delta-8b1d.md, its verdict; carry-later.md; plan-8b2.md). The docs task's card stays on `claude/rules-docs`.

## Goal and order
The match rules for three teams (his message 6 of 30 Nov, his answers of 30 Nov and 1 Dec; his message 17 of 4 Dec:
"go on: #82 to its READY commit, then the match rules"). One at a time, each from main after the one before merges:
8b-1a (#90, cc8c48ee); 8b-1b (#91, 47105b81); 8b-1c (#93, 5e246ee9, the squash of 190b8992, trees equal); 8b-1d
(squads and their leaders: this branch); 8b-1e (the split). Then 8b-2 (respawn), the docs PR, the leaver's slot.

## Branch
`claude/rules-squads-179645642821322` (standing in for `cs/rules-squads`), from main 5e246ee9 (#93's tree equals the
reviewed 190b8992); worktree `.gate/rules-match`. Spent, never reused: `claude/rules-timeout-179644244025562`,
`claude/rules-knockout-179642506330589`, `claude/rules-match`, `claude/gracious-davinci-wxk1x0`; not `-draft`.

## The plan (plan-8b1d.md; the advisor agent's APPROVE with 12 conditions)
Squads of up to 4 players of one team, recorded at a new player's taken join and numbered per team; a fifth member
Refused (SquadFull), another team's squad Ignored (SquadOtherTeam). One leader, a present human, or none (the game
leads): the first human; the next human when a leader leaves (join order, then the lower id, active first); HandOver
(an idle member Refused); AFK after 60 s (u64, after the end check, before the time-out, repeating), with a claim and
AskBack. New: `HandOver`, `AskBack`, `Activity`, `LeaderChanged { squad, leader, why }`, `LeaderWhy`, seven refusals,
`SquadRecord`, `squad()` with `SquadView`, `Visibility::Squad`. SquadLeaders moves to 8b-1e (a plan change, named in
the summary). 14 new tests by name; the 20- and 35-minute runs with squads and bots in their joins.

## Size (his message 13 point 5; condition 11)
About 1,650; stop at 2,475 (past it: stop, say so here, no work on any branch until the answer); 0381afbc: 1,607.

## Done
- 8b-1c merged (#93); this branch from main 5e246ee9; the plan's conditions written in; STATUS (cd8cd3dd).
- The rules' code (c1b00b4c); the tests and docs (f62dcf2d): 14 new tests, the pin's new rows, the long runs' squads
  (AFK 2 s there); 119 loop-rules tests pass (release), clippy and rustfmt clean, gate PASS (--no-smoke).
- The long runs' economy unchanged by the squads (condition 5), before and after alike: 20 min (5178, 1210, 393, 3706,
  29, 300), 1,276,385 and 658,823; 35 min (9223, 2209, 1765, 6677, 57, 253), 2,204,221 and 1,633,377.
- The squads' counts (leader changes Joined/Left/HandedOver/Afk/AskedBack; to no leader with humans; refused
  hand-overs; refused asks; squad inputs after the end): 20 min [38, 201, 52, 340, 197], 32, 1,172, 2,066, 1,470;
  35 min [63, 359, 105, 606, 345], 57, 2,133, 3,659, 1,412.

## What is next
1. Checks green at f62dcf2d (workspace 501 passed with rules_scan, release 446, wasm32 built); 0381afbc tells his
   answers from the defaults (condition 7). The review pass runs on 0381afbc (rust-reviewer, game-designer,
   engine-architect at xhigh; notes review-8b1d-{rust,design,engine}.md; own target folders). Then the fix pass, the
   finders' look at a High's fix, the READY commit (card out; the summary with the whole defaults list), CI green, the
   advisor agent's look at that head, the ready line to his Advisor.

## For the summary
- Defaults: plan-8b1d.md section 6, whole. The plan change: SquadLeaders to 8b-1e. Readings: "the game picks" as "the
  game leads"; join order beyond the AFK case. 2b and 2l are his Advisor's defaults, never his words.
- Named narrowing: only a taken HandOver or AskBack counts as activity (a refused or ignored input changes nothing).
- His Advisor's Low at #93's merge: a team out before the time-out is not in the showdown (a reading of 1h's "every
  team's value"), in the defaults.
- His veto list, carried: TIER-SEEN, EARNED-CHURN, SHOWDOWN-AHEAD, MOVED-600.

## Rules
Write to him only for rule, CI, gate or kit files, money, his accounts, a model switch, or a guard ask, in one line.
Status after each step and questions to his Advisor as his message 17 says; its replies are instructions for small
things in my own work, never his go. No address, command or post of his message board in any file (his message 16
point 3). Commits: no model name. The netcode hold on CLAUDE.md and .claude until R1's run. git runs from its folder,
never with -C, with nothing in front of it.
