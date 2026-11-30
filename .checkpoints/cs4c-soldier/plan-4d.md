# Plan: change-set 4d, "Sights", and the end of Walk (builder V6; revision 4 of 2026-11-30 01:33 Amsterdam; approved by the advisor agent on nine conditions, which are written in)

Plans only (his GO-ON (a), `docs/DECISIONS.md`): no code of 4d before 4c-2's last step is pushed. 4c-2's steps 6b and 7
wait for CI's raised Chromium limit (Tuesday 1 December, 20:00). His words below are copied by script from his saved
messages (`.gate/mustafa-2026-11-29-walk-results.md`, `.gate/mustafa-2026-11-29-six-answers.md`), never typed, by
`plan-4d-fill.py` beside this file. The draft it fills and an agent's index of every source are outside git
(`.gate/notes/4d/`: an index, no source of his words).
**Base:** by his answer to BASE-4D (section 8); until then nothing is built. **This plan must outlive 4c-2's close:**
the notes leave the tree there, and this file goes to 4d's branch as its first commit.

## 1. What 4d is
- **The approved plan** (Walk's, revision 4, his go of 2026-11-25; `.checkpoints/cs4-walk/plan.md:310-383`): step 1,
  aiming down sights; step 2, the old tuning's import with its report and the development reload of content; step 3,
  the frame-cap setting with its smoothness readings and the SIMD reading. About 1,210 lines, planned 2,200, stop line
  2,750, seven reviewers in rounds.
- **Since then, his words:** the aim line, aim close, the slope limit with a steeper piece, vision "for 4d's plan",
  camera and aim "as one package", Shoot right after 4d; and the lean rules (one review pass, at most three reviewers,
  plants and the verifier once, at the end of Walk, which is 4d).
- **What he sees after 4d:** he holds the right mouse button: he walks at 0.55 of his speed and cannot sprint, the
  camera goes into its sights mode, and his aim line shows from the gun's tip, following his mouse every frame. Close
  to his body the aim keeps what it was. A slope steeper than 45 degrees cannot be stood on; both roofs still can.

## 2. His words that bind it
- **The aim line** (his answers of 29 November, item 3): "For 4d's plan, my aim line is this: it starts at the gun's tip, for every weapon; it shows only while I aim down the sights; it is drawn every frame from my own mouse, so it never trails; and it agrees with the shot, so what the line shows as free is free for the shot. If the plan cannot hold that last point, it says so, with the cheapest way that can."
- **Aim close** (walk results, item 2): "0.3 m, from my sandbox export. Keep it tunable."
- **Slopes** (walk results, item 4): "Walkable slopes up to about 45° to start; steeper means sliding off." His answers, items 6 and 7: "SLOPE-WHERE: (b), in 4d as its own step. One tunable number, 45 degrees to start: a steeper surface cannot be stood on and the soldier slides off it. Steps and ledges keep their own rule (step_up_m). Both house roofs stay walkable." "SLOPE-SCENE: (a). One piece clearly steeper than the limit, in the yard; the houses stay as they are."
- **Vision** (walk results, item 6): "An enemy counts as seen when its head or chest is visible." "Eye height 1.65 m, as in Testlines, tunable in dev settings."
- **Camera and aim** (walk results, item 3): "Movement must feel right first. Camera and aim come second, as one package: the camera decides what you can see, and so what you can shoot."
- **The order** (walk results, item 7): "Main line from Monday: walking, then aiming with the camera, then shooting, all with the placeholder look. Don't wait for the look." "This moves shooting up: right after the soldier and sights (4c-2, 4d), ahead of Twelve, Look and Lag."
- **MOVE-RULES rows 6 and 7** (28 November; `docs/archive/DECISIONS-to-2026-11-28.md:203`): confirmed again at 4d.
  Row 6: Q aims too, beside the right button. Row 7: the sights camera tips toward the point the cursor marks in the
  resting view, never so far that his feet leave the screen.
- **Vaulting** (walk results, item 5): nothing to build; he is told if 4d makes it harder. It does not: the slope
  limit is one number and one test of a surface's grade, and a vault would be a move of its own beside it.

## 3. The steps (each its own green commit; lines as code / tests, bottom-up)
| # | Step | What it builds | Lines |
|---|---|---|---|
| 0 | Docs first | This plan as approved; his answers to section 8 in `docs/DECISIONS.md` (new form, by script); STATUS's lines | - |
| 1 | Sights in the simulation | One more held button in the post and the command (the wire's `buttons` has room). The rule, the same in the old game and his sandbox (the approved plan, section 10): 0.55 of the walk while held (`Rules::ads`, carried since 4c with no reader); no sprint, and aiming ends a sprint the same step; letting go with Shift held resumes it at once; stamina refills while aiming; he may aim in the air, Space still jumps. The aiming flag (the next free bit of a soldier's row: bit 5 in the state, bit 4 in the block's row) in the state and its hash, the snapshot and the block (lane 2's W1). `ready` stays "gun up" unless SPRINT-DELAY-4 is (b) | 170 / 260 |
| 2 | The button and the sights camera | The page: the right mouse button held is the aiming button (and Q, by row 6); let go on blur (3B-BLUR-TEST's button half). The camera's sights mode with his Export's `aim_down_sights` numbers in the camera's content kind (through the Testlines tool, never typed), in the panel, and row 7's two changes | 300 / 350 |
| 3 | His aim line | Section 4. The shot's start gets its one home: his Export's `shot_geometry.gun_height_m` (1.36 m above the feet) in the movement table and one function of the simulation, which Shoot's hitscan will call. The development line of 4c-2 goes; the sights' line comes: drawn from the gun's tip, only while aiming, ending where a shot from the shot's start toward this frame's aim point stops, cast on the page every frame by a TypeScript copy of the simulation's cast that a committed vector holds to it bit for bit. The page turns his own figure by the simulation's own facing rule each frame | 320 / 380 |
| 4 | Aim close | One number from his Export (`shot_geometry.aim_dead_zone_m`, 0.3) in the movement table: an aim nearer his centre than that, measured on the ground, leaves his facing and his aim as they were. That his "aim close" is this number is a reading, the advisor agent's ruling of 2026-11-30 (the Export's own note: "an aim point closer than the dead zone (on the ground) keeps the aim the soldier had"); he sees it at the Brave check and can correct it there | 40 / 90 |
| 5 | The slope limit | One number in the movement table, 45 degrees (his typed word: marked so, as LOOK-FOLLOW is, so no Export replaces it unseen). A surface steeper than it is no top to stand on: he slides off it; one of exactly 45 degrees is walkable (the advisor agent's reading of "up to about 45"). Steps and ledges keep `step_up_m`. The test scene gains one piece in the yard clearly steeper (a ramp of about 56 degrees); the houses stay. Roof A is 43.67 degrees, 1.33 under the limit: the test of a grade is in whole rise and run against the limit's tangent, computed once at load, and tested at both sides of 45 | 200 / 320 |
| 6 | Vision | By his answer to VISION-4D (section 8). If (b): the check as a function of the simulation with its two numbers, tested on the scene, with no caller until Shoot's dummies | 90 / 160 |
| 7 | The recordings anew | `walk` gains aimed stretches, a house roof and the steeper piece; `lane-walk` and `walk` are made anew on content frozen again; `walk_reaches.rs` reads the new parts; the four runs (native, Node, Chromium, Firefox) and PM-0004-19 and -21 again (the browsers' compare of the query counts is 4c-2's step 7's, and runs here again) | 120 / 200 |
| 8 | What the approved plan builds last | The old tuning's import with its report (PM-0005-14); a saved content file reaching the Worker within a second in development (PM-0005-10, PM-0002-31); the frame-cap setting and its readings on the lane recording through 4c-2's paced replay (PM-0003-42, for his pick); the SIMD reading (PM-0004-25). By his answer to BUILT-LAST they stay here or move behind Shoot's first half | 380 / 450 |
| 9 | The end of Walk | One plant run over every test of 4c-2 and 4d that has no plant (the card's list; the three planted divergences on `walk` of PM-0004-21; the far corner's skin plant); the verifier once; then the close | notes |

**Size:** about 1,620 code and 2,210 tests, 3,830 counted lines (3,000 without step 8), against the approved 2,200.
The new vector of step 3 is a generated file and counts by the count's own rule. A stop line is his to set
(SIZE-4D, section 8).

## 4. The aim line: what can hold, and what cannot before Lag
Two facts first. **The line's start and the shot's start are not one point today.** The drawn gun's tip is 1.25 m up,
0.92 m ahead of him and 0.16 m to his right (`packages/client/src/soldier/stand-in.ts`, `GUN_TIP`); his Export's shot
leaves "from the gun height above the feet", 1.36 m (`content/source/testlines-export.json`, `shot_geometry`); and the
simulation has no shot start at all. **And the tip turns with the server's facing**, which reaches the picture one to
three ticks late: swinging the mouse while standing, the line's near end trails today.

His four points, and what 4d does with each:
1. **From the gun's tip, for every weapon.** Yes for the drawing: the line is drawn from the figure's gun tip
   (`gunTip`), which a weapon's own data replaces in Shoot. The stand-in's gun bar is raised to the shot's height, so
   the tip sits at 1.36 m (the placeholder figure is ours; the look is not touched; he sees it, so it is a step of
   his Brave list).
2. **Only while he aims down the sights.** Yes: the page draws it while its own aiming button is held, with no wait
   for the server's flag.
3. **Every frame from his own mouse, so it never trails.** Yes, at both ends: the page works it out itself. The
   page "never instantiates Wasm and makes zero calls into it" (ADR 0002 part 5; PM-0002-2), and the Worker answers
   once a tick, 30 times a second, which by my reading (not measured) is the trailing he saw. Two ways stay inside
   ADR 0002. **The one not taken:** the Worker answers every frame's post with that frame's cast. It costs the page a
   message each frame (CI reads 655 to 723 bytes for each block the page receives, against a limit of 322 a frame)
   and the answer is a frame behind. **The one taken:** the page gets a cast of its own in TypeScript over the map's
   shapes, which it already holds to draw the scene: the cursor's ray to the aim point (the first shape within reach,
   else the ground, rounded to whole centimetres and held inside the map's box, as the endpoint does it). And the page
   turns his own drawn figure by the simulation's own facing rule each frame, the keep cases included (no aim yet, and
   from step 4 an aim closer than 0.3 m, leave the facing as it was: the facing depends on what came before, so the
   copy carries the whole rule and the vector covers it); the server's facing still decides every other soldier's.
   Two casts over at most 512 shapes a frame, in buffers made once (risk 6).
4. **It agrees with the shot: what it shows as free is free for the shot.** The line's far end is where a shot stops:
   a second cast, from the shot's start (his feet's place, 1.36 m up: the Export's `gun_height_m`, one of its
   constants and not of its tunable values, marked in the content as `look_height_m` is, so no later Export replaces
   it unseen) toward the aim point, cut at the first shape. So
   the line shows the shot's own path, whatever the tip's offset: if cover between him and the tip stops the shot, the
   line shows no free stretch. In two parts, said plainly.
   - **Standing still: yes, to the centimetre, for every static shape.** The page's cast is a copy of the
     simulation's (`crates/sim/src/collision.rs`, `cast_ray`; `crates/sim/src/aim.rs`, `aim_point`; the new shot
     start): the same operations in the same order in 32-bit floats (a 64-bit result rounded once to 32 bits is the
     32-bit result for add, subtract, multiply and divide). The simulation writes a committed vector of seeded rays
     and shot paths with their answers by bits (the test scene and the static world proof's maps), and the page's
     copy must give every answer. The copy covers every branch of the two functions: boxes, ramps, the tie that goes
     to the lower index, the reach and the limit's cut, numbers that are not finite, the rounding to whole
     centimetres, the hold inside the map's box, the facing rule's keep cases; the vector holds step 6-iii's three
     special rays; and it runs in Node (both profiles of the test-only module), in vitest and in the browsers' rule
     folder. **A requirement Shoot's plan inherits:** a shot uses the aim carried in the same command as its click,
     never the aim the server held before, or "exact standing still" fails. Shoot's hitscan then calls the simulation's own shot
     start and cast: Shoot's plan ties the two by a test (PM-0004-54, "the point the player clicks is the point the
     server tests"; ADR 0004 part 13). Whether his sandbox's shot leaves from the body's axis or from ahead of it is
     read from Testlines before step 3 (numbers and behaviour only).
   - **While he moves: not before Lag.** The line is worked out from where he is drawn; the shot will leave from where
     the server has him, one to three ticks on in the local build (up to 0.35 m while aiming: three ticks of 0.12 m at
     0.55 of 6.3 m/s). No build before the owner's own soldier is predicted can close that, and that prediction is
     Lag's (change-set 7), as his SHOOT answer already keeps the flash and the tracer on the server's shot event until
     Lag. **The cheapest way that holds point 4 whole is Lag's prediction of his own soldier**, already planned;
     nothing cheaper exists inside ADR 0002. Until then Shoot's tracer shows the true shot beside the line.
   - **Moving targets** (the dummies, later soldiers): the line can show them as he sees them; that the server tests
     what he saw is lag compensation's promise, again Lag's.
His AIM-LINE-4 (section 8) asks whether that is enough for 4d.

## 5. Evidence, step by step
- Steps 1, 4, 5, 6: tests on the simulation's real code, each clause of each rule (both sides of every number: 0.55,
  0.3 m, 45 degrees by rise and run, 1.65 m); the state's hash, the snapshot's codec and the block's layout for the
  flag; the room's and the endpoint's any-bytes tests gain the button. The hostile tests of step 6c gain it by their
  ranges.
- Step 3: the vector in Node (both profiles of the test-only module write and check it; the page's copy in vitest)
  and in the browsers' rule folder; the page's draw as a unit test of its points.
- Step 7: the recordings on every target, as 4c-2's.
- Browser tests (the button, the camera's sights mode, the line shown only while aiming): one short spec, **after
  CI's limit is raised**, with step 7 of 4c-2's.
- His Brave check: a zip and a numbered list (about 10 minutes): the aimed walk, no sprint while aiming, the camera's
  sights mode by preset beside Testlines, the line from the gun's tip following the mouse, the steeper piece and both
  roofs.

## 6. Reads before building, and the close
- **Two reads, before step 1** (plan inputs, not the review pass; each a notes file under the gitignored
  `.gate/notes/4d/`, held to the questions named here, then the plan's delta to the advisor agent): rust-reviewer on the
  slope rule and the slide (where in the body's step a too-steep top is refused, what the slide is, the snap and the
  ramp seams beside it; which side exactly 45 degrees falls on: my reading of "up to about 45" is that 45 itself is
  walkable; and the limit's tangent as sine over cosine by the maths routines already allowed, so
  `maths-allowed.mjs` stays untouched), on aim close, the sights rule and the shot's start; engine-architect on the
  page's own cast (its place among the modules, the vector's home, the owner's figure turned by the page, what the
  block still carries of the aim; **and whether ADR 0002 or ADR 0004 holds a line that the page carries no simulation
  logic or that the simulation has one implementation: if one does, the copy needs an ADR change, which is his, and
  this plan goes back to the advisor agent as an ESCALATE**).
- **The close** (the lean rules): one review pass on the final diff by rust-reviewer, netcode-architect (the command,
  the snapshot, the block, the recordings) and engine-architect; one fix pass; CI green; the advisor agent on the
  final head; the plant run and the verifier (the end of Walk); a summary of 10 to 15 lines.

## 7. Risks
1. Roof A is 1.33 degrees under the limit: a grade test in floats could flip it. Whole rise and run, tested.
2. The page's cast and the simulation's drift apart later. The vector fails on every target when they do.
3. The sights camera's row 7 is his sandbox's behaviour, not the old game's: the read of his sandbox (numbers and
   behaviour only, no code) comes first, as for the body.
4. Content's movement table gains fields: version 3, every recording's content frozen again (step 7 does it once).
5. CI's Chromium run stands at 4.4 to 4.9 of its 5 minutes: no browser test before the limit is raised.
6. The page's per-frame allocation limit is 322 bytes plus 8 a buffer, CI reads 281 to 316, and a second raise is
   ruled out. The two casts take typed arrays made once and write into an out array; the allocation spec's reading
   on CI is taken before and after step 3, and whether that spec's count sees the frame's draw is checked first. A
   reading above the limit goes to the advisor agent with its cause.
7. Steps 3 and 4 add rows to the Testlines tool's table under `content/source/` (the gun's height, the aim's dead
   zone), and step 2 does if the sights camera's numbers need rows there: a change under `content/source/` needs his
   go at merge (his SOURCE-GO (a)). Named here so it is no surprise at the close.

## 8. Questions for Mustafa (eight, each with my recommendation; a ninth, AIM-CLOSE-IS, the advisor agent ruled as a reading: step 4)
1. **SPRINT-DELAY-4** (open since 4a; the approved plan asks it "before 4d"): after a sprint, does aiming wait?
   (a) as Testlines: only the gun waits, which is Shoot's; nothing in 4d. (b) aiming waits too, from 4d on (about 70
   lines). (c) (a) now, and aiming waits from Shoot on. **Recommended: (a).**
2. **ROWS-6-7** (his "confirmed again at 4d"): row 6, Q aims too; row 7, the sights camera as in his sandbox.
   (a) both as in his sandbox. (b) the right button only and the old game's camera. **Recommended: (a).**
3. **VISION-4D**: what of vision 4d builds. His VISION-RULE of 26 November put the sight check in Slice 2; his walk
   results name it "for 4d's plan", so (a) moves it out of 4d only if he agrees. (a) nothing in 4d: it comes with its first reader, and Shoot's plan says where.
   (b) the check as a tested function with its two numbers (eye height 1.65 m, head or chest), no caller until Shoot's
   dummies (about 250 lines). (c) only the eye height as a number in the development panel. **Recommended: (a)**,
   because nothing in 4d reads it and shooting comes sooner; (b) if he wants to see it measured on the scene first.
4. **BUILT-LAST**: the approved plan's last steps (the old tuning's import report, the development reload, the
   frame-cap readings, the SIMD reading; about 830 lines, none on his main line of walking, aiming, shooting).
   (a) they stay in 4d as approved, and the end of Walk closes every Walk mark. (b) they move into a small change-set
   of their own right after Shoot's first half; five marks stay open in STATUS until then (PM-0005-14, PM-0005-10,
   PM-0002-31, PM-0003-42, PM-0004-25) and the end of Walk's plants and verifier still run at 4d.
   **Recommended: (b)**: it is his order ("walking, then aiming with the camera, then shooting").
5. **CAM-TURN**: the mouse turning the camera (two numbers of his Export wait for it). (a) in 4d's step 2, with the
   sights camera, as "one package" (about 120 lines). (b) later. **Recommended: (a).**
6. **AIM-LINE-4**: section 4. The line is drawn from the gun's tip and ends where a shot from 1.36 m above his
   feet stops. (a) enough for 4d: exact standing still, whole at Lag. (b) not enough: the owner's prediction comes
   forward, before Shoot. **Recommended: (a).**
7. **SIZE-4D**: the stop line. With my recommendations 4d is about 2,870 counted lines (steps 1 to 5 and 7, with the
   mouse turn). **Recommended: 3,450**, his word needed past it.
8. **BASE-4D**: what 4d is built on, while 4c-2's pull request waits for his Brave check and this chat has one
   branch. (a) as the soldier on the scene (his item 6 of 28 November): 4d goes on the same branch on top of 4c-2's
   final head, and his Advisor opens 4c-2's pull request from a branch pointed at that head. (b) 4d waits for
   4c-2's merge and starts from main. **Recommended: (a)**, so he never waits for me. Its risk: a change he asks for after
   his Brave check of 4c-2 then lands above 4d's first commits, as a scene change would have landed in the soldier's
   pull request.
