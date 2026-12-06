# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Build Mustafa's level tool, version 1, as section 8 cuts it: E1 (the level document, its commands, save and open,
in Node), E2 (the page: plan and 3D views, place, select, move and resize boxes and ramps, typed numbers, copy and
open: the first box), E3 (play from here and spawn from here, on PLAY-TAB as he kept it on 5 December), E4 (the test
pawn, the metrics gym, the underlay, radial copies at 2 and 4 slices). One change-set at a time, plan first.
His start block of 5 December (lane 3) is the instruction. The board add-on is active.

## Branch
claude/bold-hawking-l4oysb (the session's branch; stands in for cs/editor-e1, then the next E step), from main
67a3669b (#95). Main is now 8e860d6b (#96); taken in at step 7 through a worktree, never rebased.

## Last pushed commit
d60b7f7 and 34e1017 (E1 step 6: the seeded runs, the play copy, the verdict spec); the card's commit above. Gate PASS with
--no-smoke. Steps 1 to 5 CI green (gate, toolchain; step 5 on fba036f).

## Done
- Guard check (his item 2): `git merge --ff-only HEAD~1` raised a prompt; he denied it; nothing ran. His block saved
  outside git by script (sha256 9761ad70...e2cd); #88's text by `gh api .../pulls/88 --jq '.body'` (261686ec...1e0e).
- E1's plan: revision 2 APPROVE on 3 conditions, written in (.gate/notes/level-tool/plan-e1.md, review beside it).
  Amendments 1 to 4 in its section 16 (for the PR summary and the advisor agent's look at the final head).
- Step 1, 017fd50: DECISIONS gains LANE3, PLAY-TAB, ROADS-ROOM, VERSION-1, HELPERS-WHEN by script; EDITOR_V2's lines.
- Step 2, e3968ab: the door (TOOL-DOOR (a)): packages/client/src/app/map-door.ts and the one exports line "./map"
  (lane 1's files; named in the summary); door.test.ts in packages/editor. Security-auditor's dependency check:
  release, no findings (.checkpoints/level-tool/dependency-check.md; five watch items for the close).
- Step 3, b62b2c3: rules.ts, the tool's one file of map rules, tied by pattern to map.rs, json.rs, bundle.rs and the
  map schema (MAP-V2-TIES (a)); one refused case per rule (17 tests).
- Step 4, 13e0ddd: level.ts, open's six cases and save (12 tests); a level at every cap: 159,117 bytes; open and save
  at the caps, median of 7: 2.52 and 1.33 ms in CI.
- Step 5, f608402: commands.ts and history.ts (24 and 11 tests): judged first, all or nothing, replay never judges;
  1,000 steps, redo, the saved mark. A command at 512 shapes: change 0.015 ms, bounds 0.220 ms.
- Step 6, d60b7f7 and 34e1017: random-run.ts (the seeded run both suites share) and play-copy.ts, with random-run.test.ts (4) and
  play-copy.test.ts (4); verdict.spec.ts: run A's 1,000 levels as play copies of the built bundle, in four tests of
  250, one Worker a test, each match freed; the off-grid level refused in the loader's own words. Run A here: 1,000
  commands in 29 ms, every cap, the nine tries refused in their own words, no fault; largest copy 138,793 bytes, 91
  MiB in all. 15 planted faults caught (.gate/level-tool-mutants.mjs); the source scan passes on the stand-in.
- Size: 2,786 lines of code and tests (git diff --numstat from 67a3669 over packages/; 910 in step 6), 27 of docs.

## Next: CI on step 6, then step 7
- Stop-and-ask line: if the verdict spec's four tests of run A take more than 3 minutes together in CI, or the whole
  Chromium run passes 13 minutes of its 16-minute stop, I ask his Advisor before cutting any count.
- Step 7: main in through a worktree; STATUS by STATUS-ROOM (a); EDITOR_V2 :337 and :287-288 narrowed; REPO_MAP.
- Step 8, the close: engine-architect, test-engineer, security-auditor at extra-high effort; the fix pass; the card
  and dependency-check.md out of the tree; CI green; the advisor agent's look at the final head; READY.
- About 3,200 counted lines at the close, stop line 4,000; first box about 10 to 12 December.
- Local type checks and vitest are denied by the repository's settings: CI is the test run; code is pushed only after
  the previous toolchain run ends.

## Open questions (with his Advisor; none for Mustafa)
- None open. Answered: TOOL-DOOR (a), VERDICT-DOOR (a, built by me in E2's plan), RATING (a, second), MAP-V2-TIES (a),
  STATUS-ROOM (a: my editor-v2-plan row moves to the archive by script, rewritten as merged, its open ids carried in
  E1's row; the PR summary names the move).
