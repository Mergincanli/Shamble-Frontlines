# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (merged as #98), E2 (merged as #100: the page and the plan
view), E2b (now: E2's late-content gap SA-E2C-1, then the 3D view, the frame loop and its readout, the measure levels
and the leak check, moved from E2 by his Advisor's E2-SIZE (b) and E2-SPLIT (a)), E3 (play from here, on PLAY-TAB), E4
(test pawn, gym, underlay, radial copies). One change-set at a time, plan first. His start block of 5 December (lane 3)
is the instruction. The board add-on is active.

## Branch
claude/editor-e2b-179657037028815 (stands in for cs/editor-e2b), from main e5d8d321 (#100), in the worktree .gate/e2b.

## Last pushed commit
cb7aeba6 (step 1's STATUS commit; its code is b3c1aad5), then this card's commit. CI on cb7aeba6 green: gate, smoke,
toolchain (run 47669178734: Chromium 78 passed in 9.1 minutes; both late-content cases pass, 507 and 401 ms; the
editor's share 30.86 s of its 60 s, share.py over page, play :110, tool and verdict's set).

## Done
- E2b's plan, revision 2: the advisor agent's APPROVE on 10 conditions (C1 to C10); plan and review in the lane's notes
  (.gate/notes/level-tool/, outside git).
- Step 1 (b3c1aad5, cb7aeba6): SA-E2C-1's fix and its two page.spec cases (red on E2's build by a transcription, green
  here and in CI); EA-E2-2's direction rules with plants; ADV-E2-L1's case; REPO_MAP rows; E2's row archived as merged,
  E2b's row in STATUS. NO_CONTENT and NO_CONTENT_KEPT live in page/files.ts (page.spec cannot import tool.ts).
- Counted lines so far: 308 (code 33, tests 275).

## Now: step 2, the 3D view
- view/slots.ts (SlotTable, the sizing rule), view/orbit.ts (Orbit), view/scene3d.ts (Scene3D: five shape batches,
  regions and spawns batches, the ground and grid by the game's own buildMapFloor over the bounds with no shapes or
  regions, one outline made once, click select by three's raycaster), Node tests beside each; layout and tool.css (the
  pane a canvas), tool.ts (show, select, replace, Home), page.spec:65 (the pane's line goes).
- Checked in three 0.187.0: instance colour multiplies the material's (NodeMaterial.js:835-866), so a white base; the
  instance colour is made with each batch (the build key holds it, RenderObject.js:910-914).
- Finding (note: .gate/notes/level-tool/e2b-three-finding.md): three 0.187.0 binds our batches' matrices as a per-object
  attribute at any size (Instance.js:194-208, :332-367), so condition 1's uniform-to-attribute crossing does not exist.
  Proposed amendment there; the advisor agent rules it, then one question to his Advisor (C1-CROSSING). Step 2 goes on.

## Next
- Step 3: one frame loop for both views, the readout (p50, p95, draw calls, the commit name, proven against the player
  page's data-commit: C4), `#measure` and `#measure-2048`, the `__shambleViews` hook under __SHAMBLE_DEVTOOLS__,
  `ToolPage.measure(text)`, the leak check whole (conditions 1, as ruled, and 2 of plan-e2; C3); renders.
- Step 4: the close (STATUS and REPO_MAP lines, main taken in, the review pass: graphics-engineer, perf-auditor,
  art-director; the card out, the dev zip with its sha256 in the READY line, per E2B-GATE (a)). The summary writes
  "security-auditor's findings left open" (ADV-E2-L6) and step 0 reads the readout's corner (ADV-E2-L7).
- Size: steps 2 and 3 project to about 2,200 at 1.41 with 308 used; the stop line stays 2,150 until he answers E2B-SIZE.
  If step 2 passes about 1,150, post the projection; at 2,150, stop and post the count and what is left; cut no test.
- Chromium: step 2's first CI run gets share.py (three's start now runs in every tool-page case); 60 s is the stop.

## Open questions (with his Advisor; none for Mustafa)
- E2B-SIZE: with Mustafa through his Advisor (his card STOP-LINES); build under 2,150 meanwhile.
- C1-CROSSING: to ask once the advisor agent rules the amendment (above).
- Answered: E2B-GATE (a), renders and art-director's review stand in for his Brave check; the zip and its sha256 named.
