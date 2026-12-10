# level-tool (lane 3): E4b, the plan
- Goal: EDITOR_V2 §8's E4b, cut from E4 by his Advisor's E4-SPLIT (a) "with security-auditor in its review for the file he chooses": his LEVEL-B6 "A sketch image as see-through underlay" ("Any PNG export can go into the editor's image underlay"; §3's trace sketches, "a photo of a paper sketch under the plan view, to draw over"), and LEVEL-A7's "Radial symmetry with 2 to about 6 slices and a draggable, lockable centre" at the 2 and 4 slices the map file fits today (map.rs:5, "all axis-aligned").
- Not here: 3, 5 and 6 slices (turned shapes: HELPERS-WHEN (a)), the mirror, the symmetry check, the underlay in the 3D view, the Blender ghost, anything saved. B1-MODES stays open: "2 slices" is a slice count here, never called a two-team mode.
- Branch claude/editor-e4b-179692800424435 from main 900750cf (worktree .gate/e4b). Last pushed commit: this card's. The board add-on is active.
- Done: E4 merged (#122 at 900750cf). Next: the advisor agent on this plan; then build step 1. No code yet.
- Open questions for Mustafa: none. E4B-CUT goes to his Advisor (Size, below).

## Size, and the cut offered
- Planned about 1,100 counted lines under packages/: code 540, Node tests 370, browser specs 180. Expected 1,300 to 1,720 at E4's measured 1.18 (760 planned, 896 counted) and E3b's 1.56 (537, 836).
- That tops the about 740 left of E4's row (1,500 planned); with E4's 896 the row lands at 2,200 to 2,620 against its expected 2,250 to 3,000. No scope added: the row was low.
- The cut costs nothing (the two share only the panel): (a) one pull request; (b) two: E4b the underlay (about 480) first, then E4c radial copies (about 620). Pick (b): the riskier route is proven and reviewed alone. The stop lines are his Advisor's.

## The underlay (build step 1 proves its route before any panel)
- Route: a hidden file input, accept PNG and JPEG, opened by a "Choose image" button; the file's first bytes give its size (PNG's IHDR, JPEG's SOF) before any decode; `createImageBitmap(file)` decodes it; `drawImage` draws it on the plan canvas. No URL of any kind, no fetch, no storage, no Worker.
- If serve.mjs's policy (img-src 'self') refuses it in the built page, that is ESCALATE: a policy change is lane 1's. No shipped text names the build scan's banned words.
- Caps (for security-auditor): refused before the decode when the type is not PNG or JPEG, the file is over 32 MiB, or its header says over 16,384 px a side or 50 million pixels (a 50 MP phone photo passes).
- Decoded, it is shrunk to at most 4,096 px on its longer side and the full bitmap closed; the old bitmap is closed on replace and on Remove. A failure is said as text; the file's name is never shown.
- Shown in the plan view only, drawn after the regions and before the grid (test-scene has regions), 50% see-through, fitted into the bounds with its aspect kept and centred.
- The panel types its x and z (its low corner) and its width in metres, a slider sets how see-through it is, Fit puts it back in the bounds, Remove drops it. Kept across New, Open and Gym; never in the level's text, a play copy or the Worker.

## Radial copies (2 or 4 slices: a half turn, or quarter turns clockwise as the plan view shows them, as T turns)
- A live mode, the page's like the snap, never saved: Off, 2 slices or 4 slices in the panel. While on, every add, change and remove of a shape or a spawn that the page runs is one batch with its copies' steps, so one undo step.
- That covers draw, move, resize, place, carry, aim, T, Delete, the typed numbers and the ramp's sides, all through the page's one `run` (tool.ts:246). The bounds pass alone. Turning it on changes nothing already in the level (a default for his veto).
- Rule 1: turned in whole millimetres about a centre on the millimetre; y kept; a ramp's side and a spawn's facing turned with it.
- Rule 2: the edited entry stays the batch's first step with its own id (plan.ts selects `made.id`); a copy's id is the next free one against the ids taken so far.
- Rule 3: a copy is another entry exactly equal to a turned image of the entry before the edit (type, corners, side, or point and facing). Each is claimed once, the first in list order.
- Rule 4: copies that come to coincide with the entry or with each other merge into one entry; an image the entry stood for itself (on the centre) splits off again when they part.
- Rule 5: an image with no copy in the level makes none: a copy removed by hand stays removed.
- Rule 6: a refused copy (outside the bounds, 512 shapes, 16 spawns, the last spawn) refuses the whole edit; the line says "With its radial copies: " and the rule's own sentence.
- Proofs beyond one Node test a rule: a spawn facing the centre and a ramp rising toward it still do so in every copy; the turns agree with `turnQuarter` and `quarterClockwise`.
- More proofs: a seeded run through the real history keeps a symmetric level its own turned image after each edit, and each undo restores the level before it; the 3D view takes a batch's mixed records (scene3d.test.ts).
- The centre: at the bounds' middle at the start and after New, Open and Gym. Dragged in Select (snapped as a corner, Alt the other), pressed after the selection's handles and before the pawn, in press and hover alike.
- Locked by a checkbox: a press then passes through it. Middle puts it back. Drawn over the pawn and under the selection: a ring with a cross, filled when locked, with faint dashed slice lines. A drag shows its copies' previews.

## Controls, files and symbols
- The bar keeps its 13 buttons (page.spec.ts untouched). A helpers part sits under the inspector's numbers in its aside: unique input names (never x, z or width), its own rules for its checkbox and slider (tool.css's `.inspector input`).
- New: document/radial.ts (`Slices`, `Radial`, `radialCommand`, `copiesOf`, `RADIAL_REFUSED`). A document file names only document files and the client's map (imports.test.ts), so its turns are its own, tested equal to view's.
- New: view/underlay.ts (`Underlay`, `fitUnderlay`, `underlayRect`); page/sketch.ts (`sketchSize`, `readSketch`, `MAX_SKETCH_BYTES`, `MAX_SKETCH_SIDE`, `MAX_SKETCH_PIXELS`, `DRAWN_SIDE`, its sentences); page/helpers.ts (`Helpers`, `HelpersHost`); each with its .test.ts.
- Changed: view/plan.ts (`PlanHost.radial`, `.moveCentre`, `.underlay`; the "centre" drag in press, hover, cursor, `stillHeld`, release, `#labelOf`, draw and preview; the underlay layer; the centre and its lines; the copies' previews).
- Changed: page/tool.ts (the radial and sketch state, `run`'s batch, `replace`'s centre, the helpers wired); page/tool.css; view/scene3d.test.ts; packages/e2e/tests/editor/tool.spec.ts (two cases). Removed: nothing.

## Risks, type, evidence, reviewers
- Risks: the file route in Brave (unproven until his check); a decoder's memory (the caps); the page's first batch (the mixed records, the seeded run); the aside's height at 1280 by 720 (the render); `drawImage` each frame (the frame times).
- Type: UI and logic, risk tier 1: no rule, CI, gate or kit file.
- Chromium, the underlay: a PNG made in the test, chosen through the file chooser, shows under the grid on test-scene's region, fitted (pixels sampled); its typed width and Remove; a text file and a PNG whose header claims 20,000 px refused in their sentences; the level's text unchanged; no console error under serve.mjs's policy.
- Chromium, radial: at 4 slices a drawn box gives four, a move moves all, T turns all, one undo takes all; at 2 a spawn gives two facing apart; a copy outside the bounds refuses all; the centre dragged, then locked, a press passing through to the box under it.
- Also: renders before and after (the panel, a sketch, the centre, the previews); frame times on #measure with a 4,096 px sketch and copies on, before and after, with method; the old pixel cases unchanged with no sketch and radial off; the browser seconds at pace against E4-SECONDS (a)'s lines and the 20-minute stop.
- Reviewers, one pass: security-auditor (the file he chooses), art-director (the look; under BOARD-LOOP point 4 its review and the renders stand in for his Brave check), test-engineer. The import test stands in for engine-architect, the frame times for perf-auditor.
- For Mustafa in Brave (the file route there is unproven until he does it): 1. Choose a sketch photo, then a PNG: it shows under the grid, see-through and fitted; type its width; Remove. 2. At 4 slices draw, move, T, Delete and undo; drag the centre, then lock it.
- Defaults for his veto: the live mode; nothing made symmetric when it is turned on; spawns copied; the 2-slice line along z; the centre's look and colour; 50% see-through; the sketch kept across levels; the plan view only.
- Docs riding along: EDITOR_V2 §8's E4b row (E4c too under (b)), and its "untested in Brave" line on the underlay made what is proven; lane-3.md: E4 into the Merged line and an E4b line. STATUS and REPO_MAP untouched.
- Build steps, the gate after each: 1 the route proof (input, decode, draw, its browser case); 2 the caps and the panel's sketch part; under (b) the cut falls here; 3 radial.ts and its tests; 4 the plan view's centre, drag and previews; 5 the panel's radial part, the specs, renders and numbers.
