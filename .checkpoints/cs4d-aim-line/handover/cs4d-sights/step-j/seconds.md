# Step j: CI's seconds (J5) and CI's allocation reading (J4)

Written 2026-12-07 about 12:40 UTC. Outside git. Every number is read from a CI `toolchain` log saved beside this
file (`ci-toolchain-<commit>.log`), per test by `ci-seconds.mjs <base log> <head log>`.

## J5: the seconds, as run (his 16 minute stop on the browser tests is read raw, on the run itself)

The step's head is 73c834d5 (the three code commits 90b5921c, 333bdb79, 2dfa09af and the card). The base is step h's
close, 2539ab25. The head's run happens to stand at the base's pace: the 76 Chromium tests both runs hold took
541.1 s at the base and 541.9 s at the head (pace 1.002).

| | step h's close, 2539ab25 | step j's head, 73c834d5 |
|---|---|---|
| Chromium, tests and Playwright's total | 76 passed (9.1 m) | 80 passed (9.4 m) |
| Chromium, sum of the tests' own seconds | 541.1 s | 551.2 s |
| Firefox, tests and total | 6 passed (31.3 s) | 8 passed (26.4 s) |
| Firefox, sum of the tests' own seconds | 12.8 s | 15.9 s (the 6 both hold: 14.9 s, pace 1.163) |

Each new test, as run on 73c834d5:

| test | Chromium | Firefox |
|---|---|---|
| `rules/sights.spec.ts`, the simulation's side (the test-only module) | 0.4 s | 0.5 s |
| `rules/sights.spec.ts`, the page's copy | 0.3 s | 0.4 s |
| `skeleton/sights.spec.ts`, the line only while he aims | 5.5 s | not run there |
| `skeleton/sights.spec.ts`, his figure at the page's own turn (with the guard) | 3.1 s | not run there |
| `paced/paced.spec.ts`, the first run with the sights' case (was 14.2 s) | 15.8 s, so 1.6 s more | not run there |

So j costs 9.3 s of new tests and 1.6 s on the paced run in Chromium: **10.9 s as run**, against the 60 s line the
advisor agent set for coming back; and **1.0 s in Firefox** (0.9 s by the two rows above; the script rounds each).
The skeleton and paced specs run in Chromium only: the `firefox` project takes `rules/` and `replay/` alone.

The earlier run of the step's second commit, 333bdb79 (before the guard), ran on a slower runner: pace 1.146 on the
76 shared tests (541.1 to 620.3 s; `aim-posts.spec.ts`, which j does not touch, 50.8 to 66.0 s), Chromium 80 passed
(10.6 m), the line test 7.3 s, the page's-turn test 3.3 s, the paced first run 16.4 s. It is not j's number: the guard
came after it, and its pace is the runner's.

**Not measured:** the raw Chromium total on a head that holds main's tests as well as j's (main's economy scene and
level tool specs joined after this branch's base). The first run on a merged head gives it; his 16 minutes are read
on that run.

## J4: CI's reading of the hand-off code's allocation (`skeleton/allocation.spec.ts`)

What it is: bytes sampled under the page's `frame`, `follow` and `blockArrived` in an 8 second window, walking, the
right button held from second 2 to second 6. It sums by those names, so it **cannot see the casts or the line**: the
Node heap test (step h) is the check of record for those. The limit per frame is 322 and 8 for each block of a frame
(`allocation.spec.ts:166`), so it moves with how fast the runner draws.

| commit | bytes a frame | of it in the key diagram, whole window | bytes a block | frames in the window | blocks | limit a frame | room |
|---|---|---|---|---|---|---|---|
| 38b4a39 (the plan's "before", as the plan gives it) | 273 | not recorded | 692 | not recorded | not recorded | | |
| 2539ab25, step h's close | 317 | 80 | 729 | 64 in 8,305 ms | 247 | 352.9 | 35.9 |
| 90b5921c, j's rule spec | 304 | 0 | 706 | 61 in 8,293 ms | 247 | 354.4 | 50.4 |
| 333bdb79, j's readers and tests | 325 | 224 | 687 | 46 in 8,294 ms | 247 | 365.0 | 40.0 |
| 73c834d5, j's head | 300 | 80 | 713 | 61 in 8,256 ms | 246 | 354.3 | 54.3 |

Read plainly: the three readings on j's commits (304, 325, 300) lie on both sides of step h's (317); the two readers
show no rise that a single run can tell from the runner's own spread. The limit held in every run. ALLOC-FLAKE (the
one failure in CI on another lane's head, 380.4 against 354.4 at 61 frames) is not seen here; its fix is the small
pull request after the aim line.
