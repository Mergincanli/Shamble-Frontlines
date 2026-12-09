# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
His level tool, version 1, by section 8: E1 to E3, the snap step and E3b merged (main 4265005a, #113). Now E4, the
test pawn and the metrics gym (LEVEL-B2, B4), on E4-SPLIT (a); then E4b, the underlay and radial copies (B6, A7). His
block of 5 December and his pastes of 7 December rule. Board add-on active.

## Branch
claude/editor-e4-1796694048206 (for cs/editor-e4), worktree .gate/e4, begun on E3b's head 49249432; main 4265005a
taken in by f53e948c. His Advisor opens the draft pull request (asked before the first code push, 64074971).

## Last pushed commit
This card's commit. Before it: 69c36a1b, step 2 (the gym); 64074971, step 1 (the door and the table); f53e948c, main in.

## Done
- E4's plan (.gate/notes/level-tool/plan-e4.md, outside git): the advisor agent's APPROVE on six conditions, revision 2.
  His Advisor's four answers of 2026-12-09, all (a): E4-SPLIT (stop line 1,290 counted lines, size only; at 1,150 post
  the count and name what could move to E4b), DOOR-MOVEMENT, E4-SECONDS (two cases at most 8 s at pace; tell him
  before a step adds more than 10 s raw), E4-BRAVE (renders and the art-director stand in; his Advisor merges).
- Main 4265005a in: the table's version 4 adds aim_dead_zone_m only; the step and ledge probe and the early sweep
  print the same lines byte for byte (reach-probe-v4.log, sweep-gym-row-v4.log, outside git).
- Step 1 (64074971): the door hands on content.ts's own readMovement and the Movement type; door.test.ts holds eleven
  values. document/table.ts picks the content's one movement/ file (NO_TABLE for none or two; readMovement's own
  sentence for one that does not read); table.test.ts ties the pick to readContent on 0, 1 and 2 tables. STATUS row.
- Step 2 (69c36a1b): document/gym.ts (gymText, gymWords, GYM_ID, GYM_PIECES): four boxes 3 m by 3 m, pairs 4 m apart,
  tops 0.56, 0.55, 3.071, 3.08 m on today's table, in whole micrometres. Gym after New, off until the table reads (its
  title PAWN_WAITS or NO_PAWN and the problem), asks first over changes not copied, no undo step. Tests: gym.test.ts
  (4), tool.spec.ts's gym case (1.1 s raw), page.spec.ts (the bar's order, Gym off while the content is held back or
  never comes). Evidence: the gate PASS (5a skipped locally: CI's smoke runs it), editor 32 files and 293 tests,
  client 44 and 460, the editor's 40 browser cases on a local build, the specs' type check with CI's flags.
- Count after step 2: 408 lines added under packages/ (plan about 760, expected 1,155 to 1,225, stop line 1,290).

## Next
- Step 3: view/pawn.ts (PawnView, PAWN_PICK_PIXELS, pawnAt, pawnCarried, pawnFirst, pawnHeld, pawnLabel); the plan
  view's pawn (drawn after the spawns and under the selection's handles; pressed third, after the turn handle and the
  handles; the "pawn" carry); the 3D view's pawn group and ViewsRead.pawn; the page's state, togglePawn, P and the
  Pawn button; tool.spec's case P and the leak round's pawn step; the E3b Low test (a press on an unselected spawn's
  turn handle turns nothing, counted apart).
- Step 4: renders (the pawn beside each gym piece at both render sizes), EDITOR_V2's E4 row note, REPO_MAP, the count.
- Step 5: the review pass (art-director, engine-architect, test-engineer), the fix pass, CI, the probe and sweep on
  gymText's row from the head, the advisor agent's look, the card out, the zip, READY with the seconds at pace 1.3.

## Open questions
- None for Mustafa, and none open with his Advisor.
