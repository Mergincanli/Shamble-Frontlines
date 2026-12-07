# The pull request's text: a draft (outside git; the card carries the final one)

Drafted 2026-12-07 about 13:15 UTC, before the review pass came back. [HEAD], [REVIEW], [ART], [LAST-MERGE] and
[FINAL-CI] are filled in at the close.

# cs4d-aim-line: DONE (2026-12-07, branch `claude/brave-cray-s4ba3l`, head [HEAD])
- **What changed and why:** while he aims, a line runs from his gun's tip to where the shot would go (his SIGHTS-CUT
  (a), 4d's second of three pull requests): level at the gun's height with an upright mark down to a floor aim,
  straight to a higher point, red past the place a wall stops it; inside 0.3 m of his feet he keeps his facing. The
  simulation gains the shot's geometry (`crates/sim/src/shot.rs`), the close aim (`aim_dead_zone_m`, movement table
  version 4, one row under `content/source/testlines-table.json`) and a window wall in the test scene; the page draws
  the line each frame from a TypeScript copy of the simulation's cast (`packages/client/src/cast/`) and turns his own
  figure between ticks. Counted: 6,465 lines of 8,400 (j is 436 where the plan had 80: the rule spec serves the
  copy's five files itself and holds each to its imports, the page's-turn test holds the server's ray still with a
  guard, the replay case carries its own control).
- **Plan and approval:** `plan-delta-aim.md` revision 8, the advisor agent's APPROVE; its rulings on step h (five)
  and step j's plan and guard, each condition met as STATUS's row tells; its look at [HEAD]: [ADVISOR-LOOK].
- **Evidence:** the gate PASS at every step; 2,198 committed cases answered the same natively, in WebAssembly, by the
  copy under Node and in Chromium's and Firefox's engines; the three recordings frozen again; the line allocates
  nothing under its calls in Node (the heap test's two files frozen before the fix was read by the new count:
  sha256 [LOOPS-HASH] and [TEST-HASH]; 360 runs, 0 failed; the idle's one-off in 6 of them); bites at every step,
  each failing its test; CI green on [HEAD]: [FINAL-CI]; main taken in three times by merges that keep both sides
  whole (455954f2, 08a241bc, [LAST-MERGE]); renders before and after, 11 scenes: [ART].
- **Review:** rust-reviewer, netcode-architect, engine-architect, one pass: [REVIEW].
- **Risks and not verified:** no real graphics card (software renderer only); the line's allocation is held in Node
  only, no committed browser check (its small pull request follows, with the allocation spec's one-off CI failure,
  ALLOC-FLAKE, Medium, open); six `f32` steps of the copy are seen by no committed case (Medium, closed by slopes);
  bite (e) and the import map ran in Chromium only here, Firefox's read is CI's; the production scan does not hold
  the two development-only readers' names; while he moves the line starts where he is drawn, up to 0.35 m from
  where the server has him (the lag stop's); stills show no motion: trailing and his figure's turn are his eye's.
## Decisions needed
none. His defaults for his veto, built as recommended: where the line ends; the upright mark under a plain line's
end; the line's length (the aim's reach until Shoot brings the gun's range); the mark as a plain segment of the
line's width, drawn opaque; the line drawn over the scene; the red, the tick and the cross as stand-ins; the close
aim read as 0.3 m (AIM-CLOSE-WHERE (b)); AIM-RAISED as built (on a raised place the line dives to the surface under
the cursor; from a raised place a cursor on the floor gives a level shot).
## For Mustafa
1. His go for the merge: the pull request changes a row under `content/source/` (`testlines-table.json`,
   `aim_dead_zone_m`), and a player sees it.
2. His Brave check when he wants it (the preview): hold the right button and swing the mouse (no trailing); aim
   through the window's hole and at the floor beyond it; at the cover wall's top and a roof; from the gentle
   platform at its own top, and from the steep platform at the floor below; at his own feet; 4 m west of the thin
   wall at the floor beyond it (red past the wall); beside the steep platform at its top (red).
