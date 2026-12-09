# Card: docs-diet

**Goal.** cs/docs-diet, Mustafa's point 7 of 7 December with his DOCS-DIET answer: `docs/STATUS.md` at most 6,000
bytes and no line over 160 characters; one status file per lane under `docs/status/`; `docs/REPO_MAP.md` a compact
index under 25,000 bytes; DECISIONS' entries of 2026-11-29 to 2026-12-02 moved whole to `docs/archive/` by script; the
old STATUS moved whole into `docs/archive/` by script in commit 1, with every dropped id and one word why.

**Branch.** `claude/wizardly-allen-r3jknt`, standing in for `cs/docs-diet` (CLAUDE.md, Standing permission), on main
4265005a (#113), taken in with `git merge --ff-only`. Draft pull request #119, opened by his Advisor.

**Plan.** Revision 1, the advisor agent's APPROVE with 13 conditions (working notes outside git). Risk tier 1,
needs-mustafa: merges only on his typed go for the exact head, as a merge commit. Commits: 1. `docs/archive/STATUS-to-
<day>.md` (3-line header, the old STATUS byte for byte, the block of ids dropped); 2. `docs/archive/DECISIONS-to-
2026-12-02.md` and DECISIONS' pointer line; 3. `docs/archive/REPO_MAP-to-<day>.md`; 4. the new STATUS, eight files under
`docs/status/`, the compact map, the archive README, ROADMAP's pointer. Each item line: the id, its severity (none when
its source gave none), the defect in plain words, "old N" (old STATUS line N = line N + 3 of file 1). Stop line 2,600
changed lines (his Advisor's DOCS-SIZE (a)), counted at each push. Reviewers: security-auditor, test-engineer,
docs-keeper (read only). Brave: nothing.

**Last pushed commit.** c32de408 (the card's first push), then this card's commit.

**Done.**
- Main taken in. The CI diet's E4 holds: main's push run 48042779132 on 11c1077f logged "not a pull request: every
  step runs" and went green.
- Every old STATUS line sorted at 4265005a: 1,497 ledger rows; 555 items carried (lane 1 163, kit 205, lane 2 29,
  lane 3 36, rules 29, picture 21, netcode 7, drafts 39, STATUS 26); 437 ids dropped, each with one word (152 of them
  carried from another old line); 505 tokens read as not an id (106 of them his decision codes, listed as answered).
  The sum check: 0 problems. Each dropped duplicate names the file that carries its twin.
- Measured: lane 1 16,918 bytes against its 15,000 cap; kit 22,061 of 25,000; every other lane file under 4,400.
- Expected diff about 2,400 changed lines (file 1 about 330 with its block wrapped at 160 characters).

**Open question for his Advisor: LANE1-ROOM.** `docs/status/lane-1.md` holds 163 open items, one line each (68 with
no severity from their source, 53 Low, 17 ADR marks, 10 decisions, 10 Medium, 5 rated security; 28 security findings
in all; 41 are older change-sets' leftovers, 3A to 4B): 16,918 bytes, 1,918 over the 15,000 that LANE-FIT (a) set.
Plan condition 6 stops the build on that file; no item is trimmed to fit. (a) Raise lane 1's cap to 18,000 bytes
(room for about 10 more items). (b) I shorten the labels to fit 15,000 (about 12 bytes off each line), every item
kept. (c) The 3A to 4B leftovers and the marks go to a second lane 1 file, read when one of them opens. My pick: (a).
Every label stays as its reader wrote it, and 1.9 KB is about 0.3% of the 579 KB read at each start today.

**Next.**
1. While LANE1-ROOM waits: STATUS's template, then commits 1 to 3, which do not depend on lane 1's cap.
2. Commit 4 by the answer; the check script; the pointer grep; the map check; the gate; the count at each push.
3. The one review pass, the one fix pass (SMALL-FIX, paragraph A), CI green with E3 on the head without this card, the
   advisor agent's look, then READY.

**Open questions for Mustafa.** None now.

**PR text** (filled at the close)
- The CI diet's E3 (this docs-only pull request: toolchain green without the long work) and E4 (run 48042779132).
- Caps and counts under For Mustafa: lane 1 and kit caps (his Advisor's, not his words); items kept and dropped per
  lane; items found only in pull request texts, for their lanes to carry.

**Lows, not carried.**
- The card's first commit subject repeats its prefix ("checkpoint(docs-diet): checkpoint(docs-diet): ..."): cosmetic.

Board add-on: active.
