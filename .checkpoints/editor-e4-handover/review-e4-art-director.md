# art-director: E4's review pass (the test pawn and the metrics gym), head b7ec36d9 (renders at 2ec42e55, same code)

VERDICT: APPROVE. No AD-E4 ids: I found no real defect, so the fix pass gets nothing from this review.

Folders (all outside git):
- N = /home/user/Shamble-Frontlines/.gate/notes/level-tool/ad-e4/ holds the probes probe-e4.mjs and probe-e4b.mjs, their logs
  probe-e4.log and probe-e4b.log, my shots in N/shots/ (z-* are nearest-neighbour zooms, strip-* zoom series), and the
  zooms of the supplied renders in N/supplied-zooms/.
- R = /tmp/claude-0/s/386837725289/scratchpad/snap/renders-e4/ holds the supplied renders.

Set-up: the head's dist-e4-2ec42e55 on :4602 and the base's dist-spawns-final on :4601. Headless Chromium, WebGL 2 on
SwiftShader, Inter for system-ui. Brave on Windows (Segoe UI, WebGPU's 1 px lines) is final.

Probe caveats, so nobody reads a file by its name alone:
- N/shots/*-4-on-street_3-plan.png (both sizes) does NOT show the pawn on street_3. yard_steps was still selected, so the
  press went to its turn handle, which re-aimed the spawn and left the pawn on the step. That re-aim is also the source of
  the later "changes not copied" dialog in probe-e4.log. The pawn over a plain spawn is shown in N/shots/*-b1-*.
- N/shots/1536x864@1.25-7-*.png show the pawn at [3.5,0,2], not where their names say. At 1.25 Playwright's wheel is
  about 120 CSS px a step, so the tracked zoom was off, and the log's "37.55 px/m" at 1536 is really about 28.6. I probed
  "in front of" and "behind" at 1280 only.

## Answers to the brief
1. **The plan view reads at both framings.**
   - At Home the ring is under the dot. The scene runs at 5.21 px/m (1536 at 1.25) and 4.07 px/m (1280 at 1). The ring's
     radius there is 2.09 and 1.63 px, inside the 3.5 px dot, so only the dot shows. It is the one warm, saturated mark on
     a grey plan (N/supplied-zooms/z-after-1-step-plan-*.png, N/shots/z-1536x864@1.25-1-first-plan.png).
   - The ring comes clear of the dot at about 6 px radius, which is about 15 px/m. At 1536 that is 1.5 times the gym's Home
     and 2.9 times the scene's. At 1280 it is 2.0 times the gym's Home and 3.7 times the scene's
     (N/shots/strip-*-ledge-zoom.png).
   - Close in, it is a clear ring of his width over a light fill (R/after-7-ledges-near-1280x720@1.png).
2. **The dot by yard_steps' arrow tip is acceptable, not a defect.**
   - The arrow is a fixed 16 px on screen, so its tip lands at x = 27 + 16/scale m. That is 30.07 m at 1536, which puts the
     dot 4.8 px past the tip, and 30.93 m at 1280, 0.3 px from the dot's centre.
   - At 1280 the arrow's point goes under the dot. Its barbs still read, and the dot's dark rim keeps amber and white apart.
   - The tip clears the dot's edge from about 5 px/m: 1536's Home, or 1.23 times 1280's.
   - Brave step 2 as written, with the step selected and the pawn carried onto it: the outline and the eight outside
     handles frame the dot (N/shots/z-*-2-step-selected-plan.png; the inspector reads "Box yard_step_055").
   - At 1280 the dot hides almost the whole 8 px step. The label, "standing at 0.550 m", and the 3D column tell what it
     stands on.
3. **The 3D column has the right size, reads close in, and sorts right.**
   - Measured: the amber pixels span y 311.0 to 350.0 CSS px at 1280, where the views' own projection puts the head's back
     edge at 311.0 and the foot's front edge at 349.5. At 1536 they span 385.8 to 422.6, projected 385.4 to 422.1. The
     brightest rows on the front line sit at 340.0 and 327, projected 341.0 for the 0.55 m ring and 328.1 for the 1.36 m
     ring; at 1536 at 413.8 and 401.0, projected 414.0 and 401.8. At equal depth, the column against gym_ledge_at projects
     0.572 to 0.575, against 1.8/3.071 = 0.586 (N/shots/*-b2-column-measure*, probe-e4b.log).
   - At Home it is about 6 by 10 device px. The two rings merge into an amber "8" glyph, so it reads as a marker, not a body
     (N/supplied-zooms/z-after-1-step-3d-*.png, z-after-3-steps-3d-*.png).
   - Close in, it reads as a see-through amber body beside the steps and between the ledges (N/supplied-zooms/n-after-6-*,
     n-after-7-*; N/shots/z-1280x720@1-b2-column-measure-3d.png).
   - Sorting at 1280:
     - In front of a light box it blends over the face, and both rings still show (z-1280x720@1-7-front-3d.png,
       -7-front-ledge-past-3d.png).
     - Behind the 3.071 m box it is hidden, apart from a sliver over the top edge (-7-behind-3d.png).
     - On the ledge it stands on the top face (1536: z-1536x864@1.25-6-ledge-top-3d.png).
   - It is one colour, drawn in one pass, with no depth write. Same-colour alpha blends give the same result in any order,
     so no seam can show.
4. **The amber is distinct from the accent, the spawns' white and the greys.**
   - By hue: the amber is 35 degrees and the accent 208, near complements. That blue and orange pair also stays apart for
     red-green colour blindness.
   - By luminance, amber against:

     | Against | Contrast |
     |---|---|
     | the accent #5fb3ff | 1.26:1 |
     | the spawns' white #f2f2f2 | 1.59:1 |
     | the lightest top #d8d8d8 | 1.25:1 |
     | the scene's ground #505050 | 4.53:1 |
     | the gym's ground #2a2a2a | 8.06:1 |

   - On a light top the dot's dark rim carries it, and the ring reads by hue alone (sampled: ring 255,179,71, top 216, fill
     226,207,180).
5. **The draw order holds.**
   - Over a plain spawn with nothing selected: N/shots/z-*-b1-on-plain-street_3-plan.png. Undo stayed off, so it is not a
     level edit.
   - Over Play's ringed spawn: N/shots/z-1536x864@1.25-4-on-street_1-plan.png.
   - Over the selected spawn's dot, as approved (ADV-E4-2): only the turn handle then marks the selection
     (-4-on-street_4-plan.png).
   - The selected step's outline and handles draw over it (-2-step-selected-plan.png), and so does the turn handle
     (-3-spawn-selected-plan.png).
   - The carry's preview draws on top. Its label reads "Pawn at x 31.000 m, z -9.000 m, standing at 0.550 m"
     (z-1536x864@1.25-2-midcarry-plan.png).
   - At the window's corner the label stays inside the window, over the status line (1280x720@1-5-label-corner-page.png).
   - The code: plain spawns at plan.ts:527, the selected spawn at :540, the pawn at :546, the outline and handles at
     :548-556, the carry at :559-563.
6. **The bar keeps one row.**
   - Pawn sits in its own group after Check in game (layout.ts:131). Its pressed look is the tools' (tool.css:74).
   - With the content refused, Gym and Pawn are off, and their titles say why (N/shots/bar-refused-1280.png).
   - One row holds from 1189 CSS px with Inter and from 1164 with Arial widths; at the base it was 1058 and 1035. E4 costs
     about 130 px. His 1280 and 1536 windows keep 91 to 372 px to spare (N/supplied-zooms/bar-ab-1536.png).
7. **The gym reads as two pairs, by grey and height:** two dark, flat tiles and two light cubes (R/after-2-gym-*). All three
   gaps are 4 m (gym.ts:52), so spacing does not mark the pairs. Inside a pair the pieces look alike, since 1 cm cannot show.
   Only the inspector's id and the status line tell "at" from "past".
8. **Scope.** The supplied before and after yard crops are equal pixel for pixel at both sizes (checked). The whole views
   differ by yard_window_* only, which comes from main (#114, through the merge f53e948c): the render base 49249432
   predates main 4265005a. The readout's text differs too (N/supplied-zooms/diff0-p.png, diff0-s.png).

## Lows, not carried (no id; none is a real defect; each is a default for his veto or a wording note)
- **The turn handle hides the pawn at 1280.** With yard_steps selected at Home, its turn handle covers the dot completely
  while Pawn shows pressed (N/shots/z-1280x720@1-3-spawn-selected-plan.png). A press there re-aims the spawn ("facing
  135°"), an undoable edit. This is the approved press order (handles first). It reaches one spawn, in one band of
  framings. Workarounds: deselect, or zoom to 5 px/m or more.
- **The pick reaches farther than the drawn dot.** It reaches 8 px (pawn.ts:31); the dot is about 4 px. At the scene's Home
  a pawn on yard_step_055 takes every press on that 10 px step, whose corners lie 7.4 px out. Default 4 accepts "pawn
  first". A 6 px pick would narrow the gap: 1 changed line.
- **The ring has no dark under-stroke,** as Play's ring has (plan.ts:633-650). On the lightest tops it rides on hue at
  1.25:1. A 4 px dark stroke under the 2 px amber is 3 lines added.
- **The 3D head (1.8 m) has no ring.** Only the fill's edge marks it, faint against a light box face. A third ring there
  would mark the headroom, about 3 changed lines in scene3d.ts. At Home the two rings read as an "8".
- **In 3D the column tints the selection outline** where they cross (scene3d.ts:201-210): the outline writes no depth, and
  the column draws after it. In the plan the selection lies over the pawn instead. It shows only close in, at a selected
  shape's edge.
- **Pawn's pressed look equals the active tool's** (tool.css:74). An amber tint would tie the button to the marker: about
  4 CSS lines.
- **During a carry the 3D column waits for the release** (N/shots/1280x720@1-2-midcarry-page.png), as a spawn's carry does.
- **The gym opens framed on its 60 m bounds,** so the row fills about half of each view's width. Tighter bounds, or a wider
  middle gap so spacing marks the pairs, are his to choose.
- **Wording, for the PR text:**
  - Brave step 1 promises "an amber ring". At Home he sees an amber dot; the ring shows once zoomed in.
  - renders-e4.mjs says six wheel steps zoom 3.86 times. At 1.25 they zoom 2.93 times: the gym boxes are 85.6 CSS px for
    3 m.
  - "The views match" holds for the yard crops, not for the whole views (main's window).

## The Brave steps (optional zip try under E4-BRAVE (a)), and what stands in for each
0. The corner's commit: R/after-1-step-1536x864@1.25.png, readout "commit: 2ec42e554".
1. P: N/shots/1536x864@1.25-1-first-page.png. An amber dot at the centre, the 3D mark by the yard, and the sizes in the
   status line.
2. Click yard_step_055, then drag the ring onto it: N/shots/z-1536x864@1.25-2-midcarry-plan.png, z-1280x720@1-2-step-selected-plan.png
   and z-1536x864@1.25-2-step-selected-3d.png.
3. Move a box, move the ring, Ctrl+Z: case P in tool.spec.ts. Not rendered.
4. Gym: R/after-2-gym-1536x864@1.25.png. The status line names the four heights.
5. Play: not renderable here. The sim sweep is the evidence.
6. P again: R/after-2-gym-1536x864@1.25.png. Pawn is unpressed and the hook reads the pawn as null (renders-e4.log).
