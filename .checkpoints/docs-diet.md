# Card: docs-diet

**Goal.** cs/docs-diet, his point 7 of 7 December (DOCS-DIET): STATUS at most 6,000 bytes, no line over 160; one status
file per lane under `docs/status/`; a compact map under 25,000 bytes; old DECISIONS entries and the old STATUS archived.
**Branch.** `.gate/docs-diet`, `v3-docs-diet`, pushed to `claude/gifted-lamport-7e3cxx` (stand-in for `cs/docs-diet`),
draft #121. **Last pushed commit.** 44b9ca02 (looked at), then this card's commit and its removal (the READY head).
**Done.** Main-ins, SA-DD, the one fix pass (741b807), CI and the advisor agent's look at 44b9ca02: APPROVE, four
conditions on this text, met below. Scratch changes and the steps a next seat redoes: the card in 9f9e2b1.
**Next.** CI and the advisor agent's look at the READY head (its tree equals 44b9ca02's); READY. **Open questions.** None.

**PR text** (for his Advisor to post with the pull request)
- Sizes, bytes and longest line: STATUS 5,685 (67 lines), 156; lane-1 17,575, 153; kit 22,497, 153; lane-2 4,760, 158;
  lane-3 4,206, 124; rules 3,747, 132; picture 2,786, 139; netcode 1,727, 126; drafts 4,849, 124; REPO_MAP 18,790 (163
  rows), 160. DECISIONS 154,452 to 60,074. Read-first (STATUS, map, DECISIONS, CLAUDE.md) at main 3da1ecac 587,073
  bytes; after: 100,225 plus one lane file (1,727 to 22,497).
- Proof: the archives hold main 3da1ecac's STATUS and map byte for byte from line 4; DECISIONS' archive is main's lines
  128 to 348 (2026-11-29 to 2026-12-02), DECISIONS the rest plus one pointer line. Map check: "repo map OK: 163 entries
  cover 117 required paths". check_final OK, verify OK. At 44b9ca02: CI gate, smoke, toolchain green with E3 (run
  48412449618: docs-only check passed, every long step skipped); the advisor agent's own gate PASS, smoke included.
- Carried per file: kit 207, lane-1 166, drafts 42, lane-3 38, lane-2 37, rules 30, picture 22, netcode 10, STATUS 8 (560).
  Dropped rows 561 with one word: duplicate 152 (each names its twin's file), answered 137, fixed 102, met 59, closed 46,
  superseded 26 (14 of them renames carried under new labels on the same old line: noid-73-a to -k, noid-76-a to -c),
  the rest 39. Listed by old line, not by lane: the old STATUS was ordered by topic, and the old line leads to the text.
- For Mustafa: the caps not his words: lane 1 15,000, then 20,000, and kit 25,000 (his Advisor's LANE-FIT (a) and
  LANE1-ROOM (a)); drafts.md is an eighth status file (his Advisor's DRAFTS-HOME (a); his 7b names seven); the old map
  is kept whole in the archive (the builder's choice); STATUS keeps a short Next and four legacy lines. Defaults for his
  veto: S2 in lane 1 (#115's lane); the look test page's open item in picture.md (REPO_MAP: the picture track's).
- ADR-WORDING-WAIT (the look's ADV-DD-1, Medium): STATUS:42 and lane-1.md:23 list the aim line's ADR wording as waiting
  on him; #114's text says he answered at its merge, and DECISIONS does not record it. The look recommends merging as
  is, lane 1 recording his answer and dropping the line in its next pull request.
- CUTOVER (a), his Advisor's ruling of 7 December on how a lane takes main in after this merge: his Advisor adds its words.
- The plan's 13 conditions: 8 rebuilt (PLAN-TEXT (b)), 5 lost with seat 2's notes, none guessed. Condition 7 holds for
  ids only: the ledger moves by line content, fail closed for ids; no-id items on a line a main-in inserts are read by
  hand (3da1ecac's lines 3, 21 to 25, 59, 60 by test-engineer: one found, TE-DD-2, fixed).
- Reviews: security-auditor (SA-DD-1 to -3, fixed); test-engineer and docs-keeper, REVISE, one fix pass under SMALL-FIX:
  TE-DD-1 to -4, -6, -7 and DK-DD-1 to -7, -9, -11 (33 changed lines). The Highs TE-DD-6 = DK-DD-5 and TE-DD-2: the
  finder's one look, HOLDS. TE-DD-7 lists 13 of his answered codes; SWITCHES (old 17) stays unlisted (STATUS names only
  SWITCHES-2BLC), PROTECTION is named in drafts.md:19. The advisor agent: APPROVE at 44b9ca02 (ADV-DD-1 to -8).
- For the lanes, the look's real defects with no fix pass after it: ADV-DD-3, the dropped list names kit.md for old 81's
  L3, whose twin is WASM-BRANCHES (lane-1.md:115; old 67's L2 and L4 are right: kit.md:96, :135); ADV-DD-5, STATUS:61
  says kit-v3-3's limits L1 to L4, they are L1 to L18; ADV-DD-8, rules.md:39 tags TIER-SEEN "(decision)", answered.
- For his Advisor: which decisions STATUS names is the builder's choice; it names some the old Waiting block did not.
  Ten with ids are not named: kit KIT-REMOVED, GH-TOOLS, PROMPTS-2, EMPTY-SLOTS, OQ-0002-8-TEST, a CI lockfile check;
  lane-1 VISION-4D, 4B-SIGHT-MARK, 3B-OUTAGE-256, 3B-PACER-255. STATUS sends the reader to the files for the rest.
- Rule-file sentences today's decisions outdate, for after the first server run: SMALL-FIX's step 5 (CLAUDE.md:56-59,
  advisor.md:255-258 and :263-268, changeset/SKILL.md:26-29); a Medium, a STATUS follow-up or the change-set's lines in
  STATUS (CLAUDE.md:59, :61-62, advisor.md:106, :173, :184, :229, :267, :270, advisor-report/SKILL.md:18); the read-first
  line (CLAUDE.md:15-16); gate and smoke only (CLAUDE.md:93, advisor.md:160, :166, :227, :325, routine-guard.mjs:6,
  :1073, :1569) while toolchain is required; advisor.md:289 (L4 is in kit.md), :292; docs-keeper.md:13-19; CLAUDE.md:101.
- Older than this change: ROADMAP's Walk lines and :24 (step 2.6) are behind main; lane-1.md names it. Items found only
  in pull request texts, for their lanes: #113's Low on two spawns at one point; #103's six Lows; #114's merge-look
  Medium and its ADR-WORDS answer; #40's U8 findings. The routines: last read 2026-11-10. CI diet E4: run 48042779132.
- Merge: a merge commit on his typed go for the READY head, while the freeze holds (a DECISIONS entry first: a new head).

**Lows, not carried.**
- The card's first commit subject repeats its prefix. kit.md's source tags vary ("F1 (Medium)", "F2 (Medium, kit hold)").
  kit.md:8's header also matches ADV-R4-2 and -4. The archive README's heading dates 2026-11-29 over 2026-12-09 entries.
  L1-GO is explained only in lane-3.md. kit.md:74's ":286" is now advisor.md:289.
- The tokenizer's range rule hides PM-000X-YY ids (nothing lost at this head). Code comments that point at STATUS land one
  step further (cast.ts:40, worker-link.test.ts:495): for lane 1's next change to them.
