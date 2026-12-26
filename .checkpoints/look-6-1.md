# Change-set 6.1, the comic look in the game (ink, tones, sun) (lane 2): PLAN APPROVED ON CONDITIONS, BUILDING (2026-12-26)
- **Goal:** he sees his game in the comic look on the preview link: outlines, three tones and the sun on the yard, his
  soldier and the dummies. 6.2 (shadows, Low and High, readout, warm-up): no code before 6.1 is merged.
- **Source:** his Advisor's messages of 26 Dec (information). His tap as relayed, 11:49:35 UTC: "Start the look now", on
  the card "Pick when V5 brings the comic look into the real game"; the option's sentence (his Advisor's words): "V5 puts
  outlines, shading and sun on the yard, your soldier and the dummies, then shadows. Two steps, about 2,500 lines, no
  second go for the plan." 15:07 UTC, relayed: redo the task; the old plan (two-step line pass) is a candidate only.
- **Branch:** `claude/look-6-1-179828588132419` from main 2da2ed4f; worktree `.gate/look-6-1`. The container was replaced
  at about 14:50 UTC: `.gate/notes`, the renders and the replica are gone and are NOT rebuilt.
- **Last pushed commit:** this card's. Class needs-mustafa; risk tier 1; stop line 1,600 counted lines.

## Facts that stand
- **Owners.** Lane 2: render/three-picture.ts, scene.ts (exports and output kept for the level tool), soldiers.ts,
  inventory.ts, index.ts, ray.ts, scene.test.ts, soldiers.test.ts, new files in render/. Lane 1: render/health-bars.ts
  (+test), picture.ts, soldier/, camera/, shot/, app/, overlay, harness, panels, content crate, e2e specs. Part 15's
  hand-over of those render/ files moves to 6.1's start; R3 is with V11. V11's branch adfe3d22 touches nothing in render/;
  it adds an entry to docs/DECISIONS.md. Re-fetch before the first edit and at READY.
- **R1 granted:** this PR may change render-counts.json's WebGL 2 rows and note, and sights.spec.ts :532/:541's deltas if
  they move; values and note only; each added draw call, geometry and program named; comparisons exact; WebGPU rows null.
- **Measured, rough, headless:** the look page's 48-tap pass 767 ms a frame; the game idles at 83 ms at 1280x720. Lane 1's
  allocation.spec.ts:94/:143 needs over 20 frames in 8 s. Over 115 ms added, or a floor of lane 1's failing: stop, numbers
  to his Advisor; no test loosened. MACHINES: "rough checks first": no frame-time mark claimed.
- **His picks:** outline 5.5 and inside 2.4 px at 1080p to start; units thicker than buildings, both widths switchable
  (his words of 2026-11-17; the switch comes with 6.2); black line on units and buildings' edges; inside lines on (on
  painted units); world palette A for map one: ground and street #B8AD98, stone #D0C2A2, plaster #E6DDC8 (LOOK_V2 §11).

## The plan's binding points (whole: `.gate/notes/look-6-1/plan.md`, outside git; both reads are in beside it)
- **Reads, done, no third round:** the advisor agent APPROVE on 7 conditions; graphics-engineer sound with changes. All written in.
- **Lines are geometry:** `edgesOf(solids)` in render/ink.ts finds the edges of the JOINED shape (each cut at other solids' planes; flat
  joins dropped on the yard, kept as inside lines on a figure; contact lines never over the inside width; buried ones dropped), drawn as
  instanced strips, `vertexNode` in view space: one face toward the camera = outline, both = inside, none = nothing. Caps on free
  ends only. Pull 6 cm, outward share 0.8. Bounding sphere, box and `instanceCount` by hand; DoubleSide; depthWrite on; uniforms.
- **Widths in metres (my default; OQ-0003-2 stays open for him):** units 0.0485, blocks 0.0353, inside 0.0212 = 5.5, 4.0, 2.4 px at him.
- **Tones** on `outputNode` with `lights = false`, `materialColor` times the tone (never `colorNode`: 6.2's shadow pass runs it). The game's own sun
  (0.30, 0.90, -0.32), lit over 0.37, shadow under 0; scales 1, 0.68, 0.42; lit warm, the others cool.
- **Greys lifted, neutral, not palette A:** `dressYard` writes the drawn grey into `material.color` on one rising curve (0x40 to 0x6a, 0x50 to
  0x72, blocks 0x80 to 0xd8). His veto, first in READY; palette A is one still beside it, not built.
- **Files:** new render/ink.ts, look.ts and tests; soldiers.ts, three-picture.ts (floor and ink one object, freed on three paths; ink no
  child of the floor), tests; comments in look-page/values.ts and look-page/ink.ts. scene.ts, inventory.ts, picture.ts unchanged. About 815 lines,
  likely 700 to 950. Expected at spawn: +3 draw calls, +3 geometries, +2 programs. No slower than main expected.
- **Marks:** no missing or cut line and no false line at the gables, ramp sides, window joints, coat below the arm; widths within half a pixel at
  that place's scale; a box's top, +x, +z three tones 8 apart; aim line, tracer, bar whole; lane 1's specs green. One WebGPU pair.
- **Rides along:** LOOK-START; "was there for him to open" (PAINT-TEST, LOOK_V2 §12, style sheet, §18's pin); picture.md's "Best rule"; values.ts:52-53;
  look-page/ink.ts:2-4 and REPO_MAP (that file does not move).
- **Here:** `.gate/tools/wb-0.2.130/wasm-bindgen` (SHAMBLE_WASM_BINDGEN), before pictures `.gate/renders/before`, the route script in the scratchpad.
- **Next:** build in the plan's order; first plain push: say so in chat with the full head. Blocked: tell his Advisor with numbers.
- **Open questions for Mustafa:** none.
