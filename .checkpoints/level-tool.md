# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
His level tool, version 1, by section 8: E1 to E3, the snap step and E3b merged (main 4265005a, #113). Now E4, the
test pawn and the metrics gym (LEVEL-B2, B4), on E4-SPLIT (a); then E4b, the underlay and radial copies (B6, A7). His
block of 5 December and his pastes of 7 December rule. Board add-on active.

## Branch
claude/editor-e4-1796694048206 (for cs/editor-e4), worktree .gate/e4, begun on E3b's head 49249432; main 4265005a
taken in by f53e948c. His Advisor opened draft #117 on it (head a540e80c at opening): CI follows the branch.

## Last pushed commit
This card's commit. Before it: 3367d5df, step 3 (the pawn); 69c36a1b, step 2 (the gym); 64074971, step 1; f53e948c.

## Done
- E4's plan (.gate/notes/level-tool/plan-e4.md, outside git): the advisor agent's APPROVE on six conditions, revision 2.
  His Advisor's four answers of 2026-12-09, all (a): E4-SPLIT (stop line 1,290 counted lines, size only; at 1,150 post
  the count and name what could move to E4b), DOOR-MOVEMENT, E4-SECONDS (two cases at most 8 s at pace; tell him
  before a step adds more than 10 s raw), E4-BRAVE (renders and the art-director stand in; his Advisor merges).
- Main 4265005a in: the table's version 4 adds aim_dead_zone_m only; the step and ledge probe and the early sweep
  print the same lines byte for byte (reach-probe-v4.log, sweep-gym-row-v4.log, outside git).
- Step 1 (64074971): the door hands on content.ts's own readMovement and the Movement type; door.test.ts holds eleven
  values. document/table.ts picks the content's one movement/ file; table.test.ts ties the pick to readContent.
- Step 2 (69c36a1b): document/gym.ts: four boxes 3 m by 3 m, pairs 4 m apart, tops 0.56, 0.55, 3.071, 3.08 m on
  today's table. Gym after New, off until the table reads, asks first over changes not copied, no undo step.
- Step 3 (3367d5df): view/pawn.ts (PawnView, PawnDrag, PAWN_PICK_PIXELS, pawnAt, pawnHeld, pawnFirst, pawnCarried,
  pawnLabel, pawnWords). The plan view draws it over the spawns and under the selection's handles, takes it third
  (after the turn handle and the handles), carries it with a label, and gives firstPawn; the 3D view's pawn group (a
  column and two rings, at most 13 draw calls) and ViewsRead.pawn; the page's pawnPoint and pawnShown, togglePawn,
  carryPawn, standPawn after every change and new level; P and the bar's Pawn (aria-pressed), off until the table
  reads. Tests: pawn.test.ts (5), scene3d.test.ts (the pawn), keys.test.ts (P), tool.spec.ts's case P (1.8 s raw) and
  the leak round's pawn, page.spec.ts (the bar's order, one row, Pawn off with its words); E3b's Low test (5 lines,
  apart). Evidence: the gate PASS (5a skipped locally: CI's smoke runs it), editor 33 files and 299 tests, the
  editor's 41 browser cases on a local build (e4-specs-step3.log, outside git), the specs' type check with CI's flags.
- Count after step 3: 844 lines added under packages/, and 5 apart (plan about 760, expected 1,155 to 1,225).

## Next
- Step 4: renders, base 49249432 against the head (the pawn beside each gym piece at both render sizes, the test
  scene, the bar), EDITOR_V2's E4 row note, REPO_MAP lines for table.ts, gym.ts and pawn.ts, the count, the gate.
- Step 5: the review pass (art-director, engine-architect, test-engineer), the fix pass, CI on #117, the probe and
  sweep on gymText's row from the head, the advisor agent's look, the card out, the zip, READY with the seconds at
  pace 1.3. Name the deviations from the plan: pawnHeld(level, x, z), PawnDrag.start, PlanView.firstPawn, pawnWords,
  no CSS change, the 3D group named "pawn-group".

## Open questions
- None for Mustafa, and none open with his Advisor.
