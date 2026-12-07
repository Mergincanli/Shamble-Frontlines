# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (#98), E2 (#100), E2b (#106), E3 (now: Play; his right-click
"Play from here"; back where he was, on PLAY-TAB), then the snap step (SNAP-PLACE (b)), spawn editing (SPAWN-EDIT (a)),
E4. One change-set at a time, plan first. His start block of 5 December and his pastes of 7 December are the
instructions. The board add-on is active.

## Branch
claude/editor-e3-179663338524296 (for cs/editor-e3), worktree .gate/e3; main 3601476d (#108) in as 5dc95966.

## Last pushed commit
This card's commit (GE-E3-1's fix and this card). Before it: 5dc95966 (main 3601476d in), 52245ce7 (step 3's docs
lines), 5e7961c5 (main 1df65f7e in), b5a5e27b (plan addendum 17), 2951cc59 (his two fixes, the ring drawn last),
4952c453 (step 2), 638dd847, 912c0b0e (step 1), 7c9d9fd1 (first docs commit).

## Done
- E3's plan (plan-e3.md): the advisor agent's APPROVE on 10 conditions. Step 1 (912c0b0e, 638dd847): the spawn rule,
  11 Node tests, two rules beyond the plan's text for the summary (a level with no spawn goes as it is, for the game's
  start to say why; a ramp of no length along its rise gives its top). Step 2 (4952c453): his right-click menu, Play's
  wiring, the ring, the words, play.spec cases A, B, C, tool.spec's menu case, page.spec's never-comes case.
- His two fixes of 7 December (plan section 16, APPROVE on 11 conditions), 2951cc59: (a) PA-E2B-1, the 3D view stops
  three's own animation loop in the call that draws; a browser case counts no frame in 1 s once settled, red first on
  step 2's build (60 a second, all three's). A quiet page, 5 s, three runs each on two clean builds (E2b's a9a7441c,
  E3's 52245ce7): 300 to 301 frames and 159 to 166 ms of main-thread work before, 0 and 1.8 to 2.4 ms after (scratch
  perf-fixa-summary.md); the measure routes within noise. (b) The readout's delayed write timed from when its timer
  ran; one sort. FIX-LINE (his Advisor): stop 250 apart from 1,310, written 169 (code 40, Node 50, specs 79); the quiet
  case's seconds apart from E3's at pace, its raw seconds in the total.
- graphics-engineer's look at (a), extra-high effort: APPROVE; no Critical, High or Medium; its one real defect,
  GE-E3-1 (REPO_MAP's views row: a quiet page runs no frame, without "with no play tab open"), fixed in this card's
  commit under his A (+1 -1); its other three Lows below. Not verifiable here: WebGPU (his Brave idle-tab step).
- CI on 4952c453 red on case B (the plan view's pixels hung on how many draws ran since the canvas was sized). Plan
  addendum 17 (APPROVE on 6 conditions), b5a5e27b: each draw paints every pixel and sets its own line ends; a new case
  red first on step 2's build, 10 of 10 green; case B 5 of 5. CI on b5a5e27b green: gate, smoke, toolchain with case B.
  E3's own count 1,174 of 1,310 (code 446, Node 205, specs 523); ask his Advisor before passing it.
- Main in twice, 1df65f7e (5e7961c5) and 3601476d (5dc95966), each side whole, checked by script. Step 3's docs
  (52245ce7): EDITOR_V2's two dated lines (his item 6 word for word; the moved first spawn); REPO_MAP's rows for E3.

## Next
- Build the final head (8b-2's Rust is in the Wasm); renders on it against E2b's build; E3-GATE asked on the board.
- The review pass at extra-high effort (engine-architect, test-engineer, art-director), his A word for word, B and C in
  every prompt; one fix pass; STATUS's E3 row; the card out; the zip; READY with both runs' figures, raw and at pace,
  the new cases' seconds apart. Main again first if it moves. Lows that are no real defect go below, with no id;
  STATUS and REPO_MAP changes small, nothing pruned, until MAIN MOVED for the docs change; nothing in DECISIONS.
- Defaults for his veto: the words, the ring (drawn last), no key ending play, the reasons' order, the menu in the
  plan view only, the point to the millimetre with no snap; round line ends; case B types a box's height of 2 m.
- Then the snap step (SNAP-PLACE (b), stop 565), then spawn editing (E3b), its EDITOR_V2 section 8 row in that step.

## Readings (his Advisor's E3-RATIO (a), in STATUS's E3 row)
- Yardstick: 455b6f33's run, 56 tests by file and title, 492.1 s. Baseline 7c9d9fd1: share at pace 77.57 s. 912c0b0e:
  12.8 min raw, pace 1.303, share at pace 83.38 s. Lines at pace: share 95 s, total 12.5 min, E3's own cases 21.7 s.

## Pull request text, Lows not carried (his B), from graphics-engineer's look
- scene3d.ts:430: "only `dispose` ends it" means of three's public calls. scene3d.ts:16: a short line from the re-wrap.
  The perf summary named its two builds by commit, though both held uncommitted changes (now measured on clean builds).

## Open questions (with his Advisor; none for Mustafa)
- E3-GATE: two of L2's Lows wait for E3's Brave check (no spec runs under a pop-up blocker; a hidden tool tab's way
  back is untested). (a) his Brave check of the zip, with an idle-tab step for fix (a), which headless cannot check
  on WebGPU; (b) renders and art-director stand in until his next zip. Pick (a); needs-mustafa either way.
