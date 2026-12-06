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
`claude/rules-picks-17965322254811` (standing in for `cs/rules-picks`), from main 0d4196fb, main d1bb7bdd (#98, lane
3's E1) taken in by a merge (it touched STATUS's first line and E1's row, none of this change-set's files); worktree
`.gate/rules-match`; pushed by refspec, no upstream. Spent, never reused: `claude/rules-split-1796514223268`,
`claude/rules-squads-179645642821322`, `claude/rules-timeout-179644244025562`, `claude/rules-knockout-179642506330589`,
`claude/rules-match`, `claude/gracious-davinci-wxk1x0`; not `-draft`. Last pushed: c8346144 (the docs lines).

## The plan (plan-8b1e.md, section 13's conditions 1-9 winning; the delta's five items APPROVE)
Each squad leader of the knocked-out team picks a side while the 15 s window is open (`SidePick`), first come first
served until a side is full (a pick for a full side goes to the other); a pick reserves its place as it applies,
counts as his activity, and moves the squad at that tick's placement point (picked squads by squad id), before the
game places the rest at the window's end; the window closes when nothing is left. Refusals `NoWindow`, `Placed` (the
partition: condition 2). The pop-up `split_view(&tuning)` (`SplitView`: places, taken, open, seconds left; class
`SquadLeaders(out)`); `squad_of` (Owner). RR-5's bounded loop with its debug_assert.

## Size (condition 8)
About 1,280; stop 1,920. At c8346144: 1,466 changed lines in `crates/` (1,336 in, 130 out) plus 10 in the docs.

## Done
- 0935b7be: the code and its docs (headers of match_rules.rs, mod.rs, tests_match.rs; the defaults list).
- 1bc0998f: the ten tests, the order pin's rows, the caveat's row, `SplitView::taken`; 143 rules tests pass (release).
- fbc234ff: the runs' picks (`picks_now`, `answered`, `Picks`; every kind reached in both runs; a taken pick's squad
  placed in its step to the side it names; squads_hold keeps the fallen team's names; waiting re-pinned to > 0,
  measured 4); f931dff6: why no taken pick there meets a full side (condition 5). Merge of main d1bb7bdd.
- c8346144: STATUS :3, :17 (8b-1f's row; L2's wording; no runs' 7 and 5), :50 (SquadLeaders), :93; REPO_MAP :43.
- Checks at c8346144: clippy --all-targets clean; wasm32 both builds; debug workspace 525 passed; gate PASS
  (--no-smoke); repo-map-check OK. Board: a status line after each step.

## What is next
1. The release run's result (sim, protocol, room, client-endpoint, sim-wasm, devtools).
2. The one review pass at c8346144: rust-reviewer, game-designer (naming LEADER-PICKS (b)), engine-architect, at
   xhigh; each its own worktree and build folder under `.gate/`, its git as its own command; notes
   review-8b1f-{rust,design,engine}.md. Fix pass for Critical and High only; a Medium in the Rust core rides along.
3. READY commit with the card out, CI green on it, the advisor agent's look at that head, the READY line.

## For the summary
- Defaults: the header's split and picks' lists whole (section 9's 8b-1f part, condition 7, PICK-IDLE, LEADER-PICKS).
- Symbols: SidePick, NoWindow, Placed, SquadRecord.side, SplitView with taken, split_view, squad_of, SquadLeaders.
- Plan changes: squads_hold on the team that fell checks its names distinct; the waiting count re-pinned to > 0.
- Process: from the tests' step on, repository files are written with Edit or Write only; five earlier Python
  scripts wrote repo files without the shell command naming them (his full-path rule); no kit file touched.

## Rules
Write to him only for rule, CI, gate or kit files, money, his accounts, a model switch, or a guard ask, in one line.
Status after each step and questions to his Advisor as his message 17 says; its replies are instructions for small
things in my own work, never his go. No address, command or post of his message board in any file (his message 16
point 3). Commits: no model name. The netcode hold on CLAUDE.md and .claude until R1's run. git runs from its folder,
never with -C, with nothing in front of it.
