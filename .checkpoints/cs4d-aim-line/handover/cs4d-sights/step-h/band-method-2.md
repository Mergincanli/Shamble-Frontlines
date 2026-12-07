# Step h: the heap test's flake, and a proposal for what a window's reading is (written 2026-12-07, about 09:10 UTC)

Written before the fix, or any tree, has been read by the proposed reading. Nothing below was tried first.

## What happened (the committed test as ruled: band-method.md, B1 to B7)

- On step g as committed the test fails by its band in all 11 kinds of frame (heap-g-as-committed-2.log).
- Bites (a) to (g) each fail it by the band (heap-bites.txt). Only then was the fix read.
- The fix: first reading passes (heap-fix-first.log); 20 runs, 0 failed, largest share of the half-width 0.61
  (heap-fix-20.log); 100 more runs, **1 failed: run 81** (heap-fix-100.log). 1 failure in 121 runs.
- Over the 100 runs: the idle's range (the band's half-width) lay between 240 and 2,888 bytes a window; of 1,100
  subject readings half were under 0.12 of the half-width, nine in ten under 0.32, 99 in 100 under 0.63; 26 were
  over 0.5 and 8 over 0.75.
- Run 81: the idle's nine windows were 1064 1088 960 1200 1024 1072 1128 1112 1024 (median 1072, range 240, the
  tightest and the highest of the 100 runs). Five subject loops lay outside, all **below** the idle: medians 720,
  760, 784, 808 and 720 (1.47, 1.30, 1.20, 1.10, 1.47 of the half-width). Planted A 22,666 and planted B 1,353
  half-widths outside.
- What left those bytes, as the failure lists it for each of the five loops (the functions with any bytes over the
  loop's nine windows; the list takes up to six and found five): `post node:inspector:118`, `delete :0`,
  `wrappedFn errors:535`, `#onMessage node:inspector:87`, `post line-heap.loops.mjs:155`. No function of the page's
  modules and no function of the loop is among them: in those five loops, over 180,000 calls each, the page's code
  left no sampled byte. What the windows hold, on both sides, is what starting and stopping the profiler leaves
  (about 500 to 1,300 bytes a window), and the band compares that with itself.

So the flake is the mark's, not the fix's: nine idle windows give a range that is sometimes far too small for the
profiler's own spread, and the subject's windows hold nothing but that spread.

## The proposal: the same mark, on a reading that leaves the profiler's own bytes out

- **A window's reading** becomes the bytes the loop's own calls left: in the window's profile, the total of every
  node at or below a frame of the loops script's `run` function (the function that calls the loop's step 20,000
  times). What lies outside it is what `read` itself does around the calls: the two commands to the profiler and
  their answers. Both parts are node sizes of the same profile tree, one accounting (B2's concern): the whole total
  is the sum of the two, and the script prints both for every window.
- **The mark is unchanged in its words:** a loop passes when the median of its nine windows lies within the idle
  loop's median plus or minus the idle loop's own range; planted A must lie 100 ranges or more outside, planted B
  outside. No other number. The idle loop still runs the same harness around a call that does nothing.
- **What I expect, before any reading:** the idle's nine readings are all 0 (its step leaves nothing), so the band
  is 0 plus or minus 0 and a subject passes only when its median is exactly 0; the fix reads 0 in every window;
  planted A reads about 5.44 million and planted B about 0.32 million a window, as now (their bytes are left under
  `run`); step g and each bite read what they read now less about 800 bytes a window. If the idle does not read 0
  in every window, the band takes the width the idle shows, by the same rule.
- With a range of 0 the planted-A rule ("100 ranges or more") asks nothing; so planted A is also held to its own
  floor by construction: at least 64 bytes a call, that is `64 * CALLS` a window (the array's bytes alone; no
  measured number).
- **What it is not:** a wider band (it is narrower: 0 where it was 240 to 2,888), a set-aside of large objects, or
  a number picked from the fix's readings.
- **What it cannot see** (new, to be said in the header): bytes the engine leaves while no frame of `run` is on the
  stack. The page's code runs only under `run`, so a float it boxes is under `run`.

## Evidence the change would need, in this order

1. The idle, planted A and planted B read by it (the controls first; the fix unread).
2. Step g as committed: fails, all 11 kinds of frame (alone, about 8 minutes).
3. Bites (a) to (g) again, each must fail (about 2.5 minutes in all; (a) takes 104 s).
4. Only then the fix: 20 runs and 100 more, zero failures; the exact bytes that are committed.

## The other ways, for the ruling

- (b) keep whole totals and take the band from more idle windows (27 or 45): still the idle's own range, but its
  expected width grows with the count, which reads as widening, and the comparison stays noise against noise.
- (c) keep the test as ruled and accept about 1 failure in 120 runs: a flaky check in every lane's CI.
- (d) no committed heap test, the readings as summary evidence only: loses the check of record (condition 11).
My pick: the proposal above. The mark is his Advisor's (HEAP-MARK): after the ruling it goes to the board.

## After the ruling (2026-12-07, about 09:35 UTC)

- The advisor agent ruled APPROVE with conditions E1 to E10 (`advisor-ruling-h-flake.md`, word for word). The
  mark is his Advisor's: he was asked (the board add-on is active) and the build below follows his answer too.
  The order, for the advisor agent's H1 (`advisor-ruling-h-e7.md`): his Advisor's answer came at 09:26:03 UTC and
  his second answer, after he had been told what could not be met to the letter, at 09:48:46 UTC; neither calls
  the reading a new mark, and the second says to go on. The fix's first reading by the new count ended at
  09:51:01 UTC (`heap2-fix-first.log`'s own time), after both.
  The runs of the fix are fixed beforehand: 360 in all (E7); one failure anywhere: stop and ask.
- Built whole by E1 to E4 and E9, held outside every tree in `.gate/mut/heap-held-2/` and frozen before the fix
  was read by it (sha256):
  - `line-heap.loops.mjs` 84af2b37be66366acba11adf0815dda49bb1d0204fafb69df68fd81ca1ac7a08
  - `line-heap.test.mjs` 20720aec0c9dbf5daf865c3603e26447766ef959d8f70ca78273db4f9d5bd6e9
- The controls alone, 3 runs (`controls-1..3.json`; `.gate/mut/loops-controls.mjs`: the held script with the
  subject loops run but not read): the idle reads 0 under its calls in all 27 windows (its rest 312 to 1,160 a
  window, medians 720 to 864); planted A 5.42 to 5.46 million a window (medians 5,432,136 to 5,438,032), planted B
  0.316 to 0.333 million (medians 320,944 to 325,216); the stray 0 in all 81 windows; the whole equals the reading
  plus the rest in every window. As written above before any reading.
- The one point that cannot be met to the letter: the fix was read 121 times by the old reading before this one
  was written, and run 81's five lists already showed five of its loops with no byte under `run`.
