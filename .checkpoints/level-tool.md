# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
His level tool, version 1, by section 8: E1 to E2b merged; E3 now (Play, his "Play from here", back where he was);
then the snap step, E3b, E4. His start block of 5 December and his pastes of 7 December rule. Board add-on active.

## Branch
claude/editor-e3-179663338524296 (for cs/editor-e3), worktree .gate/e3; main 3601476d (#108) in as 5dc95966.

## Last pushed commit
This card's commit (the review pass's results, no code). Before it: 1b36957d (GE-E3-1; CI green), 5dc95966 (main in),
52245ce7, 5e7961c5, b5a5e27b (addendum 17), 2951cc59 (his two fixes), 4952c453 (step 2), 912c0b0e (step 1).

## Done
- Plan (APPROVE, 10 conditions); steps 1 and 2; his two fixes (APPROVE on 11): (a) a quiet page runs no frame (5 s,
  clean builds: 300 frames and 159 to 166 ms of main-thread work before, 0 and 1.8 to 2.4 ms after), (b) the readout's
  write at its real time; 169 lines, FIX-LINE's stop 250. Addendum 17 (APPROVE on 6). Main in twice. Step 3's docs.
- The review pass at 1b36957d, extra-high effort, his A word for word, B and C in every prompt: engine-architect
  APPROVE (EA-E3-1 Medium, -2 to -4 Low; EA-E1-F4 closed), art-director APPROVE (AD-E3-1, -2 Medium, -3 to -5 Low),
  test-engineer APPROVE (TE-E3-1 to -3 Low; nine mutants; 30 repeats, no flake). No Critical or High. Three Mediums
  and nine Lows are real defects, each within his A's 15 lines: all in the one fix pass, with no new review.
- E3-GATE, his Advisor's answer (b): renders and art-director's review stand in for his Brave check; L2's two Lows
  in the pull request text, no id; the zip an optional try after the merge, with the idle-tab step.

## Next: the one fix pass (his A), each fix with its test, red first where it can be
- menu.ts: while open, Escape and Tab heard on the window first; no press on the layer moves the focus (EA-E3-1, -2,
  AD-E3-2; no focusout close). plan.ts: the ring first, its spawn over it (AD-E3-1); renders again, a ring crop.
- PLAY_BLOCKED "then try again" (AD-E3-3; C9 named to the advisor agent: a fourth word constant, the hand-over as it
  was); tool.css's comment (AD-E3-4); EDITOR_V2 cites PLAY-TAB by code (EA-E3-3); REPO_MAP's right button (EA-E3-4);
  one defaults list (AD-E3-5). Tests: TE-E3-1 to -3, test-engineer's mutants run on the fix build. Then CI, STATUS's
  row, the advisor agent's look, the card out (CI runs), the zip, READY with the fix and final heads' figures.

## Defaults for his veto (one list: here, the pull request text, plan section 10)
The words; the ring on Play's spawn, drawn last, under its own arrow; no key ends play (Escape the other); the reasons'
order (point, page, no spawn); the menu in the plan view only; he stands on the top of what the plan view shows (never
under a roof), facing as the first spawn faces until the game turns him; the menu's line; the point to the millimetre,
no snap; round line ends and corners; a right-click outside the open menu closes it, opening none; the menu's look;
case B types a box's height of 2 m.

## Readings (E3-RATIO (a); lines at pace: share 95 s, total 12.5 min, E3's own 21.7 s; his stop 16 min, raw)
- Yardstick 455b6f33, 56 tests, 492.1 s. b5a5e27b: pace 0.988; own 20.2 s raw, 20.5 at pace; quiet 3.4 s raw; share
  83.82 s at pace; 9.7 min raw, 9.82 at pace. 1b36957d (the same editor code): pace 1.139; own 23.9 s raw, 21.0 at
  pace; quiet 3.7 s raw; share 94.98 s at pace; 11.5 min raw, 10.10 at pace. No line passed.

## Pull request text, Lows not carried (his B; no id)
- graphics-engineer: scene3d.ts:430 "only `dispose` ends it" means of three's public calls; scene3d.ts:16 a short line;
  the perf summary named its builds by commit though both held changes (measured again on clean builds).
- art-director: the ring in the selection's blue (E3b marks a selected spawn apart); tool.css:327-329's text-align;
  NO_SPAWN's "the game's start" (plainer: the game says why); menu.ts:58's label repeats its item's name.
- engine-architect: tool.ts:38-46's unused word exports; two ToolPage interfaces; pageX and pageY carry clientX and
  clientY; open.ts:60's comment names the button alone; firstSpawn's module; the offer fixed at the open; a document
  test imports view/measure.ts. test-engineer: plan.ts:256-257's focus redundant in Chromium; readout.ts:42 an
  equivalent mutant; the pace keeps bridge.spec tests whose helper changed (0.14 s of 492); case A cannot tell byte
  from list order (case B does); play-copy.ts:35-36's "names the ramp" unproven. L2's two Lows, untested paths
  (E3-GATE): no case under a pop-up blocker; a hidden tool tab's way back.

## Open questions (with his Advisor; none for Mustafa)
- SMALL-FIX-SECONDS: the fix pass adds browser steps (about 0.5 s raw) to E3's menu and never-comes cases and a line to
  the measure cases; 1b36957d's slow run read the share at 94.98 s at pace, so an added second may pass 95 on a slow
  runner. (a) these steps count apart, raw in the total, as the quiet case does; (b) in the share. Pick (a).
