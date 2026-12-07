# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
His level tool, version 1, by section 8: E1 to E3 and the snap step merged (the snap as #112, main 6bf2b80c). Now
E3b: spawns placed, moved, turned and removed by mouse, by his SPAWN-EDIT (a) of 7 December (its own step after E3,
its row added to EDITOR_V2 section 8 in that step). Then E4. His start block of 5 December and his pastes of
7 December rule. Board add-on active.

## Branch
claude/editor-spawns-179667536930020 (for cs/editor-spawns), worktree .gate/spawns, begun on the snap's head a6701dd2.
Main 6bf2b80c is in by 558d0e7e: main's tree equals a6701dd2's, so the merge took this branch's side and its tree
equals step 3's (checked by script).

## Last pushed commit
This card's commit, after 558d0e7e (main in), 3275c60b (step 3), 9ab1b89e (step 2) and d7db50c3 (step 1).

## Done
- Plan E3b revision 2 (lane 3's notes), mapped to the advisor agent's five findings on revision 1 in its §11; the
  advisor agent's look at it: APPROVE on 2 conditions, its one Medium (ADV-E3B2-1) written into the plan. Two cuts up
  front, both defaults for his veto: a place lands where the button is let go, facing 0 (a drag does not aim it); the
  3D view keeps a selected spawn's colour.
- Step 1, d7db50c3: one selection type for a shape or a spawn (document/selection.ts), through the page, the plan view
  and the inspector.
- Step 2, 9ab1b89e: view/spawn-drag.ts (place, carry, aim, their commands and labels) and the spawn pick in
  plan-math, Node tests only.
- Step 3, 3275c60b: the plan view and the page. Spawn (S) places where the button is let go; Select takes the
  selected spawn's turn handle, then the selected shape's handles, then a spawn's dot (select and carry), then a
  shape; the label, the preview, the selected dot in the selection's blue and its turn handle; T turns a selected
  spawn a quarter clockwise. The four tool.spec presses within two pick reaches of a spawn moved clear (plan §4a);
  the leak check's ground press asserts the level's bounds.
- Node 280 of 280 in 30 files; type checks clean; the gate PASS; the 37 editor browser cases pass on step 3's build.
- Count at step 3: 533 lines added under packages/ against a6701dd2 (code 313, Node tests 209, browser specs 11).

## Next
1. The build by plan §10's order, the count (lines added under packages/ against a6701dd2) posted at each step's end:
   4. the inspector: SpawnField, Shown, rowsOf, typedCommand, spawnFieldCommand, NOT_DEGREES, the facing row;
   5. the browser cases A and B, page.spec's bar line, and the renders before and after;
   6. the close: STATUS, REPO_MAP, the EDITOR_V2 row, the review pass, the fix pass, CI, the advisor agent's look,
      READY with raw and at-pace seconds for both runs.
2. Size: about 537 planned (code 271, Node tests 167, browser specs 99); expected about 810 to 880; the stop line his
   "about 935". Over 860 before the review pass: T on a spawn is cut next; still over: stop and ask his Advisor.
   Projected at step 3: about 800.

## Open questions
- None for Mustafa.
- For his Advisor: none open. Answered, each (a), lane 3's pick:
  - E3B-BRAVE: the renders and the art-director's review stand in for his Brave check; an optional zip try after the
    merge; Risks name what renders cannot show (his Segoe UI widths, open lists, tooltips).
  - E3B-SECONDS: E3b's two new cases apart, at most 8 s at pace together; 101 s for every case before them; their
    raw seconds in the total against his 16 minutes.
  - E3B-AUDIT-LINES: Tuesday's review defects routed here count apart under SMALL-FIX, on a line his Advisor sets.
