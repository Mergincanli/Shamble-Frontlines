# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (merged as #98), E2 (merged as #100: the page and the plan
view), E2b (now: E2's late-content gap SA-E2C-1, then the 3D view, the frame loop and its readout, the measure levels
and the leak check, moved from E2 by his Advisor's E2-SIZE (b) and E2-SPLIT (a)), E3 (play from here, on PLAY-TAB), E4
(test pawn, gym, underlay, radial copies). One change-set at a time, plan first. His start block of 5 December (lane 3)
is the instruction. The board add-on is active.

## Branch
claude/editor-e2b-179657037028815 (stands in for cs/editor-e2b), from main e5d8d321 (#100, squashed at exactly E2's
final head f5786196; the two trees are equal), in the worktree .gate/e2b.

## Last pushed commit
This card's commit, on main e5d8d321.

## Done
- E2's close: READY on f5786196 (CI green there, Chromium 76 tests in 9.5 minutes, E2's share 30.7 s of its 60 s); the
  advisor agent's final look APPROVE, its Lows ADV-E2-L5 to -L8; merged as #100 by his Advisor under BOARD-LOOP point 4,
  not on his go.
- E2b's plan, revision 2: the advisor agent's APPROVE on 10 conditions (5 Medium, 5 Low), each written in (C1 to C10).
  The plan and the review are in the lane's notes (.gate/notes/level-tool/, outside git); their points are below.

## Next
- Step 1: SA-E2C-1's fix in page/tool.ts: with a level open, the content's late `take` keeps it (`built` decided as the
  early branch decides it, a copy; Check in game on; the status line kept) and `missing` replaces nothing and says a
  new sentence, `NO_CONTENT_KEPT`. Two page.spec cases (the content held, then released or aborted), shown red on E2's
  code first. EA-E2-2: `nextId` into document/ids.ts, `ToolName` into view/plan.ts, imports.test.ts's two direction rules
  (document/ names only document/ and the client's map and canonical text; view/ names no page/ file), each with a red
  plant and an allowed plant. ADV-E2-L1's hardening.test.ts case. REPO_MAP:160. The first STATUS commit: E2's row
  rewritten as merged (BOARD-LOOP point 4, not his go; his items 6 and 8 named; the batch depth of 8 among the defaults;
  E2's Chromium share checked against CI's log), then moved to the archive; E2b's row with every id open in E2's row,
  lane 1's carries (SA-E2-1, SA-E2-3's map-door.ts half, SA-E2-5, SA-E2-7 (c), EA-E2-1, EA-E1-F9, TE-E1-ID), ADV-E2-L4
  closed by his Advisor, ADV-E2-L5 to -L8.
- Step 2: the 3D view (five instanced batches, the slot table, greys, outline, orbit, click select; Node tests).
- Step 3: one frame loop for both views, the readout (p50, p95, draw calls, the commit name, proven against the player
  page's data-commit), `#measure` and `#measure-2048`, the leak check whole; renders.
- Step 4: the close (STATUS and REPO_MAP lines, the review pass: graphics-engineer, perf-auditor, art-director; the
  card out, the zip, READY).
- Size: about 1,385 counted lines planned, about 1,525 with the conditions; at E2's measured 1.41, about 2,150
  expected. Stop line 2,150 until E2B-SIZE is answered. Chromium: E2's and E2b's tests within the 60 s E2 was given.

## Open questions (with his Advisor; none for Mustafa)
- E2B-SIZE: the conditions bring the expected size to the stop line itself. (a) 2,365, the same rule on about 1,525
  planned; (b) keep 2,150. My pick: (a).
- E2B-GATE: E2-GATE (a)'s stand-in (renders and art-director's review for his Brave check) was given for E2 alone.
  (a) it covers E2b too, the zip offered for his own check; (b) his own Brave check of E2b's zip before its merge.
  My pick: (a).
