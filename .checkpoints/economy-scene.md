# Card: the economy scene (cs/economy-scene; Builder V5, lane 2)

**Goal.** Mustafa's grey-box economy scene (his paste of 6 December): a page for development builds only, in its own
package, run on the rules as they are (`crates/sim/src/loop_rules/`) through a small Wasm bridge of its own; a
harvester box on a fixed route, building boxes with health bars, a terminal with a plain buy menu, money on screen.
Grey boxes and a readable text style only. Nothing wired into the game; the buy menu and the money display are
written to carry over; the scripted harvester and buildings are a test bench. A break of the bridge by a rules change
shows in CI.

**Branch.** `claude/optimistic-albattani-mdoonz`, which stands in for `cs/economy-scene` (this cloud session may push
only this branch). Worktree `.gate/step-2-6` (the main folder is never switched).

**Last pushed commit.** `0daa0aaa`: main `ba4be1f0` taken in by a merge, the tree equal to main's (no force push; the
pull request is squashed). This card's own commit follows it.

## Done
- The guard check, run once: `git merge --ff-only HEAD~1` in the main folder came back "Denied by user"; nothing ran.
- The reading list: CLAUDE.md, REPO_MAP, STATUS, DECISIONS (BOARD-LOOP, LEVEL-C3-PAYS), LOOP_V2 sections 3, 11 and 14,
  `loop_rules` (economy, income, tuning, view), and how the level tool's page entered the build (L1 #92, L2 #94).
- Three questions to his Advisor, each with my pick: ECON-HEALTH, ECON-BUILD, ECON-MODEL (below).

## Next
1. The plan, short, then the advisor's plan review: a general agent that reads main's `.claude/agents/advisor.md`,
   because this session started on 26 November, before that file last changed (29 November).
2. Build by the approved plan: my own files first (the crate and its native tests, the page's modules against a typed
   interface with a fake), the shared build step when ECON-BUILD is answered.

## Open questions (to his Advisor; none for Mustafa yet)
- ECON-HEALTH: the rules hold no building health (the main line owns damage). Pick (a): a scene value named a test
  bench, whose only rules contact is the repair tick's pay; no damage rule in the bridge. (b) wait for the main line.
- ECON-BUILD: the page needs a third run in lane 1's build files (build.mjs, build-checks.mjs and its tests, the vite
  config, the source scan, the two lockfiles), about 400 lines. Pick (a): I write it, lanes 1 and 3 told first.
  (b) lane 1 writes it in a small pull request, as LOOK-BUILD.
- ECON-MODEL: by his MODEL-FLAG (2 December: Fable 5.2 only for steps rated first; a step rated second is built on
  Opus 5.5 at max) the page, its modules and the tests rate second; the bridge crate rates first in my reading (the
  one new boundary). Pick (a): built here, engine-architect reviews the boundary. (b) a Fable chat builds it.

## Defaults taken, not asked
- READY names the development zip, its sha256 and `node serve.mjs` (LOOK-ROUTE (a)): previews carry production only.
- Renders and the art-director's review stand in for his Brave check (E2B-GATE (a)).
- STATUS is at its 100-line cap: my merged #72 row moves byte for byte to the archive's In flight table for the
  scene's row; the parked step 2.6 lines (STATUS, the previews runbook) ride in this change-set.

## Facts for whoever picks this up
- No wasm-bindgen program in this container (`SHAMBLE_WASM_BINDGEN` unset), so `build.mjs` cannot run here; cargo
  and the wasm32 target are here.
- CI's order (toolchain.yml): `cargo test --workspace --locked`, then `npm test --workspaces`, then `build.mjs`
  (production, then development), then the browser specs: the chromium project runs every folder of
  `packages/e2e/tests/` but `node/`, on the development build.
- A new manifest or lockfile is held until security-auditor's answer (`.claude/CHECKPOINTS.md` section 3, DEP-HOLD).
- The rules builder's open branch changes no public part of the economy that the bridge would use (read 6 December).
