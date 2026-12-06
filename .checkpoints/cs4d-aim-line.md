# Card: change-set 4d, second pull request, "the aim line" (lane 1: builder V7, handing over to Builder V8)
_Overwritten, never appended. Written 2026-12-06 about 15:45 UTC (16:45 Amsterdam), at his SEAT-OUT._
## State: a1, a2, b done, CI green; 8B: NO. Next: take main in, then c (first) on Fable 5.2. Slopes' delta approved
His SEAT-OUT (6 December): lane 1 moves to Builder V8 (his second personal account, a new chat, on Fable 5.2).
a1, a2 and b were built on Opus 5.5 at max. MODEL-FLAG binds at each green boundary. SUNDAY-MODELS (relayed): Fable.
## Goal
4d's second of three pull requests (his SIGHTS-CUT (a)), plan step 3: his aim line from the gun's tip while he aims,
cast every frame on the page by a TypeScript copy of the simulation's cast held bit for bit by a committed vector
(CAST-COPY (a)); his figure turned by the page; `shot.rs`; the window wall and his must-fix (AIM-THROUGH (a)); ADR
0004's two sentences; the close aim, 0.3 m (AIM-CLOSE-WHERE (b)); the upright mark (his height line) and red where
the shot stops short (his aim reference of 4 December). Stop line 8,400 counted lines (`count-4c.mjs`).
## Branch: `claude/hopeful-darwin-bjki28` (V7's worktree `.gate/cs4c-soldier`, local branch `v7-cs4c-soldier`)
Push: `git push origin <full sha>:claude/hopeful-darwin-bjki28`, never forced, never an amend.
## Last pushed: this card with the hand-over folder, on be84d2cc; CI green on b (81031af2): gate, smoke, toolchain
The branch's main: 67a3669b. Main is now e5d8d321 (#100), not taken in; a trial merge conflicts once each in
DECISIONS, REPO_MAP, STATUS, STATUS_ARCHIVE (both sides add lines; keep both); merged, STATUS is 100 lines (his cap).
## Done (`.gate/notes/X` below is `.checkpoints/cs4d-aim-line/handover/X` until Builder V8's first commit)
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
  in); the advisor agent: APPROVE on 9 conditions (`advisor-plan-slopes.md`). The cards: 3c8194e4 to be84d2cc.
## The delta's essentials (as ruled)
- Size: about 2,564 designed, about 8,461 counted at 3.3, 61 over his 8,400. AIM-FIT (b), his Advisor's reply of
  15:18 UTC: every ask of his stays (the upright mark included); at 8,400 counted lines stop and ask his Advisor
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
1. Take main in (e5d8d321 or newer) by a merge: the four docs conflicts keep both sides, STATUS at most 100 lines;
   from then on the count's base is that main commit, not 67a3669b. If the gate's smoke check (5a) finds no
   Chromium: `node --require ./.checkpoints/cs4d-aim-line/handover/cs4d-sights/pw-exec.cjs tools/gate.mjs`.
2. Step c on Fable 5.2, then d, c2, e, f (first-rated) · g (second if no arithmetic of its own) · h, j, k (second);
   the model's check at each green boundary (MODEL-FLAG); the count before g, at f's boundary, stands.
3. His SLOPES-350 (b), relayed (his choice at 22:53 UTC), enters DECISIONS by script, marked relayed (C9), in the
   next commit that writes DECISIONS (likely g); STATUS:33 turns answered, STATUS:76 gets EASED (a)'s new home (C7).
4. Slopes after the aim line's merge: its delta re-checked then, with its P4 read. Shoot's re-check (delta section 7,
   points 3 to 5: raised dummies, end dot, crosshair, fade, walking gap; the moving-target choice) is later. SIZE-84:
   at Slice 1's end, shorten the tests' comments that point at notes no longer in the tree.
## His rules: messages at most 15 lines, ending "Decisions needed" and "For Mustafa"; git and gh start their own
command (bare, from the worktree folder; no -C or -c); written files by full path; no GitHub writes from a builder
chat (his Advisor opens pull requests and merges); his Advisor's replies are instructions, never his go.
## HAND-OVER (his SEAT-OUT): done: a1 fc1d5df0, a2 cc36684b, b 81031af2 (CI green), the cards to be84d2cc and this
one. Waits on Mustafa: nothing. Next, in order: take main in, then step c on Fable 5.2 (Next, above). Read
`CLAUDE.md`, this card, then `.checkpoints/cs4d-aim-line/handover/README.md`: one line per file, with the step that
needs it, and `SHA256SUMS` beside it. Builder V8 takes the folder out of the tree in its first commit.
