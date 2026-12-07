# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (#98), E2 (#100), E2b (READY waits; its final head
a9a7441ce238028272aedbcd3cfd82cbd1d6fb1d on claude/editor-e2b-179657037028815), E3 (now, the plan step: Play plays the
level on the page; his right-click "Play from here" stands the soldier where he right-clicked; he comes back to where
he was, on PLAY-TAB), E4 (test pawn, gym, underlay, radial copies). One change-set at a time, plan first. His start
block of 5 December (lane 3) is the instruction. The board add-on is active.

## Branch
claude/editor-e3-179663338524296 (stands in for cs/editor-e3), from main 0a76213b (#105), in the worktree .gate/e3.
E3 builds from main after E2b merges: that main is taken in here before the first edit.

## Last pushed commit
This card's commit (the plan step; no source changed).

## Done
- Plan revision 1 (lane 3's notes, plan-e3.md):
  - Play's wiring moves into the page.
  - The plan view's right press opens his menu: one item, "Play from here", and a line naming the point and the height
    he will stand at.
  - The spawn rule: the level's first spawn, by the game's byte order, moves to the point, on the top of what the plan
    view shows there. No new id, so it holds at 16 spawns and with the id "0" (put right in EDITOR_V2:323-324).
  - A ring on the spawn Play starts at.
  - No key ends play: closing the tab does (PLAY-TAB). Escape is listed for his veto.
  - A level the game refuses shows the game's own sentence on the play tab.
  - Size: about 605 planned, about 1,110 expected, stop line 1,220. E3's new Chromium cases: at most 12 s.
- The advisor agent's review of revision 1: running.

## Next
- The advisor agent's verdict, then revision 2 if it asks for one.
- E2b's merge, then the new main taken in here.
- Step 1: the first STATUS commit (E2b's row as merged, then archived, with all it owes) and the spawn rule with its
  Node tests.
- Step 2: the page, its tests and the renders.
- Step 3: the close. E3-GATE is asked before the review pass; the reviewers are engine-architect, test-engineer and
  art-director.

## Open questions (with his Advisor; none for Mustafa)
- SPAWN-EDIT. Section 8's E3 cell names no spawn editing, so E3 is planned without it; until it comes, he cannot move a
  level's spawns by mouse.
  - (a) Its own step after E3 (E3b): place with a Spawn tool, select, move, turn, remove with the last kept, typed x,
    y, z and facing. About 550 planned, stop line about 935.
  - (b) In E4.
  - (c) After version 1.
  - Pick (a).
- E2b: READY waits on the question about the slower CI runner. On a9a7441c the editor's share was 111.37 s against
  its 95 s line, with the same editor code as 455b6f33's 77.06 s.
