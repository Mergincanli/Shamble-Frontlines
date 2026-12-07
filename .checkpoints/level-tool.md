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
This card's commit (E3's STATUS row after step 1: E3-RATIO's terms, the stop line 1,310, the baseline reading). Before
it: 912c0b0e (step 1, the spawn rule), 7c9d9fd1 (E3's first docs commit).

## Done
- E3's plan: revision 1 approved by the advisor agent on 10 conditions; revision 2 (lane 3's notes, plan-e3.md) writes
  each in (its §13). The pin (C10): the nine pinned trees and files equal on E3's base.
- E3's first docs commit (7c9d9fd1), by one script, each quote checked against his saved paste: STATUS (E2b's row as
  merged, archived byte for byte; E3's row; line 3), DECISIONS (E2-DEFAULTS and EDITOR-POINTER with their questions,
  word for word), EDITOR_V2 section 7's dated line on Shamble VFX's own repository.
- Step 1 (912c0b0e): `firstSpawn`, `surfaceAt`, `playFrom` and `NOT_HERE` in document/play-copy.ts, 10 new Node
  tests in play-copy.test.ts. Vitest: 26 files, 252 tests pass. 10 hand mutants each caught (first spawn by list place
  or locale order, a -x ramp read as +x, the ground at 0, edges left out, the last shape winning, rounding to nearest,
  no give, the point not held to the millimetre, no spawn refused). Type checks clean but CI's economy-scene module (a
  build product absent here). Gate PASS (smoke skipped; CI runs it).
  - Two rules beyond the plan's text, for the summary: a level with no spawn (only an opened level) goes as it is, for
    the game's start to say why it will not play; a ramp of no length along its rise (map.rs refuses it as thin; only
    an opened level holds one) gives its top, so the copy holds numbers and the loader names the ramp (the case
    failed first: NaN).
  - This commit adds an 11th: the moved spawn run through the history as a change, taken by the tool's own rules.
    Count so far (lines added): code 69, Node 169, specs 0: 238 of about 655 planned; stop line 1,310.

## Next
- His item 2: the snap plan (a step he types; a Snap checkbox that starts on, G to toggle, Alt held doing the other) has
  the advisor agent's APPROVE on 11 conditions, written into revision 2 (lane 3's notes, plan-snap.md). It waits for
  his Advisor's placement and stop line (SNAP-PLACE, below); no snap line before that.
- Step 2, under way (not pushed): the page (Play wiring, menu, ring, words, specs, renders); its first push carries the
  play.spec pins of the new words. Step 3: the close (E3-GATE before the review pass; engine-architect, test-engineer,
  art-director). The plan's notes for step 2 are written in (plan-e3.md section 15).
- Spawn editing: planned after E3's READY; its row goes into EDITOR_V2 section 8 in that step (his item 3).

- His Advisor's answers (board): E3's stop line 1,310 (2.0 times 655), the snap counted apart; E3-RATIO (a) on four
  terms: the yardstick frozen (455b6f33's run, its 57 tests by file and title, 492.1 s; a test that changes or goes is
  dropped from both sums and named: bridge.spec's silo test, retitled by #105); his 16 minute stop read raw on the run;
  READY gives raw and at-pace figures of both runs; one second reading only, a line passed on both runs is over. All
  in STATUS's E3 row (this commit). Baseline (7c9d9fd1, docs): 95 tests in 9.9 min, share 77.25 s, at pace 77.57 s.
  Step 1's push run (912c0b0e, no browser case changed): 95 tests in 12.8 min raw, share 108.62 s, pace 1.303 over
  56; at pace 83.38 s and 9.83 min. Main 1df65f7e (#107) is taken in before READY, not now.

## Open questions (with his Advisor; none for Mustafa)
- SNAP-PLACE: his two snap notes, plan revision 2 (11 conditions in). Today 0.1 m and 0.01 m are already Snap picks.
  - The snap: about 275 planned, 515 expected, its own stop line about 565 (the toggle alone: 118, 240, 265).
  - (a) It rides in E3, in its own commits after step 2, counted apart (E3 1,310, the snap 565); one review pass,
    READY and Brave check for both. (b) Its own step after E3; its own review pass, CI, look and Brave check.
  - Seconds: the snap adds about 4 to 6 s; with E3's 12 s, the slowest normal run at pace reads about 98.6 s, past 95.
  - Pick (a).
