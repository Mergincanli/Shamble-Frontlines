# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (#98), E2 (#100), E2b (#106), E3 (now: Play plays the level
on the page; his right-click "Play from here" stands the soldier where he right-clicked; back where he was, on
PLAY-TAB), then the snap step (SNAP-PLACE (b)), spawn editing (his SPAWN-EDIT (a)), E4. One change-set at a time, plan
first. His start block of 5 December and his pastes of 7 December are the instructions. The board add-on is active.

## Branch
claude/editor-e3-179663338524296 (for cs/editor-e3), worktree .gate/e3; main ddf117cf (#106) taken in as ef9b4541.

## Last pushed commit
This card's commit (his two fixes of 7 December, the ringed spawn drawn last). Before it: 55b9d021 (card), 4952c453
(step 2), 638dd847 (STATUS after step 1), 912c0b0e (step 1), 7c9d9fd1 (E3's first docs commit).

## Done
- E3's plan: revision 1 approved by the advisor agent on 10 conditions; revision 2 (lane 3's notes, plan-e3.md) writes
  each in. E3's first docs commit (7c9d9fd1): STATUS, DECISIONS (E2-DEFAULTS, EDITOR-POINTER), EDITOR_V2 section 7.
- Step 1 (912c0b0e, an 11th test in 638dd847): `firstSpawn`, `surfaceAt`, `playFrom`, `NOT_HERE` in play-copy.ts,
  11 Node tests, 10 hand mutants caught. Two rules beyond the plan's text, for the summary: a level with no spawn goes
  as it is, for the game's start to say why; a ramp of no length along its rise gives its top.
- Step 2 (4952c453): his right-click menu, Play's wiring, the ring, the words, play.spec cases A, B, C, tool.spec's
  menu case, page.spec's never-comes case. Count then: code 414, Node 205, specs 463: 1,082; stop line 1,310.
- His two fixes of 7 December (plan section 16, the advisor agent's APPROVE on 11 conditions), in this card's commit:
  (a) PA-E2B-1: the 3D view stops three's own animation loop in the call that draws (scene3d.ts `frame`, in a
  finally); a browser case counts every animation-frame callback: none in 1 s once settled, before and after a click
  that draws both views. Red first on step 2's build: 60 callbacks a second, all asked by three. (b) The readout's
  delayed write counts from when its timer ran; one sort for both percentiles; two Node cases, red first.
  Size, apart from 1,310: code 40, Node 50, specs 79 added (git diff --numstat).
- E3's own, same commit: the ringed spawn drawn last (plan.ts, +24 -19), so no other spawn's arrow lies over it.
- CI on 4952c453 red on play.spec case B (the plan view's pixels before the press and after the tab closed). Shown:
  the plan view's pixels hang on how many draws ran since its canvas was sized (the arrows leave round line ends set;
  the last, part-covered row blends with the draw before). CI's "after" is the settled picture. Not shown: what
  history gave CI's "before" (the advisor agent searched; no match).

## Next
- Plan addendum 17 (the advisor agent's APPROVE on 6 conditions, plan-e3-addendum17-review.md): each draw fills the
  whole bitmap and sets round line ends and corners itself; a browser case hashes the plan view after draws counted by
  a test-only script, over three draws and a resize to 700 high and back; case B's plan string gains the canvas's CSS
  height. If CI is red on case B after it: stop and bring the advisor agent the log; never loosen that check. Round
  ends go into section 10's defaults. Count from numstat; the new case's seconds in READY.
- Numbers before and after, same method: pa-e2b-idle.mjs (3 runs) and pa-e2b-clean-both.mjs (2 runs; its one change:
  the routes on both builds). Then graphics-engineer's look on fix (a), alone, at extra-high effort.
- Binding from his paste: his A (SMALL-FIX) word for word in every reviewer's and advisor agent's prompt; Lows that
  are no real defect under "Lows, not carried" in the pull request text, no id; STATUS and REPO_MAP changes small,
  nothing pruned, until MAIN MOVED for the docs change; nothing in DECISIONS.
- Step 3, the close: REPO_MAP and EDITOR_V2 lines; main 1df65f7e taken in; E3-GATE asked (pick (a), his Brave check
  of the zip, with an idle-tab step); the review pass at extra-high effort (engine-architect, test-engineer,
  art-director); renders on the final head; the card out; the zip; READY with both runs' figures, raw and at pace.
- Defaults for his veto: the words, the ring (drawn last), no key ending play, the reasons' order, the menu in the
  plan view only, the point to the millimetre with no snap; round line ends; case B types a box's height of 2 m.
- Then the snap step (SNAP-PLACE (b), stop 565), then spawn editing (E3b), its EDITOR_V2 section 8 row in that step.

## Readings (his Advisor's E3-RATIO (a), in STATUS's E3 row)
- Yardstick: 455b6f33's run, 56 tests by file and title, 492.1 s. Baseline 7c9d9fd1: share at pace 77.57 s. 912c0b0e:
  12.8 min raw, pace 1.303, share at pace 83.38 s. Lines at pace: share 95 s, total 12.5 min, E3's own cases 21.7 s.

## Open questions (with his Advisor; none for Mustafa)
- FIX-LINE: the stop line of his two fixes (planned about 83, expected 160; written: 169 added), and whether the quiet
  case's seconds (about 4 s raw) count apart from E3's lines at pace. Pick: apart. Nothing added to them meanwhile.
