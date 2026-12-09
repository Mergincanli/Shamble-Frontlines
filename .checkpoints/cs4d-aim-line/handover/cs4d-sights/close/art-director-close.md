# Art-director: the aim line's before-and-after pictures (4d's second pull request, the close)

2026-12-08. Renders only, no code review. Judged against `docs/LOOK_V2.md` (v2's look brief) and the rules of
`close/art-brief.md`. Mustafa's word of 7 December, paragraphs A to E, read at its source
(`his-words/mustafa-2026-12-07-four-decisions-after-audit.md:40-48`). Outside git; nothing in the tree was edited.

## VERDICT: PASS

No High. One Medium (one status line). All 12 "after" pictures show what the brief's table says; one wording slip
sits in the table itself (`thin-wall`: the red cross stands above the floor, not on it). No `[DECIDED]` point of
LOOK_V2 is contradicted (LOOK_V2 has no rule for an aim line). The rest are look points for Mustafa, and they sit
on his veto list already (the stand-in colours and marks, where the line ends, the mark, the line over the scene,
AIM-RAISED).

## How I looked
- All 24 pictures read with the Read tool, as 12 pairs.
- Measured with PIL/numpy on the 2200 x 1400 files (scripts and enlarged crops in the scratchpad, never in the
  tree): a per-pair pixel diff, the extents of every yellow and red stroke, row samples of stroke and background
  colours, and the cursor's place from `renders/close/pixels.json` times 2 (the headless shots show no cursor).
- Read to know what "should" means: `art-brief.md`, `pixels.json`, `find-v9.log`, `shoot-*-v9.log`, `renders.cjs`,
  `packages/client/src/cast/line.ts` (the rule as built: the brief cites it), STATUS's row, his aim reference of
  2026-12-04 (`his-words/mustafa-2026-12-04-aim-height-and-collision.md` and `.png`).
- `git diff --stat f3d66f4 HEAD`: only the card, `docs/REPO_MAP.md` and `docs/STATUS.md`. So the head's code is
  f3d66f4's.

## Not verified (taken from the brief)
- That "before" is main's production build at ddf117cf and "after" the head's production build: I did not rebuild
  or re-shoot. What I checked: no code changed after f3d66f4; the pictures' times (21:16 to 21:26) follow
  `pixels.json` and `find-v9.log` (21:15); both shoot logs end "page errors: []".
- `drawnSegments` (2, 2, 7, 1, 1, 6, 2, 2, 1, 2, 1) comes from the development build's report, not from the
  pictures. The strokes I count in the pictures agree with it.

## What the measurements say (2200 x 1400 pixels; cursor = pixels.json x 2)
- Every "before": 0 yellow and 0 red pixels; the gun bar is the lower one (its top at y 953; after: y 940; 13 px
  = 0.11 m at this scale).
- Outside the strokes' column, his figure and the new window wall, a pair differs by at most 255 pixels of 3.08
  million, by at most 24 levels, never more than 4 in a 12 x 12 block: grid lines shifted by less than a pixel
  between two runs. `roof`, `steep-side` and `raised-level` are identical there. Nothing else changed.
- Colours: yellow (242,194,48) = #F2C230, red (229,52,43) = #E5342B, opaque (the full colour on every
  background). Width: 1 device pixel (0.5 CSS px in these shots at pixel ratio 2); where a stroke straddles two
  pixels it shows as two paler ones.
- Stroke ends against the cursor:

  | scene | plain line ends | mark / red | cursor | fits |
  |---|---|---|---|---|
  | street-aim | (1099, 561) | mark x 1099..1100, y 561..713 | (1100, 714) | yes: the mark's foot is the aimed spot |
  | window | (1100, 602) | mark y 602..755 | (1100, 756) | yes |
  | thin-wall | tick x 1079..1120 at y 715 | mark y 715..872 (the wall's foot, y 873); red y 397..714; cross centre (1100, 398) | (1100, 546) | the cursor lies on the red stretch, 148 px under the cross |
  | cover-wall-top | (1100, 750), on the top (y 723..754) | none | (1100, 750) | yes |
  | cover-wall-over | (1100, 561) | mark y 561..713 | (1100, 714) | yes |
  | roof | (1100, 461) | none | (1100, 462) | yes |
  | steep-side | tick x 1079..1120 at y 810 (the top's edge: y 807) | red y 755..809; cross centre (1100, 756); a yellow stub y 811..822 | (1100, 756) | yes |
  | near-feet | leaves the top edge at (1090, 0) | off the picture | (1100, 1172) | yes |
  | raised-dive | (1100, 1049) | none | (1100, 1050) | yes |
  | raised-dive-far | (1099, 924), 30 px long | none | (1100, 924) | yes |
  | raised-level | (1100, 566) | mark y 566..882 | (1100, 882) | yes |

- The line leaves the gun bar's top in every aiming picture (lowest yellow pixel (1076..1077, 944); near-feet
  936, raised-dive 941).
- The mark and the line do not hide each other: the gun's tip sits 23 px left of the centre column, so the line
  slants and the mark stands beside it (at most 9 px apart, at the mark's foot).
- Stroke against surface, three measures (WCAG luminance contrast; CIELAB lightness difference dL*; CIEDE2000):

  | stroke on surface | contrast | dL* | dE2000 |
  |---|---|---|---|
  | yellow, full, on the floor (81,81,82) | 4.73 | +46 | 51 |
  | yellow, full, on the house's front (101,102,104) | 3.43 | +37 | 43 |
  | yellow, paler pair, on a mid-grey top (119,121,122) | 2.20 | +24 | 33 |
  | **yellow, full, on the roof top (192,194,195)** | **1.07** | **+2.3** | **29** |
  | **yellow, paler pairs, on the roof top** | **1.05 to 1.03** | **+1.7 to +0.6** | **24, 18, 10** |
  | red, full, on the floor (81,82,83) | 1.83 | +16 | 33 |
  | red, paler pair, on the floor | 1.41 | +9 | 27 |
  | red, full (the cross), on the steep platform's top (131,133,134) | 1.17 | -4.4 | 30 |
  | red, paler pair (the stretch), on that top | 1.08 | -2.3 | 23 |

## Findings

### High
None.

### Medium
**M1. On a surface of its own lightness the stand-in line is carried by hue alone, at one pixel; on the light roof
that is too little, and it is the line's end that is lost.**
- Where: `after-roof.png`, x 1096..1100, y 461..528: the last 68 px (34 CSS px) of the line, from the roof's
  front edge (y 528) to its end at the aimed point (1100, 461).
- First evidence, the picture at 1:1: on the house's dark front the line is plain; from the roof's edge on it is a
  pale hairline that I find only by following the line up from below. A surface aim carries no mark at its end, so
  nothing else shows where the line stops.
- The numbers behind it: no lightness difference at all (dL* +2.3 at full strength, under 2 in the paler pairs;
  luminance contrast 1.03 to 1.07, against 3.4 on the dark front below). What is left is hue: dE2000 29 where the
  line fills one pixel, falling to 24, 18 and 10 where it straddles two, which it does along much of this stretch.
- The same weakness, one step less: the red on the steep platform's top, `after-steep-side.png`, x 1099..1100,
  y 756..809 and the cross at x 1079..1120, y 745..767: dL* -2.3 to -4.4, dE2000 23 to 30. By these numbers it is
  close to the yellow on the roof. At 1:1 it reads better, and I can name three reasons: its paler pixels do not
  fall under dE2000 23 (the yellow's fall to 10); the cross gives it a shape; and its difference from grey lies on
  the red-green axis, where the eye still resolves fine detail, while yellow against light grey lies on the
  yellow-blue axis, where it resolves least (Mullen 1985, J. Physiol. 359, 381-400; cited from memory, not fetched
  today). I rate it part of the same finding, not a second one.
- Against: the brief's own rule ("this line cannot be seen against that surface" is a finding). Not against the
  colour as a colour: that is his stand-in.
- Reach: small. The lightest tops of the test scene for the yellow, the mid-grey tops for the red; the rest of the
  line and his own cursor still say where he aims. Medium, not High: the picture shows what the table says ("the
  line rising to that point") and the line can be found.
- Measured at pixel ratio 2 only. At ratio 1 the line is still one device pixel, twice as wide against the scene;
  the lightness figures do not change.
- Fix: none in this pull request (the passes are over; colour and width are his at Look). One status line, so that
  Look takes it as a requirement. What the technique can and cannot do: one opaque colour one pixel wide cannot
  hold against both dark and light surfaces; a line with a darker edge, or two tones, can. Which is his question.
- Suggested line (lane 1's status; STATUS for now), 152 characters:
  `AD-M1 (Medium): the stand-in aim line has no lightness contrast on light tops (after-roof, its last 68 px; the red on mid-grey tops likewise); for Look.`

### Low (real defect)
None.

## The 12 scenes (I looked at both pictures of each)
1. `street-rest`: both seen. After shows no line (0 yellow, 0 red pixels); the gun bar is the higher one. As the table says.
2. `street-aim`: both seen. After: the level line from the gun's tip to (1099, 561) and the upright mark from there down to the aimed spot at the cursor (y 713). As the table says.
3. `window`: both seen (before has no wall: new content, as the brief says). After: the line crosses the wall's plane inside the hole (at about y 720 to 736; the opening is y 643..784 there) and ends at (1100, 602); the mark comes down to the floor spot seen through the hole (y 755); no red, no tick. As the table says. The line's end and the mark's top 41 px are drawn across the wall above the hole (look point 4).
4. `thin-wall`: both seen. After: yellow to the wall, the tick at y 715, the mark from the tick down to the wall's foot (y 872), red on to a red cross. As the table says, except its words "a red cross on the floor beyond": the cross stands at the gun's height above the aimed floor spot, at (1100, 398), 148 px (74 CSS px) above the cursor's spot (1100, 546), and nothing is drawn on the spot itself. That is the rule as built (`line.ts:187-193`: the mark at the shot's aimed point) and what STATUS's row says, and his reference draws the red end without a height line too. The table's wording is the slip, not the picture (Lows; look point 2).
5. `cover-wall-top`: both seen. After: the line to the point on the wall's top at the cursor (1100, 750); no mark. As the table says.
6. `cover-wall-over`: both seen. After: the level line passes over the wall's top (y 723..754) to (1100, 561); the mark comes down to the floor beyond (y 713); no red. As the table says.
7. `roof`: both seen. After: the line rises to the point on the roof at the cursor (1100, 461). As the table says; its last 68 px are M1.
8. `steep-side`: both seen. After: the line meets the platform's side 3 px under its top edge, a tick there (y 810), red up to a cross on the top at the cursor (1100, 756); no upright mark. As the table says. The 12 px yellow stub under the tick is the tick's second arm (Lows).
9. `near-feet`: both seen. After: his figure faces as in `before-near-feet.png` and `after-street-rest.png`; the line leaves the gun's tip and runs off the picture's top edge at (1090, 0). As the table says. That he *keeps* the facing, and that the line is level, one still cannot show.
10. `raised-dive`: both seen. After: the line runs from the gun's tip down across his own head and back to (1100, 1049), the cursor's spot, which lies inside his figure on screen. As the table says.
11. `raised-dive-far`: both seen. After: a stroke 30 px long (15 CSS px) from the gun's tip to (1099, 924), the cursor's spot, beside his head. As the table says.
12. `raised-level`: both seen (after has the window wall's thin upright at x 1199..1227, y 0..219, as the brief says). After: the level line to (1100, 566) and the long mark down to the floor beyond the edge (y 882). As the table says.

## What the stills cannot show
- Motion of any kind: the line following the cursor or trailing behind it, the one-pixel line's stair-steps crawling as it moves, the mark coming and going at its 0.15 m limit.
- His figure's turn between ticks, and that he keeps his facing near his feet: every still aims straight ahead.
- Any aim that is not straight up the middle of the picture, away from the camera. All 11 aiming stills are that one direction: none across the screen, on a diagonal or toward the camera. It is the hardest direction for telling the mark from the line and for the dive, and it says nothing of the others.
- A real graphics card, the WebGPU path, speed: these are the WebGL 2 fallback on a software renderer.
- His monitor: the line is one device pixel. At pixel ratio 2 (these shots) that is a hairline; at ratio 1 it is twice as wide against the scene.
- The cursor itself (headless shots have none), a moving target, the real palette, units and effects around the line.
- A stills artefact, not the build's: the cursor rests on x = 550 CSS px, the boundary between pixel columns 1099 and 1100, so every upright mark and the red stretch draw as two paler columns (the mark (185,151,68), contrast 2.85 on the floor, where a full pixel has 4.73). Off the middle they will look stronger than here.

## Lows, not carried
- The brief's table, `thin-wall`: "a red cross on the floor beyond". It stands at the gun's height above the floor spot. If the pull request's text or his Brave list describes this scene, say "above the aimed spot, at the gun's height". The draft text I saw (`close/pr-text-draft.md`) says "red past the wall", which is right.
- The brief calls the stop's mark "a small tick". It is a level plus of two arms; in these views one arm lies along the view, and in `after-steep-side.png` it shows as a 12 px yellow stub under the tick (x 1099..1100, y 811..822) that can be taken for a very short upright mark where the table says there is none. A stand-in; polish.
- `after-near-feet.png`: the line runs on over the dark off-map area to the picture's edge (x 1086..1090, y 0..318). The length is his default; nothing to fix.

## Look points for him (his to decide; my word on each)
1. **The dive on a raised top (AIM-RAISED).** With the camera behind him and the aim straight away from it, the dive does not read as an aim line. `after-raised-dive-far.png`: 30 px (15 CSS px, about 23 px on a 1080p screen) for a line 2.8 m long in the world. `after-raised-dive.png`: the line runs backwards, down the screen, across his own figure. Why: the dive's slope (1.36 m down over 2.4 m, 29.5 degrees) is almost the camera's own line of sight (30.7 to 33.9 degrees, LOOK_V2 section 10), so the line is seen end-on. My arithmetic from the two stills (it gives both within 2 px): for a spot about 3 m ahead of him the line shrinks to its 11 CSS px of sideways offset; nearer, it points down the screen over his body; only from about 5 m on is it 70 CSS px or more. Aimed across the screen it should read normally (no still shows that). Upper floors are decided (LOOK_V2 section 3, "Buildings sized for play"), so he will stand on raised floors often. My lean, his call: the other way, AIM-RAISED (b), a level line and an upright mark on the top he stands on, reads the same on every floor and cannot collapse.
2. **Where the red cross stands.** `after-thin-wall.png`: the cross floats at the gun's height, 74 CSS px above the spot his cursor is on, and it is a flat X, so from this camera it reads as lying on the floor about 2 m beyond that spot. On a plain aim the mark ties the line's end to the spot; on a blocked aim nothing does. His reference does the same (the height line under the stop only), so the build follows it. My lean: tie the red end to the spot as well (a red upright mark, or the cross on the spot).
3. **The mark looks like the line.** Same colour, same width. With the aim straight up the screen the two lie 0 to 9 px apart (`after-street-aim.png`, x 1090..1100, y 561..713) and read as a doubled line or a thin wedge. His reference draws the height line in another colour than the aim line. Aimed across the screen they should part into an L (no still shows that).
4. **The line over the scene.** It is drawn over the wall above the window's hole (`after-window.png`, x 1099..1100, y 602..643), through the thin wall (`after-thin-wall.png`: the red at y 581..714 is behind the wall) and over his own figure (`after-raised-dive.png`). In `window` the picture alone cannot say that the shot passes the hole; only the missing tick and red say it. LOOK_V2 section 13 (no enemy shown through a wall) is the nearest rule and is not touched: the line shows the cast against the world's shapes only. To keep in mind at Shoot: a red end behind a wall must not react to a hidden enemy.
5. **Colours and width, for Look.** Besides M1: the red has little lightness difference anywhere here and reads by its hue, which a grey world makes easy. My arithmetic on LOOK_V2 section 11's base values for map one, not a finding against this pull request (luminance contrast): the stand-in yellow against ground #B8AD98 1.32, stone #D0C2A2 1.05, plaster #E6DDC8 1.24 (4.73 on today's grey floor); the red against roof tile #A98470 1.28. The technical fact: one opaque colour one pixel wide cannot hold on both dark and light. LOOK_V2 has no rule for an aim line; what ours looks like is a question for him at Look.

## Decisions needed
None from this look: there is no High. The five look points are his own veto items, named in STATUS's row (where the line ends, the mark, the line over the scene, the stand-in colours and marks), and his open default AIM-RAISED (on a top he stands on: the line dives to the aimed point, or runs level with an upright mark as on the floor). My leans are above; none needs his answer before the merge.

## For Mustafa (in the preview, beside his own Brave list)
1. Street spawn: hold the right button and aim 6 m up the street; then sweep the aim across the screen and toward the camera. Does the upright mark part from the line? Is one pixel of line enough on your monitor?
2. South of house b: aim at its roof. Can you see the line's last stretch and its end on the light roof? (M1)
3. 4 m west of the thin wall, looking east: aim at the floor beyond it. The red cross stands above your cursor's spot, not on it. Right, or not?
4. On the gentle platform's top, looking west, camera behind you: aim at the top 1.5 m, 3 m and 4 m ahead (the dive). Then hold the middle mouse button, turn the camera a quarter, and aim the same.
5. 4 m south of the window wall, looking north: aim through the hole. The line is drawn over the wall above the hole.
6. Walk while aiming and move the cursor fast: the line's trailing and your figure's turn, which no still shows.

## Calibration notes (kept here: no memory folder exists and I was told to write nowhere else)
- This container's headless shots: WebGL 2 fallback, software renderer, pixel ratio 2, no cursor. A GL line is 1 device pixel whatever the ratio; a stroke on an exact pixel boundary spreads over two columns at half strength.
- `renders.cjs` moves the cursor only on the picture's middle column, so every aim is away from the camera. Ask for one sideways and one toward-camera aim the next time a line or a mark is judged.
- WCAG luminance contrast under-rates a saturated stroke on grey; pair it with dL* and dE2000 and with the 1:1 view. Equal dE2000 does not mean equal visibility for a hairline: yellow on light grey reads worse than red on mid grey.
- At the default camera in a 1100 x 700 window: about 73.6 CSS px per metre across, 58 per metre of height, 37 per metre of floor depth at his place.
