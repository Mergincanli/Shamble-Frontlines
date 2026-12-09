# The heap files in the fix pass: written, run red on the old line.ts, frozen, then the fix read (condition 6)

7 December 2026, about 14:22 UTC. The order the advisor agent's ruling sets (`advisor-fix-ruling.md`, condition 6).

## 1. What changed in the two files (the diff against 4be2b41a is shown in the review brief of the fix)
- `line-heap.loops.mjs`: the import from cast.ts gains `AIM_GROUND` and `aimPoint`; `loopOf`'s one call of
  `line.update` gains the call's number as its post; one new function `resting` and one new entry in `LOOPS`, after
  "an aim inside the close aim: the facing he keeps": "at rest, the cursor by his feet and the server caught up:
  the server's facing, taken every call". Not touched: the idle, `run`, `read`, `split`, `sizeOf`, the profiler's
  commands, the counts (`CALLS`, `WINDOWS`, `UNREAD`, `SAMPLE_EVERY`), the two planted loops.
- `line-heap.test.mjs`: `KINDS` holds 9 subjects with no short frame where it held 8; the header's sentence on the
  idle's second case takes the counted numbers ("840 bytes in 1 of the 20 runs read before this text; 952 to 2,704
  bytes in 6 of the 360 runs read on step h's bytes", from `step-h/e7-report.md:21-22`), re-wrapped. Not touched:
  the band, the mark, the planted loops' rules, the stray check, the child's flags.
- The new loop: a soldier who stands at (10.03, 0, 16.07), both blocks the same place; 256 rays that all come down
  in one centimetre by his feet (the aim the copy gives for them, taken once at setup, is the aim both blocks hold);
  two blocks that differ in his facing alone, (0.6, 0.8) and (0.8, -0.6), in turn by the call's number; the frame
  check: `turn` is that call's block's turn, and a line is drawn. Numbers off the whole ones, as the other loops'.

## 2. The red run, on the old line.ts (sha256 5c35970a...9b8693b, as pushed in 4be2b41a)
`node --no-turbo-inlining packages/client/src/cast/line-heap.loops.mjs`, each loop's wrong frames of 180,000 calls:

    idle            0 | the mixed circle 0 | short at the thin wall 0 | short at the steep platform's side 0
    the floor beyond the window 0 | a point on a ramp 0 | a wall's top 0 | no aim yet, down an open lane 0
    an aim inside the close aim: the facing he keeps 0
    at rest, the cursor by his feet and the server caught up: 90,000 wrong of 180,000   <- the new loop, every second call
    a ray that aims at nothing 0 | he is down 0 | not aiming 0 | planted A 0 | planted B 0
    every subject's median 0 bytes; planted A 5,429,944; planted B 325,856; 6,641 ms

The committed test on the same bytes: `× warm, the aim line's update leaves nothing on the heap, in every kind of
frame`, at its check that every call's frame was of its loop's kind (`[name, lengths, sums, calls, wrong]`).
So the new loop fails when the page does not take the server's facing: it is no loop that passes by doing nothing.

## 3. Frozen, before the fix is read (sha256)
    a27f472226abd151e3ac02da5886fd29363a2bd5449304c69b1b0eb9d8ebbc78  packages/client/src/cast/line-heap.loops.mjs
    23f5f2d8b93bb8fa51aa147b7ed6f8f8b4e655afa289c8609c0b0263dcb74373  packages/client/src/cast/line-heap.test.mjs
Step h's: 84af2b37...ca1ac7a08 (loops) and 20720aec...9d5bd6e9 (test).
Unchanged by the fix pass, equal to `step-h/e7-report.md`:
    d29d92be238fe4f91bdedcfd5ac06a9403ccb36ac3a1a788a8c147363c9f0c5e  packages/client/src/cast/cast.ts
    985dca4f8a93b780d5ba02812888e86985ab758ac8d5ccb809f9443f18dfd309  packages/client/src/cast/f32.ts
