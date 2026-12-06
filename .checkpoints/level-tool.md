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
1cac338b (step 3, slice 1), then this card's commit. CI on c66857cb (step 2): gate, smoke and toolchain green; Chromium
78 passed in 9.3 minutes; the editor's share 42.56 s of its 60 s stop (page 17.07, verdict 9.29, play 9.0, tool 7.2).

## Done
- Plan revision 2 (the advisor agent's APPROVE, C1 to C10) and C1-AMEND (its ruling on condition 1: in place of the
  crossing, (a) a Node path check, done in scene3d.test.ts, and (b) a growth check through the hook: attributesSize
  +77,824 bytes on the T, every other count unchanged, total by the same; fixed in this card at 7b9a91d, before any run
  that read memory: the one probe that read it since, probe-step3a, read the test scene at rest, no growth).
- Step 1 (b3c1aad5, cb7aeba6) and step 2 (c66857cb): see their commits; 26 planted breaks red in step 2.
- Step 3, slice 1 (1cac338b): view/loop.ts (FrameLoop), view/readout.ts (FrameRing, Readout: the corner, "commit:"
  word, written at most every 250 ms and never left behind), view/measure.ts (the levels, MEASURE_ROUTES), PlanView and
  Scene3D frame(always), the hook __shambleViews (read, project) in development builds, ToolPage.measure, views and
  project. Found: three's own animation loop clears its frame counts on every animation frame (Animation.js), so the
  3D view copies them right after it draws; the readout's first throttle froze on the first frame. Node 227 of 227;
  23 planted breaks red; page.spec and tool.spec 13 of 13 on a development build with the project's own Playwright
  command (node node_modules/@playwright/test/cli.js, as playwright.config.ts says); gate, markup scan, repo map clean.
  Probes: #measure 10 draws, p50 16.7 ms; #measure-2048 8 draws, p50 33.3 ms locally; both keep their level after the
  content answers.
- Counted lines (added under packages/ against main): 2,054 of the 2,150 stop line.

## Next
- The leak check first (condition 2 and C1-AMEND (b)), its constants committed in the spec before any run that reads
  memory; text set into the Open box in the page (Playwright's fill of 100 KB stalls past 30 s); real animation frames,
  one after each edit (the advisor tool: no draw outside a frame). Then the commit name in the player-page case (C4),
  the 3D clicks in an existing tool.spec page load, the measure cases, renders, REPO_MAP rows.
- At 2,150 I stop and post the count and what is left (E2B-SIZE still with Mustafa); I cut no test.
- Step 4: STATUS (C1-AMEND, ADV-E2B-C1-1 Medium, ADV-E2B-C1-2), main taken in, the review pass (graphics-engineer,
  perf-auditor, art-director), the card out, the dev zip and its sha256 in the READY line (E2B-GATE (a)).

## Open questions (with his Advisor; none for Mustafa)
- E2B-SECONDS (asked now): a frame takes 16.75 ms in headless Chromium (400 clicks, 400 frames drew, 6.7 s), so the
  leak check's 800 real frames cost 13.4 s, its five opens about 3 s; with the measure cases (about 5 s), the 3D clicks
  and the commit name, E2b needs about 66 s against the 60 s stop (17.4 s left). (a) an E2b stop of 75 s, the whole run
  near 9.6 of its 12.5 minutes; (b) keep 60 and the 2,048 measure leaves CI, which alone does not close the gap. Pick (a).
- E2B-SIZE: with Mustafa through his Advisor (his card STOP-LINES).
- Answered: E2B-GATE (a), renders and art-director's review stand in for his Brave check; the zip and its sha256 named.
