# Plan: the camera panel's two changes, in 4c-2 (builder V6; 30 November; his wishes after zip 3)

**The advisor agent's verdict (30 November): APPROVE WITH CONDITIONS.** The typed values and the README's cut start
now: his message is the word for them. **The yellow names wait for his answer to one question, YELLOW** (he asked
what they cost, and the rule is his to pick): (a) yellow only while the number changes the picture now; (b) as (a),
plus a paler yellow while it would act but another number holds it back; (c) yellow whenever its situation is on.
The advisor agent would recommend (a); I recommend (b) to him. Its conditions on the typed box: a backquote typed in
the box does not hide the panel (the box is a text box, as a textarea is today); keys typed in the box never reach
the soldier, shown in the local check by typing w; a text that is no number changes nothing and the old value shows
again; a value held to an end shows the end. Under YELLOW (a) the table's "held" column becomes plain.

**His answer (30 November, 19:22 UTC; `.checkpoints/cs4c-soldier/handover/his-words/mustafa-2026-11-30-yellow.md`, copied by script): "Yellow C".** So the
rule is (c): one yellow, whenever the number's situation is on, also when another number cuts its result off. In the
table below "in use when" and "held when" are then one state, with two rows read as his (c) asks: the look-ahead's
base is always in use, and the gain and the two ranges are in use with a push forward or back whatever the ends do.
No pale state is built.

His word (his message of 30 November, 18:58 UTC, saved by script: `.checkpoints/cs4c-soldier/handover/his-words/mustafa-2026-11-30-zip3-check.md`): after
checking zip 3 in Brave and in Firefox (the camera's turn works) he asked for two things "useful for testing": the
camera value names turn yellow when the thing they refer to is being used, with "would this add too much work?" and
"I just need a simple thing where the text turn yellow"; and "make the values editable by letting me type in numbers
into the boxes that show values". And he said of the zip's README that it repeats checks he has made and asks for
times no one can read off a screen. 4c-2 is past its stop line (28,932 against 18,700): **whether this message
starts each of the two past that line is the advisor agent's to rule** (section 6).

## 1. What he sees
- In the panel a number's name is **yellow while that number is at work in the picture this moment**, and a **paler
  yellow while its situation is on but another number holds it back**. One line under the panel's title says so.
- He clicks a value: a small text box stands in its place with the value selected. He types a number and presses
  Enter: the camera goes there, the slider follows, the keys are the game's again. Escape leaves it as it was.

## 2. "In use": the rule, and his own example
One sentence: a number is in use when the thing it sets is happening now; it is held when that thing is happening
but its result is cut off by another number. His example, at his own values, the cursor at the screen's top edge:
`dead_zone_y`, `edge_push_rate_per_s` (while the push still eases), `camera_shift_forward_m` and `look_ahead_max_m`
are yellow; `look_ahead_base_m`, `look_ahead_gain` and `look_forward_range_m` are pale, because at his values the
look-ahead is held at its far end (`follow.test.mjs`, "at his values the look-ahead is held between 4.5 and 4.9 m",
already shows that these three then change nothing). At rest: the five that place the camera are always yellow
(`height_m`, `distance_m`, `turn_deg`, `lens_vertical_fov_deg`, `look_height_m`), `look_ahead_min_m` is yellow (it
holds the look-ahead at rest at his values) and `look_ahead_base_m` pale. I do not pick this silently: it goes to
the advisor agent here, and to him in one line with the zip.

Each number's rule (the push is the cursor's eased push past the dead zone, sideways or forward and back):
| Number | In use when | Held when |
|---|---|---|
| `height_m`, `distance_m`, `turn_deg`, `lens_vertical_fov_deg`, `look_height_m` | always | never |
| `angle_override_deg` | it is a number | never |
| `camera_follow_rate_per_s` | the camera is more than 1 mm from where it is going | never |
| `look_follow_rate_per_s` | the look point is more than 1 mm from where it is going | never |
| `dead_zone_x`, `dead_zone_y` | the cursor is past it on that axis | never |
| `edge_push_rate_per_s` | a push is still easing toward the cursor's | never |
| `look_ahead_base_m` | the look-ahead lies between its two ends | an end holds it |
| `look_ahead_gain` | the push forward or back is not 0, between the ends | an end holds it |
| `look_forward_range_m` / `look_back_range_m` | the push is forward / back, between the ends | an end holds it |
| `look_ahead_min_m` / `look_ahead_max_m` | that end holds the look-ahead (the far end wins where they cross) | never |
| `look_side_max_m`, `camera_shift_side_m` | the sideways push is not 0 | never |
| `camera_shift_forward_m` / `camera_shift_back_m` | the push is forward / back | never |
| `turn_follow_rate_per_s` | the mouse's turn is more than 0.0001 rad from its target | never |
| `camera_turn_rad_per_px` | the mouse turned the camera since the last frame | never |
A name keeps its colour for 0.2 s after its last frame in use, so a short event can be read. With the angle held by
a number the look-ahead's rules stay as they are (it then steers the view's direction, not its length): said in the
module's head, not modelled.

## 3. The typed value
- The value stays the `<output>` it is (the browser spec reads it there: eight reads, none changed). A click on it
  puts a text box in its place, the value selected; Enter or leaving the box takes the text; Escape drops it; either
  way the box goes, the value shows again and the keys are the game's.
- The text: spaces at its ends are dropped; **one decimal comma is read as a point** (he is on Windows, Dutch
  keyboard habits); then it must be a plain decimal number (digits, one point, a sign). Anything else changes
  nothing. The number is **held to the slider's two ends** (500 for `height_m` gives 120, and the value shows it) and
  is not moved onto a step (24.55 stays 24.55, shown in full, as the panel already shows a value between steps).
- `angle_override_deg`: a typed number unticks "auto" and holds that angle; the typed word auto ticks it.
- "Copy values" says "Copy values" again after a typed change, as after a slider's.

## 4. What is built (files and symbols)
1. `packages/client/src/camera/follow.ts`: **no change to `update`'s arithmetic or its order** (its tests compare
   poses). Stored numbers it already works out, for the panel to read: `cursorX`, `cursorY` (as last given),
   `target` (a `Float64Array(6)` made once: where the camera and the look point are going), and the getters `pushX`,
   `pushY`, `turnTarget`. No allocation; nothing reads them in a production build.
2. `packages/client/src/camera/in-use.ts` (new; the panel's chunk only, so no production build holds it): `IN_USE`,
   one rule a number by its name; `inUse(table, follow, out)` writes 0, 1 (held) or 2 (in use) per slider into a
   `Uint8Array` made once. Numbers only, no page.
3. `packages/client/src/camera/settings.ts`: `typed(text)`: a number, the word auto, or nothing.
4. `packages/client/src/camera/panel.ts`: `mountPanel` takes the follow camera; a loop on the browser's animation
   frames that does nothing while the panel is hidden and, while it is shown, sets two classes on a name only when
   its state changes (with the 0.2 s hold); the click-to-type box; the legend's line. Every text through
   `textContent` or a field's value, as today. No function is named `frame` or `follow`.
5. `packages/client/src/camera/panel.css`: the two colours, the value as a box one can click, the text box.
6. `packages/client/src/render/three-picture.ts`: hands the follow camera to `mountPanel`.
7. The zip script (`make-zip-4c2.py`, a notes file): its README is cut to what is new and what he needs to open and
   report (sections A, B and C and the list of the camera's numbers go: he has checked them), and his rule for these
   lists goes into its header: only what is new and needs his eyes, marked; nothing checked before; nothing that
   needs a stopwatch.
8. Docs in the same commit: REPO_MAP's camera row, STATUS's owed list.

## 5. Tests and evidence (no browser test is added: CI's limit stands until Tuesday 1 December, 20:00)
- `in-use.test.mjs`: **every slider of the panel has a rule, by name** (a number the kind gains without one fails
  here: the sights bring seven); his values at rest (section 2's sets, exactly); the cursor at the top edge while the
  push eases and after; at the bottom edge; at a side edge; inside the dead zone; while he walks (both follow rates)
  and once the camera has caught up (neither); during and after a drag of the mouse (the two turn numbers); the
  angle as a number; a made table whose look-ahead lies between its ends (base, gain and the range yellow, no end
  yellow); the ends crossed (the far end wins).
- `settings.test.mjs`: `typed` on a number, a comma, spaces, a sign, a leading point; refused: two commas, a comma
  and a point, an exponent, letters, an empty text, "Infinity", "NaN", a hexadecimal form; the word auto.
- `follow.test.mjs`: the stored numbers are what `update` used (the cursor, the target the camera then reaches, the
  pushes); every pose of the scripted run is unchanged, to the bit, by this step (compared with the committed code).
- The wiring (the loop, the classes, the click-to-type box) is beyond a unit test, as the turn's was: the local
  browser check outside git again, on the built page and on the zip's own files, its numbers in the commit message.
  **Owed at step 7**, added to STATUS: a typed value moves the camera and stands in the copied text (a comma, a
  value past an end, Escape); the names' colours at rest and at the top edge at his values.
- CI's per-frame allocation before and after (295 bytes now, the limit 322 and 8 a buffer): the loop returns at
  once while the panel is hidden, and CI's allocation spec never opens the panel.
- His Brave check, short: three steps (the top edge and what turns yellow and pale; a typed value with a comma;
  a value past its end).

## 6. Size, his word, risks
- Designed: about 210 code and 190 tests, 400 lines. At the soldier's measured ratio (3.3) that is about 1,320; at
  the turn's own (571 built on 460 designed, 1.24) about 500. 4c-2 would stand between 29,430 and 30,250.
- **For the advisor agent's ruling, PANEL-WORD:** the typing is a plain request. The yellow names came with "would
  this add too much work?": my answer to him is the count above, and that it is a development panel's change with no
  line in a production build. Does his message start both past the stop line, or does the yellow wait for his yes
  to that count?
- **For its ruling, IN-USE-MEANING** (section 2): two states under one stated rule, or his plain yellow for every
  number whose situation is on (then `look_forward_range_m` is yellow at the top edge while it changes nothing).
- Risks: (1) the panel's loop adds work per frame while the panel is shown: about 25 small rules, no allocation, no
  DOM write unless a state changes; (2) the click-to-type box is new DOM in a development chunk: `textContent` and
  field values only; (3) the README's cut removes text a later zip might want back: the script stays in the notes
  until the close.
- Reviewers at 4c-2's one review pass: engine-architect has the page; nothing new for this step.
