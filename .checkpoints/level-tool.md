# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (#98), E2 (#100), E2b (#106), E3 (now: Play plays the level
on the page; his right-click "Play from here" stands the soldier where he right-clicked; back where he was, on
PLAY-TAB), then the snap step (SNAP-PLACE (b)), spawn editing (his SPAWN-EDIT (a)), E4. One change-set at a time, plan
first. His start block of 5 December and his pastes of 7 December are the instructions. The board add-on is active.

## Branch
claude/editor-e3-179663338524296 (for cs/editor-e3), worktree .gate/e3; main 1df65f7e (#107) taken in as 5e7961c5.

## Last pushed commit
This card's commit (step 3's docs lines). Before it: 5e7961c5 (main in), b5a5e27b (plan addendum 17), 2951cc59 (his
two fixes, the ring drawn last), 4952c453 (step 2), 638dd847, 912c0b0e (step 1), 7c9d9fd1 (first docs commit).

## Done
- E3's plan (plan-e3.md): the advisor agent's APPROVE on 10 conditions. Step 1 (912c0b0e, 638dd847): the spawn rule,
  11 Node tests; two rules beyond the plan's text, for the summary: a level with no spawn goes as it is, for the game's
  start to say why; a ramp of no length along its rise gives its top. Step 2 (4952c453): his right-click menu, Play's
  wiring, the ring, the words, play.spec cases A, B, C, tool.spec's menu case, page.spec's never-comes case.
- His two fixes of 7 December (plan section 16, APPROVE on 11 conditions), 2951cc59: (a) PA-E2B-1, the 3D view stops
  three's own animation loop in the call that draws; a browser case counts no frame in 1 s once settled, red first on
  step 2's build (60 a second, all three's). Numbers, same method both builds (lane 3's scratch perf-fixa-summary.md):
  a quiet page 300 frames and 158 to 179 ms of main-thread work in 5 s before, 0 frames and about 2 ms after; the
  measure routes within noise. (b) The readout's delayed write timed from when its timer ran; one sort. Size apart
  from 1,310: code 40, Node 50, specs 79. E3's own there: the ringed spawn drawn last (+24 -19).
- CI on 4952c453 red on case B (the plan view's pixels before the press and after the tab closed). Shown: those pixels
  hung on how many draws ran since the canvas was sized; CI's "after" is the settled picture; CI's "before" not shown.
  Plan addendum 17 (APPROVE on 6 conditions), b5a5e27b: each draw paints every pixel and sets its own line ends; a new
  case red first on step 2's build, 10 of 10 green; case B's plan string gains the canvas's CSS height, 5 of 5 green.
  E3's own count 1,174 of 1,310 (code 446, Node 205, specs 523). The 35 editor cases pass locally.
- Main 1df65f7e in (5e7961c5): three docs overlapped; each side put back whole, checked by script against both.
- Step 3's docs lines (this card's commit): EDITOR_V2's two dated lines (his item 6's sentence word for word, checked
  by script against his saved block, at the Brave line; the moved first spawn at "Play from here and spawn from
  here"); REPO_MAP's editor rows name E3's files and cases.

## Next
- CI: if case B is red, stop and bring the advisor agent the log; never loosen that check.
- graphics-engineer's look at fix (a), alone, extra-high effort (running); its findings under his A's sizes.
- E3-GATE's answer; the review pass at extra-high effort (engine-architect, test-engineer, art-director), his A word
  for word, B and C in every prompt; renders on the final head; the card out; the zip; READY with both runs' figures,
  raw and at pace, the new cases' seconds apart. Main again first if 8b-2 has merged (his Advisor's HOLD-READY).
- Binding from his paste: Lows that are no real defect under "Lows, not carried" in the pull request text, no id;
  STATUS and REPO_MAP changes small, nothing pruned, until MAIN MOVED for the docs change; nothing in DECISIONS.
- Defaults for his veto: the words, the ring (drawn last), no key ending play, the reasons' order, the menu in the
  plan view only, the point to the millimetre with no snap; round line ends; case B types a box's height of 2 m.
- Then the snap step (SNAP-PLACE (b), stop 565), then spawn editing (E3b), its EDITOR_V2 section 8 row in that step.

## Readings (his Advisor's E3-RATIO (a), in STATUS's E3 row)
- Yardstick: 455b6f33's run, 56 tests by file and title, 492.1 s. Baseline 7c9d9fd1: share at pace 77.57 s. 912c0b0e:
  12.8 min raw, pace 1.303, share at pace 83.38 s. Lines at pace: share 95 s, total 12.5 min, E3's own cases 21.7 s.

## Open questions (with his Advisor; none for Mustafa)
- FIX-LINE: the stop line of his two fixes (planned about 83, expected 160; written: 169), and whether the quiet
  case's seconds (about 4 s raw) count apart from E3's lines at pace. Pick: apart. Nothing added to them meanwhile.
- E3-GATE: two of L2's Lows wait for E3's Brave check (no spec runs under a pop-up blocker; a hidden tool tab's way
  back is untested). (a) his Brave check of the zip, with an idle-tab step for fix (a), which headless cannot check
  on WebGPU; (b) renders and art-director stand in until his next zip. Pick (a); needs-mustafa either way.
