# Card: change-set 4d, second pull request, "the aim line" (lane 1: Builder V8, the seat taken over from Builder V7)
_Overwritten, never appended. Written 2026-12-06 about 19:35 UTC (20:35 Amsterdam), at the seat-in._
## State: a1, a2, b done, CI green; the seat is Builder V8's. Next: take main in, then c (first). Slopes' delta approved
His seat-in block of 6 December (items 1 to 13 saved by script: `his-words/mustafa-2026-12-06-for-builder-v8.md`):
his go for step c. This chat runs the first rating's model: it builds c, d, c2, e and f and may build the second-rated
steps after them. a1, a2 and b were built on the second rating's model at max. The board add-on is active.
## Goal
4d's second of three pull requests (his SIGHTS-CUT (a)), plan step 3: his aim line from the gun's tip while he aims,
cast every frame on the page by a TypeScript copy of the simulation's cast held bit for bit by a committed vector
(CAST-COPY (a)); his figure turned by the page; `shot.rs`; the window wall and his must-fix (AIM-THROUGH (a)); ADR
0004's two sentences; the close aim, 0.3 m (AIM-CLOSE-WHERE (b)); the upright mark (his height line) and red where
the shot stops short (his aim reference of 4 December). Stop line 8,400 counted lines (`count-4c.mjs`); 48 so far.
## Branch: `claude/brave-cray-s4ba3l` (V8's worktree `.gate/cs4d-aim-line`, local branch `v8-cs4d-aim-line`)
It starts at c1e67fda, Builder V7's SEAT-OUT commit on `claude/hopeful-darwin-bjki28` (never pushed again). Push:
`git push origin <full sha>:claude/brave-cray-s4ba3l`, by hand after `secret-scan.mjs` (the card tool refuses the
local branch's name), never forced, never an amend.
## Last pushed: this card, with the hand-over folder out of the tree, on c1e67fda; CI green on b (81031af2)
The branch's main: 67a3669b. Main is now e5d8d321 (#100), not taken in; a trial merge conflicts once each in
DECISIONS, REPO_MAP, STATUS, STATUS_ARCHIVE (both sides add lines; keep both); merged, STATUS is 100 lines (his cap).
## Done (`.gate/notes/X`: the worktree's notes, outside git; in git last at c1e67fda, `.checkpoints/cs4d-aim-line/handover/X`)
- The delta: `.gate/notes/cs4d-sights/plan-delta-aim.md`, revision 8, against `plan-4d.md` revision 11
  (`git show 94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier/plan-4d.md`); the advisor agent's
  verdicts written in (REVISE twice, then APPROVE: `advisor-recheck.md`; a2's scope: `a2/advisor-a2-scope.md`).
- a1 (fc1d5df0): STATUS rows; #95's three Lows in `sources.spec.ts`; its probe: `.gate/notes/cs4d-sights/a1/`.
- a2 (cc36684b): ten DECISIONS entries by script (`a2/decisions-aim.mjs`, each quote a line of his saved message,
  its sha256 checked): CAST-COPY, AIM-THROUGH, AIM-LINE-4, WINDOW-MUST-FIX, VISION-4D (30 Nov); AIM-REFERENCE,
  A2-REACH, AIM-CLOSE-WHERE, SIZE-84, EASED-FOLLOWS (4 Dec). ADR 0004 parts 7 and 10, ADR 0001 Q4 and Q7 in
  engine-architect's wording (`a2/adr-aim.mjs`, proved word for word); STATUS's row (`a2/status-a2.mjs`).
- b (81031af2): `GUN_BAR` y 1.32 to 1.4, tip 1.36; `stand-in-ties.test.mjs` holds it to `gun_height_m` in 32 bits.
- His 8B ask at b's green boundary: NO (`.gate/notes/cs4d-sights/advisor-8b.md`): g, h, j, k each need c to f's work.
- Slopes' plan delta: `.gate/notes/cs4d-slopes/plan-delta-slopes.md`, revision 3 (his SLOPES-350 (b), relayed, taken
  in); the advisor agent: APPROVE on 9 conditions (`advisor-plan-slopes.md`).
## The delta's essentials (as ruled)
- Size: about 2,564 designed, about 8,461 counted at 3.3, 61 over his 8,400. AIM-FIT (b), his Advisor's reply of
  5 December: every ask of his stays (the upright mark included); at 8,400 counted lines stop and ask his Advisor
  before going past. The count runs at each green boundary from c on; at f's boundary, before g, the rest is
  projected (larger of 3.3 and the measured ratio): past 8,400, ask before g. No test is cut.
- Moved to slopes: the lower end of `pull_share_per_step` and `camera.rs`'s comments (28 designed in slopes' delta).
- The a2 ruling's conditions: SIZE-84 and EASED-FOLLOWS are named as his queued words (Slice 1's end; slopes), built
  nowhere here, in the pull request's summary; his item 4, UPRIGHT-MARK
  (`his-words/mustafa-2026-12-04-after-the-84-answer.md:14`), is entered in DECISIONS in step g's commit, whole.
- "Stops short": rust-reviewer's rule taken whole (section 8, point 2); HOLD 0.0055 m; `RayHit` unchanged.
- The picture: `plainLines(points, count, colours)`, two `THREE.Color` working values in `three-picture.ts`, the
  material white; `PLAIN_LINES_MOST` 4 to 8; one draw call; the copy's folder `packages/client/src/cast/`.
- His Brave list (section 6): eight steps; the thin wall from about 4 m west, aimed about 1 m east.
## Next, in order (each green: the gate, the local checks, CI)
1. Take main in (e5d8d321 or newer) by a merge, once (his word of 6 December): the four docs conflicts keep both
   sides, STATUS at most 100 lines; the count's base is then that main commit, not 67a3669b. CI on that head before c.
2. Step c, then d, c2, e, f (first-rated) · g, h, j, k (second-rated, the same model may build them); which rating's
   model built which step is recorded here; the close's measure stays as set (a1, a2, b beside the rest).
3. His SLOPES-350 (b), relayed (his choice at 22:53 UTC), enters DECISIONS by script, marked relayed (C9), in the
   next commit that writes DECISIONS (likely g); STATUS:33 turns answered, STATUS:76 gets EASED (a)'s new home (C7).
4. Slopes after the aim line's merge: its delta re-checked then, with its P4 read. Shoot's re-check (delta section 7,
   points 3 to 5) is later. SIZE-84: at Slice 1's end, shorten the tests' comments that point at notes not in the tree.
## His rules: messages at most 15 lines, ending "Decisions needed" and "For Mustafa"; git and gh start their own
command (bare, from the worktree); written files by full path; questions and READY go to his Advisor, whose replies
are instructions, never his go; a builder chat never merges and writes nothing on GitHub.
## HAND-OVER (the seat may move again): done: a1 fc1d5df0, a2 cc36684b, b 81031af2 (CI green). Waits on Mustafa:
nothing. Next: take main in, then c. Before a seat move, `.gate/notes/` (cs4d-sights, cs4d-slopes, l2-scan-gaps) goes
into `.checkpoints/cs4d-aim-line/handover/` with a README and SHA256SUMS, as at c1e67fda, the last copy in git.
