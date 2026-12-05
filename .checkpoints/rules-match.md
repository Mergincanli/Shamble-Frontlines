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
- 8b-1c merged (#93); this branch from main 5e246ee9; the plan's conditions written in; STATUS (cd8cd3dd).
- The rules' code (c1b00b4c, work in progress): the squads, leaders, AFK check, the three inputs, `squad()`,
  `Visibility::Squad`; the loop rules' 105 old tests pass, clippy clean. Not yet: the tests, the docs.
- Baseline of the long runs on the untouched tree (to show squads shift nothing; joins, leaves, waiting, other team,
  tierless, after the end; teams 0 and 1's credits earned before the deciding tick): 20 min (5178, 1210, 393, 3706,
  29, 300), 1,276,385 and 658,823; 35 min (9223, 2209, 1765, 6677, 57, 253), 2,204,221 and 1,633,377.

## What is next
1. The 14 new tests and the pin's rows (plan-8b1d.md section 3), the script's squads (condition 5: AFK 2 s in the
   runs, as the script's joins restart each clock about every 8 s; the counts above unchanged), the header and mod.rs
   docs, carry-later's two lines, STATUS ("For the decision drafts' next revision" gains ADR 0001 part 9 (e)'s
   AuthorityOnly and Squad classes, SquadLeaders with 8b-1e; it is missing), REPO_MAP's row; local checks.
2. The review pass (rust-reviewer, game-designer, engine-architect at xhigh, each brief naming its own build folder),
   the fix pass, the finders' look at a High's fix, the READY commit (card out; the summary with the whole defaults
   list), CI green, the advisor agent's look at that head, the ready line to his Advisor.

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
