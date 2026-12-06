# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (the level document, merged as #98), E2 (the page and the
first box, with VERDICT-DOOR), E3 (play from here, on PLAY-TAB), E4 (test pawn, gym, underlay, radial copies). One
change-set at a time, plan first. His start block of 5 December (lane 3) is the instruction. The board add-on is active.

## Branch
claude/editor-e2-17965398531454 (stands in for cs/editor-e2), from main d1bb7bdd (#98, E1), main bdfcd7a4 (#99, 8b-1f:
crates/sim and docs, no manifest) taken in by a merge (ef60cca); in the worktree .gate/e2. The main folder: d03fefa.

## Last pushed commit
This card's commit, on 0bfbf5df (the close's commit; CI running when this card was pushed). a142a6c4 before it is
green on gate, smoke and toolchain: Chromium 75 tests in 9.1 minutes; E2's share 30.2 s of its 60 s (plan 4).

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
- a142a6c4, tests only: tool.spec's cases for a handle's drag, a click's pick, Ramp and T with its undo, the wheel and
  its cap, the middle button, Home; copy and open again in a fresh page (the tail of his E2 Brave line); verdict.spec's
  door in the build (plan 4). Plan 16, after a142a6c4.
- E2-SIZE answered (b): step 6 (the loop, the readout, the measure levels, the leak check) is E2b, after E2, before E3.
- E2-SPLIT answered (a): E2 closes on the page and the plan view, nothing cut, the stop line kept; step 5 (the 3D
  view) joins step 6 in E2b, so his target is measured on both views together. E2b's plan (drafted: plan-e2b.md) gets
  its own estimate and a stop line from E2's measured ratio, and the advisor agent's look.

- The close's commit (0bfbf5df): the 3D view's pane holds one plain line until E2b (a default for his veto; page.spec
  asserts it); STATUS's E2 row as built (with security-auditor's step 1 Lows); REPO_MAP rows; EDITOR_V2 section 8's
  dated split line. Renders before and after (1600 by 900, 1280 by 720) in .gate/renders-e2/close, no console error.

## Next
- The review pass is running on 0bfbf5df (security-auditor, engine-architect, art-director; their reports go to
  .gate/notes/level-tool/review-e2-*.md). Then one fix pass for Critical and High, CI green, the player's files byte
  for byte on the final head's build, the advisor agent's look, the card out, the dev zip named in the READY line with
  the Chromium minutes. Then E2b's plan to the advisor agent.
- three under (a): the editor's three entry, its lockfile block and the scan's allowance merge in E2, one pull request
  before the tool's first direct import (E2b's 3D view); the page loads three at open already, through scene.ts's
  greys. Not reverted (DEP-HOLD, lane 1's files); SCAN-LINES' conditions are judged on that.
- E2's summary under (a): section 8's "plan and 3D views" and his item 6's "measured in E2" move by his Advisor's
  answers (E2-SIZE, E2-SPLIT), not his; the first box with no 3D view is a default for his veto.
- Counted lines (condition 9): 4,745 (code 2,113, tests 2,632). Command: git diff --numstat origin/main -- packages/,
  column 1 summed; tests are files under packages/e2e/ and *.test.ts. Stop line 5,280.

## Carried from E1
ADV-E1-L3 to -L8, TE-E1-FX-L1 and -L2, ADV-E1-FX-L1 to -L3: each in full, with its fate, in E2's STATUS row
(docs/STATUS.md:24, since step 0, 68a7919), which carries them to E2's close (ADV-E1-FX-L3).

## Open questions (with his Advisor; none for Mustafa)
- None open. Answered: E2-SIZE (b); all (a): TOOL-DOOR, VERDICT-DOOR, RATING, MAP-V2-TIES, STATUS-ROOM, CARD-WAIT,
  SCAN-LINES (conditions), E2-GATE (renders and art-director stand in), CHROMIUM-ROOM (16 minutes), E2-FILES (lane 3's
  files), E2-SPLIT (the 3D view to E2b).
