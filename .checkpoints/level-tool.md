# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Build Mustafa's level tool, version 1, as section 8 cuts it: E1 (the level document, its commands, save and open,
in Node), E2 (the page: plan and 3D views, place, select, move and resize boxes and ramps, typed numbers, copy and
open: the first box), E3 (play from here and spawn from here, on PLAY-TAB as he kept it on 5 December), E4 (the test
pawn, the metrics gym, the underlay, radial copies at 2 and 4 slices). One change-set at a time, plan first.
His start block of 5 December (lane 3) is the instruction. The board add-on is active.

## Branch
claude/bold-hawking-l4oysb (the session's branch; stands in for cs/editor-e1, then the next E step), from main
67a3669b (#95). Main 8e860d6b (#96) taken in at step 7 by a merge (f0ab1f27), never rebased, in the worktree
.gate/e1-take (local branch e1-take, pushed as `git push origin e1-take:claude/bold-hawking-l4oysb`); all work goes
on there; the main folder's checkout stays at d03fefa and pushes nothing more. The card is committed there by hand.

## Last pushed commit
53575f8 (E1 step 7: f0ab1f27 the take-in, 8f03c72 and 53575f8 the docs lines); the card's commit above. Gate PASS
with --no-smoke in the worktree. Steps 1 to 6 CI green (gate, toolchain; step 6 on d03fefa, run 47600075525).

## Done
- Guard check (his item 2): `git merge --ff-only HEAD~1` raised a prompt; he denied it; nothing ran. His block saved
  outside git by script (sha256 9761ad70...e2cd); #88's text by `gh api .../pulls/88 --jq '.body'` (261686ec...1e0e).
- E1's plan: revision 2 APPROVE on 3 conditions, written in (.gate/notes/level-tool/plan-e1.md, review beside it).
  Amendments 1 to 4 in its section 16 (for the PR summary and the advisor agent's look at the final head).
- Step 1, 017fd50: DECISIONS gains LANE3, PLAY-TAB, ROADS-ROOM, VERSION-1, HELPERS-WHEN by script; EDITOR_V2's lines.
- Step 2, e3968ab: the door (TOOL-DOOR (a)): packages/client/src/app/map-door.ts and the one exports line "./map"
  (lane 1's files; named in the summary); door.test.ts in packages/editor. Security-auditor's dependency check:
  release, no findings (.checkpoints/level-tool/dependency-check.md; five watch items for the close).
- Steps 3 to 5, b62b2c3, 13e0ddd, f608402: rules.ts (tied to map.rs, json.rs, bundle.rs and the schema, MAP-V2-TIES
  (a); 17 tests), level.ts (open's six cases, save; 12), commands.ts and history.ts (24 and 11): judged first, all or
  nothing, replay never judges, 1,000 steps, the saved mark. In CI on d03fefa: open and save at the caps 2.33 and
  1.22 ms (median of 7); a command at 512 shapes: change 0.029 ms, bounds 0.416 ms (at 2,048: 0.073, 1.581).
- Step 6, d60b7f7 and 34e1017: random-run.ts and play-copy.ts with their tests (4 and 4); verdict.spec.ts. In CI on
  d03fefa: the editor's 94 tests pass; run A, 1,000 commands from 1,134 proposals in 82.9 ms, every cap, the nine tries
  refused in their own words, no fault; its 1,000 levels each taken by the players' own start in 7.0 s over four tests
  (stop line 3 minutes); the Chromium run 63 tests in 9.0 minutes of its 16 (stop line 13). 15 planted faults caught.
- Step 7, f0ab1f27, 8f03c72, 53575f8: main taken in; STATUS by STATUS-ROOM (a): #88's row rewritten as merged, then
  moved by script byte for byte to the archive's "In flight"; E1's row with its open ids and "To carry" list (copied
  byte for byte); EDITOR_V2's two claims narrowed (engine-architect's M2); REPO_MAP's three rows (its check passes).
- Size: 2,786 lines of code and tests (git diff --numstat from 67a3669 over packages/; 910 in step 6), about 50 of docs.

## Next: step 8, the close
- CI on 53575f8 (docs only, so it must stay green).
- The review pass: engine-architect, test-engineer, security-auditor at extra-high effort, on `git diff origin/main
  HEAD` in the worktree (brief: scratchpad review-brief-e1.md and review-asks-e1.md; notes in .gate/notes/level-tool/).
- The fix pass for Critical and High (a security Medium that is a real defect rides along); a High's fix gets one
  look by its finder; Mediums one line in STATUS; Lows no push.
- The PR text in the card; the card and dependency-check.md out of the tree in a commit CI runs; CI green on it; the
  advisor agent's look at that head (told of the plan's section 16); READY on the board.
- PR summary names: map-door.ts and the exports line; amendments 1 to 4; the STATUS move; the defaults for his veto
  (open's and each rule's fixed sentences, NO_ENTRY, NO_PLACE, EMPTY_BATCH; the history limit 1,000; 1 MiB; repeated
  ids refused; -0 turned to 0; a text not in the game's form opens with rewritten; the conservative saved mark).
- Stop line 4,000 counted lines; first box about 10 to 12 December.

## Open questions (with his Advisor; none for Mustafa)
- None open. Answered: TOOL-DOOR (a), VERDICT-DOOR (a, built by me in E2's plan), RATING (a, second), MAP-V2-TIES (a),
  STATUS-ROOM (a: done in step 7; the PR summary names the move).
