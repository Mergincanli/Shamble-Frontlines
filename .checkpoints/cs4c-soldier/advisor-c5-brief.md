# The advisor agent on C5: five rulings (brief, 2026-11-28, 20:2x Amsterdam)

You are the project's advisor agent. Work from main's `.claude/agents/advisor.md`. Change-set 4c-2 ("the first soldier"),
step 1, commit C5 (the movement), on branch `claude/ecstatic-wozniak-5cbdzs` (worktree
`/home/user/Shamble-Frontlines/.gate/cs4b-2`). The approved design is rust-reviewer's block 11
(`.checkpoints/cs4c-soldier/rust-reviewer-read.md`, 11.1 to 11.10) with your verdicts in `advisor-steps1to7.md`,
`advisor-delta-step1.md` and `advisor-delta-c2c3.md`. Mustafa is away until Sunday 29 November 12:00. His message of 28
November 12:10 (saved in the card `.checkpoints/cs4c-soldier.md`, "Decisions taken") says: "The advisor agent decides
what it may decide", and FALL-STEP (c): "The game does what my sandbox does."

Read: `rust-reviewer-read.md` "## Block 19" with its "Corrections" (they supersede its first answers); the card's state
of 20:2x (the sandbox readings S1 to S3 by file and line at Testlines commit be608cad); `c5-wip/body.rs` (the work in
progress). The sandbox is Mustafa's own repository `Shamble-Testlines`; its commit be608cad is already in this
repository's object store (`git show be608cad:src/movement.ts`, `git show be608cad:src/main.ts`). Read it only; quote
none of its lines into any file (the game repository is public): behaviour and line numbers only.

Rule on each; for each give APPROVE, APPROVE WITH CONDITIONS, or ESCALATE (with the question for Mustafa in plain words).

1. **MOVE-AXES: what the wire's `move_x` and `move_y` mean.** Today nothing says (`crates/protocol/src/messages.rs:116-120`
   gives the length only); no code reads a meaning yet (block 19, "Q3, narrowed"). Evidence: his sandbox's page turns
   W, S, A and D into the map's axes from its camera's forward and right vectors and hands the movement a wish in map
   x and z (main.ts:250-269 at be608cad); the movement code knows no camera. netcode-architect's step-2 design keeps
   "the eight keyboard directions at 0 yaw" (`netcode-architect-read.md:93-96`), so it already turns keys by the
   camera. rust-reviewer (block 19 Q3): a sign in the simulation would sit in the hashed state and be wrong for a
   turned camera; never negate the `i8` (`-move_y` overflows at -128). Options: (a) the map's axes: `move_x` along +x,
   `move_y` along +z; the page applies its camera (today's camera at (0, 14, 16) looking at the origin makes W
   `move_y = -127`); messages.rs's doc says so in C5; (b) screen up: the simulation works z out as `0.0 - y`. My
   recommendation: (a). Say whether you decide it or whether netcode-architect (the protocol) and engine-architect
   (the boundary) must answer first. Only the line that builds the step's intent and the wire's doc wait on it; the
   step takes its wish in map axes either way.

2. **2e corrected: the push-out after the sweep returns** (block 19 Q1, measured; your item 10's design had "the sweep,
   then the set-back pass", rust-reviewer's own gap). The wall pass: one loop over the shapes in rising index order as
   the prototype's `walls()` (`rr-body-proto-7.rs:186-240`), judging "is a wall" where he stands at that moment; a ramp
   with his centre within its width and over its slope gets the set-back; any other wall his circle overlaps pushes
   him out with the speed into it removed (a centre inside a footprint leaves through the face of least overlap, ties
   -x, +x, -z, +z, exactly onto the grown face: rust-reviewer's refinement, at most an ulp from the prototype and only
   there); then the bounds: a centre past a side's limit is put on it, the speed into it removed. **The candidates:**
   whenever the pass changes his centre (by bits), the tree is asked again around the new centre and the pass goes on
   at the next higher index (so it meets exactly what the prototype's whole-world loop meets); the same after the
   bounds' put-back, and for the phases after the pass; the first query is sized from the row's own speed and pull,
   not from assumed most values (a fed or restored row can hold anything). New rows for 11.7: **41** (the wall pass:
   the window top held at 53.6, the drop put off the wall, the beam over a step's edge 0 ticks inside, a start inside
   the ledge put out at 38.4 on tick 1, a push-out onto an abutting 0.3 m step stands at 0.3, and a push-out out of a
   wide block into a higher-index wall outside the first query's box), **42** (the stamina, both tables, edges as his
   old game and his sandbox have them: block 19 "Q2" corrected; his sandbox movement.ts:68-84 agrees), **43** (the
   bounds: B1 to B5), each with block 19's plants. Approve or correct the rows and the re-query rule.

3. **The easing's order: a departure from 11.1's letter.** 11.1 puts the easing at 2d, after the jump (2b) and the
   vertical phase with its landing crossing (2c). His sandbox eases the horizontal speed before the jump, reading the
   grounded flag from the tick's start (movement.ts:91-99, the jump at :104-108). The flag matters only through the air
   share; at air control 100 % (his table and the test text) both orders give the same bits, so no row on either table
   can tell them apart. I propose the sandbox's order (FALL-STEP (c)'s "the game does what my sandbox does"), recorded
   as a departure from 11.1's letter, and one new test on a made table with air control under 100 that pins the jump
   tick and a landing tick, each wrong order a plant.

4. **The air share's form.** His sandbox scales the easing's rate in the air (the share a tick is 1 - exp(-rate x air
   x dt), movement.ts:95-97); `crates/sim/src/rules.rs` (C3, committed) keeps one air share that multiplies the share in
   use (rules.rs:39-40, :222; rust-reviewer block 1, "the air share multiplies the one in use; with today's values row
   8 (a) and (c) give the same bits, F9"). Same bits at 100 %; at 50 % with a stop time of 0.164 s the sandbox closes
   0.209 of the gap a tick against our 0.187. Options: (a) take the sandbox's form now: `Rules` gains the two air shares,
   each worked out once by `fmath::share_per_tick` from the time over the air share (bits unchanged at 100 %, no pin
   moves), with its tests and plants; (b) keep rules.rs's form, a STATUS follow-up named for the change-set that first
   lets the slider move. My recommendation: (a), because his Export carries the slider today and a later Export at
   under 100 would then feel different from his sandbox. Nothing is built for this until you rule.

5. **Three readings to record (no action unless you say so):** (i) the push's sweep: 11.1 item 3 says "the pushed move
   goes through the same sweep"; the prototype's push (`rr-body-proto-7.rs:590-638`, `WallRule::Sweep`) used its older
   `sweep_move` (a skin, the older wall test) and no wall pass after it; I propose 11.1's letter (our one sweep, the same
   wall test, no skin), told to rust-reviewer, which is asked to re-run block 6 F's 16 push cases that way. (ii) test
   21's tolerance: 2 mm in place of row 21's 1e-5 (widest gap 1.22 mm, on the ramp); rust-reviewer is asked for the
   cause before it is reported as the collision library's. (iii) the keyboard's diagonal: with the wish over 127, the
   diagonal (89, 89) walks at 0.9911 of his speed where his sandbox walks at exactly 1 (main.ts:267-269 divides by the
   length); 0.9 %, not felt; step 2's page or a later rule may close it.

Write your answer to `/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/advisor-c5.md` (plan first,
then a notes line after each ruling, so a restart continues), and return a short summary: one line per ruling with its
verdict and conditions. Edit no other file. Severity scale: CLAUDE.md's.
