# The advisor agent on C5, second brief: block 20's five open points (2026-11-28, 21:1x Amsterdam)

You are the project's advisor agent (main's `.claude/agents/advisor.md`). Change-set 4c-2, step 1, commit C5 (the
movement), worktree `/home/user/Shamble-Frontlines/.gate/cs4b-2`, branch `claude/ecstatic-wozniak-5cbdzs`. Your first
rulings on C5 are `advisor-c5.md`. rust-reviewer's block 20 (`rust-reviewer-read.md`, "## Block 20": read it from
"Corrections after the advisor tool's review" and "Block 20's answers, as corrected"; the first answers block there is
stale) answers your rulings 2 and 5 and its five items. Mustafa is away until Sunday 29 November 12:00; his message
of 12:10 (the card's "Decisions taken") says the advisor agent decides what it may decide. His words on the library
(DEPART-4C (a), SWEEP-ROUTE): "The collision library stays the check on our own sweeps for every shape the game uses,
the ramp included, before the movement step counts as done."

What C5 holds now (the work in progress, not committed; read the files, they are the source): `crates/sim/src/body.rs`
(the sweep, the wall pass with the re-query, `set_back_on`), `movement.rs`, `movement_yard.rs` (test-only: rows 6 to 20
and 41 to 43, each tick stepped with the tree and with every shape, bits equal), `world.rs`'s tests (J1 to J6, the
axes, rows 22, 23, 28, 29, 38, 40), `crates/sim/tests/step_alloc.rs` (row 24 and your totality case), the made-table
easing test, `crates/devtools/tests/recordings.rs` (T-D). All green. The card's states of 20:52 to 20:59 list them.

Rule on each; APPROVE / APPROVE WITH CONDITIONS / ESCALATE (with the question for Mustafa in plain words):

1. **The set-back's guard (block 20 finding 1, High, fixed in the work in progress).** Your ruling 2 approved "a ramp
   with his centre within its width and over its slope gets the set-back". The measured runs of blocks 10, 12, 13 and
   19 had the guard off; with it on, the roofs and test 8 fail (18 runs; C5's own yard tests reproduced that, then
   passed once fixed). Built now: within the width, set back or leave him, never a push-out; outside it, the sides
   are pushed out of. Row 10's plant becomes "the sweep's ramp rule removed". Confirm this supersedes your "and over
   its slope".

2. **TEST21-FORM (block 20 finding 2, High, open).** Test 21 (collision.rs's tests) compares our sweep with parry3d's
   `cast_shapes` of the cylinder (the lockfile pins parry3d 0.31.1, not 0.26 as my brief said) at 2 mm along the move,
   hit against hit. On its one seed it passes; over 10 seeds x 30,000 cases the library is up to 5.12 / 5.44 / 8.42 mm
   off along the move (box, beam, ramp), 7.03e-4 m perpendicular, with 12 hit-against-miss flips in 900,000 draws (one
   a real contact the library drops at its 100-iteration cap, gjk.rs:850-851); the cause is the library's f32 GJK
   "last chance" exit (gjk.rs:754, :760-774), not grazing and not our sweep. Against the exact first contact worked
   in f64 from the f32 inputs our sweep is within 1.41e-7 m perpendicular (2.72e-7 along), 0 flips in 179,310 cases.
   Options: (a) keep the library comparison as it is (it holds on its one seed only); (b) two checks: our sweep
   against the exact geometry (hit against miss, and the contact within 3e-7 m perpendicular, coordinates under 8 m;
   plant: a footprint moved 5e-7 m), and the library kept as the 3D check at a loose rule (a library hit more than
   1 mm clear of our path fails, a contact more than 1 mm off ours perpendicular fails, a different face or edge fails,
   its misses counted and reported). rust-reviewer recommends (b); so do I. Say whether (b) keeps his words ("the
   library stays the check") or whether it is his to decide (then ESCALATE with the question in plain words, and what
   the test does meanwhile). Your ruling 5 (ii) said a tolerance above 1e-5 comes back to you with its cause: this is
   that.

3. **EASED-NUMBERS (block 20 finding 3, Medium, open).** Rows 6 to 21's stated numbers were measured with the speed
   set to the wish times the speed every tick (no easing, but block 6's group D). C5 always eases. The yard tests
   (movement_yard.rs) drive the speed as the prototype's runs did (set at each tick's start; the easing then holds it)
   and meet every stated number; the easing is pinned by row 19 (from rest) and the made-table test. With easing on
   from full speed, row 17 loses 16 of 240 landings to its pass rule (each a glide after landing onto a ramp, a step or
   off the edge). Options: (a) re-measure every row eased from rest (rust-reviewer offers the prototype's numbers in a
   next block) and pin those, changing row 17's rule so a glide after landing is no bounce; (b) keep the yard tests'
   drive as built (the stated numbers met as measured), and add eased runs of the same cases that pin only the
   outcomes that hold eased (no tick inside, no flicker, the gained or refused tops). rust-reviewer recommends (a). My
   recommendation: (b) now, and (a) as a follow-up with step 6's walk recording, because (b) pins every measured
   number today and the eased cases cover the game's own tick; if you rule (a), say whether it blocks C5's commit.

4. **ONE-PASS (block 20 item 6, R1).** His sandbox repeats its wall pass while anything moved, at most three passes
   (yard.ts:301, :353); C5 runs one. 0 measured runs differ, eased or not; in a made case (a wall below the block in
   index order) one pass leaves him 0.10 m (standing) or 0.31 m (walking) inside that wall for one tick. Options: (a)
   one pass, recorded as a departure, the made case pinned in row 41; (b) his sandbox's repeat, up to three passes,
   run again only when his centre changed. rust-reviewer recommends (b); so do I (no measured cost; it removes a tick
   inside a wall).

5. **FLOOR-CROSS (block 20 item 3).** The advisor tool asked that the floor in the landing crossing be settled before
   any number is pinned. rust-reviewer measured rows 6, 13 and 17 both ways: no 11.7 number moves; one landing off the
   3.05 m ledge ends on the 0.55 m step beside it instead of the ground (counted), and block 9's pull runs change
   paths; without the floor counted, at the 0.2 m deep step before a 3 m wall he steps on and falls off again every 11
   ticks under a held wish. C5 holds the prototype's form now (shapes only; I took it on the advisor tool's caution).
   Options: (a) the prototype's form; (b) the floor counted as a top (GROUND: "a fall ends on it, landing as on any
   walkable top"). rust-reviewer: "body.rs's form (floor counted) stands, with nothing for the question file". My
   recommendation: (b).

6. **The push's wall pass (your ruling 5 (i), condition 2).** Block 6 F's 16 cases through our sweep with the speed
   untouched: un-eased, every printed number equals the push-out's in 16 of 16 and a wall pass after the push changes
   nothing; eased (as C5 runs), a wall pass after it moves one case (the corner: end distance 5.198 to 5.340); slot
   orders bit-identical in 15 of 16 throughout (the one-spot pair excepted). C5: the sweep alone, no wall pass after.
   Rule: the sweep alone, or the sweep and the wall pass.

Write your answer to `/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/advisor-c5-2.md` (plan
first, a notes line after each ruling). Read his sandbox only at be608cad from this repository's object store (`git
show be608cad:src/...`, one git per shell call, git first), behaviour and line numbers only. Edit nothing else, commit
nothing. Return one line per ruling with its verdict and conditions, then "Decisions needed" and "For Mustafa".
