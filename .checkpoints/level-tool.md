# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Build Mustafa's level tool, version 1, as section 8 cuts it: E1 (the level document, its commands, save and open,
in Node), E2 (the page: plan and 3D views, place, select, move and resize boxes and ramps, typed numbers, copy and
open: the first box), E3 (play from here and spawn from here, on PLAY-TAB as he kept it on 5 December), E4 (the test
pawn, the metrics gym, the underlay, radial copies at 2 and 4 slices). One change-set at a time, plan first.
His start block of 5 December (lane 3) is the instruction. The board add-on is active.

## Branch
claude/bold-hawking-l4oysb (the session's branch; stands in for cs/editor-e1, then the next E step), from main
67a3669b (#95). Main is now 8e860d6b (#96); merged in where it moved a file E1 edits, never rebased.

## Last pushed commit
017fd50 (E1 step 1: the docs lines; gate PASS with --no-smoke; CI running on it).

## Done
- Guard check (his item 2): `git merge --ff-only HEAD~1` raised a prompt; he denied it; nothing ran.
- First report; orientation; his block saved outside git by script (sha256 9761ad70...e2cd); #88's text saved by
  `gh api .../pulls/88 --jq '.body'` (sha256 261686ec...1e0e).
- E1's plan revision 1: the advisor agent said REVISE (12 changes to the text, no new design; its verdict at
  .gate/notes/level-tool/plan-e1-review.md). Revision 2: APPROVE on 3 conditions (main in through a worktree;
  section 0's rule names his 4 December answer; STATUS keeps carriers, open ids and #88's merge), written in.
- Step 1, 017fd50: DECISIONS gains LANE3, PLAY-TAB, ROADS-ROOM, VERSION-1, HELPERS-WHEN by script
  (.gate/level-tool-decisions.mjs); EDITOR_V2's lines by script (.gate/level-tool-editor-v2.mjs); the words check
  (.gate/level-tool-words-check.mjs) finds 16 of 16 pieces, two planted one-character changes each exit 1.
  The gate's smoke cannot start this container's browser: gate run with --no-smoke, CI's smoke is the run.

## Next: step 2, the door, once TOOL-DOOR is answered (every code step waits on it)
- Revision 2's main points: no `name` command (built for later); open's six cases each named and tested (over 1 MiB in
  UTF-8 bytes, not JSON, not the map's shape, ids repeated: refused; minus zero: turned to 0; text not in the game's
  form: opens, and saving rewrites it); regions at least 1 cm thick; the seeded run counts its tries per forbidden thing
  and fails on 0; one refused case per rule; the collision tree's depth named as the one refusal the tool does not hold.
- Chromium: one Worker, Wasm once, each Sim freed, copies sent in batches, four tests of 250 under 90 s each.
- Machines per his REF-MACHINES: the laptop on "Power saving" is a rough check, reported only; his eyes judge smooth.
- Close order: review pass, fix pass, card out of the tree, CI green on that head, the advisor agent's look, READY.
- No document code before the door is on the branch (TOOL-DOOR (a)) or on main; local type checks and vitest are
  denied by the repository's settings, so CI is the test run; code pushed only after the previous CI run ends.
- Size about 3,200 counted lines, stop line 4,000; rating second; first box about 10 to 12 December.
- Reviewers at the close: engine-architect, test-engineer, security-auditor (extra-high effort). Needs his go.

## Open questions (with his Advisor; none for Mustafa)
- TOOL-DOOR (who adds the client door @shamble/client/map: blocks every code step), VERDICT-DOOR (E2), RATING (E1
  second), MAP-V2-TIES (must be answered before E1's close).
- STATUS-ROOM: STATUS is at its 100-line cap and E1 adds a row. (a) my own editor-v2-plan row, rewritten as merged
  (his item 7), moves by script byte for byte to the archive's "In flight", its open Mediums, the collision depth and
  its "To carry" list carried by id in E1's row; (b) lane 1's merged #92 row moves, its open marks carried by id in a
  line that stays (lane 1's lines); (c) STATUS grows to 101 lines. My pick: (a), lane 1's rows untouched.
