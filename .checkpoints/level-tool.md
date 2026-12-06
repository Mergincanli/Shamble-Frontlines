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
9fe062c3 (step 3's cases), after c8cc90ab (LOOP-GAP), then this card's commit. CI on 9fe062c3: gate and smoke green,
toolchain running (the toolchain runs on 8bec3c01 and c8cc90ab were cancelled by the next push, so 9fe062c3's is the
first whole run of WINDOW-PINS, LOOP-GAP and the step 3 cases).

## Done
- Plan revision 2 (the advisor agent's APPROVE, C1 to C10) and C1-AMEND (in place of condition 1's crossing: a Node
  path check, in scene3d.test.ts, and a growth check through the hook, fixed in this card at 7b9a91d).
- Step 1 (b3c1aad5, cb7aeba6), step 2 (c66857cb), step 3 slice 1 (1cac338b: the frame loop, the readout, the measure
  levels and routes, the views hook), the leak check (4a8d0a15: two planted breaks red, each in a build of its own).
- WINDOW-PINS (22718f60, 8bec3c01): the three tests that pinned the test scene hold when lane 1 adds shapes (run A
  from the scene's 23 shapes of 5 December by id, TE-E1-L4 by the tree's depth, the tool test by kinds). Test-engineer
  APPROVE; lane 1 carries the same lines unchanged in its step d.
- LOOP-GAP (c8cc90ab): a frame that drew asks for the next; an empty frame clears the last time and asks for none.
  Red on 4a8d0a15, green fixed; the built page, four clicks 2 s apart: p50 0.0 ms, p95 16.7 ms (was 1,999.9 and
  3,383.2 ms).
- Step 3's cases (9fe062c3): page.spec's player-page case checks the tool's corner against the player page's commit
  name (C4, closes AD-E2-4); tool.spec clicks the ramp, a moved box and the bounds in the 3D view; the two measure
  routes run in CI (here: #measure 11 draws, p50 16.7 ms, p95 33.4 ms; #measure-2048 9 draws, p50 33.3, p95 49.9 ms;
  Chromium headless on WebGL 2, not judged). Editor browser suite 30 of 30 here.
- Counted lines (added under packages/ against main): 2,308 of the 2,365 stop line.

## Found (for STATUS, not blocking)
- Load-time readings, on both 4a8d0a15 and c8cc90ab (not from LOOP-GAP's fix): right after load the corner can read a
  p95 of 166 to 200 ms (the gap between the first two frames that drew, while the page starts) or a p50 near 0 ms (two
  first frames 0.1 ms apart on Chromium's clock); the first edit's frames push them out. A Medium, one STATUS line.

## Next
- Step 4: STATUS (C1-AMEND, ADV-E2B-C1-1 Medium, ADV-E2B-C1-2, LOOP-GAP, WINDOW-PINS, the editor's share measured at
  74.65 s and its stop of 95 s, the load-time readings), main taken in, the after renders on the final code, the
  review pass (graphics-engineer, perf-auditor, art-director), the fix pass for Critical and High, CI green, the
  advisor agent's look, the card out, the dev zip from a clean checkout and its sha256, READY.
- Wait for 9fe062c3's toolchain before pushing anything that runs CI (a push cancels the running one).

## Open questions (with his Advisor; none for Mustafa)
- None open. Answered: E2B-SIZE (a), stop line 2,365; WINDOW-PINS (a), I word the lines, lane 1 carries them;
  LOOP-GAP (b), the fix goes in first after E2B-SIZE; E2B-SECONDS (a), an E2b share of 95 s, a whole run past 12.5
  minutes stops and asks; E2B-GATE (a).
