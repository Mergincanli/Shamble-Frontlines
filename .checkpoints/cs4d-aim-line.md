# Card: change-set 4d, second pull request, "the aim line" (lane 1: Builder V8, the seat taken over from Builder V7)
_Overwritten, never appended. Written 2026-12-06 about 19:45 UTC (20:45 Amsterdam), before step c._
## State: a1, a2, b done; main taken in at 455954f2, CI green on it. Next: step c (first). Slopes' delta approved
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
## Last pushed: this card on 455954f2 (main ba4be1f0, #101, taken in by a merge, once, his word of 6 December)
The four docs conflicts kept both sides whole, by script (notes: `cs4d-sights/main-in/`); STATUS is 100 lines. CI on
455954f2: all three jobs green. The count's base is main ba4be1f0 (48). If main moves again: tell his Advisor first.
## Done (`.gate/notes/X`: the worktree's notes, outside git; in git last at c1e67fda, `.checkpoints/cs4d-aim-line/handover/X`)
- The delta: `.gate/notes/cs4d-sights/plan-delta-aim.md`, revision 8, against `plan-4d.md` revision 11
  (`git show 94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier/plan-4d.md`); the advisor agent's
  verdicts written in (REVISE twice, then APPROVE: `advisor-recheck.md`; a2's scope: `a2/advisor-a2-scope.md`).
- a1 (fc1d5df0): STATUS rows; #95's three Lows in `sources.spec.ts`. a2 (cc36684b): ten DECISIONS entries by script
  (`a2/decisions-aim.mjs`), ADR 0004 parts 7 and 10, ADR 0001 Q4 and Q7 (`a2/adr-aim.mjs`), STATUS's row.
- b (81031af2): `GUN_BAR` y 1.32 to 1.4, tip 1.36; `stand-in-ties.test.mjs` holds it to `gun_height_m` in 32 bits.
- The base re-check at ba4be1f0 (delta section 4, point 5): since 67a3669b only `crates/sim/src/loop_rules/`, two
  exports in `packages/client/package.json`, `app/map-door.ts`, `app/verdict.ts`, the editor and its specs, six lines
  of `sources.spec.ts` and the lock changed; every line the delta cites stands; nothing went back for it.
- Slopes' plan delta: `.gate/notes/cs4d-slopes/plan-delta-slopes.md`, revision 3; APPROVE on 9 conditions.
## The delta's essentials (as ruled)
- Size: about 2,564 designed, about 8,461 counted at 3.3, 61 over his 8,400. AIM-FIT (b), his Advisor's reply of
  5 December: every ask of his stays (the upright mark included); at 8,400 counted lines stop and ask his Advisor
  before going past. The count runs at each green boundary from c on; at f's boundary, before g, the rest is
  projected (larger of 3.3 and the measured ratio): past 8,400, ask before g. No test is cut.
- Moved to slopes: the lower end of `pull_share_per_step` and `camera.rs`'s comments (28 designed in slopes' delta).
- The a2 ruling's conditions: SIZE-84 and EASED-FOLLOWS named as his queued words, built nowhere here, in the summary;
  UPRIGHT-MARK (`his-words/mustafa-2026-12-04-after-the-84-answer.md:14`) enters DECISIONS in g's commit, whole.
- "Stops short": rust-reviewer's rule taken whole (section 8, point 2); HOLD 0.0055 m; `RayHit` unchanged.
- The picture: `plainLines(points, count, colours)`, two `THREE.Color` working values in `three-picture.ts`, the
  material white; `PLAIN_LINES_MOST` 4 to 8; one draw call; the copy's folder `packages/client/src/cast/`. His Brave
  list (section 6): eight steps; the thin wall from about 4 m west, aimed about 1 m east.
## Next, in order (each green: the gate, `local-checks-v8.sh` in the notes, CI)
1. Step c: my reading and twelve points the delta leaves open (G1 to G12: `step-c/design.md` in the notes), put to
   the advisor agent for a recorded ruling before any code (`step-c/advisor-step-c-gaps.md`). Open question to his
   Advisor (LIB-MOD): c needs one line, `pub mod shot;`, in `crates/sim/src/lib.rs`, between `rules` and `soldiers`;
   the rules lane's line there is `pub mod loop_rules;`, apart from it. My pick: I add it in c.
2. Then d, c2, e, f (first-rated) · g, h, j, k (second-rated, the same model may build them); which rating's model
   built which step is recorded here. Step g's `"aim-line"` line in `build-checks.mjs` goes to his Advisor first
   (his fence on files other lanes touch); another lane's small pull request may change those build files before g.
3. His SLOPES-350 (b), relayed, enters DECISIONS by script, marked relayed (C9), in the next commit that writes
   DECISIONS (likely g); STATUS:33 turns answered, STATUS:76 gets EASED (a)'s new home (C7).
4. After the merge: lane 1's own small pull request adding the look test page to the build, when his Advisor directs
   it; then slopes (delta re-checked, P4 read); Shoot's re-check (section 7, points 3 to 5); SIZE-84 at Slice 1's end.
## His rules: messages at most 15 lines, ending "Decisions needed" and "For Mustafa"; git and gh start their own
command (bare, from the worktree; a slip of mine at the seat-in, read-only, is reported to him); written files by
full path; questions and READY go to his Advisor; a builder chat never merges and writes nothing on GitHub.
## HAND-OVER (the seat may move again): done: a1 fc1d5df0, a2 cc36684b, b 81031af2, main in 455954f2 (CI green).
Waits on Mustafa: nothing. Next: step c. Before a seat move, `.gate/notes/` (cs4d-sights, cs4d-slopes,
l2-scan-gaps) goes into `.checkpoints/cs4d-aim-line/handover/` with a README and SHA256SUMS, as at c1e67fda.
