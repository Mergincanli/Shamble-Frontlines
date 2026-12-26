# Change-set 6.1, the look in the game (ink, tones, sun), and the 6.2 plan (lane 2): PLAN APPROVED, CODE NEXT (2026-12-26)
- **Goal:** build 6.1 in the players' build (preview link) on this branch; plan 6.2 while 6.1 is in review, code it
  after 6.1 merges. Stop line 1,600 counted lines (his Advisor's); post the number before passing it.
- **Source:** his tap as his Advisor's session relays it, 26 Dec 11:49:35 UTC: "Start the look now", on the card "Pick
  when V5 brings the comic look into the real game"; the option's sentence (his Advisor's words): "V5 puts outlines,
  shading and sun on the yard, your soldier and the dummies, then shadows. Two steps, about 2,500 lines, no second go
  for the plan." 6.1 and 6.2 ahead of change-set 5; 6.3, 6.4 not covered (his Advisor's reading). MACHINES: "rough
  checks first": frame times labelled rough. CS5-SEAT open. Class needs-mustafa; risk tier 1.
- **Branch:** `claude/look-6-1-179828588132419` from main 2da2ed4f. **Last pushed commit:** this card's.
- **Owners:** lane 2 now: render/three-picture.ts, scene.ts (whole; exports and output kept for the level tool),
  soldiers.ts, inventory.ts, index.ts, ray.ts, scene.test.ts, soldiers.test.ts; new render/ink.ts, render/look.ts.
  Lane 1 keeps: render/health-bars.ts (+test), picture.ts, soldier/, camera/, shot/, app/, overlay, harness, panels,
  content crate, e2e specs. Hand-over and R3 carried to V11 (12:49 UTC). V11: draft #141 (body parts), head 47e1c72e at
  12:40; re-fetch before the first edit and at READY.
- **R1 granted** (his Advisor, 12:49): 6.1's PR may change render-counts.json's WebGL 2 rows and note, and sights.spec.ts
  :532/:541's deltas if they move; values and note only; each added draw call, geometry and program named by its pass;
  comparisons stay exact; WebGPU rows stay null; files stay lane 1's. R2 (6.2): picture.ts setQuality, warmUp, setLook,
  a separate gpuMs() (not in RenderCounters); a players'-build key for the width sets and colour output; content crate
  is lane 1's; his words of 2026-11-17 cover the widths only.
- **Cost (measured, rough):** the look page's frame 767 ms headless (two 960x1080 halves, the 48-tap pass); the game idles
  at 83 ms at 1280x720 (advisor). Lane 1's allocation.spec.ts:94/:143 (>20 frames in 8 s). So the game's line pass is
  TWO STEPS: (1) edges, each pixel against its right and lower neighbour (class change; contour = one point a step
  deeper along the view than the other's plane, signed; crease = normal turn) into a small target; (2) width: separable
  distance to the nearest edge of each kind (row pass, column pass), reach up to 8 px, then cover = w/2 + 1 - d.
- **Order (A), a stop at each step:** A.1 the two-step rule on the replica (scratchpad: cast.mjs, rules.py, d4/), 75
  angles + 1-degree edge-on sweeps, B's marks; a failing rule changes before any shader. A.2 the pipeline skeleton in the
  game (single-sampled MRT scene pass + the three full-screen passes at planned reads); lane 1's allocation spec frames
  and blocks a frame, base vs skeleton, 1280x720; over 115 ms added or a floor failing: STOP, tell his Advisor with the
  numbers. A.3 the rules. Candidate 2 (C) named after A.2's cost read (N8 on the single pass if it fits, else a
  neighbour-pair rule); if it fails too: stop, no third round.
- **Marks (B)**, trees by full SHA (e91dfacf, 81aee2b7, 2da2ed4f): no dot, bead (ink piece <= 2x its line's width long)
  or gap that e91dfacf lacks, any angle; ink gained/lost vs e91dfacf only past a 1 px erosion; pinholes and round-part
  ink in the barrel/turret boxes at 2, 35, 178, 215, 265, 270, 275 no worse than 81aee2b7; corner never wider than
  e91dfacf; widths 5.50/2.40 at 0; the same counts on the game's yard turning, base and head; near/far 0.1/500, 16:9 ray,
  the yard's 1 cm steps among the cases.
- **Design:** RenderPipeline in three-picture.ts; scene pass samples 0 by name; MRT normal alpha marks: none 0, building
  0.5, unit 1, overlay 0.25 = the pass's default (plain lines, health bars: lane 1's files untouched); grid reads no
  normal. Outline at the larger class's width: units 5.5, buildings 4.0 (default); unit against unit at the outline's
  width (default); inside lines 2.4 on units and (default) buildings. Widths x buffer height/1080; texel uniform on
  resize. Tones: the page's three + deepest by N.L under its sun and tints, set as outputNode/mrtNode on buildMapFloor's,
  the empty floor's and buildSoldiers' three materials (inside buildSoldiers); no lift to DARK (ground 0x3c3c3c and
  street 0x404040 stay apart); a grey darker than DARK gets its own deepest tone; ground/regions one step calmer.
  Colours as authored (switch in 6.2). The kick's in-place projection stays in the one render call.
- **Harness (D):** a script outside git under .gate/ renders the page's stand-in through render/ink.ts via Vite's dev
  server; render/look.ts's shared values pinned to look-page/values.ts by a test, or named where they differ.
- **Rides along:** values.ts:52-53 comment; picture.md "Best rule"; "with the look test page open to him" -> "the look
  test page was there for him to open" (DECISIONS PAINT-TEST, LOOK_V2 §12, the style sheet line, the §18 pin); one
  DECISIONS entry LOOK-START in PAINT-TEST's shape (EARLY-LOOK's "comes back to me" set aside only by the option sentence).
- **Evidence:** node tests on the real builders; before/after from his camera 1920x1080 still and turning, dev and
  players' builds; a kicked frame; draw calls, programs, textures; allocation a frame; first-frame compile; chromium
  suite's frame rate and time vs its 20-minute stop; WebGPU not rendered (named). Reviews: graphics-engineer,
  art-director, perf-auditor; one fix pass. First plain push: tell his Advisor in chat with the full head (he opens it).
- **Notes outside git (lost with the container):** .gate/notes/look-6-1/{plan.md, plan-review-advisor.md,
  plan-read-engine-architect.md, plan-relook-advisor.md, plan-read-graphics-engineer.md}.
- **Next:** the graphics-engineer's read of the two-step pass (running); clear of Critical/High -> A.1.
- **Open questions for Mustafa:** none.
