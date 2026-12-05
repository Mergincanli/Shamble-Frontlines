# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Build Mustafa's level tool, version 1, as section 8 cuts it: E1 (the level document, its commands, save and open,
in Node), E2 (the page: plan and 3D views, place, select, move and resize boxes and ramps, typed numbers, copy and
open: the first box), E3 (play from here and spawn from here, on PLAY-TAB as he kept it on 5 December), E4 (the test
pawn, the metrics gym, the underlay, radial copies at 2 and 4 slices). One change-set at a time, plan first.
His start block of 5 December (lane 3) is the instruction. The board add-on is active.

## Branch
claude/bold-hawking-l4oysb (the session's branch; stands in for cs/editor-e1, then the next E step), from main
67a3669b (#95, l2-scan-gaps). Main is now 8e860d6b (#96); merged in before E1's docs step, never rebased.

## Last pushed commit
76923be (the card, orientation done); this push carries the card at plan revision 1.

## Done
- Guard check (his item 2): `git merge --ff-only HEAD~1` raised a prompt; he denied it; nothing ran.
- First report sent; orientation; his block saved outside git by script (7,758 bytes, sha256 9761ad70...e2cd).
- E1's plan, revision 1, written at .gate/notes/level-tool/plan-e1.md (outside git); the advisor agent reviews it now.

## Next: the advisor agent's verdict on E1's plan, then the build (steps of plan section 9)
- The document is the map file itself, opened by the game page's own readMap (any text of the map's shape opens, a
  rule-breaking one too), saved by the one canonical writer with format and version through the door.
- Commands as data (add, remove, change by whole value, bounds, name, batch), checked before any change; undo and
  redo replay stored inverses and never re-check; change records per entity; history of 1,000 with a saved marker;
  whole millimetres and centimetres; no minus zero.
- Tests: Node (each command, three seeded runs: 1,000 byte-identical with each cap reached, 1,100 past the history
  limit, one from a rule-breaking level; open and save; CD-9; ties to map.rs, json.rs, bundle.rs and the schema) and
  Chromium (run A's 1,000 results each taken by the players' Wasm; a planted break refused with the loader's words).
- Local type checks and vitest are denied by the repository's settings (npx, npm run, npm test): CI is the test
  run; a Node harness under .gate/ checks logic before each push. No setting changes.
- Size about 2,900 counted lines, stop line 4,000; rating second; first box about 10 to 12 December.
- Docs (his item 7): DECISIONS by script (LANE3, PLAY-TAB; ROADS-ROOM, VERSION-1, HELPERS-WHEN); STATUS's
  editor-v2-plan row as merged and E1's row, #92's row moved to the archive; EDITOR_V2 section 8 table lines, section
  6's dated line, the first-box date; REPO_MAP.
- Reviewers at the close: engine-architect, test-engineer, security-auditor. Merge class: needs his go.

## Open questions (with his Advisor; none for Mustafa)
- TOOL-DOOR (who adds the client door @shamble/client/map), VERDICT-DOOR (E2), RATING (E1 second), MAP-V2-TIES.
