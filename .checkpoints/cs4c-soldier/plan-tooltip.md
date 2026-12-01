# Plan: plain words for the camera panel's numbers, shown on a long hover (builder V6; 1 December; his wish after zip 4)

**The advisor agent's verdict (1 December): APPROVE WITH CONDITIONS; risk tier 1; he reads the texts in Brave.**
TIP-WORD: build now (his typed ask comes before his block and is the specific word; the block's item 2 governs what
comes up after it). SAVE-WHOLE: his message of today goes into git whole (his word of today governs it; the add-on
stays out of every file). The cut-off of 15:30 stands. Four texts changed on its read against `follow.ts`, and built
as it gave them: `look_height_m` (the spot lies in front of him, not on him), `look_forward_range_m` and
`look_back_range_m` (the gain scales the reach; "cut down" is wrong for a gain above 1), `look_ahead_min_m` and
`look_ahead_max_m` ("With the angle on auto," before each second sentence). Section 3 below shows the texts as
planned; `packages/client/src/camera/plain.ts` holds them as built. Conditions: the box filled through `textContent`
only, one timer a hover and nothing in a frame, `pointer-events: none`, hidden with the panel, a second mount stops the
first's timer; the specs searched once more for `about` and `title`; `tip.cjs` on the built page and on zip 5's own
files; CI's per-frame reading in the commit message; one browser test owed at step 7, in STATUS; zip 5's README one
step, saying the texts are mine and that a word of his changes them.

His word (his message of 1 December, 11:26 UTC, saved by script, whole: `mustafa-2026-12-01-zip4-check-and-seat-move.md`
in this folder once the hand-over's copies are in): zip 4's six steps all work, "yes, this is good enough, we can
continue development", and then "1 extra little ask I have for you": a description of what the settings do, "in laymen
terms", as "a quick simple tooltip" when he hovers a name with the mouse, "(After hovering over it for 5 seconds or
more)". He adds that such debugging visuals should cost no performance and need no over-engineering. After it comes
"After all of that is done, this is for you:" and the block for the seat move to Builder V7.

## For the advisor agent's rulings
- **TIP-WORD.** The seat-move block (written on 30 November, pasted with this message) says in its item 2: a fault in
  the panel's two changes or a number of his is done now, "Anything larger goes first on Builder V7's list … and you
  do not build it." His own typed lines before the block ask this chat for the tooltip and put the block after it
  ("After all of that is done"). My reading: his typed ask is the later and the more specific word, so the tooltip is
  built now, plan first, past 4c-2's stop line as the panel's two changes were. If the reading is wrong, this plan goes
  first on Builder V7's list instead.
- **SAVE-WHOLE.** His block asks that this message goes into git whole ("my saved messages … this message"; "you save
  by script from the transcript, whole"). Two of its lines speak of "the agent board" and "your add-on", with no
  address, no command and nothing copied from the add-on. On 28 November his BOARD-WORDS (b) left one line out of a
  saved message because it named a thread of his board. My reading: his word of this message governs this message, so
  it is saved whole; the add-on itself stays out of every file, as he says.
- **A cut-off.** The hand-over has the deadline (the seat moves on 1 December after 20:00 Amsterdam). If the tooltip
  is not green in CI by 15:30 Amsterdam, it stops where it is and this plan goes first on Builder V7's list.

## 1. What he sees
He holds the mouse on a name in the camera panel. After 5 seconds a small box under the name says in plain words what
the number does. It goes when the mouse leaves the name. The browser's own quick tooltip on the row (the schema's
line, in the kind's technical words) goes away, so that nothing shows before the 5 seconds.

## 2. What is built (the panel's development-only chunk; no line in a production build)
1. `packages/client/src/camera/plain.ts` (new): `PLAIN: Readonly<Record<SliderName, string>>`, one or two plain
   sentences a number (the texts are in section 3). The record's type refuses a build in which a number has no text.
2. `packages/client/src/camera/panel.ts`: `TIP_AFTER_MS = 5000`; one element for the whole panel (a `<p class="tip"
   role="tooltip" hidden>`, a child of the panel itself and of no row, so every `.row > span` selector reads as
   before); on a name: `pointerenter` starts one timer, `pointerleave` stops it and hides the box. The box is filled
   through `textContent` and placed under the name (above it where the window ends). It hides with the panel, and a
   second mount on a host stops the first's timer. Nothing is added to the per-frame marking, and no function is
   named `frame` or `follow`. `row.title = slider.about` goes.
3. `packages/client/src/camera/settings.ts`: `Slider.about` goes with its one reader (the schema keeps its
   descriptions; nothing else reads the field: grep of the page's code, its tests and the browser specs).
4. `packages/client/src/camera/panel.css`: `.tip` (`position: fixed`, since the panel scrolls; `pointer-events:
   none`; a width inside the panel's), and `cursor: help` on a name.
5. Docs in the same commit: REPO_MAP's camera row; STATUS's owed line (one browser test of the box at step 7).

## 3. The texts (mine, for him to change by a word in the chat; "top" and "bottom" are the screen's edges)
| Number | Plain words |
|---|---|
| `height_m` | How high the camera hangs above the soldier. Higher looks down from further up. |
| `distance_m` | How far behind the soldier the camera stands, measured along the ground. More is further away and a flatter view. |
| `turn_deg` | Which side the camera looks from, as if it walked a circle around the soldier. Changing it takes back a turn made with the mouse. |
| `lens_vertical_fov_deg` | The lens. A small number is a zoom lens: flat, like seen from far away. A big number is a wide lens. |
| `angle_override_deg` | How steeply the camera looks down. On auto the game works the angle out from the height, the distance and the look-ahead. |
| `look_height_m` | The height on the soldier the camera aims at: 0 is his feet, 1.2 is about his chest. |
| `camera_follow_rate_per_s` | How quickly the camera keeps up when the soldier moves. Low trails behind and feels smooth; high sticks to him. |
| `look_follow_rate_per_s` | How quickly the spot the camera looks at keeps up with the soldier and the mouse. Low feels floaty; high feels snappy. |
| `dead_zone_x` | How far the mouse may move left or right from the screen's middle before the view starts to shift. 0.6 is 60% of the way to the edge. |
| `dead_zone_y` | How far the mouse may move up or down from the screen's middle before the view starts to shift. 0.5 is half the way to the edge. |
| `edge_push_rate_per_s` | How quickly the view slides over once the mouse is past the dead zone, and how quickly it slides back. |
| `look_ahead_base_m` | How far in front of the soldier the camera looks while the mouse rests in the middle. The min and the max can overrule it. |
| `look_ahead_gain` | How strongly the mouse at the top or bottom of the screen pushes the view forward or back. 0 switches that off. |
| `look_forward_range_m` | How far the mouse at the top of the screen tries to push the view forward, before the gain and the max cut it down. |
| `look_back_range_m` | How far the mouse at the bottom of the screen tries to pull the view back, before the gain and the min cut it down. |
| `look_ahead_min_m` | The nearest to the soldier the camera may look. The view never comes closer than this, wherever the mouse is. |
| `look_ahead_max_m` | The furthest ahead of the soldier the camera may look. The view never goes past this, wherever the mouse is. |
| `look_side_max_m` | How far the view shifts left or right with the mouse at a side edge. |
| `camera_shift_forward_m` | How far the camera itself, not only where it looks, moves forward with the mouse at the top of the screen. |
| `camera_shift_back_m` | How far the camera itself, not only where it looks, moves back with the mouse at the bottom of the screen. |
| `camera_shift_side_m` | How far the camera itself, not only where it looks, moves sideways with the mouse at a side edge. |
| `turn_follow_rate_per_s` | How quickly the camera swings round when you turn it with the middle mouse button. Low is a slow, smooth swing; high follows the mouse at once. |
| `camera_turn_rad_per_px` | The turn's sensitivity: how much the camera turns for each bit the mouse moves while the middle button is held. |

## 4. Tests and evidence (no browser test is added: CI's limit stands until Tuesday 1 December, 20:00)
- `plain.test.mjs`: every slider of the panel at his own file has a text, by name (a number the kind gains without
  one fails here by name: the sights bring seven); no text for a name the panel has not; each text is plain (a
  capital first, a full stop last, at most 200 characters, no line break) and is not the schema's own line.
- The wiring is beyond a unit test, as the turn's and the names' were: a local browser check outside CI on the built
  development page (`tip.cjs`, beside the three earlier ones, which run again): no box after 3 seconds on a name; the
  box with that name's text after 5.5; gone when the mouse leaves; no box when the mouse left before the 5 seconds;
  gone when the panel is hidden; the row has no `title`; 0 errors. **Owed at step 7**, in STATUS: one browser test.
- Performance (his remark): the box costs one timer per hover and nothing per frame. The yellow names run only while
  the panel is shown; CI's per-frame allocation reading fell from 295 to 258 bytes with them (the limit is 322 and
  8 a buffer), and no production build holds the panel. This step is read against the same limit in CI.
- His Brave check: one step (hold the mouse on a name for 5 seconds; read the box; say which texts are unclear). A
  zip 5 with a one-step README if the head is green before the cut-off; else the step is open for Builder V7.

## 5. Size and risks
- Designed: about 70 lines of code and texts and 40 of tests. 4c-2 stands at 29,396 counted lines, past its stop line
  on his words; this adds about 110 to 150.
- Risks: (1) the texts are my wording of his numbers: a wrong one misleads him while tuning, so each was written from
  `follow.ts`'s own arithmetic, and the advisor agent reads the table; (2) a 5-second wait in a later browser test
  costs CI time: Builder V7's test can use a fake clock; (3) taking `row.title` away removes the quick technical
  line: the schema file keeps it.
- Reviewers at 4c-2's one review pass: engine-architect has the page; nothing new for this step.
