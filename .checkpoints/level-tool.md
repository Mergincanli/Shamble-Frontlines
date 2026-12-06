# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Build Mustafa's level tool, version 1, as section 8 cuts it: E1 (the level document, merged as #98), E2 (the page and
the first box, with VERDICT-DOOR: now), E3 (play from here, on PLAY-TAB as he kept it on 5 December), E4 (the test
pawn, the gym, the underlay, radial copies). One change-set at a time, plan first. His start block of 5 December
(lane 3) is the instruction. The board add-on is active.

## Branch
claude/editor-e2-17965398531454 (stands in for cs/editor-e2), from main d1bb7bdd (#98: E1 squashed at exactly 6b04cd6,
main's tree equal to E1's head), in the worktree .gate/e2. The main folder's checkout stays at d03fefa.

## Last pushed commit
This card's commit, the branch's first, on main d1bb7bdd.

## Done
- E1 merged as #98 (d1bb7bdd) by his Advisor on the advisor agent's APPROVE. One Medium, named to him for his veto:
  ADV98-M1, the bounds test's bar moved from 1 ms to 5 ms after the data (one STATUS line in E2's row).
- E2's plan: revision 1 sent back by the advisor agent (REVISE, 16 changes, design unchanged); revision 2 written
  (.gate/notes/level-tool/plan-e2.md, outside git) with the 16 changes, his Advisor's conditions after #98 and the
  points found on reading the code again.

## Next
- The advisor agent's bounded look at revision 2. On APPROVE: the first commit after this card (STATUS: E1's row
  rewritten as merged and moved to the archive by script, E2's row in its place; the docs Lows of #98), then the plan's
  steps 1 to 7. Step 1 changes a manifest and the lockfile, so it is held (DEP-HOLD) until security-auditor answers on
  exactly that content and the dependency-check file names that answer.

## Carried from E1, in full (ADV-E1-FX-L3: STATUS names these by id only)
- ADV-E1-L1 and -L2: done in #98's text.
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
- TE-E1-FX-L2: STATUS called the PR text's edits (ADV-E1-L1, -L2) done one step before the PR text held them.
- ADV-E1-FX-L1: the PR text's Evidence line says a792be7's tree "is the head's plus this card"; a792be7 holds
  f47c71a's card, not 74eb0e7's (wording).
- ADV-E1-FX-L2: STATUS line 24 lists TE-E1-M1 under "Its Mediums" while saying it was relabelled High (wording).
- ADV-E1-FX-L3: the ids above had their full text in no durable place; this card and E2's first STATUS commit carry it.

## Open questions (with his Advisor; none for Mustafa)
- The visual gate of E2 (E2-GATE): renders and art-director's review as the stand-in, with a development zip of the
  final head for him at READY (my pick), or his own Brave check first.
- CI's Chromium time (CHROMIUM-ROOM): after E2 the slowest Chromium run seen nears its 16 minutes. My pick, more room
  through two lines of toolchain.yml, would need his go; E2 caps its own share either way.
- Answered: TOOL-DOOR (a), VERDICT-DOOR (a, built by lane 3 in E2), RATING (a, second), MAP-V2-TIES (a), STATUS-ROOM
  (a), CARD-WAIT (a), SCAN-LINES (a, with lane 1's no-objection; its conditions are in E2's plan).
