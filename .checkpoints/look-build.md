# Card: LOOK-BUILD, lane 1's build lines for the look test page (lane 1: Builder V10)
_Overwritten, never appended. Written 2026-12-09 14:20 UTC: the plan is with the advisor agent; no tracked file edited but the cards._
## Goal
His item 7 of 9 December: the picture track (lane 2) waits on lane 1's build lines for the look test page; not built,
so it is this seat's first pull request, small and on its own, while the reads of Shoot's plan run. A development
build writes `look.html` and its scripts under `look-assets/` beside the player's page, as a fourth Vite run with no
Worker and no WebAssembly; a production build never holds it. The page is a stub that lane 2 builds on.
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/look-build`; draft #115 follows it). Work
copy: the worktree `.gate/shoot-1`. Shoot's card lies beside this one (`.checkpoints/shoot-gun-fires.md`); both
leave the tree before this pull request is READY, and Shoot's comes back with the first push after it.
## Last pushed commit before this card: 1a0fa0bad646416fda4b2a47e981964d23da7f3d.
## The request
The picture track's card, `git show 2f5ed4cc11a110945218aa2b27fcdf9c9bb20e3b:.checkpoints/look-page.md`: 13 numbered
items for `build.mjs`, `build-checks.mjs`, its tests, `picture.ts:3` and `sources.spec.ts`, and the skeleton's two
files in `packages/client/src/look-page/`. One reading of mine: the skeleton's `look.html` is the 16 lines the
scene's page had at c354b11e, where the card read it, not the 47 it has on main.
## Done
- Not built on main: the two run lists hold only the tool and the scene (`packages/client/scripts/build.mjs:138-141`,
  `packages/client/scripts/build-checks.mjs:395-416`).
- The plan, outside git: `.gate/notes/shoot-1/plan-look-build.md`, 146 lines, sha256
  2659f10afe3e61b275bfd983a1374a10234d056ad654f63dd553c9748825df17. With the advisor agent for its review.
- The base for the proof that players get the same build: a production build of this tree before any edit, six
  files, their sha256 in `.gate/notes/shoot-1/look-build-base-production.sha256`.
- Facts found: the guard's rule, CI and gate files are `.claude/`, `.github/`, the `CLAUDE.md` files and seven files
  of `tools/` (`.claude/hooks/routine-guard.mjs:28-29`, `:35-48`), none of them touched; CI runs `build.mjs` by its
  path and names no development page (`.github/workflows/toolchain.yml:225-226`), so no CI line changes.
## The plan in short
- `build.mjs`: `lookDir`; a third `DEV_RUNS` entry `{ run: "look", worker: null, wasm: null }`; `buildDevPage` hands
  on no Worker chunk and no WebAssembly for it.
- `build-checks.mjs`: `LOOK_PAGE`, `LOOK_ASSETS`, `LOOK_MARK`; a field `worker` on every `DEV_PAGES` entry and the
  look's entry with `worker: false`; a new `noWasmProblems(files)` (no script of the run holds the Wasm's glue or
  the word WebAssembly; no file of it is a WebAssembly module, by its ending or its first four bytes);
  `builtPageProblems` holds the look run to it. A list that names a Worker where the other names none is refused.
- Tests: the mark test; the runs' order and the split; the pass case with the look run; each breach alone, in the
  build's own list. One test in `sources.spec.ts`: three only under `render/` and `look-page/`; nothing outside
  `look-page/` names its files; its files name only their own folder, `../picture.ts`, `@shamble/types` and three.
- The skeleton's two files; `picture.ts:3`'s comment; one line in STATUS, one row in REPO_MAP.
- Size as planned, by parts: `build.mjs` 25, `build-checks.mjs` 65, its tests 130, `sources.spec.ts` 45, the
  skeleton 28, `picture.ts` 2, STATUS and REPO_MAP 5: about 300.
- Evidence: the tests; the real development build (the page and its script, the look run read); the real production
  build, byte for byte the base's; the stub opened once from `serve.mjs`, by hand; the gate; CI on the exact commit;
  the browser tests' total, raw and at pace 1.3. No browser test is added.
- Reviewers, one pass: security-auditor, test-engineer, engine-architect. Who merges, my reading: nothing a player
  sees, hears or feels; no rule, CI, gate or kit file; so his Advisor after its own check. No Brave check.
## Next
1. The advisor agent's verdict on the plan (its ruling: `.gate/notes/shoot-1/advisor-plan-look-build.md`).
2. Build, the gate after every step; the one review pass; one fix pass; CI green; the advisor agent's look at the
   final head; the cards out of the tree; READY in the status thread.
3. If main moves in `build-checks.mjs`'s page checks first (another lane's small change is open there): main is
   taken in by a merge.
## Open questions for Mustafa
None. **The board add-on is active.**
