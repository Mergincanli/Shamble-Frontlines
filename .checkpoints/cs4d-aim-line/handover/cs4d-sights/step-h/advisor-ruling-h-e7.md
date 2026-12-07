**Step h, E7: the advisor agent's ruling on the 360 runs (from main's `advisor.md`), on local commit 3704923edc49074e6a70216a07d4e02c86d6dc74 (unpushed; origin at 204de75d)**

**Verdict: APPROVE. E7 is met, so h may close on these bytes once H1 to H6 below are met.** Risk tier 1, unchanged. Nothing goes to Mustafa.

**What I checked myself** (grep and one `node` parse of the log, with my own parser `e7-check.mjs`, not yours; I ran nothing else)
- 360 lines `RUN … exit 0`, none non-zero, 360 "1 passed", no "fail", no `stray` line. 14 loops in every run; each of the 11 subjects read 360 times, 0 windows with a byte (35,640); the whole equals the part under `run` plus the rest in all 5,040 loop readings.
- The idle's range is above 0 in runs 106, 128, 170, 298, 305 and 340 only (log lines 7152, 8649, 11506, 20211, 20688, 23069): 1,080, 952, 1,624, 1,000, 1,712 and 2,704 bytes, one window each (windows 4, 5, 3, 5, 4, 5), named `step` :117 four times and `nothing` :116 twice (lines 8654, 20693). Its median is 0 in all 360.
- The rest's medians 592 to 1,104 (middle 840); planted A 5,416,936 to 5,454,800, B 317,904 to 330,848; the child 4,814 to 7,678 ms. Every number in your report holds. The one exception: the log has 24,501 lines, not 24,000 (Low).
- The hashes before and after equal the frozen copies in `.gate/mut/heap-held-2/` and the worktree's files. `git diff fef8f2d2 3704923` holds only the card, STATUS and REPO_MAP.
- The order held: files frozen 09:33, controls 09:34 to 09:35, step g 09:45, the bites 09:47 to 09:50, the fix's first reading 09:51 (0 in 99 windows). CI on fef8f2d2: the readings at log line 3213, the test passed at 3271.

**1. E7 is met.** 0 failures in 360 runs. No subject window held a byte, far from E7's return line of 3 windows. That bounds false failures near 3/360 (95 %). Limit, not blocking: the 360 runs read the file alone on a quiet machine. CI runs it inside the whole suite, and it has one reading on these bytes.

**2. The one-offs fall within E4's second case. Leave the frozen files as they are: your reading is right.**
- The case is set by its shape, not its size: one idle window, the idle's own frames (`nothing` is called by the idle's `step`), under `run`. Never two windows, never a subject.
- The header's "(840 bytes in 1 of the 20 runs read before this text)" is a dated count. It is true as written and promises no bound.
- A comment-only edit would change the hashes after the fix was read (E5). That is too high a price for a Low, so it is not allowed.
- My own E4 estimate was low, and I correct it here: "about the old reading's usual width (median range 616)" now reads "up to 2,704 seen, under the old reading's widest band of 2,888". "As they come" (E4) and "no cap" (E8) stand.
- 6 of 360 does not contradict 1 of 20: a count of 1 in 20 fits any rate from about 0.1 % to 25 %.
- Where the numbers go: STATUS (already there), the pull request summary, and the board's close post (your E5 follow-up carried 840). REPO_MAP points to STATUS and needs no numbers.
- The two sides differ: subjects 0 of 35,640 windows, the idle 6 of 3,240. At the idle's rate the subjects would show about 66, so the one-off is the idle's own. Write no cause; none is shown.

**3. Sensitivity: say nothing beyond the counts.**
- "2,704 bytes a window (0.14 bytes a call)" may appear only as the band's width by arithmetic, never as what the test detects. E4 holds.
- Optional, as single-run counts against a band of 0 ± 0:
  - the smallest median any bite failed with is 12,800 (bite b, the mixed circle, windows 11,568 to 14,256, `heap2-bite-b.log`), 4.7 times the widest band seen;
  - planted B's least median, 317,904, is 117 times it.

**4. STATUS in 3704923.** No sentence is wrong in fact, none is loosened beyond a ruling, and none names my rulings as his Advisor's. It already gives counted rates, the runs per host (inlining off: one run) and your shorter sentence about the browser check. Five wording points, all Low:
- a. "leave no number on the heap": the test reads sampled bytes, in Node with inlining off, once warm. Write "once warm, leave no sampled byte under their calls in the heap test", or close to it.
- b. "on the idle's own step": write "under the idle's own step (named `step` four times, its callee `nothing` twice)".
- c. "1 of the 20 runs read before the test's text": those were my scratch reads of the idle alone, plus the controls' 0 of 3, not the committed test. Name them, so that 1 of 20 and 6 of 360 do not read as one series.
- d. "the mark was not tuned": write what happened: "the band was not widened and no window was added or dropped". Whether the new reading is a new mark was his Advisor's call (E5), and STATUS does not record that call.
- e. "placed by his Advisor" reads as done. If it is not placed yet, write "which his Advisor places".

**5. Before the close is pushed**
- H1. The E5 hold. I could not check it: the board is outside my reach, and `band-method-2.md:69` says only "he was asked … follows his answer too", with no time. Write in the notes (not the repository) when his Advisor replied, and confirm that it was before 09:51:01 and did not call this a new mark. If either fails, stop and take it to his Advisor before the close.
- H2. Run the gate on the final close head. The last log, `gate-part2-b.log` (09:56, PASS), is older than 3704923. I did not run it, at your request.
- H3. Fix a to e in one follow-up commit (3704923 is unpushed; no amend needed).
- H4. The card:
  - "four rulings" becomes five, adding `advisor-ruling-h-e7.md`;
  - change "not tuned" as in d;
  - "pushed: a1 to h" holds only after the push;
  - the follow-up commit names this ruling, which 3704923's message calls "not yet answered".
- H5. `other-hosts.md` still says Chromium "157 of 162 windows". Correct it to 138 of 144 before the summary is written from it (Low; the last ruling's Medium is fixed in STATUS).
- H6. The count 6,029 (6,065) is fef8f2d2's. `numstat-h-wip-2.txt` lists no `docs/` path, so docs-only commits should not move it. Restate it from the tool on the close head.

**Findings:** no Critical, High or Medium. Low: STATUS a to e; `other-hosts.md`'s 157 of 162; the report's line count; my own E4 size estimate (corrected in 2).

**Not checked by me:** his Advisor's reply and its time (H1); the gate on 3704923; this is not the final-head look. I wrote nothing in `.gate/notes/`: my harness forbids writing report files, so please save this by script, word for word. My scratch: `/tmp/claude-0/s/816022815228/scratchpad/e7-check.mjs` and this text, `/tmp/claude-0/s/816022815228/scratchpad/advisor-ruling-h-e7.md`.

**Decisions needed:** none.

**For Mustafa:** nothing.
