# Plan: change-set 4d, "Sights", and the end of Walk (builder V6; revision 11 of 2026-12-02 03:39 Amsterdam, by builder V7: three items carried in from 4c-2's close, under section 3's last table, nothing else changed; revision 10 of 2026-11-30 18:38 Amsterdam: all his answers of 30 November written in, the last three of 18:31 (CAST-COPY (a), SIGHTS-CUT (a), TURN-NOW (a): section 8); both reads written in; none open; approved by the advisor agent (revision 3 on nine conditions, revision 5 on four more, the two reads' deltas with its rulings, all written in))

Plans only (his GO-ON (a), `docs/DECISIONS.md`): no code of 4d before 4c-2's last step is pushed. 4c-2's steps 6b and 7
wait for CI's raised Chromium limit (Tuesday 1 December, 20:00). His words below are copied by script from his saved
messages (`.checkpoints/cs4c-soldier/handover/his-words/mustafa-2026-11-29-walk-results.md` and `mustafa-2026-11-29-six-answers.md` beside it),
never typed, by `plan-4d-fill.py` beside this file. The draft it fills and an agent's index of every source stand in
`.checkpoints/cs4c-soldier/handover/4d/` since the seat move of 1 December (an index, no source of his words).
**Base** (his BASE-4D (a) of 30 November): this same branch, on top of 4c-2's final head. Nothing of 4d is built
before 4c-2's last step is pushed. **This plan must outlive 4c-2's close:**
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
  Row 6 as recorded then: Q aims too, beside the right button; changed by his ROWS-6-7 of 30 November (section 8): the
  right mouse button only. Row 7: the sights camera tips toward the point the cursor marks in the
  resting view, never so far that his feet leave the screen.
- **Vaulting** (walk results, item 5): nothing to build; he is told if 4d makes it harder. It does not: the slope
  limit is one number and one test of a surface's grade, and a vault would be a move of its own beside it.

## 3. The steps (each its own green commit; lines as code / tests, bottom-up before the reads: the reads' counts are in the table under this one)
| # | Step | What it builds | Lines |
|---|---|---|---|
| 0 | Docs first | This plan as approved; his answers of 30 November in `docs/DECISIONS.md` (new form, by script), each where its part is built; STATUS's lines | - |
| 1 | Sights in the simulation | One more held button in the post and the command (the wire's `buttons` has room). The rule, the same in the old game and his sandbox (the approved plan, section 10): 0.55 of the walk while held (`Rules::ads`, carried since 4c with no reader); no sprint, and aiming ends a sprint the same step; letting go with Shift held resumes it at once; stamina refills while aiming; he may aim in the air, Space still jumps. The aiming flag (the next free bit of a soldier's row: bit 5 in the state, bit 4 in the block's row) in the state and its hash, the snapshot and the block (lane 2's W1). `ready` stays "gun up" (his SPRINT-DELAY-4 (a): only the gun waits after a sprint, and that is Shoot's) | 170 / 260 |
| 2 | The button, the sights camera and the camera's turn (**the turn itself is built in 4c-2, his TURN-NOW (a): `plan-turn.md`; what stays here is the sights camera and the named actions**) | The page: the right mouse button held is the aiming button, and no key beside it (his ROWS-6-7: no Q); let go on blur (3B-BLUR-TEST's button half). The camera's sights mode as in Testlines, with his Export's `aim_down_sights` numbers in the camera's content kind (through the Testlines tool, never typed) and in the panel. The mouse turns the camera only while the middle mouse button is held, as in Testlines (his CAM-TURN). The Export's two turn numbers (`camera_turn_rad_per_px`, `turn_follow_rate_per_s`) return to the camera's kind through the Testlines tool, never typed, and the tie test counts them. The page stops the browser's own action on a middle-button press on the canvas (Brave on Windows starts its autoscroll there), as it already keeps the menu off the right button. And the page's keys and mouse buttons go through one table of named actions (move, jump, sprint, aim, turn the camera), so that a controller can be added after Slice 1 without touching what reads them (his note: "if it's cheap"; about 80 lines) | 395 / 440 |
| 3 | His aim line (his CAST-COPY (a): the page's own copy is built) | Section 4. The shot's start gets its one home: his Export's `shot_geometry.gun_height_m` (1.36 m above the feet) in the movement table and one function of the simulation, which Shoot's hitscan will call. The development line of 4c-2 goes; the sights' line comes: drawn from the gun's tip, only while aiming, ending where a shot from the shot's start stops, cast on the page every frame by a TypeScript copy of the simulation's cast that a committed vector holds to it bit for bit. The page turns his own figure by the simulation's own facing rule each frame. **His must-fix: the line follows the aim through openings.** The test scene gains a wall with a window hole, built of boxes around the hole, and tests hold the line through it. By his AIM-THROUGH (a): when the cursor's ray lands on the floor, the line leaves level at the gun's height toward that spot; when it lands on a shape, it goes to that very point | 360 / 450 |
| 4 | Aim close | One number from his Export (`shot_geometry.aim_dead_zone_m`, 0.3) in the movement table: an aim nearer his centre than that, measured on the ground, leaves his facing as it was (the row's aim is still replaced, and the shot's direction keeps too: section 6, the Rust read's point 6). That his "aim close" is this number is a reading, the advisor agent's ruling of 2026-11-30 (the Export's own note: "an aim point closer than the dead zone (on the ground) keeps the aim the soldier had"); he sees it at the Brave check and can correct it there | 40 / 90 |
| 5 | The slope limit | One number in the movement table, 45 degrees (his typed word: marked so, as LOOK-FOLLOW is, so no Export replaces it unseen). A surface steeper than it is no top to stand on: he slides off it; one of exactly 45 degrees is walkable (the advisor agent's reading of "up to about 45"). Steps and ledges keep `step_up_m`. The test scene gains one piece in the yard clearly steeper (a ramp of about 56 degrees); the houses stay. Roof A is 43.67 degrees, 1.33 under the limit: the test of a grade is in whole rise and run against the limit's tangent, computed once at load, and tested at both sides of 45 | 200 / 320 |
| 6 | Vision | Not in 4d (his VISION-4D (a)): the sight check is built when shooting first uses it. His two numbers stay as recorded: eye height 1.65 m; head or chest | - |
| 7 | The recordings anew | `walk` gains aimed stretches, a house roof and the steeper piece; `lane-walk` and `walk` are made anew on content frozen again; `walk_reaches.rs` reads the new parts; the four runs (native, Node, Chromium, Firefox) and PM-0004-19 and -21 again (the browsers' compare of the query counts is 4c-2's step 7's, and runs here again) | 120 / 200 |
| 8 | What the approved plan builds last | Not in 4d (his BUILT-LAST (b)): the old tuning's import report, the development reload, the frame-cap readings and the SIMD reading move behind Shoot's first half, as a small change-set of their own; five marks stay open in STATUS until then (PM-0005-14, PM-0005-10, PM-0002-31, PM-0003-42, PM-0004-25). His flag about the reload: RELOAD-FLAG (section 8) | - |
| 9 | The end of Walk | One plant run over every test of 4c-2 and 4d that has no plant (the card's list; the three planted divergences on `walk` of PM-0004-21; the far corner's skin plant); the verifier once; then the close | notes |

**Size, summed again from both reads (my third sizing miss on 4d).** Before the reads I put 4d at 3,050 designed
lines, 10,050 at the soldier's measured ratio (3.3 times: 28,361 built against about 8,550 designed), and he set two
pull requests on that: "sights" (steps 1 to 3) with a stop line of 9,250, and "slopes and the end of Walk" (steps 4
and 5) with 3,300 (his SIZE-4D-AGAIN (c)). The reads count more. Designed lines, code / tests (a star marks my own
estimate where no read counted):

| Part | Simulation and devtools (rust-reviewer) | The page (engine-architect) | Sum |
|---|---|---|---|
| Step 1, sights in the simulation | 15 / 170, and the wire, block, endpoint and room 155 / 170 * | - | 170 / 340 |
| Step 2, the button, the sights camera, the turn | the camera's kind 40 / 50 * | 415 / 410 | 455 / 460 |
| The gun's height as content | 40 / 60 | the tool's `constants.` place 25 / 30 * | 65 / 90 |
| Step 3, his aim line | 400 / 370 | 470 / 640 | 870 / 1,010 |
| Step 4, aim close | 15 / 90 | 15 / 30 * | 30 / 120 |
| Step 5, the slope limit, with its content | 115 / 410 | the his-word row 25 / 30 * | 140 / 440 |
| The recordings anew, for each pull request | 60 / 100 * | - | 60 / 100 |

"Sights" as he set it (steps 1 to 3) is about 3,620 designed lines, 11,950 at the ratio: 29 % over his stop line of
9,250 before a line is written. So the cut was his again (SIGHTS-CUT, section 8; the advisor agent's ruling), and
**he chose (a), three pull requests:**

| Pull request | Its steps | Designed | At 3.3 times | Stop line |
|---|---|---|---|---|
| "Sights" | 1 and 2, with the gun's height (the sights camera's plane and the shot's start read it) and `walk` made anew with aimed stretches. The camera's turn has left it for 4c-2 (his TURN-NOW (a)), so it comes out smaller than this sum by that work; his line stays | 1,740 | 5,750 | his 7,200 |
| "The aim line" | 3, with the window wall and `walk` made anew past it. With the page's copy of the cast (his CAST-COPY (a)) and ADR 0004's two sentences in its docs step | 2,040 | 6,750 | his 8,400 |
| "Slopes and the end of Walk" | 4 and 5, with `walk` made anew with a roof and the steeper piece; then the plants and the verifier | 890 | 2,950 | his 3,300 stays |

4d as a whole then reads about 15,400 lines against revision 7's 10,050.

**Carried in at 4c-2's close (revision 11, builder V7; the advisor agent's rulings 1 to 3 of its look at the close,
`advisor-close.md`): three items for "Slopes and the end of Walk", none of them built in 4c-2.** Designed lines, code /
tests; a star marks my own estimate (no read counted it):

| Item | What it is | From | Lines |
|---|---|---|---|
| The ridge | At a sprint over a roof's ridge (two ramps meeting) the game holds him one tick, 0.4 m before the ridge, and ends in the same place; his sandbox carries him over (his MOVE-RULES (a): the sandbox's behaviour). The advisor agent's trigger as it wrote it: "(row 9 answered, or the first ramp-to-ramp seam under about 77 % in a map)"; the first has fired (his walk results of 29 November, item 4). With step 5. He was never told of the hold (no zip's list named it): it stands in 4c-2's pull request among the differences from his sandbox | `advisor-steps1to7.md`, question 5 (lines 165 to 169) | 15 / 20 |
| PM-0004-35's counter | One more count beside `QueryCounts`' three (`crates/sim/src/body.rs:38`): every result our sweeps or parry3d's queries do not handle; read out with the three (`replay_counts`, the browsers' compare), 0 over the recordings; its bite in step 9's plant run (the sweep's ramp branch planted to report "unhandled"; an unsupported pair placed in the scene). Planned for 4c-2 (`pm-wording-4c2.md`, "In 4c-2") and not built there | the advisor agent's F2 on steps 1 to 7 (`advisor-steps1to7.md:36-39`); PM-0004-35's new wording (`pm-wording-4c2.md`) | 30 / 60 * |
| EASED (a) | The re-measure from rest, every row (the yard's rows 6 to 21 on the game's own tick, from rest): named for 4c-2's step 6 and not made there; here because step 5 pins the movement's ramp cases again, and before step 9's verifier | `advisor-c5-2.md`, ruling 3, condition 6 | 0 / 90 * |

With the three the pull request reads about 1,105 designed lines (890 + 35 + 90 + 90), 3,650 at 3.3 times: **about 350
over his 3,300.** The advisor agent's ruling: a sum past 3,300 is his, at 4d's plan (raise the line, or move one of the
three behind Shoot's first half); nothing is asked of him at 4c-2's close, and the two starred sizes are to be counted
by a read before he is asked.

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
   ADR 0002, neither is free, and he chose the second (his CAST-COPY (a), section 8). **The Worker answers every frame's post
   with that frame's cast.** It costs the page a message each frame, and what so small a reply costs the page is
   not measured (a whole block costs it 655 to 723 bytes on CI, under the blocks' own limit of 766; if a reply cost as
   much, his 180 frames a second would come to about 118,000 to 130,000 bytes a second against PM-0002-7's 100,000);
   the answer is a frame behind (5.6 ms at 180 frames a second; a tick is 33 ms). **The one taken:** the page
   gets a cast of its own in TypeScript over the map's
   shapes, which it already holds to draw the scene: the cursor's ray to the aim point (the first shape within reach,
   else the ground, rounded to whole centimetres and held inside the map's box, as the endpoint does it). And the page
   turns his own drawn figure by the simulation's own facing rule each frame, the keep cases included (no aim yet, and
   from step 4 an aim closer than 0.3 m, leave the facing as it was: the facing depends on what came before, so the
   copy carries the whole rule and the vector covers it); the server's facing still decides every other soldier's.
   Two casts over at most 512 shapes a frame, in buffers made once (risk 6). **What it costs:** it breaks two
   sentences of ADR 0004 as they are written (section 8), and it is a second implementation of one rule: every later
   change to the cast or to the aim rule changes both (in Shoot the cursor's ray is to meet soldiers' bodies too, ADR
   0001 part 5; later ADR 0004 part 10's destructible pieces filter queries), with the vector there to catch any
   drift.
4. **It agrees with the shot: what it shows as free is free for the shot.** The line's far end is where a shot stops:
   a second cast, from the shot's start (his feet's place, 1.36 m up: the Export's `gun_height_m`, one of its
   constants and not of its tunable values, marked in the content as `look_height_m` is, so no later Export replaces
   it unseen) toward the aim point, cut at the first shape. So
   the line shows the shot's own path, whatever the tip's offset: if cover between him and the tip stops the shot, the
   line shows no free stretch. In two parts, said plainly.
   - **Standing still: yes, to the centimetre, for every static shape.** The page's cast is a copy of the
     simulation's (`crates/sim/src/collision.rs`, `cast_ray`; `crates/sim/src/aim.rs`, `aim_point`; the new shot
     start): the same operations in the same order in 32-bit floats (a 64-bit result rounded once to 32 bits is the
     32-bit result for add, subtract, multiply, divide and square root: engine-architect's read measured it on all
     10,072 committed cases of `crates/devtools/vectors/f32-inputs.bin`). The simulation writes a committed vector of seeded rays
     and shot paths with their answers by bits (the test scene and the static world proof's maps; `crates/devtools/vectors/sights-cases.txt`, the constants by bits
     in its header, each case's map as its document, since TypeScript holds no copy of the maps' generator), and the
     page's copy must give every answer. The copy covers every branch of the two functions: boxes, ramps, the tie that goes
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
His AIM-LINE-4 answer of 30 November: (a), enough for 4d; the fix for moving comes with Lag.

**The window (his must-fix of 30 November).** His picture: in Testlines the cursor is on the middle of a window hole
and the helper stops on the wall under it. What his sandbox does there, read at be608cad (behaviour only, nothing
copied; his own build is newer than the one I can read): its walls are blocks that may float over a doorway or a
window (`src/yard.ts:15`), so the hole is in its collision; and its shot, with "aim at the point" as his Export has it,
leaves 1.36 m up and flies to the point under the cursor (`src/weapons.ts:362-365`). With the cursor on the hole, the
cursor's ray passes through it and lands on the floor a little behind the wall; a shot from 1.36 m toward that floor
point dips, crosses the wall's plane under the sill, and stops there. So my reading, from that older build, is that
the dip is the cause (he can check it in his newer one), and a wall of one solid box would be a second one. The game's maps are boxes and ramps, so a wall with a hole is several
boxes and the hole is in the collision by construction; the dip is what 4d must settle, since the line shows the
shot's path. Three ways were put to him, and **he chose (a)** (30 November):
- **(a) Level over the floor, to the point on a shape.** When the cursor's ray lands on the floor, the line leaves
  level at the gun's height toward that spot: through a window, over low cover, never into the ground at his feet.
  When it lands on a shape (a wall's face, a roof, a step's top), the line goes to that very point, so he can aim up
  at a roof or at the top of cover. The upright mark of his sandbox's line shows where the aimed spot lies below it.
- (b) Always level at the gun's height (the old game's way). Not taken.
- (c) Always to the point under the cursor (his Export's setting), which leaves his picture's case as it is. Not taken.
The line and, in Shoot, the shot follow this one rule, so the line keeps showing the shot's path.

## 5. Evidence, step by step
- Steps 1, 3, 4, 5: tests on the simulation's real code, each clause of each rule (both sides of every number: 0.55,
  0.3 m, 45 degrees by rise and run; the cast through the window's hole, over its sill and under its top); the state's hash, the snapshot's codec and the block's layout for the
  flag; the room's and the endpoint's any-bytes tests gain the button. The hostile tests of step 6c gain it by their
  ranges.
- Step 3: the vector in Node (both profiles of the test-only module write and check it; the page's copy in vitest)
  and in the browsers' rule folder; the page's draw as a unit test of its points.
- Step 7: the recordings on every target, as 4c-2's.
- Browser tests (the button, the camera's sights mode, the line shown only while aiming): one short spec, **after
  CI's limit is raised**, with step 7 of 4c-2's.
- His Brave check: a zip and a numbered list (about 10 minutes): the aimed walk, no sprint while aiming, the camera's
  sights mode by preset beside Testlines; hold the middle button and move the mouse: the camera turns and no scroll
  icon appears; the line from the gun's tip follows the mouse; aim at the middle of the window's hole: the line
  passes through it; aim at the top of the cover wall and at a roof: the line goes to that point; the steeper piece
  and both roofs.

## 6. Reads before building, and the close
- **Two reads, before step 1** (plan inputs, not the review pass; each a notes file, since the seat move in
  `.checkpoints/cs4c-soldier/handover/4d/`, held to the questions named here, then the plan's delta to the advisor agent): rust-reviewer on the
  slope rule and the slide (where in the body's step a too-steep top is refused, what the slide is, the snap and the
  ramp seams beside it; which side exactly 45 degrees falls on: my reading of "up to about 45" is that 45 itself is
  walkable; and the limit's tangent as sine over cosine by the maths routines already allowed, so
  `maths-allowed.mjs` stays untouched), on aim close, the sights rule, the shot's start and the rule by which the line leaves the gun (his AIM-THROUGH (a)); engine-architect on the
  page's own cast (its place among the modules, the vector's home, the owner's figure turned by the page, what the
  block still carries of the aim; **and whether ADR 0002 or ADR 0004 holds a line that the page carries no simulation
  logic or that the simulation has one implementation: if one does, the copy needs an ADR change, which is his, and
  this plan goes back to the advisor agent as an ESCALATE**).
- **engine-architect's read is in** (30 November; `.checkpoints/cs4c-soldier/handover/4d/engine-architect-read-4d.md`). **The
  ADR check fires: CAST-COPY, section 8.** What else it changes, approved by the advisor agent (delta 1):
  1. The copy's home is `packages/client/src/sights/` (`f32.ts`, `world.ts`, `cast.ts`, `sights.ts`): numbers only,
     buffers made once, a scan of every shape in rank order and no copy of the tree (the static world's proof already
     holds the tree's walk to that scan), `on_grid`'s rounding and the endpoint's two ray refusals mirrored; bounds off
     the grid give no world and no line. A test fences its imports and holds that no file of it names WebAssembly or a
     development marker. `"aim-line"` leaves the build checks' marker list with the development line.
  2. AIM-THROUGH (a): the page and the server choose "level" or "to the point" from the aim point alone (its height on
     the floor's centimetre), never from the page's own hit-or-ground answer, so both stay on one rule. The window's
     hole must span 1.36 m. Three named tests: the hole's middle, the wall under the sill, the sill's top.
  3. Two pull requests: the 0.3 m keep of step 4, with its vector cases and its constant, joins the copy in the second.
  4. His figure: the page keeps its facing, its aim and the soldier's id, seeded from the block when the id is new.
     `PictureFrame` gains `ownTurn`, `aiming`, `turnPixels`; `PictureContent` gains the gun's height. The stand-in's
     gun bar is raised so its tip sits at the movement table's gun height, and a tie test holds the tip's drawn
     height to that number exactly, scaled by his height (the advisor agent's condition: exact, or the test states
     its tolerance and why).
  5. Input: `input/actions.ts` (`ACTIONS`, `PAGE_ACTIONS`, `BINDINGS`). Aiming is bit 6 of the held buttons; turning
     the camera is the page's alone and is never posted; the post's shape does not change. A middle `pointerdown` and
     `mousedown` on the canvas are both cancelled and `auxclick` is stopped.
  6. Camera: seven numbers of his Export come into the camera's kind through the Testlines tool (`ads_camera`, a word;
     `ads_flatten_floor_deg`, `ads_slide_reach_m`, `ads_dead_zone_scale`, `ads_camera_ease_per_s`,
     `camera_turn_rad_per_px`, `turn_follow_rate_per_s`) and one sandbox row (the view margin, 0.92). The tool gets a
     write mode that refuses to lose a tuned member. The presets gain the sights' mode and the slide's reach from the
     old game's tables, as his sandbox's preset buttons set them. The move reads the camera's live turn, or W stops
     meaning "away from the camera". **The advisor agent's condition:** step 2's own diff shows nothing changed under
     `content/source/`; if a row there changes after all, SOURCE-GO applies and the summary says so.
  7. The allocation spec (risk 6, checked at `packages/e2e/tests/skeleton/allocation.spec.ts:38-39`): its sum is every
     function named `frame` or `follow` **with all it calls**. The casts are called from the page's loop beside the
     link's `frame`, not inside it, so the spec does not count them: **the check of record for the casts is a Node
     heap test** (the whole window of a loop calling the sights' update, against an idle control and a planted 64-byte
     control that must fail), before any browser test. No new function is named `frame` or `follow`. CI's reading
     before and after step 3 stays, since optimised code installed in a frame is charged to whatever runs next.
  8. Size: the read's page shares alone are about 415 code / 410 tests for step 2 and 440 / 580 for step 3, against
     this plan's 395 / 440 and 360 / 450 for each whole step. With them "sights" projects at about 9,600 against his
     stop line of 9,250. **His line stays 9,250** (the advisor agent's ruling: no new question; he is told now, and
     reaching the line means telling him and stopping at that step's end). The table of section 3 is summed again when
     rust-reviewer's read is in.
- **rust-reviewer's read is in** (30 November; `.checkpoints/cs4c-soldier/handover/4d/rust-reviewer-read-4d.md`; it measured
  its claims in a scratch copy of the workspace outside git, whose new files, change and outputs are kept as text in
  `.checkpoints/cs4c-soldier/handover/rr-4d/`: nothing entered the tree, the
  steps are built fresh from this plan, and anything carried over from that copy is reviewed as new code). What it
  changes, with the advisor agent's rulings (delta 2):
  1. **Step 1:** `BUTTON_AIM = 6`, the flag `AIMING` (bit 5 of the row's flags), three lines in the movement's 2a and
     one in the fold; no new byte in the state. The snapshot's flag mask (`SOLDIER_FLAGS = 31`) would refuse his row
     while he aims: the wire gains `SOLDIER_AIMING = 32` and the mask becomes 63 (netcode-architect checks it at the
     close).
  2. **Step 3, the shot's path:** a new `crates/sim/src/shot.rs`: `shot_start` (the body's axis at the gun's height,
     as his sandbox's, not the tip), `shot_direction`, `shot_stop` (the first of a shape, the floor, or a reach passed
     in; the map's sides are no stop) and their sum `shot_path`, so that Shoot's spread fits between direction and
     stop and both sides share every step. `aim::on_floor` (from the aim point alone) and `aim::facing_toward` (the
     facing rule's one home: rule 2i becomes one call, and the page's copy mirrors it). `RulesError::GunAboveHead`: a
     gun above his height is refused at load.
  3. **Step 3, a fix AIM-THROUGH (a) depends on** (the advisor agent's ruling): a shape hit within 5 mm above the floor
     rounds onto the floor's centimetre and so reads as floor (measured on the cover wall). `aim_point` lifts such a
     hit to 1 cm (only a hit whose rounded height is the floor's centimetre), so "floor" means exactly that the ray
     met no shape. The cover wall's case goes into a test and the vector; the hashes it moves are made anew there.
  4. **Step 3, the window wall** (measured, not planned): four boxes along x at [64 to 68] by [13 to 13.2], the hole
     x 65.5 to 66.5 and 0.9 to 2.1 m up, its lintel floating. From the ground the level shot passes the hole to the
     reach; a cursor on the sill's top ends the shot there; one on the lintel's top hits the lintel's face.
  5. **Step 3, the vector:** one file, `crates/devtools/vectors/sights-cases.txt`, written by a devtools writer and
     compared natively and in WebAssembly through a test-only export: the worlds as documents, about 90 cursor rays
     over every branch of the aim rule, about 25 facings, about 70 shot paths, step 6-iii's three special rays, 1,000
     seeded rays and 1,000 seeded shot paths. Its last line counts each branch and a branch counted 0 is refused; four
     shadows in Rust (64-bit intermediates; ties to the higher index; half-up rounding; a keep with `<=`) must each
     differ from the file, or the test names the missing case.
  6. **Step 4, aim close keeps the facing, not the row's aim** (the advisor agent's ruling: inside its AIM-CLOSE-IS
     reading): the row's aim is still replaced by every real aim, because a shot uses the aim of its own command; the
     0.3 m acts where an aim is used, the facing and the shot's direction, through `facing_toward`. An aim at exactly
     0.3 m turns him ("closer than" keeps). Inside the 0.3 m a shot leaves level along the kept facing.
  7. **Step 5, the slope's test in whole millimetres of the map's document** (`Solid` gains its rise and run): judged
     on 32-bit corners, 1,306 of 2,705 ramps authored at exactly 45 degrees come out too steep; in millimetres none.
     The tangent comes from `facing_of` (sine over cosine in 32 bits: exactly 1 at 45 degrees);
     `maths-allowed.mjs` stays untouched. Risk 1's roof A was never the real risk.
  8. **Step 5, "slides off" as a rule** (the advisor agent's ruling: the plainest reading of his words; information on
     his Brave list, not a question): on a too-steep face he is in the air and comes down it at the speed of a fall,
     to stand at its foot. Walking into it from below he is stopped at its foot. Stepping slowly off the platform
     above it he drops down the face. Walking off that platform at full speed he passes over the face in the air and
     lands beyond its foot, as off a ledge. He cannot walk up it or jump from it. His sandbox has no slope limit, so
     nothing is copied. A slower slide would be a new speed rule: a tunable for later if he asks.
  9. **Step 5, the piece:** a ramp [57, 0, 8] to [58, 1.5, 12] rising toward +x (56.3 degrees) with a platform to
     x 61; 6 m off `lane-walk`'s line.
  10. **Step 5, six of today's tests** run ramps steeper than 45 degrees on purpose (the 300 % ramp and the ramp-head
      family). The advisor agent's ruling: they run under test-only rules with no limit, every assertion kept, each
      one's doc saying so and why; one new test holds that 45 degrees refuses the 300 % ramp at its foot.
  11. **Content:** the movement table goes to version 3 in the pull request that brings `gun_height_m`, and to 4 in
      "slopes" (`aim_dead_zone_m`, `slope_limit_deg`), since a field with no reader is no field. **VERSION-RULE
      applies again** (the advisor agent, 30 November): no converter; the loader refuses older versions by name;
      `soldier.json`, the frozen bundles and the recordings are rewritten in the same pull request. `first-loop` and
      `lane-walk` must come out with the same hashes byte for byte in each.
  12. **The Testlines tool** (the advisor agent: better than its earlier condition): the gun's height and the 0.3 m
      are in his Export's `constants.shot_geometry`, which the script cannot read today; it gains a `constants.`
      place, checked against his Export bit for bit, and no typed row. `slope_limit_deg` gets a his-word row, as the
      camera has. Each pull request that changes the table under `content/source/` names SOURCE-GO in its summary.
- **The close** (the lean rules): one review pass on the final diff by rust-reviewer, netcode-architect (the command,
  the snapshot, the block, the recordings) and engine-architect; one fix pass; CI green; the advisor agent on the
  final head; the plant run and the verifier (the end of Walk); a summary of 10 to 15 lines.

## 7. Risks
1. A ramp authored at exactly 45 degrees flips in 32-bit corners (section 6, the Rust read's point 7): the grade is
   tested in whole millimetres of the document, at both sides of 45.
2. The page's cast and the simulation's drift apart later. The vector fails on every target when they do.
3. The sights camera's row 7 is his sandbox's behaviour, not the old game's: the read of his sandbox (numbers and
   behaviour only, no code) comes first, as for the body.
4. Content's movement table gains fields: version 3, then 4; every recording's content is frozen again in each
   pull request that changes it.
5. CI's Chromium run stands at 4.4 to 4.9 of its 5 minutes: no browser test before the limit is raised.
6. The page's per-frame allocation limit is 322 bytes plus 8 a buffer, CI reads 281 to 316, and a second raise is
   ruled out. The two casts take typed arrays made once and write into an out array. The spec does not count them
   (section 6, point 7): a Node heap test with an idle and a planted control is their check, and the spec's reading
   on CI is taken before and after step 3. A reading above the limit goes to the advisor agent with its cause.
7. The gun's height, the 0.3 m and the slope limit each change the Testlines tool's table under `content/source/`:
   a change there needs his go at merge (his SOURCE-GO (a)), named in each such pull request's summary. Step 2's
   camera numbers come from his Export's groups and change nothing there (its own diff shows it).

## 8. His answers of 30 November, and what is still his
His message, whole, copied by script (`.checkpoints/cs4c-soldier/handover/his-words/mustafa-2026-11-30-eight-answers.md`; "E" is his caption for two pictures
of Testlines):

> Musti's answers to your 8 questions, from his walk on 30 Nov.
>
> - **SPRINT-DELAY-4: (a) — only the gun waits after a sprint, as in Testlines.**
>   - *Aim and camera respond straight away.*
>   - *New, for when the fire delay is built: while the gun is coming back up and can't fire, draw the aim line darker grey; it brightens once the gun can fire.*
> - **ROWS-6-7: changed — aim on the right mouse button only, no Q.**
>   - *Sights camera as in Testlines.*
> - **VISION-4D: (a) — build the sight check when shooting first uses it.**
>   - *His two numbers stay as recorded: 1.65 m, head or chest.*
> - **BUILT-LAST: (b) — move those last checks until after the first half of shooting.**
>   - *If "the development reload" is live tuning he'd use during 4d, flag it before moving it.*
> - **CAM-TURN: changed — the camera turns only while holding the middle mouse button, as in Testlines.**
> - **AIM-LINE-4: (a) — good enough for 4d; the fix for moving comes with the lag stop.**
> - **SIZE-4D: stop line 3,450.**
> - **BASE-4D: (a) — build 4d on top of the soldier (4c-2).**
>
> - **Must-fix: the aim helper has to see through openings.**
>   - *The Foxhole-style line under the crosshair, which shows whether you aim into something or over it, must follow the aim through gaps like a window hole.*
>   - *In Testlines, aiming through a window hole in a wall still hits the wall. Likely cause: the wall's collision is one solid box that ignores the hole.*
>   - *Test 4d against a wall with a window hole. If the helper lands in a later stop, carry this there.*
>
> E (Testlines: aiming through the window hole, the helper hitting the wall, if the cursor/crosshair is not visible: I am aiming exactly at the center of the window with my mouse, inside of the ''house'')
>
> - **Controller: later, no work now.**
>   - *Comes after Slice 1. If it's cheap, map input to named actions (move, aim, turn camera) instead of hard-wired keys, so a controller plugs in later.*

**What each changes here.** SPRINT-DELAY-4 (a): nothing waits in 4d; the gun's wait, and his new grey aim line while
the gun cannot fire, are Shoot's (written into Shoot's plan). ROWS-6-7 and CAM-TURN: step 2. VISION-4D (a) and
BUILT-LAST (b): steps 6 and 8 leave 4d. AIM-LINE-4 (a): section 4 stands. SIZE-4D: 3,450, since replaced by his
SIZE-4D-AGAIN (c) below.
BASE-4D (a): the base. The must-fix: step 3 and AIM-THROUGH. The controller: step 2's table of named actions.

**The last two, and his answer.** AIM-THROUGH (section 4, "The window") and SIZE-4D-AGAIN (section 3) went to him
with seven questions of Shoot's plan, each with a recommendation: AIM-THROUGH (a), SIZE-4D-AGAIN (c). His answer to all
nine, whole, copied by script (`.checkpoints/cs4c-soldier/handover/his-words/mustafa-2026-11-30-all-as-recommended.md`; 30 November, 16:48 UTC): "all as recommended"

**His answers of 30 November, 18:31, to the last three questions, whole, copied by script
(`.checkpoints/cs4c-soldier/handover/his-words/mustafa-2026-11-30-three-answers.md`): "TURN-NOW: A" "CAST-COPY: A" "SIGHTS-CUT: A"** So: the page's own copy of the cast is built, with ADR 0004's
sentences below in the docs step of "the aim line" (his go at that merge: a decision doc changes); 4d is three pull
requests; and the camera's turn is built now, in 4c-2 (`plan-turn.md` beside this file). Their `docs/DECISIONS.md`
entries come where each is built. TURN-NOW as it was put to him: after his Brave check of zip 2 he wrote that he
misses the camera's turn for this look; (a) now, in 4c-2, the middle mouse button held turns the camera as in
Testlines, with his Export's two turn numbers and a zip 3; (b) with "sights", as planned. The other two as they were
put to him:

**CAST-COPY** (from engine-architect's read; the advisor agent's ESCALATE of 30 November).
May the page run its own copy of the simulation's ray cast, only to draw his sights' line and to turn his own figure
between ticks? **Why it matters:** his line is to be drawn every frame from his own mouse and to agree with the shot
(his points 3 and 4, section 2). ADR 0004 (his draft: Proposed, signed off as the basis for the spikes, not yet
accepted; the build is held to it) says in part 7 "No sim value is computed in TypeScript." and in part 10 "Shots, sight, blasts, melee, the aim point and the grenade-arc preview call the same query functions." The aim point is such a value
(`crates/sim/src/aim.rs:1-4`). Every option touches something of his:
- **(a) Yes.** ADR 0004 gains one exception, for presentation only. The read's wording, his to change: part 7's
  sentence becomes "No value of the simulation's state, a command or the wire is computed in TypeScript. One
  exception, for presentation only: the page may run a copy of a simulation query (today the sights' line) when a
  committed vector, written by the simulation, holds it to the simulation's answers bit for bit on every target, and
  nothing it gives enters a command, the state or the wire."; part 10 gains "The page's presentation copy of the aim
  query (part 7's exception) is held to these functions by a committed vector; it is not a second query set."; two
  reasons in ADR 0001's tables of rejected options (`:838`, `:862`) gain the same qualifier. **The guard:** the page's
  copy must give the simulation's own answer, bit for bit, on a list of cases the simulation writes; if the two ever
  differ, CI fails. **The cost:** two copies of one rule to keep in step, and about 2,900 lines more than (b), by my own
  rough count.
- **(b) No copy: the Worker answers every frame.** The line is one frame late. What it costs the page in garbage is
  not measured: if a reply cost what a block does, the page would pass his mark of 100,000 bytes a second
  (PM-0002-7); it is measured before it is built.
- **(c) No copy: the line trails as it does today**, 30 times a second, against his point 3.
**My recommendation: (a).** If (a), ADR 0004's sentences and the `docs/DECISIONS.md` entry ride the docs step of the
pull request that builds the line, which then needs his go at merge (a decision doc changes). Until he answers, step
3 and the page's turn of his own figure wait; steps 1 and 2 do not hang on it.

**SIGHTS-CUT** (the advisor agent's ruling: his, since the plan's own estimate passes a stop line he set). The 9,250
I recommended for "sights" was too low: the two reads put steps 1 to 3 at about 11,950 lines. This is my third
sizing miss on 4d (3,450, then 9,250).
- **(a) 4d in three pull requests** (section 3's table): "sights" (the right mouse button aims, the aimed walk, the
  sights camera, the middle button's turn; stop line 7,200; it does not wait for CAST-COPY), "the aim line" (stop
  line 8,400), "slopes and the end of Walk" (his 3,300 stays).
- **(b) Two, as he set them**, "sights" with a stop line of 14,900.
**My recommendation: (a):** he gets the camera and the aim in his hands first, and the line's own pull request can
follow his answer on CAST-COPY.

**AIM-RAISED (information with a default; no answer needed; the advisor agent's ruling).** His aim rule
(AIM-THROUGH (a)) treats only the map's ground as floor (`crates/sim/src/aim.rs`: a platform's top, a step's top and
a roof are shapes). Two things follow that I did not tell him when I recommended (a), both measured by the Rust
read: on a platform or a roof the line dives into the surface he stands on at the cursor; and from a roof a cursor on
the street gives a level shot, over everyone below. Both go on his Brave list for the aim line, and he decides after
trying them. The other way, designed by the read and not decided: on any top one can stand on, the shot goes to the
gun's height above the marked spot (about 35 / 90 lines in the simulation, 35 vector cases, 40 lines on the page).
It fixes both cases, and it is worse elsewhere: a cursor on low cover's top or a step's top sends the line over it
and on; a cursor on the window's sill sends it into the lintel. If he says "AIM-RAISED (b)", it is built so.

**For his information (no question):** with the right mouse button only (his ROWS-6-7), Firefox opens its own menu
on Shift with a right click, whatever a page does. So in Firefox a player who sprints and then aims meets that menu;
the page lets go of the aim there, so nothing sticks. Brave, Chrome and Edge are not affected.

**The flag he asked for (no question; the advisor agent's ruling):** the development reload is no live tuning he
would use during 4d. It lets a saved content file change in a running game with no new build, but only on a PC that
runs the game's dev server from the repository; a zip opened in Brave does not have it. So it moves, as his BUILT-LAST
(b) says. In 4d he tunes the simulation's numbers in Testlines or tells me a number and gets a new zip; the camera's
numbers stay live in the panel.
