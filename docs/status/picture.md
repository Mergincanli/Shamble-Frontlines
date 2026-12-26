# The picture track: its state and open items; at most 10,000 bytes, no line over 160 characters
_Cap. Mustafa's point 7b of 7 December: "Each at most 10,000 bytes, with the same line rule"._
_Each item: its id (if it had one), its severity (if its source gave one), "security" for a security finding, the defect
in plain words, and "old N": line N of the old STATUS, which is line N + 3 of `docs/archive/STATUS-to-2026-12-09.md`._

## State
- Held by lane 2's picture track, its own chat with only this repository (his block of 2026-12-06; PICTURE, `docs/DECISIONS.md`).
  Since 2026-12-25 the seat is lane 2's builder chat (Builder V5), given by his Advisor as a default for his veto.
- Merged: the look test page and MATRIX-FIX (#138). PAINT-TEST picked 2026-12-25 (his tap, relayed): painted hatching, inside lines on.
- Merged: the look page's line mend and that pick recorded (#140).
- In flight: change-set 6.1, the comic look in the game (LOOK-START), branch `claude/look-6-1-179828588132419`. Then 6.2, the shadows.
- Merged: model-check, the model checker, Part A of the look tools plan (#103, 2026-12-07); the look brief's carry (#101).

## Open items, one line each (a Low that is not a real defect has none: SMALL-FIX, `docs/DECISIONS.md`)
- Look test page: no browser test (one in packages/e2e asked, outside its folder); renders on the WebGL 2 fallback only (headless WebGPU drops). old 22
- (decision) Look test page's own values Q1 to Q5: his Advisor's start values of 2026-12-25, defaults for his veto.
- (decision) The overlap line stays on with the inside lines, at the outline's width (defaults for his veto). The art-director would draw it at 2.4 px: his.
- (decision) His soldier's back is as light as the ground, so his outline alone lifts him off it: darker ground and a lighter body, map one's colours, or as is.
- (Medium) Look page lines: dots at 2 cm steps, edge-on walls; 191, 333 a half a turn (e91dfacf 9, 8). Replica: a 5 cm step along the view drops 422 of 524.
- (Medium) Look page, lines on: a dashed core in uprights 5-10 deg off 0, 90, 180, 270; the drum line stops short of the vent frame at 15-60, 120-165 deg.
- (Medium) The game's lines: at some headings a light pixel stays at each end of the coat's hem, and one or two between the boots of a soldier lying down.
- (Medium) The yard's joints: at some camera turns a hidden wall shows as a thin line. Fix tried (20 lines): leave out triangles the other blocks cover whole.
- (Medium) Two ink draws a soldier: at 48, 202 draws and 1.5-1.9 ms a frame against 105 and 0.9. One instanced drawing for the others, with 6.3's soldier.
- (Low) The ink's build grows with the square of the map: 15 ms at 29 shapes, 0.3-0.6 s at the format's 512. A faster try left lines unjoined on 4 of 400 maps.
- (Medium) The game's lines need flat-faced pieces (boxes, ramps): the soldier and the models of 6.3 have round ones and need an answer of their own.
- M1 (Medium): Look brief: header rule (:26-27) would decide two points kept open. old 28
- (decision) Checker default (1), veto open: WARN and FAIL thresholds per row. old 28
- (decision) Checker default (2), veto open: textured or coloured files HELD. old 28
- (decision) Textures on models: whether they pass the draft rule, and a limit. old 28
- PM-0003-22 (mark): Whole-frame count rows: need a run with the first authored models. old 28
- (Low) Look-carry row counts 14 undecided summary lines; 3 sit under :220. old 28
- (Medium) budgets.json missing or unreadable: stack trace and exit 1, not 2. old 28
- (Medium) A gun exported with +Y Up off can pass; mark 7's extra line for M. old 28
- (Medium) A socket's own scale or mirror is not checked. old 28
- (Medium) Mesh under a tilted joint always fails mark 6, advice cannot clear it. old 28
- (Medium) A null rotation, translation or scale passes where the loader throws. old 28
- (Medium) A crafted file of many weight accessors runs a minute or more. old 28
- (Medium) Two hostile-file checks still hidden by a finding of the same id. old 28
- (Low) Model checker review: 22 Lows with no push, never sorted. old 28
- (Low) VFX style guide (the note under his LOOK (a)): a follow-up, not queued. old 55
- (Low) VFX tool's design session: open points (impact split, feel kit, reduced motion, tiers). old 55
- O1 (decision): Draw cap, gun from its own file: PM-0005-54 fails on the rifle file; way out his call. old 57
- O2 (decision): The fifth material class's name (ADR 0005 and ADR 0003 differ), his call. old 57
- First real Blender export (change-set M) may fail PM-0005-49 or -56. old 57
- (decision) Whether the coat keeps the legacy motion: his call at change-set 10's pictures. old 57
- Several LOOK_V2 items rest on techniques not researched (ADR 0003 open questions). old 111
