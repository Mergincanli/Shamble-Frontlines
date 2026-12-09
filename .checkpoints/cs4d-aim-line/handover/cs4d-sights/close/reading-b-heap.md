# Reading (b), the heap test's run 36: what is shown and what is not (Builder V9, 8 December 2026)

**In one line:** in 1 of the fix pass's 60 runs, one kind of frame ("a wall's top") held bytes in 2 adjacent
windows of 9 (528 and 696); the kind passed by the mark as written, the reading is below the mark's return
condition, and it did not come again in CI's run or in 200 traced runs. Its cause is **not shown**. The idle's
one-offs of step h now have a companion event that is shown once.

## The two logs, window by window (`close/heap-windows.mjs`, one reader for both)
| runs | the idle's windows with a byte | the kinds' windows with a byte |
|---|---|---|
| step h's 360 (`step-h/heap2-fix-360.log`), 11 kinds, step h's bytes | 6 of 3,240: runs 106, 128, 170, 298, 305, 340; read window 3, 4 or 5; 952 to 2,704 bytes; named `step` four times, `nothing` twice | 0 of 35,640 |
| the fix pass's 60 (`close/heap-60.log`), 12 kinds, today's bytes | 0 of 540 | 2 of 6,480: both run 36, "a wall's top: the line alone"; read window 3, 528 bytes, named `(no name) line-heap.loops.mjs:168`; read window 4, 696 bytes, named `enterRamp cast.ts:187` |
| CI's one run on c83d2b87 (toolchain run 48151496950; `close/ci-toolchain-c83d2b87.log:3403-3464`) | 0 of 9 | 0 of 108 |

- `line-heap.loops.mjs:168` is that loop's frame check, `(line) => line.count === 1`: it compares two numbers and
  makes nothing. `cast.ts` is byte-equal to step h's (sha256 d29d92be…), so `enterRamp` is the code that read 0 in
  step h's 35,640 windows.
- Run 36's other 7 windows of that kind read 0; its median is 0; the idle's band was 0; the run passed. The new
  twelfth kind read 0 in 540 of 540 windows.

## The rules it is read against
- The test's own rule (`line-heap.test.mjs`, header): with the idle at 0 a kind passes only with 5 of its 9
  windows at exactly 0. Run 36: 7 of 9.
- Step h's ruling, E7 (`step-h/advisor-ruling-h-flake.md:117`): "If any subject loop has bytes under `run` in 3 or
  more windows of any run, it comes back to me before the commit." Run 36: 2 windows.
- E8 (`:121`): a subject fails with bytes in 5 or more windows; it is then traced, never re-run. No run failed.
- The same ruling, (ii) (`:169`): "A one-off of this kind lands in one window, so the median of 9 does not move.
  E7's per-window count and names will show one if it happens." Here one landed in two adjacent windows.
- The fix ruling's condition 4 (`close/advisor-fix-ruling.md:28-33`): 60 runs alone, zero failures. Met.

## What I ran (this container, alone on the machine, Node v22.23.5; 8 December, about 20:23 to 20:40 UTC)
200 runs of a diagnostic copy of the loops (`close/scratch/heap-diag.loops.mjs`, made by `heap-diag-make.mjs` from
the committed file by exact replacements; run by `heap-diag-run.mjs`; log `close/heap-diag-200.log`). The copy
differs from the committed loops in this only: its imports are written with their full paths, it prints a marker
line before each window and, for a window that holds bytes under `run`, each sample with its stack; the child runs
with `--trace-opt --trace-deopt` beside `--no-turbo-inlining`, unbuffered. It is evidence beside `heap-60.log`,
never in its place: it is not the committed test.
- The kinds: 0 of 21,600 windows held a byte. No line of the engine's trace fell in any kind's read window.
- The idle: 1 of 1,800 windows held bytes: run 173, read window 4, 1,808 bytes in 7 samples (88 to 704 bytes),
  every one under `run > step`.
- The engine's trace fell in a read window in 3 of the 200 runs (48, 122, 173), each time the same event, in the
  idle: the engine marks the harness's own `run` for its top tier in read window 2 ("hot and stable"), and
  finishes that build, with the on-stack replacement's, in read window 4 (once in 6). In run 173 the bytes stand in
  the very window where that build finished. In runs 48 and 122 the same event left no sampled byte.

## What that shows, and what it does not
- Shown, once: an idle one-off beside the engine finishing its build of `run` inside a read window. That fits step
  h's six (read windows 3 to 5, under `step` or `nothing`) and the ruling's "likely tier-up, not proven".
- Not shown: what left run 36's bytes. They have the same shape (adjacent windows, a few hundred bytes, under a
  function that makes nothing itself), but that run was not traced and 200 traced runs did not meet one in a kind
  of frame. I name no cause for it.
- Shown: it is not steady, not the new kind, and not a failure of the mark. Today's bytes: 60 runs by the test,
  CI's one, and 200 by the copy; one run of the 261 with a byte in a kind of frame.

## What it changes
- STATUS's heap sentence: "never two windows and never a kind of frame" and "0 bytes under its calls in every
  window of every kind of frame" are true of step h's 360 runs and of nothing later. The fix pass's 60 runs are told
  as they read: no run failed; 2 of 6,480 windows of the 12 kinds held bytes, one kind in one run, its median 0.
- The pull request's "Risks and not verified" takes one line: the cause of run 36's two windows is not shown; a
  kind with bytes in 3 windows of one run comes back to the advisor agent, as before.
- My proposal to the advisor agent: not a finding. No defect is shown, the mark held as it was written before the
  reading, and the record says what was read.
