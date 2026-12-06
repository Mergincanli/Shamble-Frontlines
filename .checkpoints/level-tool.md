# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Mustafa's level tool, version 1, as section 8 cuts it: E1 (the level document, merged as #98), E2 (the page and the
first box, with VERDICT-DOOR), E3 (play from here, on PLAY-TAB), E4 (test pawn, gym, underlay, radial copies). One
change-set at a time, plan first. His start block of 5 December (lane 3) is the instruction. The board add-on is active.

## Branch
claude/editor-e2-17965398531454 (stands in for cs/editor-e2), from main d1bb7bdd (#98: E1 squashed at exactly 6b04cd6,
main's tree equal to E1's head), in the worktree .gate/e2. The main folder's checkout stays at d03fefa.

## Last pushed commit
This card's commit, on step 1 (e6f8006, 82ab0a8), released by security-auditor's answer (dependency-check.md beside
this card: the three files' sha256 as it reviewed them); on main d1bb7bdd. The pushed card before it: 911b38c.

## Done
- E1 merged as #98 (d1bb7bdd) by his Advisor on the advisor agent's APPROVE. One Medium, named to him for his veto:
  ADV98-M1, the bounds test's bar moved from 1 ms to 5 ms after the data (one STATUS line in E2's row).
- E2's plan (.gate/notes/level-tool/plan-e2.md, outside git): revision 1 REVISE, revision 2 APPROVE on 9 conditions
  (plan-e2-review-2.md, quoted byte for byte in its section 15). Risk tier 1. Merge class needs-mustafa whatever E2-GATE
  answers (condition 8: his go for the exact head, after his Brave check or his own words that BOARD-LOOP point 4 covers E2).
- The before render of main's tool page, from a local dev build (TOOL-SOURCE's wasm-bindgen): .gate/renders-e2.
- Step 0 (68a7919, docs only): E1's row merged and archived by script, E2's row in its place; EDITOR_V2 section 0 quoted
  from DECISIONS; EA-E1-F2 and ADV-E1-L6 lines; his Advisor named. Gate --no-smoke PASS; repo map OK.
- Step 1 (e6f8006, 82ab0a8): the door verdict.ts and ./verdict (a Worker that throws at set-up is ended); the
  scan's ALLOWED entry (:152-154), toolMayName's three/webgpu (:287-293); three and @types/three 0.187.0 for the tool;
  check.test.ts, three.test.ts, the pin, the hook __shambleJudge. Gate PASS. Against DEP-HOLD's words, one local dev
  build of this held tree ran before the answer (plan 16 (6)): nothing installed; its output is no evidence; CI is.
- security-auditor on step 1 (.gate/notes/level-tool/sa-e2-step1.md): hold released for exactly the three hashes;
  APPROVE on C1 to C3 for steps 3 and 6 (plan 16, last entry); Lows only. SA-E2-1, -7 (c) open for the next verdict.ts change.

## Next
- Step 1's board status (scan lines, lockfile diff); steps 2 to 7 by the plan; E2-FILES answered before step 3.
- Counted lines (condition 9): 401 (code 112, tests 289). Command: git diff --numstat origin/main...HEAD -- packages/,
  column 1 summed; tests are files under packages/e2e/ and files named *.test.ts. Stop line 5,280; estimate about 4,800.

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
- E2-FILES: main.ts (packages/editor) and play.spec.ts (packages/e2e/tests/editor), written by lane 1 in L1 and L2, sit
  in lane 3's folders by his item 8; E2 changes them again in steps 3, 5 and 6. My pick: lane 3's files, go on.
- Answered, all (a): TOOL-DOOR, VERDICT-DOOR (built by lane 3 in E2), RATING (second), MAP-V2-TIES, STATUS-ROOM, CARD-WAIT,
  SCAN-LINES (with conditions), E2-GATE (renders and art-director stand in; dev zip at READY), CHROMIUM-ROOM (16 minutes kept).
