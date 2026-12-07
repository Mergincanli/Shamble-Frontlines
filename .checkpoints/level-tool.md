# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (#98), E2 (#100), E2b (#106), E3 (now: Play plays the level
on the page; his right-click "Play from here" stands the soldier where he right-clicked; back where he was, on
PLAY-TAB), then the snap step (SNAP-PLACE (b)), spawn editing (his SPAWN-EDIT (a)), E4. One change-set at a time, plan
first. His start block of 5 December and his pastes of 7 December are the instructions. The board add-on is active.

## Branch
claude/editor-e3-179663338524296 (for cs/editor-e3), worktree .gate/e3; main ddf117cf (#106) taken in as ef9b4541.

## Last pushed commit
This card's commit (the plan of his two fixes; FIX-LINE). Before it: 4952c453 (step 2), 638dd847 (STATUS after step
1), 912c0b0e (step 1), 7c9d9fd1 (E3's first docs commit).

## Done
- E3's plan: revision 1 approved by the advisor agent on 10 conditions; revision 2 (lane 3's notes, plan-e3.md) writes
  each in. E3's first docs commit (7c9d9fd1): STATUS, DECISIONS (E2-DEFAULTS, EDITOR-POINTER), EDITOR_V2 section 7.
- Step 1 (912c0b0e, an 11th test in 638dd847): `firstSpawn`, `surfaceAt`, `playFrom`, `NOT_HERE` in play-copy.ts,
  11 Node tests, 10 hand mutants caught. Two rules beyond the plan's text, for the summary: a level with no spawn goes
  as it is, for the game's start to say why; a ramp of no length along its rise gives its top.
- Step 2 (4952c453): page/menu.ts (his right-click menu: a line with a typed number, one item, focus, Escape closes it
  alone, keys off while open); tool.ts (Play's wiring; Play and the item off with one sentence each: content waiting or
  failed, a play tab open, no spawn, not here); plan.ts (the ring); the words; play.spec cases A (Play, a box drawn
  first), B ("Play from here" on the ramp, the tool as it was after), C (collision.rs's chain, the game's sentence);
  tool.spec's menu case; page.spec's never-comes case; chain.ts; EA-E2-4. Type checks 0 problems; vitest 27 files,
  255 tests; gate PASS; 33 editor cases pass on a local build (E3's own, raw: 18.4 s). Count: code 414, Node 205,
  specs 463: 1,082 of 655 planned; stop line 1,310.
- CI on 4952c453: red on one case, play.spec case B (the plan view's pixels after the tab closes differ from before;
  text, selection and numbers equal; it passes locally). Cause under investigation; its fix rides in the next push.
- One departure from the plan's case B, for the advisor agent, test-engineer and the summary: the game turns the
  soldier to the cursor's aim from his first frames, so the spawn's facing is read in the copy handed to the play tab,
  and his place on all three axes proves which spawn moved.

## Next
- His paste of 7 December after the outside audit (saved word for word in lane 3's scratchpad,
  his-block-2026-12-07-audit.txt): two fixes in E3, counted apart from 1,310. (a) PA-E2B-1: three's own frame loop
  stopped right after each 3D render, so a quiet page runs no frame; a browser case counts zero frames in 1 s, red
  first on step 2's build; numbers before and after by perf-auditor's scripts; loop.ts:5-6 and scene3d.ts:13 true;
  graphics-engineer's look. (b) readout.ts:83: the delayed write takes the time its timer ran; one sort for both
  percentiles. Plan: plan-e3.md section 16 (lane 3's notes), under the advisor agent's review. Also there: the ringed
  spawn drawn last (on the test scene street_1's dot lies under street_3's arrow), in E3's own count.
- Binding from his paste: his A (SMALL-FIX) word for word in every reviewer's and advisor agent's prompt; Lows that
  are no real defect under "Lows, not carried" in the pull request text, no id; STATUS and REPO_MAP changes small,
  nothing pruned, until MAIN MOVED for the docs change; nothing in DECISIONS.
- Step 3, the close: REPO_MAP and EDITOR_V2 lines; main 1df65f7e taken in; E3-GATE asked (pick (a), his Brave check
  of the zip, with an idle-tab step); the review pass at extra-high effort (engine-architect, test-engineer,
  art-director); renders on the final head; the card out; the zip; READY with both runs' figures, raw and at pace.
- Defaults for his veto: the words, the ring, no key ending play, the reasons' order, the menu in the plan view only,
  the point to the millimetre with no snap; case B types a box's height of 2 m.
- Then the snap step (SNAP-PLACE (b), on E3's head after READY: about 275 planned, stop 565, at pace share 101 s,
  total 12.5 min); then spawn editing (E3b), its EDITOR_V2 section 8 row in that step.

## Readings (his Advisor's E3-RATIO (a), in STATUS's E3 row)
- Yardstick: 455b6f33's run, 56 tests by file and title, 492.1 s. Baseline 7c9d9fd1: share at pace 77.57 s. 912c0b0e:
  12.8 min raw, pace 1.303, share at pace 83.38 s. Lines at pace: share 95 s, total 12.5 min, E3's own cases 21.7 s.

## Open questions (with his Advisor; none for Mustafa)
- FIX-LINE: the stop line of his two fixes (about 85 planned: code 21, Node 30, specs 32; about 160 expected), and
  whether the quiet case's seconds (about 4 s raw) count apart from E3's lines at pace. Pick: apart.
