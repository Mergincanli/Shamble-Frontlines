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
- A private build copy (.gate/guard-repair/build/, gitignored) holds four fixes: R4-1, flag position, merge scope, the
  toolchain line (with a fixture rule in the tests: a green toolchain run rides every fake check list unless a case
  names toolchain, opts out or sets the count). The existing suite passes on it untouched: 1552 of 1552 (main: 1552).
  Old and new guard decide all 564 distinct shell lines of this chat alike (no new asks on real use).
- Added guard lines so far: 29 (9 lines replaced).

**Next.**
1. security-auditor's answer (running): confirm or drop the two new gaps; the boundary and pass mark of each class.
2. Build the rest in the copy (confirmed gaps, the runner rule, the settings entries); new tests and mutants per gap;
   show the new tests red on today's guard. The plan, short, to the advisor agent (a general agent reading main's
   advisor.md) and security-auditor.
3. His go on the plan; apply in the worktree, one ask per file (guard, its tests, settings), each ask showing the
   exact lines; one commit; push; he opens the draft PR from the link; CI on the exact commit.
4. One review pass (security-auditor plus at most one more), one fix pass; the advisor agent's look at the final head;
   the 10-15 line summary; security-auditor's one line on R4-1's whole class. The PR stays a draft until he says
   Thursday's netcode run is done; then his Advisor's merge check and his go for the exact head.

**Open questions for Mustafa.** None right now.
