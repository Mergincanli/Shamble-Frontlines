# Card: docs-diet

**Goal.** cs/docs-diet, his point 7 of 7 December (DOCS-DIET): STATUS at most 6,000 bytes, no line over 160; one status
file per lane under `docs/status/`; a compact map under 25,000 bytes; old DECISIONS entries and the old STATUS archived.
**Branch.** `.gate/docs-diet`, branch `v3-docs-diet`, pushed to `claude/gifted-lamport-7e3cxx` (seat 3; stand-in for
`cs/docs-diet`). Draft #121. **Last pushed commit.** 741b807 (the fix pass), then this card's commit.

**Done.** 97d55ccb hand-over out; 13644cb9 main 3169568d in; c51fd66 SA-DD-1 to -3; 04bf1217 main 3da1ecac in;
741b807 the one fix pass. Each by script: check_final OK, verify OK, map check OK, gate PASS (smoke: PLAYWRIGHT_BROWSERS_PATH
at a scratch link from shell 1194 to the installed 1243). Scratch changes a next seat redoes on 222604d0's folder:
1. fixes.tsv: noid-99-o twin 4B-CHROMIUM-TIME; noid-53-h and -g carry kit (SA-DD); fix pass: 13 codes drop answered
   (base 23, 35, 67, 68, 74), labels of noid-99-k (109) and noid-39-a (41).
2. main-in.over.3169568d.tsv (main-in 1, with noid-3-b's full row; 4B-CHROMIUM-TIME's label fixed) and
   main-in.over.3da1ecac.tsv (main-in 2, plus noid-22-c carry picture): copy each to main-in.over.tsv, one main at a time.
3. Templates: lane-2 "(old 33)" and #116; kit #118 and its SA- header; lane-1 V10, #115, order of work (old 32); STATUS
   V10, "old N", Next heading, Safari. By hand: map row for look-page/, cast and camera rows swapped; archive README SHAs.

**Next.** This card leaves; CI green with E3 on the head; the advisor agent's look; READY; delete the hourly check-in.
**Open questions for Mustafa.** None. Board add-on: active.

**PR text** (for his Advisor to post with the pull request)
- What: STATUS 184,160 to 5,685 bytes (67 lines, longest 156); eight files under `docs/status/` (lane-1 17,575, kit
  22,497, the rest 1,727 to 4,849); map 232,785 to 18,790 (163 rows); DECISIONS 154,452 to 60,074. Read-first (STATUS,
  map, DECISIONS, CLAUDE.md) at main 3da1ecac: 587,073 bytes, after: 100,225 plus one lane file (1,727 to 22,497).
- Proof: the archives hold main 3da1ecac's STATUS and map byte for byte from line 4; DECISIONS' archive is main's lines
  128 to 348 (2026-11-29 to 2026-12-02), DECISIONS the rest plus one pointer line (both reviewers' cmp).
- Carried per file: kit 207, lane-1 166, drafts 42, lane-3 38, lane-2 37, rules 30, picture 22, netcode 10, STATUS 8 (560).
  Dropped rows 561, listed by old line in the STATUS archive with one word: duplicate 152 (each names the file of its
  twin), answered 137, fixed 102, met 59, closed 46, superseded 26, the rest 39.
- For Mustafa: the caps not his words: lane 1 15,000, then 20,000, and kit 25,000 (his Advisor's LANE-FIT (a) and
  LANE1-ROOM (a)); his STATUS 6,000 and map 25,000 stand. Defaults for his veto: S2 in lane 1 (#115's lane); the look
  test page's open item in picture.md (REPO_MAP calls the page the picture track's).
- CUTOVER (a), his Advisor's ruling of 7 December on how a lane takes main in after this merge: his Advisor adds its words.
- The plan's 13 conditions: 8 rebuilt (PLAN-TEXT (b)), 5 lost with seat 2's notes, none guessed. Condition 7 holds for
  ids only: the ledger moves by line content, fail closed for ids; no-id items on a line a main-in inserts are read by
  hand (3da1ecac's lines 3, 21 to 25, 59, 60 by test-engineer: one found, TE-DD-2, fixed).
- Reviews: security-auditor (SA-DD-1 to -3, fixed); test-engineer and docs-keeper, REVISE, then one fix pass under
  SMALL-FIX: TE-DD-1 to -4, -6, -7 and DK-DD-1 to -7, -9, -11 fixed (33 changed lines); the Highs TE-DD-6 = DK-DD-5 and
  TE-DD-2 got the finder's one look: HOLDS. DK-DD-8 is this list's own line numbers, fixed below.
- For his Advisor (docs-keeper, not a finding): ten decisions with ids never in the old Waiting block, not named in
  STATUS: kit KIT-REMOVED, GH-TOOLS, PROMPTS-2, EMPTY-SLOTS, OQ-0002-8-TEST, a CI lockfile check; lane-1 VISION-4D,
  4B-SIGHT-MARK, 3B-OUTAGE-256, 3B-PACER-255. STATUS sends the reader to the files for his open decisions.
- Rule-file sentences today's decisions outdate, for after the first server run: SMALL-FIX's step 5 (CLAUDE.md:56-59,
  advisor.md:255-258 and :263-268, changeset/SKILL.md:26-29); a Medium or the change-set's lines in STATUS (CLAUDE.md:59,
  :61-62, advisor.md:173, :229, :267, advisor-report/SKILL.md:18); the read-first line (CLAUDE.md:15-16); gate and smoke
  only (CLAUDE.md:93, advisor.md:160, :166, :227, :325, routine-guard.mjs:6, :1073, :1569) while toolchain is required;
  advisor.md:289 (L4 is in kit.md), :292; docs-keeper.md:13-19; CLAUDE.md:101 (do STATUS updates cover docs/status/?).
- Older than this change: ROADMAP's Walk lines and :24 (step 2.6) are behind main; lane-1.md names it. Items found only
  in pull request texts, for their lanes: #113's Low on two spawns at one point; #103's six Lows; #114's merge-look
  Medium and its ADR-WORDS answer; #40's U8 findings. The routines: last read 2026-11-10.
- The CI diet's E3 (this docs-only pull request: toolchain green without the long work) and E4 (run 48042779132).

**Lows, not carried.**
- The card's first commit subject repeats its prefix: cosmetic. kit.md's source tags vary ("F1 (Medium)", "F2 (Medium,
  kit hold)"). kit.md:8's header also matches ADV-R4-2 and -4, the advisor agent's ids. The archive README's heading
  dates 2026-11-29 over entries of 2026-12-09. L1-GO is explained only in lane-3.md; lane-1 or kit would be closer.
- The tokenizer's range rule hides PM-000X-YY ids (nothing lost at this head; the scripts retire at merge). Code comments
  that point at STATUS land one step further (cast.ts:40, worker-link.test.ts:495): for lane 1's next change to them.
