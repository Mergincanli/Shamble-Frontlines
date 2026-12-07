# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (#98), E2 (#100), E2b (#106, merged as ddf117cf), E3 (now:
Play plays the level on the page; his right-click "Play from here" stands the soldier where he right-clicked; he comes
back to where he was, on PLAY-TAB), then spawn editing as its own step (his SPAWN-EDIT (a) of 7 December), E4 (test
pawn, gym, underlay, radial copies). One change-set at a time, plan first. His start block of 5 December (lane 3) and
his paste of 7 December are the instructions. The board add-on is active.

## Branch
claude/editor-e3-179663338524296 (for cs/editor-e3), worktree .gate/e3; main ddf117cf (#106) taken in as ef9b4541.

## Last pushed commit
This card's commit (E3 step 1: the spawn rule with its Node tests). Before it: c5f60465 (the card), 7c9d9fd1 (E3's
first docs commit).

## Done
- E2b merged: #106 squashed at exactly a9a7441c (main ddf117cf, trees equal).
- E3's plan: revision 1 approved by the advisor agent on 10 conditions; revision 2 (lane 3's notes, plan-e3.md) writes
  each in (its §13). The pin (C10): the nine pinned trees and files equal on E3's base.
- E3's first docs commit (7c9d9fd1), by one script, each quote checked against his saved paste: STATUS (E2b's row as
  merged, archived byte for byte; E3's row; line 3), DECISIONS (E2-DEFAULTS and EDITOR-POINTER with their questions,
  word for word), EDITOR_V2 section 7's dated line on Shamble VFX's own repository.
- Step 1 (this commit): `firstSpawn`, `surfaceAt`, `playFrom` and `NOT_HERE` in document/play-copy.ts, 10 new Node
  tests in play-copy.test.ts. Vitest: 26 files, 252 tests pass. 10 hand mutants each caught (first spawn by list place
  or locale order, a -x ramp read as +x, the ground at 0, edges left out, the last shape winning, rounding to nearest,
  no give, the point not held to the millimetre, no spawn refused). Type checks clean but CI's economy-scene module (a
  build product absent here). Gate PASS (smoke skipped; CI runs it).
  - Two rules beyond the plan's text, for the summary: a level with no spawn (only an opened level) goes as it is, for
    the game's start to say why it will not play; a ramp of no length along its rise (map.rs refuses it as thin; only
    an opened level holds one) gives its top, so the copy holds numbers and the loader names the ramp (the case
    failed first: NaN).
  - Count so far (lines added): code 69, Node 154, specs 0: 223 of about 655 planned.

## Next
- His item 2: the snap plan (a step he types; a Snap checkbox that starts on, G to toggle, Alt held doing the other) has
  the advisor agent's APPROVE on 11 conditions, written into revision 2 (lane 3's notes, plan-snap.md). It waits for
  his Advisor's placement and stop line (SNAP-PLACE, below); no snap line before that.
- Step 2: the page (Play wiring, menu, ring, words, specs, renders). Step 3: the close (E3-GATE before the review pass;
  engine-architect, test-engineer, art-director).
- The plan's notes to write in before step 2: the menu's layer closes on a left or middle press and handles the right
  button in its own contextmenu; an off item refuses its click (case B asserts no new tab); EA-E2-4 and GE-E2B-1's
  comment taken by E3; C8's SPAWN-EDIT half overtaken by his (a); the CI readings at pace corrected (85.10 s, 78.12 s);
  step 1's two rules.
- Spawn editing: planned after E3's READY; its row goes into EDITOR_V2 section 8 in that step (his item 3).

## Open questions (with his Advisor; none for Mustafa)
- E3-RATIO, proposed before any reading of E3 (plan §14): each run's pace is the sum of the 57 Chromium tests outside
  the editor's folder in 455b6f33's run (492.1 s there), matched by file and title, over that sum. Lines at that pace:
  the editor's share 95 s, the Chromium total 12.5 min, E3's own cases 12 s above the cases they replace. E2b at that
  pace: 72.38 to 80.58 s on normal runs; a9a7441c 85.10 s (push run, pace 1.309) and 78.12 s (pull request run, pace
  1.138), each run holding 56 of the 57. (a) Take it. (b) Keep raw seconds. Pick (a).
- SNAP-PLACE, with E3's own size (E3-SIZE). Today 0.1 m and 0.01 m are already picks in the Snap list.
  - The snap, revision 2: about 275 planned, 515 expected, a stop line alone about 565 (the toggle alone: 118, 240, 265).
  - E3 now: about 655 planned, 1,225 expected, past its stop line of 1,220 (held until his Advisor sets the next).
  - (a) The snap rides in E3, in its own commits after step 2: about 930 planned, 1,740 expected, a stop line about
    1,915 (1.1 times), or 1,785 if E3 keeps 1,220 plus the snap's 565. One review pass, READY and Brave check for both.
  - (b) Its own step after E3: E3's stop line 1,350, the snap's 565; its own review pass, CI, look and Brave check.
  - Seconds: the snap adds about 4 to 6 s; with E3's 12 s, the slowest normal run at pace reads about 98.6 s, past 95.
  - Pick (a).
