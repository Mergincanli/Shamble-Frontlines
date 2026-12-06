# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (the level document, merged as #98), E2 (the page and the
first box, with VERDICT-DOOR), E3 (play from here, on PLAY-TAB), E4 (test pawn, gym, underlay, radial copies). One
change-set at a time, plan first. His start block of 5 December (lane 3) is the instruction. The board add-on is active.

## Branch
claude/editor-e2-17965398531454 (stands in for cs/editor-e2), from main d1bb7bdd (#98, E1), main bdfcd7a4 (#99, 8b-1f:
crates/sim and docs, no manifest) taken in by a merge (ef60cca); in the worktree .gate/e2. The main folder: d03fefa.

## Last pushed commit
This card's commit, on b05a9259 (the fix pass): CI running. 0bfbf5df (the close's commit) CI green: gate, smoke,
toolchain. a142a6c4 green too: Chromium 75 tests in 9.1 minutes; E2's share 30.2 s of its 60 s (plan 4).

## Done
- E1 merged as #98 (d1bb7bdd); ADV98-M1 is one line in E2's row. E2's plan (.gate/notes/level-tool/plan-e2.md):
  revision 2 APPROVE on 9 conditions; section 16 dates each amendment, the fix pass as built included.
- Steps 0 to 3 (68a7919; e6f8006, 82ab0a8; 4489fd8, ef60cca, 707d94c; 84a649ba, 0960217b): the docs owed from #98; the
  door, the scan's two lines, three 0.187.0 (DEP-HOLD released for the three hashes; security-auditor APPROVE on C1 to
  C3); the document's hardening, C2 through the hook; the page, with C1's echo case. One local dev build ran before the
  hold's answer, against its words (plan 16 (6)). Local runner runs are scratch, not evidence.
- Step 4 (301e9e3b) and a142a6c4: the plan view (plan-math.ts, drag.ts, plan.ts) and its browser cases; copy and open
  again in a fresh page; verdict.spec's door in the build. Plan 16, after step 4 and after a142a6c4.
- E2-SIZE (b) and E2-SPLIT (a): steps 5 and 6 (the 3D view, the loop, the readout, the measure levels, the leak check)
  are E2b, after E2, before E3; E2 keeps its stop line, nothing cut. E2b's plan: plan-e2b.md (its stop line 1,900).
- The close's commit (0bfbf5df): the 3D view's pane line until E2b (a default for his veto); STATUS's E2 row as built;
  REPO_MAP rows; EDITOR_V2 section 8's dated split line. Renders in .gate/renders-e2/close, no console error. The
  player's 17 built files equal main bdfcd7a4's with the commit name masked.
- The review pass on 0bfbf5df (notes: review-e2-*.md): security-auditor APPROVE (SA-E2C-1 Medium, not security),
  engine-architect APPROVE (EA-E2-1 Medium), art-director REVISE: AD-E2-1 and AD-E2-2 High; AD-E2-3 and -4 Medium.
- The fix pass (b05a9259), for the two Highs alone: Play's two sentences and its new title name the test scene, its
  words on one row (the tool's grid one column the window's width); a footprint under 21 px either side on the screen
  has its handles 4.5 px outside it (reach 4), so a press inside moves it; a resize moves its sides by the drag at each
  move and at the release (a first build missed the release: caught by a scratch probe before the push). STATUS's E2
  row: the review pass, the Mediums one line each, the Lows, SA-E2C-3's and EA-E2-6's corrections; REPO_MAP's editor
  rows. Gate PASS; markup scan clean; 182 of 182 Node tests in the stand-in (18 files; CI runs all 20).

## Next
- Art-director's one look on the fix (running, on a clean dev build of b05a9259); CI on b05a9259; the advisor agent's
  rulings: condition 8's step 0 with AD-E2-4 (the play tab's overlay line "commit:" until E2b, or a page corner),
  SA-E2C-1 against his "no step loses work", EA-E2-1 against amendment (1), conditions 1 and 2 moving to E2b, the
  TE-E1-L1 to -L4 and TE-E1-FX-L1 closures with its own mutation check (plan 10).
- Then the card with the PR text, the card out in the last commit (it runs CI), the advisor agent's look at the final
  head, renders again, the player's files, the dev zip with its sha256, READY. Then E2b's plan to the advisor agent.
- E2's summary under (a): section 8's "plan and 3D views" and his item 6's "measured in E2" move by his Advisor's
  answers (E2-SIZE, E2-SPLIT), not his. open.ts, lane 1's L2 file in lane 3's folder (item 8), changes in two
  sentences and a title, named with main.ts and play.spec.ts (E2-FILES (a)).
- Counted lines (condition 9): 4,951 (code 2,188, tests 2,763) at b05a9259. Command: git diff --numstat origin/main --
  packages/, column 1 summed; tests are files under packages/e2e/ and *.test.ts. Stop line 5,280.

## Carried from E1
ADV-E1-L3 to -L8, TE-E1-FX-L1 and -L2, ADV-E1-FX-L1 to -L3: each in full, with its fate, in E2's STATUS row
(docs/STATUS.md:24, since step 0, 68a7919), which carries them to E2's close (ADV-E1-FX-L3).

## Open questions (with his Advisor; none for Mustafa)
- None open. Answered: E2-SIZE (b); all (a): TOOL-DOOR, VERDICT-DOOR, RATING, MAP-V2-TIES, STATUS-ROOM, CARD-WAIT,
  SCAN-LINES (conditions), E2-GATE (renders and art-director stand in), CHROMIUM-ROOM (16 minutes), E2-FILES (lane 3's
  files), E2-SPLIT (the 3D view to E2b).
