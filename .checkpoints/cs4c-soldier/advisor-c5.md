# The advisor agent on C5: five rulings (2026-11-28, evening)

Brief: `advisor-c5-brief.md` (at 09ae2a62). Seat: a day-session subagent (SHAMBLE_ROLE unset, not the PR Advisor routine);
verdicts only, no edits beyond this file, no commits.

## Plan
1. Read: rust-reviewer-read.md "## Block 19" and its "Corrections"; block 11 (11.1 to 11.10) where the rulings touch it;
   the card's "Decisions taken" (his 28 Nov 12:10 message, FALL-STEP (c)) and the state of 20:2x (S1 to S3);
   c5-wip/body.rs; my earlier verdicts (advisor-steps1to7.md item 10, advisor-delta-*.md).
2. Check the cited code: crates/protocol/src/messages.rs:116-120, crates/sim/src/rules.rs:39-40 and :222,
   netcode-architect-read.md:93-96, rr-body-proto-7.rs:186-240 and :590-638.
3. Read the sandbox at be608cad (src/movement.ts, src/main.ts) for behaviour and line numbers only; quote nothing.
4. Rule 1 to 5 in order; a notes line after each.
5. Return one line per ruling, then Decisions needed and For Mustafa.

## Notes (one line per ruling, as they land)
- Read (step 1 to 3 of the plan, done): block 19 with its corrections (rust-reviewer-read.md:1328-1371); 11.1 to 11.10
  (:803-1021); the card's "Decisions taken" (:190-217) and the 20:20 state (:269-294); the saved answers file
  (.checkpoints/cs4-walk/mustafa-2026-11-28-answers.md:8, :27); the question file's MOVE-RULES (:9-37) and FALL-STEP
  (:256-275); c5-wip/body.rs; the WIP crates/sim/src/movement.rs:100-160 (it already eases before the jump and picks
  the rate by the wish, and still multiplies the share by `air_share`, :124-132); rules.rs:25-50, :205-240, :274-330,
  :355-380; messages.rs:109-130; ADR 0001 part 5 (docs/adr/0001-multiplayer-netcode.md:220-240); netcode-architect-read
  .md:88-100; rr-body-proto-7.rs:186-240, :249-311, :388-427, :563-640; rr-block20-brief.md. His sandbox at be608cad:
  src/movement.ts:68-110, :117-210; src/main.ts:247-283; src/camera.ts:27-62; src/yard.ts:296-357; src/push.ts:95-114;
  src/params.ts (the air control and stamina rows). Behaviour and line numbers only below; none of his lines.
- Spot-checks reproduced from block 19's own scratch (.gate/rr19/): out-b9-fpo.txt against out-b9-fnp.txt, line 43: the
  drop onto the stretch over the window ends at feet 0.0000 (z -0.4) with the push-out and at feet 3.0000 without it;
  trace-b9-fnp.txt holds 0x42573d70 = 53.80999756 (the window jitter) where trace-b9-fpo.txt holds 0x42566666 = 53.6;
  trace-b9 line 1433: 0x428b89e8 = 69.769348 without against 0x428b3333 = 69.6 with (the beam over a step's edge).
  Every "ticks inside" and "embedded-ticks" count printed in the four -fpo outputs is 0 (424 printed counts: 392 +
  23 + 9); I did not check that every run prints one.

## Ruling 1. MOVE-AXES: APPROVE WITH CONDITIONS, option (a), decided here
- **Why it is mine:** nothing fixes the move's frame: messages.rs:117-120 gives its length only, ADR 0001 part 5
  (0001-multiplayer-netcode.md:225, :234) says "the move vector" with length at most 1, and no draft names a frame. So
  it is a technical choice inside the documented vision, not an ADR change (escalation category 3) and not a design
  rule of his (category 2). No code reads a meaning yet (block 19, "Q3, narrowed").
- **Why (a):** his sandbox's movement takes its wish in the ground's own axes, never longer than one, and knows no camera
  (movement.ts:32-37 with the step at :68-99); the page builds that wish from the camera's forward and right vectors
  (main.ts:247-269), and that camera turns: a yaw the mouse drives and a turn setting (camera.ts:27-28, :45-47, :51,
  :62). A screen-frame wire would be wrong for any turned camera and would put a camera's sign into the hashed state.
  netcode-architect's own step-2 design already turns keys by the camera ("the eight keyboard directions at 0 yaw",
  netcode-architect-read.md:93-96), and ADR 0001's aim is a world point, so the move in world axes matches the
  command's other spatial field. rust-reviewer recommends it (block 19 Q3).
- **Conditions:**
  1. messages.rs's two doc lines say it in C5: move_x along the map's +x, move_y along the map's +z, in MOVE_REACH
     units; the page turns its keys into these axes from its own camera.
  2. The step builds the wish by division only (`f32::from(m) / 127.0`, then the cap); no negation of an `i8`
     anywhere in the sim, the room or the endpoint (`-move_y` overflows at -128). Row 38's direct feed of (-128, -128)
     stays.
  3. A test pins the axes: (127, 0) moves him toward +x and (0, 127) toward +z, from rest on open ground, by sign and
     by bits after 10 ticks. Plants: the axes swapped; move_y negated.
  4. netcode-architect (the protocol) and engine-architect (the boundary) read the doc lines in C5's review round;
     an objection comes back to me before C5's head is approved. Not a stop on building: only the intent line and
     two doc lines depend on it.
  5. Step 2's page: at today's camera (0, 14, 16) looking at the origin, W gives move_y = -127 (block 19, B19-4);
     step 2's keyboard test pins it. Carried to step 2's symbol table (my F5 condition of advisor-steps1to7.md).
- Notes: [C5-1] ruling 1 written: (a), mine; 5 conditions; owners confirm in the review round.
- Correction to ruling 1's evidence line: the sandbox's movement input is movement.ts:32-40 (its wish fields and their
  frame), not :32-37.

## Ruling 2. The push-out after the sweep, the re-query rule, rows 41 to 43: APPROVE WITH CONDITIONS
- **What this supersedes:** my approval of 11.1 2e as written ("the one sweep ... then the set-back pass for ramps",
  advisor-steps1to7.md, its verdict on block 11): block 19 Q1 names the gap and measures it; I reproduced three of its
  numbers (notes above). Test 15's plant "the wall pass as a push-out" now reads "a push-out in place of the sweep"
  (block 19 Q1).
- **The pass, as built:**
  1. One loop over the shapes in rising index, as the prototype's walls() (rr-body-proto-7.rs:186-240), "is a wall"
     judged at the current centre and the test feet; a ramp with his centre within its width and over its slope gets
     the set-back (G6's guard, test 10); any other wall his circle overlaps pushes him out, the speed into it removed;
     then the bounds once. The measured one-pass form; the readings R1 to R3 below are asks, not build defaults.
  2. The centre-inside exit: compare the four distances from his centre to the footprint's faces, without the
     radius; the first least wins in the order -x, +x, -z, +z, and the axis is set to exactly the grown face (the
     face plus or minus the radius). That is how his sandbox leaves a block (yard.ts:342-350); the prototype adds the
     radius to each and steps by it (:229-232), which can differ by an ulp, and on a near tie by the face chosen.
     Record rust-reviewer's refinement as "the sandbox's form". The tie case (item 9) pins it. When the centre is
     outside the footprint, the radial exit stays the prototype's (any nonzero distance, :228); R4 below is the
     sandbox's other threshold, an ask.
- **The re-query rule: APPROVE, with:**
  3. The re-query returns every shape around the new centre, all indices: is_wall's headroom and slope-head lookups
     read it (c5-wip/body.rs:190-242 read `near.shapes()`), while the pass goes on only over indices above the shape
     that moved him. That is exactly what the whole-world loop sees: each later shape judged at the new spot, every
     shape available to headroom and the slope head. The loop ends: each re-query follows a move at a strictly higher
     index, so at most one per shape.
  4. Every query's box holds the circle at its centre plus the most the later phases can carry him (the pull: the
     larger of the row's pull and the radius; the step-up's target overlaps the circle), as the WIP's sizing does
     (crates/sim/src/movement.rs:150-156 as read; the file moves while C5 is built); the same after the bounds' put-back. Each query is counted in
     `QueryCounts` (nothing reads a count, Q-1).
  5. **Totality (Medium).** The first box comes from the row's own velocity and pull, and a fed or restored row can
     hold any f32. A non-finite or huge reach must give a box clamped to the map's bounds (NaN read as the whole
     bounds), with no panic, no allocation and no unbounded loop. Test: a fed row with velocity (f32::MAX, NaN) and
     pull (infinity, 0) steps 30 ticks under row 24's counting allocator: no panic, nothing allocated. NaN's bits are
     not claimed equal across targets (WebAssembly does not fix a NaN's sign); honest play never makes one.
  6. **The control.** Every case of rows 6 to 20 and 41 to 43 runs twice, with the tree's candidates and with
     `Near::every` (c5-wip/body.rs:157), per-tick bits equal. That is the proof the re-query meets the whole-world loop.
- **Row 41: APPROVE with additions.**
  7. The six cases as the brief lists them, on his table (radius 0.4): the window's top held at 53.6 on every tick
     from first contact (no 53.81 / 53.92); the drop onto the stretch put off to feet 0 (the prototype ends at z -0.4,
     .gate/rr19/out-b9-fpo.txt:43); the beam over a step's edge 0 ticks inside at 13.27 (no 69.7693); the start inside
     the ledge on 38.4 after tick 1; the push-out onto the abutting 0.3 m step stands at 0.3; the wide block into a
     higher-index wall outside the first box.
  8. Each case also asserts the speed into the face he left through is 0 after that tick (plant: the speed kept).
  9. A tie case: a centre exactly at a square footprint's centre leaves through -x onto min - r by bits (plant:
     another tie order).
  10. The last case's expected end comes from the every-shape control, by bits, from the layout block 20 item 1
     gives; it is not pinned before. Plants: the re-query left out (the stale candidates miss the higher-index wall);
     the re-query restarting at index 0, if that differs on the case.
- **Row 42: APPROVE the corrected form** (block 19's corrections, rust-reviewer-read.md:1368). It agrees with his
  sandbox's rule and its order (movement.ts:68-89: drain while wanted and not locked, lock at 0, else refill capped
  at full and unlock at or above the return level, then the sprinting flag; the sprint wanted needs a move; the air
  does not stop the drain).
  11. One wording correction, and an ESCALATE (non-blocking, STAMINA-TICK below): the tick counts (210 / 240, 45 / 30, 150 / 120, 63 / 60) are the exact integer rule's
     (block 1.2), not his sandbox's. Worked from his sandbox's rule in doubles at 30 steps a second (my arithmetic in
     python3; not run in his sandbox): 0 on tick 211 (test text 241), the return level on tick 46 (31), full on tick
     150 (121); its double sums land up to a tick late. Keep the integers (the same on every target, and exactly his
     slider's 7 s, 5 s and 30 %). Row 42 and the report say "the exact rule's counts; his sandbox's doubles reach the
     edges up to one tick later", a recorded departure (Low). Built as the integers meanwhile; whether a tick of
     sprint matters is his to judge (feel), not mine.
- **Row 43: APPROVE B1 to B5 as written.** His sandbox also puts the body back inside its edge after its wall passes
  and removes the speed from the whole displacement, the edge's included (yard.ts:355-356; movement.ts:147-157); its
  edge is a square yard less a fixed 0.5 m, the game's is the map's own bounds less the radius (MOVE-RULES row 8 (a)).
  12. Add B6, a recorded edge, no new rule: a centre started inside a block flush with a side, nearer that side. The
     pass pushes him past the side and the bounds put him back inside the block; pin what happens so a change shows,
     and list it in the report's known edges (only a fed row or a spawn inside a shape reaches it). Low.
- **Readings for rust-reviewer (asks; none stops the build; each stops only the pinning of a number it moves):**
  - R1 (Medium): his sandbox repeats its wall pass while anything moved, at most three passes (yard.ts:301, :353), then
    the edge; the prototype and this design run one. Every inside count printed in the four .gate/rr19 -fpo outputs
    after one pass is 0 (424 counts; not checked that every run prints one), so a repeat had little or nothing to act
    on there; it can matter only where a push-out lands
    him in another wall (row 41's last case; an inside corner from a start inside). Ask: b5, b6, b9, b12 and row 41's
    cases with the repeat; no bits differ: keep one pass and record it as a departure; any differ: the traces come to
    me before a pin.
  - R2 (Low): his sandbox removes the speed once, from the whole pass's net displacement (movement.ts:147-157); the
    prototype per shape (:236-237). Count the ticks with two or more moves in one pass in the measured runs; none:
    keep per shape and record.
  - R3 (Low): his sandbox judges the slope heads once per pass, at the pass's start (yard.ts:303), the prototype per
    shape at the current spot (:196); its set-back's width test includes the side lines (yard.ts:324), the
    prototype's excludes them (:201). Same ask: count, keep if never different, record.
  - R4 (Low): his sandbox takes the face exit, not the radial one, when the centre is within a micrometre outside the
    footprint (yard.ts:336), the prototype only at exactly 0 (:228). In f32 a nonzero gap that small exists only
    within 16 m of the map's origin (the spacing of f32 values is 1.9e-6 m from 16 m up, 9.5e-7 m from 8 m), and no
    sweep contact leaves one (the sweep puts him a radius away, on the grown face). Ask: count in the measured runs;
    never different: keep the prototype's and record.
- Notes: [C5-2] ruling 2 written: approve; conditions 1 to 12; readings R1 to R4 to rust-reviewer (block 20 or 21).

## Ruling 3. The easing's order: APPROVE WITH CONDITIONS (the sandbox's order, recorded as a departure from 11.1's letter)
- **Basis.** MOVE-RULES (a) took his sandbox's rows as the game's starting rules, and row 8 names the two easing values
  and the one for the air (question file :28-31; answers :8). 11.1 2c itself says it follows the sandbox's order
  (movement.ts:104-139); its easing at 2d, after the jump and the vertical phase, departs from the order it cites. His
  sandbox: the stamina and the speed (movement.ts:68-92), then the easing with the grounded flag as the tick began
  (:91-99), then the jump (:104-108), then the arc and the rest (:117-210).
- **Finding (Low, wording):** the brief rests this on FALL-STEP (c)'s "The game does what my sandbox does." That
  sentence answered one question, the fall onto a slightly higher top (question file :256-275; answers :27). As in my
  Q2 of advisor-steps1to7.md, cite it only as the same leaning, never as his rule for the easing, in the report too.
- **Conditions:**
  1. The report's departures list names it: 11.1 2d moves before 2b, the air share chosen by the grounded flag as the
     tick began; basis as above. No pin moves: at 100 % both orders give the same bits, and both tables hold 100 %.
  2. The new test on a made table (air control 50 %, the speed-up and stop times different, for example 0.164 and
     0.25 s): (a) the jump tick eases at the ground share; (b) a landing tick eases at the air share, both for a landing
     in standing (2h) and for the landing crossing (2c); (c) a walk-off tick eases at the ground share; (d) an in-air
     step-up tick at the air share. Plants: the easing after the jump (red on (a)); the easing after the crossing (red
     on (b)'s crossing case).
  3. **The rate's choice is by the wish (Low):** the speed-up share whenever the wish is not (0, 0), the stop share
     when it is (movement.ts:95; the WIP does this, movement.rs:119-129). rules.rs's doc of `ease_up` and `ease_stop`
     (:36-37: "when he speeds up, and when he slows or stops") says otherwise and is corrected in the same commit. The
     made-table test adds: sprint released with the wish held (the target falls) eases at the speed-up share; a
     reversal with the wish held, the same. Plant: the choice by whether the speed rises. Unpinned on both of today's
     tables (equal times), like the air share.
- Notes: [C5-3] ruling 3 written: approve the sandbox's order; 3 conditions; FALL-STEP's wider use a Low finding.

## Ruling 4. The air share's form: APPROVE WITH CONDITIONS, option (a), decided here
- **Basis.** MOVE-RULES (a) row 8, the air value as his sandbox has it: the air control scales the easing's rate
  inside the exponent (movement.ts:95-97). Air control is one of his exported sliders, 0 to 100, starting at 100
  (params.ts, its air control row; content's range closed 0 to 100, crates/content/src/movement.rs:27). Under
  rules.rs's form (:39-40, :222) a later Export under 100 would steer in the air differently from his sandbox: at 50 %
  with 0.164 s, 0.2086 of the gap a tick in his form against 0.1869 in ours (re-derived: 1 - exp(-ln 10 x 0.5 /
  (0.164 x 30)), and 0.5 x (1 - exp(-ln 10 / (0.164 x 30)))). His sandbox settles it, so it is not a design decision.
- **Conditions:**
  1. His order of operations: the rate ln 10 / T first, then times air_control_pct / 100, in f64, then
     `share_per_tick(rate, DT_S)` (movement.ts:95-97). Not "the time over the air share": T / a passes through an
     infinity at 0 % and rounds differently.
  2. `Rules` loses `air_share` and gains the two air shares (the names are the main session's), each worked out once.
     At 100 % the factor is exactly 1.0, so each air share equals its ground share by bits: an assert in test 2. No pin
     moves (no recorded digest of `Rules` exists; T-B compares two builds, not a pin).
  3. Test 2 updated: the field-reach table (rules.rs:355-380): air control reaches the two air shares, the speed-up
     time reaches its ground and air shares, the stop time likewise; `numbers` (:274-330) names both. The air shares
     against the decimal reference within 1 ulp at 0 %, 1 %, 50 % and 100 %, at 0.02 s and 5 s (the content's time
     range, (0, 5]); the 1 ulp claim on block 17 Q4's domain (a rate of 0 or at least 1e-7 per second; below that the
     bits still match on every target). 0 % gives exactly 0.
  4. The step takes the air share by the grounded flag as the tick began (the WIP multiplies, movement.rs:130-131).
     Plant: the old multiply form, red at 50 %.
  5. It changes C3's committed rules.rs: the report names it as such and supersedes block 1's F9 ("the air share
     multiplies the one in use"); 11.6's rules.rs line and the symbol diff list the removal and the two additions.
- Notes: [C5-4] ruling 4 written: (a); 5 conditions.

## Ruling 5. Three readings
- **(i) The push's sweep: APPROVE WITH CONDITIONS.** 11.1 item 3's letter: our one sweep, the same wall test, no skin,
  at the feet after standing.
  1. Firm: the push changes no velocity. His sandbox's push writes the position alone and leaves the speed
     (push.ts:95-114), and the prototype's push sweep touches no speed (rr-body-proto-7.rs:564-584). Block 20 item 2 already
     asks for the sweep with the speed slide off.
  2. His sandbox's push ends in the same wall rule as the walk (push.ts:112). Whether the walk's wall pass (and the
     bounds) follows the push's sweep is settled in the same re-run of block 6 F's 16 cases, both ways; the answer
     comes to me with block 20 before any push number is pinned.
  3. The push asks the tree for its own box (it moves up to 0.25 m from where the walk left him), counted.
- **(ii) Test 21's tolerance: APPROVE the order (cause first), with conditions.** His words (answers :24): "The
  collision library stays the check on our own sweeps for every shape the game uses, the ramp included, before the
  movement step counts as done."
  1. 2 mm is not reported as the library's precision, and step 1 does not count as done on it, until block 20 item 4
     names the cause (my condition 3 of advisor-steps1to7.md:90-91 stands).
  2. If the cause is our sweep, it is a defect, fixed before step 1 counts as done.
  3. If it is the measure's (along a grazing move) or the 2.5D form's by design (for example our ramp side treated as
     a wall over its whole length, where the library's side face ends at the slope line), the test compares on the
     measure the cause justifies, at the tightest tolerance that holds, with a plant at that scale.
  4. The report shows row 21's 1e-5 beside the new tolerance, with the cause. Any tolerance above 1e-5 comes back to me
     with the cause before it is pinned; a check that does not hold would be High.
- **(iii) The keyboard's diagonal: ESCALATE (non-blocking, DIAG-SPEED below); recorded meanwhile.** (89, 89)
  over 127 walks at 0.9911 of his speed; his sandbox divides by the length (main.ts:267-269), so exactly 1. Whether
  0.9 % is felt is a controls and feel call, his (escalation category 1), not mine. Nothing in C5 hangs on it; the
  fix, if any, is step 2's (the page) or a rule in the wish. Nothing changes until he answers. A STATUS follow-up
  named for step 2.
- Notes: [C5-5] ruling 5 written: (i) positions only, the pass after the push measured both ways; (ii) cause first;
  (iii) to him, non-blocking.

## Decisions needed (for Mustafa, none blocking; each into the question file with this recommendation)
- **DIAG-SPEED:** should a keyboard diagonal walk at exactly his full speed, as in his sandbox? Why it matters: the wire
  carries whole numbers up to 127, so the diagonal (89, 89) is 0.9911 long and he walks it 0.9 % slower than straight;
  his sandbox walks both at exactly full speed. Options: (a) leave it (0.9 % slower on diagonals); (b) in step 2, a
  rule in the wish: a move at least as long as the keyboard's diagonal counts as full length (one whole-number
  compare; a gamepad stick's last 0.9 % also becomes full speed); (c) the page sends something else (not possible:
  (90, 90) is longer than 127 and the room refuses it). Recommendation: (b) in step 2, so the game matches his sandbox;
  (a) costs nothing if he does not feel it. Default until he answers: nothing changes (no rule is built).
- **STAMINA-TICK:** should the sprint last exactly his slider's time, or one tick longer as his sandbox's sums give?
  Why it matters: the game counts stamina in whole units, so 7 s of sprint is exactly 210 ticks and the return at 30 %
  exactly 45 ticks; his sandbox adds fractions and, worked out at 30 steps a second (not run in his sandbox), reaches
  them on ticks 211 and 46: 33 milliseconds later. Options: (a) exactly the slider's times (the game's integers, the
  same on every computer); (b) mimic the extra tick. Recommendation: (a); the extra tick comes from rounding, not from
  any value of his. Built as (a) meanwhile; his word can change it.

## For Mustafa
1. Answer DIAG-SPEED (the question file): nothing is built for it until you do.
2. Confirm or overrule STAMINA-TICK (the question file): it stays as built (exactly the slider's times) meanwhile.

## Not checked
- No Rust built or run, and the gate not run: C5 is work in progress with no head to judge.
- Block 19's numbers beyond the three I reproduced from its scratch; rows 42 and 43's numbers (worked by
  rust-reviewer, not run by anyone yet).
- His sandbox not run; the stamina sums worked from its rule at 30 steps a second only.
- Test 21 (its cause is block 20 item 4's).
- The work-in-progress files (c5-wip/body.rs, crates/sim/src/body.rs and movement.rs) moved while I read them; their
  line numbers are as read.

## Process slip
- One of my shell calls ran `git status` after a grep in the same command, against his git-first rule (answers :33).
  It was read-only and changed nothing.

## Return
- 1 MOVE-AXES: APPROVE WITH CONDITIONS, (a), decided here; doc lines in messages.rs, no i8 negation, an axes test, owners confirm in
  C5's review, step 2 pins W = -127.
- 2 Wall pass and re-query: APPROVE WITH CONDITIONS; the sandbox's centre-inside form; full candidate set on re-query;
  totality for non-finite rows; the every-shape control; rows 41 to 43 approved with additions; row 42's tick counts
  ESCALATE (STAMINA-TICK, non-blocking); R1 to R4 to rust-reviewer.
- 3 Easing order: APPROVE WITH CONDITIONS; departure recorded on MOVE-RULES (a) row 8; the made-table test; the rate
  chosen by the wish.
- 4 Air share: APPROVE WITH CONDITIONS, (a); his order of operations; test 2 updated; the old form as the plant.
- 5 Readings: (i) APPROVE WITH CONDITIONS, positions only, the pass after the push measured; (ii) cause first;
  (iii) ESCALATE, non-blocking (DIAG-SPEED).
DONE
