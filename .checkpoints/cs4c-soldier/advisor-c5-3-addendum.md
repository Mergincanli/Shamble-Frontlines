# Addendum to the third brief (2026-11-28, 22:10 Amsterdam): rust-reviewer's block 21 is complete

Rule on these in the same `advisor-c5-3.md`, numbered on from the brief's seven. The sources: `rust-reviewer-read.md`,
"## Block 21" (B21-0 to B21-6a, "Block 21's answers", "Not run"), outputs in `rr21/`.

8. **The corner stall (rust-reviewer: HIGH, new; B21-6a).** C5's walk sweep holds a soldier on a box's corner that he
   walks straight past. Measured on C5's own `sweep_circle` (rust-reviewer's copy, equal to 56867884's body.rs apart from
   whitespace; `rr21/rr21_corner_stall.rs.txt`, output `rr21/corner-stall-c5.txt`): one box x -2..0, z -2..0, 2.5 m
   high; start (x0, 1.0), feet 0, walking -z with the speed set each tick, 40 ticks, x0 from 0.0025 to 0.4 in 2.5 mm
   steps (his circle meets the corner's arc): **79 of 160 runs end held on the arc at 6.3 m/s (31 to 38 of 40 ticks
   unmoved), 76 at 9.576, 53 at 13.27**; the test bundle 66 / 61 / 38. Expected: round the arc and on down the face.
   The prototype's full tick shows it too (43 / 42 / 22 of 80 offsets on its drive, 26 / 26 / 16 eased); without the
   walk's sweep (his sandbox's push-out form) 0 of 80 are held, so it is the sweep's. Cause, by the code: a start
   touching the arc and moving in is a hit at t = 0 with the radial normal; the slide leaves the move along the tangent;
   the second and last pass starts from the same touching spot, and the tangent's dot with the normal, 0 in exact
   arithmetic, comes out negative by rounding about half the time, a second hit at t = 0 and no move; the next tick
   repeats. In the measured groups: b5, b9, b12, b20 none; **b6 9 such second-pass hits on the prototype's drive and 87
   eased** (the corner push case's walker, and one landing for one tick), so b6's eased pins are provisional until this
   is ruled. A walk into the slot's mouth from (0.2, 1.0) at 6.3 is held on the first corner's arc for the whole run.
   Two shapes a fix could take (rust-reviewer's): a tangent remainder treated as no contact (a contact moving along
   the surface within a tolerance is no hit), or a slide pass that does not count a t = 0 contact with the same normal
   as the pass before. Rule: the fix's form, its own row (a made case: this box, the 160 offsets, every one rounding the
   corner and none held, the tree and every shape equal), and what must be re-run (the prototype's final form with the
   fix, every group, for the eased and push pins). My recommendation: the second shape (it changes only the second
   pass's t = 0 contact with the first pass's normal, so a face contact, whose tangent is exact, is untouched), measured
   by rust-reviewer in the prototype before C5 takes it.

9. **The 300 % ramp push case: two forms (B21-2c, B21-2c'), and the scratch-speed plant.** By play it takes three
   soldiers (the brief's item 5). With a fed P (two soldiers; P on the slope at x 60.3 with his feet 0.3 to 0.5 m below
   the slope under his centre, both moving +x at 6.3, the push alone): the sweep alone leaves P past the set-back's spot
   by 0.0103 / 0.0436 / 0.0770 m (feet 0.3 / 0.4 / 0.5 m below, the pusher on his spot); the sweep and the wall pass put
   him exactly on it (x 0x42718888, 0x42716666, 0x42714444). **The scratch-speed plant (the push's wall pass writing its
   speed back) is red on no row 20 case:** in b6 the push's wall pass wrote a speed 0 times on either drive. I ran it:
   `plants-4c2.py` M52 NOT CAUGHT by row 20's test (M50, one pass, and M51, four passes, CAUGHT by the new ONE-PASS
   test). The fed-P case changes P's velocity bits in exactly its five binding cases, so it catches both plants with
   two soldiers, as your condition 3 words it. My recommendation: the fed-P case (two soldiers, your words kept), plus
   the three-soldier case by play beside it; both plants run against both.

10. **Test 21's stream (B21-5a to B21-5d).** Block 20 used the plain seeds 1 to 10, carried from shape to shape, in its
    own draw order (the feet, two angles, the start's two draws, then the start checks, then the target's two draws, the
    length check, then the move's length); my test draws all seven before the checks, so no seed list makes it block
    20's stream. rust-reviewer measured three streams (block 20's; mine; my order with 1 to 10): 1 mm holds on all
    (margins 1.36 to 1.42 on the worst: |B| 7.345e-4, |A| 7.025e-4), 3e-7 m holds (worst 1.411e-7 m), the shared-side
    rule never fails while witnesses lie up to 2.0e-2 m apart; only block 20's stream holds the four cast misses your
    ruling names (oracle-10s-0.txt; |B| 2.3e-5, 0, 0, 1.0e-4: the two zeros touch or overlap by the distance query, the
    exact half holding their depth); mine has none. **I am moving test 21 to block 20's stream** (seeds 1 to 10, its draw
    order), so the committed test holds those four with (iv) counting them; the results come to you with the fix
    commit's evidence. Object if you see a reason. rust-reviewer also confirms O5 red through (ii) once (ii) compares
    the two contacts (my |C|), and O1 caught by the library half only.

11. **For your record:** a fed start between two parallel faces 0.7 m apart (narrower than his body) stays 0.1 m inside
    the first wall on every tick, standing or walking: each pass ends where the one before did, so the repeat stops and
    the cap never binds (B21-2d). Only a fed row or a spawn gets there (a walk does not: B21-2b'; "or a push" was not
    run). I list it with the known edges in the report; say if it needs more. And the ONE-PASS test's doc will say what
    B21-2b' measured (a walk into the slot's mouth from 0.35 or 0.3 reaches the converged point with no tick inside;
    from 0.2 at 6.3 it meets item 8's stall).
