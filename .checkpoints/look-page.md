# The look test page (PAINT-TEST), lane 2: STARTED (2026-12-25)
- **Goal:** one development-only page where Mustafa compares how a unit is painted: one turning stand-in unit, the
  engine's hatching beside painted hatching, the engine's inside lines on and off. The page picks nothing; the pick is
  his (PAINT-TEST). Plus MATRIX-FIX: `turnOf` in `packages/client/src/assets/model-check.mjs` compares 12 of a node
  matrix's 16 entries with the identity; check it first, and if it holds, fix it with a test.
- **Seat:** the picture track's next piece, given to lane 2 by his Advisor on 25 December, with his veto standing.
- **Branch:** `claude/zen-bardeen-m030ws` (this cloud session's branch, standing in for `cs/look-page`), restarted from
  main 6a138847 by a fast-forward (no force push).
- **Last pushed commit:** this card's.
- **Scope:** only `packages/client/src/look-page/`, plus MATRIX-FIX. Any other file (build files, lockfiles, `render/`,
  a new library): stop and say so in this chat. Development builds only; no pass mark of change-set 6 or M is called
  passed. Lane 1's files (the guns) are not touched.
- **His calls, never filled in:** PAINT-TEST and the inside lines on painted units; textures on models; line widths past
  their start; LOOK_RECORD section 11's open items and every Proposal. A missing look rule is a question for his
  Advisor, not a guess. The look's sources: his artwork as the record and the style sheet describe it.
- **Size:** stop line 1,800 counted lines (his Advisor's, size only); one line in this chat at 1,500.
- **Done:** the branch restarted at today's main. MATRIX-FIX holds: `turnOf` (model-check.mjs:230-235) compares
  entries 0 to 11 with the identity and never entry 15, so a matrix whose entry 15 is not 1 passes. Read: the picture
  status file, the stub, the first seat's card, EARLY-LOOK's conditions (the page draws through the interface file's
  shape; his Brave look before the merge), LOOK_V2 sections 12, 18 and 19, `picture.ts`. No outline or hatching code
  exists in `src/render/` today, so the page builds the engine's lines and hatching itself.
- **Plan (2026-12-25, under review):** a stand-in vehicle built by the page's code from three's primitives (no model
  file, no image), shown twice side by side and turning together in the game's own camera at 1920 × 1080: engine
  hatching on the left (placed by the light), painted hatching on the right (placed by a paint weight the page sets on
  recesses and undersides, so textures stay his call); the same strokes on both sides; one line pass per half
  (outline about 5.5 px, inside lines about 2.4 px, the start values); the inside lines switchable per side. The
  page's object is typed by `picture.ts`'s `Picture` (start, loop, counters, resize, stop); `picture.ts` unchanged.
  About 1,080 counted lines. Three missing look values (steel grey, the tones, the strokes) go to his Advisor as
  questions; a browser test in `packages/e2e/` is outside the folder: asked, not done.
- **Plan review done (2026-12-25):** the advisor agent APPROVE on 17 conditions, engine-architect APPROVE on 7,
  graphics-engineer REVISE on 11 (it settled the drawing: one canvas, one renderer, two half-size scene passes, two
  render pipelines); all written in as the plan's revision 2 (notes outside git). The go to build is his Advisor's;
  the merge waits for his Brave look. Questions Q1 to Q5 (steel grey; tones; strokes; the vehicle red; how many
  recesses carry paint), a browser test, a REPO_MAP line and the size (near 2,050 against 1,800) asked in this chat.
- **MATRIX-FIX done:** 913521a0 (pushed; the first real code, named with its full head in this chat): `turnOf` holds
  every entry but the translation; red first (the entry-15-at-2 case failed on main's code), the asset tests 60 of 60.
- **Written, not committed yet:** `values.ts`, `camera.ts` and its test (2 of 2 pass), `stand-in.ts` and its test.
  The stand-in test's last assertion was corrected (its premise was wrong: painted undersides tilted down less than
  about 56°, the barrel's lower side, are seen; the new assertion holds faces tilted past 57° never facing the
  camera). Its re-run was refused by auto mode's classifier; Mustafa is asked at the turn's end. Red-first breaks of
  the pure modules are still to do.
- **Also written, uncommitted (2026-12-25, 18:00 UTC):** `values.test.ts` (the lightness rule), `ink.ts`,
  `look-picture.ts`, `look.css`, `look.html`, `main.ts`; the tones were lifted so none falls under the dark parts'
  lightness. CI's type check passes on the folder and its tests. The code is not pushed until the refused test run
  is allowed (pushing would have CI run it instead). The PNG export left out first (size, and it needs a data
  address). Builds by `.gate/look-builds.mjs` into `.gate/dist-look-development` and `-production`; renders by
  `.gate/look-render.mjs <build> <label> [webgl]`.
- **Pushed 3e739f33 (2026-12-25):** the page's code and tests. Mustafa allowed the refused test run: the look page's
  tests 8 of 8, with the asset tests 68 of 68; red-first breaks 8 of 8 caught (a missed one, the vent well's floor,
  closed by one more assertion); both builds pass their own checks (the look run writes one script and one
  stylesheet under `look-assets/`). About 1,030 counted lines.
- **Since (pushed to c228f1b8):** 5405f394 three's renamed normal-packing functions; 6ce7a3b8 the page draws (a clear
  outside the pipelines went through the frame-buffer target and blanked the canvas; the camera's eye and lens aimed
  at the unit, its angle and scale tested unchanged); c228f1b8 picture.md and REPO_MAP lines. Headless WebGPU loses
  its device here even with timestamps off (SwiftShader), so the renders are the WebGL 2 fallback's; WebGPU is his
  Brave check. Scripts: `.gate/look-render.mjs`, `.gate/look-widths.mjs`, `.gate/look-main-builds.mjs` (main's
  worktree `.gate/look-main-6a138847`, its node_modules a link).
- **Evidence so far:** the production build equals main 6a138847's in all 6 files with the commit stamp masked (the
  head's stamp read `+changes`: files were edited during the build); the before picture (main's stub page) in
  `.gate/look-renders/before-main/`; fallback renders in `.gate/look-renders/after-webgl2/` (6 draw calls, 1,278
  triangles, 8 programs; SwiftShader frame times are no GPU numbers).
- **Widths (0 degree render, linear light):** outline 5.50 px, inside lines 2.39 and 2.40 px (read in sRGB the
  outline's partial pixels look lighter: 4.99 px). Size 1,053 counted lines.
- **Review pass (on f7c413d0):** art-director REVISE (High A strokes as light as the shadow; High B broken inner edges
  with the inside lines off; two Medium page texts); graphics-engineer APPROVE (GE-R1 stroke fade, GE-R2 the vent
  frame's missed contour, GE-R3 the normal target's clear); perf-auditor APPROVE (Lows only). Notes in
  `.gate/notes/look-page/review-*.md`. His Advisor (scheduled run, 19:45 Amsterdam): draft #138 is open; Q1 to Q5 are
  the page's start values; Q3: a stroke may be darker than the tone under it; both Highs fixed in code; no e2e test.
- **Fix pass pushed 919ea999:** all of the above (outline only at the silhouette; contours by a surface-plane test and
  creases are the switchable inside lines; strokes #3A3632 at 28 %, hatched areas average 29.3 and 29.0; the fade to
  mean ink; the clear; the page texts). Tests 10 of 10; red-first breaks 2 of 2. CI started on it.
- **Next:** the fix pass's renders (`.gate/look-renders/fixpass-webgl2/`), the art-director's one look at both Highs'
  fixes, the card out, the zip and the Brave list in this chat, READY with the full head and the pull request text. Close: art-director, graphics-engineer and perf-auditor, one fix pass, before-and-after renders, a
  few lines in docs/status/picture.md, at most 15 bullets of pull request text, the development build as a zip.
- **Open questions for Mustafa:** none yet.
