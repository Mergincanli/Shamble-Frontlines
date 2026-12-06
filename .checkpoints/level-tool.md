# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (the level document, merged as #98), E2 (the page and the
first box, with VERDICT-DOOR), E3 (play from here, on PLAY-TAB), E4 (test pawn, gym, underlay, radial copies). One
change-set at a time, plan first. His start block of 5 December (lane 3) is the instruction. The board add-on is active.

## Branch
claude/editor-e2-17965398531454 (stands in for cs/editor-e2), from main d1bb7bdd (#98, E1), main bdfcd7a4 (#99, 8b-1f:
crates/sim and docs, no manifest) taken in by a merge (ef60cca); in the worktree .gate/e2. The main folder stays at d03fefa.

## Last pushed commit
This card's commit, on 84a649ba (step 3: the page; CI on it). 707d94c (step 2) is green on gate and toolchain.

## Done
- E1 merged as #98 (d1bb7bdd); ADV98-M1 (the bounds bar moved from 1 to 5 ms after the data) is one line in E2's row.
  E2's plan (.gate/notes/level-tool/plan-e2.md): revision 2 APPROVE on 9 conditions; section 16 dates each amendment.
- Step 0 (68a7919, docs). Step 1 (e6f8006, 82ab0a8): the door verdict.ts and ./verdict, the scan's two lines, three
  0.187.0, the hook __shambleJudge; one local dev build ran before the hold's answer, against its words (plan 16 (6)).
  security-auditor: hold released for the three hashes; APPROVE on C1 to C3; SA-E2-1, -7 (c) open.
- Step 2 (4489fd8, ef60cca, 707d94c): the document's hardening; C2 met through the hook; the depth case; TE-E1-L1,
  -L4. Before each push: build-checks' markup scan on the tree by node (ef60cca failed on it).
- Step 3 (84a649ba): bar, keys, inspector, New, Open, Copy (the box when the clipboard is closed), the unsaved guard,
  the game check (C3), page.spec with C1's echo case. One local Chromium run (page.spec's first five, 5 of 5) is no
  evidence; the classifier refused a second, so no local runner, tsc or vitest runs follow (plan 16, step 3 (7)).

## Next
- Read 84a649ba's CI (page.spec's two new game check tests ran nowhere before it). Then step 4: the plan view
  (transform, grid, layers, pick, handles, draw, move, resize, snap, label; T, Home, Escape's drag).
- Then steps 5 to 7 by the plan. Tell lane 1 on the board before any step touches a file of its own (E2-FILES (a)).
- Counted lines (condition 9): 3,171 (code 1,281, tests 1,890). Command: git diff --numstat origin/main...HEAD --
  packages/, column 1 summed; tests are files under packages/e2e/ and *.test.ts. Stop line 5,280 (E2-SIZE below).

## Carried from E1, in full (ADV-E1-FX-L3: STATUS names these by id only)
- ADV-E1-L3: STATUS words SA-E1-L1's triggers as code that bypasses the types or a throwing getter; it leaves out the
  type-valid trigger, plain data nested about 5,000 deep (security-auditor's probe3).
- ADV-E1-L4: STATUS argues EA-E1-F2's reach with "section 0 lets 2 December win", which does not settle it: both lines
  are themselves dated 2026-12-02.
- ADV-E1-L5: STATUS calls the spec's "3 minutes" a stop line; verdict.spec.ts:9 calls it an aim, and nothing asserts it.
- ADV-E1-L6: EDITOR_V2 :357-359 uses 4c-2's stop line as the plan (TE M5's first half), and :365 still says "in Node"
  (EA-E1-F7): both go into the next EDITOR_V2 edit, with EA-E1-F2.
- ADV-E1-L7: exports beyond E1's plan section 3, each with a user in the folder (rules.ts, commands.ts, history.ts,
  play-copy.ts, random-run.ts); the play.test.ts pin edit was forced by the new exports line.
- ADV-E1-L8: commands.ts:183-185 says a replayed step that throws "changes nothing", untrue for a batch whose later
  inner step throws (EA-E1-F6); carried with SA-E1-L1.
- TE-E1-FX-L1: the 5 ms bound cannot prove "one pass" over every list; E2 proves it by counting.
- TE-E1-FX-L2: STATUS called the PR text's edits (ADV-E1-L1, -L2, both done in #98's text) done one step before it held them.
- ADV-E1-FX-L1: the PR text's Evidence line says a792be7's tree "is the head's plus this card"; a792be7 holds
  f47c71a's card, not 74eb0e7's (wording).
- ADV-E1-FX-L2: STATUS line 24 lists TE-E1-M1 under "Its Mediums" while saying it was relabelled High (wording).
- ADV-E1-FX-L3: the ids above had their full text in no durable place; this card and E2's first STATUS commit carry it.

## Open questions (with his Advisor; none for Mustafa)
- E2-SIZE (asked): the plan's parts through step 3 were about 2,400 lines and came to 3,171 (1.3 times); about 2,400
  remain, so E2 ends near 5,570 at 1.0 times or 6,300 at 1.3, past the 5,280 stop line. (a) a stop line of 6,400 (4
  times section 8's 1,600), E2 whole; (b) keep 5,280 and split: step 6 (the loop, the readout, the measure levels, the
  leak check) becomes E2b before E3, where his performance target is measured; (c) keep 5,280 and stop there. My pick
  (a): no test is cut and the target is measured in E2. Step 4 goes on meanwhile; step 5 waits for the answer.
- Answered, all (a): TOOL-DOOR, VERDICT-DOOR, RATING, MAP-V2-TIES, STATUS-ROOM, CARD-WAIT, SCAN-LINES (conditions),
  E2-GATE (renders and art-director stand in; dev zip at READY), CHROMIUM-ROOM (16 minutes), E2-FILES (lane 3's files).
