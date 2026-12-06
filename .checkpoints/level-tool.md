# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Build Mustafa's level tool, version 1, as section 8 cuts it: E1 (the level document, in Node), E2 (the page and the
first box, with VERDICT-DOOR), E3 (play from here, on PLAY-TAB as he kept it on 5 December), E4 (the test pawn, the
gym, the underlay, radial copies). One change-set at a time, plan first. His start block of 5 December (lane 3) is the
instruction. The board add-on is active.

## Branch
claude/bold-hawking-l4oysb (the session's branch; stands in for cs/editor-e1), from main 67a3669b (#95). Main 8e860d6b
(#96) and main 0d4196fb (#97) taken in by merges in the worktree .gate/e1-take (f0ab1f2, abd0390), never rebased;
pushed from there as `git push origin e1-take:claude/bold-hawking-l4oysb`. The main folder's checkout stays at d03fefa.

## Last pushed commit
4477300 (the card out after main 0d4196fb was taken in; CI's gate, smoke and toolchain green on it); this card on top.

## Done
- E1's plan: REVISE on revision 1, APPROVE on revision 2 with 3 conditions, each met; amendments 1 to 5 in its section
  16 (.gate/notes/level-tool/plan-e1.md, outside git). Steps 1 to 7 pushed, CI's gate, smoke and toolchain green on each.
- The one review pass at 53575f8: three APPROVE, no Critical or High; its Mediums and Lows by id in E1's STATUS row.
- The advisor agent's look at 4477300: REVISE (its notes: .gate/notes/level-tool/advisor-e1-final-head.md, outside
  git). That head's own CI run measured a bounds change at 512 shapes at 0.820 ms (median) against the 1 ms
  assertion, so it relabels test-engineer's Medium TE-E1-M1 as High: one fix pass, plan amendment 5 (a change at 512
  shapes at most 1 ms; a bounds change, one pass over every list, at most 5 ms; both still measured and printed).
- Its rulings: (a) SA-E1-L1 stays Low, on reach alone, and binds E2's plan (its fixes (a) and (b), with tests, before
  any command is built from data); (b) #88's M3 stays open for EDITOR_V2.md:174 and :186-187 (EA-E1-F2, Medium),
  closed for section 0 (ii) and section 8's cell; (c) the closures the finders judged hold, and the collision tree's
  depth stays open, carried to VERDICT-DOOR in E2; (d) TE-E1-M1 is High, fixed by amendment 5; (e) risk tier 1,
  needs-mustafa, no Brave check. Its Lows ADV-E1-L1 to -L8 (L1 and L2 are for the PR text).

## Next
1. The fix commit, nothing else in it: commands.test.ts:463 (the title) and :482 (the bounds median at most 5 ms at
   512 shapes), adding no line; STATUS line 3 (one entry) and line 24 (the TE-E1-M1 clause, the review sentence so it
   no longer says no fix pass, rulings a to e and the look's Low ids). Gate; push; CI; test-engineer's one look at it.
2. The card with the PR text brought up to date (amendment 5, the fix commit's CI runs and medians, the rulings,
   ADV-E1-L1 and -L2, five amendments), then the card out; one push; CI; the advisor agent's look, bounded to the fix,
   the card out, CI and main; then READY on the board with the rulings in one thread line.
- Before each push and before READY: git fetch origin main, then git merge-base --is-ancestor origin/main HEAD.

## Open questions (with his Advisor; none for Mustafa)
- None open. Answered: TOOL-DOOR (a), VERDICT-DOOR (a, built by lane 3 in E2's plan), RATING (a, second),
  MAP-V2-TIES (a), STATUS-ROOM (a, done in step 7; the PR text names the move).
