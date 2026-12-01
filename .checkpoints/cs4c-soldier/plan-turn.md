# Plan: the camera's turn, in 4c-2 (builder V6; 30 November; his TURN-NOW (a))

His word: after his Brave check of zip 2 he wrote that he misses the camera's turn for this look; asked whether it
comes now or with "sights", he answered (a), now (`.checkpoints/cs4c-soldier/handover/his-words/mustafa-2026-11-30-three-answers.md`, by script). His CAM-TURN
of 30 November says how: the camera turns only while the middle mouse button is held, as in Testlines
(`.checkpoints/cs4c-soldier/handover/his-words/mustafa-2026-11-30-eight-answers.md`). 4c-2 is past its stop line (28,361 against 18,700), so this step
starts on that word of his and on nothing else; it is the turn alone, moved forward out of 4d's step 2.

## 1. What he sees
He holds the middle mouse button on the picture and moves the mouse sideways: the camera turns about his soldier,
eased, and W keeps meaning "away from the camera". Letting go leaves the camera where it is turned. A preset, the
panel's "Reset" and a change of the turn's own number take the mouse's turn back to none. No scroll icon appears in
Brave. The panel shows two sliders more (23).

## 2. The behaviour, read from his sandbox at be608cad (behaviour and numbers only, nothing copied)
- While the middle button is held, the cursor's sideways travel in CSS pixels is summed (`src/input.ts:86-90`,
  `:202-207`); each frame the sum turns a target by minus pixels times `camera_turn_rad_per_px` (`src/camera.ts:50-52`;
  `src/main.ts:591-592`), and the live turn eases to the target by `1 - e^(-rate x dt)` at `turn_follow_rate_per_s`
  (`src/camera.ts:62`). Both angles count past a full turn. The move's axes use the table's turn plus the live turn
  (`:45-48`). A preset or a change of the turn's number resets both (`src/main.ts:205`). No pointer lock.
- The press: the default action of a pointer press on the picture is cancelled and the pointer is captured, so a drag
  past the edge still counts (`src/input.ts:92-104`); a middle `mousedown` is cancelled too and `auxclick` is
  (`:119-122`); a release anywhere counts, a cancelled pointer and a blurred or hidden page let go (`:60-64`, `:113-118`).
- His Export's two numbers: `mouse.camera_turn_rad_per_px` 0.006 (his slider: 0.0005 to 0.03) and
  `camera_framing.turn_follow_rate_per_s` 14 (his slider: 1 to 60), read from `content/source/testlines-export.json`
  and `src/params.ts:1153-1172`.

## 3. What is built (files and symbols)
1. **The camera's kind** (`crates/content/src/camera.rs`): two number fields more, `turn_follow_rate_per_s` (1/s,
   closed 1 to 60) and `camera_turn_rad_per_px` (rad/px, closed 0.0005 to 0.03); `FIELDS` 20 to 22; `VERSION` 1 to 2;
   the head comment loses its "no field here" sentence. Its schema words (`schema.rs`), the generated type and schema
   (`packages/types/src/generated/content/`, written by the content crate's export test), `camera_cases.json`. The
   tests that use `turn_follow_rate_per_s` as "a name of his Export the kind has no field for" (`camera.rs:416`,
   `bundle.rs:578`, `camera_cases.json:79`, `packages/types/src/index.test.ts:171`, `content.test.ts:496`) take a name
   that is no field of the camera and stays none when the sights' numbers join (`ads_speed_multiplier`, the
   movement's), placed where each case's key order needs it.
2. **The Testlines tool** (`packages/client/scripts/testlines.mjs`): `CAMERA_GROUPS` gains `mouse`; `CAMERA_LEFT_OUT`
   becomes empty, and `cameraFills` takes the left-out list as a parameter (as it takes his word's), so the three
   tests of a left-out name keep their subject with a list passed in (`testlines.test.mjs:469`, `:510`, `:648`; the
   sights bring three such names back); `CAMERA_HEADER.version` 2; one new mode, `write-camera-fields`: the camera file written again with
   every member it holds kept as it is (his tunings and his word stay: `look_follow_rate_per_s` 5), the fields it
   lacks added from his Export, and the header's version; it refuses a file that is not in the writer's form or that
   holds a member no fill names, and writes nothing when no field is missing. `content/camera/follow.json` is written
   by that mode, never typed. Nothing under `content/source/` changes (his SOURCE-GO does not apply; the diff shows it).
3. **The page's reader** (`packages/client/src/app/content.ts`): `CAMERA_NUMBERS` gains the two, `CAMERA_VERSION` 2.
4. **The pointer** (`packages/client/src/input/pointer.ts`, `PointerInput`): `pressed(button, buttons, clientX,
   clientY)` starts a turn on a middle press on the picture; `moved(clientX, clientY, buttons)` sums the sideways
   travel while that press is held and ends it when the middle button is no longer down; `released(buttons)`;
   `letGo()`; `takeTurn()` gives the sum and empties it; `turning`. Nothing of it is posted to the Worker.
5. **The page's wiring** (`packages/client/src/app/boot.ts`): on the canvas a `pointerdown` of the middle button is
   cancelled, captures the pointer and starts the turn; a middle `mousedown` and `auxclick` are cancelled; `pointerup`
   on the window, `pointercancel`, the window's blur and a hidden tab end it. Each frame the frame object carries
   `turnPixels: pointer.takeTurn()`.
6. **The follow camera** (`packages/client/src/camera/follow.ts`, `FollowCamera`): `turnBy(pixels, camera)`,
   `resetTurn()`, `turn` (the live turn in radians); `update` eases the live turn to its target and uses the table's
   turn plus it for the ground's axes; a change of the table's `turn_deg` since the last update resets the mouse's
   turn; `reset()` (another soldier to follow) leaves it. No allocation.
7. **The picture** (`packages/client/src/picture.ts`, `render/three-picture.ts`): `PictureFrame.turnPixels`; `draw`
   hands it to the follow camera before its update; `cameraYaw()` gives the table's turn plus the live turn, so the
   move follows it; the panel's "placed" callback (presets, "Reset") also resets the mouse's turn.
8. **The recordings' frozen content.** `lane-walk.content.json` and `walk.content.json` hold the camera file (a frozen
   bundle is the whole content folder), and the bundle's typed read refuses a camera of version 1 once the kind is at
   2. Both are frozen again (`make_recordings --freeze`) and the recordings' files written again. The simulation reads
   no camera: **every per-tick hash and both `.vector.txt` must come out byte for byte as they are**, and a test of
   this step says so by comparing with the committed ones before they are written, and the commit message shows that
   each frozen bundle differs from the one before in its camera entry alone. `first-loop`'s content holds no camera
   and is not touched.
9. **Docs in the same commit:** REPO_MAP's rows, one STATUS line, and two `docs/DECISIONS.md` entries in the new
   form, by script from his saved messages: CAM-TURN (30 November) and TURN-NOW (a).

## 4. Tests (no browser test is added: CI's Chromium limit stands until Tuesday 1 December, 20:00)
- Pointer: travel is summed only between a middle press on the picture and its release; a middle button already down
  that was pressed elsewhere sums nothing; a chorded second button changes nothing; a release that arrives as a move
  ends it; `letGo` ends it; `takeTurn` empties; a place that is no number is not taken.
- Follow camera: the target moves by minus pixels times the table's number; the live turn covers `1 - e^(-rate x t)`
  of the way; the camera's place and look point turn about the soldier by the live turn with the distance kept; the
  yaw the move reads is the table's plus the live turn; `reset()` leaves the turn, `resetTurn()` and a changed
  `turn_deg` take it back; a pixel count that is no number turns nothing; the existing "every field has a reader" test
  runs with a turn in it and counts 23 fields.
- The kind: 22 fields, each in its member and its range's two ends; version 1 refused by name; the export test's
  generated files. The tool: the three constants; the new mode adds the two, keeps a tuned member against the Export's
  other value, refuses the two bad files, writes nothing when nothing is missing; the tie test's counts (22 names of
  his Export, 22 taken, none left). The page's reader and the panel: 23 sliders.
- Two existing browser specs' expected values follow the change (no test added, none cut): the panel's slider count,
  21 to 23 (`camera-panel.spec.ts:69`; the spec counts the sliders and works four of them by name, so two more add no
  step to it: its time is measured locally before and after, and named if it moves), and the camera file's version in
  the content list (`skeleton.spec.ts:111`).
- The wiring in `boot.ts` is beyond a unit test: before zip 3 a local browser check on the built page, kept in
  scratch and not committed (so CI's run is not touched), shows that a middle drag turns the camera and the move with
  it and that a middle `mousedown` on the canvas comes back cancelled. Its numbers go into the commit message.
- Owed at step 7, after the limit is raised: a middle `mousedown` dispatched on the canvas comes back cancelled; a
  middle drag turns the camera and the move with it.
- His Brave check (zip 3): hold the middle button and drag: the camera turns and no scroll icon appears; W walks away
  from the camera at any turn; a preset and "Reset" take the turn back; the two new sliders.

## 5. Size, risks, the close
- Designed: about 200 code and 260 tests, 460 lines; about 1,500 at the measured ratio (I told him 400 and up to
  1,300 before reading the code: the frozen content's ripple was not in it). 4c-2's count goes from 28,361 to about
  29,900. 4d's "sights" shrinks by the same work.
- Risks: (1) the frozen content: a hash that moves means the camera reached the simulation, and the step stops there;
  (2) CI's Chromium run at 4.4 to 4.9 of its 5 minutes: no test is added, two expected values change; (3) the page's
  per-frame allocation: one more number in the frame object and no new object; `takeTurn` and `turnBy` allocate
  nothing; no function is named `frame` or `follow`; CI's reading before and after is in the commit message.
- **For the advisor agent's ruling, CAMERA-VERSION.** Its VERSION-RULE refused a converter for the movement table
  because no file of the older version existed outside the repository. For the camera that premise fails: zips 1 and
  2 give version-1 text from "Copy values", and his Brave list says a paste becomes the game's file. My proposal: no
  converter in the game; the new reader refuses version 1 by name; a version-1 paste of his is brought in by the
  tool's new mode (it keeps every member the paste holds and adds the two from his Export), and zip 3's panel copies
  version 2. If it rules for a converter instead, that is built here.
- A departure from his sandbox to rule: it cancels the default of every pointer press on its picture and blurs the
  focused control. Here only the middle button's press is cancelled (the page's keys already return to the game when a
  panel control is let go).
- Reviewers at 4c-2's one review pass: engine-architect has the page; nothing new for this step.
