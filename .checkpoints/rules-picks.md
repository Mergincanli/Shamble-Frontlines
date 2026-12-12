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

## Where things stand (12 Dec, 19:12 UTC)
- This commit holds only this card ([skip ci]). Nothing built yet.

## What is next (in order)
1. The first push on the board: the branch, this commit and the size estimate (about 650 to 900 changed lines), for
   his Advisor's draft pull request and stop line.
2. `place` first (PICK-WAIT (b)), then the tests run to find the fallout (condition 3); then SideFull (conditions
   1 (d) and 8), the per-squad pop-up (1 (e)), the sweep by grep (2), the tests (3 to 6), the mutants (7).
3. On every code commit, before its push: the workspace and release tests with --no-fail-fast, the rules scan, both
   wasm32 builds, clippy -D warnings, fmt --check, `cargo doc -p sim`, the gate (condition 9).
4. The review pass (rust-reviewer, game-designer, netcode-architect; opus at xhigh; his paragraph A whole in each
   prompt), one fix pass, the advisor agent's look at the final head, the card out, READY.

## Open for him
- Nothing new. The records of his 7 December answers (part 3) wait for his word; part 2a's five defaults stand for his
  veto (docs/status/rules.md, marked #124).

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past its stop line stops and says so here.
