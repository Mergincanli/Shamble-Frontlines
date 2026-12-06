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
4a8d0a15 (step 3, the leak check), then this card's commit. CI on 4a8d0a15: gate green, toolchain running. CI on
c66857cb (step 2): all green; Chromium 78 passed in 9.3 minutes; the editor's share 42.56 s of its 60 s stop.

## Done
- Plan revision 2 (the advisor agent's APPROVE, C1 to C10) and C1-AMEND (in place of condition 1's crossing: a Node
  path check, in scene3d.test.ts, and a growth check through the hook, fixed in this card at 7b9a91d).
- Step 1 (b3c1aad5, cb7aeba6), step 2 (c66857cb), step 3 slice 1 (1cac338b: FrameLoop, FrameRing and Readout, the
  measure levels and routes, the views hook; three's own animation loop clears its frame counts, so the 3D view copies
  them right after it draws). See their commits.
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
- LOOP-GAP (High on CLAUDE.md's scale: a wrong reading he would see). The renders showed the corner's p95 at 166.7
  and 2,466.6 ms after edits. The loop clears its last frame time only in a frame that ran and drew nothing, and a
  quiet page runs no frame, so the first frame after a pause adds the whole pause; loop.ts's header and plan-e2 §2 say
  a quiet page adds no time. The measure routes are unaffected (every frame draws there). loop.test.ts missed it: its
  idle is a frame woken by hand that drew nothing, which the page never makes. A scratch test outside the tree, which
  runs only the frames the loop asks for, is red on 4a8d0a15. The fix, tried on copies outside the tree: a frame that
  drew asks for the next one, and a frame with nothing to draw clears the mark and asks for none (both views return
  false when nothing changed). The 4 loop tests and both scratch cases pass. About 3 lines of code and 20 of test. Not
  in the branch: it is past the stop line.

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
- E2B-SECONDS: the leak check's 800 real frames cost about 13.4 s (a headless frame is 16.75 ms), so E2b needs about
  66 s of Chromium against the 60 s stop. (a) an E2b stop of 75 s; (b) keep 60 and the 2,048 measure leaves CI, which
  alone does not close the gap. Pick (a). The share measured on 4a8d0a15 follows on the board.
- E2B-SIZE: with Mustafa, through his Advisor.
- Answered: E2B-GATE (a).
