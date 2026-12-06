# Card: change-set 4d, second pull request, "the aim line" (lane 1: Builder V8, the seat taken over from Builder V7)
_Overwritten, never appended. Written 2026-12-06 about 20:10 UTC (21:10 Amsterdam), with step c built and not pushed._
## State: a1, a2, b done and pushed; c built in the worktree, green here, NOT pushed: it waits for LIB-MOD's answer
His seat-in block of 6 December (items 1 to 13 saved by script: `his-words/mustafa-2026-12-06-for-builder-v8.md`):
his go for step c. This chat runs the first rating's model: it builds c, d, c2, e and f and may build the second-rated
steps after them. a1, a2 and b were built on the second rating's model at max. The board add-on is active.
## Goal
4d's second of three pull requests (his SIGHTS-CUT (a)), plan step 3: his aim line from the gun's tip while he aims,
cast every frame on the page by a TypeScript copy of the simulation's cast held bit for bit by a committed vector
(CAST-COPY (a)); his figure turned by the page; `shot.rs`; the window wall and his must-fix (AIM-THROUGH (a)); ADR
0004's two sentences; the close aim, 0.3 m (AIM-CLOSE-WHERE (b)); the upright mark (his height line) and red where
the shot stops short (his aim reference of 4 December). Stop line 8,400 counted lines (`count-4c.mjs`).
## Branch: `claude/brave-cray-s4ba3l` (V8's worktree `.gate/cs4d-aim-line`, local branch `v8-cs4d-aim-line`)
It starts at c1e67fda, Builder V7's SEAT-OUT commit on `claude/hopeful-darwin-bjki28` (never pushed again). Push:
`git push origin <full sha>:claude/brave-cray-s4ba3l`, by hand after `secret-scan.mjs`, never forced, never an amend;
not while a needed `toolchain` run is going (a new push to the branch cancels it; a run takes about 18 minutes).
## Last pushed: this card, alone, on cea28cc1 (455954f2 under it: main ba4be1f0 taken in once, CI green there)
The count's base is main ba4be1f0. If main moves again: tell his Advisor first, no second merge without its word.
## Done (`.gate/notes/X`: the worktree's notes, outside git; in git last at c1e67fda, `.checkpoints/cs4d-aim-line/handover/X`)
- The delta: `.gate/notes/cs4d-sights/plan-delta-aim.md`, revision 8, against `plan-4d.md` revision 11; the advisor
  agent's verdicts written in (APPROVE: `advisor-recheck.md`; a2's scope: `a2/advisor-a2-scope.md`).
- a1 (fc1d5df0), a2 (cc36684b), b (81031af2); the base re-check at ba4be1f0: every line the delta cites stands.
- Slopes' plan delta: `.gate/notes/cs4d-slopes/plan-delta-slopes.md`, revision 3; APPROVE on 9 conditions.
- **c, built by the first rating's model, uncommitted in the worktree until LIB-MOD is answered:** `shot.rs` (new),
  `aim.rs` (the lift, `on_floor`, `turn`, `facing_toward`, `FACING_NEAR` moved in), `rules.rs` (`gun_height`),
  `movement.rs` (2i one call), `lib.rs` (`pub mod shot;`), STATUS and REPO_MAP. The advisor agent ruled its twelve
  open points (`step-c/advisor-step-c-gaps.md`: ten ACCEPT, G1 and G4 CHANGE, none back; its test list, M1): all
  followed. The code was drafted while the ruling ran and brought to it before any commit. All nine named cases and
  both hand-worked wedge cases came out as ruled, and the slope measure ties to the cast by bits: nothing goes back
  before e. Checks: `local-checks-v8.sh rust` passed (the three recordings replay to their hashes; the vectors are
  what their scripts make); `all` was running when this card was written. The commit's text: `step-c/commit-msg.txt`.
- **The count with c: 1,210 (c alone 1,162).** The simulation-and-devtools row (c, d, e, the export) was designed at
  728, about 2,400 at 3.3: c has used about half of that with d and e (the vector, the largest part) to come. Told
  to his Advisor at c, not only at f. No test is cut.
## The delta's essentials (as ruled)
- Size: about 2,564 designed, about 8,461 counted at 3.3. AIM-FIT (b): at 8,400 counted lines stop and ask his
  Advisor; the count runs at each green boundary; at f's boundary, before g, the rest is projected (larger of 3.3
  and the measured ratio): past 8,400, ask before g.
- The a2 ruling: SIZE-84 and EASED-FOLLOWS named as his queued words in the summary; UPRIGHT-MARK
  (`his-words/mustafa-2026-12-04-after-the-84-answer.md:14`) enters DECISIONS in g's commit, whole. **At e's
  boundary: is the UPRIGHT-MARK reply in?** If the mark needs a point `ShotPath` lacks, that field joins `ShotPath`
  and the vector in a first-rated step before g; g does no arithmetic of its own (the ruling on G1).
- The picture (g): `plainLines`, `PLAIN_LINES_MOST` 4 to 8, one draw call; the copy in `packages/client/src/cast/`.
## Next, in order (each green: the gate, `local-checks-v8.sh` in the notes, CI)
1. c: `all` and the gate green, then commit (card in it) on top of this card; push when LIB-MOD is answered (my
   question to his Advisor: `pub mod shot;` in `crates/sim/src/lib.rs`, a file the rules lane also edits; my pick:
   I add it in c). CI green, then the count again and a line in my status thread.
2. d, the window wall: four `yard_window_*` boxes (their corners: `rust-reviewer-read-4d.md:181-184`), three named
   casts. The level tool's tests (lane 3's, never mine) read the test scene: if one breaks under the four boxes it
   goes to his Advisor first; `packages/client/src/app/content-map.test.mjs` pins 23 shapes and is mine to move.
3. c2, e, f (first-rated) · g, h, j, k (second-rated, the same model may build them). Step g's `"aim-line"` line in
   `build-checks.mjs` goes to his Advisor first; another lane's small pull request may change those files before g.
4. His SLOPES-350 (b), relayed, enters DECISIONS by script, marked relayed, in g's commit; STATUS:33 and :76 follow.
5. After the merge: lane 1's own small pull request adding the look test page to the build, when his Advisor directs
   it; then slopes (delta re-checked); Shoot's re-check; SIZE-84 at Slice 1's end.
## His rules: messages at most 15 lines, ending "Decisions needed" and "For Mustafa"; git and gh start their own
command; written files by full path; questions and READY go to his Advisor; a builder chat never merges.
## HAND-OVER (the seat may move again): pushed: a1, a2, b, main in (455954f2), this card. In the worktree only: c.
Waits on Mustafa: nothing. Before a seat move, `.gate/notes/` (cs4d-sights, cs4d-slopes, l2-scan-gaps) goes into
`.checkpoints/cs4d-aim-line/handover/` with a README and SHA256SUMS, as at c1e67fda, and c is committed and pushed.
