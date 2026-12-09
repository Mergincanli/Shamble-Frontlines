# The advisor agent's ruling at the aim line's take-in head (9 December 2026, about 08:50 UTC)

Ruled on: d5a1e3f72db1b1d72d1e874b9958f9fc9c27712f (the merge of a57d2de4 and main 11c1077f; the branch's tip 0747408b is that tree plus the card). Draft pull request #114, base main. I worked from main's `.claude/agents/advisor.md`, read only, and changed no file in the tree.

**In short.** Part 1: SOUND, as built. Part 2: APPROVE the form; two wordings must change and one clause is added before the text goes into the card. Part 3: APPROVE the wording and the order, with the fill-ins below; no docs commit. Part 4: APPROVE of d5a1e3f7, not conditional on CI: gate, smoke and toolchain all ended success on it. Risk tier 1, needs-mustafa. No Critical, no High. Nothing new is his or his Advisor's to decide.

## Part 1. The take-in: SOUND
Checked with my own script, not the builder's (base ddf117cf, ours a57d2de4, main 11c1077f, result d5a1e3f7):
- The merge commit differs from git's own automatic merge in exactly the three conflicted docs (DECISIONS, REPO_MAP, STATUS). Since the base the two sides changed only four files in common: those three and the archive. So every code and content file is one side's own, whole.
- DECISIONS, 332 lines: every line of both sides, each side's order kept; 206 dated entries, no date rises going down; SLOPES-350 of 6 December at line 35, between main's entries of 7 and of 5 December (my ruling of 8 December).
- REPO_MAP, 321 lines: both sides whole, no row key twice, no row changed by both.
- STATUS, 109 lines: both sides whole; line 3 holds each entry of both once (87), each side's order kept; "In flight" has lane 1's two rows and main's three new ones; the eight open lines stand at 81 to 88, none over 160 characters (NC-6 at 87, AD-M1 at 88).
- The archive, 2,897 lines: both sides whole.

**1a. Line 3's order: AS BUILT** (this branch's four entries first, then main's nineteen). STATUS's header (line 2) sets no order for line 3. Main's own take-ins put the taking branch first (main's line 3: "E3's first, then main's"), and this branch did the same at 08a241bc. Dates rise going down at two places: at the join (this branch's entry of 6 December above main's first of 7 December), and once more further down, a pair that stands next to each other on main and in the base already. Neither is a defect: not a finding. His paragraph C asks for the smallest change.

**1b. No word in STATUS about this take-in: (a), AS BUILT.** His paragraph C ("as small as you can") is later and narrower than the habit of one entry for each take-in, and git holds the merge. What it leaves is one Low, no defect: the aim line's row (STATUS:21) stops at the second take-in (455954f2, 08a241bc; the count 6,701 at f3d66f43) and still says "(not yet opened)". Main's rows of merged pull requests say "(not yet opened)" too (STATUS:17 and 22 to 25). STATUS does not change; one clause goes under "Lows, not carried" (Part 2, wording 3).

**1c. The archive as git merged it: CONFIRMED.** No conflict; both sides whole by my script.

## Part 2. The pull request text's form: APPROVE, with two wordings changed and one clause added
The form stands at its length. This is my reading of his "10 to 15 lines", named as one: his Advisor's word rules. The reasons, each checked at its source:
- Counted by entries it is 15 (the title, seven bullets, two headings, two decisions, three actions), the form's upper number. Counted by lines at the card's width it is 55, in 6,280 characters.
- The form itself (main's `.claude/skills/advisor-report/SKILL.md`) asks for its first bullet "in two or three lines", the risks "one line each", one entry for each decision and the Brave checks with their steps. It cannot fit 15 lines at a normal width, and his answer of 7 December (its line 16) forbids stuffing paragraphs onto single lines.
- What his own later words put into this text: "Lows, not carried" (his paragraph B, 6 lines) and the defaults for his veto (his item 11, 6 lines). What my conditions put there: the fixes with no review (4 lines) and the art-director's six checks (7 lines). I keep both of mine: the first is what had no review, the second is the only cover for what no still shows.
- Merged on main under the same form: #107 with 5,417 characters in 23 lines, #109 with 6,436 in 26, #112 with 10,093 in 21, #110 with 15,289 in 21 (one line of 3,706 characters).
- The six checks, condensed: whole. Compared one by one with `art-director-close.md:154-159`: each keeps its place, its action and its question, and the sweep stands first.

**What must change before the text goes into the card.** As written, "For Mustafa" 1 and ADR-WORDS name ADR 0004 only. The head also changes two reasons in ADR 0001 (lines 838 and 862, under its Q4 and Q7) and enters 12 entries in DECISIONS; STATUS:21 and DECISIONS:245 name both as his. A Medium on the text, not on the head.

Wording 1. "For Mustafa" 1 becomes, whole:
```
1. His go for the exact head: a player sees it; `content/source/` (`aim_dead_zone_m`); ADR 0004 and 0001; 12 DECISIONS entries.
```
Wording 2. ADR-WORDS gains one last sentence, after "Recommendation: (a).":
```
ADR 0001's two reasons (Q4, Q7) name part 7's copy: his to change too.
```
Wording 3 (the Low of 1b). "Lows, not carried" gains one last clause:
```
advisor agent: STATUS's row stops at the second take-in and says "(not yet opened)".
```

**The card's room.** By my wrap at 127 characters the text then comes to 58 lines (Plan and approval 3, Evidence 6, the Lows 7; ADR-WORDS stays 3 and "For Mustafa" 1 stays 1). His cap of 60 holds. The card's own two lines carry what the text does not: the last pushed commit with what is next, and the hand-over. If it does not fit, shorten my words in the Plan line first; never his A and B parts, the Lows, the defaults or the checks.

## Part 3. The look's line, the evidence line, the order: APPROVE
- The title: as the brief proposes, one heading line.
- "Plan and approval", exact words:
```
- **Plan and approval:** `plan-delta-aim.md` revision 8 and the fix pass's plan, each the advisor agent's APPROVE (the second with conditions 1 to 14, each met); its rulings of 8 and 9 December; its look at d5a1e3f7: APPROVE, its own gate run; at the final head: in the READY line.
```
- "Evidence": as the brief proposes, with these fill-ins, each read by me in CI's log: 460 page unit tests; Chromium 112; Firefox 8; "70 runs read window by window up to that run, 0 failed, one event (run 36 ...)"; "(455954f2, 08a241bc, d5a1e3f7)"; and last "CI on the final head: in the READY line". Elsewhere in the text: 6,740 counted lines; STATUS 109 lines.
- The order: (i) the text into the card, the card only, `[skip ci]`; no docs commit, since 1a and 1b ask for none; (iii) the card out, a plain commit; (iv) CI's three checks read to their end on that head, the heap run read window by window; (v) my look; (vi) main fetched once more, no second take-in; (vii) READY in the form his night message gives, word for word, naming the text's commit. The three merge ids of his item 6 stand in the text and in one line of the same notice.
- The heap run on the final head is read after the text is frozen: its reading (the tally 71, or its event) goes in the notice, not in the text. The standing rule holds: bytes in 3 or more of 9 windows of one kind come to me before READY; a failed run is traced, never run again.
- Any red check on the final head comes back to me first. No commit is made to start a run again: it would change the head.

**My look at the final head will be these checks and no more:**
1. `git diff --name-status d5a1e3f7 <final>` prints one line, the card's deletion; `git ls-tree -r --name-only <final> -- .checkpoints` prints nothing.
2. Every commit between the two touches only the card; no merge.
3. The card at the text's commit: the text with this ruling's words, at most 60 lines.
4. gate, smoke and toolchain: success on the final full SHA; its log says every step runs; I read the heap windows.
5. I run the gate on it myself.
6. Main at the remote: 11c1077f, or its move said in the notice.
Anything else in that diff voids this APPROVE and comes back to me.

## Part 4. My look at d5a1e3f7: APPROVE
**Risk tier 1, needs-mustafa.** Set by: 86 changed files against main, all plain files (no symlink, no submodule), none under `.claude/`, `.github/`, `tools/` or `legacy/`, no `CLAUDE.md`; game code under `crates/`, `packages/` and `content/`; one row under `content/source/`; the decision docs DECISIONS, ADR 0001 and ADR 0004; a player sees it; and a security finding left open by its id (NC-6). It merges only on his typed go for the exact head, after his Advisor's look. A builder chat never merges.

**What I verified myself**
- The gate: `node tools/gate.mjs` on 0747408b's tree (d5a1e3f7 plus the card): GATE PASS, every step, smoke 8 of 8 and 5 of 5. Said plainly: my first run failed at smoke because the container lacks the pinned browser build; the pass is with the builder's preload `pw-exec.cjs` (19 lines, read whole: it only points the launch at the container's Chromium). CI's smoke ran the pinned one.
- CI on d5a1e3f7, by the pull request, first attempt: gate and smoke success (run 48259256239), toolchain success (run 48259256428, ended 08:36:12 UTC). In my own copy of its log: every step runs (no docs-only skip); 460 page unit tests in 44 files; the heap test's 13 readings (the idle and the 12 kinds) hold no byte in any of 9 windows, the two planted loops hold bytes in 9 of 9; 3,201 cases in both profiles, in Chromium and in Firefox; Chromium 112 passed, Firefox 8 passed. The card-only commit 0747408b has no check run. The coordinator's relayed numbers match mine line for line.
- The count: 6,740 of 8,400 by the counting script (6,987 with the recordings).
- The six heap files' sha256 equal `result.md`'s and the fix pass's.
- `postUsed` at the merged head, which no line-by-line check of the docs can see: outside its own folder `loop_rules` is named only by `crates/sim/src/lib.rs:37` (the module's declaration) and by `crates/economy-bridge` (the development-only economy scene's own module). Under `crates/` main's six merges changed 14 files: 10 in `loop_rules/`, 4 in `economy-bridge`. Outside those, "respawn" stands only in comments and vector data. So no match empties a slot at this head: the comment at `rows.ts:133-139` and the text's risk line are true here.
- The pictures: after f3d66f43, the commit they were built from, this branch changed one test file, two docs and the card; main's six merges brought no file of the game's page. So the 12 render pairs still show this head's page.
- Four of this branch's twelve DECISIONS quotes found byte for byte in his saved messages (SLOPES-350, AIM-CLOSE-WHERE, UPRIGHT-MARK, one sentence of AIM-REFERENCE).

**Findings, one scale**
- Critical: none. High: none.
- Medium, on the text only: wordings 1 and 2 of Part 2. Closed when the text goes into the card with them; no push of its own, no review.
- Low: STATUS's row one take-in behind (1b). Wording 3 carries it; no change to STATUS.
- Low, a note outside git: `close/line-tests-red-4be2b41a.log:19` still says "each is proven by its bite"; the netcode seat showed that one test has none. The text and the tree do not say it. No change.
- Standing, unchanged: the eight open lines, NC-6 among them.

**The earlier conditions**
- Fix ruling 1 (the keep): met. `boot.ts:331` hands `link.posts | 0`; `line.ts:169` compares around the circle.
- 2 (`postUsed`): met, at the merged head too (above). The risk line is in the text; STATUS:85.
- 3 (the tests red first): met. 4 failed of 14 on 4be2b41a's code; 13 of 13 bites fail a test.
- 4 (the real page): met. 85.62 degrees apart in 3 of 3 rounds before; the same to the 32 bits after; the settle 0.00 to 0.04 degrees in four walks.
- 5 and 6 (the heap loop, the frozen files): met. Red on the old `line.ts` (90,000 wrong frames of 180,000); hashed before the fix was read; 60 runs, 0 failed, 6,478 of 6,480 windows at 0.
- 7 (STATUS's heap sentence): met, STATUS:21.
- 8 (EA-H1): met. `Rng::new(SEED, 102)` at `sights_cases.rs:862`. Run by me: of the 3,078 old lines 3,077 stand in order and the one gone is the counts line; 1,004 new lines (1,000 seeded facings in one block, three named shots, the counts). N is 34 by the seat's count, 49 by the script.
- 9 (the small fixes): met. ADR 0004 parts 7 and 10 are 13 changed lines by my count; the text counts each fix.
- 10 (docs by paragraph C): met. No open line over 160; NC-6 by its id in the text and in STATUS.
- 11 (the one looks): met, as ruled on 8 December (823d16bc).
- 12 (the notice): relayed to me as posted; I cannot see the board.
- 13 (order and size): met. 6,740; the six hashes.
- 14 (the five things in the text): met, with ADR-WORDS widened by wording 2.
- Step 1's ruling (the tally in the text): met at 70. The status form's ruling (the take-in last, DECISIONS by date, STATUS's line count in the text): met. The late-Low ruling: met, its clause in the text. The art ruling: met (the stills' one direction under "not verified"; the two leans first with picture and number; the six checks whole; the calibration note in slopes' hand-over note, lines 45 to 50).

**Not checked, and why**
- The board: the notice and his Advisor's posts are relayed to me.
- The heap tally's runs 1 to 69: the builder's logs. I read the 60 runs' report and CI's run 70.
- No render made again and no browser run of mine beyond the gate's smoke; no Safari; no real graphics card.
- The symbol list against the plan: not read again. It was read at the fix ruling, and after f3d66f43 no code file of this change-set moved but one test.
- The other eight of the twelve DECISIONS quotes.

## Decisions needed
- None new from this ruling. Standing, his at the merge, already in the text: **ADR-WORDS**: do the decision drafts keep the new words on the page's copy of the cast (ADR 0004 parts 7 and 10 with "on every target"; ADR 0001's two reasons)? Why it matters: as it stood, part 7 was false of the page's own inputs. Options: (a) yes, with Safari an open line (built); (b) "on every target CI runs", which loosens it; (c) as it was. Recommendation: (a).

## For Mustafa
1. Nothing now. At the merge: his typed go for #114's exact head, after his Advisor's look. His Brave steps and the art-director's six checks are the text's "For Mustafa" 2 and 3.

## Files
- /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/main-in-3/advisor-take-in-brief.md
- /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/main-in-3/result.md
- /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/pr-text-v9-card.md
- /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/art-director-close.md
- /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/STATUS.md
- /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/DECISIONS.md
- /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/adr/0001-multiplayer-netcode.md
- /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/adr/0004-simulation-core.md
- /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/packages/client/src/soldier/rows.ts
- My scratch, outside the tree: /tmp/claude-0/s/792714475757/scratchpad/takein/verify.mjs, /tmp/claude-0/s/792714475757/scratchpad/takein/toolchain-148148641927.log, /tmp/claude-0/s/792714475757/scratchpad/advisor-gate-d5a1e3f7-with-browser.log, /tmp/claude-0/s/792714475757/scratchpad/takein/ruling-final.md
