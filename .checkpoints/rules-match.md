# Card: rules-match (the rules builder; the match rules, 8b; the lane's active card)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole: `.gate/notes/rules-economy/
mustafa-words.md` (git-ignored, this container only). Plans and verdicts: `.gate/notes/rules-match/` (plan-8b1e.md:
section 13 holds 8b-1f's delta and the advisor agent's conditions 1-9, which win; delta-8b1f.md and
advisor-delta-8b1f.md whole; carry-later.md, "From 8b-1e's review", the Lows carried into this part).

## Goal and order
The match rules for three teams (his message 6 of 30 Nov, his answers of 30 Nov and 1 Dec; his message 17 of 4 Dec:
"go on: #82 to its READY commit, then the match rules"). One at a time, each from main after the one before merges:
8b-1a (#90); 8b-1b (#91); 8b-1c (#93); 8b-1d (#96); 8b-1e (#97, squash 0d4196fb of 32f3bc84, main's tree equal to
that head); 8b-1f (the leaders' picks: this branch); then the docs PR, 8b-2 (respawn), the leaver's slot.

## Branch
`claude/rules-picks-17965322254811` (standing in for `cs/rules-picks`), from main 0d4196fb; worktree
`.gate/rules-match`; pushed by refspec, no upstream. Spent, never reused: `claude/rules-split-1796514223268`,
`claude/rules-squads-179645642821322`, `claude/rules-timeout-179644244025562`, `claude/rules-knockout-179642506330589`,
`claude/rules-match`, `claude/gracious-davinci-wxk1x0`; not `-draft`. Last pushed: 1bc0998f (the ten tests).

## The plan (plan-8b1e.md, section 13's conditions 1-9 winning; the delta's five items APPROVE)
Each squad leader of the knocked-out team picks a side while the 15 s window is open (`SidePick`), first come first
served until a side is full (a pick for a full side goes to the other); a pick reserves its place as it applies,
counts as his activity, and moves the squad at that tick's placement point (picked squads by squad id), before the
game places the rest at the window's end; the window closes when nothing is left. Refusals `NoWindow`, `Placed` (the
partition: condition 2). The pop-up `split_view(&tuning)` (`SplitView`: places, taken, open, seconds left; class
`SquadLeaders(out)`); `squad_of` (Owner). RR-5's bounded loop with its debug_assert.

## Size (condition 8)
About 1,280; stop 1,920. At 1bc0998f: 1,082 insertions and 99 deletions against main (1,181), before the runs and docs.

## Done
- 0935b7be: the code and its docs (headers of match_rules.rs, mod.rs, tests_match.rs; the defaults list).
- 1bc0998f: the ten tests, the order pin's rows, the caveat's row, `SplitView::taken`; 143 rules tests pass (release).
- Board: status line posted after both steps.

## What is next
1. The debug workspace tests (the debug_asserts run only there), clippy --all-targets, wasm32.
2. The runs' picks (condition 5 and the advisor tool's notes): a stream of its own around the window, plus
   state-directed lines for each kind `reached` asserts (NoWindow in OUT_AT's tick, TeamIsOut, Away, Placed,
   NotLeader, UnknownTeam, a taken pick); classify from events; a taken pick's SquadPlaced in its tick to the side it
   names; moves only in OUT_AT+1..=PLACED_AT; re-measure `waiting` and `leave_one`; re-pin the split figures; a credits
   tie in either run goes back to the advisor agent.
3. Docs (STATUS :3, row 17 with the L2 wording and no runs' 7 and 5, :50 SquadLeaders at its head, :93; REPO_MAP :43),
   full checks, size, the one review pass (rust-reviewer, game-designer naming LEADER-PICKS (b), engine-architect, at
   xhigh; their git as its own command), READY commit with the card out, CI, the advisor agent's look, READY line.

## For the summary
- Defaults: the header's split and picks' lists whole (section 9's 8b-1f part, condition 7, PICK-IDLE, LEADER-PICKS).
- Symbols: SidePick, NoWindow, Placed, SquadRecord.side, SplitView with taken, split_view, squad_of, SquadLeaders.
- Process: from the tests' step on, repository files are written with Edit or Write only; five earlier Python
  scripts wrote repo files without the shell command naming them (his full-path rule); no kit file touched.

## Rules
Write to him only for rule, CI, gate or kit files, money, his accounts, a model switch, or a guard ask, in one line.
Status after each step and questions to his Advisor as his message 17 says; its replies are instructions for small
things in my own work, never his go. No address, command or post of his message board in any file (his message 16
point 3). Commits: no model name. The netcode hold on CLAUDE.md and .claude until R1's run. git runs from its folder,
never with -C, with nothing in front of it.
