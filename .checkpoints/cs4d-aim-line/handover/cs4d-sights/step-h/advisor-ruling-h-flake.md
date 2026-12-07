# The advisor agent's ruling on the heap test's flake (step h), word for word

_Received 2026-12-07 about 09:30 UTC, from the advisor agent (run from main's `.claude/agents/advisor.md`, effort xhigh), on
`band-method-2.md` and the addendum about Chromium. Saved by script from the agent's own record, not retyped._

---

**Step h: ruling on the heap test's flake (`band-method-2.md`), with the Chromium addendum**

**Verdict: APPROVE the proposal (count only the bytes at or below the loops script's `run`), with conditions E1 to E10 and one hold.**
- **The hold:** the fix's first reading by the new split waits for his Advisor's reply on the board (E5). You can build the new reading now, and the controls, step g and the bites can be read by it now.
- E1 replaces B2 and E7 replaces B5. B1, B3, B4, B6, B7 and C1 to C6 stand.
- Nothing goes to Mustafa. Risk tier 1, unchanged.
- Your pushed save 2526eeaf (the old reading) is acceptable as a labelled work-in-progress save. It must not be the READY head. CI's idle range from it is one more reading of the old method and changes nothing here.

**What I checked myself**
- **The two logs** (`heap-runs-read.mjs`): 1 failure in 100 runs (run 81, largest share 1.47), and 0 in 20 (largest 0.61).
- **Run 81's five "left by" lists:** each has 5 entries under a cap of 6, so each list is complete. Their sums (6,984; 7,032; 7,528; 6,888; 6,864) equal the sums of the loops' nine windows.
- **Pooled over the 100 runs** (my `bias.mjs`):
  - Idle medians averaged 862.7 (spread 80.4). The highest of the 100 was 1,072, in run 81.
  - Idle ranges: smallest 240 (run 81), median 616, 95th percentile 912.
  - Subject medians averaged 836.0.
  - 4 of 900 idle windows were above 1,600 (3,584, 2,400, 2,056, 1,616), against 0 of 9,900 subject windows.
  - In the 20-run log: idle medians 874.0, subject medians 842.1.
- **The real idle read by the proposed split, 20 runs, one at a time.** I used a scratch copy of the held loops script: its lines 1 to 150 with absolute imports, plus a tail that reads only the idle, in its committed position. The subject loops ran only in the unread warm-up.
  - 19 runs read 0 under `run` in all nine windows.
  - 1 run had one window of 840 bytes, on the idle's own `step` (held line 114).
  - The whole total equalled the part under `run` plus the rest in all 180 windows.
  - The rest's medians were 736 to 936, its ranges 240 to 984: the old idle.
- **A stub with no page module, 11 runs:**
  - The first idle had one or two windows of 896 to 1,744 bytes under `run` in 6 of 11 runs (stub only). The idle at the end read 0 in all 99 windows.
  - Planted A read 5.42 to 5.47 million under `run`, planted B 0.315 to 0.329 million.
  - One boxed number in 1,000 calls read 80 to 656 bytes under `run` in every window but the first. Its whole totals (664 to 2,880) cannot be told apart from the idle's.
- **One CI-style run** of the committed test (`vitest run`, no flag): passed, and the readings were printed (band 888 ± 464, largest subject share 0.34).
- `fence.test.mjs` in the worktree: 4 tests pass.
- `cmp`: the worktree's test is byte-equal to the held copy.
- `cast.ts:15` and `:77`: a ray's direction is no unit vector, by design.
- **Chromium:** I read `chrome-readings.md`, `-after-fix`, `-after-fix-2`, `-warm`, `-pause`, `-reordered-2` and `-before-g`, and recounted the windows from the raw files. I did not run Chromium.

---

**(1) The diagnosis: right in substance, with three corrections**
- **What holds.** In the five failing loops of run 81 every sampled byte is the profiler's start and stop. Run 81's idle drew both the highest median and the smallest range of the 100 runs, while its subject medians (720 to 944) were ordinary. So the failure is the mark's, not the fix's.
- **Correction (a).** "The band compares that with itself" is not quite so. The idle reads a little above the subjects (862.7 against 836.0 in the medians), and only the idle has outlying windows (4 of 900, against 0 of 9,900). That is a second reason my band ruling's false-alarm arithmetic was too optimistic. B5 found it, as it was meant to.
- **Correction (b).** The breakdown exists only for those five loops. It was not printed for run 81's other six loops or for any passing run. Nothing points to a hidden cost (subject windows read below the idle on average), but that is not proof. E7 proves it under the new reading.
- **Correction (c), wording.** "No function of the loop" is true, but `post line-heap.loops.mjs:155` is the loops script's own `post` helper, called by `read`, not by `run`.

**(2) Which way: the proposal**
- **Why it is right:**
  - Every byte it counts was left under the loop's own calls, so a failure can no longer be noise against noise.
  - `run` is the widest boundary that leaves out only `read`'s two commands to the profiler. The harness and every frame of the loop still count, so it cannot have been chosen to hide a byte of the fix.
  - Both parts come from the node sizes of one profile tree, so B2's concern about two ways of counting does not arise.
  - It is stricter. In runs whose idle reads 0, a loop must read exactly 0 in at least 5 of its 9 windows. The old band was 240 to 2,888 bytes a window.
- **Rejected:**
  - (b) More idle windows: still noise against noise, and the range grows with the count.
  - (c) Accepting about 1 failure in 120: a false red in every lane's CI.
  - (d) No committed test: loses the check of record (first ruling, condition 11; `plan-4d.md:231-235`).
- **Also considered and rejected:**
  - Longer windows: the noise is per window, so the flake rate stays the same and the run gets longer.
  - One sampling session read by repeated profile requests: the request's own bytes are sampled too.
  - Subtracting a list of the profiler's functions: the list changes with Node, while the `run` boundary needs no list.

**(3) Conditions**

**E1. The reading (replaces B2).**
- A window's reading is the sum of every node of its profile at or below a frame whose function is `run` and whose url is the loops script's own (`import.meta.url`). It applies on both sides, in every loop, controls included.
- From the same tree, the script checks in every window that the whole total equals the reading plus the rest, exactly. It prints all three per window, with their medians.
- Nothing is set aside by size, and no list of profiler functions is used.
- These stay word for word: the band rule (the median of 9 within the idle's median plus or minus the idle's range), the counts (B3) and the order of the loops.

**E2. No page frame outside `run` (committed, new).**
- For every window, the script also returns the bytes of nodes outside `run` whose path holds a frame with a `file:` url other than the loops script's own.
- The test asserts that this is 0 in every window of every loop, and names those frames when it is not.
- This turns "what it cannot see" from an assumption into a check. A cut-off stack, a `run` that the engine folds into its caller, or page work done outside the loop's calls then fails loudly instead of reading 0.

**E3. The controls.**
- **Planted A** must lie at least 100 half-widths out and read at least `64 * CALLS` bytes (its median). I approve the floor: it is the array's own payload, set by construction and never from a reading. It checks the control, not the subjects, so it is not a second number in the subjects' mark.
- **Planted B** must lie outside the band, as ruled.
- Both are read through the same matcher as the subjects. With E2 they make a broken matcher fail instead of pass.

**E4. The effective mark, in plain words** (the test's header, the summary, the board post).
- **Case 1, most runs:** the idle reads 0 in all nine windows (19 of my 20). A loop then passes only when at least 5 of its 9 windows read exactly 0.
- **Case 2, some runs:** one idle window holds a one-off engine allocation on the idle's own `step` (1 of my 20, 840 bytes). The band is then 0 plus or minus that much for the run: about the old reading's usual width (median range 616), and set by no one.
- Both cases are accepted as they are: no added warm-up, no cap, no second idle. The band is printed on every run.
- No claim of sensitivity (such as "one boxed number in 1,000 calls") goes in the header or the summary unless a scratch rare plant shows it in the real script. Even then, word it for runs whose idle reads 0 only. Today it rests on my stub alone.

**E5. Frozen, posted, and one hold.**
- Write the loops script and the test whole, by E1 to E4 and E9. Hold them outside every tree as before, and record their sha256 in `band-method-2.md`.
- Follow up your board post with:
  - the reading, in one sentence;
  - E4's two cases;
  - planted A's floor;
  - the two hashes;
  - the one point of HEAP-MARK it cannot meet to the letter: the fix was read 121 times by the old reading, and run 81's breakdown already showed five of its loops with no byte under `run`.
- Building, the controls, step g and the bites by the split go on without waiting. **The fix's first reading by the split waits for his reply.** If he counts this as a new mark, his reply rules over this ruling.
- Every reading of the fix runs on the frozen bytes. Any change after that comes back to me.
- Nothing posted on the board goes into the repository (BOARD-LOOP point 6).

**E6. Evidence order** (one heavy run at a time; step g alone):
1. **The controls**, by the split, in their committed positions (a scratch variant may run the subject loops unread), at least 3 runs. Expect: the idle at 0 or with one lone window; planted A about 5.44 million; planted B about 0.32 million; E2's bytes 0.
2. **Step g as committed** (`.gate/g-tree`): fails in all 11 kinds. Print per loop the medians of the whole, the reading and the rest; E2's bytes 0. This shows that the known-bad bytes land under `run`.
3. **Bites (a) to (g):** each fails, in at least every loop it failed in by the old reading (the lists in `heap-bites.txt`). A loop lost comes back to me before step 4. A loop gained is reported.
4. **After his reply:** the fix's first reading, then runs up to 360 in all (E7).
5. **CI's log** on the commit shows the readings.

**E7. The runs (replaces B5).**
- 360 runs of the committed test on the frozen bytes, with zero failures. Why 360: zero failures in n runs bounds the rate near 3/n (95 %), and 120 clean runs would happen about 37 % of the time even at 1 failure in 120.
- Each run prints the band and, for each subject loop:
  - its nine readings;
  - its distance from the idle's median, in bytes;
  - how many of its windows hold any byte under `run`;
  - for any such window, the functions under `run` by name (for diagnosis only).
- Report:
  - how many runs had an idle range above 0, and the largest such range;
  - for each subject loop, the most windows with bytes under `run` in any run, and its largest distance;
  - the rest's medians, least and most.
- If any subject loop has bytes under `run` in 3 or more windows of any run, it comes back to me before the commit.
- The runs take about 40 minutes; run nothing else heavy beside them.

**E8. What happens on a failure, decided now.**
- A subject that fails (bytes under `run` in 5 or more windows) is traced by E7's names to a function, and the allocation is removed, in the page's code or in the harness. That change comes back to me.
- Ruled out in advance: more unread windows, a narrower boundary (`step` or `update`), another statistic, a cap, re-running until it passes, or dropping a loop. Any of these would be a new mark, which is his Advisor's.

**E9. The headers must be true.**
- In `line-heap.test.mjs` three lines become false: `:10` ("each window's whole total"), `:12` ("written before the fix was read by it") and `:14` ("what it reads is the profiler's own"). Tell the true story:
  - The band rule came first.
  - The reading changed after the fix had been read by the old one (a false failure in 1 of 121 runs), and before the fix was read by the new one.
  - The idle's reading is the harness's own.
  - E4's two cases.
  - What it cannot see: bytes the engine leaves while no page frame is on the stack. A page frame outside `run` fails the test (E2).
- `line-heap.loops.mjs`: its header says what a window returns (the reading, the whole, the rest, and E2's bytes).
- REPO_MAP's line follows.
- STATUS names the flake and this ruling as the advisor agent's, not as his Advisor's decision. No board text in either.

**E10. What stands.**
- B1, B3, B6, B7 and C1 to C6.
- B4: the other hosts are read by whole totals with the large-object rule, as evidence only. The split may be printed beside them, never instead.

**(4) His Advisor**
- **This rests on your paraphrase.** I could not read HEAP-MARK: it is on the board, not in the repository or in `his-words/`.
- **In my reading the change is within the approved mark:**
  - the sentence, the statistic and the band's source (the idle's own windows) are unchanged;
  - B5 sends a flake to me, and B2 was my own condition;
  - it reads closer to the mark's words ("the update's window");
  - it is stricter.
- **What I cannot settle:** as paraphrased, HEAP-MARK puts the method before the subject is read, and that cannot be met to the letter here. Whether that makes it a new mark is his Advisor's call.
- **Hence the single hold (E5).** The fix's first reading by the split is the one step that cannot be undone, and there is enough other work meanwhile (the controls, step g, the bites, B4, the STATUS lines). Your plan to close h on no changed mark before he answers agrees with this.

---

**The addendum: Chromium**

**(i) The wording.** Your draft needs four fixes:
1. **"Once the engine has finished compiling"** names a cause nobody showed, and nobody can test it. State what was done instead: "after the update's first 20,000-call window on a kind of frame".
2. **"Right after the kind of frame changes"** is wider than the evidence:
   - The one-off was seen only in the first page loop after the warm stretch (wall top first: 21 launches) and at thin wall right after the mixed circle (2 of 6 launches).
   - It never appeared at a later change of kind in the same launch.
3. **"By the engine's own compiling"** misnames the bytes:
   - The profile names the page's own `update` (with `isNaN`, `get buffer` and `get byteLength`).
   - Tier-up is the likely reading, not a proven one: a one-second pause removed it (4 of 4), and so did 200,000 more calls (4 of 4). A longer warm stretch of other frames did not.
4. **The counts:**
   - `chrome-readings.md`'s "157 of the 162 windows" is wrong. The idle and the seven page loops have 144 windows in 6 launches: 138 read at the idle's level, 6 do not (4 of about 230 KB from the browser's reader-view check, and the 2 thin-wall one-offs). The planted loop's 18 windows are off the idle's level by design.
   - The probe also covers 7 of the 11 kinds of frame. It does not cover: he is down, the reach, the close aim, the held aim.

Suggested STATUS line:
> Chromium 158, headless, a scratch probe never committed (evidence only): step g's update left 121 to 1,018 bytes a call in every window (3 launches, 7 of the 11 kinds of frame). The fix reads at the idle's level (0.05 to 0.23 bytes a call) in 138 of 144 windows (6 launches). Of the other 6: 4 are about 230 KB each from the browser's own reader-view check, with no page function; 2 are one-offs in the first window after the update first met a kind of frame. Such one-offs reached 0 to 52,080 bytes over 21 launches, named by the page's `update`. They were gone after a one-second pause or 200,000 more calls (4 of 4 each), likely the engine's tier-up but not proven, and no later change of kind showed one. No committed check holds the line's allocation in Chromium; the Node heap test is the check of record.

**(ii) The Node heap test: the mark does not change.**
- A one-off of this kind lands in one window, so the median of 9 does not move. E7's per-window count and names will show one if it happens. No unread windows are added (E8).
- Correct one claim: "in 121 runs no page function left a sampled byte in a read window" is not shown. A breakdown was printed only for run 81's five failing loops; the other 1,326 loop readings printed none. E7 establishes it under the split. Do not write the claim.
- No more Chromium evidence is needed before h closes: condition 11's before and after are done, once the counts are corrected.
- Name in the summary what was not tested: fast back-and-forth between kinds of frame (where a recompile could repeat).

**(iii) Severity.**
- No defect in the page's code: the one-off is bounded in time and happens once, after the page first meets a kind of frame. At 60 frames a second that is at most about a second of frames, once.
- The draft's wording: Low, fixed by (i).
- The wrong window count: Medium. Correct it before it reaches STATUS or the summary.

---

**Your item-4 changes, each approved**
- **Rays of direction length 0.83, and his feet stepping along z:** approved. The cast takes a direction that is no unit vector (`cast.ts:15`, `:77`), so this is input the page's own code takes, and it makes the reach and the floor distance non-whole.
- **The "not aiming" check ("a turn that is a number"):** approved. The fixed turn was wrong: his turn follows the cursor there.
- **Readings written with `process.stdout.write`:** approved. I saw them printed in a passing run under plain `vitest run` (the client's `test` script, `packages/client/package.json:19`).
- **`fence.test.mjs`'s `line-heap` line:** approved. It errs strict (any file of the folder naming it fails, even in a comment), which is the fence's own style. Its tests pass.

**Findings**
- **High:** the committed test as ruled fails falsely about 1 run in 121 (run 81), so it would turn CI red in every lane.
  - Cause: whole totals (my B2) put the profiler's own roughly 800 bytes a window on both sides, and the range of 9 such windows is sometimes far too small (240 in run 81, median 616). My band ruling's arithmetic was too optimistic.
  - Fixed by E1 to E8; not yet fixed in the pushed 2526eeaf.
- **Medium:** the proposal assumed the idle reads 0 in every window. It does not always (1 of 20 runs). Settled by E4.
- **Medium:** with a band of 0 plus or minus 0, a matcher that stops finding `run` would pass every loop. Closed by E2 and E3.
- **Medium:** 120 runs cannot rule out a rate of 1 in 120. Fixed by E7.
- **Medium:** Chromium's "157 of 162" should be 138 of 144. Correct it before it is recorded.
- **Low:** "no page function in 121 runs" overstates what was printed. It is not recorded anywhere; keep it out.
- **Low:** the Chromium draft states a cause as fact and says "every change". Fixed by (i).
- **Low:** planted A's floor is a second number. Ruled acceptable in E3.
- **Low:** the brief's "one print change behind" is out of date: the worktree's test and the held copy are byte-equal.
- **Low:** "no function of the loop" in `band-method-2.md` is wording (see (1c)).

**Not checked by me**
- HEAP-MARK's own words (question 4 rests on your paraphrase).
- The fix, step g, the bites and the planted loops read by the split in the real script. Only the idle was read that way; the planted loops and a rare plant only in a stub with no page module.
- Breakdowns for the passing runs (they were never printed).
- CI on 2526eeaf (still running when I checked).
- The Chromium runs themselves (I read and recounted the files).

**Scratch files I wrote**
- `/tmp/claude-0/s/816022815228/scratchpad/bias.mjs`
- `/tmp/claude-0/s/816022815228/scratchpad/sum81.mjs`
- `/tmp/claude-0/s/816022815228/scratchpad/underrun-stub.mjs`
- `/tmp/claude-0/s/816022815228/scratchpad/underrun-stub2.mjs`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/advisor-idle/idle-split.mjs` (reads the idle only)

I wrote nothing in the tree, in `.gate/mut/` or in `.gate/notes/`.

**Decisions needed:** none.

**For Mustafa:** nothing.
