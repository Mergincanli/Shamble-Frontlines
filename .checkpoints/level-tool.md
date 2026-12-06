# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (the level document, merged as #98), E2 (the page and the
first box, with VERDICT-DOOR), E3 (play from here, on PLAY-TAB), E4 (test pawn, gym, underlay, radial copies). One
change-set at a time, plan first. His start block of 5 December (lane 3) is the instruction. The board add-on is active.

## Branch
claude/editor-e2-17965398531454 (stands in for cs/editor-e2), from main d1bb7bdd (#98, E1), main bdfcd7a4 (#99, 8b-1f:
crates/sim and docs, no manifest) taken in by a merge (ef60cca); in the worktree .gate/e2. The main folder: d03fefa.

## Last pushed commit
This card's commit, on 301e9e3b (step 4: the plan view). CI on 301e9e3b: gate and smoke green, toolchain still running
when this card was pushed. 0960217b (step 3's two fixes) is green on all three.

## Done
- E1 merged as #98 (d1bb7bdd); ADV98-M1 is one line in E2's row. E2's plan (.gate/notes/level-tool/plan-e2.md):
  revision 2 APPROVE on 9 conditions; section 16 dates each amendment, step 4's included.
- Steps 0 to 3 (68a7919; e6f8006, 82ab0a8; 4489fd8, ef60cca, 707d94c; 84a649ba, 0960217b): the docs owed from #98; the
  door, the scan's two lines, three 0.187.0 (DEP-HOLD released for the three hashes; security-auditor APPROVE on C1 to
  C3; SA-E2-1 and -7 (c) open); the document's hardening, C2 through the hook; the page, with C1's echo case. One local
  dev build ran before the hold's answer, against its words (plan 16 (6)). Local runner runs are scratch, not evidence.
- Step 4 (301e9e3b): the plan view (plan-math.ts, drag.ts, plan.ts): draw, pick, move, resize by eight handles, snap
  (Alt to the millimetre), pan, zoom, Home, T, the label, Escape's drop; tool.spec's first case (draw, move, a typed
  width, undo, redo, Escape). Its defaults for his veto and the build's sizes: plan 16, after step 4.
- E2-SIZE answered (b): step 6 (the loop, the readout, the measure levels, the leak check) is E2b, after E2, before E3.

## Next
- Read 301e9e3b's toolchain. Step 5 waits for E2-SPLIT (below).
- If (a), E2 still holds: tool.spec's other plan view cases (a resize by a handle, a ramp and T, the wheel, the middle
  button, a click on a shape and on nothing, Home); copy and open again of a box drawn by the mouse, its numbers back
  (the tail of his E2 Brave line); the door in the build (plan 4: its fixed sentences in editor-assets/, in no player
  file); the 3D view's pane, empty until E2b (a default for his veto). Then step 7: STATUS, REPO_MAP, a dated line in
  EDITOR_V2 section 8 for the split, main taken in, renders (1600 by 900 and 1280 by 720), the player's files byte for
  byte, the review pass (security-auditor, engine-architect, art-director), the dev zip, READY with the Chromium
  minutes. Then E2b's plan (plan-e2's steps 5 and 6, its own estimate and stop line) for the advisor agent.
- three under (a): the editor's three entry, its lockfile block and the scan's allowance merge in E2, one pull request
  before the tool's first direct import (E2b's 3D view); the page loads three at open already, through scene.ts's
  greys. Not reverted (DEP-HOLD, lane 1's files); SCAN-LINES' conditions are judged on that.
- E2's summary under (a): section 8's "plan and 3D views" and his item 6's "measured in E2" move by his Advisor's
  answers (E2-SIZE, E2-SPLIT), not his; the first box with no 3D view is a default for his veto.
- Counted lines (condition 9): 4,488 (code 2,095, tests 2,393). Command: git diff --numstat origin/main -- packages/,
  column 1 summed; tests are files under packages/e2e/ and *.test.ts. Stop line 5,280.

## Carried from E1
ADV-E1-L3 to -L8, TE-E1-FX-L1 and -L2, ADV-E1-FX-L1 to -L3: each in full, with its fate, in E2's STATUS row
(docs/STATUS.md:24, since step 0, 68a7919), which carries them to E2's close (ADV-E1-FX-L3).

## Open questions (with his Advisor; none for Mustafa)
- E2-SPLIT (asked): E2 is at 4,488 counted lines after step 4; step 5 (the 3D view, 820 planned) at 1.0 to 1.3 times
  ends E2 near 5,310 to 5,560, past 5,280. (a) E2 closes on the page and the plan view with the cases above, about
  4,900 with step 7; step 5 joins step 6 in E2b, about 1,300 planned, 1,700 at 1.3; (b) a stop line of about 6,000 for
  E2 with step 5: his call while STOP-LINES is open; (c) step 5 trimmed to fit, which cuts planned parts. My pick (a):
  no stop line moves and nothing is cut, and he places the first box sooner (his E2 Brave line needs no 3D view).
- Answered: E2-SIZE (b); all (a): TOOL-DOOR, VERDICT-DOOR, RATING, MAP-V2-TIES, STATUS-ROOM, CARD-WAIT, SCAN-LINES
  (conditions), E2-GATE (renders and art-director stand in), CHROMIUM-ROOM (16 minutes), E2-FILES (lane 3's files).
