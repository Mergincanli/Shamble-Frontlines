# guard-repair: close the guard's known open gaps (a repair he named; his messages of 2026-12-01 and 2026-12-02)

**Goal.** One repair of the day and routine guard, nothing outside what he named. At most 150 added guard lines, tests
not counted. Every closed gap has a test that fails on today's guard and passes on the repaired one; no existing test
thinned or removed; test counts before and after. Gap detail goes into no file, pull request, commit message or board
post: class words only. Messages to him: at most 15 lines. After this repair all guard work stops.

**Branch.** claude/confident-gates-tbnq38 (stands in for cs/guard-repair), in the worktree .gate/rt-sync. The main
folder is parked on the local branch claude/rt-park at main 9ac49506 (its guard is the live one, today's).

**Last pushed commit.** The repair's one code commit (see `git log -1`): the guard, its tests, the settings, the
settings tests, docs/STATUS.md and this card. APPLIED WHOLE: all four kit files are in that one commit.

**Done.**
- His decisions: REPAIR-SET (a) with the toolchain line; RUNNERS (a), RUNNERS-TWO (a), RUNNERS-MORE (a) on his
  condition (security-auditor: the night shift can reach the village script, so its two allow rules left too; the
  page-screenshot runner stays); EXISTING-TESTS (a); STDIN (a); SAME-GAP-REST (a) (each closed way with a test red on
  today's guard); MERGE-AGENT (a) (his two merge routes shown to still work; neither runs through a subagent);
  EDGE-LINES (a), keep all three; PUSH-WHEN (a). PR-OPEN changed on 2026-12-02: no link; after the push this chat
  tells him the full head id in one line, and his Advisor opens the draft pull request from the branch.
- Verdicts before the edit: the advisor agent APPROVE with conditions (all taken); security-auditor go, twice. Their
  notes, class words: .gate/notes/guard-repair/ (gitignored), with the plan.
- Applied 2026-12-02 with his four asks, one per file. The four worktree files equal the reviewed copy by sha256
  (guard 614bc6eb9abd, its tests 39de6fdb8f1f, settings 968ff1bf7a1e, the settings tests 7caa5dae3efb).
- Counts, run in the worktree: guard suite 1941 of 1941 (main: 1552); settings suite 136 of 136 (main: 127), its
  real-guard test included. On today's guard and settings the same test files fail 306 and 9 times. 90 added guard
  lines (27 comments), 15 replaced; the stop line is 150. Existing test lines changed: 9 (the toolchain helper; the
  four old-limit expectations, each from "goes on" to "asks").
- The gate: PASS without its browser step (`node tools/gate.mjs origin/main --no-smoke`). NOT run here: the gate's
  browser smoke step; this container's Chromium build is not the one the project's Playwright wants. CI's smoke job
  runs it. No game file changed.
- Real use: old and new guard decide 2109 real shell lines of this chat and its agents alike, but three probes of a
  closed gap.
- Known and explained: the test runner (`node --test`) can spin while it prints the failure of one existing mutation
  run; `node <test file>` in one process shows a failure at once. No spin on green.

**Next.**
1. Tell him the full head id in one line. His Advisor opens the draft pull request.
2. One review pass on the final diff: security-auditor and test-engineer (model opus, effort xhigh); one fix pass
   for Critical, High and a Medium that is a real defect; the fix of a High gets one look by its finder.
3. The close: both suites on the exact final head; CI green on that commit, toolchain included (read with gh's REST
   route); the advisor agent's look at the final head; the 10-15 line summary with the four changed expectations
   (old word, new word), the counts before and after, security-auditor's one line on R4-1's whole class and what
   stays open. This card leaves the tree in the last commit before the pull request is ready.
4. The pull request stays a draft until he says the netcode test's first server run is done; then his Advisor's
   merge check and his go for the exact head. This chat never merges.

**Open questions for Mustafa.** None right now.
