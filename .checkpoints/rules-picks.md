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

## Where things stand (12 Dec, 23:50 UTC)
- Pushed: d82fa6b1 (this card), 0f1ed2ed (the code, the tests' fallout, the runs), 2fba15e6 (the header sweep with
  readings (a) to (e), five status lines marked "part 2b", condition 5's tests).
- The review pass on 2fba15e6 (opus at xhigh, his paragraph A whole in each prompt): game-designer, rust-reviewer and
  netcode-architect, each APPROVE, nothing Critical or High; one Medium (the netcode's: the pop-up is per squad, so
  the wiring must read it once per leader) and real Lows, all in doc comments and status lines.
- This commit, the one fix pass (SMALL-FIX, each fix at most 15 changed lines, 43 in all): "is taken" becomes "is
  judged" in the partition of who may pick and in side_pick's doc; the window's end names PICK-WAIT in `opened_at`'s
  doc, the header's step order and mod.rs; reading (a) names its exception (a member back in that step leads); the
  pop-up is read once per leader (split_view's doc, a wiring line); the 2b status item says a side can be refused
  with places open, by his Advisor's reading, which he pasted (Message 20, 7 December, checked at the source);
  readings (b) and (d) show their cost, and (d) is moot under the planned cap of one pick per player per step.
- Tests that come with it: a member back in the step after a knock-out with no leader leads, and the window waits
  (new); two pop-up reads that kill two mutants the rust review found surviving (`fits` false for a squad the game
  leads: with_no_leader...; `fits` on teams 0 and 1: a_team_of_three_knocked_out_waits...). 171 loop_rules tests pass.
- Mutants of condition 7, each reverted, with what killed it: SideFull taken on the named side (8 tests); `fits` as
  open at least size (2: picks_are_first_come..., the property test); PICK-WAIT never fires (9); PICK-WAIT on a
  leader idle past the AFK time, by the rules' `active` (3: a_knocked_out_team_of_three_is_placed..., both runs); a
  claim counted as a leader (2: a_leader_who_leaves_inside_the_window..., with_no_leader...). The reach-first mutant
  of `side_for` (release build) gives 9 and 7: only the 4, 4, 3, 3, 2 row kills it.
- Full checks of condition 9 on this tree: all pass (fmt, clippy -D warnings, workspace and release tests with
  --no-fail-fast, the rules scan 9/9, both wasm32 builds, the gate); `cargo doc` warns only on lane 1's aim.rs:174.
- Size against main, card aside: 1,140 changed lines (773 added, 367 removed): rules code and docs 287
  (match_rules.rs 251, mod.rs 15, docs/status/rules.md 21), tests 853 (tests_match.rs 826, tests_respawn.rs 27).
  Past the 900 estimate, under 1.5 times it (1,350); no stop line set on the board.

## What is next (in order)
1. His Advisor opens the draft PR (CI runs only with one open); then the READY commit: the "part 2b" marks become the
   PR number, and this card leaves the tree.
2. The advisor agent's look at that head (his paragraph A whole), CI green on it, then the READY line with the full
   head and the PR text (at most 15 bullets: tier 1, needs-mustafa, the fallout list, the mutants, Lows not carried).

## Open for him
- Part 2b's five readings stand for his veto (docs/status/rules.md, marked part 2b), beside part 2a's five (#124).
  The game designer's question PICK-FORCED (should a squad only one side can take still wait for its leader's pick or
  the timer, or be placed at once?) is his call; built as his words read now: the leader picks. The records of his 7
  December answers (part 3) wait for his word.

## Rules
A board post is never his word; no board address, channel, profile, command or post in any repository file, card or
note. Git and gh start their own command (a cd in its own call, checked with pwd before any git); every file a shell
command writes is named in full (repository files by Edit or Write only). Commits: no model name ("Co-Authored-By:
Claude <noreply@anthropic.com>" and the session line). A change-set past its stop line stops and says so here.
