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
f608402 (E1 step 5: the commands and the history); the card's commit above it. Gate PASS with --no-smoke. Steps 1
(017fd50), 2 (e3968ab, card 47e8dfc), 3 and 4 (b62b2c3, 13e0ddd, card 28b1eb7): CI green (gate, toolchain).

## Done
- Guard check (his item 2): `git merge --ff-only HEAD~1` raised a prompt; he denied it; nothing ran. His block saved
  outside git by script (sha256 9761ad70...e2cd); #88's text by `gh api .../pulls/88 --jq '.body'` (261686ec...1e0e).
- E1's plan: revision 1 REVISE (12 text changes); revision 2 APPROVE on 3 conditions, written in
  (.gate/notes/level-tool/plan-e1.md, its review beside it). Amendments since (its section 16, for the PR summary):
  the door test in the tool's package; command values read through readMap into fresh copies; no id-to-index map.
- Step 1, 017fd50: DECISIONS gains LANE3, PLAY-TAB, ROADS-ROOM, VERSION-1, HELPERS-WHEN by script; EDITOR_V2's lines by
  script; the words check finds 16 of 16 pieces, two planted one-character changes each exit 1. CI green.
- Step 2, e3968ab: the door (TOOL-DOOR (a)): packages/client/src/app/map-door.ts and the one exports line "./map" in
  packages/client/package.json (lane 1's files; named in the summary); its test in packages/editor (door.test.ts).
  Security-auditor's dependency check: "yes, release it", findings none (.checkpoints/level-tool/dependency-check.md;
  notes .gate/notes/level-tool/security-auditor-dependency-door.md, five watch items for the close). CI green on
  47e8dfc: the bare name resolves in the type checks and in Playwright.
- Step 3, b62b2c3: rules.ts, the tool's one file of map rules (MAP-V2-TIES (a)): the caps, the aim's reach, both
  grids, the facing's range, on_grid, the id rule, the 1 MiB cap, each tied by pattern to map.rs, json.rs, bundle.rs and
  the generated map schema; one refused case per rule; a command's value read through readMap, fresh and frozen
  (rules.test.ts, 17 tests). The stub spec imports rules.ts.
- Step 4, 13e0ddd: level.ts, open's six cases and save (level.test.ts, 12 tests): fixed sentences that echo nothing;
  ids in a Set; the writer only on readMap's settled value (a 500,000-deep text refused without a throw); watch items
  1 to 3 answered in tests. A level at every cap: 159,117 bytes, 6,592 values; open and save at the caps, median of 7:
  1.61 and 0.87 ms here, 2.52 and 1.33 ms in CI on 28b1eb7.
- Step 5, f608402: commands.ts (add, remove, change, bounds, batch: judged first, all or nothing; replay never judges
  and throws on a step that does not fit) and history.ts (the level's one writer: 1,000 steps, redo, the saved mark),
  with commands.test.ts (24) and history.test.ts (11); ten planted faults on copies outside git, all caught (the
  script .gate/level-tool-mutants.mjs). A command's median at 512 shapes: change 0.015 ms, bounds 0.220 ms; at 2,048:
  0.049 and 0.851 ms. Plan amendment 4 (records carry the entry now beside `was`; the level handed out read only).
- Size so far: 1,883 lines of code and tests, 27 of docs.

## Next: step 6, the seeded runs, the play copy and the full Chromium spec
- random-run.ts (a 32-bit PRNG; runs A, B and C; tries counted per forbidden thing, renames counted); play-copy.ts
  (readBundle, the level saved under LOCAL_MAP, files in path order); verdict.spec.ts: run A's 1,000 results in four
  tests of 250, one Worker, the Wasm started once per test, each Sim freed, the off-grid level refused in the loader's
  own words.
- Then 7 (main in through a worktree; STATUS by STATUS-ROOM (a); EDITOR_V2; REPO_MAP), 8 (the close). About 3,200
  counted lines, stop line 4,000; first box about 10 to 12 December.
- Reviewers at the close: engine-architect, test-engineer, security-auditor (extra-high effort). Needs his go.
- Local type checks and vitest are denied by the repository's settings: CI is the test run; code is pushed only after
  the previous toolchain run ends.

## Open questions (with his Advisor; none for Mustafa)
- None open. Answered: TOOL-DOOR (a), VERDICT-DOOR (a, built by me in E2's plan), RATING (a, second), MAP-V2-TIES (a),
  STATUS-ROOM (a: my editor-v2-plan row moves to the archive by script, rewritten as merged, its open ids carried in
  E1's row; the PR summary names the move).
