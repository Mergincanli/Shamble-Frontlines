# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (#98), E2 (#100), E2b (#106, merged as ddf117cf), E3 (now:
Play plays the level on the page; his right-click "Play from here" stands the soldier where he right-clicked; he comes
back to where he was, on PLAY-TAB), E4 (test pawn, gym, underlay, radial copies). One change-set at a time, plan first.
His start block of 5 December (lane 3) is the instruction. The board add-on is active.

## Branch
claude/editor-e3-179663338524296 (stands in for cs/editor-e3), in the worktree .gate/e3. Main ddf117cf (#106) taken in
as ef9b4541; the branch differs from main by this card alone.

## Last pushed commit
This card's commit (the plan step; no source changed).

## Done
- E2b merged: #106 squashed at exactly a9a7441c (main ddf117cf, trees equal). CI on a9a7441c, read twice: the push run
  13.0 min with the editor's share 111.37 s; the pull request's run (job 146507953755) 11.3 min with 88.94 s (25 of
  the 30 editor cases; left out as before: play.spec :156 and :204, verdict.spec :37, :174 and :383, 14.48 s).
- E3's plan, revision 1: the advisor agent's APPROVE on 10 conditions (4 Medium, 6 Low).
- Revision 2 (lane 3's notes, plan-e3.md) writes each condition in, and maps them in its §13:
  - the menu opens on the browser's own right-click event, over a layer, so a click outside only closes it; the right
    press first takes the plan view's focus, so a number still typed counts (C1);
  - "Play from here" is proven with spawns listed "street_2", "a-b", "a_b", "street_10", the soldier on a ramp a
    quarter of its run up, and his facing checked (C2);
  - the Brave list in the advisor file's form (C3); EDITOR_V2's two dated lines (C4);
  - no assertion of today's dropped (C5); citations and removed symbols (C6); the rounding's tolerance (C7);
  - EA-E1-F4 stays open until engine-architect closes it; SPAWN-EDIT stays open in E3's STATUS line (C8);
  - security-auditor is not called, on stated terms (C9).
- The pin (C10): each of the nine pinned trees and files reads the same on E3's base as at a9a7441c.
- The seconds as a ratio to each run's own pace (plan §14): the 55 Chromium tests outside the editor's folder in
  455b6f33's run, matched by file and title, give the pace; at that pace the lines are the share 95 s, the Chromium
  total 12.5 min, and E3's own cases 12 s above the ones they replace. E2b's readings at that pace: 72.33 to 81.42 s.

## Next
- Step 1: the first STATUS commit (E2b's row as merged, then archived, with all it owes; E3's row) and the spawn rule
  with its Node tests.
- Step 2: the page, its tests and the renders.
- Step 3: the close. E3-GATE is asked before the review pass; the reviewers are engine-architect, test-engineer and
  art-director.

## Open questions (with his Advisor; none for Mustafa)
- E3-SIZE. The conditions add about 50 planned lines: planned about 655 (code 270, Node 160, specs 225), expected about
  1,225 at my ratios, past revision 1's stop line of 1,220.
  - (a) Stop line 1,350 (the expected size times 1.1).
  - (b) Keep 1,220 and ask there.
  - Pick (a). Until it is answered, 1,220 holds.
- E3-RATIO: the yardstick above, proposed before any reading of E3; his Advisor accepts or changes it.
- SPAWN-EDIT: his Advisor's planning default (a), its own step after E3; its first edit waits for his yes. E3 has no
  spawn editing.
