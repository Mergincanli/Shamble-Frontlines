# Card: change-set 4d, second pull request, "the aim line" (lane 1: Builder V8, the seat taken over from Builder V7)
_Overwritten, never appended. Written 2026-12-06 about 21:25 UTC (22:25 Amsterdam), in a commit that holds only it._
## State: a1, a2, b, c pushed. Steps d and c2 are built locally, c2 on top of d, and HELD (neither is committed)
d waits for lane 3's lines (WINDOW-PINS, below); c2 is committed after d. His seat-in block of 6 December (saved by
script: `his-words/mustafa-2026-12-06-for-builder-v8.md`) is his go for c. This chat runs the first rating's model
(c, d, c2, e, f, then the second-rated steps); a1, a2, b: the second rating's at max. The board add-on is active.
## Goal: 4d's second of three pull requests (his SIGHTS-CUT (a)): his aim line from the gun's tip while he aims,
cast each frame by a TypeScript copy of the simulation's cast held bit for bit by a committed vector; his figure
turned by the page; `shot.rs`; the window wall; the close aim, 0.3 m; the upright mark; red where short. Stop: 8,400.
## Branch: `claude/brave-cray-s4ba3l` (V8's worktree `.gate/cs4d-aim-line`, local branch `v8-cs4d-aim-line`)
It starts at c1e67fda, Builder V7's SEAT-OUT commit. Push by hand, `git push origin <full sha>:claude/brave-cray-
s4ba3l`, after `secret-scan.mjs`; never forced, never an amend, and not while a needed `toolchain` run is going (a
new push cancels it; a run takes 20 to 25 minutes). Last pushed code: step c, a69c3d06, CI green (main ba4be1f0 in
at 455954f2: the count's base). If main moves: tell his Advisor first, no second merge without its word.
## Done (`.gate/notes/X`: the worktree's notes, outside git; in git last at c1e67fda's `handover/` folder)
- The delta: `.gate/notes/cs4d-sights/plan-delta-aim.md`, revision 8, on `plan-4d.md` revision 11 (APPROVE:
  `advisor-recheck.md`). a1 fc1d5df0, a2 cc36684b, b 81031af2, c a69c3d06. Slopes' delta: revision 3, APPROVE on 9.
  The allocation spec's pace guard fails in this container (1.55, limit 2.5) with and without my changes; CI passes it.
## Step d, held (its exact diff: `.gate/notes/cs4d-sights/step-d/d.patch`; from these lines if the notes are lost)
- `content/maps/test-scene.json`, four boxes appended, written again as sorted JSON with 2 spaces: `yard_window_left`
  [64,0,13]-[65.5,2.5,13.2], `_right` [66.5,0,13]-[68,2.5,13.2], `_sill` [65.5,0,13]-[66.5,0.9,13.2], `_lintel`
  [65.5,2.1,13]-[66.5,2.5,13.2]: 27 shapes. Following: `content-worlds.txt` by its writer (`SHAMBLE_WRITE_WORLD=1`),
  `content-map.test.mjs` (27), `skeleton.spec.ts` (21 boxes), REPO_MAP's rows, STATUS's row.
- `shot.rs`: `stopper` and two tests, scripted cursor (50 m up, 30 m toward +z; feet z 18.03, y 0 and 0.55, reach
  60). Hole, floor z 12.2 at x 65.6, 66, 66.4: (x cm, 0, 1220), level to the reach, t 0x4124aa5e; unlevelled: sill,
  0x3f5416d6. [66,12.9]: (6600,50,1320) sill, t 1. [66,12.5]: (6600,90,1304) sill, t 1. [66,11.6]: (6600,250,1310)
  lintel, 0x3f7acead, short. [64.6,12.2]: (6460,167,1320) left pier, t 1; its floor aim: 0x3f5416d6, short. Thin
  wall: camera (57.19,24.5,22.21) to (31.2,0,7), feet (26,0,7): 0x3f44ec4d, short. Cover wall: floor (-400,0,100),
  feet (-4,0,9): house B, 0x3fc9999a, not short.
- **WINDOW-PINS (asked, answered: my option (a)).** Three of lane 3's tests read the scene and fail under 27 shapes:
  `packages/editor/src/tool.test.ts:75` (17 boxes, 21 now), `document/random-run.test.ts:83` (13 of `RUN_A_CASES`'
  22 numbers move), `packages/e2e/tests/editor/verdict.spec.ts:373` (the scene plus 6 over `MAX_TREE_DEPTH` 31: new
  wording, no number). Lane 3 words its own lines; I carry them unchanged in d's commit and touch nothing else in
  its folders; d stays held until I have them; the count is given with and without them. d's tree with those
  lines is checked whole in a clean worktree before the commit. The same route holds at slopes.
## Step c2, built on top of d (uncommitted; from these lines if the worktree is lost)
- `aim_dead_zone_m`, the movement kind's 30th field, version 4 (closed 0 to 2 m; `schema.rs`, `bundle.rs`'s pins,
  `content_proofs.rs`'s versions); `Rules::aim_dead_zone`; `aim::turn(rules, ..)` turns when the distance is above
  `FACING_NEAR` and not under the zone (0.3 m itself turns); `facing_toward` and `shot_direction` take the rules.
  One row in `content/source/testlines-table.json` after the gun height's (SOURCE-GO); `soldier.json` by
  `testlines.mjs write` (header version 4); types by `SHAMBLE_WRITE_TYPES=1`; verdicts by `SHAMBLE_WRITE_VERDICTS=1`.
- The recordings: `make_recordings --freeze` for each of the three, then the plain run. Route untouched:
  `first-loop` and `lane-walk` keep every per-tick line and vector file; `walk` moves in 32 lines, the steps nearer
  his aim than 0.3 m (378-380, 456-458, 1027-1036, 1170-1172, 1696-1703, 1723-1725, 2292-2293) and no other. Then
  `WALK_ROUTE` gains `go(136, 127, 0)`, `stand(30)` "before the window" (rest x 65.92887) and `stand(30).held(AIM)
  .at([66, 0, 12.2])` "aiming through the window" (aim (6600,0,1220)): 2,748 steps, steps 1 to 2,552 unchanged by it.
- Following: `scripts.rs`'s test (2_748, 348, 140, three presses), `two_instances.rs`, `replay.test.mjs`,
  `walk_reaches.rs` (39 parts, the window's reads, the keep read on every step), `content.ts` (version 4, the
  field) and its tests, `testlines.test.mjs` (30 values, 18 Export), `index.test.ts`, `skeleton.spec.ts` (version 4).
- **The count: 1,345 with d (c 1,162, d 135), 1,669 with c2 (324).** The rest at 3.3 gives about 7,700 for the
  whole against 8,400: posted with each step; a projection past it stops the build and asks first.
## The delta's essentials (as ruled)
- **At e's boundary: is the UPRIGHT-MARK reply in?** If the mark needs a point `ShotPath` lacks, the field joins
  `ShotPath` and the vector in a first-rated step before g (g: no arithmetic). UPRIGHT-MARK and his SLOPES-350 (b),
  relayed, enter DECISIONS by script in g's commit; STATUS:33 and :76 follow. The picture (g): `plainLines`.
## Next: lane 3's lines, d checked whole, d pushed, CI; c2 pushed after d's `toolchain` run, CI; e, f (first-rated);
g, h, j, k (g's `"aim-line"` line in `build-checks.mjs` goes to his Advisor first). After the merge: the look test
page's small pull request when directed; slopes; Shoot. His rules: 15 lines to him; git and gh start their own command.
## HAND-OVER: pushed: a1, a2, b, main in, c; d and c2 are local only. Waits on Mustafa: nothing. Before a seat move,
`.gate/notes/` (cs4d-sights, cs4d-slopes, l2-scan-gaps) goes into `handover/` beside this card, as at c1e67fda.
