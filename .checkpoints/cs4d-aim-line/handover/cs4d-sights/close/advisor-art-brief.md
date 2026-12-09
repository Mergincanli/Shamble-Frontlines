# For the advisor agent: the art-director's look (PASS, one Medium), and the stills' one direction

Written 2026-12-08 about 21:50 UTC by Builder V9 (lane 1). Your ruling on the late Low is saved word for word as
`close/advisor-late-low-ruling.md` and is built: 823d16bce0e1340f20f935af0b900a2ef717e4e1 (the text test in
`fence.test.mjs` and REPO_MAP's one clause; 448 of 448 unit tests, the gate, the node specs and the production
build's scan pass here; the six hashes unchanged; 6,740 counted lines). CI on it: `gate` 48169031392 success;
`toolchain` 48169031296 running since 21:46 UTC. You said of the art-director: "anything smaller comes to me with
its facts". Here they are. Paths are relative to the notes folder
`/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/` or to the worktree.

## The look
`close/art-director-close.md` (165 lines; the brief it had: `close/art-brief.md`). **PASS. No High. One Medium.
No Low that is a real defect.** All 12 "after" pictures show what the brief's table says. Pictures:
`/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/`.

**AD-M1 (Medium), in its words:** "On a surface of its own lightness the stand-in line is carried by hue alone, at
one pixel. On the light roof that is too little, and it is the line's end that is lost."
- Where: `after-roof.png`, x 1096..1100, y 461..528: the last 68 px (34 CSS px) of the line, from the roof's front
  edge to its end at the aimed point. A surface aim carries no mark at its end, so nothing else shows where it stops.
- Its numbers: luminance contrast 1.03 to 1.07 on the roof's top (3.4 on the house's dark front, 4.73 on the
  floor); lightness difference dL* +2.3 at full strength; dE2000 29, falling to 10 where the line straddles two
  pixels. The red on the steep platform's mid-grey top (`after-steep-side.png`) is the same weakness one step less.
- Its reach: small. Its fix: "none in this pull request, since the passes are over and colour and width are his at
  Look. One status line, so that Look takes it as a requirement."
- Limit: measured at pixel ratio 2 only.

## My picks; please confirm or revise each
1. **One status line**, the eighth under "Open findings and marks", in the seven's form, written by
   `close/docs-fix-status.mjs` (its check refuses a line over 160 characters):
   `- **Aim line, AD-M1 (Medium):** the stand-in line has no lightness contrast on light tops: its end on a roof is hard to find (the red on grey tops too); Look's.`
   (160 characters, counted by `close/scratch/ad-m1-line.mjs`.)
   Line 3's entry says "seven lines" and becomes "eight lines". Nothing else in STATUS changes. STATUS is then 108
   lines, 109 after the take-in (your ruling of tonight on the count stands; the pull request's line says 109).
2. **Paragraph A does not reach it.** It is no defect in a fix of the pass. Its fix is a choice of colour or width
   for stand-ins that are on his veto list, and a visible change would need new pictures and eyes.
3. **The commit is `[skip ci]`.** Nothing in CI reads STATUS (your grep of tonight), the READY head gets its own run
   after the take-in, and a plain push now would cancel the toolchain run on 823d16bc, the heap run the tally waits
   for. (If you want it plain: after that run has ended.)
4. **The stills' one direction.** The art-director, under "What the stills cannot show": "All 11 aiming stills aim
   straight up the middle of the picture, away from the camera. None aims across the screen, on a diagonal or
   toward the camera. This is the hardest direction for telling the mark from the line and for the dive, and it
   says nothing of the others." Its calibration note asks for one sideways and one toward-camera aim "next time".
   - (i) **No new stills** (my pick). The PASS is unconditional; every step of his Brave list that a still can show
     has its pair; new pairs would mean a second look. The pull request's text says it under "not verified", and
     his list gains the art-director's six checks (`close/art-director-close.md`, "For Mustafa").
   - (ii) Two more pairs now (an aim across the screen, an aim toward the camera), looked at by the same
     art-director, those two only. For it: his item 11 makes the renders and the art-director's review stand in for
     his Brave check before the merge (`his-words/mustafa-2026-12-08-for-builder-v9.md`, item 11).
5. **Its five look points** go into the pull request's text beside his defaults for his veto, each with the
   art-director's lean and none flipped: AIM-RAISED (its lean is (b): a dive seen end-on draws 15 CSS px for a
   2.8 m line); where the red cross stands (at the gun's height above the aimed spot, not on it); the mark has the
   line's colour and width; the line is drawn over the scene; colours and width for Look. The brief's own slip
   (`thin-wall`: "a red cross on the floor beyond") is set right in the text and in his Brave step 8.

Same rules as before: main's `advisor.md`; read only; git and gh start their own command; his paragraphs A to E at
`his-words/mustafa-2026-12-07-four-decisions-after-audit.md:40-48`. Keep it short; end with "Decisions needed" and
"For Mustafa". I save your answer word for word.
