# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Build Mustafa's level tool, version 1, as section 8 cuts it: E1 (the level document, its commands, save and open,
in Node), E2 (the page: plan and 3D views, place, select, move and resize boxes and ramps, typed numbers, copy and
open: the first box), E3 (play from here and spawn from here, on PLAY-TAB as he kept it on 5 December), E4 (the test
pawn, the metrics gym, the underlay, radial copies at 2 and 4 slices). One change-set at a time, plan first.
His start block of 5 December (lane 3) is the instruction. The board add-on is active.

## Branch
claude/bold-hawking-l4oysb (the session's branch; stands in for cs/editor-e1, then the next E step), from main
67a3669b (#95). Main is now 8e860d6b (#96); taken in at step 7 through a worktree, never rebased.

## Last pushed commit
e3968ab (E1 step 2: the door; gate PASS with --no-smoke; CI runs on the card's commit above it). Step 1, 017fd50:
CI green (gate, toolchain).

## Done
- Guard check (his item 2): `git merge --ff-only HEAD~1` raised a prompt; he denied it; nothing ran.
- First report; orientation; his block saved outside git by script (sha256 9761ad70...e2cd); #88's text saved by
  `gh api .../pulls/88 --jq '.body'` (sha256 261686ec...1e0e).
- E1's plan: revision 1 REVISE (12 text changes); revision 2 APPROVE on 3 conditions, written in
  (.gate/notes/level-tool/plan-e1.md, its review beside it).
- Step 1, 017fd50: DECISIONS gains LANE3, PLAY-TAB, ROADS-ROOM, VERSION-1, HELPERS-WHEN by script; EDITOR_V2's lines by
  script; the words check finds 16 of 16 pieces, two planted one-character changes each exit 1. CI green.
- Step 2, e3968ab: the door, as his Advisor approved it (TOOL-DOOR (a)): packages/client/src/app/map-door.ts and the
  one exports line "./map" in packages/client/package.json (both lane 1's files; named in the summary). Its test lives
  in the tool's own package (packages/editor/src/document/door.test.ts), not the client's, so lane 1's files hold only
  that file and that line (a change from the plan's "client test"). The editor's exports pin holds four entries; a stub
  verdict spec imports the door by its bare name. Local harness 5 of 5. Dependency hold: security-auditor said "yes,
  release it", findings none (.checkpoints/level-tool/dependency-check.md; its notes
  .gate/notes/level-tool/security-auditor-dependency-door.md, with five watch items for the close: open's fixed
  sentences, never an error's text; ids never keys of a plain object nor in a sentence; the writer only on readMap's
  result; the play copy only from the build's content.json; the door stays narrow).

## Next: step 3, rules.ts with its ties and one refused case per rule
- The one rules file (MAP-V2-TIES (a)): a header naming the map.rs, json.rs and bundle.rs items it mirrors and the test
  that ties them (rules.test.ts); lane 1 updates it in the pull request that changes map.rs.
- Entity values are read through the page's own readMap (a one-entity map), so the tool holds no copy of the shape
  reading; a minus zero in a written value turns to 0, as at open.
- Then step 4 (level.ts), 5 (commands, history), 6 (runs, play copy, the full spec), 7 (main in, STATUS, EDITOR_V2,
  REPO_MAP), 8 (the close). Size about 3,200 counted lines, stop line 4,000; first box about 10 to 12 December.
- Reviewers at the close: engine-architect, test-engineer, security-auditor (extra-high effort). Needs his go.
- Local type checks and vitest are denied by the repository's settings: CI is the test run; code is pushed only after
  the previous toolchain run ends.

## Open questions (with his Advisor; none for Mustafa)
- STATUS-ROOM: STATUS is at its 100-line cap and E1 adds a row. (a) my own editor-v2-plan row, rewritten as merged
  (his item 7), moves by script byte for byte to the archive's "In flight", its open Mediums, the collision depth and
  its "To carry" list carried by id in E1's row; (b) lane 1's merged #92 row moves, its open marks carried by id in a
  line that stays (lane 1's lines); (c) STATUS grows to 101 lines. My pick: (a), lane 1's rows untouched.
- Answered: TOOL-DOOR (a), VERDICT-DOOR (a, built by me in E2's plan), RATING (a, second), MAP-V2-TIES (a).
