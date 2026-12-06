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
4a8d0a15 (step 3, the leak check), then this card's commit. CI on 4a8d0a15: gate and toolchain green; Chromium 79
passed in 10.9 minutes; the leak check's readings in CI equal the local ones. Step 2's run (c66857cb): 78 in 9.3.

## Done
- Plan revision 2 (the advisor agent's APPROVE, C1 to C10) and C1-AMEND (in place of condition 1's crossing: a Node
  path check, in scene3d.test.ts, and a growth check through the hook, fixed in this card at 7b9a91d).
- Step 1 (b3c1aad5, cb7aeba6), step 2 (c66857cb), step 3 slice 1 (1cac338b: the frame loop, the readout, the measure
  levels and routes, the views hook). See their commits.
- Step 3, the leak check (4a8d0a15): its constants (GROWTH_BYTES = 77,824) committed before any run that read memory
  (C1-AMEND (b)). Passes locally in 14.1 s: every memory count back to the baseline after both rounds (programs set
  aside, as planned), the T's growth exact. Two planted breaks, each in a build of its own: P1 (a grown batch's old
  mesh not freed) red on the growth check, P2 (a new level frees no batch) red on the baseline; scene3d.ts put back
  byte for byte (sha256).
- Renders, provisional (see Found): before (main's tree: the clean build of E2's final head f5786196a, whose whole tree
  equals main e5d8d321's) and after (the clean build of 4a8d0a15, commit name 4a8d0a15a), 1600x900 and 1280x720,
  local in .gate/renders-e2b/. The player's built files equal main's with the commit name masked (17 files, 0 differ).
- Counted lines (added under packages/ against main): 2,185, past the 2,150 stop line; the stop is posted.

## Found (blocks READY)
- LOOP-GAP (High on CLAUDE.md's scale: a wrong reading he would see). The renders showed the corner's p95 at 2,466.6
  ms after edits; a built page with four clicks 2 s apart read p50 1,999.9 and p95 3,383.2 ms. The loop clears its last
  frame time only in a frame that ran and drew nothing, and a quiet page runs no frame, so the first frame after a
  pause adds the pause; loop.ts's header and plan-e2 §2 say a quiet page adds no time. The measure routes are fine.
  loop.test.ts missed it: its idle is a frame woken by hand that drew nothing, which the page never makes. The fix,
  tried on copies outside the tree: a frame that drew asks for the next, and one with nothing to draw asks for none
  (both views return false when nothing changed). Its new test is red on 4a8d0a15 and green fixed; the loop's other
  tests pass. About 3 lines of code and 20 of test. Not in the branch: past the stop line.

## Next
- On the answer: the fix and its test, the stand-in suite, a built page checked through the hook (after a 2 s pause and
  a click, no time near a second), the after renders again from the fixed head (after-2 to after-5 show the bad p95).
- After E2B-SIZE: the commit name (C4) in page.spec's player-page case 9; the 3D clicks in an existing tool.spec page
  load; the measure cases; REPO_MAP's e2e row. About 85 lines.
- Step 4: STATUS (C1-AMEND, ADV-E2B-C1-1 Medium, ADV-E2B-C1-2, LOOP-GAP), main taken in, the review pass
  (graphics-engineer, perf-auditor, art-director), the card out, the dev zip from a clean checkout and its sha256.

## Open questions (with his Advisor; none for Mustafa)
- LOOP-GAP (asked now): (a) the fix now, past the stop line, before the review pass; (b) hold it with the rest.
  Pick (a).
- E2B-SECONDS, measured on 4a8d0a15: the editor's share is 74.65 s of the 60 s stop (page 15.65, verdict 11.2, play
  10.1, tool 37.7); the leak check took 29.8 s in CI against 14.1 s here, so my estimate (66 s in all) was short. The
  rest (commit name, 3D clicks, measure cases) adds about 12 s in CI: about 87 s. That run was about 12% slower than
  step 2's outside the editor too. (a) an E2b stop of 95 s, the whole run near 11.1 of its 12.5 minutes; (b) fewer
  real frames in the leak check, a plan change to condition 2 for the advisor agent. Pick (a).
- E2B-SIZE: with Mustafa, through his Advisor.
- Answered: E2B-GATE (a).
