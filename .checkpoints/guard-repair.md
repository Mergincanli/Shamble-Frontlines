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
- His answers of late evening: EXISTING-TESTS (a); STDIN (a); SAME-GAP-REST (a) (each closed way with a test red on
  today's guard); MERGE-AGENT (a) (his two merge routes shown to still work); RUNNERS-MORE (a) unless
  security-auditor says a routine can reach one of the two; his Advisor merges with gh from a project chat.
- security-auditor on those additions: the night shift can reach one of the two runners he left (the village
  script), so its two allow rules leave too by his condition; the other stays. It found six more ways of the
  main-ref gap; all six are closed in the copy, each with tests red on today's guard. Its plan review: go.
- Numbers on the copy, with all of that in: guard suite 1941 of 1941 (main: 1552), also from outside the
  repository; the same test file on today's guard: 306 fail, all others pass; settings suite 136 (main: 127), 9 new
  rows red on today's settings. 90 added guard lines (27 comments), 15 replaced; the stop line is 150. Existing test
  lines changed: 9. Old and new guard decide 2109 real shell lines alike, but three probes of a closed gap.
- All verdicts before the edit are in: the advisor agent: APPROVE with conditions (all taken); security-auditor:
  go, twice (the plan; then every line added since, with two more ways of the same gap, both folded in with tests).
- The spin of the test runner is explained: when one existing mutation run fails, the runner's parent process
  chokes on printing that failure. Running the test file in one process (node <file>) shows the failure at once.
- The copy's hashes (sha256): guard 614bc6eb9abd..., its tests 39de6fdb8f1f..., settings 968ff1bf7a1e..., the
  settings tests 7caa5dae3efb... The diffs he reads are in this chat's scratchpad (guard-repair-0..4).
- His start rule (first message, item 6): "Start only when the usage left covers all of it: nobody may mistake a
  half-applied guard change for a finished one." The apply is one sitting and one commit. If it is cut off, the
  first line of this card must say: HALF-APPLIED, NOT FINISHED, with which of the four files are in.

**Next.**
1. His answer to EDGE-LINES, with the four diff files in front of him (sent).
2. Apply in the worktree, one ask per file (guard, its tests, settings, the settings tests); docs/STATUS.md (class
   words); diff and sha256 of the four files against the copy; both suites and node tools/gate.mjs in the worktree;
   one commit; push; he opens the draft PR from the link; CI on the exact commit.
3. One review pass (security-auditor plus test-engineer, model opus, effort xhigh), one fix pass; the advisor
   agent's look at the final head; the 10-15 line summary with the four changed expectations (old word, new word)
   and security-auditor's one line on R4-1's whole class. The PR stays a draft until he says Thursday's netcode
   run is done; then his Advisor's merge check and his go for the exact head.

**Open questions for Mustafa.** EDGE-LINES (to ask with the diff files): three small lines at the edge of his
classes (a routine refusal of a tool's network form; one more write form of a family the guard already refuses; a
cap on the new R4-1 reading). Keep all (recommended by the advisor agent) or strike any.
