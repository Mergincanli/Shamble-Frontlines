# engine-architect: recount of "sights" step 2 at f3ffcc73 (main), 2026-12-02. Design read; every number is an estimate of designed lines; nothing run
| Part | Files | Code | Tests | Basis |
|---|---|---|---|---|
| A input | input/actions.ts (new), input/keyboard.ts, input/pointer.ts, app/boot.ts; tests keyboard, actions, pointer, move | 80 | 90 | keyboard.ts:9-20 mirrored plus 2 mouse rows; key/clear/settle :79-113; the turn's wiring is built (pointer.ts:1-82, boot.ts:117-146; a6b00ef measured +53 pointer.ts, +34 boot.ts) |
| B sights camera | camera/follow.ts, render/three-picture.ts, picture.ts; follow.test.mjs | 165 | 115 | my 30 Nov read of his sandbox's camera.ts:59-71 and :108-193 (~100) plus ~40 of projection as numbers; a6b00ef measured follow.ts +44, three-picture +10, picture.ts +8, follow.test +114 |
| C kind, Rust | crates/content/src/camera.rs, schema.rs, camera_cases.json, bundle.rs pins; types' two tests | 75 | 110 | camera.rs:34-212, schema.rs:68-99, :295-322; a6b00ef for two numbers measured camera.rs +56/-14, cases +41, schema +2 |
| C kind, page | app/content.ts; content.test.ts, content-ties.test.mjs | 25 | 26 | content.ts:61, :85-110, :304-364; content-ties.test.mjs:74-90 |
| C tool | scripts/testlines.mjs and its test | 45 | 70 | :57-92, :254-358, :467-476; a6b00ef measured +54 / +102 |
| D panel | camera/in-use.ts, plain.ts, settings.ts, panel.ts; their three tests | 77 | 106 | in-use.ts:50-78, plain.ts:9-33, settings.ts:54-157, panel.ts:100-217 |
| **Step 2, page (the earlier read's scope)** | | **392** | **407** | earlier 415 / 410 at b78254c1 |
| E gun height, page | testlines.mjs `constants.` place, app/content.ts; tests | 14 | 42 | exportValue :195-200, fromWhere :203-204; content.ts:65, :113-140, :371-413, :466 |
| F browser tests | skeleton/sights.spec.ts (new); turn, camera-panel, allocation, skeleton specs | 0 | 175 | turn.spec.ts's shape. The camera is read from `postedRay` (report.ts:114), whose origin is the camera's place (render/ray.ts:18-20), and the echo from the key diagram's lit box: no new report field |
| H FLAG-BITS, page | soldier/rows.ts, boot.ts:317, overlay/report.ts; one tie test | 12 | 30 | rows.ts:20-27; the precedent move.test.mjs:17-18 |
| Not designed lines | generated Camera.ts, Preset.ts, camera.schema.json, Movement.ts, movement.schema.json (~85); tool-written follow.json (~17), soldier.json (2); content/source/testlines-table.json (7) | | | written by the export test and the tool |

**Sums.** Step 2 is the page's 392 / 407 plus the Rust kind's 75 / 110 = **467 / 517**, against the plan's 455 / 460 (the kind is 75 / 110, not the starred 40 / 50). With F and H, which are new in scope: **479 / 722**. The gun's height: page **14 / 42** against the starred 25 / 30; with rust-reviewer's 40 / 60 (not recounted) **54 / 102** against 65 / 90. The whole pull request: step 1 at 170 / 340 and the recordings at 60 / 100 are the plan's numbers, not recounted (netcode-architect counts the Rust side in parallel). With them: 763 / 1,264 = **2,027 designed, +287 over the plan's 1,740**. At 3.3 that is about **6,690** against 7,200 (510, 7 % under). At a6b00ef's own measure (571 counted lines for 400 to 460 designed, ratio 1.24 to 1.43) it is about 2,510 to 2,900. "Counted" is inferred as net growth outside .checkpoints and docs (749 - 163 - 11 - 4 = 571), which puts the generated files inside it. I pick neither ratio. The earlier 415 / 410 fell by the turn, which is built, and rose by the panel's per-field rules, the word's control and the presets' fill.

**A.** Already there: the turn is the page's own and never posted (boot.ts:319); middle `pointerdown` and `mousedown` are cancelled, `auxclick` is stopped and the pointer captured (:129-144); blur, a hidden tab and `pointercancel` end the turn (:118-121, :146, :174-178); the canvas menu is off (:123); the yaw is live (three-picture.ts:172-174); the Worker's guard already takes bit 6 (messages.ts:188-189). Left: no table of actions yet (KEYS keyboard.ts:9-17, MIDDLE_* pointer.ts:9-10). No mouse button is a game button (pointer.ts:6). BUTTON_NAMES goes from 6 to 7 with "RMB" (keyboard.ts:20; the diagram follows, boot.ts:255). clear() lets go of keys only (:87-89), and `pointercancel` never reaches the keys (boot.ts:146). Design: `keys.mouse(buttons, atMs, onPicture)`: a press counts only on the picture, as the turn does; a release counts anywhere. The mechanism of record against Firefox's Shift menu: any pointer event whose `buttons` lacks bit 2 lets go. A `contextmenu` with `shiftKey` that lets go is a second guard; whether Firefox delivers it is not confirmed.
**B.** `update` keeps its 7 arguments (over 25 test call sites); a per-frame setter takes aiming, aspect, gun height and body height. The flatten works from the resting view; the 12 halvings stay a code constant; nothing is allocated per frame, and no function is named `frame` or `follow`. The every-field test (follow.test.mjs:78-118) needs an aimed stretch in both modes.
**C.** Already in: the two turn numbers (camera.rs:54-55; follow.json:7, :63; version 2). New: his Export gives **four numbers** (ads_flatten_floor_deg 36, ads_slide_reach_m 9.8, ads_dead_zone_scale 0.45, ads_camera_ease_per_s 7) **and one word**, ads_camera "pitch" (export :181-185). The fifth number is the sandbox's view margin, 0.92, a second `CAMERA_SANDBOX_ROWS` row (testlines.mjs:70). Three names are left out, each with its reason: ads_button, sight_line, ads_speed_multiplier. The tie test goes from 22/22 to 30/27. Presets: ads_slide_reach_m goes to FIELDS[4] with PRESET_FIELDS 5; the panel's sliders follow readCamera's order (settings.ts:61), not FIELDS, so this is cheaper than reading presets by name. The word is read beside it. From the old game: adsCam per CAM_STYLES entry (legacy-tuning.json:1071-1107), and foxPanMax 16 once in T (:57). `write-camera-fields` already exists (:467-476; withFields :341-358). At version 3 it must:
- take versions 1 and 2;
- add the six fields;
- keep every member, so his 5.0 stays (his word is applied only to a missing field, and the Export still holds 20.5, so nothing is refused);
- fill each preset's two fields from the old preset of the same id, keeping its four numbers and sorting its keys again (sortedKeys sorts the top level only, :241);
- refuse an id the old game lacks, and any preset key no value names.

Tests: the v1 file (1037bbcd...) and today's v2 file both come out as the game's file, byte for byte. The ranges of the four numbers are his sandbox's sliders (not re-read: not confirmed). The margin has no slider, so its range needs a basis that someone states.
**D. One rule each** (a new NEAR_SHARE):
- ads_camera: share > NEAR_SHARE (the sights are on or easing out; "off" too, by YELLOW (c)).
- ads_camera_ease_per_s: abs(target - share) > NEAR_SHARE (easing either way).
- ads_dead_zone_scale: share > NEAR_SHARE, in every mode (from my 30 Nov sandbox read, not re-read); the rules of dead_zone_x and dead_zone_y then read the scaled zone.
- ads_flatten_floor_deg: pitch, share > NEAR_SHARE, and the floor holds the flatten (as look_ahead_min_m's rule does).
- ads_slide_reach_m: pan, share > NEAR_SHARE, and a push > NEAR_PUSH (that the slide follows the push is from the same 30 Nov read).
- ads_view_margin: not off, share > NEAR_SHARE, and the margin cuts the flatten or the slide short.

These read four new values from follow.ts, so STATUS:68's Low (numbers stored for the panel alone) is due in this pull request. Typed values cost 0 lines for the five numbers (panel.ts:136-173 is generic). The word gets a select of the schema's enum, blurred on change. panelSchema reads an enum as a choice, numbers as a slider, and throws on anything else. IN_USE and PLAIN are keyed by slider or choice. The six tooltip texts are the builder's.
**E.** **content/source/ changes: testlines-table.json gains the row `constants.shot_geometry.gun_height_m`, so his SOURCE-GO applies to this pull request.** It goes in a commit of its own, so step 2's commit shows nothing under content/source/. The place is three steps with its group, because constants.hornet.gun_height_m is 1.25 (:380). One test holds that the row reads 1.36 (:408) and never the hornet's.
The bar, settled by camera.rs:4-5: gun_height_m earns its place here through the page's flatten plane. The bar is no field, and its only reader is the line, so it rises with the line in the next pull request: 3 code / 20 tests there (stand-in.ts:15, stand-in.test.ts:14-19, the tie to soldier.json). Known gap to name here: the development line starts at 1.25 m while the camera's plane is at 1.36 m.
**F.** sights.spec has four tests:
- The right button on the picture lights the diagram's seventh box from the echo's bit 6, counts one press, and gives a walk at about 0.55 of the walk speed (needs step 1).
- A blur lets go: the box goes dark and he walks at full speed again.
- A dispatched Shift `contextmenu` lets go.
- By preset, read from `postedRay`: "classic" keeps the camera's place, "foxhole" moves it.

Allocation: I recommend a second window with the aim held. It presses before `before` is read (:75, :115), and :114's 3 m/s is 0.47 under the aimed 3.47. The walking window's recorded series stays comparable (STATUS:65); about +12 s. Seconds: about 5 tests x 7.7 s (a6b00ef's local mean: 31 tests in 4.0 minutes) is about 40 s plus 12 s, taking CI from 7.2 to about 8 of 16 minutes (an estimate).
**G.**
- **E2-2: stays open; its premise is gone.** The constant is still fixed and still re-exported (sim/src/world.rs:81, sim/src/lib.rs:40), with users outside the crate (devtools/src/replay.rs:689, devtools/tests/hash_cost.rs:14). Not this pull request; no change-set holds it. The advisor may rule it obsolete.
- **E2-3: stays open for change-set 8.** `secret` (world.rs:158-159) still hands the seed's bytes to every implementor. This pull request adds no state field.
- **4A-EA-4C: met in part by 4c-2.** `f32` and `row()` are in (world.rs:147, :150); `u8` is not (the flags go as a one-byte run, :231; no defect). The replay reads the hash only through recording.ts:65 and :192; the live host does not. Belongs here: devtools/src/scripts.rs:31-38 types its own button bits, so they should take sim's constants with BUTTON_AIM (about 5 Rust lines, rust-reviewer's share).
- **4A-TE-4C: met in part.** Built: the known answers (world.rs:929-943; every field non-zero: not confirmed), rebase (replay.rs:617-628) and call order (recording.test.ts:138-150). Open: the sine search and the planted divergences on movement (archive :2762-2764), for 4d's third pull request, step 9's plant run (plan-4d.md:50; that its three divergences are these three is not confirmed). The pin of scripts.rs to the page goes into this pull request's actions test (12 test lines, inside A).
- **4B-LIMIT-IMPORT: met by 4c-2** (settings.ts:1, :65): close it.

**H.** I recommend (a), the source-read tie (12 / 30). Condition on netcode-architect's count: block.rs gets row bits of its own as plain literals. The row's aiming bit (16) is the wire's SOLDIER_SPRINT_LOCKED (messages.rs:186); the wire's aiming is 32, so the pass-through at block.rs:86 cannot hold. The other form, (b), generates the bits into layout.ts: 8 / 5 on the page, about 30 / 15 in Rust; whether the bits enter LAYOUT_HASH is not confirmed.
**Risks.**
1. The allocation spec once had only 38 bytes of room on CI (STATUS:65), and the sights' search runs in draw every frame; no limit moves.
2. Without the presets' fill, a v2 text from his panel is refused at v3.
3. At 3.3 the pull request is 7 % under his line, and step 1 and the recordings are not recounted.
4. The brief's "five numbers plus the sandbox row" counts one number too many.

Nothing new for the owner: SOURCE-GO at this merge (the plan's risk 7).
