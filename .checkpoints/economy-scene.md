# Card: the economy scene (cs/economy-scene; Builder V5, lane 2)

**Goal.** Mustafa's grey-box economy scene (his paste of 6 December) in pull requests that each start after the previous
one merges: PR 1, the shared build step (merged as #104); 2a, the bench and the full bridge; 2b, the page's modules, its
test, the renders and the development zip. Grey boxes and a readable text style only; nothing wired into the game; the
bridge's CI test fails the moment a rules change breaks it.

**Branch.** `claude/optimistic-albattani-mdoonz`, which stands in for `cs/economy-scene` (this cloud session may push
only this branch); worktree `.gate/step-2-6`; the main folder is never switched. Main `c354b11e`, taken in by a merge
(`106de987`), its tree equal to main's, so 2a's count starts at 0.

**Last pushed commit.** This card's, on `ae4f7e3f`.

## Done
- PR 1 merged as #104 (squashed at exactly `83f26921`, main `c354b11e`). Its open security Low N4 is his to veto.
- 2a's plan (`plan-2a.md` in the notes folder): the advisor agent's APPROVE on 13 conditions (no Critical or High),
  each written into the plan. The bridge's 5 native tests pass on main.

## Next
1. Build 2a in this order, so a split costs nothing: M1's fix, the two walls, the harvesters and the buy (bench, members,
   codes, native tests, spec cases); then buildings, the hold and repair. Gate and the card at each finished step.
2. The one review pass at extra high effort (engine-architect, rust-reviewer, test-engineer), one fix pass for Critical
   and High, CI green on the final head, the advisor agent's look, READY with the class (ready, by its reading).
3. Before the push: lanes 1 and 3 and the rules builder told the files and the rules items the bridge binds.

## Open with his Advisor
- The size question (2a counted part by part at about 1,200 lines after the review's conditions, against the 770 of
  plan revision 2): (a) a stop line of 1.5 times it by his rule, (b) a split, harvesters and the buy first, then
  buildings and repair, (c) keep 1,155. Until it answers, the stop line is 1,155.

## Carried, with homes
- M1 (a silo period of 61 s or more turns the silo test red falsely): the silo tests step a tick at a time and assert on
  the silo's own event, in 2a.
- engine-architect's Low 1: the source wall as a text rule in `packages/e2e/tests/economy-scene/walls.spec.ts` (every
  package's sources and pages but the scene's and e2e's); the crate wall in the bridge's own `tests/no_dependents.rs`.
- rust-reviewer's L2 (the overflow-checks catch-all): to N4's small pull request, security-auditor seated, while 2a
  changes none of the five dependency-hold files. L3: a doc line in the bridge.
- For 2b: the host's failure path (engine-architect's Low 3, rust-reviewer's L1); Low 4 for lane 1; focus 6's lines for
  the drafts' next revision.
- 2a's first STATUS commit: #104's row as merged (the class needs-mustafa for N4, merged under BOARD-LOOP points 4 and 5,
  N4 not closed), its three wording fixes, edited in one commit and moved to the archive in the next; 2a's row carries
  every open id.

## Open questions for Mustafa: none

## Facts for whoever picks this up
- The plans, their reviews, PR 1's review pass and the final looks are notes outside git, in `.gate/notes/economy-scene/`
  of the main folder.
- The pinned wasm-bindgen 0.2.130 is in `.gate/tools/wb-0.2.130/x/` (size and sha256 as CI's); builds need
  SHAMBLE_WASM_BINDGEN set to it. The gate's smoke needs headless shell 1194: 1243 is linked under that name in a
  scratch folder (PLAYWRIGHT_BROWSERS_PATH). The kit denies npx, npm run and npm test: harnesses in `.gate/*.mjs`.
- Counted lines: `git diff --numstat origin/main...HEAD`, added plus removed, without the two lockfiles and
  `.checkpoints/`.
