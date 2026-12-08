# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
His level tool, version 1, by section 8: E1 to E3 and the snap step merged (main 6bf2b80c); E3b, spawns by mouse, READY
at 49249432. Now E4: the test pawn, the metrics gym, the image underlay and radial copies at 2 and 4 slices (his
LEVEL-B2, B4, B6 and A7; section 8's row: 1,500 planned, 2,250 to 3,000 expected). His start block of 5 December and his
pastes of 7 December rule. Board add-on active.

## Branch
claude/editor-e4-1796694048206 (for cs/editor-e4), worktree .gate/e4, begun on E3b's head 49249432; main taken in once
E3b merges.

## Last pushed commit
This card's commit, E4's start. Before it: 49249432, E3b's final head.

## Done
- Orientation: section 0's helpers line and section 8's E4 row; the movement table's live numbers; the game's own
  readMovement (packages/client/src/app/content.ts:415) outside the tool's door; the door's place in the client's
  exports map and the source scan's rule (packages/e2e/tests/node/sources.spec.ts:288-293).

## Next
- E4's plan (.gate/notes/level-tool/plan-e4.md, outside git), on his Advisor's answers below; then the advisor agent's
  plan review; then the build.

## Open questions
- None for Mustafa. With his Advisor on the board: E4-SPLIT and DOOR-MOVEMENT.

### E4-SPLIT
E4 as section 8 cuts it counts about 1,320 lines planned by lane 3's first estimate: the test pawn about 290, the metrics
gym about 300, the movement door about 20, the underlay about 340, radial copies about 370. At E3b's measured 1.52
(836 of about 550) that is 2,000 to 2,250 expected. Its one review pass would want four seats, where CLAUDE.md allows
three: engine-architect (the door), test-engineer, art-director (the pawn's and the underlay's look) and
security-auditor (the underlay reads and decodes a file he chooses).
- (a) Two steps, as E2-SPLIT (a) cut E2: E4, the test pawn and the metrics gym with the movement door (about 610
  planned); then E4b, the image underlay and radial copies at 2 and 4 (about 710 planned). Each has its own plan,
  review pass and READY, and the two together are section 8's row.
- (b) One step, stop line about 2,550 (1.7 times 1,500), and three seats chosen from the four.
- Lane 3's pick: (a).

### DOOR-MOVEMENT
The pawn's size and the gym's numbers come from the movement table the page is built with (content/movement/soldier.json,
in the bundle): body_radius_m 0.4, body_height_m 1.8, step_up_m 0.55 with step_allowance_m 0.005, jump_reach_m 3.071,
snap_down_m 0.2. The page reads it with readMovement (content.ts:415), which the tool's door does not export.
- (a) Two lines in the tool's door, packages/client/src/app/map-door.ts (E1's, #98): `readMovement` and
  `MOVEMENT_FORMAT` from ./content.ts, and the `Movement` type. The source scan needs no change: the door is already
  an entry of the client's exports map (sources.spec.ts:288-293).
- (b) A new entry `./movement` in the client's exports map (packages/client/package.json, a build file).
- (c) The tool reads the table's text itself: refused by PLAY-ROUTE (no copied reading).
- Lane 3's pick: (a). The door lies outside lane 3's folders (his start block, item 8): asked first, its lines named in
  the summary.
