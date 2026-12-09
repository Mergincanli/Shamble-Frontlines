# The aim line (change-set 4d, second pull request): the one review pass at its close

Written 2026-12-07 by lane 1's builder. Outside git. Read this whole, then review. You review; you edit no source.

## What you are reviewing
- Repository: Shamble Frontlines v2. Worktree, read it in place: `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line`
  (local branch `v8-cs4d-aim-line`; the remote branch is `claude/brave-cray-s4ba3l`).
- The head: `4be2b41ae530473d976a614f4cb28bd730c30751` (step k, docs only, on top of the merge 08a241bc that took main ddf117cf in).
- The diff of the pull request: `git diff ddf117cf23104aa50349c7e18bdbe85d50ab2700 4be2b41ae530473d976a614f4cb28bd730c30751` (ddf117cf is the main
  that was taken in, so this is exactly what the pull request adds to main). About 9,900 added lines in 86 files;
  6,465 counted lines of code and tests under `crates/` and `packages/` (vectors and recordings are not counted).
  Run git yourself as its own command from the worktree's root (never `git -C`, never after another program in one
  command line).
- One review pass, one scale. Critical: breaks security, data, the guard or main. High: a wrong result or rule a
  player, Mustafa or a session would hit; his words misquoted or a decision of his recorded wrongly; evidence that
  does not hold. Medium: a real defect with a workaround or a small reach. Low: polish, wording, a nit. There is one
  fix pass, for Critical and High (in the Rust core and the netcode a Medium that is a real defect rides along).
  There is no second round: say everything now, each finding with its file and line and what you ran or read.
- Your verdict: APPROVE or REVISE, then the findings by severity, each with an id of your own.

## What the pull request is (his SIGHTS-CUT (a); the plan: `plan-4d.md` revision 11 and `plan-delta-aim.md` revision 8)
His aim line from the gun's tip while he aims. The simulation gains the shot's geometry (`crates/sim/src/shot.rs`),
the aim's lift and facing rule as one call (`aim.rs`), the close aim (inside 0.3 m he keeps his facing:
`aim_dead_zone_m`, a row under `content/source/`, the movement table at version 4), and a window wall in the test
scene. The page draws the line every frame from a TypeScript copy of the simulation's cast
(`packages/client/src/cast/`), held bit for bit by one committed text of 2,198 cases
(`crates/devtools/vectors/sights-cases.txt`) that the simulation answers natively and in WebAssembly and that the
copy answers under Node and in both browsers' engines. The page turns its own soldier's figure from its own aim
between ticks. The three recordings are frozen again. ADR 0004 parts 7 and 10 and two reasons in ADR 0001 gain
sentences; ten of his answers are entered in DECISIONS by script.

The steps and their commits (all on the branch; `git log --oneline ddf117cf..4be2b41ae530473d976a614f4cb28bd730c30751` shows them):
a1 fc1d5df0 and a2 cc36684b (docs, his answers, the ADR sentences) · b 81031af2 (the stand-in's gun bar) ·
c a69c3d06 (`shot.rs`, `aim.rs`) · d bbe70daa (the window wall, the named casts) · c2 bc6dc481 (the close aim, the
recordings) · e 40c6f910 and 5f89a34b (the committed cases, the model and its four wrong variants) · f 29db0a40 (the
page's copy) · g 3d64875f (the line on the page) · h f8793314 to 2539ab25 (the copy written again so that it
allocates nothing, and the Node heap test that holds it) · j 90b5921c, 333bdb79, 2dfa09af (the browser specs) ·
08a241bc (main taken in) · k (docs).

**The fullest account is STATUS's row for this pull request:** `docs/STATUS.md`, the row under "In flight" that
starts "| (not yet opened) | 4d's second pull request, the aim line". It names every step, each test, what is not
tested, the open Mediums and Lows, and the numbers. REPO_MAP's rows name each file. Check them against the code:
the code is the source of truth, and a claim there that the code does not bear out is a finding.

## Step h, named on purpose
h found that step f's copy and step g's line boxed numbers in every frame, wrote the copy again (`cast.ts`,
`f32.ts`, `line.ts`, `soldier/rows.ts`) and added a heap test (`cast/line-heap.test.mjs`, `line-heap.loops.mjs`).
The test's pass mark changed once after a failure, and STATUS tells that whole ("how the mark came to be, told
whole"): the band's rule was written before any reading of the fix; by whole-window totals the fix passed 120 runs
and failed 1; the advisor agent then ruled that a window's reading is the bytes under the loops script's `run`; the
two files were frozen and hashed before the fix was read by that count; 360 runs after, none failed. The advisor
agent's five rulings on h and the reports are in `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/step-h/`
(`advisor-ruling-h.md`, `-h-band.md`, `-h-c.md`, `-h-e7.md`, `-h-flake.md`, `e7-report.md`, `band-method-2.md`).
Judge the method and the evidence yourself; the rulings are context, not a verdict you owe.
What was built after those rulings and so has had no ruling's look: the `odd-angle` facing case (2,198 cases, 24
facings), step h's docs lines, and all of step j: the two development-only readers (`Picture.drawnOwnTurn`,
`Picture.drawnSegments`, `Soldiers.drawnTurn`, two report rows), `holdRay` in the specs' `report.ts`, the rule spec
`packages/e2e/tests/rules/sights.spec.ts`, two tests in `skeleton/sights.spec.ts`, the paced replay's first run,
and a guard on the page's-turn test (2dfa09af; the advisor agent approved the guard:
`step-j/advisor-j-guard.md`).

## Evidence you can read instead of running
- CI (jobs `gate`, `smoke`, `toolchain`) green on 73c834d5, step j's head; its `toolchain` log:
  `.gate/notes/cs4d-sights/step-j/ci-toolchain-73c834d5.log` (Chromium 80 tests in 9.4 minutes, Firefox 8 in 26.4 s).
- CI green on the merge 08a241bcffbc01d7c869d13b32d29a3ab6505604, all three jobs (`toolchain` ended 13:06 UTC, 19
  minutes): `.gate/notes/cs4d-sights/main-in-2/ci-toolchain-08a241bc.log`: Chromium 99 tests passed in 10.1 minutes
  (main's newer tests are 47.2 s of it), Firefox 8 passed in 26.8 s, the allocation spec read 305 bytes a frame and
  686 a block over 64 frames (limit about 352.8).
- CI on the head 4be2b41a (docs and the card on top of that merge): `gate` and `smoke` green at 13:08 UTC;
  `toolchain` was running when this pass started. `step-j/seconds.md` has the seconds and the allocation readings.
- Local checks on the merged tree, everything but Firefox: `.gate/notes/cs4d-sights/main-in-2/local-checks-all.log`
  (98 of 99 Chromium tests pass; the one failure is `allocation.spec.ts:146`, which refuses by name a machine that
  draws faster than its limit was measured for: this container always has; CI is where it runs).
- The bites (planted changes that must each fail a test): `step-j/bites.md`, `step-h/heap-bites.txt`, `step-g/bites/`,
  and each earlier step's folder under `.gate/notes/cs4d-sights/`.
- The earlier reads of the plan by your seat, where there is one: `rust-reviewer-read-4d.md`,
  `engine-architect-read-4d.md` in `.gate/notes/cs4d-sights/`.

## Already recorded: do not re-file these unless you disagree with their severity or their wording
- Medium, closed by slopes: six `f32` steps of the copy can each be taken out and no committed case fails
  (`cast.ts:141`, `:200`, `:269`, `:420`, `:255`, `:350`); a one-off proof outside git sees each.
- ALLOC-FLAKE (Medium, open): `allocation.spec.ts:166` failed once in CI on another lane's head; its fix is a small
  pull request after this one. CI holds the line's allocation in Node only; no committed check holds it in a browser.
- Low: for an aim between 0.3 m and the gun tip's 0.9 m the line runs back from the tip to the aimed point.
- The production scan does not hold the two readers' names. Bite (e) and the import map ran in Chromium only on the
  build machine; CI's Firefox run of the rule spec is green.
- His defaults for his veto (the line's end, the mark, the length, the red, the dot, drawn over the scene) are his
  Brave check's, not a reviewer's.
- Known and not asked (the plan's section 6): while he moves, the line is worked out from where he is drawn and a
  shot will leave from where the server has him, up to 0.35 m apart: the lag stop's.

## If you run something
Reading is enough for most of this. If you must run, keep it small and name what you ran. A cargo run takes its own
target folder (`CARGO_TARGET_DIR=/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/target-<your seat>`), so
that three reviewers do not wait on one lock. Do not run the browser suite or the 360-run heap loop: they ran, and
the machine is shared. Write nothing into the tree. Your notes file, by its full path, is in your prompt.
