# Card: change-set 4d, second pull request, "the aim line" (lane 1: Builder V8, the seat taken over from Builder V7)
_Overwritten, never appended. Written 2026-12-06 about 20:45 UTC (21:45 Amsterdam), in a commit that holds only it._
## State: a1, a2, b, c pushed. Step d is built locally and HELD (not committed): WINDOW-PINS is with his Advisor
His seat-in block of 6 December (saved by script: `his-words/mustafa-2026-12-06-for-builder-v8.md`): his go for c.
This chat runs the first rating's model (c, d, c2, e, f, then the second-rated steps); a1, a2 and b were built on
the second rating's model at max. The board add-on is active.
## Goal: 4d's second of three pull requests (his SIGHTS-CUT (a)), plan step 3: his aim line from the gun's tip
while he aims, cast every frame on the page by a TypeScript copy of the simulation's cast held bit for bit by a
committed vector (CAST-COPY (a)); his figure turned by the page; `shot.rs`; the window wall and his must-fix
(AIM-THROUGH (a)); ADR 0004's two sentences; the close aim, 0.3 m (AIM-CLOSE-WHERE (b)); the upright mark and red
where the shot stops short (his aim reference of 4 December). Stop line 8,400 counted lines (`count-4c.mjs`).
## Branch: `claude/brave-cray-s4ba3l` (V8's worktree `.gate/cs4d-aim-line`, local branch `v8-cs4d-aim-line`)
It starts at c1e67fda, Builder V7's SEAT-OUT commit on `claude/hopeful-darwin-bjki28` (never pushed again). Push by
hand, `git push origin <full sha>:claude/brave-cray-s4ba3l`, after `secret-scan.mjs`; never forced, never an amend,
and not while a needed `toolchain` run is going (a new push cancels it; a run takes about 20 minutes).
## Last pushed code: step c, a69c3d06 (main ba4be1f0 in at 455954f2: the count's base). If main moves again: tell
his Advisor first, no second merge without its word.
## Done (`.gate/notes/X`: the worktree's notes, outside git; in git last at c1e67fda's `handover/` folder)
- The delta: `.gate/notes/cs4d-sights/plan-delta-aim.md`, revision 8, against `plan-4d.md` revision 11; the advisor
  agent's verdicts written in (APPROVE: `advisor-recheck.md`; a2's scope: `a2/advisor-a2-scope.md`).
- a1 (fc1d5df0), a2 (cc36684b), b (81031af2), c (a69c3d06: its message names the ruling on its twelve open
  points, `step-c/advisor-step-c-gaps.md`; nothing goes back before e). Slopes' delta: revision 3, APPROVE on 9.
  The allocation spec's pace guard reads about 1.55 (limit 2.5) here with and without my changes: CI judges it.
## Step d, as built here (rebuild it from these lines if the worktree is lost)
- `content/maps/test-scene.json`, four boxes appended, the file written again as sorted JSON with 2 spaces:
  `yard_window_left` [64,0,13]-[65.5,2.5,13.2], `_right` [66.5,0,13]-[68,2.5,13.2], `_sill` [65.5,0,13]-
  [66.5,0.9,13.2], `_lintel` [65.5,2.1,13]-[66.5,2.5,13.2]. 27 shapes: 21 boxes, 6 ramps.
- Mine, following: `content-worlds.txt` by its writer (`SHAMBLE_WRITE_WORLD=1`: shapes 27 depth 9 tree
  2555e25e2f7922cd), `content-map.test.mjs` (27), `skeleton.spec.ts:109,115` (21 boxes; render counts unchanged),
  REPO_MAP's three rows. All Rust tests, the client's, Worker's and types' tests pass; 72 of 76 browser tests.
- `shot.rs`, two tests and a helper (`stopper`): scripted cursor (origin 50 m up, 30 m toward +z; feet z 18.03, y 0
  and 0.55, reach 60). Hole, floor point z 12.2 at x 65.6, 66, 66.4: Ground (x cm, 0, 1220), level to the reach, t
  0x4124aa5e. The dip unlevelled: sill, 0x3f5416d6. [66,12.9]: Hit (6600,50,1320), sill, t 1. [66,12.5]: (6600,90,
  1304), sill, t 1. [66,11.6]: (6600,250,1310), lintel, 0x3f7acead, short. [64.6,12.2]: (6460,167,1320), left pier,
  t 1; floor aim (6460,0,1220): left pier, 0x3f5416d6, short. Thin wall: camera (57.19,24.5,22.21) to (31.2,0,7):
  Ground (3120,0,700); feet (26,0,7): 0x3f44ec4d, short. Cover wall: floor (-400,0,100), feet (-4,0,9): house B at
  0x3fc9999a, not short.
- **WINDOW-PINS: three of lane 3's tests read the scene and fail under 27 shapes; never mine to edit.**
  `packages/editor/src/tool.test.ts:75` pins 17 boxes (21 now). `packages/editor/src/document/random-run.test.ts:83`
  pins `RUN_A_CASES` (:17-40; 13 of its 22 numbers move). `packages/e2e/tests/editor/verdict.spec.ts:373` asks the
  scene's shapes plus 6 to be at most `MAX_TREE_DEPTH` 31 (33 now): no number fixes it. In a throwaway copy
  (`.gate/base-c`, never my branch) the two pins moved pass all 195 unit tests, and with :373 lifted the page takes
  the 33-shape level and the rest of that spec passes. The scene and those lines are green only in one commit;
  slopes adds shapes too. So d is not committed until his Advisor says who writes lane 3's lines.
- **The count with d: 1,345 (c 1,162, d 135).** Designed so far about 416 by my split, ratio 3.1; the whole is
  projected at about 8,340 (8,150 to 8,940) against 8,400: posted with each step; past it, stop and ask first.
## The delta's essentials (as ruled)
- AIM-FIT (b): at 8,400 counted lines stop and ask his Advisor; at f's boundary the rest is projected (larger of
  3.3 and the measured ratio). **At e's boundary: is the UPRIGHT-MARK reply in?** If the mark needs a point
  `ShotPath` lacks, the field joins `ShotPath` and the vector in a first-rated step before g (g: no arithmetic).
- UPRIGHT-MARK (`his-words/mustafa-2026-12-04-after-the-84-answer.md:14`) and his SLOPES-350 (b), relayed, enter
  DECISIONS by script in g's commit; STATUS:33 and :76 follow. The picture (g): `plainLines`, one draw call.
## Next, in order (each green: the gate, `local-checks-v8.sh` in the notes, CI)
1. WINDOW-PINS answered; d's local checks (`rust` mode) and the gate; STATUS's row; commit and push d.
2. c2, e, f (first-rated) · g, h, j, k (second-rated; g's `"aim-line"` line in `build-checks.mjs` goes to his
   Advisor first). After the merge: the look test page's small pull request when directed; slopes; Shoot.
## His rules: messages of 15 lines ending "Decisions needed", "For Mustafa"; git and gh start their own command.
## HAND-OVER (the seat may move again): pushed: a1, a2, b, main in, c; d is local only. Waits on Mustafa: nothing.
Before a seat move, `.gate/notes/` (cs4d-sights, cs4d-slopes, l2-scan-gaps) goes into the `handover/` folder beside
this card with a README and SHA256SUMS, as at c1e67fda.
