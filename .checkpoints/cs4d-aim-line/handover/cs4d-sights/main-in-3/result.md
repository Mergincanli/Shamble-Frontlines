# Main's last take-in into the aim line's branch: what was done and what it showed (outside git)

Written 2026-12-09 08:23 UTC by Builder V9. His word: his message of 8 December, item 6. Steps: `RUNBOOK.md`.

## The facts
- Main taken in: 11c1077fa7ebf55f836ecd2f9c8190883c9eddb7 (fetched 2026-12-08 23:44 UTC and again 2026-12-09 08:15
  UTC: the same). Six merges since the base ddf117cf, oldest first: #107 (1df65f7, the economy scene's buildings and
  repair), #108 (3601476, the rules lane's 8b-2, respawn), #109 (9f03a93, the economy scene's page, 2b), #110
  (411d600, the level tool's E3), #112 (6bf2b80, the level tool's snap step), #111 (11c1077, the CI diet).
- The docs diet is not on main: STATUS and REPO_MAP have their old form, so his paragraph C's "take main's version"
  does not apply; both were resolved by script, both sides whole.
- The merge: `git merge --no-ff --no-commit 11c1077f…` in the worktree (2026-12-08 about 23:57 UTC), committed as
  **d5a1e3f72db1b1d72d1e874b9958f9fc9c27712f** (parents a57d2de4 and 11c1077f); message `commit-msg-merge.txt`.
  Pushed 2026-12-09 08:16 UTC (the worker had stopped for about 8 hours between the commit and the push).
- Conflicts: `docs/DECISIONS.md`, `docs/REPO_MAP.md`, `docs/STATUS.md`. `docs/archive/STATUS_ARCHIVE.md` merged by
  itself. No other file conflicted; outside docs main's merges touch `crates/sim/src/loop_rules/` (10 files),
  `crates/economy-bridge/`, `packages/economy-scene/`, `packages/editor/`, `packages/e2e/tests/editor/` and
  `tests/economy-scene/`, `hosting/`, `.github/workflows/gate.yml` and `toolchain.yml`, and
  `packages/client/scripts/docs-only-skip.test.mjs`. No file under `packages/client/src`.

## The three docs (each side saved first by `git show :N:<path> > stageN-<DOC>.md`, one file per command)
The stage files written from the merge's index are byte for byte the ones the trial ran on (sha256 compared), and
the three docs the scripts wrote in the merge are byte for byte the trial's results:
- `docs/STATUS.md` c544ab125f70b85738b47a5f02d59512c424e52d2c4103ed3d204400dffe5c71, 109 lines
- `docs/REPO_MAP.md` 0a177120c7a47d9d7e77b2bbf3296ac668c05b79597f552531e1c562d00946e4, 321 lines
- `docs/DECISIONS.md` 5b0679891588a1f3920ca6fb65e33de225e61f46a13e585db31c934859b26478, 332 lines

`node resolve-decisions.mjs merge` printed:
```
DECISIONS (merge): 1 of ours and 16 of main's entries merged by date; 332 lines (base 280, ours 292, main 320)
the hunk's order: 2026-12-07 DOCS-DIET (5), 2026-12-07 SMALL-FIX (9), 2026-12-07 BENCH-FREEZE (2), 2026-12-07 CI-DIET (7), 2026-12-07 AUDIT-BUGS (2), 2026-12-07 E2-DEFAULTS (4), 2026-12-07 EDITOR-POINTER (2), 2026-12-06 SLOPES-350 (1), 2026-12-05 TIER-SEEN (1), 2026-12-05 EARNED-CHURN (1), 2026-12-05 MOVED-600 (1), 2026-12-05 SHOWDOWN-AHEAD (1), 2026-12-05 OUT-BEFORE (1), 2026-12-05 RESTART-600 (1), 2026-12-05 SWITCHES (1), 2026-12-05 RULES-PACE (1), 2026-12-05 UNIT-LINES (1)
```
`node resolve-status-map.mjs merge STATUS` printed:
```
STATUS (merge): resolved, 109 lines (base 100, ours 108, main 101)
 - line 3: 87 entries (base 59, ours 66, main 80): ours' 4 new at the head, then main's 19, then the chain both share with ours' 3 and main's 2 older new ones at their places; 29897 characters
 - the base's row "| (not yet opened) | rules-docs, the rules builder's docs pull request…" [4410]: not in the result, byte for byte in the merged archive (line 181)
 - the base's row "| #94 | L2, the game's start on a handed bundle, by lane 1 (Builder V7…" [3620]: the older form of a row this branch rewrote; the newer form [3713] stands in the archive (line 189); 582 of the older form's 597 words stand in it in order
 - the base's row "| (not yet opened) | l2-scan-gaps, SEC-L2-1's remainder in the game's …" [3273]: the older form of a row this branch rewrote; the newer form [3422] stands in the result; 479 of the older form's 539 words stand in it in order
 - the base's row "| (not yet opened) | the economy scene's second pull request, 2a, the …" [4624]: the older form of a row main rewrote; the newer form [4786] stands in the archive (line 180); 756 of the older form's 778 words stand in it in order
 - the base's row "| (not yet opened) | E2b, the level tool's 3D view and its performance…" [23236]: the older form of a row main rewrote; the newer form [25332] stands in the archive (line 178); 3861 of the older form's 3952 words stand in it in order
 - In flight: 9 rows (base 8, ours 8, main 9); the eight open lines stand at lines 81 to 88
```
`node resolve-status-map.mjs merge REPO_MAP` printed:
```
REPO_MAP (merge): resolved, 321 lines (base 315, ours 320, main 316)
 - hunk 1: `crates/devtools/vectors/` (ours); `crates/economy-bridge/` (main)
 - hunk 2: `packages/client/scripts/docs-only-skip.test.mjs` (main, new); `packages/client/src/picture.ts` (ours); `packages/client/src/app/` (ours); `packages/client/src/app/content.ts` (ours)
 - hunk 3: `packages/e2e/tests/paced/paced.spec.ts` (ours); `packages/e2e/tests/editor/page.spec.ts` (main); `packages/e2e/tests/editor/play.spec.ts` (main); `packages/e2e/tests/editor/tool.spec.ts` (main); `packages/e2e/tests/editor/verdict.spec.ts` (both, alike); `packages/e2e/tests/economy-scene/` (main); `packages/e2e/tests/node/sources.spec.ts` (ours); `content/` (ours); `hosting/` (main)
```
What each script checks before it writes is in its head comment. Seen by eye besides: the resolved STATUS against
each side (`git diff --no-index stage2-STATUS.md resolved-STATUS.md`, and the same with stage3): against ours it
differs by main's changes only, against main by ours' only. After `git add`: `git diff --cached --check` printed
nothing; no marker line in the three docs or the archive; `git status --short` showed nothing unmerged.

## Line 3's order: what the sides hold (inspect-5.mjs)
No side's chain is in strict date order: going down, the date rises once in the base (entry 6 to 7), twice in ours
(3 to 4, 10 to 11), once in main (25 to 26). Main's own take-ins state their order in line 3 itself: main's entry 0
("this line keeps both branches' entries whole, E3's first, then main's"), entry 1 (the same words) and entry 6
("keeps both branches' entries whole, the page's three new ones first, then main's"). This branch's entry of
2026-12-07 (V8's take-in of ddf117cf) says "the aim line's two newest first, then main's, then the ones both share".
The result: this branch's four new (2026-12-08, 12-07, 12-07, 12-06), then main's nineteen (all 2026-12-07), then
the shared chain. So one entry of 6 December stands above nineteen of 7 December.

## Not changed by hand (for the advisor agent's ruling)
- No entry was added to line 3 for this take-in, and the aim line's row under "In flight" (22,627 characters, byte
  for byte this branch's) got no clause for it: its "Branch" cell lists the take-ins up to "main ddf117cf taken in
  by a merge after step j, 08a241bc", its "State" cell counts "at f3d66f43: 6,701 lines against main ddf117cf", and
  its first cell says "(not yet opened)" (the draft #114 is open since 8 December). Nothing in the row or in line 3
  says a take-in is still ahead (inspect-6.mjs, the watched words).
- The archive as git merged it: rows 178 to 190 of its "In flight" table are #106, #107, #105, rules-docs, #104,
  #72, look-carry, #89, #100, #98, #88, #94, #87. Main added the first four; this branch's one row is #94's (line
  189), where it stood before the take-in.

## The local checks on d5a1e3f7's tree
- The gate: GATE PASS (`gate-merge.log`). The map check: "repo map OK: 292 entries cover 116 required paths".
- The page's unit tests: 44 files, 460 tests passed (`client-suite-merge.log`); 448 before, and main's
  `docs-only-skip.test.mjs` holds 12. The heap test in that run: the 13 subject readings each "0 of 9 windows hold a
  byte"; the two planted ones 9 of 9. Tally: 69 runs, one event (run 36).
- The browser-free specs: 6 passed (`e2e-node-merge.log`).
- The production build with its checks: exit 0 (`build-production-merge.log`): "the built-file check: 127483
  instructions of the players' WebAssembly walked, and both twins' names read"; "the development-only pages' chunk
  check read 2 chunks of the player's run, holding 48 modules". Sizes: the script 867,701 bytes raw (867,709
  before), the WebAssembly 339,774 (337,450 before: the rules lane's code), the worker 10,251.
- The six heap files' sha256: unchanged (line.ts b2acde6c…, rows.ts 489c1fbc…, line-heap.loops.mjs a27f4722…,
  line-heap.test.mjs 23f5f2d8…, cast.ts d29d92be…, f32.ts 985dca4f…).
- The count against main 11c1077f: 6,740 (`numstat-merge-d5a1e3f7.txt`; raw with the recordings 6,987).
- `postUsed`'s exception: the merge changes under `crates/sim/src` only the ten files of `loop_rules/`; #108 is
  "tests only, not wired"; outside `loop_rules/` the sim names it once (`crates/sim/src/lib.rs:37`, `pub mod
  loop_rules;`), and `soldiers.rs:39` is a comment. No slot can empty yet: the open line stands as written.

## CI on d5a1e3f7 (started by the pull request, 2026-12-09 08:16 UTC)
gate and smoke: run 48259256239, both success (08:16:27 and 08:16:55 UTC). The card commit after it (0747408b,
`[skip ci]`) started no check and cancelled none. toolchain: run 48259256428, job 148148641927, success at 08:36:12
UTC (20 minutes); its log is `ci-toolchain-d5a1e3f7.log`:
- the docs-only step: "not docs-only, .checkpoints/cs4d-aim-line.md: every step runs" (line 205);
- the page's unit tests: 44 files, 460 tests passed (lines 3495 and 3496);
- the heap test (lines 3433 to 3489, `grep -n "under its calls"`): the 13 subject readings each "0 of 9 windows hold
  a byte"; the two planted ones 9 of 9. **Tally: 70 runs, one event (run 36).**
- the browser-free specs: 6 passed (line 3510); the sights' cases: 4080 lines, 3,201 cases in the release and the
  dev profile (lines 4002 and 4005);
- Chromium: 112 passed in 11.1 minutes (line 4217; 99 before the take-in: main brings the level tool's and the
  economy scene's cases); Firefox: 8 passed (line 4244).
