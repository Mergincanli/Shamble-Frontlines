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
c66857cb (step 2, the 3D view), then this card's commit. CI on c66857cb: running at the push (share.py on its Chromium
log; the editor's 60 s share is the stop). CI on cb7aeba6 (step 1) was green: run 47669178734, Chromium 78 passed in
9.1 minutes, the editor's share 30.86 s.

## Done
- E2b's plan, revision 2: the advisor agent's APPROVE on 10 conditions (C1 to C10); plan and review in the lane's notes
  (.gate/notes/level-tool/, outside git).
- Step 1 (b3c1aad5, cb7aeba6): SA-E2C-1's fix and its two page.spec cases; EA-E2-2's direction rules with plants;
  ADV-E2-L1's case; REPO_MAP rows; E2's row archived as merged, E2b's row in STATUS.
- Step 2 (c66857cb): view/scene3d.ts (Level3D, the objects, Node-tested; Scene3D, the renderer, orbit, click select),
  view/slots.ts (SlotTable), view/orbit.ts (Orbit); the pane a canvas (layout.ts, tool.css), tool.ts shows every change
  and selection in the 3D view and draws it at most once a frame; page.spec's pane check; REPO_MAP rows. Node: 208 of
  208 on the stand-in runner (scene3d 10, slots 4, orbit 5); 26 planted breaks, each red; type check, gate (--no-smoke),
  markup scan and repo map clean. Scratch Chromium probe on a local development build: three fell back to WebGL 2 (a
  warning), the view draws the test scene, aimed clicks select six shapes and bare ground the bounds, a box drawn in the
  plan view shows outlined in 3D, undo takes it back, no console error.
- C1-AMEND (the advisor agent, 2026-12-06, APPROVE WITH CHANGES; .gate/notes/level-tool/c1-crossing-ruling.md): three
  0.187.0 binds our batches per object at any size (Instance.js:204-216, :332-369), so condition 1's crossing does not
  exist. In its place: (a) the Node path check, in scene3d.test.ts's first case (done); (b) step 3's growth check through
  the hook, attributesSize +77,824 bytes on the T and every other count unchanged, constants written before any run; the
  limit printed only. Posted to his Advisor as a plan change; no question needed. ADV-E2B-C1-1 (Medium, one STATUS line)
  and ADV-E2B-C1-2 (Low) go into step 4's STATUS commit, with the condition as ruled (STATUS.md:24 quotes the old one).
- Counted lines (added under packages/ against main): 1,448 (code 731, tests 717); step 2 alone about 1,140.

## Next
- Step 3: one frame loop for both views (PlanView.frame(), PlanHost.wake()), the readout (p50, p95, draw calls, the
  commit name proven against the player page's data-commit: C4), `#measure` and `#measure-2048`, the `__shambleViews`
  hook under __SHAMBLE_DEVTOOLS__, `ToolPage.measure(text)`, tool.spec: the commit name, a click in 3D selects, a box
  moved 50 m and selected there in 3D, the leak check whole (condition 2; condition 1 as C1-AMEND rules it); renders.
- Step 4: the close (STATUS and REPO_MAP lines, main taken in, the review pass: graphics-engineer, perf-auditor,
  art-director; the card out, the dev zip with its sha256 in the READY line, per E2B-GATE (a)). The summary writes
  "security-auditor's findings left open" (ADV-E2-L6) and step 0 reads the readout's corner (ADV-E2-L7).
- Size: step 3 projects at about 680 to 750 more, so about 2,150 to 2,200 before the review pass. The stop line stays
  2,150 until he answers E2B-SIZE; at 2,150 I stop and post the count and what is left, and cut no test.

## Open questions (with his Advisor; none for Mustafa)
- E2B-SIZE: with Mustafa through his Advisor (his card STOP-LINES); build under 2,150 meanwhile.
- Answered: E2B-GATE (a), renders and art-director's review stand in for his Brave check; the zip and its sha256 named.
