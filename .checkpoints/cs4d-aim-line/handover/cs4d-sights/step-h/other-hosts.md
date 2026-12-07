# Step h: the other hosts, before and after (B4, conditions 2 and 11; evidence only, never the mark)

Written 2026-12-07 from about 09:25 UTC. The loops are the heap test's own (`line-heap.loops.mjs` as held, the final
inputs), word for word, in two variants made by `.gate/mut/make-loose-loops.mjs`: without the stop that asks for
the engine's inlining to be off, importing the page's modules from step g's tree (3d64875f) or from the worktree
(the fix). Windows of 20,000 calls, 9 read per loop after 2 unread, the whole profile's total, nothing set aside.
Read by `.gate/mut/loops-read.mjs` against the idle's band exactly as the committed test reads (the idle's median
plus or minus its range). Node v22.23.5. Chromium: `chrome-readings.md`.

## After (the fix)
| host | runs | idle, bytes a call | the 11 kinds of frame, medians, bytes a call | farthest loop, share of the band | planted A / B, bytes a call |
|---|---|---|---|---|---|
| plain Node as it ships (`node-plain-fix-1..3.json`) | 3 | 0.039 to 0.044 | 0.034 to 0.050 | 0.33 | 272 / 16 |
| under the test runner (`vitest-fix-1..3.txt`) | 3 | 0.041 to 0.043 | 0.032 to 0.050 | 0.41 | 272 / 16 |
| plain Node, inlining off (the committed test: `heap-fix-first.log`, `-20.log`, `-100.log`) | 121 | 0.04 to 0.06 | at the idle's level | 0.61 in the first 21 runs; 1 run of the 100 after failed (the flake) | 272 / 16 |
| Chromium 158 (`chrome-readings.md`) | 6 launches | 0.12 to 0.19 | 0.05 to 0.23 in 138 of 144 windows (the idle and the seven page loops; corrected by the advisor agent's recount) | not judged by the band | 189 to 191 (its planted loop) |

No subject loop outside the band in any of the 3 + 3 runs of plain Node and the test runner. The test runner's
per-window constant of about 50 KB (the first ruling's Low) is not seen with these loops: its idle reads 504 to
1,192 bytes a window of 20,000 calls.

## Before (step g as committed)
| host | runs | idle, bytes a call | the 9 kinds that aim, medians, bytes a call | he is down, not aiming | loops outside the band |
|---|---|---|---|---|---|
| plain Node as it ships (`node-plain-g-1..3.json`) | 3 | 0.040 to 0.046 | 438 to 1,586 | 40 to 218 | 11 of 11 in each run |
| under the test runner (`vitest-g-1..3.txt`) | 3 | 0.042 to 0.047 | 259 to 1,479 | 113 to 291 | 11 of 11 in each run |
| plain Node, inlining off (the committed test on step g) | see the run by the ruled reading | | | | 11 of 11 |
| Chromium 158 (`chrome-readings.md`; 7 of the 11 kinds) | 3 launches | 0.13 to 0.21 | 267 to 1,018 | not aiming 121 to 122 | not judged by the band |

The same step g reads differently from run to run in plain Node and under the test runner (he is down: 40 in one
run, 218 in two; 113 in one, 291 in two): what the engine builds into a caller changes with the run, which is why
the committed test turns the engine's inlining off.
