# Card: the economy scene (cs/economy-scene; Builder V5, lane 2)

**Goal.** Mustafa's grey-box economy scene (his paste of 6 December): a page for development builds only, in its own
package, run on the rules as they are (`crates/sim/src/loop_rules/`) through a small Wasm bridge of its own; a
harvester box on a fixed route, building boxes with health bars, a terminal with a plain buy menu, money on screen.
Grey boxes and a readable text style only. Nothing wired into the game; the buy menu and the money display are
written to carry over; the scripted harvester and buildings are a test bench. A break of the bridge by a rules change
shows in CI.

**Branch.** `claude/optimistic-albattani-mdoonz`, which stands in for `cs/economy-scene` (this cloud session may push
only this branch). Worktree `.gate/step-2-6` (the main folder is never switched).

**Last pushed commit.** `c6c0c03` (the card); before it `03cfad3` (the card) and `0daa0aaa`: main `ba4be1f0` taken in
by a merge, the tree equal to main's (no force push; the pull request is squashed). Main is still `ba4be1f0`.

## Done
- The guard check, run once: `git merge --ff-only HEAD~1` in the main folder came back "Denied by user"; nothing ran.
- The reading list: CLAUDE.md, REPO_MAP, STATUS, DECISIONS (BOARD-LOOP, LEVEL-C3-PAYS), LOOP_V2 sections 3, 11 and 14,
  `loop_rules` (economy, income, tuning, view), and how the level tool's page entered the build (L1 #92, L2 #94).
- Three questions to his Advisor, each with my pick: ECON-HEALTH, ECON-BUILD, ECON-MODEL (below).
- The plan and the advisor's plan review (a general agent reading main's `.claude/agents/advisor.md`, because this
  session started before that file last changed): first REVISE, 12 changes; revision 2 APPROVE with 5 conditions, all
  taken into the plan (one open pull request at a time on the branch; PR 2's shape; the local test runner's limits;
  one READY line under ECON-BUILD (b); wording).

## Next
1. Wait for the three answers. Until they come nothing is edited, built or pushed but this card. ECON-MODEL gates all
   bridge code (the stub too); ECON-BUILD gates the shared build files and the root comment; ECON-HEALTH gates the
   bench's health, damage, repair bot and hold. Any answer outside the plan's two options brings the plan back to
   the advisor before any edit.
2. PR 1, the shared step alone (about 950 counted lines, stop line 1,425): the manifests first, security-auditor's
   answer on them (DEP-HOLD, CHECKPOINTS section 3) before any build; the stub crate and page; the third build run and
   its checks with refusing cases; the source rule; the fourth crate-features line; the Node bridge test on the stub;
   the byte-for-byte compare; reviewers engine-architect, security-auditor, test-engineer.
3. Then PR 2 as two pull requests, each after the previous one merges: 2a the bench and the full bridge (about 770,
   stop 1,155), 2b the page's modules, the page test, the renders and the development zip (about 910, stop 1,365).
   Counted lines: `git diff --numstat origin/main...HEAD`, added plus removed, without the two lockfiles and
   `.checkpoints/`.

## Open questions (to his Advisor; none for Mustafa yet)
- ECON-HEALTH: the rules hold no building health (the main line owns damage). Pick (a): a scene value named a test
  bench, whose only rules contact is the repair tick's pay; no damage rule in the bridge. (b) wait for the main line.
- ECON-BUILD: the page needs a third run in lane 1's build files (build.mjs, build-checks.mjs and its tests, the source
  scan, the root comment). The two lockfiles' entries stay with the new crate and package (both workspaces are globs).
  Pick (a): I write it, lanes 1 and 3 told first. (b) lane 1 writes it in a small pull request, as LOOK-BUILD.
- ECON-MODEL: his MODEL-FLAG of 2 December ties the model that builds a step to the step's rating, first or second.
  The page, its modules and the tests rate second; the bridge crate rates first in my reading (the one new boundary);
  I asked his Advisor to rate the shared step too (I rate it second). Pick (a): built here, engine-architect reviews
  the boundary. (b) a chat on the model for steps rated first builds the crate from the plan.

## Defaults taken, not asked
- READY names the development zip, its sha256 and `node serve.mjs` (LOOK-ROUTE (a)): previews carry production only.
- Renders stand in for his Brave check (his paste, item 5), with the art-director's review (as E2B-GATE (a)).
- PR 2 goes as two pull requests (2a, 2b), each at L1's scale; told to his Advisor.
- STATUS is at its 100-line cap: my merged #72 row moves byte for byte to the archive's In flight table for the
  scene's row. The parked step 2.6 lines stay out of this change-set (the plan review's change 8).

## Facts for whoever picks this up
- No wasm-bindgen program in this container yet (`SHAMBLE_WASM_BINDGEN` unset); the plan fetches the pinned one by
  his full route. Cargo and the wasm32 target are here; `npm ci` works. The kit denies npx, npm run and npm test.
