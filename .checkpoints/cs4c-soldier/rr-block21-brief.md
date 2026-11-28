# rust-reviewer, block 21: the final-form prototype run and what waits on it (brief, 2026-11-28, 21:3x Amsterdam)

Your notes: `/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rust-reviewer-read.md`, a new "## Block 21"
(plan first, a notes line after each finding, answers, corrections if any). Scratch and builds under
`/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr21/`; **the run's outputs (text) under
`/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rr21/`** (they are pinned from, and `.gate/` is not
kept). Edit no source; commit nothing. C5 is committed at 568678847655e94bc7f0d543545b0fe64ac4d7fa (read the code
there with `git show`, or the files, which equal it); the main session is now building the advisor agent's second
ruling on top (`advisor-c5-2.md`: read it whole first), so body.rs and movement.rs will move: cite what you read by
sha256. One git per shell call, git first, no `cd`, no `-C`.

1. **The final-form prototype run** (the advisor agent's ruling 3, condition list, and its "what blocks what"):
   proto20 in the form C5 will hold after the ruling: the landing crossing over the shapes only (no FLOOR_CROSS); the
   set-back's guard off; the corner fix on; C5's centre-inside exit (the four face distances without the radius, the
   first least in the order -x, +x, -z, +z, onto the grown face); **the repeat in both wall passes** (at most three
   passes, a further pass only when the pass before changed his centre by bits, its start against its end; then the
   bounds), the walk's and the push's; **the push swept** (block 10's sweep, its speed untouched) **then wall-passed**
   (with a scratch speed: the push changes no velocity). Two drives: (a) the prototype's (the speed set to the wish
   times the case's speed each tick: rows 6 to 20's stated numbers), (b) eased as your proto20.rs:390-395 starts them.
   Every group: b5, b6 (A, A2, B, B2, C, D, E, G and F's 16 push cases), b9 (H1 to H5), b12. Save each output whole.
   For drive (a), list every printed number that differs from block 19's -fpo outputs; for drive (b), every number
   the yard's eased tests are to pin (row 17's count under its own rule, 224 of 240 as the ruling reads it, and under
   the restated rule where a glide after landing is no bounce).
2. **The made cases the ruling asks for:** the wall-first case (a wall below the block in index order; one pass left him
   0.10 m standing or 0.31 m walking inside it for a tick): its layout, start, wish and speed, and his end by bits under
   the repeat and under one pass; a case where the three-pass cap binds (a fourth pass would still move him), with its
   end by bits; the push up the 300 % ramp's slope from within its width (the set-back after the push's sweep), with
   what the push's wall pass does there and what the sweep alone does.
3. **FLOOR-CROSS's follow-up** (ruling 5): does a plain walk, under either crossing form, reach the 11-tick step-on,
   fall-off cycle at block 9's 0.2 m deep step before a 3 m wall? Its steps, unjumped falls and end feet, both drives.
4. **Plant M11** (`plants-4c2.py`, row 12's "toward" without "or already over it") is not caught by C5's yard tests. My
   reading: under the design form a centre over a footprint below its top is landed on by standing in the same tick,
   and the pull a step-up fixes from inside the footprint is none, so the clause may change no tick. Confirm, or give
   a case where it bites (layout, start, wish, speed, the tick that differs).
5. **Test 21's library half** (ruling 2, amended): in your `.gate/rr20/ws/` setup, over ten seeds x 30,000 cases per
   shape (box, beam, ramp): for every hit of ours, the library's contact query with his cylinder placed at our contact
   (within 1 mm, the same face or edge), the four flips where ours hits and the library's cast misses included; and
   every library cast hit against our path (a hit more than 1 mm clear of it fails). The worst numbers, and whether
   1 mm holds; the query you used (parry3d 0.31.1's name and arguments), so the main session writes the same.

Return a short summary per item with its numbers and files, what moved, what was not run; then "Decisions needed"
(self-contained) and "For Mustafa".
