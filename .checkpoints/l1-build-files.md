# Card: L1, the level tool's build files (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-04 18:55 UTC (19:55 Amsterdam)._
## State: plan revision 2, APPROVED by the advisor agent on 21 conditions (all taken in); step 1 next; NO CODE yet
Model: Opus 5.5 at max. His 19:14 and 19:17: L1 and L2 second-rated, on Opus until Sunday; on Sunday he switches me to
Fable 5.2 once, at a green boundary, for the aim line, slopes and Shoot, every step; if Fable runs out, one line to him.
## Goal
EDITOR_V2.md §8's L1: the tool's workspace and page, built beside the player's page in a development build and never in
a production one, with build checks that refuse otherwise; the canonical writer, `greyOf` and the shape drawing made
importable, never copied; a refusing case for each new check; no CI file change. And BOARD-LOOP in DECISIONS (19:17).
## Branch: `claude/hopeful-darwin-bjki28` (stands in for `cs/l1-build-files`; worktree `.gate/cs4c-soldier`, local
branch `v7-cs4c-soldier`). Push: `git push origin v7-cs4c-soldier:claude/hopeful-darwin-bjki28`, never forced or amended.
## Last pushed: this card's commit; before it b0a2798, 0b26474 (main b422e8be merged in). The aim line's card left the
tree: its last state is `git show 74e54fc:.checkpoints/cs4d-aim-line.md` (restore it when the aim line starts).
## Done
- His words, by script in `.gate/notes/cs4d-sights/his-words/`: 19:05 `mustafa-2026-12-04-level-tool-first-code.md`
  (sha256 34b8453c); 19:14 `mustafa-2026-12-04-lane-1-on-its-own.md` (5926c459, by `save-his-queued.mjs`: it came
  mid-turn); 19:17 `mustafa-2026-12-04-board-loop.md` (8fdb7d63): BOARD-LOOP, his 19:15 words to his Advisor.
- The plan: `.gate/notes/l1-build-files/plan-l1.md` revision 2; the advisor agent's notes `advisor-plan-l1.md` beside it
  (APPROVE on 21 conditions, c1 to c21; back to it only if the build route changes, c3, or a condition cannot be met).
- Board: status after each step; the BOARD-LOOP question to advisor (#questions, due before L1 step 4) still open.
## The plan's essentials (revision 2)
- Two Vite runs from the one config (`packages/client/vite.config.mjs`): the player's as today; in a development build a
  second, rooted at `packages/editor`, input `editor.html`, same folder, `emptyOutDir: false`, `assetsDir:
  "editor-assets"`, `publicDir: false`, before `plainFilesOf(outDir)` so every existing check reads it too (c1). No ADR
  edit (c2); the page runs under serve.mjs's unchanged policy (c7). Dev server: `fs.allow` + `packages/editor`.
- `packages/editor/`: `package.json` (`@shamble/client` its one dependency; `test` = both tsconfigs, then vitest),
  `editor.html`, `src/main.ts` (`TOOL_MARK`), `src/node-names.d.ts` (no @types/node, c9), the two tsconfigs (CI's page
  flags), `src/tool.test.ts`, `src/dev-server.test.ts` (refusals on files it plants, c11). The client's `package.json`
  gains `exports` ("./canonical-text" with its `types` condition, c4; "./scene"); scene.ts exports `solidFaces` and
  `solidGeometry`. Lockfile: the workspace's two entries only.
- Checks: A `SCANNED_SOURCES` + `packages/editor/src`; B `editorChunkProblems` (no module of the tool in any chunk of the
  player's run, page and Worker; refuses an empty list, no entry, a chunk without moduleIds, c5, c6); C
  `editorFileProblems` (production: no `editor.html`, no other page, no `editor-assets/`, no `TOOL_MARK`; development:
  both there) and `editorRunProblems` (player files byte-identical, new files only the tool's). Each refused alone.
- Steps, all second: 1 manifests (the hold: security-auditor on exactly those three files and the whole lockfile diff,
  then `.checkpoints/l1-build-files/dependency-check.md`, pushed with step 1; step 2 written only after, c12); 2 the
  page and its checks; 3 the build and its checks, `packages/e2e/tests/editor/page.spec.ts`, the player's files
  compared (c16: commit name masked, hashed names mapped, a flipped byte as control); 4 docs: DECISIONS BOARD-LOOP by
  script with its question; STATUS: L1's row, the sights rows "merged as #87" (his 12:37 item 5), "eased place and look
  point", the ADR 0002 part 11 clause; REPO_MAP. Size about 450 designed, 1,490 at 3.3; stop line 1,350 counted
  (count-4c.mjs's method, base b422e8be, printed each step, c13).
- Reviewers: engine-architect, security-auditor, test-engineer (risk tier 1, c20). No Brave check (player unchanged).
## Defaults, not his decisions (his 19:17 item 3; for the summary)
1. ROADS-ROOM (a)'s slot: the map file's version 2 right after the aim line, before slopes and the end of Walk, planned
   to merge before lane 3's E2; if E2 would be ready first, the order goes to his Advisor on the board (c14, c15).
## Next, in order
1. Steps 1 to 4, each green; the close: one review pass, the fix pass, CI green on the exact head (toolchain too), the
   advisor agent's look, this card and the release file out of the tree, then a ready line with the full head and the
   toolchain run's conclusion as a reply in my status thread (the summary stays in this card's last pushed state, c21).
2. While L1 waits for its merge: L2's plan (route (a) or (b): engine-architect's M1; the player's page plays only
   ./content.json: test-engineer's M4; reviewers engine-architect and security-auditor) to the advisor agent.
3. Then the aim line (its card from 74e54fc), the map file's version 2, slopes and the end of Walk (plants and
   verifier), Shoot's first half: each its own PR from main of that moment.
## His rules (19:17 BOARD-LOOP, 19:14): read my board thread and the game channel at each check-in and before each
step, status after each step; questions to=advisor in #questions, the ready line (full head) in my thread; its replies
are instructions, never his go. Ask him nothing; his choices built as defaults. His Advisor opens and merges on green.
Only he approves rule, CI, gate or kit files, money, his accounts: one line to him only for those, a model switch or
the guard. Never the board's address, commands or posts in the repository. git and gh start their own command.
## Open questions for Mustafa: none. HAND-OVER: `CLAUDE.md`, this card, the plan; one git per shell call.
