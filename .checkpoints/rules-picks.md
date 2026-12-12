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

## Where things stand (12 Dec, 20:05 UTC)
- First push d82fa6b1 (this card) announced on the board with the size estimate (about 650 to 900 changed lines).
- 0f1ed2ed (pushed 19:48 UTC): PICK-WAIT (b) in `place` with `leader_left`; `SideFull` (the interim redirect gone);
  `SplitView::fits` and `split_view(tuning, squad)`; the debug_assert; the 22 tests the new rules broke, each keeping
  its point; the property test modelling both rules; the runs meeting SideFull, an early placement (20 minutes) and
  the timer's (35 minutes, `last_waits` on purpose).
- This commit: the header sweep (condition 2) with readings (a) to (e) named, mod.rs's split bullet, five status lines
  marked "part 2b" (to become the PR number at READY), and condition 5's tests: two picks by one leader in a step
  (SideFull then taken, taken then Placed), a SideFull in the window's last step placed in that step, the game placing
  a refused squad at the window's end, the 4, 4, 3, 3, 2 row (8 and 8), a team with no leader placed in the next
  step, a standing claim keeping nothing open. 170 match-rule tests pass.
- Mutants (condition 7), each reverted, with what killed it: SideFull taken on the named side (8 tests); `fits` as
  open at least size (2: picks_are_first_come..., the property test); PICK-WAIT never fires (9); PICK-WAIT on an idle
  leader (30, an_idle_leader_keeps_the_pick... among them); a claim counted as a leader (2:
  a_leader_who_leaves_inside_the_window..., with_no_leader_on_the_team_that_fell...). The reach-first mutant of
  `side_for` (release build) gives 9 and 7: only the new 4, 4, 3, 3, 2 row kills it.
- Full checks of condition 9 on this tree: all pass (fmt, clippy -D warnings, workspace and release tests with
  --no-fail-fast, the rules scan 9/9, both wasm32 builds, the gate); `cargo doc` warns only on lane 1's aim.rs:174.
- Size against main, card aside: 1,086 changed lines (729 added, 359 removed): rules code and docs 268
  (match_rules.rs 240, mod.rs 9, docs/status/rules.md 19), tests 818 (tests_match.rs 791, tests_respawn.rs 27).
  Past the 900 estimate, under 1.5 times it (1,350); no stop line set on the board yet.

## What is next (in order)
1. The size by parts on the board, past the estimate said plainly.
2. The review pass (rust-reviewer, game-designer, netcode-architect; opus at xhigh; his paragraph A whole in each
   prompt), one fix pass, the advisor agent's look at the final head, the card out, READY (the "part 2b" marks become
   the PR number once his Advisor opens it; CI runs only with a PR open).

## Open for him
- Nothing new. The records of his 7 December answers (part 3) wait for his word; part 2a's five defaults stand for his
  veto (docs/status/rules.md, marked #124); part 2b's five readings join them (marked part 2b).

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past its stop line stops and says so here.
