# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
His level tool, version 1, by section 8: E1 to E3 merged (E3 as #110, main 411d6007). Now the snap step's close: his
two snap notes of 7 December, a snap step he types and a snap toggle that starts on. Then E3b (spawn editing), E4. His
start block of 5 December and his pastes of 7 December rule. Board add-on active.

## Branch
claude/editor-snap-17966643424783 (for cs/editor-snap), worktree .gate/snap, begun on E3's head af28b4ea (SNAP-PLACE
(b)); main 411d6007 (#110) in as ee57598e, by script (plan-snap §11, ADV-SNAP3-1).

## Last pushed commit
This card's commit (the PR text; STATUS's row at the close), then the card-out commit, the final head. Before them:
ee57598e (main in), bded5756 and 493f1a8f (the fix pass), ff7906e7, 1a0def30 (the build), 2061e2be.

## Done
- Plan revisions 2 and 3, the build, renders, the review pass, the one fix pass, main 411d6007 in. SNAP-SECONDS (a) and
  SNAP-BRAVE (a) answered by his Advisor.

## Next
- The card-out commit (CI runs on it); the advisor agent's look at it; READY with both runs' figures. Then E3b's plan
  (spawn editing), its build begun on the snap's head once the snap is READY, and its row in EDITOR_V2 section 8.

## Open questions
- None for Mustafa. None open with his Advisor.

## PR text (paste-ready, 12 lines)
# editor-snap: DONE, a snap step he types and a snap toggle that starts on (2026-12-07, branch claude/editor-snap-17966643424783; head: the commit after this card's, which takes the card out of the tree, its full id in the READY line)
- **What changed and why:** his two snap notes of 7 December (E2-DEFAULTS in `docs/DECISIONS.md`, his item 2; his Advisor's SNAP-PLACE (b): its own step after E3). The bar gains a checkbox, Snap, ticked when the page opens: off, the plan view draws, moves and resizes to the document's millimetre; G turns it on or off; Alt held during a drag does the other of the two. Beside it a box for a step he types, 0.001 to 10 m with a point or a comma, held to the millimetre (Enter or leaving the box takes it; Escape, or a text that is no step, puts back the step in use, the status line saying why), and a list of the presets that reads "Presets" ([ and ] go from any step to the nearest preset; the list's own keys step from the step in use). The grid follows the step either way. The page's setting, never the level's: not saved, no undo entry. Symbols against plan §3: `page/snap.ts` (`SNAP_STEPS`, moved from layout.ts; `readStep`, `stepNear`, `STEP_RANGE`); plan-math's `NO_SNAP_STEP` (plan.ts's `ALT_STEP`, moved and named) and `stepFor`; `PlanHost.snaps`; the "snap" key action; `metres` exported from inspector.ts; removed: tool.ts's `snapAt`. Against main 411d6007 only the tool's two folders and the docs differ.
- **Plan and approval:** plan-snap revision 2, the advisor agent's APPROVE on 11 conditions; revision 3 on E3's head, APPROVE on 7 (ADV-SNAP3-1 to -7); every condition written in before any source commit. The advisor agent's look at the final head is the READY line's.
- **Evidence:** the gate PASS at each step and on the merge (`node tools/gate.mjs --no-smoke`; 5a by CI's smoke); Node 266 of 266 in 28 files; type checks clean; the editor's browser cases 37 of 37 on the fix pass's build. Two faults planted in a copy of the build, each caught where the plan says (the bar writing over a step being typed; the drag's step ignoring the toggle). Renders before (E3's build) and after, at 1600 by 900 and 1280 by 720 (20, local, in `.gate/renders-snap/`): the bar 41 px tall, as before. CI green (gate, smoke, toolchain) on 1a0def30; on 493f1a8f and on the final head, the READY line's. Seconds at E3-RATIO's pace by SNAP-SECONDS (a) (lines: the editor's share 101 s, the Chromium total 12.5 minutes at pace; his 16 minutes raw): 1a0def30, pace 1.010, share 88.40 s at pace, total 10.2 minutes raw. Size: 452 lines added under packages/ against af28b4ea, and so against main (the build 416: code 171, Node tests 106, browser specs 139; the fix pass's own lines in it), of the 565 stop line.
- **Review** (engine-architect, art-director, test-engineer, extra-high effort, on af28b4ea..1a0def30, his A, B and C of 7 December in each prompt word for word): each APPROVE with fixes; no Critical, no High. The one Medium, found by two (AD-SNAP-1, EA-SNAP-1: the preset list's own keys picked by place from "Presets", so ArrowDown from 0.1 gave 0.01), fixed in the one fix pass, 493f1a8f, 12 lines under his SMALL-FIX: the list's keys step from the step in use, preset by preset (one, three for PageDown and PageUp, to the end for End and Home); its case red on 1a0def30's build. Test-engineer's gaps closed with it: the label beside the cursor read before the release (TE-SNAP-1; a copy of the build whose label ignores Alt fails there), the grid with Snap off (TE-SNAP-2), no undo entry (TE-SNAP-3). No Medium is left for a status line. No security seat (the step names no package), so no security finding.
- **Defaults for his veto:** G for the toggle; Alt held does the other; the grid follows the step either way; 0.001 to 10 m; a typed step rounded to the millimetre without a word (0.0125 becomes 0.013); [ and ] from a typed step go to the nearest preset; the list's keys as above; Enter takes the step and gives the keys back to the plan view; Escape puts it back; leaving the box takes it; the focus stays in the list after a pick; the page opens with Snap on at 0.5 m (not kept across a reload); at 0.01 m the grid's step lines are too close to draw; at 1280 by 720 Play's longest sentence is cut (whole from about 1340 px wide; art-director: the bar's gap from 16 to 10 px brings 1366 back); the titles and the sentence.
- **Lows, not carried** (his B: no id, no status line; their last mention): engine-architect: the millimetre written in four places (plan-math.ts:62, snap.ts:13 and :17, layout.ts:96); snap.ts takes `metres` from inspector.ts, a DOM file; plan-math.test.ts:92's title says "Alt's millimetre"; Home and PageUp gave no step from "Presets" (fixed with the Medium). art-director: heights differ (the box 25.6 px, the list 21 px, the buttons 27.6 px); the checkbox's focus ring nearly touches the S; the open list highlights "Presets"; the label's tooltip wording. test-engineer: the `]` pass adds nothing; keys.test's stand-in has no select or text area; readStep's top edge untested (10.0004 taken, 10.0005 refused); "Presets" checked only by its value.
- **Risks and not verified:** not tried in Brave (his Advisor's SNAP-BRAVE (a): the renders and art-director's review stand in, BOARD-LOOP point 4); the tool's browser cases run in Chromium only; on a Mac a closed list's arrows open it, where here they step (he is on Windows); no vitest or type check through the package's own scripts here (stand-in runners; CI runs both).
## Decisions needed
none
## For Mustafa
1. Nothing before the merge (SNAP-BRAVE (a)). 2. After the merge, when he wants, an optional try with the zip lane 3 sends then: unzip it, run `node serve.mjs` in its folder, open editor.html at the address printed. 1. Untick Snap, press B, draw a box with its corners between grid lines: Box is pressed at once; the corners land where the mouse let go, to the millimetre. 2. Press G and draw a box: Snap is ticked again; the box's numbers are on 0.5 steps. 3. Draw a box and hold Alt while you let go: that corner lands to the millimetre. 4. Type 0.01 in the step box, press Enter, draw a box: its numbers on 0.01 steps; B and G work right after Enter. 5. Pick 0.1 in Presets: the step box reads 0.1 and the list reads "Presets" again. A step that fails goes to his Advisor's chat.
