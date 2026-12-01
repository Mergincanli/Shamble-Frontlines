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
- security-auditor confirmed both new gaps by probe (notes: .gate/notes/guard-repair/security-auditor.md); its full
  answer (the boundary and pass mark of each class) was still being written when this card was saved.
- A private build copy (.gate/guard-repair/build/, gitignored, NOT in git: a container reset loses it) holds six
  fixes: R4-1, flag position, merge scope, the toolchain line (with a fixture rule in the tests: a green toolchain run
  rides every fake check list unless a case names toolchain, opts out or sets the count), the tool-shell gap (one of
  the two new ones) and the script-runner rule. Guard suite on the copy: 1687 of 1687 (main: 1552; the 1552 pass
  untouched). Settings: five allow rules leave, two exact ones stay (see the open question); 7 new settings tests,
  red on today's settings. Old and new guard decide all 564 distinct shell lines of this chat alike.
- Added guard lines so far: 38 (11 replaced). The here-document rule was tried on a scratch copy: 3 lines, no existing
  test breaks, no changed decision on the 564 lines.

**Next.**
1. security-auditor's full answer; then the other new gap (the ref the guard trusts as main) and the here-document
   rule into the copy, with tests and mutants; the red proof on today's guard; the added-line count.
2. The plan, short, to the advisor agent (a general agent reading main's advisor.md) and security-auditor.
3. His go on the plan; apply in the worktree, one ask per file (guard, its tests, settings, the settings tests), each
   ask showing the exact lines; one commit; push; he opens the draft PR from the link; CI on the exact commit.
4. One review pass (security-auditor plus at most one more), one fix pass; the advisor agent's look at the final head;
   the 10-15 line summary; security-auditor's one line on R4-1's whole class. The PR stays a draft until he says
   Thursday's netcode run is done; then his Advisor's merge check and his go for the exact head.

**Open questions for Mustafa.**
- RUNNERS-TWO: two existing settings tests require that the sim run and the perf-bots run through the legacy preview
  tool match an allow rule. Removing the preview rules outright fails them, and no existing test may be removed. The
  copy keeps those two exact commands allowed and nothing else of the preview tool. To be put to him with the lines.
