# shooting-range (lane 3): E5, the shooting range level in the tool. PLAN, for the advisor agent's review
- Goal: by his order of 11 December as his Advisor relays it, "the Shooting Range Map in the level tool": a dedicated playable level with flat lanes, high ground, ledges, cover walls and a window, so he can test aiming and shooting at high ground and ledges the day lane 1's "dummy and the hit" lands (due 22 December). Then lane 3 parks.
- Branch claude/shooting-range-179701351632503 from main 1c17f895 (worktree .gate/range). Last pushed commit: this card's. The board add-on is active. E4c (radial copies) stays not started; its plan half is in 9485433's card.
- Done: nothing built. Next: this plan's review by the advisor agent; then build step 1.
- Open questions for Mustafa: none. Asked of lane 1 on the board: DUMMY-SPAWN (risk 1).

## What he gets (the tool's page; change type: editor logic and UI)
- A "Range" button after "Gym". It opens the range as Gym opens its level: a new history, so no undo step, and it asks first over changes not copied. It needs no table, so it is never off. The status line names the range's parts.
- The range is an ordinary level, saved, copied, opened, checked and played like any other. Play (and Play from here) plays it through the play copy, under the id test-scene, as every level plays (EDITOR_V2 §8). Nothing enters content/.
- Bounds 80 m by 65 m by 20 m (x -40 to 40, z -45 to 20). His start, spawn range_0_start (first by the game's byte order, soldiers.rs:212-215), stands at x 0, z 14, facing the lanes (-z).
- Flat lanes: three street strips 4 m wide from z 12 to -40; targets on the middle one at 10, 20, 30 and 45 m from his start (the SMG's range is 55 m, content/weapons/smg.json).
- High ground, right: a platform 8 m by 8 m and 4 m high, reached by stairs of 16 rises of 0.25 m on 0.5 m treads (his step-up is 0.55 m, content/movement/soldier.json; two rises at once 0.50 m, inside 0.555); a parapet 1 m high on its front edge either side of the stairs' head; two targets on top, behind the parapet and at the back. No ramp: ramps are not walked until lane 1's slopes (27 December).
- Ledges, left: a wall 14 m wide and 6 m high with four shelves 3 m wide, 1.2 m deep and 0.3 m thick on its front, their tops at 1, 2, 3 and 4.5 m, open underneath; a target on each.
- Cover walls, 0.3 m thick: at his start a low one (1 m, under his 1.36 m gun) and a tall one (2.2 m, over his 1.8 m body); mid-field the same pair with a target behind each.
- A window: a wall 6 m wide and 3 m high with an opening 1.2 m wide from 1 m to 2 m up (his gun at 1.36 m, and his eye height of 1.65 m from his walk results of 29 November as EDITOR_V2 §8 cites them, inside it), four boxes; a target behind it.
- 14 spawns (his start and 13 targets; cap 16), about 35 shapes and 3 regions (caps 512 and 64); each spawn's height is the surface under its point, so a soldier placed there stands on the shelf or the platform (soldiers.rs:218).

## Files and symbols
- New packages/editor/src/document/range.ts: `RANGE_ID`, `rangeText()` (the level in the game's canonical text, as gymText makes it), `RANGE_WORDS`, and the numbers the tests read (`RANGE_STAIRS`, `RANGE_WINDOW`, `RANGE_TARGETS`). It imports what gym.ts imports (imports.test.ts holds a document file to document files and the client's map).
- New packages/editor/src/document/range.test.ts. Changed: page/layout.ts (`Layout.range`, the button and its title), page/tool.ts (`range()`, wired as `gym()` is), packages/e2e/tests/editor/page.spec.ts (the bar's 14 buttons, one row kept), tool.spec.ts (the range case), play.spec.ts or tool.spec.ts (the walk up the stairs), docs/EDITOR_V2.md (§8's E5 row and a line by the gym's), docs/status/lane-3.md. Removed: nothing.

## Evidence
- Node: the text reads back through the tool's own reader to the same bytes; every shape, region and spawn inside the tool's rules (rules.ts) and caps; each spawn's height is the surface under it (play-copy.ts's `surfaceAt`) and the start sorts first; every rise at most the build's step-up and two rises at most step-up and allowance (the table read from content/movement/soldier.json); the treads meet each other and the platform's top; the window's opening holds no shape and its sill and top bracket 1.36 m and 1.65 m; the lane targets 10, 20, 30 and 45 m from the start.
- Chromium: Range over the scene unchanged asks nothing; its words; a shelf clicked shows its numbers; Check in game: the game's own loader takes it (the collision tree's depth only the game judges); Play: the play tab's soldier at the start; Play from here on the platform stands him at 4 m; W held from the stairs' foot brings him up to 4 m, grounded (as play.spec.ts:369 drives W); after an edit Range asks first.
- Renders, main against the head, 1536x864 at 1.25 and 1280x720: the bar, the range in both views; the play tab on the range (his start, the platform). Frame times on the range open, three runs. Gate; CI; seconds by his Advisor's lines.

## Risks
1. DUMMY-SPAWN: lane 1's plan stands dummies "each at a spawn point of the map"; which ones is lane 1's and unbuilt. The range's 13 targets follow his start by byte order; if lane 1 picks by test-scene's names, the fix is a rename in data. Asked of lane 1 on the board.
2. The range plays only through the tool's Play; the game's own page keeps test-scene (a map played by name is lane 1's).
3. A 14th button: the page spec holds the bar to one row at 1280 px (under 60 px).
4. Targets at 30 and 45 m may lie past the camera's view without aiming down sights (the camera is lane 1's content).
5. Not LEVEL-B9's tutorial firing range (spawn in a building, a terminal, buying): B9 stays his first level made in the tool by hand; this is a built-in like the gym.

## Review, merge, his veto, size
- Reviewers, one pass, at extra high effort, his A, B and C of 7 December in each prompt: art-director (the range's look in both views and in the play tab, the button; with the renders it stands in for his Brave check), test-engineer. No security-auditor (built-in data, no new input or policy); the advisor agent may add one.
- Risk tier 1; class needs-mustafa (players see the tool's page; EDITOR_V2 is a decision doc); merged by his Advisor under BOARD-LOOP point 4. No file under content/, so no SHA go for content/source/.
- His try after the merge, optional: unzip, serve, Range, Play; walk the lanes, climb the stairs, look through the window.
- Defaults for his veto: a built-in beside Gym, never in content/; the layout and every number above; his start at the lanes' head facing them; targets as spawns; stairs, not ramps.
- Size: planned about 300 counted lines (range.ts 120, its tests 100, tool and layout 20, specs 60); expected 350 to 700 at past ratios (1.18 to 2.30); the stop line is his Advisor's to set (proposed 700).
- Build steps, the gate after each: 1 range.ts and its Node tests; 2 the button, its wiring and the specs; 3 renders, frame times, seconds and docs; then the review pass, one fix pass, the close.
