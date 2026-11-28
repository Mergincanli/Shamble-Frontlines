# rust-reviewer, block 20: C5's wall pass, the prototype's tick against 11.1, the floor in the crossing, test 21's tolerance, the corner fix (brief, 2026-11-28, 20:2x Amsterdam)

Your notes: `/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rust-reviewer-read.md`, a new "## Block 20"
(plan first, a notes line after each finding, answers, then corrections if any). Scratch under
`/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr20/`. Edit no source. The main session builds C5 meanwhile; read the
work in progress from `/home/user/Shamble-Frontlines/.gate/cs4b-2/crates/sim/src/body.rs` and `collision.rs` (they move
while you read: cite what you read with its sha256).

1. **The candidates inside the wall pass.** C5's `Near` (body.rs) asks the tree once for a box around the step's reach.
   The prototype's `walls()` walks the whole world, so after a push-out it judges the later shapes at the new spot. The
   rule I build: whenever the pass changes his centre (by bits), ask the tree again around the new centre and go on at
   the next higher index; the same after the bounds' put-back (last) and for the phases after the pass; the first
   query sized from the row's own speed and pull. Confirm that this meets exactly what the prototype's loop meets
   (every shape of higher index that overlaps the circle at the new spot), or correct it; and give a case where he is
   pushed out of a wide block into a higher-index wall outside the first query's box (for row 41 and the
   candidates-against-every-shape test).

2. **The prototype's tick under the design switches against 11.1's prose: every difference.** The prose dropped the
   push-out once. Read `rr-body-proto-7.rs`'s `tick` (:243-375 or so), `walls()`, `sweep_walk`, `push` (:590-638) and
   `sweep_move` (:563-583) under WALK_SWEEP, PULL_CLIP, HEADROOM_ON_OWN_TOP (b) and FIX_LAND (land_prev) on, and list
   each place where 11.1 and 11.3's words say something else or nothing. Two I found: (a) standing's limit while
   airborne with the landing fix on is `max(feet + step + allowance, the tick's start feet + 1e-4)`, which 2h lacks;
   (b) the push (WallRule::Sweep) moves through `sweep_move` (a skin, the older wall test: floating or top within the
   step plus e) and no wall pass, where 11.1 item 3 says "the same sweep". For (b): re-run block 6 F's 16 push cases
   with the pushed move through block 10's sweep (`sweep_walk` with `slide_speed` false, or as you judge the design)
   and say whether any stated number moves. Also say whether the easing order matters anywhere today: his sandbox
   eases before the jump with the tick's start grounded flag (be608cad:src/movement.ts:91-99, jump :104-108); 11.1 puts
   it after (2d). Behaviour and line numbers only from his sandbox, no lines quoted.

3. **The floor in the landing crossing.** C5's `landing_crossed` counts the ground (the bounds' bottom) as a top
   crossed (GROUND: "a fall ends on it, landing as on any walkable top"); the prototype's crossing runs over shapes only
   and leaves the floor to standing, and his sandbox has no crossing. Counting the floor lands him in the vertical
   phase, so that tick's walls and step-up are judged from the floor, not from below it. Run rows 6, 13 and 17 (and
   any other row whose stated number could move) both ways on the prototype, the landing fix on; say which numbers
   move. If any stated number moves, my plan is to keep the prototype's form (floor not counted) and put the reading
   in the question file.

4. **Test 21's tolerance.** Test 21 (collision.rs's tests, `our_sweep_meets_the_librarys_cylinder_on_every_vertical_face_and_edge`)
   compares our sweep's first contact with parry3d 0.26's `cast_shapes` of a `Cylinder` (half height h/2, radius r)
   against a `Cuboid` and the ramp's `ConvexPolyhedron`; every hit meets a hit and every miss a miss, but the gap
   measured along the move reaches 1.22 mm (ramp; box 0.87, beam 0.91), so its tolerance is 2 mm (`ORACLE_APART_M`), 20
   times `TOUCH` (0.1 mm), where row 21 asked 1e-5. Before it is reported as the library's precision: which cases carry
   the wide gaps (grazing moves, corners, edges)? Is the gap the measure's (along a grazing move a small distance off
   the face becomes a long way along the move)? Measure perpendicular: our circle's distance from the footprint at the
   library's hit time (or the library's witness distance at ours). Give the tightest honest tolerance and its measure,
   and a plant at that scale (a contact moved by a little more than the tolerance).

5. **The corner fix.** Test 21 found the prototype's sweep missing contacts from a start inside the grown box's corner
   region (inside the grown box on both axes, outside the footprint on both, farther than touching from the corner: no
   slab is entered, so the slab test reports nothing). body.rs's `sweep_footprint` now meets the corner with
   `corner_hit` there. The prototype's `sweep_rect0` (:440-470 or so) has the same miss. Does putting the fix into the
   prototype move any stated number of blocks 5, 6, 9, 12 or 13 (and the push cases of item 2)? And is the fix right
   (the corner chosen by the start's own side on each axis)?

Return a short summary: per item, the answer with its numbers, what moved, and what was not run. End with "Decisions
needed" (each self-contained) and "For Mustafa".
