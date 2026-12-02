# guard-repair: close the guard's known open gaps (a repair he named; his messages of 2026-12-01 and 2026-12-02)

**Goal.** One repair of the day and routine guard, nothing outside what he named. At most 150 added guard lines, tests
not counted. Every closed gap has a test that fails on today's guard and passes on the repaired one; no existing test
thinned or removed; test counts before and after. Gap detail goes into no file, pull request, commit message or board
post: class words only. Messages to him: at most 15 lines. After this repair all guard work stops.

**Branch.** claude/confident-gates-tbnq38 (stands in for cs/guard-repair), in the worktree .gate/rt-sync. Draft pull
request #85 follows it; his Advisor opened it. The main folder is parked on the local branch claude/rt-park at main
9ac49506 (its guard is the live one, today's).

**Last pushed commit.** The fix pass (see `git log -1`), on top of the repair's code commit c7bfa3fe. APPLIED WHOLE:
each kit file of both steps is in its commit.

**Done.**
- His decisions: REPAIR-SET (a) with the toolchain line; RUNNERS (a), RUNNERS-TWO (a), RUNNERS-MORE (a) on his
  condition (security-auditor found one of the two runners he left within a routine's reach, so its allow rules left
  too; the other stays); EXISTING-TESTS (a); STDIN (a); SAME-GAP-REST (a) (each closed way with a test red on today's
  guard); MERGE-AGENT (a) (his two merge routes still work; neither runs through a subagent); EDGE-LINES (a);
  PUSH-WHEN (a); PR-OPEN as changed on 2026-12-02 (this chat gives the full head id; his Advisor opens the PR);
  SCRATCH-FOLDERS (a) (the private copies under .gate/ are deleted together after the merge).
- Verdicts before the edit: the advisor agent APPROVE with conditions (all taken); security-auditor go, twice.
- The repair, applied with his four asks: c7bfa3fe. The one review pass on it: security-auditor found no Critical or
  High and one Medium; it wrote "The whole class of R4-1 is closed on c7bfa3fe", with what that does not mean
  (INPUT-RUN, L1's runners, L16 stay open by design). test-engineer: every count holds; two High findings in the
  tests (closed members without a red row of their own; the toolchain helper thinned one existing case).
- The fix pass, applied with his three asks: the Medium (two guard lines moved) and both High findings (one red row
  and one mutant per member; the helper fixed, and the thinned case proven to catch its break again), plus comment
  trims. The worktree files equal the reviewed copy by sha256 (guard 907ed1da8f35, its tests cbdf75abcea1, settings
  tests f748821e987d; settings 968ff1bf7a1e unchanged).
- Counts in the worktree: guard suite 1990 of 1990 (main: 1552); settings 136 of 136 (main: 127). On today's guard
  and settings the same test files fail 352 and 9 times. 91 added guard lines (28 comments), 15 replaced; the stop
  line is 150. The gate passes without its browser step (this container's browser build does not match; CI runs it).

**Next.**
1. Tell him the full head id in one line.
2. test-engineer's one look at the fix of its two High findings, on that fix only.
3. The close: CI green on the exact commit, toolchain included (gh's REST route); the advisor agent's look at the
   final head; the 10-15 line summary for his Advisor (counts before and after; the four changed expectations, each
   from "goes on" to "asks"; security-auditor's line on R4-1's class; what stays open). This card leaves the tree in
   the last commit before the pull request is ready (CHECKPOINTS.md §9), and that commit runs CI.
4. #85 stays a draft until he says the netcode test's first server run is done (moved; not Thursday); then his
   Advisor's merge check and his go for the exact head. This chat never merges.

**Open questions for Mustafa.** None right now.
