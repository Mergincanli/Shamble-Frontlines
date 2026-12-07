# Step h: the 360 runs (E7 of `advisor-ruling-h-flake.md`), the report

Run 2026-12-07, 10:00:18 to 10:39:02 UTC, alone on the machine (4 cores; nothing heavy beside): the committed heap
test (`packages/client/src/cast/line-heap.test.mjs` with `line-heap.loops.mjs`) of the worktree at fef8f2d2, as CI
runs the page's unit tests (`vitest run src/cast/line-heap.test.mjs`), 360 times one after another, stopping at a
failure (`heap-run-e7.sh`; the log: `heap2-fix-360.log`, 24,501 lines; read by `.gate/mut/heap2-runs-read.mjs` and
cross-checked by plain counts of the log's lines, independent of the reader). Node v22.23.5 (V8 12.4.254.21-node.57).

The six files' sha256, printed before the first run and after the last, equal; the two test files' are the frozen
ones: loops 84af2b37be66366acba11adf0815dda49bb1d0204fafb69df68fd81ca1ac7a08, test
20720aec0c9dbf5daf865c3603e26447766ef959d8f70ca78273db4f9d5bd6e9; cast.ts d29d92be…, f32.ts 985dca4f…,
line.ts 5c35970a…, rows.ts 714e7ebf… (whole in the log).

## Result
- **360 runs, 0 failed.** With the first reading before them (`heap2-fix-first.log`), CI's run on fef8f2d2
  (`ci-toolchain-fef8f2d2.log`, the test at its log line 3213: band 0 ± 0, every kind 0 of 9, 3.9 s) and the wider
  check's run: 363 readings of the fix by the ruled count, none failed.
- **Subject loops (11 kinds of frame, 9 windows, 360 runs: 35,640 windows): not one held a byte under its calls.**
  Per subject loop the most windows with a byte in any run: 0; the largest distance from the idle's median: 0. No
  subject loop had bytes under `run` in 3 windows or more of a run (E7's return condition): none had any.
- **The idle's range above 0: 6 runs of 360** (runs 106, 128, 170, 298, 305, 340), the largest 2,704 bytes. Each is
  one window of the idle's nine (window 3, 4 or 5 of the read ones) holding 952, 1,000, 1,080, 1,624, 1,712 or
  2,704 bytes, named by the idle's own functions (`step` at line-heap.loops.mjs:117 four times, `nothing` at :116
  twice). The idle's median was 0 in all 360. In those 6 runs every subject loop still read 0 in all 9 windows (66
  readings, each at 0.00 of the band's half-width).
- **The rest's medians** (the profile's bytes outside `run`), over 5,040 loop readings: least 592, most 1,104, the
  middle one 840 bytes a window.
- **Strays** (bytes outside `run` with a file of the page on their stack): none in any run (the test asserts it).
- **The planted loops:** A's median 5,416,936 to 5,454,800 bytes a window (271 to 273 bytes a call); B's 317,904 to
  330,848 (15.9 to 16.5 bytes a call). Outside the band in every run.
- The child's time: 4.8 to 7.7 s.

## Plain counts of the log's lines (no reader)
`of 9 windows hold a byte` 5,040 (360 × 14); ` 0 of 9` 4,314 (4,320 less the 6 idle readings); ` 9 of 9` 720 (the
planted loops); ` [1-8] of 9` 6, all the idle's; band lines 360; `RUN … exit 0` 360; `ALL 360 RUNS DONE`.

## What differs from the test's text
The test's header (frozen) names the idle's second case as "one idle window holds a one-off the engine left on the
idle's own step (840 bytes in 1 of the 20 runs read before this text)". The 360 runs show the same case in 6 runs
(1.7 %), with one-offs of 952 to 2,704 bytes: larger than the 840 seen before. Never two windows; never a subject.
In such a run the band is that wide: 2,704 bytes a window is 0.14 bytes a call.
