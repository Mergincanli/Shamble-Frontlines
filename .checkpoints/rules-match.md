# Card: rules-match (the rules builder; the match rules, 8b; the lane's active card)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole: `.gate/notes/rules-economy/
mustafa-words.md` (git-ignored, this container only). Plans and verdicts: `.gate/notes/rules-match/` (plan-8b1e.md,
this part's plan: section 4's and section 6's 8b-1f lists, section 9's 8b-1f defaults, section 12's P-1 to P-6, which
win; section 5 holds P-1's re-estimate; carry-later.md, "From 8b-1e's review", the Lows carried into this part).

## Goal and order
The match rules for three teams (his message 6 of 30 Nov, his answers of 30 Nov and 1 Dec; his message 17 of 4 Dec:
"go on: #82 to its READY commit, then the match rules"). One at a time, each from main after the one before merges:
8b-1a (#90); 8b-1b (#91); 8b-1c (#93); 8b-1d (#96); 8b-1e (#97, squash 0d4196fb of 32f3bc84, main's tree equal to
that head); 8b-1f (the leaders' picks: this branch); then the docs PR, 8b-2 (respawn), the leaver's slot.

## Branch
`claude/rules-picks-17965322254811` (standing in for `cs/rules-picks`), from main 0d4196fb; worktree
`.gate/rules-match`; no upstream until its first push. Spent, never reused: `claude/rules-split-1796514223268`,
`claude/rules-squads-179645642821322`, `claude/rules-timeout-179644244025562`, `claude/rules-knockout-179642506330589`,
`claude/rules-match`, `claude/gracious-davinci-wxk1x0`; not `-draft`.

## The plan (plan-8b1e.md; the advisor agent's APPROVE in two parts; 8b-1f has no delta of its own, P-1 to P-6)
While the 15 s window is open, each squad leader of the knocked-out team picks a side (`MatchInput::SidePick`), first
come first served until a side is full (a tick's last place to the lower leader id; a pick for a full side puts the
squad on the other); a pick reserves its place as it applies and moves the squad at the placement point, before the
game places the rest at the window's end. Refusals `NoWindow` and `Placed`; a pick counts as the leader's activity
(P-2). The pop-up as a view, `split_view` (open places per side, seconds left), read by the out team's present human
squad leaders (`SquadLeaders(out)`, P-3); a player's own squad, `squad_of` (Owner, EA-1). RR-5 bounds the placing
loop; EA-4's line on `KnockedOut`. Checked at the branch: `git diff 32f3bc84 origin/main` is empty (whole tree).

## Size (P-1, plan-8b1e.md section 5)
About 1,210 (code about 325, tests about 870, docs about 15); stop at 1,815 (past it: stop, say so here, no work on
the change-set on any branch until the answer).

## Done
- 8b-1e merged as #97 (squash 0d4196fb). P-1's re-estimate pinned in the plan before this branch (under 2,000, so it
  does not go back to the advisor agent). This branch made from main 0d4196fb.

## What is next
1. Orientation at the new base (the split's code in match_rules.rs, the step, the tests' harness), then the code:
   the input and refusals, the reserved side, the picks at the placement point, the view, SquadLeaders, squad_of.
2. The 10 tests of section 6, the order pin's SidePick rows, the runs' picks (P-5), the optional leave_one row.
3. Docs (STATUS :3, :17 with the L2 wording, :50 SquadLeaders at its head, :93; REPO_MAP), the full checks, the one
   review pass (rust-reviewer, game-designer, engine-architect at xhigh; each brief names its own build folder, and
   their git runs as its own command), the READY commit with the card out, CI, the advisor agent's look, READY.

## For the summary
- Defaults: plan-8b1e.md section 9's 8b-1f part whole; PICK-IDLE and LEADER-PICKS on his veto list as defaults, not
  questions (P-4). Plan changes against the plan text, if any, named.

## Rules
Write to him only for rule, CI, gate or kit files, money, his accounts, a model switch, or a guard ask, in one line.
Status after each step and questions to his Advisor as his message 17 says; its replies are instructions for small
things in my own work, never his go. No address, command or post of his message board in any file (his message 16
point 3). Commits: no model name. The netcode hold on CLAUDE.md and .claude until R1's run. git runs from its folder,
never with -C, with nothing in front of it.
