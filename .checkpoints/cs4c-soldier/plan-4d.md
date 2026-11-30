# Plan: change-set 4d, "Sights", and the end of Walk (builder V6; revision 6 of 2026-11-30 17:19 Amsterdam: his answers of 30 November written in; approved by the advisor agent (revision 3 on nine conditions, revision 5 on four more, all written in))

Plans only (his GO-ON (a), `docs/DECISIONS.md`): no code of 4d before 4c-2's last step is pushed. 4c-2's steps 6b and 7
wait for CI's raised Chromium limit (Tuesday 1 December, 20:00). His words below are copied by script from his saved
messages (`.gate/mustafa-2026-11-29-walk-results.md`, `.gate/mustafa-2026-11-29-six-answers.md`), never typed, by
`plan-4d-fill.py` beside this file. The draft it fills and an agent's index of every source are outside git
(`.gate/notes/4d/`: an index, no source of his words).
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
  Row 6: Q aims too, beside the right button. Row 7: the sights camera tips toward the point the cursor marks in the
  resting view, never so far that his feet leave the screen.
- **Vaulting** (walk results, item 5): nothing to build; he is told if 4d makes it harder. It does not: the slope
  limit is one number and one test of a surface's grade, and a vault would be a move of its own beside it.

## 3. The steps (each its own green commit; lines as code / tests, bottom-up)
| # | Step | What it builds | Lines |
|---|---|---|---|
| 0 | Docs first | This plan as approved; his answers of 30 November in `docs/DECISIONS.md` (new form, by script), each where its part is built; STATUS's lines | - |
| 1 | Sights in the simulation | One more held button in the post and the command (the wire's `buttons` has room). The rule, the same in the old game and his sandbox (the approved plan, section 10): 0.55 of the walk while held (`Rules::ads`, carried since 4c with no reader); no sprint, and aiming ends a sprint the same step; letting go with Shift held resumes it at once; stamina refills while aiming; he may aim in the air, Space still jumps. The aiming flag (the next free bit of a soldier's row: bit 5 in the state, bit 4 in the block's row) in the state and its hash, the snapshot and the block (lane 2's W1). `ready` stays "gun up" unless SPRINT-DELAY-4 is (b) | 170 / 260 |
| 2 | The button, the sights camera and the camera's turn | The page: the right mouse button held is the aiming button, and no key beside it (his ROWS-6-7: no Q); let go on blur (3B-BLUR-TEST's button half). The camera's sights mode as in Testlines, with his Export's `aim_down_sights` numbers in the camera's content kind (through the Testlines tool, never typed) and in the panel. The mouse turns the camera only while the middle mouse button is held, as in Testlines (his CAM-TURN). The Export's two turn numbers (`camera_turn_rad_per_px`, `turn_follow_rate_per_s`) return to the camera's kind through the Testlines tool, never typed, and the tie test counts them. The page stops the browser's own action on a middle-button press on the canvas (Brave on Windows starts its autoscroll there), as it already keeps the menu off the right button. And the page's keys and mouse buttons go through one table of named actions (move, jump, sprint, aim, turn the camera), so that a controller can be added after Slice 1 without touching what reads them (his note: "if it's cheap"; about 80 lines) | 395 / 440 |
| 3 | His aim line | Section 4. The shot's start gets its one home: his Export's `shot_geometry.gun_height_m` (1.36 m above the feet) in the movement table and one function of the simulation, which Shoot's hitscan will call. The development line of 4c-2 goes; the sights' line comes: drawn from the gun's tip, only while aiming, ending where a shot from the shot's start stops, cast on the page every frame by a TypeScript copy of the simulation's cast that a committed vector holds to it bit for bit. The page turns his own figure by the simulation's own facing rule each frame. **His must-fix: the line follows the aim through openings.** The test scene gains a wall with a window hole, built of boxes around the hole, and tests hold the line through it; which way the line leaves the gun there is AIM-THROUGH (section 8) | 360 / 450 |
| 4 | Aim close | One number from his Export (`shot_geometry.aim_dead_zone_m`, 0.3) in the movement table: an aim nearer his centre than that, measured on the ground, leaves his facing and his aim as they were. That his "aim close" is this number is a reading, the advisor agent's ruling of 2026-11-30 (the Export's own note: "an aim point closer than the dead zone (on the ground) keeps the aim the soldier had"); he sees it at the Brave check and can correct it there | 40 / 90 |
| 5 | The slope limit | One number in the movement table, 45 degrees (his typed word: marked so, as LOOK-FOLLOW is, so no Export replaces it unseen). A surface steeper than it is no top to stand on: he slides off it; one of exactly 45 degrees is walkable (the advisor agent's reading of "up to about 45"). Steps and ledges keep `step_up_m`. The test scene gains one piece in the yard clearly steeper (a ramp of about 56 degrees); the houses stay. Roof A is 43.67 degrees, 1.33 under the limit: the test of a grade is in whole rise and run against the limit's tangent, computed once at load, and tested at both sides of 45 | 200 / 320 |
| 6 | Vision | Not in 4d (his VISION-4D (a)): the sight check is built when shooting first uses it. His two numbers stay as recorded: eye height 1.65 m; head or chest | - |
| 7 | The recordings anew | `walk` gains aimed stretches, a house roof and the steeper piece; `lane-walk` and `walk` are made anew on content frozen again; `walk_reaches.rs` reads the new parts; the four runs (native, Node, Chromium, Firefox) and PM-0004-19 and -21 again (the browsers' compare of the query counts is 4c-2's step 7's, and runs here again) | 120 / 200 |
| 8 | What the approved plan builds last | Not in 4d (his BUILT-LAST (b)): the old tuning's import report, the development reload, the frame-cap readings and the SIMD reading move behind Shoot's first half, as a small change-set of their own; five marks stay open in STATUS until then (PM-0005-14, PM-0005-10, PM-0002-31, PM-0003-42, PM-0004-25). His flag about the reload: RELOAD-FLAG (section 8) | - |
| 9 | The end of Walk | One plant run over every test of 4c-2 and 4d that has no plant (the card's list; the three planted divergences on `walk` of PM-0004-21; the far corner's skin plant); the verifier once; then the close | notes |

**Size, and a correction of mine.** Bottom-up, with his answers, 4d is about 1,285 code and 1,760 tests: 3,050
counted lines. His stop line is 3,450, which I recommended to him from that kind of sum. That was wrong by his own
rule (plan at the ratio the last ones came to): the soldier came to 3.3 times its designs' count (28,361 against
about 8,550, two steps still to build), and at that ratio 4d is about 10,050 lines. So his line would be reached at
about a third of the work. I tell him now and ask again (SIZE-4D-AGAIN, section 8); until he answers, 3,450 stands.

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
shot's path. Three ways (AIM-THROUGH, section 8):
- **(a) Level over the floor, to the point on a shape.** When the cursor's ray lands on the floor, the line leaves
  level at the gun's height toward that spot: through a window, over low cover, never into the ground at his feet.
  When it lands on a shape (a wall's face, a roof, a step's top), the line goes to that very point, so he can aim up
  at a roof or at the top of cover. The upright mark of his sandbox's line shows where the aimed spot lies below it.
- **(b) Always level** at the gun's height (the old game's way): through windows and over low cover, never up or down.
- **(c) Always to the point** under the cursor (his Export's setting): his picture's case stays as it is, so (c) does
  not meet his must-fix.
Under any of them the line and, in Shoot, the shot follow one rule, so the line keeps showing the shot's path.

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
  passes through it (under the AIM-THROUGH rule he picks); the steeper piece and both roofs.

## 6. Reads before building, and the close
- **Two reads, before step 1** (plan inputs, not the review pass; each a notes file under the gitignored
  `.gate/notes/4d/`, held to the questions named here, then the plan's delta to the advisor agent): rust-reviewer on the
  slope rule and the slide (where in the body's step a too-steep top is refused, what the slide is, the snap and the
  ramp seams beside it; which side exactly 45 degrees falls on: my reading of "up to about 45" is that 45 itself is
  walkable; and the limit's tangent as sine over cosine by the maths routines already allowed, so
  `maths-allowed.mjs` stays untouched), on aim close, the sights rule, the shot's start and the rule by which the line leaves the gun (AIM-THROUGH); engine-architect on the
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

## 8. His answers of 30 November, and what is still his
His message, whole, copied by script (`.gate/mustafa-2026-11-30-eight-answers.md`; "E" is his caption for two pictures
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
BUILT-LAST (b): steps 6 and 8 leave 4d. AIM-LINE-4 (a): section 4 stands. SIZE-4D: 3,450, with my correction above.
BASE-4D (a): the base. The must-fix: step 3 and AIM-THROUGH. The controller: step 2's table of named actions.

**Still his (two):**
1. **AIM-THROUGH**: which way the line (and later the shot) leaves the gun, so that it passes an opening: section
   4's (a), (b) or (c). **Recommended: (a).**
2. **SIZE-4D-AGAIN**: my correction in section 3. (a) 3,450 stays as the line where I stop and report, and he decides
   then. (b) The line at the measured ratio: 12,550 (10,050 times 1.25). (c) 4d in two pull requests, each with its
   line at the ratio and its recordings made anew (the simulation changes in both): "sights" (steps 1 to 3, `walk`
   with aimed stretches: about 7,400, line 9,250) and "slopes and the end of Walk" (steps 4 and 5, `walk` with a roof
   and the steeper piece, the plants and the verifier: about 2,650, line 3,300). **Recommended: (c).**

**The flag he asked for (no question; the advisor agent's ruling):** the development reload is no live tuning he
would use during 4d. It lets a saved content file change in a running game with no new build, but only on a PC that
runs the game's dev server from the repository; a zip opened in Brave does not have it. So it moves, as his BUILT-LAST
(b) says. In 4d he tunes the simulation's numbers in Testlines or tells me a number and gets a new zip; the camera's
numbers stay live in the panel.
