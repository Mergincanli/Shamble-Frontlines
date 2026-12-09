# Card: docs-diet

**Goal.** cs/docs-diet, Mustafa's point 7 of 7 December with his DOCS-DIET answer: STATUS at most 6,000 bytes and no
line over 160 characters; one status file per lane under `docs/status/`; the map a compact index under 25,000 bytes;
DECISIONS' entries of 2026-11-29 to 2026-12-02 and the old STATUS moved whole to `docs/archive/` by script.

**Branch.** Work tree `.gate/docs-diet`, branch `v3-docs-diet`, pushed to `claude/gifted-lamport-7e3cxx` (seat 3, from
222604d0; before it `claude/wizardly-allen-r3jknt`, #119 closed). Draft #121. Stand-in for `cs/docs-diet`.

**Plan.** Revision 1, the advisor agent's APPROVE with 13 conditions; their text was in seat 2's notes, now lost. Rebuilt
(PLAN-TEXT (b)) from seat 2's status line of 7 December, 19:03 UTC (its five High), card c32de408 and the scripts:
8 of 13, marked rebuilt; 5 not recovered, none guessed.
- High: every no-id item gets a ledger row (carried, or dropped with one word). High: all that waits on him stands in STATUS.
- High: the ledger's row fixes (the builder's rulings, applied by script). High: tier 1, merging only on his typed go for
  the exact head, as a merge commit, so commit 1 stays on main.
- High, condition 5: file 3's header says keeping the old map is the builder's choice, no word of his its ground.
- 6: a file over its cap stops the build and goes to his Advisor; no item is trimmed to fit. 7: the ledger moves to each
  new main by line content, fail closed, with a check script at the head. 8: a duplicate is no drop (listed with the file
  that carries its twin); his codes that leave are listed as answered.
Stop line 2,600 changed lines. Reviewers: security-auditor (done), test-engineer, docs-keeper (read only). Brave: nothing.

**Last pushed commit.** 04bf1217 (main-in 2), then this card's commit.

**Done.**
- 97d55ccb: the hand-over folder out (it stands at 222604d0). Set-up proven: 4a1041d1 rebuilt byte for byte from 4265005a.
- 13644cb9: main 3169568d (#118, #116) in; c51fd66: SA-DD-1 to -3; 04bf1217: main 3da1ecac (#115) in. Each by script and
  checked: check_final OK, verify OK, map check "163 entries cover 117 required paths", gate PASS (smoke: PLAYWRIGHT_BROWSERS_PATH
  at a scratch link from shell 1194 to the installed 1243). 559 carried, 548 dropped rows. 2,368 changed lines (2,425 with card).
- Scratch changes a next seat redoes on 222604d0's folder (scripts .txt to .py, paths and ROOT re-pointed):
  1. fixes.tsv: `109 noid-99-o` twin noid-56-a becomes twin 4B-CHROMIUM-TIME, with a note row; `55 noid-53-h carry kit` in
     place of its twin row; `55 noid-53-g carry kit` (SA-DD-2, -1).
  2. Main-in 1 (4265005a to 3169568d): main-in.over.tsv plus a full row for `3 noid-3-b` ending `| builder: twin #104
     rust-reviewer L2`. Main-in 2 (to 3da1ecac): its own over file, line 22: LOOK-BUILD drop merged, N4 and S1 drop
     fixed, S2 carry lane1 (security-tag). rebase2 reads one over file: run the chain one main at a time.
  3. Templates: lane-2 "(old 33)", #116 merged; kit "then chrome-room (#118)" and its SA-, R2-, R3-, R4- header line;
     lane-1 Builder V10 (old 22), #115 merged; STATUS lane 1 Builder V10. Map: one row for `packages/client/src/look-page/`.

**Next.**
1. test-engineer and docs-keeper (read only), SMALL-FIX and LOW IDS in their prompts; the one fix pass.
2. This card leaves; CI green with E3 on the head; the advisor agent's look; READY; delete the hourly check-in.

**Open questions for Mustafa.** None. Board add-on: active.

**PR text** (the close fills the rest)
- For Mustafa: the caps not his words: lane 1 15,000, then 20,000 bytes, and kit 25,000 (his Advisor's LANE-FIT (a)
  and LANE1-ROOM (a)); his own STATUS 6,000 and map 25,000 stand. Ids dropped per lane and items kept: the dropped list.
- CUTOVER (a), his Advisor's ruling of 7 December on how a lane takes main in after this merge: his Advisor adds its words.
- The plan's conditions: 8 of 13 rebuilt (above); 5 lost with seat 2's notes; the head is judged by his words and caps.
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
