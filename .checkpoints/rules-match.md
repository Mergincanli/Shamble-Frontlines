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
`claude/rules-squads-179645642821322` (standing in for `cs/rules-squads`: this cloud session pushes claude/ branches
only), from main 5e246ee9; worktree `.gate/rules-match`. #93 changes nothing the delta builds on: its tree equals
190b8992, the head the delta was reviewed against. Spent, never reused: `claude/rules-timeout-179644244025562` (#93),
`claude/rules-knockout-179642506330589` (#91), `claude/rules-match`, `claude/gracious-davinci-wxk1x0`;
`claude/rules-match-draft` is left as it is.

## The plan (plan-8b1d.md; the advisor agent's APPROVE with 12 conditions)
Squads of up to 4 players of one team, recorded at a new player's taken join and numbered per team; a fifth member
Refused (SquadFull), another team's squad Ignored (SquadOtherTeam). One leader, a present human, or none (the game
leads): the first human; the next human when a leader leaves (join order, then the lower id, active first); HandOver
(an idle member Refused); AFK after 60 s (u64, after the end check, before the time-out, repeating), with a claim and
AskBack. New: `HandOver`, `AskBack`, `Activity`, `LeaderChanged { squad, leader, why }`, `LeaderWhy`, seven refusals,
`SquadRecord`, `squad()` with `SquadView`, `Visibility::Squad`. SquadLeaders moves to 8b-1e (a plan change, named in
the summary). 15 tests by name; the 20- and 35-minute runs with squads and bots in their joins.

## Size (his message 13, point 5; condition 11)
Estimate about 1,650 changed lines; stop at 2,475 (past it: stop, say so here, no work on the change-set on any branch
until the answer).

## Done
- 8b-1c merged (#93); this branch from main 5e246ee9; the plan's conditions written in; this card.

## What is next
1. STATUS (row 17 as 8b-1d's; the lane line names #93), then the code and the tests (plan-8b1d.md sections 1-3,
   conditions 1-9), local checks, planted breaks, REPO_MAP's row.
2. The review pass (rust-reviewer, game-designer, engine-architect at xhigh, each brief naming its own build folder),
   the fix pass, the finders' look at a High's fix, the READY commit (card out; the summary with the whole defaults
   list), CI green, the advisor agent's look at that head, the ready line to his Advisor.

## For the summary
- Defaults: plan-8b1d.md section 6, whole. The plan change: SquadLeaders to 8b-1e. Readings: "the game picks" as "the
  game leads"; join order beyond the AFK case. 2b and 2l are his Advisor's defaults, never his words.
- His veto list, carried: TIER-SEEN, EARNED-CHURN, SHOWDOWN-AHEAD, MOVED-600.

## Rules
Write to him only for rule, CI, gate or kit files, money, his accounts, a model switch, or a guard ask, in one line.
Status after each step and questions to his Advisor as his message 17 says; its replies are instructions for small
things in my own work, never his go. No address, command or post of his message board in any file (his message 16
point 3). Commits: no model name. The netcode hold on CLAUDE.md and .claude until R1's run. git runs from its folder,
never with -C, with nothing in front of it.
