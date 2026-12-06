# Card: the economy scene (cs/economy-scene; Builder V5, lane 2)

**Goal.** Mustafa's grey-box economy scene (his paste of 6 December): a page for development builds only, in its own
package, run on the rules as they are (`crates/sim/src/loop_rules/`) through a small Wasm bridge of its own; a
harvester box on a fixed route, building boxes with health bars, a terminal with a plain buy menu, money on screen.
Grey boxes and a readable text style only. Nothing wired into the game; the buy menu and the money display are
written to carry over; the scripted harvester and buildings are a test bench. A break of the bridge by a rules change
shows in CI.

**Branch.** `claude/optimistic-albattani-mdoonz`, which stands in for `cs/economy-scene` (this cloud session may push
only this branch). Worktree `.gate/step-2-6` (the main folder is never switched).

**Last pushed commit.** `7408b1e0` (the card, on `3baeb8b0`: the build run, its checks, its specs). This push adds
`17663be5` (the docs lines) and this card. Main is still `ba4be1f0`; the branch took it in by a merge (`0daa0aaa`).

## Done
- The plan, revision 2: the advisor agent's plan review said APPROVE with 5 conditions, all taken in.
- His Advisor's three answers: ECON-HEALTH (a), building health is a scene value named a test bench, its only rules
  contact the repair tick's pay. ECON-BUILD (a) as narrowed: I write the shared step as its own small PR, first and
  alone, no vite change; lane 1 adds the look page as one more run after its aim line, so the run list stays easy to
  extend; lane 1 and the level tool chat are told the files and lines before each push; READY as usual; his Advisor
  merges it before the scene. ECON-MODEL (a): built here at the highest effort; engine-architect and rust-reviewer
  review it; its CI test must fail the moment a rules change breaks it; the shared step rates second.
- The dependency hold: security-auditor released exactly five files, no finding; the record is
  `.checkpoints/economy-scene/dependency-check.md` (it leaves the tree before READY; the five still match).
- `224fb41f`: `crates/economy-bridge` (5 native tests) and the stub of `packages/economy-scene`.
- `3baeb8b0`: one list of development-only page runs (`DEV_RUNS`, `DEV_PAGES`), the level tool's messages unchanged;
  the scene's run (bridge build with the pinned wasm-bindgen, page, Worker); each run's checks; the source rule; two
  Chromium-project specs. Local: build checks 80 pass; node project 6 of 6; the scene's 6 Chromium tests pass in
  5.0 s; CI's five type checks pass after the builds (one fix: the Wasm bytes copied into a plain ArrayBuffer); main's
  and the head's builds compared byte for byte with the commit name masked: production 6 of 6 files equal, no scene
  file or mark; development 32 of 32 equal plus the scene's 4. Gate PASS. Count 1,260 (stop line 1,425).
- Lane 1 and the level tool chat told both pushes' shared lines before each push.

## Next
1. Done in `17663be5`: STATUS (the scene's row; my merged #72 row byte for byte to the archive's In flight top),
   REPO_MAP (the crate, the package, its pkg/, the e2e folder, five rows' sentences; the map check passes), the
   drafts' line. Count 1,281; gate PASS.
2. CI on the head: green, and the toolchain job's minutes against main's (ade70e30 took 22.6; main 25.2 and 25.5).
3. The one review pass at extra high effort: engine-architect, rust-reviewer, and security-auditor or test-engineer
   (to settle); one fix pass; the advisor's look at the final head; the record and this card out; READY with the dev
   zip's name, its sha256 and `node serve.mjs`.
4. Then PR 2 as two pull requests, each after the previous one merges: 2a the bench and the full bridge (about 770,
   stop 1,155), 2b the page's modules, the page test, the renders and the development zip (about 910, stop 1,365).
   Counted lines: `git diff --numstat origin/main...HEAD`, added plus removed, without the two lockfiles and
   `.checkpoints/`.

## Open questions for Mustafa: none

## Defaults taken, not asked
- The bridge gives three more reads than the plan's PR 1 list (the tick rate, the silo's pay and period) and its step
  returns the ticks taken; the scene's chunk rule reads the player's run only (the tool's source rule refuses scene
  imports; each run's glue and Wasm rules catch the bridge). Both told to the reviewers.
- READY names the development zip, its sha256 and `node serve.mjs` (LOOK-ROUTE (a)); renders stand in for his Brave
  check (his paste, item 5), with the art-director's review.

## Facts for whoever picks this up
- The pinned wasm-bindgen 0.2.130 is checked in `.gate/tools/wb-0.2.130/x/` (size and sha256 as CI's); builds need
  SHAMBLE_WASM_BINDGEN set to it. The gate's smoke needs headless shell 1194: 1243 is linked under that name in a
  scratch folder (PLAYWRIGHT_BROWSERS_PATH). The kit denies npx, npm run and npm test: harnesses in `.gate/*.mjs`.
