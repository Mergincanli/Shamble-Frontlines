# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Build Mustafa's level tool, version 1, as section 8 cuts it: E1 (the level document, its commands, save and open,
in Node), E2 (the page: plan and 3D views, place, select, move and resize boxes and ramps, typed numbers, copy and
open: the first box), E3 (play from here and spawn from here, on PLAY-TAB as he kept it on 5 December), E4 (the test
pawn, the metrics gym, the underlay, radial copies at 2 and 4 slices). One change-set at a time, plan first.
His start block of 5 December (lane 3) is the instruction; the board add-on is active.

## Branch
claude/bold-hawking-l4oysb (the session's branch; stands in for cs/editor-e1, then the next E step), from main
67a3669b (#95, l2-scan-gaps).

## Last pushed commit
(none yet: this card is the first push)

## Done
- Guard check (his item 2): `git merge --ff-only HEAD~1` raised a prompt; he denied it; nothing ran.
- First report sent (model and advisor read from the session's record; branch; main commit; board's first command).
- Status thread started.

## Next
1. Orient for E1: the L1 stub in packages/editor/, the client's exports (canonical-text, scene, start), the map kind's
   rules (crates/content/src/map.rs, json.rs, bundle.rs), the generated map types, the e2e layout and the source
   scan's toolMayName, CI's workspace tests.
2. E1's plan (short): goal, files, symbols, risks, change type and rating, evidence, reviewers, estimate and stop
   line; a foundations section (one line per later feature of his item 5, third line); a performance target with
   numbers (measured in E2); his answers recorded in docs/DECISIONS.md by script (his item 7: ROADS-ROOM,
   VERSION-1, HELPERS-WHEN of 4 December; LANE3 and PLAY-TAB of 5 December, with his five expectation lines);
   STATUS's editor-v2-plan row rewritten (#88 merged 4 December, b422e8be); EDITOR_V2 section 8's table line and
   one dated line in section 6; the first box's date at 3.3 times.
3. The advisor agent reviews the plan; then build, the gate, one review pass, CI, the advisor agent's look, READY.

## Open questions for Mustafa
- none yet
