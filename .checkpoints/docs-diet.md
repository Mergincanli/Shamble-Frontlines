# Card: docs-diet

**HAND-OVER (emergency seat-out, 2026-12-09):** scripts, ledgers, templates, rulings and the security review's three findings: `.checkpoints/docs-diet-handover/` (start at its README.txt).

**Goal.** cs/docs-diet, Mustafa's point 7 of 7 December with his DOCS-DIET answer: STATUS at most 6,000 bytes and no
line over 160 characters; one status file per lane under `docs/status/`; the map a compact index under 25,000 bytes;
DECISIONS' entries of 2026-11-29 to 2026-12-02 and the old STATUS moved whole to `docs/archive/` by script.

**Branch.** `claude/wizardly-allen-r3jknt`, standing in for `cs/docs-diet`, on main 4265005a. Draft pull request #119.

**Plan.** Revision 1, the advisor agent's APPROVE with 13 conditions (working notes outside git). Risk tier 1,
needs-mustafa: merges only on his typed go for the exact head, as a merge commit. Stop line 2,600 changed lines.
Reviewers: security-auditor, test-engineer, docs-keeper (read only). Brave: nothing.

**Last pushed commit.** 4a1041d1 (commit 4), then this card's commit.

**Done.**
- Commits 68847545 (1: `docs/archive/STATUS-to-2026-12-09.md`), 93e9db87 (2: `docs/archive/DECISIONS-to-2026-12-02.md`
  and the DECISIONS trim), 21685ad2 (3: `docs/archive/REPO_MAP-to-2026-12-09.md`), 4a1041d1 (4: STATUS, `docs/status/`,
  the compact map, the archive README, ROADMAP's pointer). All by script from main 4265005a.
- Evidence at 4a1041d1: files 1 to 3 hold their base files byte for byte (`cmp` on the exports, each equal to git's);
  file 1's block reads back to the 543 rows of the dropped list; the check script: OK (555 items carried, each once in
  its own file; every "old N" holds its id, 61 of them as a range, an elided list or a reader's name); the map check: "repo
  map OK: 162 entries cover 117 required paths"; the gate: PASS. Diff: 2,354 changed lines, 2,410 with this card.
- Sizes: STATUS 5,572 bytes (66 lines, longest 147); lane-1 17,174 (cap 20,000); kit 22,084 (cap 25,000); lane-2
  4,471; lane-3 4,206; rules 3,747; picture 2,646; netcode 1,727; drafts 4,849; the map 18,632. DECISIONS 151,112 to
  56,734. The read at each start: 578,907 bytes before; after, STATUS, the map, DECISIONS and CLAUDE.md 96,614, plus
  one lane file (1,727 to 22,084).

**Next.**
1. MAIN MOVED for #118 and #116: take main in (a worktree), move the ledger to it, regenerate by script, verify.
2. The one review pass (security-auditor, test-engineer, docs-keeper read only), the one fix pass (SMALL-FIX).
3. CI green with E3 on the head without this card, the advisor agent's look, this card leaves, READY.

**Open questions for Mustafa.** None.

**PR text** (the close fills the rest)
- For Mustafa: the caps not his words: lane 1 15,000, then 20,000 bytes, and kit 25,000 (his Advisor's LANE-FIT (a)
  and LANE1-ROOM (a)); his own STATUS 6,000 and map 25,000 stand. Ids dropped per lane and items kept: the dropped list.
- The CI diet's E3 (this docs-only pull request: toolchain green without the long work) and E4 (run 48042779132).
- Rule-file sentences today's decisions outdate, for after the first server run: SMALL-FIX's step 5 (CLAUDE.md:56-59,
  advisor.md:255-258 and :263-268, changeset/SKILL.md:26-29); "a Medium is one line in STATUS" and "STATUS and REPO_MAP
  hold the change-set's own lines" (advisor.md:106, :173, :184, :229, :270; advisor-report/SKILL.md:18); the read-first
  line (CLAUDE.md:9); docs-keeper.md:13-16 and :25-28; netcode-architect.md:24; gate and smoke only (CLAUDE.md:119,
  :130; routine-guard.mjs:1486) while toolchain is now required too.
- Items found only in pull request texts, for their lanes to carry: #113's Low on two spawns at one point; #103's six
  Lows; #114's merge-look Medium (two stale DECISIONS clauses) and its unrecorded ADR-WORDS answer; #40's U8 findings.
- The routines could not be read from this account; STATUS keeps their last read of 2026-11-10.

**Lows, not carried.**
- The card's first commit subject repeats its prefix ("checkpoint(docs-diet): checkpoint(docs-diet): ..."): cosmetic.

Board add-on: active.
