# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
His level tool, version 1, by section 8: E1 to E3 and the snap step merged (main 6bf2b80c); E3b, spawns by mouse, READY
at 49249432. Now E4, the test pawn and the metrics gym (LEVEL-B2, B4), on E4-SPLIT (a) as asked; then E4b, the underlay
and radial copies (B6, A7). His block of 5 December and his pastes of 7 December rule. Board add-on active.

## Branch
claude/editor-e4-1796694048206 (for cs/editor-e4), worktree .gate/e4, begun on E3b's head 49249432; main taken in once
E3b merges.

## Last pushed commit
This card's commit. Before it: 62d91091, the card at plan revision 1; 4c2973b8, E4's start card; 49249432, E3b's head.

## Done
- Orientation: section 0's helpers line, section 8's E4 row, the movement table's live numbers, the game's own
  readMovement (packages/client/src/app/content.ts:415) outside the tool's door, the scan (sources.spec.ts:288-293).
- How the sim decides a step and a ledge (body.rs:297, :799; rules.rs:272; movement.rs:189, :298-303; body.rs:27), and
  a probe on the real crates (outside git): steps up to 0.555 m taken, 0.556 m not; ledges up to 3.075 m caught on
  589 of 600 attempts walking and 597 of 600 sprinting, 3.076 m and higher on none.
- E4's plan (.gate/notes/level-tool/plan-e4.md, outside git): the advisor agent's APPROVE on six conditions, no
  Critical or High (plan-e4-review.md). Revision 2 folds in ADV-E4-1 to -6: the gym's pairs 4 m apart, so no walk
  takes him from a piece at a limit onto the one past it; the pawn drawn under the selection's handles; the leak
  check's presses kept off the pawn; three small corrections (plan-e4.md section 11). Swept early on the planned row
  (outside git): the pieces just past never taken from the ground, no walk or sprint across; E4b's draft 0 written.

## Next
- The build in five steps (the door and the table, the gym, the pawn, renders and docs, the close), starting once
  DOOR-MOVEMENT and E4-SPLIT are answered (the advisor agent's condition 4). Idle until then.

## Open questions
- None for Mustafa. With his Advisor on the board: E4-SPLIT, DOOR-MOVEMENT, E4-SECONDS and E4-BRAVE.

### E4-SPLIT
E4 as section 8 cuts it is the pawn, the gym, the underlay and radial copies; its one review pass would want four
seats, where CLAUDE.md allows three (security-auditor for the underlay, which reads a file he chooses).
- (a) Two steps, as E2-SPLIT (a) cut E2: E4, the test pawn and the metrics gym with the movement door; then E4b, the
  image underlay and radial copies at 2 and 4. Each has its own plan, review pass and READY.
- (b) One step, stop line about 2,550 (1.7 times 1,500), and three seats chosen from the four.
- Lane 3's pick: (a). E4 (a) is planned at about 760, not the question's 610 (the table's reading and its tests now
  counted at their own size); expected 1,155 to 1,225; stop line about 1,290.

### DOOR-MOVEMENT
The pawn's size and the gym's numbers come from the bundle's movement table (content/movement/soldier.json), read by
the game's readMovement (content.ts:415), which the tool's door does not export.
- (a) Two names in the tool's door, packages/client/src/app/map-door.ts (E1's, #98): `readMovement` and the `Movement`
  type (`MOVEMENT_FORMAT`, named in the question, is not needed). Lane 3's own door.test.ts pins the list; no other
  file of lane 1's changes. The tool picks the bundle's one movement file as readContent does (content.ts:500-510), a
  copy tied by a Node test against readContent for 0, 1 and 2 tables.
- (b) A new entry `./movement` in the client's exports map (packages/client/package.json, a build file).
- (c) The tool reads the table's text itself: refused by PLAY-ROUTE.
- (d) Lane 1 exports the pick of the one table too, so the tool holds no copy of it.
- Lane 3's pick: (a).

### E4-SECONDS and E4-BRAVE
- E4-SECONDS: E4's two browser cases, about 3 to 5 s raw. (a) As E3B-SECONDS (a): apart from the 101 s share, at most
  8 s at pace, raw in the Chromium total. (b) Inside the share. Pick (a).
- E4-BRAVE: class needs-mustafa (the EDITOR_V2 rows; a tool he works with). (a) As E3B-BRAVE (a): renders and the
  art-director's review stand in for his Brave check, the plan's steps an optional zip try after the merge. (b) His
  Brave check of the zip first. Pick (a).
