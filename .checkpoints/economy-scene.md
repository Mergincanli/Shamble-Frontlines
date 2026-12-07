# Card: the economy scene (cs/economy-scene; Builder V5, lane 2)

**Goal.** Mustafa's grey-box economy scene (his paste of 6 December) in pull requests that each start after the previous
one merges: PR 1, the shared build step (merged as #104); 2a, the bench and the full bridge; 2b, the page's modules, its
test, the renders and the development zip. Grey boxes and a readable text style only; nothing wired into the game; the
bridge's CI test fails the moment a rules change breaks it.

**Branch.** `claude/optimistic-albattani-mdoonz`, which stands in for `cs/economy-scene` (this cloud session may push
only this branch); worktree `.gate/step-2-6`; the main folder is never switched. Main `c354b11e` is the merge base.

**Last pushed commit.** This card's, on `7a6559a8`.

## Done
- PR 1 merged as #104 (squashed at exactly `83f26921`, main `c354b11e`). Its open security Low N4 is his to veto.
- 2a's plan (`plan-2a.md` in the notes folder): the advisor agent's APPROVE on 13 conditions, each written in.
- His Advisor's size ruling for 2a: one change-set, stop line 1,575; post the count by the five parts at every push.
- 2a part 1, the harvesters and the buy, built and pushed:
  - `e080519d`: the bench (`src/bench.rs`), the bridge's members and codes, 18 native tests (`src/tests.rs`);
  - `3eccd9a2`: `codes.ts`, the bridge spec (M1 by the silo's own event, the trip, the buy and its refusal, money
    moving, numbers past the last, the codes read against lib.rs), the two walls; each fails on a planted break;
  - two STATUS commits (#104's row as merged, then moved to the archive; 2a's row) and the map lines: `7a6559a8`.
- Checked locally at 3eccd9a2: native tests, clippy (native and wasm32, -D warnings), fmt, the scene's 14 browser tests,
  CI's five type checks, the scene package's two type checks, the gate. Not run locally: the scene package's Vitest (the
  kit refused the command; CI runs it). Count at 7a6559a8: 1,428 (bench 234, members and codes 393, native tests 505,
  spec 152, walls 131, docs 13).
- The rules builder and lanes 1 and 3 told what the bridge binds and the two walls.

## Next
1. His Advisor's answer on part 2 (measured: about 2,035 with buildings and repair, past 1,575): I recommended ending 2a
   at part 1, with buildings, the hold and repair as their own plan and count. If it says build here, part 2 follows the
   plan's section and conditions 2, 4, 5 and 8, and I stop at 1,575.
2. The one review pass at extra high effort (engine-architect, rust-reviewer, test-engineer), one fix pass for Critical
   and High, CI green on the final head, the advisor agent's look, READY with the class (ready).
3. The card leaves the tree before READY.

## Carried, with homes
- rust-reviewer's L2 (the overflow-checks catch-all): to N4's small pull request, while the five dependency-hold files
  keep security-auditor's released sha256 (306697a5).
- For 2b: the host's failure path (engine-architect's Low 3, rust-reviewer's L1). Low 4 for lane 1. Focus 6 in STATUS's
  line "For the decision drafts' next revision".

## Open questions for Mustafa: none

## Facts for whoever picks this up
- The plans, their reviews, PR 1's review pass and the final looks are notes outside git, in `.gate/notes/economy-scene/`
  of the main folder.
- The pinned wasm-bindgen 0.2.130 is in `.gate/tools/wb-0.2.130/x/` (size and sha256 as CI's); builds need
  SHAMBLE_WASM_BINDGEN set to it. The gate's smoke needs headless shell 1194: 1243 is linked under that name in a
  scratch folder (PLAYWRIGHT_BROWSERS_PATH). The kit denies npx, npm run and npm test: harnesses in `.gate/*.mjs`.
- Counted lines: `git diff --numstat origin/main...HEAD`, added plus removed, without the two lockfiles and
  `.checkpoints/`.
