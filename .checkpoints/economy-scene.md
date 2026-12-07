# Card: the economy scene (cs/economy-scene; Builder V5, lane 2)

**Goal.** Mustafa's grey-box economy scene (his paste of 6 December) in four pull requests, each started after the
previous one merges: PR 1, the shared build step (merged as #104); 2a, the bench and the bridge's part 1 (the
harvesters, the buy, M1's loop, the walls); then buildings, their health, the hold and repair bots (own plan, about 560
lines, stop line 840 counted from main; the plan names what is the rules' own, read only, and what is the bench's
value, with no damage rule in the bridge); 2b, the page, its test, the renders and the development zip, last. Grey
boxes and a readable text style only; nothing wired into the game; the bridge's CI test fails when a rules change
breaks it.

**Branch.** `claude/optimistic-albattani-mdoonz`, which stands in for `cs/economy-scene` (this cloud session may push
only this branch); worktree `.gate/step-2-6`; the main folder is never switched. Main `c354b11e` is the merge base.

**Last pushed commit.** This card's, on `79e46e50` (2a's head under review).

## Done
- PR 1 merged as #104 (squashed at exactly `83f26921`, main `c354b11e`). Its open security Low N4 is his to veto.
- 2a's plan (`plan-2a.md` in the notes folder): the advisor agent's APPROVE on 13 conditions, each written in.
- His Advisor's size rulings: 2a under a stop line of 1,575 with the count by the five parts at every push; then 2a
  ends at part 1 and buildings and repair get their own pull request (the split named in STATUS's row at `79e46e50`).
- 2a built and pushed:
  - `e080519d`: the bench (`src/bench.rs`), the bridge's members and codes, 18 native unit tests (bench 5,
    `src/tests.rs` 13), the crate wall (`tests/no_dependents.rs`);
  - `3eccd9a2`: `codes.ts`, the bridge spec (M1 by the silo's own event, the trip, the buy and its refusal, money
    moving, numbers past the last, the codes read against lib.rs), the source wall; each new test checked red first;
  - `7a6559a8`: two STATUS commits (#104's row archived; 2a's row) and the map lines; `79e46e50`: the split named.
- Checked locally (code as at 3eccd9a2): native tests, clippy (native and wasm32, -D warnings), fmt, the scene's 14
  browser tests, CI's five type checks, the scene package's two type checks; the gate PASS at `79e46e50`. Builds
  against main: production 6 of 6 equal, development 32 of 36 (the scene's 4 changed). Not run locally: the scene
  package's Vitest (the kit refused it; CI ran it green on `7a6559a8`). Count at `79e46e50`: 1,428 (bench 234, members
  and codes 393, native tests 505, spec 152, walls 131, docs 13).
- The rules builder and lanes 1 and 3 told what the bridge binds and the two walls, after the first two pushes (the
  plan's condition 12 asked for before; the summary says so).
- The review brief: `review-brief-2a.md` in the notes folder.

## Next
1. The one review pass at extra high effort: engine-architect, rust-reviewer, test-engineer, each writing its own
   `review-2a-<seat>.md` in the notes folder (PR 1's `review-<seat>.md` files stay as they are).
2. One fix pass for Critical and High (a Medium that is a real defect in the Rust core rides along); a Medium elsewhere
   is one STATUS line; a Low causes no push.
3. The card leaves the tree; CI green on that final head; the advisor agent's look at it; READY with the 10-to-15-line
   summary.
4. After 2a merges: the buildings-and-repair plan, then the page's.

## Carried, with homes
- rust-reviewer's L2 (the overflow-checks catch-all): to N4's small pull request, while the five dependency-hold files
  keep security-auditor's released sha256 (306697a5).
- For the page: the host's failure path (engine-architect's Low 3, rust-reviewer's L1). Low 4 for lane 1. Focus 6 in
  STATUS's line "For the decision drafts' next revision".

## Open questions for Mustafa: none

## Facts for whoever picks this up
- The plans, their reviews, the review passes and the final looks are notes outside git, in `.gate/notes/economy-scene/`
  of the main folder.
- The pinned wasm-bindgen 0.2.130 is in `.gate/tools/wb-0.2.130/x/` (size and sha256 as CI's); builds need
  SHAMBLE_WASM_BINDGEN set to it. The gate's smoke needs headless shell 1194: 1243 is linked under that name in a
  scratch folder (PLAYWRIGHT_BROWSERS_PATH). The kit denies npx, npm run and npm test: harnesses in `.gate/*.mjs`.
- Counted lines: `git diff --numstat c354b11e HEAD`, added plus removed, without the two lockfiles and `.checkpoints/`.
