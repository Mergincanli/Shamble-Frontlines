# guard-repair: close the guard's known open gaps (a repair he named; his messages of 2026-12-01)

**Goal.** One repair of the day and routine guard, nothing outside his REPAIR-SET (a): R4-1, two new gaps (each only if
security-auditor confirms it), the script-runner fix (RUNNERS (a)), flag position, merge scope, the one-line toolchain
check, and the here-document form if it fits (first to be cut). At most 150 added guard lines, tests not counted: past
that, stop and tell him what goes first. Every closed gap gets a test that fails on today's guard and passes on the
repaired one; no existing test thinned or removed; test counts before and after. Gap detail goes into no file, pull
request, commit message or board post: class words only. Messages to him: at most 15 lines.

**Branch.** claude/confident-gates-tbnq38 (stands in for cs/guard-repair), in the worktree .gate/rt-sync; it equals main
9ac49506 plus this card. The main folder is parked on the local branch claude/rt-park at main (its guard is the live one).

**Last pushed commit.** the card's own save (see `git log -1`); no code is pushed yet.

**Done.**
- Clean base: review tracks reverted (90eb0390), main taken in once (757066f3). His first message: readable at
  cfd1aa23:.checkpoints/guard-repair/mustafa-2026-12-01-drop-and-repair.md.
- His answers of 2026-12-01: REPAIR-SET (a) with the toolchain line; RUNNERS (a); PR-OPEN (a): he opens the draft
  pull request from a direct link this chat gives him (this chat has no GitHub write route: the GitHub tools are
  retired here and the guard refuses gh writes); PUSH-WHEN (a): code and tests are pushed once built and reviewed.
- security-auditor confirmed both new gaps by probe and gave each class its boundary and pass mark (notes, class
  words: .gate/notes/guard-repair/security-auditor.md; its detail is in this chat only). RUNNERS-TWO: he chose (a).
- A private build copy (.gate/guard-repair/build/, gitignored, NOT in git: a container reset loses it) holds all
  eight fixes: R4-1 (with a cap on its cost), flag position, merge scope, the toolchain line (with a fixture rule in
  the tests), the tool-shell gap (keyed on the input field), the main-ref gap (the old stated limit L12; with the
  routine-side spelling the auditor found), the script-runner rule and settings, and the here-document rule.
- Numbers on the copy: guard suite 1743 of 1743 (main: 1552); the same test file on today's guard: 145 fail (141 new
  rows and the four L12 expectations that now say "asks"), all others pass; settings suite 134 (main: 127), the 7
  new rows red on today's settings. 54 added guard lines (16 comments), 15 replaced; the stop line is 150. Old and
  new guard decide the 564 distinct shell lines of this chat alike; long lines are no slower.
- The plan (class words) is at .gate/notes/guard-repair/plan.md (gitignored).

**Next.**
1. Three checks on the copy before the plan is read: the runner rule on a script word the shell expands; the R4-1
   pass marks (a generated table, front-invariance) run now; shortened option spellings on the main-ref line. Then a
   wider run of real shell lines (the agents' too).
2. The plan to the advisor agent (a general agent reading main's advisor.md) and security-auditor, with base/ and
   build/ paths. His answers to the open questions below.
3. His go; apply in the worktree, one ask per file (guard, its tests, settings, the settings tests), each ask
   showing the exact lines; diff the four files against the copy; both suites and node tools/gate.mjs in the
   worktree; one commit; push; he opens the draft PR from the link; CI on the exact commit.
4. One review pass (security-auditor plus test-engineer), one fix pass; the advisor agent's look at the final head;
   the 10-15 line summary; security-auditor's one line on R4-1's whole class. The PR stays a draft until he says
   Thursday's netcode run is done; then his Advisor's merge check and his go for the exact head.

**Open questions for Mustafa.**
- EXISTING-TESTS (asked, no answer yet): four existing expectations recorded the main-ref limit as "goes on" and now
  say "asks"; the toolchain line needs a shared test helper to add a green toolchain run. Neither thins a test.
- To ask: keep the routine-side spelling of the main-ref gap (no extra line); close the members of that gap that
  already prompt him (about 8 lines); refuse a subagent's use of the merge tool (about 2 lines); the two more script
  runners of the same class; and which connector his Advisor merges with (merge scope refuses any but github's own).
