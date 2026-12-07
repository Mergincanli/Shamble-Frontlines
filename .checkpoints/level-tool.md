# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
His level tool, version 1, by section 8: E1 to E3 merged (E3 as #110, main 411d6007); the snap step READY at a6701dd2
(claude/editor-snap-17966643424783), waiting for its pull request. Now E3b: spawns placed, moved, turned and removed by
mouse, by his SPAWN-EDIT (a) of 7 December (its own step after E3, its row added to EDITOR_V2 section 8 in that step).
Then E4. His start block of 5 December and his pastes of 7 December rule. Board add-on active.

## Branch
claude/editor-spawns-179667536930020 (for cs/editor-spawns), worktree .gate/spawns, begun on the snap's head a6701dd2
after its READY (plan-e3b §10). Main 411d6007 is in it through the snap. If the snap's head moves, it comes in by a
merge; main comes in once the snap merges.

## Last pushed commit
This card's commit, after 9ab1b89e (step 2) and d7db50c3 (step 1); e21a5b10 held the first card.

## Done
- Plan E3b revision 1 (lane 3's notes): the advisor agent's REVISE, one High and four Mediums (ADV-E3B-1 to -5), nine
  conditions.
- Revision 2 writes each in, mapped in its §11:
  - the existing browser presses near a spawn measured on a6701dd2's build (176 Select presses in 9 cases; the four
    within 14 px moved clear, the leak check's ground press asserting the level's bounds);
  - two field types for the inspector, a hidden row giving no command;
  - merge class needs-mustafa; a count at each step's end with a trigger at 860;
  - every bare-id site listed;
  - two cuts up front, both defaults for his veto: a place lands where the button is let go, facing 0 (a drag does not
    aim it); the 3D view keeps a selected spawn's colour.
- The advisor agent's look at revision 2's change: APPROVE on 2 conditions. Its one Medium (ADV-E3B2-1: case A and
  the zip try pressed the turn handle of a spawn not selected) is written into the plan; its condition 2 holds the
  moved presses to two of the spawn pick's reach, should that reach change.
- Step 1, d7db50c3: one selection type for a shape or a spawn (document/selection.ts), through the page, the plan view
  and the inspector. Step 2, 9ab1b89e: view/spawn-drag.ts (place, carry, aim, their commands and labels) and the spawn
  pick in plan-math, Node tests only, nothing wired. Node 280 of 280 in 30 files; type checks clean; the gate PASS.
  Count at step 2: 387 lines added under packages/ (code 182, Node tests 205).

## Next
1. The build by plan §10's order, the count (lines added under packages/ against a6701dd2) posted at each step's end:
   3. the plan view and the page, the moved presses in the commit that wires the spawn pick, or before it;
   4. the inspector;
   5. the browser cases and the renders;
   6. the close: STATUS, REPO_MAP, the EDITOR_V2 row, the review pass, the fix pass, CI, the advisor agent's look,
      READY.
2. Size: about 537 planned (code 271, Node tests 167, browser specs 99); expected about 810 to 880; the stop line his
   "about 935". Over 860 before the review pass: T on a spawn is cut next; still over: stop and ask his Advisor.

## Open questions
- None for Mustafa.
- For his Advisor, asked with this card, each with lane 3's pick:
  - E3B-BRAVE: do the before-and-after renders and the art-director's review stand in for his Brave check before
    E3b's merge, as SNAP-BRAVE (a) did for the snap? (a) yes, the plan's steps an optional zip try after the merge;
    (b) his Brave check of the zip first. Pick (a). The class stays needs-mustafa either way.
  - E3B-SECONDS: how the editor's share is read if E3b's two cases pass 101 s at pace (a6701dd2 read 99.82 s on a slow
    runner, pace 1.298; 493f1a8f read 91.57 s at pace 1.012, the same editor code). (a) E3b's two cases apart, at most
    8 s at pace, their raw seconds in the total; (b) keep 101 s, stop and ask if it is passed; (c) a line of 109 s.
    Pick (a).
  - E3B-AUDIT-LINES: do outside-audit items routed into E3b count inside the 935 stop line? (a) apart, as E3's two
    fixes were under FIX-LINE; (b) inside. Pick (a).
