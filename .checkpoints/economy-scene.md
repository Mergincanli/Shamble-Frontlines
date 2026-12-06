# Card: the economy scene (cs/economy-scene; Builder V5, lane 2)

**Goal.** Mustafa's grey-box economy scene (his paste of 6 December): a page for development builds only, in its own
package, run on the rules as they are (`crates/sim/src/loop_rules/`) through a small Wasm bridge of its own; a
harvester box on a fixed route, building boxes with health bars, a terminal with a plain buy menu, money on screen.
Grey boxes and a readable text style only. Nothing wired into the game; the buy menu and the money display are
written to carry over; the scripted harvester and buildings are a test bench. A break of the bridge by a rules change
shows in CI.

**Branch.** `claude/optimistic-albattani-mdoonz`, which stands in for `cs/economy-scene` (this cloud session may push
only this branch). Worktree `.gate/step-2-6` (the main folder is never switched).

**Last pushed commit.** `f494a152` (the card). This push adds `224fb41f` (the crate, the page's stub, the locks)
and this card. Main is still `ba4be1f0`; the branch took it in by a merge (`0daa0aaa`), so its PR is squashed.

## Done
- The plan, revision 2: the advisor agent's plan review said APPROVE with 5 conditions, all taken in.
- His Advisor's three answers: ECON-HEALTH (a), building health is a scene value named a test bench, its only rules
  contact the repair tick's pay. ECON-BUILD (a) as narrowed: I write the shared step as its own small PR, first and
  alone, no vite change; lane 1 adds the look page as one more run after its aim line, so the run list stays easy to
  extend; lane 1 and the level tool chat are told the files and lines before each push; READY as usual; his Advisor
  merges it before the scene. ECON-MODEL (a): built here at the highest effort; engine-architect and rust-reviewer
  review it; its CI test must fail the moment a rules change breaks it; the shared step rates second.
- The dependency hold (CHECKPOINTS section 3): security-auditor released exactly five files, no finding; the record is
  `.checkpoints/economy-scene/dependency-check.md` (it leaves the tree before READY).
- `224fb41f`: `crates/economy-bridge` (5 native tests pass, clippy clean, fmt clean, wasm32 release 89,465 bytes) and
  the stub of `packages/economy-scene` (both type checks and 4 vitest tests pass). Gate PASS before the push.
- Lane 1 and the level tool chat told this push's shared lines: the root manifest's comment (lines 14-17), Cargo.lock
  +8 (the crate's entry), package-lock.json +9 (the package's two entries).

## Next
1. The build run, told to lane 1 and the level tool chat with exact lines before that push: in build.mjs the bridge
   build (release, its own target folder) and one list of development-only page runs (the level tool, the scene) that
   one more entry extends; the fourth crate-features line. In build-checks.mjs the scene's page, assets folder and
   mark; filesByRun with the scene; the glue and Wasm rules on its run; the source scan. Refusing cases in its tests.
   The source rule in sources.spec.ts. The e2e: bridge.spec.ts (Node, on the real glue) and page.spec.ts.
2. The pinned wasm-bindgen by his full route; production and development builds on main and on the head; the player's
   and the tool's files compared byte for byte (the commit name masked); the scene's files only in development; CI
   time on main and on the head.
3. STATUS and REPO_MAP lines; gate; the count under 1,425; CI green; the review pass; one fix pass; the advisor's look
   at the final head; the record and this card out; READY with the dev zip's name, its sha256 and `node serve.mjs`.
4. Then PR 2 as two pull requests, each after the previous one merges: 2a the bench and the full bridge (about 770,
   stop 1,155), 2b the page's modules, the page test, the renders and the development zip (about 910, stop 1,365).
   Counted lines: `git diff --numstat origin/main...HEAD`, added plus removed, without the two lockfiles and
   `.checkpoints/`.

## Open questions for Mustafa: none

## Defaults taken, not asked
- PR 1's reviewers: engine-architect and rust-reviewer (ECON-MODEL), and security-auditor, whose dependency notes ask
  the review to check that production builds hold neither the scene's page nor its Wasm.
- The bridge gives three more reads than the plan's PR 1 list (the tick rate, the silo's pay and period) and its step
  returns the ticks taken; told to the reviewers.
- READY names the development zip, its sha256 and `node serve.mjs` (LOOK-ROUTE (a)); renders stand in for his Brave
  check (his paste, item 5), with the art-director's review. STATUS is at its cap: my merged #72 row moves byte for
  byte to the archive's In flight table for the scene's row.

## Facts for whoever picks this up
- No wasm-bindgen program here yet. The gate's smoke needs Playwright's headless shell 1194; this container has 1243,
  linked under the old name in a scratch folder (PLAYWRIGHT_BROWSERS_PATH). The kit denies npx, npm run and npm test.
