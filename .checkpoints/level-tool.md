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
cb7aeba6 (step 1's STATUS commit; its code is b3c1aad5), then this card's commit. CI on cb7aeba6: to read.

## Done
- E2b's plan, revision 2: the advisor agent's APPROVE on 10 conditions (C1 to C10), each written in; plan and review in
  the lane's notes (.gate/notes/level-tool/, outside git).
- Step 1, code (b3c1aad5): SA-E2C-1's fix (`take` keeps a level New or Open made, keeps the content for the check, turns
  Check in game on; `missing` replaces nothing and says NO_CONTENT_KEPT's sentence). NO_CONTENT and NO_CONTENT_KEPT
  live in page/files.ts, not tool.ts as the plan said: page.spec cannot import tool.ts, which imports its CSS (name it
  in the summary). Two page.spec cases; a line-for-line transcription of them run on E2's build fails 2 of 2 (on the
  width, 112 and 60), on this branch's build passes 2 of 2 (scratch, not of record; CI runs the spec). EA-E2-2: nextId
  in document/ids.ts, ToolName in view/plan.ts, imports.test.ts's two direction rules with planted and allowed cases.
  ADV-E2-L1's hardening.test.ts case. REPO_MAP rows 159 to 161 and 168. Evidence: 189 of 189 editor tests on the
  stand-in runner; type checks through TypeScript's API 0 problems; six Node mutants each red on its test; gate PASS.
- Step 1, STATUS (cb7aeba6): E2's row rewritten as merged (#100) and moved to the archive by script; E2b's row with
  every open id, the carries to lane 1, conditions 1 and 2 of plan-e2, ADV-E2-L1 and -L5 to -L8.
- Counted lines so far: 308 (code 33, tests 275), against about 185 planned for step 1 (1.66 times).

## Next
- Read CI on cb7aeba6 (gate, smoke, toolchain: the two new page.spec cases run there first).
- Step 2: the 3D view (five instanced batches, the slot table, greys, outline, orbit, click select; Node tests);
  scene3d.ts names only three/webgpu, @shamble/client/scene and the tool's own files (C7).
- Step 3: one frame loop for both views (`PlanView.frame()`, `PlanHost.wake()`, `FrameLoop.wake()`), the readout (p50,
  p95, draw calls, the commit name, proven against the player page's data-commit: C4), `#measure` and
  `#measure-2048`, the `__shambleViews` hook under __SHAMBLE_DEVTOOLS__, `ToolPage.measure(text)`, the leak check whole
  (conditions 1 and 2 of plan-e2, C3); renders.
- Step 4: the close (STATUS and REPO_MAP lines, main taken in, the review pass: graphics-engineer, perf-auditor,
  art-director; the card out, the dev zip, READY). The summary writes "security-auditor's findings left open"
  (ADV-E2-L6) and step 0 reads the readout's corner (ADV-E2-L7).
- Size: about 1,525 counted lines planned with the conditions, about 2,150 expected at 1.41; stop line 2,150 until
  E2B-SIZE is answered. At the step 1 ratio the whole would pass 2,150: watch it at each push.

## Open questions (with his Advisor; none for Mustafa)
- E2B-SIZE: (a) stop line 2,365, the same rule on about 1,525 planned; (b) keep 2,150. My pick: (a). Due before step 3.
- E2B-GATE: (a) E2-GATE's stand-in (renders and art-director's review for his Brave check) covers E2b too, the zip
  offered for his own check; (b) his own Brave check of E2b's zip before its merge. My pick: (a). Due before the review.
