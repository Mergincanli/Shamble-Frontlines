# Card: the economy scene (cs/economy-scene; Builder V5, lane 2)

**Goal.** Mustafa's grey-box economy scene (his paste of 6 December) in three pull requests, each after the previous
one merges: PR 1, the shared build step (merged); 2a, the bench and the full bridge (about 770 counted lines, stop line
1,155); 2b, the page's modules, its test, the renders and the development zip (about 910, stop line 1,365). Grey boxes
and a readable text style only; nothing wired into the game; the bridge's CI test fails the moment a rules change breaks
it.

**Branch.** `claude/optimistic-albattani-mdoonz`, which stands in for `cs/economy-scene` (this cloud session may push
only this branch); worktree `.gate/step-2-6`; the main folder is never switched. Main `c354b11e`, taken in by a merge
(`106de987`, git's default message: the hook refuses an amend), its tree equal to main's (`git diff origin/main HEAD`
is empty), so 2a's count starts at 0.

**Last pushed commit.** This card's, on `106de987`.

## Done
- PR 1 merged as #104: squashed at exactly `83f26921` (main `c354b11e`, trees equal `19c45a71`), after CI green on that
  head and the advisor agent's APPROVE. Its open security Low (N4, inherited from main: the production checks read only
  lower-case `.html`, `.js` and `.css` names) is named to Mustafa as his to veto.

## Next
1. 2a's plan step: a short plan for 2a against main `c354b11e`, from plan revision 2's 2a (the bench and the full
   bridge: the harvester's route, a harvest trip paying out, a buy, the buildings' health, as the rules give them),
   plus what PR 1 carried (below), with exact symbols, files, evidence and reviewers.
2. The advisor agent's plan review (a general agent reading main's `.claude/agents/advisor.md`); no edit before its
   APPROVE. MODEL: 2a is the bridge, rated first, built here on Opus 5.5 at max by the economy-model answer (a).
3. Build, gate, the one review pass, one fix pass, CI green on the final head, the advisor agent's look, READY with the
   class; lanes 1 and 3 told the shared files and lines before each push.

## Carried into 2a
- M1 (Medium): a silo period of 61 s or more, which the rules allow, turns the silo test red falsely (one step call
  stops at a minute of ticks): step in a loop, in `lib.rs`'s test and in `bridge.spec.ts`.
- engine-architect's Low 1: a source rule that the client, the players' Worker and the level tool name nothing of the
  scene, and a rule that no crate depends on `economy-bridge` (today the client's three tool-only doors `./start`,
  `./map`, `./verdict` are unchecked in the tool's run, development builds only).
- rust-reviewer's L2 (a crate only the bridge had falls under the release profile's overflow-checks catch-all,
  `Cargo.toml:45-46`, which the build checks hold against the players' crate tree only) and L3 (the placeholders could
  drift unseen once the tuning moves to content): weigh both in the plan.
- 2a's first STATUS commit: the scene's row (it still says "(not yet opened)" and waits on a merge word: stale); its
  "messages unchanged" against the one changed build print line (`build.mjs:355`, "the development-only pages' chunk
  check"); `worker.ts` is 11 lines, not 12; the catch-all named as the overflow-checks one, and focus 6's items listed;
  M1 stays a STATUS line until fixed.
- For 2b: the host's failure path (a `.catch`, the timer stopped, the failure posted: engine-architect's Low 3,
  rust-reviewer's L1); optional run members for a page without a Worker (Low 4, for lane 1); the decision drafts'
  lines (focus 6: the bridge among ADR 0002's sim builds, the no-dependents rule, part 5 scoped to the player's build,
  part 11 beyond the level tool, the row's need and exit).
- N4's own small pull request, security-auditor seated, when his Advisor says (one open pull request at a time).

## Open questions for Mustafa: none

## Facts for whoever picks this up
- The plan, its two reviews, PR 1's review pass, the fix ruling and the final looks are notes outside git, in
  `.gate/notes/economy-scene/` of the main folder.
- The pinned wasm-bindgen 0.2.130 is in `.gate/tools/wb-0.2.130/x/` (size and sha256 as CI's); builds need
  SHAMBLE_WASM_BINDGEN set to it. The gate's smoke needs headless shell 1194: 1243 is linked under that name in a
  scratch folder (PLAYWRIGHT_BROWSERS_PATH). The kit denies npx, npm run and npm test: harnesses in `.gate/*.mjs`.
- Counted lines: `git diff --numstat origin/main...HEAD`, added plus removed, without the two lockfiles and
  `.checkpoints/`.
