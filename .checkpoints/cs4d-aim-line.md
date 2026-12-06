# Card: change-set 4d, second pull request, "the aim line" (lane 1: Builder V8, the seat taken over from Builder V7)
_Overwritten, never appended. Written 2026-12-06 about 22:15 UTC (23:15 Amsterdam), in step d's own commit._
## State: a1, a2, b, c pushed; d is the commit this card rides in; c2 is committed on it, pushed after d's CI
Step e's design is APPROVED by the advisor agent with 9 conditions (below); no e code is in the tree yet. His
seat-in block of 6 December (`his-words/mustafa-2026-12-06-for-builder-v8.md`) is his go for c. This chat runs the
first rating's model (c, d, c2, e, f, then the rest); a1, a2, b: the second rating's at max. The board add-on is active.
## Goal: 4d's second of three pull requests (his SIGHTS-CUT (a)): his aim line from the gun's tip while he aims,
cast each frame by a TypeScript copy of the simulation's cast held bit for bit by a committed vector; his figure
turned by the page; `shot.rs`; the window wall; the close aim, 0.3 m; the upright mark; red where short. Stop: 8,400.
## Branch: `claude/brave-cray-s4ba3l` (V8's worktree `.gate/cs4d-aim-line`, local branch `v8-cs4d-aim-line`)
It starts at c1e67fda, Builder V7's SEAT-OUT commit. Push by hand, `git push origin <full sha>:claude/brave-cray-
s4ba3l`, after `secret-scan.mjs`; never forced, never an amend, and not while a needed `toolchain` run is going (a
new push cancels it; a run takes 20 to 25 minutes). Pushed before this: step c, a69c3d06, CI green (main ba4be1f0 in
at 455954f2: the count's base; main has not moved). If main moves: tell his Advisor first, no merge without its word.
## Done (`.gate/notes/X`: the worktree's notes, outside git; in git last at c1e67fda's `handover/` folder)
- The delta: `cs4d-sights/plan-delta-aim.md`, revision 8 (APPROVE: `advisor-recheck.md`). a1 fc1d5df0, a2 cc36684b,
  b 81031af2, c a69c3d06. Slopes' delta: revision 3, APPROVE on 9. The allocation spec's pace guard (`allocation.
  spec.ts:62`) fails in this container (1.55, limit 2.5) with and without my changes; CI passes it.
## Step d: this commit (sealed as `.gate/notes/cs4d-sights/step-d/d.patch` plus `lane3-lines.patch`)
- `content/maps/test-scene.json`, four boxes appended, written again as sorted JSON with 2 spaces: `yard_window_left`
  [64,0,13]-[65.5,2.5,13.2], `_right` [66.5,0,13]-[68,2.5,13.2], `_sill` [65.5,0,13]-[66.5,0.9,13.2], `_lintel`
  [65.5,2.1,13]-[66.5,2.5,13.2]: 27 shapes. Following: `content-worlds.txt` by its writer (`SHAMBLE_WRITE_WORLD=1`),
  `content-map.test.mjs` (27), `skeleton.spec.ts` (21 boxes), REPO_MAP's rows, STATUS's row.
- `shot.rs`: `stopper` and two tests on the scene (the hole at both gun heights, the sill, the lintel, a pier, the
  thin wall, the cover wall); every aim and t is in the tests and in the commit's message.
- **WINDOW-PINS (my pick (a), taken).** Lane 3's own lines ride in this commit unchanged: the diff fa91fa7a..8bec3c01
  of `claude/editor-e2b-179657037028815`, 4 files (`random-run.ts`'s `runAStart` among them), 36 added lines. Nothing
  else in lane 3's folders, now or later. Checked whole in the clean worktree `.gate/d-tree`: Rust all; the packages
  (the level tool 195 of 195); boundary 46; browser 75 of 76 (the pace guard); the gate PASS. Same way at slopes.
## Step c2: committed on d from `step-c2/c2.patch` (`git apply --cached`); its push waits for d's `toolchain` run
- `aim_dead_zone_m`, the movement kind's 30th field, version 4 (closed 0 to 2 m; `schema.rs`, `bundle.rs`'s pins,
  `content_proofs.rs`'s versions); `Rules::aim_dead_zone`; `aim::turn(rules, ..)` turns when the distance is above
  `FACING_NEAR` and not under the zone (0.3 m itself turns); `facing_toward` and `shot_direction` take the rules.
  One row in `content/source/testlines-table.json` after the gun height's (SOURCE-GO); `soldier.json` by
  `testlines.mjs write` (header version 4); types by `SHAMBLE_WRITE_TYPES=1`; verdicts by `SHAMBLE_WRITE_VERDICTS=1`.
- The recordings: `make_recordings --freeze` for each of the three, then the plain run. Route untouched: only
  `walk` moves, in 32 lines (steps nearer his aim than 0.3 m). Then `WALK_ROUTE` gains `go(136, 127, 0)`, `stand(30)`
  and `stand(30).held(AIM).at([66, 0, 12.2])`: 2,748 steps, 1 to 2,552 unchanged. Following: `scripts.rs`'s test,
  `two_instances.rs`, `replay.test.mjs`, `walk_reaches.rs` (39 parts), `content.ts` and tests, `testlines.test.mjs`.
- **Count (count-4c.mjs against ba4be1f0): c 1,210; d 1,347 (137); c2 1,669 (322). Lane 3's 36 lines stand apart
  (1,383 and 1,705 with them).** The whole projects to about 7,700 of 8,400 (the rest at 3.3): posted with each
  step; a projection past 8,400 stops the build and asks his Advisor first. No test is cut.
## Step e, the vector: APPROVED with 9 conditions (`step-e/advisor-ruling-e.md`; `design-note.md`; `model-draft.rs`)
One text file, floats by bits (`shamble-sights 1`); every world as its document and its solids (the scene too);
the rules' two values on each line; 1,000 seeded rays and 1,000 shots inside the scene's box; no minus-zero case
(f's `world.test`); four shadows as one model in the native test, first equal to the file. Conditions, in short:
(1) each document world goes through the loader from the file's own text; (2) pinned fields per kind, unique
names, no NaN answer; (3) rules only through `Rules::take`; (4) `world_proofs.rs`'s change named, `static-world.txt`
byte for byte; (5) half-up as `Math.round` exactly; (6) the writer refuses a `broken:` line, classes refused at 0;
(7) one declared tag list refused at 0, and exactly-one checks on named refusals and keeps; (8) 5 `floor` lines;
(9) tables one case a line. Its five knowing differences from the reads go in e's commit message. About 1,120
counted by the note; the model's draft is longer: re-measure first, and at 1,300 stop and ask his Advisor.
## At e's boundary (the delta, as ruled): is the UPRIGHT-MARK reply in? If the mark needs a point `ShotPath` lacks,
the field joins `ShotPath` and the vector in a first-rated step before g (g: no arithmetic). UPRIGHT-MARK and his
SLOPES-350 (b), relayed, enter DECISIONS by script in g's commit; STATUS:33 and :76 follow. The picture (g): `plainLines`.
## Next: d's CI; c2 pushed after d's `toolchain` run, CI; e, f; the count and projection before g; g, h, j, k
(g's `"aim-line"` line in `build-checks.mjs` goes to his Advisor first). After the merge: the look test page's small
pull request when directed; slopes; Shoot. His rules: 15 lines to him; git and gh start their own command.
## HAND-OVER: pushed: a1, a2, b, main in, c, d (this commit); c2 is a local commit until d's CI ends (patch in the
notes). Waits on Mustafa: nothing. Before a seat move, `.gate/notes/` goes into `handover/` beside this card.
