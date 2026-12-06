# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (merged as #98), E2 (merged as #100: the page and the plan
view), E2b (now: E2's late-content gap SA-E2C-1, then the 3D view, the frame loop and its readout, the measure levels
and the leak check, moved from E2 by his Advisor's E2-SIZE (b) and E2-SPLIT (a)), E3 (play from here, on PLAY-TAB), E4
(test pawn, gym, underlay, radial copies). One change-set at a time, plan first. His start block of 5 December (lane 3)
is the instruction. The board add-on is active.

## Branch
claude/editor-e2b-179657037028815 (stands in for cs/editor-e2b), from main e5d8d321 (#100), in the worktree .gate/e2b.
Main ba4be1f0 (#101, docs only) taken in at 08192490; fetch main again right before the final head.

## Last pushed commit
212326d4 (E2b's STATUS row), after 0da234b3 (LOOP-LOAD's fix) and 08192490 (main taken in), then this card's commit.
CI on 9fe062c3: every editor case green, the editor's share 79.57 s of 95, the whole run 10.0 minutes; one failure not
E2b's (lane 1's skeleton/allocation.spec.ts:166, 380 bytes a frame against 354.4; told on the board). CI on 212326d4
running.

## Done
- Plan revision 2 (the advisor agent's APPROVE, C1 to C10) and C1-AMEND (the growth check in place of the crossing).
- Steps 1 to 3: b3c1aad5, cb7aeba6, c66857cb, 1cac338b, 4a8d0a15 (the leak check), 9fe062c3 (the C4 case, 3D clicks,
  the measure routes in CI). WINDOW-PINS (22718f60, 8bec3c01). LOOP-GAP fixed (c8cc90ab).
- Step 4 so far: main taken in by a merge (both sides' STATUS entries whole; #89's row out, the carry's row after
  E2b's; the archive's #89 row above E2's #100). LOOP-LOAD (High, found before the review pass) fixed in 0da234b3: the
  corner shows a dash until the ring holds 20 times; its case red on the old readout (p95 183.3 ms at 19 times). E2b's
  STATUS row rewritten as built (212326d4). Clean build of 212326d4 (commit name 212326d4c): editor browser suite 30 of
  30 here; renders before and after in .gate/renders-e2b-212326d4 (local only).
- Counted lines (added under packages/ against main): 2,320 of the 2,365 stop line (code 1,061, tests 1,259).

## Found (not blocking)
- The 1280x720 after render read p95 166.7 ms after its steps; five probe runs of the same steps (two with a screenshot
  per step) read 16.7 to 16.8 ms. Not explained; given to perf-auditor.

## Next
- The review pass is running: graphics-engineer, perf-auditor, art-director (brief and notes in the lane's notes
  folder). Then the one fix pass for Critical and High only (a fix past 2,365 stops and asks first), a Medium one
  STATUS line, a Low no push.
- CI green on the final head; the advisor agent's look (APPROVE; its mutation check on the slot table and C9); the
  card out; the development zip of the final head from a clean checkout and its sha256; READY with the zip, its sha256
  and the Chromium minutes; the PR text per advisor-report (defaults for his veto: plan section 10, the 3D view showing
  the committed level during a plan-view drag, the dash before 20 frame times).

## Open questions (with his Advisor; none for Mustafa)
- None open. Answered: E2B-SIZE (a), stop line 2,365; WINDOW-PINS (a); LOOP-GAP (b); E2B-SECONDS (a), an E2b share of
  95 s, a whole run past 12.5 minutes stops and asks; E2B-GATE (a), renders and art-director's review stand in, the zip
  and its sha256 named at READY.
