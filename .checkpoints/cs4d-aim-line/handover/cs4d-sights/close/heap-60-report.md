# The fix pass's 60 runs of the committed heap test, on the new bytes (7 December, 14:31:55 to 14:38:52 UTC)

Run: `node .gate/notes/cs4d-sights/close/heap-60.mjs 60 > close/heap-60.log`, alone on the machine (no cargo, vitest,
build or browser beside it); each run is `vitest run src/cast/line-heap.test.mjs` from the page's package, as CI runs
it. Read with `close/heap-60-read.mjs`.

- **Result: 60 runs, 60 passed, 0 failed** (every exit 0, every "Tests 1 passed"). Node v22.23.5, V8 12.4.254.21-node.57.
- Loops a run: 15 (the idle, 12 subject kinds, planted A and B). Step h had 11 subject kinds; the twelfth is
  "at rest, the cursor by his feet and the server caught up: the server's facing, taken every call".
- The band: "the idle's median 0, plus or minus its range 0" in all 60 runs. The idle: 60 readings, 0 windows hold a
  byte.
- The 12 kinds: 60 readings each, 9 windows a reading, 6,480 windows. 6,478 hold no byte under the calls. 2 hold one,
  both in run 36, both in "a wall's top: the line alone" (528 and 696 bytes; that reading's median 0, so the run
  passed by the test's own rule). Named in the log (lines 2622-2626): window 3, 528 bytes, "(no name)
  line-heap.loops.mjs:168"; window 4, 696 bytes, "enterRamp cast.ts:187". NOT the same as step h's strays: those
  were in the idle only (952 to 2,704 bytes in 6 of 360 runs, "never two windows and never a kind of frame", as
  STATUS says); here two windows of a kind of frame hold bytes, one under a function of the page. Not yet traced
  (the seat move stopped here, 7 December): the next seat reads it against step h's 360-run log before STATUS's
  heap sentence is written. It is not the new kind.
- The new kind ("at rest…"): 60 readings, 540 windows, 0 hold a byte, largest value 0. Its own frame check (the
  facing is the server's on every call, the line drawn) never counted a miss, or the run would have failed.
- The planted two: A's medians 5,426,296 to 5,453,008 bytes a window (60 of 60, 9 of 9 windows each); B's 319,632 to
  330,560 (60 of 60).
- The rest (the harness's own bytes, outside the calls): medians 608 to 1,080 bytes, median 840 (900 readings).
  "whole = under + rest" holds in 900 of 900 readings.
- The child's time: 5,126 to 8,607 ms, median 6,494.
- Red first: the new loop on step h's `line.ts` fails its frame check (`close/heap-red-and-freeze.md`).

The six heap files after the fix (sha256):

- `packages/client/src/cast/line.ts` b2acde6cea3ca2ff4a72e775716646d995c0183dd780b0ef4efba82d71b26b6d (step h: 5c35970a…)
- `packages/client/src/soldier/rows.ts` 489c1fbc76282d036dd962135bd67838d86cee5752ba3c7d06259b0f56978d01 (step h: 714e7ebf…)
- `packages/client/src/cast/line-heap.loops.mjs` a27f472226abd151e3ac02da5886fd29363a2bd5449304c69b1b0eb9d8ebbc78 (step h: 84af2b37…)
- `packages/client/src/cast/line-heap.test.mjs` 23f5f2d8b93bb8fa51aa147b7ed6f8f8b4e655afa289c8609c0b0263dcb74373 (step h: 20720aec…)
- `packages/client/src/cast/cast.ts` d29d92be238fe4f91bdedcfd5ac06a9403ccb36ac3a1a788a8c147363c9f0c5e (unchanged)
- `packages/client/src/cast/f32.ts` 985dca4f8a93b780d5ba02812888e86985ab758ac8d5ccb809f9443f18dfd309 (unchanged)

Not done here: CI's one run on the head (it comes with the push), and Firefox.
