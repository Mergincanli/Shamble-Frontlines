# Card: the economy scene (cs/economy-scene; Builder V5, lane 2)

**Goal.** Mustafa's grey-box economy scene (his paste of 6 December): a page for development builds only, in its own
package, run on the rules as they are (`crates/sim/src/loop_rules/`) through a small Wasm bridge of its own; a
harvester box on a fixed route, building boxes with health bars, a terminal with a plain buy menu, money on screen.
Grey boxes and a readable text style only. Nothing wired into the game; the buy menu and the money display are
written to carry over; the scripted harvester and buildings are a test bench. A break of the bridge by a rules change
shows in CI.

**Branch.** `claude/optimistic-albattani-mdoonz`, which stands in for `cs/economy-scene` (this cloud session may push
only this branch). Worktree `.gate/step-2-6` (the main folder is never switched).

**Last pushed commit.** `03cfad3` (the card); before it `0daa0aaa`: main `ba4be1f0` taken in by a merge, the tree
equal to main's (no force push; the pull request is squashed).

## Done
- The guard check, run once: `git merge --ff-only HEAD~1` in the main folder came back "Denied by user"; nothing ran.
- The reading list: CLAUDE.md, REPO_MAP, STATUS, DECISIONS (BOARD-LOOP, LEVEL-C3-PAYS), LOOP_V2 sections 3, 11 and 14,
  `loop_rules` (economy, income, tuning, view), and how the level tool's page entered the build (L1 #92, L2 #94).
- Three questions to his Advisor, each with my pick: ECON-HEALTH, ECON-BUILD, ECON-MODEL (below).
- The plan, and the advisor's plan review (a general agent reading main's `.claude/agents/advisor.md`, because this
  session started before that file last changed): REVISE, 12 changes. The revised plan goes back to it.

## Next
1. The revised plan to the advisor; nothing is edited before its APPROVE.
2. No step that an open question decides starts before its answer: ECON-MODEL gates all bridge code (the stub too),
   ECON-BUILD gates the lockfiles and the shared build step, ECON-HEALTH gates the bench's health and repair bot.
3. Then two pull requests: first the shared step alone, at L1's scale (a stub crate and a stub page in the build, the
   build's new checks, the lockfile entries, the Node bridge test on the stub); then the scene (the bench, the full
   bridge, the page's modules, the page test, the renders and the development zip).

## Open questions (to his Advisor; none for Mustafa yet)
- ECON-HEALTH: the rules hold no building health (the main line owns damage). Pick (a): a scene value named a test
  bench, whose only rules contact is the repair tick's pay; no damage rule in the bridge. (b) wait for the main line.
- ECON-BUILD: the page needs a third run in lane 1's build files (build.mjs, build-checks.mjs and its tests, the source
  scan, the two lockfiles). Pick (a): I write it, lanes 1 and 3 told first. (b) lane 1 writes it in a small pull
  request, as LOOK-BUILD.
- ECON-MODEL: his MODEL-FLAG of 2 December ties the model that builds a step to the step's rating, first or second. The
  page, its modules and the tests rate second; the bridge crate rates first in my reading (the one new boundary); the
  shared step's rating goes to him too. Pick (a): built here, engine-architect reviews the boundary. (b) a chat on the
  model for steps rated first builds it.

## Defaults taken, not asked
- READY names the development zip, its sha256 and `node serve.mjs` (LOOK-ROUTE (a)): previews carry production only.
- Renders and the art-director's review stand in for his Brave check (E2B-GATE (a)).
- STATUS is at its 100-line cap: my merged #72 row moves byte for byte to the archive's In flight table for the
  scene's row. The parked step 2.6 lines (STATUS, the previews runbook) stay out of this change-set (the plan review's
  change 8: not the scene's scope).

## Facts for whoever picks this up
- No wasm-bindgen program in this container (`SHAMBLE_WASM_BINDGEN` unset), so `build.mjs` cannot run here yet; cargo
  and the wasm32 target are here; `npm ci` works. The kit denies npx, npm run and npm test: local checks run as node
  harness scripts under `.gate/`, and CI runs the real Vitest, tsc and Playwright.
- CI's order (toolchain.yml): `cargo test --workspace --locked`, then `npm test --workspaces`, then `build.mjs`
  (production, then development), the type check of the e2e specs, then the browser specs: the chromium project runs
  every folder of `packages/e2e/tests/` but `node/`, on the development build.
- A new manifest or lockfile is held until security-auditor's answer (`.claude/CHECKPOINTS.md` section 3, DEP-HOLD).
