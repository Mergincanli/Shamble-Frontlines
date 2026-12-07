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
This card's commit, after 48d36b19 (step 6's docs lines), 6e1ea51f (step 5), c9d10896 (step 4), 558d0e7e (main in),
3275c60b (step 3), 9ab1b89e (step 2) and d7db50c3 (step 1).

## Done
- Plan E3b revision 2 (lane 3's notes); the advisor agent's APPROVE on 2 conditions, its one Medium written in. Two
  cuts up front, both defaults for his veto: a place lands where the button is let go, facing 0 (a drag does not aim
  it); the 3D view keeps a selected spawn's colour.
- Step 1, d7db50c3: one selection type for a shape or a spawn (document/selection.ts).
- Step 2, 9ab1b89e: view/spawn-drag.ts (place, carry, aim) and the spawn pick in plan-math, Node tests only.
- Step 3, 3275c60b: the plan view and the page: Spawn (S); Select takes the selected spawn's turn handle, then a
  shape's handles, then a spawn's dot, then a shape; T turns a spawn a quarter; the four presses near a spawn moved.
- Step 4, c9d10896: the inspector shows a spawn as "Spawn <id>" with x, z, bottom and facing; a hidden row takes no
  number; a facing the rules refuse says the rule's own sentence.
- Step 5, 6e1ea51f: browser case A (place, drag, carry, aim, four undos and four redos, the copy equal) and case B
  (S, T, Delete, the last spawn kept, the typed facing); page.spec: Spawn in the bar, the bar one row (41 px).
- Renders before (a6701dd2) and after, at 1600x900 and 1280x720: .gate/renders-e3b with lines.txt; no console error.
- Step 6's docs, 48d36b19: E3b's row in EDITOR_V2 section 8 (his words compared by script with the saved line), one
  STATUS row, three REPO_MAP rows.
- Node 283 of 283; type checks clean (the specs' as CI runs them too); the gate PASS; 39 of 39 editor browser cases
  pass locally; the two new cases 1.8 s and 1.2 s raw there. CI gate green on 6e1ea51f.
- Count at step 6: 763 lines added under packages/ against a6701dd2 (code 380, Node tests 262, browser specs 121),
  under the 860 trigger; nothing cut.

## Next
1. The one review pass, running on 48d36b19: engine-architect, test-engineer, art-director (brief in lane 3's notes,
   review-e3b-brief.md, with his A, B and C word for word).
2. The one fix pass under his SMALL-FIX (A); Lows that are not real defects go to the PR text, not carried (B).
3. CI green on the final head; the advisor agent's look at it; this card out of the tree; the zip; READY with raw
   and at-pace seconds for both runs (E3b's two cases at most 8 s at pace together; 101 s for every case before them).
4. PR text (for his Advisor): Risks name his Segoe UI widths, open lists and tooltips, which renders cannot show;
   the defaults for his veto: the two cuts, the 15° and 1° aim steps, S, the turn handle's place, the blue.

## Open questions
- None for Mustafa.
- For his Advisor: none open. Answered, each (a), lane 3's pick:
  - E3B-BRAVE: the renders and the art-director's review stand in for his Brave check; an optional zip try after the
    merge; Risks name what renders cannot show (his Segoe UI widths, open lists, tooltips).
  - E3B-SECONDS: E3b's two new cases apart, at most 8 s at pace together; 101 s for every case before them; their
    raw seconds in the total against his 16 minutes.
  - E3B-AUDIT-LINES: Tuesday's review defects routed here count apart under SMALL-FIX, on a line his Advisor sets.
