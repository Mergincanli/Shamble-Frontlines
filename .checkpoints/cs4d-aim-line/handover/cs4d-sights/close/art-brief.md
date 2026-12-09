# The aim line: the look at its before-and-after pictures (art-director; renders only)

Written 2026-12-07 by lane 1's builder; set right on 2026-12-08 by Builder V9 (the pictures are new, made today in
this container after the one fix pass). Outside git. Read this whole, then look.

## What this look is, and what it is not
- It stands in for Mustafa's own check in his browser before the merge: he plays the preview when he wants, and until
  then your look at the pictures is the gate for what shows on screen. A **High** of yours stops the pull request
  from being called ready; a **Medium** becomes one line in STATUS; a Low causes nothing.
- Mustafa's word of 7 December 2026, paragraphs A to E, holds in this close. Read it at its source, I do not retype
  it: `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/his-words/mustafa-2026-12-07-four-decisions-after-audit.md`,
  lines 40 to 48 (saved by script from his chat; he told me to give it to you as his word of 7 December). In short,
  his words are in the file: A, a real defect of at most 15 changed lines is fixed in the pass whatever its severity
  and gets no new review; B, a Low that is no real defect gets no id and no status line (it goes under "Lows, not
  carried" in the pull request's text); C, where CLAUDE.md or your agent file says STATUS holds a change-set's
  lines, lane 1's status file stands for it (it does not exist on this branch yet, so open lines sit in STATUS for
  now); E, none of it is recorded in docs/DECISIONS.md. There is one review pass and one fix pass and both are
  over: a High of yours goes to Mustafa under "Decisions needed", so rate with care and say what you saw.
- It is **renders only**. The diff had its one review pass by three other seats; you do not review code here.
- The look brief for v2 work is `docs/LOOK_V2.md` and it wins (his LANE-RULES of 2026-11-10, as CLAUDE.md gives
  them under "The look": read the line there). Judge against LOOK_V2, not against ART_DIRECTION.md or
  ANIMATION_PLAN.md, which describe the legacy game. You research and judge; the look itself is his to decide.
- Severity, one scale: High: a wrong result a player or Mustafa would hit (the picture shows something other than
  what it should, a line or mark that cannot be read, something that contradicts a `[DECIDED]` point of LOOK_V2);
  Medium: a real defect with a small reach; Low: polish.

## What the change is, on screen (4d's second pull request)
While he holds the right mouse button, a thin line runs from the tip of his gun to where he aims. Rules of it:
- Aim at floor level with his feet: the line runs **level** at the gun's height and ends above the aimed spot; a
  short **upright mark** joins the line's end down to the spot.
- Aim at something higher (a wall's top, a roof): the line goes **to that point**; no upright mark.
- Where the shot would stop short (a wall in the way): the line is drawn to where it stops, with a small **tick**
  there, and continues **red** to the aimed point, which carries a small red **cross**.
- Inside 0.3 m of his feet he keeps the facing he had, and the line leaves level along it.
- His figure turns with his own aim between the simulation's ticks (no still shows that).
- The stand-in figure's gun bar sits 0.11 m higher than before, and the line leaves its tip.

**Stand-ins, on purpose, not the look:** the grey world, the block figure, the line's colours (the yellow, the red),
the tick, the cross and the upright mark. STATUS's row calls them stand-ins and lists them as his defaults for his
veto: where the line ends, the mark under the plain line's end, the line's length, the mark as a plain segment of
the line's width, drawn opaque, the line drawn over the scene, and the red, the dot and the marks. Our own style for
them is his, at Look. So "this yellow is not our palette" is not a finding; "this line cannot be seen against that
surface" is.

## The pictures
Folder: `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/`. Each scene has `before-<scene>.png`
(main's page, the production build, built from main at ddf117cf, the main this branch holds; main has moved since
only in the rules lane's Rust, the economy bridge and one build test: nothing the page draws) and
`after-<scene>.png` (the head's page, the production build; its code is f3d66f43's, the fix pass's last). 2200 x 1400
pixels: an 1100 x 700 window at twice the pixels. Headless Chromium on this machine's software renderer (the page's
WebGL 2 fallback: there is no graphics card here, so nothing about speed or the WebGPU path is shown).
How each was made (`.gate/notes/cs4d-sights/close/renders.cjs`): the page's content bundle is changed on its way
into the browser so that he stands where the scene says and the camera is turned as it says (nothing on disk is
changed); the cursor rests low on the picture's middle line, the right button goes down, the cursor moves to a
place found beforehand on the development build (where the page's own report says where the aim is:
`close/find-v9.log`; the places are in the pictures' folder, `pixels.json`), four seconds pass, the picture is
taken. The same cursor places are used for "before" and "after". The logs of the two picture runs:
`close/shoot-before-v9.log` and `close/shoot-after-v9.log`.

| scene | he stands | the cursor aims at | what "after" should show |
|---|---|---|---|
| `street-rest` | the street spawn, camera at its own turn | nothing (button up) | no line |
| `street-aim` | the same | the street's floor about 6 m ahead | the level line, the upright mark at its end |
| `window` | 4 m south of the window wall, camera looking north | the floor beyond the wall, through the window's hole | the line through the hole, the mark beyond; no red |
| `thin-wall` | 4 m west of the 2.5 m thin wall, camera looking east | the floor about 5 m beyond the wall | yellow to the wall, a tick, red on to a red cross on the floor beyond; and the upright mark under the stop, from the wall's foot up to the tick (the rule below) |
| `cover-wall-top` | 4 m south of the 1.0 m cover wall | the wall's top | the line to that point on the top; no mark |
| `cover-wall-over` | the same | the floor beyond the cover wall | the level line passing over the wall, the mark beyond; no red |
| `roof` | south of house b | its roof, about 2.95 m up | the line rising to that point |
| `steep-side` | east of the steep platform, camera looking west | the platform's 1.5 m top | the line meets the platform's side: a tick, then red to a cross on the top; no upright mark here (the rule below; six segments drawn, `close/find-v9.log`) |
| `near-feet` | the street spawn | his own feet (0.01 m off) | he keeps his facing; the line leaves level along it, off the picture |
| `raised-dive` | on the gentle platform's 1 m top, looking west | the top itself, 1.6 m ahead of him | the line dives from the gun to that point on the top; from this camera the point lies, on screen, inside his own figure, so the line is drawn across it |
| `raised-dive-far` | the same top, 0.6 m further back | the top, 3.3 m ahead (as far as the 4 m top allows; the lighter band above it is the ramp) | the same dive: the gun's tip is 1.36 m above the top and 0.9 m ahead of him, so from this steep camera the dive draws as a short stroke beside his head, ending at the cursor |
| `raised-level` | on the steep platform's 1.5 m top, looking east | the floor beyond the platform's edge | a level line at the gun's height above the top, and a long upright mark down to the floor |

The upright mark's rule, as built (`packages/client/src/cast/line.ts:39-53` and `:195-198`; his UPRIGHT-MARK, start
values his Brave check decides): the mark runs from the floor under the plain (yellow) line's end up to that end,
and shows only where the end stands more than 0.15 m above that floor; a shape's top or slope at most 0.05 m above
the end counts as the floor under it. So a line stopped by a tall wall carries the mark under the stop (`thin-wall`),
and a line that ends on a surface carries none (`cover-wall-top`, `roof`, `steep-side`, the two dives).

The two dive pictures are his AIM-RAISED default (information with a default, his to turn after trying; the other
way, "AIM-RAISED (b)", would draw a level line and an upright mark on a raised surface as on the floor). How short
the dive draws is worth your word, as a look point for him, not as a defect of the build.

Known about the "before" set: in `before-window.png` the window wall is not there: it is new content of this change
(`content/maps/test-scene.json`); in `after-raised-level.png` the same wall, seen along its length from 18 m off, is
the thin dark upright at the picture's top middle that `before-raised-level.png` lacks. In every "before" picture
his gun bar is the lower, older one and nothing is drawn while he aims.

## What to answer
Your verdict (PASS, or HIGH with what stops it), then findings by severity, each with the picture's file name, where
in the picture (pixels), what is wrong and against which point of LOOK_V2 or which rule above. Say for each scene
that you looked at both pictures and whether "after" shows what the table says. Say plainly what stills cannot
show (motion, trailing, his figure's turn, a real graphics card). Write your notes to
`/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/art-director-close.md` and nowhere
else; edit nothing in the tree.
