# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Build Mustafa's level tool, version 1, as section 8 cuts it: E1 (the level document, its commands, save and open,
in Node), E2 (the page: plan and 3D views, place, select, move and resize boxes and ramps, typed numbers, copy and
open: the first box), E3 (play from here and spawn from here, on PLAY-TAB as he kept it on 5 December), E4 (the test
pawn, the metrics gym, the underlay, radial copies at 2 and 4 slices). One change-set at a time, plan first.
His start block of 5 December (lane 3) is the instruction. The board add-on is active.

## Branch
claude/bold-hawking-l4oysb (the session's branch; stands in for cs/editor-e1, then the next E step), from main
67a3669b (#95, l2-scan-gaps).

## Last pushed commit
64606c8 (the card at the start)

## Done
- Guard check (his item 2): `git merge --ff-only HEAD~1` raised a prompt; he denied it; nothing ran.
- First report sent (model and advisor read from the session's record and the /advisor line; branch; main commit).
- Orientation for E1; his block of 5 December saved outside git by script from the session's transcript (without
  the board add-on): 7,758 bytes, sha256 9761ad708a3bab74554cdfeb92eead856a886e4faee1b4ca7954544d0739e2cd.

## Next: E1's plan (draft at .gate/notes/level-tool/plan-e1.md, outside git), then the advisor agent's review
- The document is the map file itself (shamble-map, its version taken through a door, never a literal), opened by
  the game page's own readMap, saved by the game's canonical writer. Any text of the map's shape opens, also one
  that breaks a rule (no work lost); the rules' verdict is the loader's.
- Commands as data: add, remove, change (by list and id), bounds, level id, batch; checked before any change
  (atomic); undo and redo replay stored data and never re-check; change records per entity for E2's views; history
  of 1,000 with a saved marker; whole millimetres and centimetres in the arithmetic, no minus zero.
- Doors outside lane 3's files: a narrow client door to readMap and the map's words and types (TOOL-DOOR); for E2, a
  door to the loader's verdict (VERDICT-DOOR). Both asked; the manifest line is its own first step, under the
  dependency hold with security-auditor's check.
- Tests: Node (each command, 1,000 seeded commands byte-identical with each limit reached, open and save, the
  prototype rule, ties to map.rs and the schema) and Chromium (each seeded result taken by the players' Wasm; a
  planted rule-breaking level refused with the loader's own sentence).
- Docs lines (his item 7): DECISIONS by script from the saved block and #88's text; STATUS's editor-v2-plan row
  rewritten (merged b422e8be, 18:02:38 UTC by git; his block says 19:01) and E1's row, a merged row moved to the
  archive by script to keep 100 lines; EDITOR_V2 section 8's table line and a dated line in section 6.
- Foundations section and a performance target with numbers, measured in E2. Reviewers at the close:
  engine-architect, test-engineer, security-auditor. Merge class: needs his go (decision docs).

## Open questions for Mustafa
- none (questions go to his Advisor)
