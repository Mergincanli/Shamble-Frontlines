# Step h: the heap, kind of frame by kind of frame (scratch readings, 7 December, 06:45 to 06:51 UTC)

Method: V8's sampling heap profiler (`samplingInterval: 64`, collected objects kept), a window of 20,000 calls of
`AimLine.update`, one kind of frame held steady in each loop (every frame asserted by its segment count); a window
unsampled first. Bytes a call.

## Node 22 under vitest (the draft of the committed test, `.gate/mut/line-heap.draft.test.mjs`)

**Every "passes" and "fails" in this note is read against a rejected mark** (the idle loop's reading + 8 bytes a
call, a reading being the smallest of at most 8 windows, read until one comes under the mark). The advisor agent
and his Advisor rejected that mark: it let 5 bytes a call through, and it reads until it passes. The numbers stay
as scratch readings; no verdict in the pull request rests on this note. The ruled mark is in `band-method.md`.

Pass mark then: the idle loop's reading + 8 bytes a call (a boxed number is 16); a reading is the smallest of its
windows, at most 8, read until one comes under the mark.

| what | the tree as built (g) | the half fix (`variant`, floats through scratch arrays) | the full fix (`variant4`) |
|---|---|---|---|
| the mixed circle | 422 | passes | passes |
| short at the thin wall (7 segments) | 507 | 39 | passes |
| short at the steep platform's side (7) | 559 | 51 | passes |
| the floor beyond the window (2) | 228 | passes | passes |
| a roof's slope (1) | 1,238 | 727 | passes |
| the cover wall's top (1) | 322 | passes | passes |
| not aiming (0) | passes | passes | passes |
| the control, 64 bytes planted | fails the mark, as it must | same | same (about 272) |
| the whole file | 7 of 9 fail, 57 s | 3 of 9 fail, 18 s | 9 of 9 pass, 2.0 to 2.3 s (5 runs); 3.9 to 5.3 s with 8 busy processes on the 4 cores (5 runs, all pass) |

The full fix's single windows read 0.04 to 0.07 bytes a call, or 1.5 to 5.5 in a window where the optimiser
installs code: single sampled objects of 15 to 68 KB, one to four a window, under `firstMet`, `shotPath`, `ownPose`
or `update` (and once, in the first window of all, the inspector's own buffers under `post`). They are per window,
not per call, and the reading takes the smallest window.

The half fix's roof read 16 bytes a call in an earlier order of the same loops and 727 in this one: what V8 inlines
depends on what ran before, which is why the helpers are written out (the full fix) and not left to inlining.

Later run (06:54 UTC), one kind more ("no aim held (no cursor on the map), the line along the facing he keeps",
2 segments), the same order otherwise: the full fix 10 of 10 in 2.2 s; the half fix 4 of 10 fail (thin wall 39,
steep side 52, roof 725, and now not aiming 144: the same loop passed before the new kind ran ahead of it); the
tree as built 8 of 10 fail (mixed 423, thin wall 571, steep side 622, floor beyond 260, roof 1,271, wall top 356,
no aim held 145, not aiming 160).

## Chromium 158 (the page's own bundle shape, `.gate/mut/chrome-probe-kinds/`), three windows each

| loop | the tree as built (g) | the full fix (`variant4`) |
|---|---|---|
| idle | 0.18, 0.13, 0.14 | 0.18, 0.16, 0.14 |
| the mixed circle | 292.62, 306.01, 294.81 | 0.08, 0.20, 0.11 |
| short at the thin wall | 369.17, 368.14, 369.97 | 0.33, 0.12, 0.12 |
| short at the steep platform's side | 395.04, 396.42, 396.35 | 0.11, 0.12, 0.13 |
| the floor beyond the window | 184.42, 183.51, 183.83 | 0.10, 0.09, 0.11 |
| a roof's slope | 892.03, 890.42, 888.52 | 0.09, 0.11, 0.13 |
| the cover wall's top | 255.51, 255.71, 254.63 | 0.08, 0.12, 0.10 |
| not aiming | 36.15, 36.25, 36.62 | 0.12, 0.14, 0.11 |
| the control, 64 bytes planted | 450.31, 450.72, 448.73 | 189.89, 189.52, 190.64 |

Frames by segments, both columns: mixed 110,927 of two and 29,073 of seven (all short); every steady loop 80,000
of its own count.

## The client package's suite with the full fix served in memory

369 of 371: the two that fail call `floorUnder` with its old arguments (`line.test.ts:103` and `:134`), to be
updated with it.
