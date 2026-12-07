# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (#98), E2 (#100), E2b (#106, merged as ddf117cf), E3 (now:
Play plays the level on the page; his right-click "Play from here" stands the soldier where he right-clicked; he comes
back to where he was, on PLAY-TAB), then his two snap notes as their own step (SNAP-PLACE (b)), then spawn editing as
its own step (his SPAWN-EDIT (a) of 7 December), E4 (test pawn, gym, underlay, radial copies). One change-set at a
time, plan first. His start block of 5 December (lane 3) and his paste of 7 December are the instructions. The board
add-on is active.

## Branch
claude/editor-e3-179663338524296 (for cs/editor-e3), worktree .gate/e3; main ddf117cf (#106) taken in as ef9b4541.

## Last pushed commit
This card's commit (E3 step 2: the page's code and browser cases; STATUS's E3 row with SNAP-PLACE (b)). Before it:
638dd847 (STATUS after step 1), 912c0b0e (step 1, the spawn rule), 7c9d9fd1 (E3's first docs commit).

## Done
- E3's plan: revision 1 approved by the advisor agent on 10 conditions; revision 2 (lane 3's notes, plan-e3.md) writes
  each in. E3's first docs commit (7c9d9fd1): STATUS, DECISIONS (E2-DEFAULTS, EDITOR-POINTER), EDITOR_V2 section 7.
- Step 1 (912c0b0e, an 11th test in 638dd847): `firstSpawn`, `surfaceAt`, `playFrom`, `NOT_HERE` in play-copy.ts,
  11 Node tests, 10 hand mutants caught. Two rules beyond the plan's text, for the summary: a level with no spawn goes
  as it is, for the game's start to say why; a ramp of no length along its rise gives its top.
- Step 2's code and cases (this commit): page/menu.ts (his right-click menu: its line with a typed number, its one
  item, focus, Escape closes it alone, keys off while open); tool.ts (Play's wiring, Play and the item off with one
  sentence each: content waiting or failed, a play tab open, no spawn, not here); plan.ts (the ring on the first spawn);
  layout.ts, open.ts, end.ts, main.ts, tool.css (the words); scene3d.ts (GE-E2B-1's comment). Browser: play.spec cases
  A (Play, a box drawn first), B ("Play from here" on the ramp, facing kept, W moves him, the tool as it was after),
  C (collision.rs's chain, the game's sentence on the tab); tool.spec's menu case; page.spec's never-comes case with
  Play and the item off; chain.ts holds the chain for verdict.spec and play.spec; EA-E2-4 (nested style rules read).
- Checks: type checks 0 problems; vitest 27 files, 255 tests; gate PASS (smoke skipped); repo map OK; the 33 editor
  browser cases pass on a local development build (E3's own, raw: 1.7, 6.2, 6.5, 2.3 and 1.7 s, 18.4 s in all).
- Count (lines added against ef9b4541): code 414, Node 205, specs 463: 1,082 of 655 planned; stop line 1,310.
- One departure from the plan's case B, for test-engineer, the advisor agent and the summary: the game turns the
  soldier to the cursor's aim from his first frames, so the spawn's facing is read in the copy handed to the play tab
  (a context init script keeps it), and the soldier's place on all three axes proves which spawn moved.

## Next
- Step 2's renders: before (ddf117cf) and after, 1600x900 and 1280x720: the plan view with the ring, the menu open on
  a box with its line, the bar's Play words; the player's files compared byte for byte, the commit name masked.
- CI on this push: the ratio against 455b6f33 (python3 -I ratio.py), raw and at pace; lines at pace: share 95 s, total
  12.5 min, E3's cases at most 21.7 s; his 16 minute stop read raw.
- Step 3, the close: REPO_MAP rows (menu.ts, menu.test.ts, chain.ts); EDITOR_V2 dated lines by script; main 1df65f7e
  taken in; E3-GATE asked on the board (pick (a), his Brave check of the zip); the one review pass at extra-high effort
  (engine-architect, test-engineer, art-director); the card out; the development zip; READY with both runs' figures.
- The summary's defaults for his veto: the words, the ring, no key ending play, the reasons' order, the menu in the
  plan view only, the point to the millimetre with no snap; case B types a box's height of 2 m.
- Then the snap step (his item 2; SNAP-PLACE (b)): on E3's head right after READY; plan-snap.md revision 2 (the
  advisor agent's APPROVE on 11 conditions); about 275 planned, stop line 565; at pace share 101 s, total 12.5 min;
  seats as its diff touches, at most three.
- Then spawn editing (E3b): planned after the snap step; its row into EDITOR_V2 section 8 in that step (his item 3).

## Readings (his Advisor's E3-RATIO (a), in STATUS's E3 row)
- Yardstick frozen: 455b6f33's run, its 57 tests by file and title, 492.1 s; bridge.spec's silo test retitled by
  #105, so each run holds 56. Baseline (7c9d9fd1, docs): 95 tests in 9.9 min, share 77.25 s, at pace 77.57 s.
- Step 1's push (912c0b0e): 95 tests in 12.8 min raw, share 108.62 s, pace 1.303; at pace 83.38 s and 9.83 min.

## Open questions (with his Advisor; none for Mustafa)
- None. SNAP-PLACE answered (b); E3-GATE is asked before the review pass.
