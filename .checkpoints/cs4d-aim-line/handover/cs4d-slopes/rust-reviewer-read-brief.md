# For rust-reviewer: a read of slopes, 4d's third pull request, before its plan delta (builder V7, lane 1, 2026-12-05)

A plan input, not a review pass: counts and facts from today's files, each with file:line, so that the plan's delta
for "slopes and the end of Walk" can be summed honestly before Mustafa is asked. No code is written; edit no source,
doc or kit file. Write your read to `.gate/notes/cs4d-slopes/rust-reviewer-read-slopes.md` (beside this brief).

## Where things stand
- Worktree `/home/user/Shamble-Frontlines/.gate/cs4c-soldier`, head 3c8194e4 (the aim line's steps a1, a2, b built;
  its first-rated steps c to f wait). Main is 67a3669b. Run git and gh as their own commands, nothing in front of them,
  no -C or -c, no checkout, switch, reset, restore or stash.
- The approved 4d plan (revision 11): `git show 94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier/plan-4d.md`
  (a copy: `/tmp/claude-0/-home-user-Shamble-Frontlines/44cdd3b5-415c-5ce9-86f1-d2111034f31b/scratchpad/plan-4d.md`).
  Slopes is its step 5 with the recordings anew (section 3's tables, lines 46, 65-76) and three items carried in at
  4c-2's close (lines 80-93); section 6, points 7 to 11 (lines 274-293) are your own read's rulings on step 5; step 9
  is the end of Walk (plants and the verifier).
- Since then: step 4 (aim close, 30 / 120 designed) moved into the aim line (his AIM-CLOSE-WHERE (b),
  `docs/DECISIONS.md:24`); the movement table goes to version 4 there and 5 in slopes. Two items moved from the aim
  line into slopes (`.gate/notes/cs4d-sights/plan-delta-aim.md:149-155`, `:506-511`, `:528-531`): the lower end of
  `pull_share_per_step` (`crates/content/src/movement.rs:42`), about 5 / 10, and `crates/content/src/camera.rs:10-12`
  and `:46-48` (comments only), about 6 / 0.
- His word on eased (`docs/DECISIONS.md:26`, EASED-FOLLOWS): "When a later movement change (slopes) touches what
  movement_eased.rs pins, its plan says how eased follows: run the prototype again from main's history (b78254c1, as
  the file's header says), or drop eased on my word." b78254c1 holds `.checkpoints/cs4c-soldier/rr22/proto22.rs.txt`
  and `run22.sh`.
- His SLOPES-350 (`docs/DECISIONS.md:132`): the three carried items put slopes about 350 counted lines over his stop
  line of 3,300 by the plan's estimate at 3.3; the advisor agent's ruling at 4c-2's close: the two starred sizes are to
  be counted by a read before he is asked. The sights measured 2.35 times its designed lines (4,091 counted).

## The questions (each answer with file:line; designed lines as code / tests; say "estimate" where you estimate)
1. **PM-0004-35's counter** (plan line 87, starred 30 / 60): one more count beside `QueryCounts`' three
   (`crates/sim/src/body.rs:38`) of every result our sweeps or parry3d's queries do not handle, read out with the three
   (`replay_counts`, the browsers' compare), 0 over the recordings, its bite in step 9's plant run. Its sources at
   94055a8: `.checkpoints/cs4c-soldier/advisor-steps1to7.md:36-39` and `pm-wording-4c2.md` ("In 4c-2"). Where does
   each unhandled result arise today, what carries the count out, and what does it cost?
2. **EASED (a)** (plan line 88, starred 0 / 90): the re-measure from rest, every row (the yard's rows 6 to 21 on the
   game's own tick, from rest); its source: `.checkpoints/cs4c-soldier/advisor-c5-2.md` at 94055a8, ruling 3,
   condition 6 (lines 224-262). What is it in today's files, and what does it cost?
3. **EASED-FOLLOWS:** which pins of `crates/sim/src/movement_eased.rs` would step 5's rule change (a face steeper than
   45 degrees is no top to stand on; plan section 6, points 7 and 8)? Name each eased group and case that meets a face
   steeper than 45 degrees, or exactly 45, with file:line (b21's 300 % ramp at `movement_eased.rs:308`, the steep ramps
   a level box continues near `:361`; any other?). For his way 1, the prototype run again from b78254c1: what it takes
   (the prototype given the slope rule independently, which blocks run again, which digest tables change) and how many
   added lines it puts under `crates/` by `git diff --numstat`. For his way 2, eased dropped: what goes. And, as a fact
   only: whether the plan's point 10 (six steep tests kept under test-only rules with no limit) would leave every
   eased pin unchanged if applied to eased, and what eased would then no longer pin.
4. **The ridge** (plan line 86, 15 / 20, from `advisor-steps1to7.md` question 5, lines 165-169 at 94055a8): does the
   estimate hold against today's files?
5. **Step 5 itself** (115 / 410 in the simulation; plan section 6, points 7 to 11): what today's files change. In
   particular: how many of today's tests run a ramp steeper than 45 degrees (the plan said six), each by file:line;
   where in the body's step a too-steep top would be refused; `Solid`'s rise and run in whole millimetres; the tangent
   from `facing_of`.
6. **The two moved items** above: confirm or correct their sizes from the files.
7. **The recordings anew** (plan's table, 60 / 100, starred): `walk` gains a house roof and the steeper piece
   (plan point 9: a ramp [57, 0, 8] to [58, 1.5, 12] rising toward +x, with a platform to x 61, 6 m off `lane-walk`'s
   line); `walk_reaches.rs` reads the new parts; all three recordings frozen again on version 5. Count it; and check the
   piece's place against today's test scene and the aim line's planned window wall (its step d) for any overlap.

Return in short: one line per question with its count or fact, and the file of your read.
