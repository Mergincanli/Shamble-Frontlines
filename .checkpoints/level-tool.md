# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (merged as #98), E2 (merged as #100: the page and the plan
view), E2b (now: E2's late-content gap SA-E2C-1, then the 3D view, the frame loop and its readout, the measure levels
and the leak check, moved from E2 by his Advisor's E2-SIZE (b) and E2-SPLIT (a)), E3 (play from here, on PLAY-TAB), E4
(test pawn, gym, underlay, radial copies). One change-set at a time, plan first. His start block of 5 December (lane 3)
is the instruction. The board add-on is active.

## Branch
claude/editor-e2b-179657037028815 (stands in for cs/editor-e2b), from main e5d8d321 (#100), in the worktree .gate/e2b.
Main is now ba4be1f0 (#101, docs only): taken in at step 4; only STATUS's first line will conflict.

## Last pushed commit
8bec3c01 (WINDOW-PINS, after 22718f60), then this card's commit. CI on 4a8d0a15 (step 3, the leak check): gate and
toolchain green; Chromium 79 passed in 10.9 minutes; the leak check's readings in CI equal the local ones.

## Done
- Plan revision 2 (the advisor agent's APPROVE, C1 to C10) and C1-AMEND (in place of condition 1's crossing: a Node
  path check, in scene3d.test.ts, and a growth check through the hook, fixed in this card at 7b9a91d).
- Step 1 (b3c1aad5, cb7aeba6), step 2 (c66857cb), step 3 slice 1 (1cac338b: the frame loop, the readout, the measure
  levels and routes, the views hook). See their commits.
- Step 3, the leak check (4a8d0a15): constants committed before any run that read memory (C1-AMEND (b)); passes
  locally in 14.1 s; two planted breaks, each in a build of its own, went red (P1 growth, P2 baseline); scene3d.ts put
  back byte for byte.
- Renders, provisional (see Found): before (E2's final head f5786196a, tree equal to main e5d8d321) and after
  (4a8d0a15, commit name 4a8d0a15a), 1600x900 and 1280x720, local in .gate/renders-e2b/. Player files equal main's.
- WINDOW-PINS (22718f60, 8bec3c01): lane 1's step d makes the test scene 27 shapes and slopes adds more. The three
  tests that pinned the scene hold under both and whenever lane 1 only adds shapes: run A starts from the scene's 23
  shapes of 5 December by id (runAStart, both suites), TE-E1-L4 keeps at most 31 less 6 of the map's shapes, the tool
  test counts kinds. A copy with 27 shapes: before, Node 225 of 227 and browser 27 of 28 (only these three); after,
  Node 227 of 227 and verdict.spec 11 of 11 under both, run A the same run. Test-engineer APPROVE, no proof lost; its
  three Lows folded in at 0 lines. Lane 1 carries the same lines unchanged in its step d.
- Counted lines (added under packages/ against main): 2,221 of the 2,365 stop line.

## Found (blocks READY)
- LOOP-GAP (High on CLAUDE.md's scale: a wrong reading he would see). After edits the corner's p95 read 2,466.6 ms;
  a built page with four clicks 2 s apart read p50 1,999.9 and p95 3,383.2 ms. The loop clears its last frame time
  only in a frame that ran and drew nothing, and a quiet page runs no frame, so the first frame after a pause adds the
  pause. The fix, tried outside the tree: a frame that drew asks for the next, and one with nothing to draw asks for
  none. Its new test is red on 4a8d0a15 and green fixed. About 3 lines of code and 20 of test.

## Next
- LOOP-GAP's fix now (from the scratch copy): the stand-in suite, a built page checked through the hook (after a 2 s
  pause and a click, no time near a second), the after renders again.
- Then the commit name (C4) in page.spec's player-page case 9; the 3D clicks in an existing tool.spec page load; the
  measure cases; REPO_MAP's e2e row. Count at every push and post it; stop and ask before passing 2,365.
- Step 4: STATUS (C1-AMEND, ADV-E2B-C1-1 Medium, ADV-E2B-C1-2, LOOP-GAP, the editor's share measured at 74.65 s
  and its stop of 95 s), main taken in, the review pass
  (graphics-engineer, perf-auditor, art-director), the card out, the dev zip from a clean checkout and its sha256.

## Open questions (with his Advisor; none for Mustafa)
- None open. Answered: E2B-SIZE (a), stop line 2,365; WINDOW-PINS (a), I word the lines, lane 1 carries them;
  LOOP-GAP (b), the fix goes in first after E2B-SIZE; E2B-SECONDS (a), an E2b share of 95 s, a whole run past 12.5
  minutes stops and asks; E2B-GATE (a).
