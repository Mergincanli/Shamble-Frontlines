# engine-architect's read of plan-4d (revision 6): the page's own cast, its place, the figure, input, camera, allocation

Worktree `.gate/cs4b-2`, branch cs/4c-soldier at b78254c1, read 2026-11-30. A design read before building, not a
review. Line numbers are this worktree's. Counts are estimates with their basis, never measurements. The Rust side
(crates/sim, crates/content, crates/devtools) is the other read's; where this design needs a Rust piece it says so.
**Updated after his answers of 30 November ("all as recommended"):** AIM-THROUGH is (a), designed for in section 2b;
4d is two pull requests, "sights" (steps 1 to 3) and "slopes and the end of Walk" (steps 4 and 5): the dead-zone keep
of step 4 moves to the second, so the first pull request's copy carries rule 2i with `FACING_NEAR` only.

## 1. The ADR check

**Answer.** Verdict: **two sentences of ADR 0004 are broken on their plain words, and two recorded reasons in ADR 0001
need the same qualifier. The copy needs an ADR change, which is the owner's** (the drafts are Proposed, so any edit
is a decision doc and his either way). The plan's trigger (`plan-4d.md:155-157`) asks whether such a line exists, not
whether a reading saves it: **ESCALATE**, as the plan says.
- `0004:286` (part 7): "No sim value is computed in TypeScript." The copy computes the aim point and the shot's stop.
  "That is no sim value" is closed by the code: the aim rule "lives here, in the simulation, because the point it
  gives is replayed and, once a soldier faces it, hashed" (`crates/sim/src/aim.rs:1-4`). **Broken.**
- `0004:368` (part 10): "Shots, sight, blasts, melee, the aim point and the grenade-arc preview call the same query
  functions." The sights' line is the shot's preview, the grenade-arc preview's twin; a copy is not "the same query
  functions". **Broken.** (PM-0004-36's "One query set", `0004:1157`, is the sim's own mark: untouched.)
- `0004:430-433` (part 13): "The client's cursor ray and the server's shot use ... the same query functions, so the
  point the player clicked is the point the server tests". **Holds** (the Worker still casts the command's aim).
- `0001:862` (Q7, rejected "The page casts the ray"): "sim maths in TypeScript or Wasm calls from the page, both ruled
  out by R1-BND-REC1"; `0001:838` (Q4, rejected "Buffer on the page"): "sim maths the boundary forbids". Reasons, not
  decisions; the chosen row `0001:863` holds. They need the qualifier or the record contradicts itself.
- **Hold:** `0002:285-286` ("never instantiates Wasm and makes zero calls into it"), `0002:131`, PM-0002-2 (`0002:1273`),
  `0002:190` (`client-endpoint` holds "the aim cast": the command's stays there), `0001:255-260`, `0001:631`,
  `0003:460-461`, `0005:1541`, `0005:1558`; PM-0004-22 (`0004:1143`) is the sim's `libm` and `sqrt`; `0002:1321` and
  `0001:1633` say nothing of it.

**The case for the amendment:** ADR 0003 already allows this kind of copy for presentation (`0003:438-446`: "the rays
run on the page against a client copy of the map's static geometry ... That copy is O-B's cost: a second collision
world, in TypeScript"), with the bar "weigh the Worker variant beside it", which `plan-4d.md:73-76` meets. R1-BND-REC1
says less than `0001:862` claims (`docs/research/r1-simulation-core.md:2252-2263`: the page "never instantiates the
sim", zero Wasm calls; nothing on maths in TypeScript). A TypeScript twin of a Rust rule already exists, tied by one
list (`packages/client/src/input/move.ts:1-4`, `clamp_move_cases.txt`, `post.rs:241-246`). The copy writes nothing
into a command, the state, the hash or the wire.

**Smallest change:** `0004:286` becomes "No value of the simulation's state, a command or the wire is computed in
TypeScript. One exception, for presentation only: the page may run a copy of a simulation query (today the sights'
line) when a committed vector, written by the simulation, holds it to the simulation's answers bit for bit on every
target, and nothing it gives enters a command, the state or the wire." `0004:368` gains "The page's presentation copy
of the aim query (part 7's exception) is held to these functions by a committed vector; it is not a second query set."
`0001:838` and `0001:862`: "sim maths in TypeScript (only as ADR 0004 part 7's presentation copy) or Wasm calls from
the page (ruled out by R1-BND-REC1)". Optional, `0004:431`: "(the page's drawn sights' line is part 7's copy, never
this cursor ray)". One DECISIONS entry in his new form; the edits ride 4d's step 0.

**The design that avoids it, and why it is worse:** the Worker answers each frame's post (`plan-4d.md:73-76`). At his
180 frames a second (`.gate/notes/4d/4d-sources.md:128`), if a reply costs the page what a block's message does (655
to 723 bytes on CI, `plan-4d.md:75`; my assumption, not measured), that is about 118,000 to 130,000 bytes a second,
above PM-0002-7's 100,000 (`allocation.spec.ts:101-102`); it is a frame late; shared memory is off (`0002:364-373`).

- **For the owner, CAST-COPY:** may the page hold a TypeScript copy of the simulation's aim query, only to draw the
  sights' line, held bit for bit by a committed vector? (a) yes, with the sentences above in ADR 0004 (recommended);
  (b) no, the Worker answers each frame (a frame late; its cost measured first); (c) no, the line trails as today.

## 2. The page's own cast: its place

**Answer.** A new folder `packages/client/src/sights/`: numbers only, no three, no DOM, no Wasm (as `camera/follow.ts:8`).
- **Reads:** the `MapDocument` the page already reads (`app/content.ts:239-287`), in boot's deliver callback
  (`app/boot.ts:79-87`), from `read.picture.map`; never from the picture (it keeps no reference, `picture.ts:111`; only
  `render/` touches three, `picture.ts:3`). JSON.parse gives the content reader's doubles (`content/src/number.rs:3-4`,
  PM-0005-2). The movement's gun height and dead zone from `readMovement` (`content.ts:354-397`): `ReadContent` carries
  the whole `Movement`. Only `import type` from `@shamble/types`; no runtime import outside the folder.
- **Holds** (typed arrays made once): shapes in rank by id (`collision.rs:283-305`; ids are ASCII by the loader's
  `is_id`, `content/src/json.rs:73-92`, `read.rs:192-195`, so a code-unit compare is the byte order); corners by
  `Math.fround`, a minus zero made 0 (`collision.rs:114-119`); the floor (`:336-338`); the bounds in whole centimetres by
  `on_grid` (`map.rs:250-254`), whose rounding is half away from zero (written as `move.ts:34-36` does, never
  `Math.round` alone). Only the on-grid path is copied: a face off the grid, which the loader never takes
  (`map.rs:322-333`), gives no world and no line (fail closed), so `face_cm`'s inward rounding (`collision.rs:127-141`)
  is not copied.
- **No tree:** a scan of every shape in index order, lower index on a tie, gives the walk's answer ("a property of the
  shapes and never of the tree's layout", `collision.rs:425-427`); the static world's proof already holds the walk to "a
  search of every shape" on 24,000 rays a map (`packages/sim-worker/boundary/static-world.test.mjs:30`).
- **The ray:** the six f32 the page posts (`ray` is a `Float32Array`, `boot.ts:254`, `:261-267`) are what the Worker
  casts: the host keeps them as numbers (`packages/sim-worker/src/host.ts:152-157`), the binding takes f32
  (`crates/sim-wasm/src/lib.rs:207-216`, exact for f32 values), and the endpoint takes them as given: six zeros are no
  ray, a number not finite refuses the six, nothing renormalises (`client-endpoint/src/post.rs:36-54`), then
  `aim_point` (`endpoint.rs:270-283`). The copy mirrors both refusals.
- **Presentation, never authority:** the folder's header says it and names the vector; nothing in the post or
  `app/worker-link.ts` imports it; a source test holds its imports (types and siblings only) and that no file holds a
  `DEV_MARKERS` text or "WebAssembly" (section's files list). Nothing enforces "only `render/` imports three" today (no
  lint or build check found), so the folder's fence is that test.
- **The vector:** `crates/devtools/vectors/sights-cases.txt`, written by a native devtools test under its own
  `SHAMBLE_WRITE_SIGHTS=1` (the pattern of `crates/devtools/tests/static_world.rs:103-105`). Header: the constants by
  bits (`AIM_REACH_M`, `RAY_REACH`, `FACING_NEAR`, gun height, `AIM_REACH_CM`, `AIM_HEIGHT_MAX_CM`; the dead zone joins in
  the second pull request), so the
  page's constants are tied by the file. **Requirement on the Rust read:** each case's map travels as its document
  (in the file or a map file beside it), never as a seed, because TypeScript has no copy of `world_proofs`' generator.
  Cases: the test scene with 4d's window wall and steep piece, the seeded maps as documents, the three special-path
  rays (`static-world.test.mjs:21-25`); per case the ray's bits, the aim (cm, hit or ground) or none, the shot's stop or
  none, the facing rule's inputs and output, keeps included.
- **f32:** `Math.fround` of the double result equals the exact f32 reference for add, sub, mul, div, sqrt and sqrt of
  the absolute value on all 10,072 cases of `crates/devtools/vectors/f32-inputs.bin` (six digests match; Node v22.23.5;
  scratch `.gate/notes/4d/ea-scratch/fround-vs-f32-vectors.mjs`). The plan names four operations (`plan-4d.md:91-92`);
  the copy needs `sqrt` too (`aim.rs:89`, `movement.rs:301`, `:319`), which this covers.

**Files and symbols.** New: `sights/f32.ts` (`add`, `sub`, `mul`, `div`, `sqrt`, `wholeCm` for `aim.rs:46-58` with
Rust's saturating cast written out), `sights/world.ts` (`SightsWorld`, `buildSightsWorld(map, movement)`),
`sights/cast.ts` (`enterBox`, `enterRamp`, `castRay`, `aimPoint`, the shot path, `turnToward` for rule 2i and the keeps);
each writes into the caller's typed arrays and returns a number or a boolean. Changed: `content.ts` (`ReadContent`,
`MOVEMENT_NUMBERS`, `MOVEMENT_VERSION` 3); `build-checks.mjs:215` loses `"aim-line"` with the development line
(`boot.ts:225`), or a development build fails "the marker list is out of date" (`:268`), and its test's count.
Untouched: `crates/devtools/tests/layering.rs` (it watches `room` and `client-endpoint` naming `content`, `:1-25`) and
`maths-allowed.mjs` (the players' Wasm routines; the copy is JavaScript).
**Tests.** Where they run: the copy in vitest (Node 22's V8); the Wasm in `packages/sim-worker/boundary/sights.test.mjs`, both
  profiles (a devtools export, the Rust read's); both in `packages/e2e/tests/rules/sights.spec.ts` in Chromium and
  Firefox, the copy served after `module.stripTypeScriptTypes` (present in this Node 22.23.5), as
  `static-world.spec.ts:16-28` serves the module. No sim-worker test imports the client (`0002:212-214`).
f32.test: the scratch check, as it is. cast.test: every case by bits; one planted bit named by its line;
the constants equal the header. world.test: rank by id from a shuffled document; minus zero; refusals (513 shapes, a
corner not finite, no thickness, off-grid bounds) give no world. fence.test: imports, the two banned texts.
boundary sights.test and rules sights.spec (after CI's raised limit).
**Count (estimate; basis: the Rust mirrored, `collision.rs:114-261`, `:434-472`, `aim.rs:46-130`, about 280 lines with
comments):** code about 300; tests about 330.
**Open.** (a) The shot path's function is the Rust read's; the page mirrors it under AIM-THROUGH (a) as section 2b
sets out. (b) Whether `FACING_NEAR` survives the 0.3 m dead zone is the second pull request's question (the Rust read's).

## 2b. The line's rule under AIM-THROUGH (a) (his answer of 30 November)

**Answer.** The copy's shot path (`cast.ts`, `shotPath`) takes his drawn feet, the gun height and the page's held aim
(whole centimetres) and writes the line's far end; the near end stays the gun's tip (section 3).
- **Floor or shape, from the point alone.** The command carries only the point (`aim.rs:1-2`), so the server can tell
  "on the floor" only by the point: its y equals the floor's centimetre, which `aim_point` gives a floor crossing to
  the bit (`aim.rs:67-70`, `:111`). The page uses that same test, never its own hit-or-ground answer, or the two differ
  where a hit on a wall's face rounds onto the floor's centimetre (both then treat it as floor: consistent).
- **On the floor:** from the shot's start (feet plus gun height) a level ray toward the spot (the direction's y is 0),
  cut at the first shape. Where it ends when nothing stops it (above the spot, or at a reach) is the Rust read's rule; the
  page mirrors it. This is what carries the line through his window: the cursor's ray through the hole lands on the
  floor behind, and the level ray at 1.36 m passes the hole.
- **On a shape:** a ray from the start to the point itself (t up to 1), cut at the first shape before it. The point is
  rounded to whole centimetres, so it may lie up to 0.5 cm inside or outside its surface: inside, the cast stops on the
  surface just before it; outside, it reaches the point with no hit. Either way the end is the point to within 0.5 cm;
  whether the line counts that as "stopped" (for Shoot's colour of a free line) is the Rust read's to define.
- **The scene must allow it:** the window wall's hole must span the gun height where he stands (sill under 1.36 m above
  the floor, its top above), or no level shot can pass it. A requirement on the test scene's window (the Rust read's).
- **Files and symbols.** `sights/cast.ts` `shotPath` (about 30 lines, inside section 2's count); `sights.ts` calls it only
  while aiming.
- **Tests.** Vector cases of both branches: floor spots (level), shape points (to the point), a face hit that rounds onto
  the floor's centimetre (level, on both sides). His must-fix as named tests on the test scene: the cursor on the hole's
  middle (the ray lands on the floor behind) gives a line through the hole at 1.36 m; the cursor on the wall under the
  sill gives a line ending on that face; the cursor on the sill's top gives a line ending there. Count: about 30 code
  and 60 test lines more than section 2 said.
- **Open.** None of the page's; the floor branch's end without a stop is the Rust read's.

## 3. His figure turned by the page

**Answer.** The page draws its own soldier turned by rule 2i (`movement.rs:312-323`) from its own aim, each frame;
every other soldier keeps the server's facing.
- **Where:** `sights/sights.ts`, class `Sights`, once a frame between `link.pick()` and `picture.draw` (`boot.ts:270-273`),
  in place of the development line (`boot.ts:220-237`). Order: the posted ray -> `ownPose` (`rows.ts:86-94`) -> the
  page's aim -> (second pull request: the dead-zone keep) -> rule 2i -> `gunTip` from the page's turn -> the shot path (only while
  aiming) -> the line.
- **State** (made once): the page's facing (2 f32), its held aim (3 whole centimetres and a none flag), the soldier id.
  A new id (first sight, respawn, another row) seeds both from the newer block: his row's facing (`rows.ts:48-52`) and
  the owner's aim when `AIM_HELD` (`rows.ts:100-106`). Keeps, as the sim's: no aim from the cast keeps both; an aim in
  the dead zone keeps both (step 4, in the second pull request); a distance not above `FACING_NEAR` keeps the facing (`movement.rs:320`). The
  facing reads `fround(cm / 100)` (`movement.rs:315-316`) and the drawn feet.
- **The figure:** `PictureFrame` (`picture.ts:55-69`, an interface engine-architect reviews) gains `ownTurn` (radians,
  or NaN for the server's); `three-picture.ts:121` writes it over his row's turn after `blendRows`, only while he is up.
  `gunTip` reads the same pose, so the line leaves the gun where it is drawn.
- **The block still carries** his row's facing (the server's, hashed, `world.rs:252-253`) and the owner's held aim; the
  page reads them to seed and for the readout. The report gains the page's aim beside the server's. **When they
  disagree** (he moves, or the mouse moves within a tick): his figure and the line follow the page; no correction is
  drawn (his AIM-LINE-4 (a)).
- **Lag (change-set 7):** no conflict. Lag puts his predicted pose in the block (`0002:296`); rule 2i then runs on the
  predicted feet, which closes "while he moves". The override stays a frame-rate refinement; nothing of it is replayed.
- **The gun bar:** `GUN_BAR` (`stand-in.ts:15`) y 1.21-1.29 becomes 1.32-1.40, so `GUN_TIP` (`:18`) is 1.36 at the drawn
  height; scale is body height over 1.8 (`:29`) and body height is 1.8 (`content/movement/soldier.json:4`).

**Files and symbols.** New `sights/sights.ts` (`Sights`, its `update`); `picture.ts` `PictureFrame.ownTurn`;
`three-picture.ts` (the override); `boot.ts` (wiring; the development line goes); `stand-in.ts` `GUN_BAR`.
**Tests.** sights.test: seeding on a new id; each keep; the turn equals the vector's facing cases; `ownTurn` NaN while
down or rowless; the line only while aiming, none while down; the line's six numbers on the test scene. A unit test of
the override touching only his row. Pinned today and changed: `stand-in.test.ts:14-19` (1.25 becomes 1.36),
`render/soldiers.test.ts:59-76` (the bar's far end is `gunTip`). New tie: `GUN_TIP[1] x body_height_m / DRAWN_HEIGHT_M`
equals the movement table's gun height read from `content/movement/soldier.json` (cheaper than passing the height into
`buildSoldiers`, about 10 lines more).
**Count (estimate; basis: today's development line, 18 lines, `rows.ts` 184):** code about 110; tests about 140.
**Open.** The dead-zone keep (second pull request) compares against his feet before the step (the aim enters first, `world.rs:339-342`),
rule 2i against his feet after it (`movement.rs:318`); the page has only the drawn feet. Standing still they are one;
moving, they differ by up to a tick's walk (the plan's 0.35 m) until Lag.

## 4. Input: one table of named actions

**Answer.** `KEYS` already maps a key's code to a button (`input/keyboard.ts:9-17`), and `BUTTON_NAMES` names the
buttons (`:20`). 4d turns the rows into actions and adds mouse rows, in `input/actions.ts`:
- `ACTIONS = ["forward", "left", "back", "right", "jump", "sprint", "aim"]`: the place is the bit in the post and the
  command (aim is bit 6, the next free under the sim's 16, `world.rs:21-26`; its constant is the Rust read's).
  `PAGE_ACTIONS = ["turn-camera"]`: held on the page, never posted. The left button gets no row (Shoot's `fire`).
- `BINDINGS`: the seven key rows of today, then `{ mouse: 2, action: "aim" }` and `{ mouse: 4, action: "turn-camera" }`
  (bits of `PointerEvent.buttons`: 2 the right button, 4 the middle).
- The class keeps the link's `KeySource` face (`app/worker-link.ts:38-45`: `held`, `word`, `changedAt`), so `frame`
  and the message do not change; `held` carries wire actions only, `pageHeld` the page's. New `mouse(buttons, atMs)`
  sets the mouse rows from the mask; the aim's presses count as a key's; `clear()` lets go of mouse rows too.
  `BUTTON_NAMES` becomes `["W", "A", "S", "D", "Space", "Shift", "RMB"]` (readout, key diagram: `boot.ts:176`, `:210`).
- **The post:** one more held bit and its press byte, no new field (`worker-link.ts:466-484`).
- **Browser actions on the canvas** (his sandbox at be608cad, `src/input.ts`, words only): a middle `pointerdown` calls
  `preventDefault` and takes pointer capture (`:92-104`), a middle `mousedown` too (`:119-121`): whether the pointer
  event alone stops Brave's autoscroll on Windows I do not know, so both, and his Brave step proves it
  (`plan-4d.md:143-144`); `auxclick` stopped (`:122`); the menu already is (`boot.ts:120`); a press on the canvas blurs
  a focused panel control (`:95`). Buttons are read from `buttons` on down, move and up, since a second button pressed
  while one is held arrives as a move (`:86-87`); a release outside the canvas counts (window `pointerup`, `:116-118`).
- **Let go:** blur and a hidden tab already call `clear` (`boot.ts:115`, `:149`), which now lets go of the aim and the
  turn (3B-BLUR-TEST's button half); `pointercancel` lets go of the mouse rows (`:115`).
- **Firefox:** Shift with a right click opens Firefox's own menu whatever the page does, and it swallows the release
  (sandbox `:70-77`; the Walk plan's reason for Q, `.checkpoints/cs4-walk/plan.md:365`; not checked by me). On a
  `contextmenu` with `shiftKey` the aim is let go, so it never sticks; with RMB only (his ROWS-6-7), a Firefox player
  who sprints and then aims gets the browser's menu. Brave, Chrome and Edge are not affected.
- **The turn:** `PointerInput` (`input/pointer.ts`) adds horizontal travel in CSS pixels while `turn-camera` is held,
  and `takeTurn()` (sandbox `:88-90`, `:202-207`); never posted (the move stays the page's, `boot.ts:260`).
- **Cheap? Yes:** the button and the turn need about 60 code lines of wiring anyway; the table adds about 35 code and
  40 test lines. It makes a controller's buttons a row each; a stick's analog move and turn are not buttons
  (`move.ts:43-53` takes held bits and a yaw) and need their own small path when the controller comes.

**Files and symbols.** New `input/actions.ts` (`ACTIONS`, `PAGE_ACTIONS`, `BINDINGS`); `input/keyboard.ts`
(`mouse`, `pageHeld`, `BUTTON_NAMES`); `input/pointer.ts` (`takeTurn`); `app/boot.ts` (listeners on the canvas).
**Tests.** Rows to bits; the mask sets aim and turn; the turn never in `held`; the aim's presses counted; `clear` lets
go of both; Shift with the menu lets go of the aim; the wire indices equal `BUTTON_JUMP`, `BUTTON_SPRINT` and the aim's
constant read from `world.rs` (as `move.test.mjs:16-20` reads `MOVE_REACH`); `keyboard.test.ts:8` six names to seven;
travel only while turning. After CI's raised limit: `soldier.spec.ts:51` holds RMB, blurs, and the echo lets go of
bit 6; a dispatched middle `mousedown` on the canvas comes back `defaultPrevented`.
**Count (estimate; basis: `keyboard.ts` 104 lines, `pointer.ts` 33):** code about 115; tests about 110.
**Open.** A pen's barrel button reads as bit 2 (aim); no §6 item asks for touch, so no row.

## 5. The camera: sights mode and the turn

**Answer.** His sandbox at be608cad (behaviour and lines only, nothing copied), then where each part goes.
- **Ease** (`src/camera.ts:66-67`): a share eases to 1 while aiming and back to 0 at `ads_camera_ease_per_s` (7), by
  `1 - e^(-rate x dt)`; the dead zone shrinks to `1 - (1 - ads_dead_zone_scale) x share` (0.45 at full, `:69-70`).
- **Flatten, "pitch"** (`:139-171`; MOVE-RULES row 7): the camera stays put; the cursor's ray through the **resting**
  view ("not the tipped one, which would chase itself", `:140-141`) meets a level plane at his feet plus 1.36 m
  (`:150`); the view only flattens toward that point, never steepens, never flatter than `ads_flatten_floor_deg` (36)
  unless rest is flatter (`:156`), scaled by the share; then the largest part that keeps his feet (0 m) and head
  (1.8 m, `:121`) within 0.92 of the screen's half (`:10`, `:123`), by 12 halvings (`:128-138`).
- **Slide, "pan"** (`:172-193`): camera and look point move together toward the cursor's push, up to
  `ads_slide_reach_m` x share, kept in view the same way. **"off"**: none (`src/params.ts:985-997`).
- **The turn** (`src/input.ts:86-90`; `src/camera.ts:46-52`, `:62`; `src/main.ts:591-592`): middle button held, the
  cursor's horizontal travel turns a target by minus pixels x `camera_turn_rad_per_px` (0.006); the live turn eases to
  it at `turn_follow_rate_per_s` (14); W's axes use the live turn (`:44-48`, `:63`); a preset or a change of the turn's
  number resets it (`src/main.ts:205`). No pointer lock. The Export's two turn numbers equal the old game's
  (`docs/legacy-tuning.json`: `camYawSens` 0.006, `camYawLerp` 14).
- **Presets:** his preset buttons set the mode and the reach: Foxhole slides, the others flatten, each with reach 16
  (`src/params.ts:1280-1284`), as the old game's `CAM_STYLES` hold the mode (`adsCam` "pan" for Foxhole, "pitch" for
  the rest; `fovADS` equals `fov` in all five) and its `foxPanMax` is 16. **Following Testlines:** each preset gains
  `ads_camera` (from `adsCam`) and `ads_slide_reach_m` (from `foxPanMax`), both read by the tool from that file, never
  typed; "default" keeps the table's own ("pitch", his Export's 9.8). What stays as 4c-2 set it: presets do not set the
  framing and rates his sandbox's buttons also set (`src/params.ts:1197`; `settings.ts:134-144`).
- **The camera kind gains** (the Rust read shapes `crates/content/src/camera.rs`): `ads_camera` (a word: "pitch",
  "pan", "off"), `ads_flatten_floor_deg`, `ads_slide_reach_m`, `ads_dead_zone_scale`, `ads_camera_ease_per_s`,
  `camera_turn_rad_per_px`, `turn_follow_rate_per_s`; one sandbox row in `CAMERA_SANDBOX_ROWS` (`testlines.mjs:64`): the
  view margin 0.92 (`src/camera.ts:10`). The 12 halvings stay a code constant citing `src/camera.ts:132` (a search's
  precision; the advisor agent may rule it a row). The 1.36 m plane is the movement's gun height and the 1.8 m head is
  `bodyHeightM`: `PictureContent` (`picture.ts:12-17`) gains the gun height.
- **Behaviour:** `follow.ts`'s `update` gains `aiming` (the page's own action, no wait for the server: his SPRINT-DELAY-4
  (a), "Aim and camera respond straight away"), the aspect and the turn's pixels; flatten's projection and plane ray are
  written as numbers (no three, `follow.ts:8`; the sandbox's trial camera allocates). `cameraYaw` (`three-picture.ts:159-161`),
  which the move reads (`boot.ts:260`), returns the live yaw, not `yawOf`'s table turn (`follow.ts:36-39`), or W stops
  meaning away from the camera. The turn has its own reset (presets, reset, the turn slider); `follow.reset` on a new
  soldier (`three-picture.ts:134-137`) leaves it. The panel: `panelSchema` throws on a field without number limits
  (`settings.ts:68`), so word fields are skipped and `ads_camera` gets a three-way choice (as the angle's box,
  `panel.ts:63-79`); presets and "default" apply both new fields (`settings.ts:126-144`).

**Files and symbols.** `camera/follow.ts` (the share, flatten, slide, turn), `render/three-picture.ts`, `picture.ts`
(`PictureFrame.aiming`, `.turnPixels`; `PictureContent` gun height), `app/content.ts` (`CAMERA_NUMBERS`, the word,
presets), `camera/settings.ts`, `camera/panel.ts`, `scripts/testlines.mjs`, `content/camera/follow.json` (written by
the tool). In the tool: `CAMERA_GROUPS` gains `aim_down_sights` and `mouse` (`testlines.mjs:57`); `CAMERA_LEFT_OUT` (`:59`)
  loses `turn_follow_rate_per_s`, gains `ads_speed_multiplier` (the movement's), `ads_button` (hold only) and
  `sight_line` (always drawn while aiming), each with its reason; `CAMERA_WORDS` (`:86`) takes a list per field;
  `PRESET_FROM_OLD` (`:80`) and `cameraPresets` (`:293-309`, which today wants four numbers, `:305`) take the two preset
  fields. `write-camera` refuses an existing file (`:50-53`), so a mode writes `cameraText` only when every member the
  file holds equals what the tool gives (no tuning lost), else refuses. `CAMERA_HIS_WORD` is unchanged.
**Tests.** The tie test (`testlines.test.mjs:622-650`): today 21 Export names, 20 taken, the one left `turn_follow_rate_per_s`,
  the file's own names `look_height_m` and `presets`; after 4d 30 names (21, 8 of `aim_down_sights`, 1 of `mouse`), 27
  taken, three left (`ads_button`, `ads_speed_multiplier`, `sight_line`), the file's own names `ads_view_margin` (or the
  row's name), `look_height_m`, `presets`. `content-ties.test.mjs:74-81` ties `CAMERA_NUMBERS` and the word to
  `camera.rs`; it gains the mode's words. **Risk 7 does not fire for step 2:** the camera's fields come from the
  Export's groups by name (`cameraFills`, `:248-286`), not from `content/source/`.
follow: easing both ways; dead zone at full share; flatten never steeper, never past the floor, feet and head
inside the margin at the found share (share 1 when nothing leaves); slide's reach; "off" still; the turn eases and the
move's yaw follows; resets. settings and panel: word fields skipped; the choice and the presets apply. testlines: the
add mode refuses a changed member; the counts above. content: new fields read, an unknown word refused.
**Count (estimate; basis: `follow.ts` 135 lines at rest; the sandbox's sights part, `src/camera.ts:59-71` and
`:108-193`, about 100, plus 40 of projection; `cameraFills` 40):** code about 300; tests about 300.
**Open.** The camera kind's version (a new required field) is the Rust read's.

## 6. The per-frame allocation limit

**Answer.** The casts and the line are not inside the counted sums: the per-frame sum is the bytes under any function
**named** `frame` or `follow` (`allocation.spec.ts:36-39`, `:61`), WorkerLink's `frame` and the key diagram's `follow`
(`:7-8`). Boot's loop calls `link.frame`, then today's development line, then `picture.draw`, each outside them
(`boot.ts:257-276`); the loop's callback has no name. The spec holds no button, so it never draws the line.
- **But the sums can still move.** The spec's own header: installing optimised code is charged to whatever JavaScript
  runs next (`allocation.spec.ts:17-27`), so a new hot loop each frame (the aim cast runs every frame, for the facing) can move `frame`
  and `blockArrived` without allocating in either. Margins today: per frame CI reads 281 to 316 against 322 plus 8 a
  buffer (`plan-4d.md:169-171`; `allocation.spec.ts:98`), per block 655 to 723 against 766 (`plan-4d.md:75`; `allocation.spec.ts:100`). **The CI reading
  before and after step 3 is the check**; a rise goes to the advisor agent with its cause (risk 6).
- **What 4d must keep:** the post's shape (one more bit, section 4); **no new function named `frame` or `follow`**
  (the sum is by name anywhere: a sights method `follow` would join the 322).
- **What the casts and the line must do:** buffers made once (the world's 512 x 6 f32, scratch for ray, hit, aim,
  facing, line); results written into them; returns are numbers or booleans (no `{ shape, t }`); no closure, array
  literal, spread or array destructuring per frame; the line through `plainLines` into its buffer made once
  (`three-picture.ts:67-75`, `:162-168`). Until V8 optimises the code, floats are 16-byte heap numbers (`allocation.spec.ts:83-86`): "adds
  nothing" is a claim about the warm page.
- **How it is shown before a browser test:** a Node test under `node:inspector`'s `HeapProfiler.startSampling` (interval
  64, objects collected by minor and major GC included, as `allocation.spec.ts:47-51`). Not a sum by name, which inlining empties so a test
  passes blind (`allocation.spec.ts:10-15`): the whole window's total of a loop calling the sights' update (test scene, moving ray, aim
  held), against an idle control loop calling a function that does nothing, and a planted control (one 64-byte typed
  array a call) that must fail. Pass: the update's window within the idle control's band. V8 only; Firefox waits.
- **After CI's raised limit:** standing still, aim held, **once the camera has come to rest** (the ray moves while it
  eases), the page's aim equals the server's in the report by bits; and the allocation spec's reading with the aim held.

**Files and symbols.** None beyond sections 2 and 3. **Tests.** The Node heap test with its idle and planted controls.
**Count (estimate):** code 0; tests about 50.
**Open.** Boot makes one `PictureFrame` a frame (`boot.ts:273`), larger with 4d's three fields; a made-once frame
object removes it (a Low, the builder's pick).

## Delta for the plan

- `plan-4d.md:155-157`: the ADR check fires (`0004:286`, `0004:368`; reasons `0001:838`, `0001:862`): ESCALATE, CAST-COPY.
- `plan-4d.md:91-92`: add `sqrt`; measured: `Math.fround` equals the exact f32 reference for all five on 10,072 cases.
- `plan-4d.md:93-97`: the vector is `crates/devtools/vectors/sights-cases.txt`, constants in its header, maps as documents.
- Sharpened: the copy scans every shape (no tree), which the static world's proof already equates with the walk.
- Corrected: the copy needs `on_grid`'s half-away rounding; off-grid bounds give no world and no line.
- New: the copy mirrors the endpoint's ray refusals (six zeros; a number not finite).
- New: `"aim-line"` leaves `DEV_MARKERS` (`build-checks.mjs:215`) with the development line.
- New: no shipped sights file holds a `DEV_MARKERS` text or "WebAssembly"; a fence test holds it.
- AIM-THROUGH (a): page and server choose level or to-the-point from the point alone (y on the floor's centimetre).
- AIM-THROUGH (a): the window's hole must span 1.36 m; named tests for hole, wall under the sill, sill top (section 2b).
- Two pull requests: the dead-zone keep, its vector cases and its header constant join the page's copy in the second.
- Sharpened: the page keeps facing, aim and soldier id, seeded from the block on a new id.
- Interface: `PictureFrame` gains `ownTurn`, `aiming`, `turnPixels`; `PictureContent` gains the gun height.
- New: a tie test holds the gun bar's tip to the movement table's gun height.
- Step 2: risk 7 does not fire; the tool needs a write mode that refuses to lose a tuned member.
- Step 2: presets gain `ads_camera` and `ads_slide_reach_m` (16) from the old game's tables, as Testlines' buttons set.
- Step 2: `cameraYaw` returns the live yaw; the turn resets on presets, not on a respawn.
- Step 2: tie test 21/20 becomes 30/27; `CAMERA_HIS_WORD` unchanged.
- For him: RMB only means Firefox opens its menu on sprint then aim; the page lets go of the aim; Brave unaffected.
- Risk 6: the spec counts by name; the CI reading before and after is the check; no new `frame` or `follow`.
- Risk 6: the Node heap test judges the whole window against idle and planted controls, not by name.
- Browser test (after the limit): page aim equals server aim by bits once the camera rests.
- Count, step 2, page share: about 415 code / 410 tests (input 115/110, camera 300/300) against 395/440 for the whole step.
- Count, step 3, page share: about 440 code / 580 tests (cast 330/390, figure 110/140, heap 0/50) against 360/450.
- Count: all of steps 2 and 3 fall in the first pull request ("sights"); the page's share there is about 855 / 990.
- Count: with the Rust shares added, both steps exceed the plan's figures before its 3.3 ratio is applied.
