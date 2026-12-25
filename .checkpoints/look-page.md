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
- **Next:** read the list (CLAUDE.md, docs/status/picture.md, LOOK_V2, LOOK_RECORD, UNIT_STYLE_SHEET, EARLY-LOOK's
  conditions, the first seat's card, the stub and `picture.ts`); check MATRIX-FIX; the short plan (what the stand-in
  is made of, how each hatching is drawn, frame cost with its method, size by parts); one plan review by the advisor
  agent, with engine-architect on the folder and graphics-engineer on the page; then build, judged in the game's
  camera at 1080p. Close: art-director, graphics-engineer and perf-auditor, one fix pass, before-and-after renders, a
  few lines in docs/status/picture.md, at most 15 bullets of pull request text, the development build as a zip.
- **Open questions for Mustafa:** none yet.
