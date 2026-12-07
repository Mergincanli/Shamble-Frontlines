# Handoff card: look-page (the picture track, lane 2)

**Goal.** The look test page, Part B of the look tools plan (EARLY-LOOK (a)): one turning stand-in, engine hatching
beside painted hatching, inside lines on and off. It picks nothing (PAINT-TEST is his). Development builds only.
**Branch.** `claude/great-franklin-coeqon` (stands in for `cs/look-page`). It does not hold main past #103 yet: main
is taken in by a merge when the page starts (a trial merge conflicts in `docs/STATUS.md` and
`docs/archive/STATUS_ARCHIVE.md`; with main's side taken, the tree equals main's at c354b11e).
**Last pushed commit:** this card's commit, on 54062203 (the model checker's final head, merged as #103).
**Done (2026-12-07):** main's run list for development-only pages read (#104); engine-architect's re-read of the
folder split; a scratch build probe of the folder (not in git). No tracked file edited.
**Next:** wait for lane 1's small pull request with the build lines below (after its aim line). Then main taken in,
the plan addition to the advisor agent (engine-architect reads its folder split) before the first edit, the build,
the renders, one review pass (art-director, graphics-engineer, perf-auditor), LOOK READY, READY.
**Open questions for Mustafa:** none. The board add-on is active.

## For lane 1: what the look page needs in its files (read on main c354b11e)
**The folder** is `packages/client/src/look-page/` (engine-architect, both reads): Part 15 puts lane 2's units in the
client's `src/`; at change-set 6 the look modules move into `src/render/` at the same depth, so their imports do not
change; a package of its own would add a package file, type settings, lockfile blocks and a door in the exports map.
**Two facts:** `buildDevPage` and `builtPageProblems` ask a Worker and a WebAssembly file of every entry, and the look
page has neither; the mark test reads two lines of the page's own `main.ts`, so the skeleton lands with these lines.
- `packages/client/scripts/build.mjs`: (1) the folder `src/look-page` under the client's; (2) a `DEV_RUNS` entry,
  run `look`, with no Worker and no WebAssembly; (3) `buildDevPage` hands on no Worker chunk and no WebAssembly for it.
- `packages/client/scripts/build-checks.mjs`: (4) the names `look.html`, `look-assets`, `shamble-look-page`; (5) a
  `DEV_PAGES` entry, sources `packages/client/src/look-page/`, marked "no Worker, no WebAssembly"; (6) for such a
  run the stricter rule: no script of it holds the Wasm's glue or the word WebAssembly, and no file of it is a
  WebAssembly module, by its ending or its first four bytes; (7) `builtPageProblems` holds the look run to it.
- `packages/client/scripts/build-checks.test.mjs`: (8) the mark test on the skeleton's two lines and its script tag;
  (9) the runs' order and the files' split; (10) the pass case's development read with the look run; (11) each
  breach alone: the glue, the word, a `.wasm`, Wasm bytes under another name, look code in the player's run, the
  page, its folder or its mark in a production build, a write outside its folder, no look read.
- `packages/client/src/picture.ts:3`: (12) three is imported only in `src/render/` and `src/look-page/`.
- `packages/e2e/tests/node/sources.spec.ts`: (13) one test: only `render/` and `look-page/` name three; nothing
  outside `look-page/` imports from it; its files name only their own folder, `../picture.ts`, `@shamble/types`, three.
Not needed: any line in `vite.config.mjs`, the exports map, the lockfiles, CI or the list of scanned sources.
**Probed in scratch** (a worktree of main with the skeleton, `buildDevPage`'s options, main's check functions with a
made-up entry): the run writes `look.html` and one script under `look-assets/`, nothing else; the development checks,
the run rule and the CSP rule find nothing; a production build refuses the page, its folder and its mark; the player's
chunk rule sees the folder by its prefix; CI's type options pass. With three's WebGPU build bundled the script holds
no glue and no "WebAssembly". Not proven: the real build with lane 1's lines, the dev server, CI.

## The skeleton (lane 2's wording; two files of `packages/client/src/look-page/`)
`look.html` is `packages/economy-scene/economy.html` line for line, but for its title line, its notice's two lines and
its script tag: `    <title>Shamble Frontlines: look test page</title>`, then
`      This page does not run when it is opened as a file. In its folder, run "node serve.mjs" and open look.html at the`
and `      address it prints.`, and `    <script type="module" src="./main.ts"></script>`. `main.ts`, whole:
```ts
// The look test page (EARLY-LOOK (a)): for now a stub that marks the page as the look page and says that it runs;
// lane 2 builds the page on it. A development build writes it beside the player's page, a production build never
// (packages/client/scripts/build.mjs, and the look page's checks in build-checks.mjs). Text is set as text.

/** The look page's mark on its page. The build checks look for it in the built files (build-checks.mjs, `LOOK_MARK`). */
export const LOOK_MARK = "shamble-look-page";

document.documentElement.dataset["look"] = LOOK_MARK;
const notice = document.getElementById("notice");
if (notice !== null) notice.hidden = true;
const status = document.getElementById("status");
if (status !== null) status.textContent = "The look test page runs. Its pictures come next.";
```
