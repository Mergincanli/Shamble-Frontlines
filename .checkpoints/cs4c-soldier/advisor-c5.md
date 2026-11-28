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
  Every "ticks inside" and "embedded-ticks" count in the four -fpo outputs is 0 (392 + 23 lines).

## Ruling 1. MOVE-AXES: APPROVE (a), decided here, with conditions
- **Why it is mine:** nothing fixes the move's frame: messages.rs:117-120 gives its length only, ADR 0001 part 5
  (0001-multiplayer-netcode.md:225, :234) says "the move vector" with length at most 1, and no draft names a frame. So
  it is a technical choice inside the documented vision, not an ADR change (escalation category 3) and not a design
  rule of his (category 2). No code reads a meaning yet (block 19, "Q3, narrowed").
- **Why (a):** his sandbox's movement takes its wish in the ground's own axes, length 0 or 1, and knows no camera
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
  2. The centre-inside exit: compare the four penetrations without the radius (x - min, max - x, z - min, max - z),
     the first least wins in the order -x, +x, -z, +z, and the axis is set to exactly the grown face (min - r or
     max + r). That is his sandbox's own form (yard.ts:342-350); the prototype's add-the-radius-then-step form
     (:229-232) is the one that differs, by at most an ulp. Record rust-reviewer's refinement as "the sandbox's form".
     His sandbox also takes the face exit when the centre is within 1e-6 m of the footprint (a squared distance of
     1e-12 or less, yard.ts:336), the prototype only at exactly 0 (:228): build the sandbox's threshold; bits differ
     only with a centre within a micrometre outside a footprint, which no sweep contact leaves (the sweep puts him on
     the grown face, a radius away). Low.
- **The re-query rule: APPROVE, with:**
  3. The re-query returns every shape around the new centre, all indices: is_wall's headroom and slope-head lookups
     read it (c5-wip/body.rs:190-242 read `near.shapes()`), while the pass goes on only over indices above the shape
     that moved him. That is exactly what the whole-world loop sees: each later shape judged at the new spot, every
     shape available to headroom and the slope head. The loop ends: each re-query follows a move at a strictly higher
     index, so at most one per shape.
  4. Every query's box holds the circle at its centre plus the most the later phases can carry him (the pull: the
     larger of the row's pull and the radius; the step-up's target overlaps the circle), as the WIP's sizing does
     (crates/sim/src/movement.rs:146-152); the same after the bounds' put-back. Each query is counted in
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
  11. One wording correction: the tick counts (210 / 240, 45 / 30, 150 / 120, 63 / 60) are the exact integer rule's
     (block 1.2), not his sandbox's. Worked from his sandbox's rule in doubles at 30 steps a second (my arithmetic in
     python3; not run in his sandbox): 0 on tick 211 (test text 241), the return level on tick 46 (31), full on tick
     150 (121); its double sums land up to a tick late. Keep the integers (the same on every target, and exactly his
     slider's 7 s, 5 s and 30 %). Row 42 and the report say "the exact rule's counts; his sandbox's doubles reach the
     edges up to one tick later", a recorded departure (Low). It goes to him as a non-blocking decision (STAMINA-TICK,
     below), since a tick of sprint is his to judge, not mine.
- **Row 43: APPROVE B1 to B5 as written.** His sandbox also puts the body back inside its edge after its wall passes
  and removes the speed from the whole displacement, the edge's included (yard.ts:355-356; movement.ts:147-157); its
  edge is a square yard less a fixed 0.5 m, the game's is the map's own bounds less the radius (MOVE-RULES row 8 (a)).
  12. Add B6, a recorded edge, no new rule: a centre started inside a block flush with a side, nearer that side. The
     pass pushes him past the side and the bounds put him back inside the block; pin what happens so a change shows,
     and list it in the report's known edges (only a fed row or a spawn inside a shape reaches it). Low.
- **Readings for rust-reviewer (asks; none stops the build; each stops only the pinning of a number it moves):**
  - R1 (Medium): his sandbox repeats its wall pass while anything moved, at most three passes (yard.ts:301, :353), then
    the edge; the prototype and this design run one. Every measured run ends with 0 ticks inside after one pass (all
    four .gate/rr19 -fpo outputs), so a repeat had nothing to act on there; it can matter only where a push-out lands
    him in another wall (row 41's last case; an inside corner from a start inside). Ask: b5, b6, b9, b12 and row 41's
    cases with the repeat; no bits differ: keep one pass and record it as a departure; any differ: the traces come to
    me before a pin.
  - R2 (Low): his sandbox removes the speed once, from the whole pass's net displacement (movement.ts:147-157); the
    prototype per shape (:236-237). Count the ticks with two or more moves in one pass in the measured runs; none:
    keep per shape and record.
  - R3 (Low): his sandbox judges the slope heads once per pass, at the pass's start (yard.ts:303), the prototype per
    shape at the current spot (:196); its set-back's width test includes the side lines (yard.ts:324), the
    prototype's excludes them (:201). Same ask: count, keep if never different, record.
- Notes: [C5-2] ruling 2 written: approve; conditions 1 to 12; readings R1 to R3 to rust-reviewer (block 20 or 21).
