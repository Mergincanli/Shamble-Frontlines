# Card: rules-picks (the 7 December step, part 2b: the leaders pick only from the open slots; no leader left, the rest placed at once)
Overwritten, never appended (`.claude/CHECKPOINTS.md`). At most 60 lines. His words, whole:
`.gate/notes/rules-economy/mustafa-words.md` (git-ignored, this container only).
Branch `claude/rules-picks` (stands in for `cs/rules-picks`), from main 3557a843 (part 2a, #124, squashed there as
a4c26259). Worktree `.gate/rules-picks`. Plan: `.gate/notes/rules-match/plan-2b.md`; the advisor agent's review:
APPROVE, ten conditions, folded into the build; risk tier 1, needs his go. Scope: plan-7dec.md §7 and §16 item 4.

## Goal
His LEADER-PICKS (a) with his addition, "only from the open slots": a pick naming a side that cannot take the squad
with the sharing still reachable is refused (`SideFull`), and 2a's interim redirect goes. The per-squad pop-up
(`split_view(tuning, squad)` with `fits`). His PICK-WAIT (b), "No leader left, place the rest at once". The property
test's checks for both. Rules with tests, not wired. The records (part 3) wait for his word.

## Where things stand (12 Dec, 20:25 UTC)
- First push d82fa6b1 (this card) announced on the board with the size estimate (about 650 to 900 changed lines).
- Built and pushed with this card: PICK-WAIT (b) in `place` with `leader_left`; `SideFull` (the interim redirect
  gone); `SplitView::fits` and `split_view(tuning, squad)`; the debug_assert. The 22 tests the new rules broke kept
  their point (a leader who never picks, or the new rule checked); the property test models both rules (counts and
  times in its doc); the runs meet SideFull, an early placement (20 minutes) and the timer's (35 minutes,
  `last_waits`: no drawn pick and no leave by a leader in the window, on purpose). 169 match-rule tests pass; the
  full checks of condition 9 pass (the one doc warning is lane 1's aim.rs, the same on main).
- Size so far: 868 changed lines (555 added, 313 removed), before the sweep and the condition 5 tests.

## What is next (in order)
1. The header sweep by grep (condition 2) and mod.rs; the condition 5 tests; the mutants (condition 7); the
   docs/status/rules.md lines; the full checks; the size by parts on the board (past the 900 estimate: say so).
2. The review pass (rust-reviewer, game-designer, netcode-architect; opus at xhigh; his paragraph A whole in each
   prompt), one fix pass, the advisor agent's look at the final head, the card out, READY.

## Open for him
- Nothing new. The records of his 7 December answers (part 3) wait for his word; part 2a's five defaults stand for his
  veto (docs/status/rules.md, marked #124).

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past its stop line stops and says so here.
