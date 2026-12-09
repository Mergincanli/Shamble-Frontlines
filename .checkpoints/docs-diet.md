# Card: docs-diet

**Goal.** cs/docs-diet, Mustafa's point 7 of 7 December with his DOCS-DIET answer: `docs/STATUS.md` at most 6,000
bytes and no line over 160 characters; one status file per lane under `docs/status/`; `docs/REPO_MAP.md` a compact
index under 25,000 bytes; DECISIONS' entries of 2026-11-29 to 2026-12-02 moved whole to `docs/archive/` by script; the
old STATUS moved whole into `docs/archive/` by script in commit 1, with every dropped id and one word why.

**Branch.** `claude/wizardly-allen-r3jknt`, standing in for `cs/docs-diet` (CLAUDE.md, Standing permission). From main
4265005a (#113, on #114 and #111), taken in with `git merge --ff-only`. The CI diet merged as #111 (4eba9744, a merge
commit, main 11c1077f).

**Plan.** Revision 1, the advisor agent's APPROVE with 13 conditions (the working notes stay outside git). Risk tier 1,
needs-mustafa: it merges only on his typed go for the exact head, as a merge commit, so commit 1 stays on main.
1. `docs/archive/STATUS-to-<day>.md`: a 3-line header, the old STATUS byte for byte, then the block "Ids dropped".
2. `docs/archive/DECISIONS-to-2026-12-02.md`: the entries dated 2026-11-29 to 2026-12-02, whole; DECISIONS gains one
   pointer line after line 2.
3. `docs/archive/REPO_MAP-to-<day>.md`: the old map whole (the builder's choice, approved by the advisor agent).
4. The new STATUS; eight files under `docs/status/` (lane-1 at most 15,000 bytes and kit at most 25,000, his
   Advisor's LANE-FIT (a) of 7 December; lane-2, lane-3, rules, picture, netcode and drafts at most 10,000 each); the
   compact map; the archive README; ROADMAP's pointer.
Each status file line: the id, its severity (and its source where a bare id repeats), the defect in plain words, and
"old N" (where its text is: old STATUS line N, inside file 1). Stop line 2,600 changed lines (his Advisor's DOCS-SIZE
(a)), counted at each push. Reviewers: security-auditor, test-engineer, docs-keeper (read only). Brave: nothing.

**Last pushed commit.** This card's commit, the docs diet's first push. Before it: 4eba9744, the CI diet's last head.

**Done.**
- Main taken in. The CI diet's E4 holds: main's push run 48042779132 on 11c1077f logged "not a pull request: every
  step runs" and went green (gate's push run 48042779056 green).
- The ledger of open items moved from 3601476d to 4265005a by line content: 945 rows kept on 64 unchanged lines; 323
  tokens on 22 changed or new lines still to sort (old line 3, rows 20 to 26, lines 12, 30, 35, 50, 75, 78, 80, 82-89).
- Sizes measured from the kept rows alone: lane 1 about 13,600 bytes, kit about 21,400, every other file under 5,000.

**Next.**
1. Sort the 323 tokens, lane 1's first (rows 20 and 21, lines 82-89); the sum check; measure again. A file over its
   cap stops the build and goes back to his Advisor; no item is trimmed to fit.
2. Commits 1 to 4; the check script; the pointer grep; the map check; the gate.
3. The one review pass, the one fix pass (SMALL-FIX, paragraph A), CI green with E3 on the head without this card, the
   advisor agent's look, then READY.

**Open questions for Mustafa.** None now.

**PR text** (filled at the close)
- The CI diet's E3 (this docs-only pull request: toolchain green without the long work) and E4 (run 48042779132).
- Caps and counts under For Mustafa: lane 1 15,000 and kit 25,000 (his Advisor's, not his words); items kept and
  dropped per lane.

**Lows, not carried.** None yet.

Board add-on: active.
