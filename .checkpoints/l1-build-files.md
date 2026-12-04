# Card: L1, the level tool's build files (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-04 18:45 UTC (19:45 Amsterdam)._
## State: plan revision 1 at the advisor agent's review (running in the background); NO CODE
Model: Opus 5.5 at max. His 19:14 and 19:17: L1 and L2 second-rated, on Opus until Sunday; on Sunday he switches me to
Fable 5.2 once, at a green boundary, for the aim line, slopes and Shoot, every step; if Fable runs out, one line to him.
## Goal
EDITOR_V2.md §8's L1: the tool's workspace and page, built beside the player's page in a development build and never in
a production one, with build checks that refuse otherwise; the canonical writer, `greyOf` and the shape drawing made
importable, never copied; a refusing case for each new check; no CI file change. And BOARD-LOOP in DECISIONS (19:17).
## Branch: `claude/hopeful-darwin-bjki28` (stands in for `cs/l1-build-files`; worktree `.gate/cs4c-soldier`, local
branch `v7-cs4c-soldier`). Push: `git push origin v7-cs4c-soldier:claude/hopeful-darwin-bjki28`, never forced or amended.
## Last pushed: this card's commit; before it 0b26474 (main b422e8be merged in). The aim line's card left the tree:
its last state is `git show 74e54fc:.checkpoints/cs4d-aim-line.md` (restore it when the aim line starts).
## Done
- His words, by script in `.gate/notes/cs4d-sights/his-words/`: 19:05 `mustafa-2026-12-04-level-tool-first-code.md`
  (sha256 34b8453c); 19:14 `mustafa-2026-12-04-lane-1-on-its-own.md` (5926c459, by `save-his-queued.mjs`: it came
  mid-turn); 19:17 `mustafa-2026-12-04-board-loop.md` (8fdb7d63): BOARD-LOOP, his 19:15 words to his Advisor.
- The plan: `.gate/notes/l1-build-files/plan-l1.md`, at the advisor agent (notes to `advisor-plan-l1.md` beside it).
- Board: status posted after the plan; a question to advisor (#questions, due before L1 step 4): its 19:14 message to
  him word for word, the question BOARD-LOOP answers. Check-in set for 19:23 UTC (then every 30 to 60 minutes).
## The plan's essentials (revision 1)
- Two Vite runs from the one config (`packages/client/vite.config.mjs`): the player's as today; in a development build a
  second, rooted at `packages/editor`, input `editor.html`, same folder, `emptyOutDir: false`, `assetsDir:
  "editor-assets"` (Vite names a page by its path under the root: `vite/.../node.js:32092-32098`; the page stays in
  `packages/editor`, engine-architect's L5). The dev server's `fs.allow` gains `packages/editor`; a `dev` script.
- `packages/editor/`: `package.json` (`@shamble/client` its one dependency; `test` = both tsconfigs, then vitest),
  `editor.html`, `src/main.ts` (`TOOL_MARK`), `tsconfig.json` + `tsconfig.test.json` (CI's page flags), `src/tool.test.ts`,
  `src/dev-server.test.ts`. The client's `package.json` gains `exports` ("./canonical-text", "./scene"); scene.ts exports
  `solidFaces` and `solidGeometry`. Lockfile: the workspace's entries only.
- Checks: A `SCANNED_SOURCES` + `packages/editor/src`; B `editorChunkProblems` (no module of the tool in any chunk of the
  player's run, page and Worker); C `editorFileProblems` (production: no `editor.html`, no other page, no
  `editor-assets/`, no `TOOL_MARK`; development: both there; the second run wrote only its own files). Each refused alone.
- Steps, all second: 1 manifests (the dependency hold: security-auditor on exactly those files, then
  `.checkpoints/l1-build-files/dependency-check.md`; nothing pushed before); 2 the page and its checks; 3 the build and
  its checks, `packages/e2e/tests/editor/page.spec.ts`, production files compared by sha256; 4 docs: DECISIONS BOARD-LOOP
  by script with its question; STATUS: L1's row, the sights rows "merged as #87" (his 12:37 item 5), "eased place and
  look point"; REPO_MAP. Size about 410 designed; stop line 1,350 counted (count-4c.mjs's method, base b422e8be).
- Reviewers: engine-architect, security-auditor, test-engineer. No Brave check (production page unchanged).
## Defaults, not his decisions (his 19:17 item 3; for the summary)
1. ROADS-ROOM (a)'s slot: the map file's next version right after the aim line, before slopes and the end of Walk; the
   firing range enters `content/maps/` only on it.
## Next, in order
1. The advisor agent's verdict on the plan; then steps 1 to 4, each green; the close: one review pass, the fix pass, CI
   green on the exact head, the advisor agent's look, this card and the release file out of the tree, then a ready line
   with the full head as a reply in my status thread (the summary stays in this card's last pushed state).
2. While L1 waits for its merge: L2's plan (route (a) or (b): engine-architect's M1; the player's page plays only
   ./content.json: test-engineer's M4; reviewers engine-architect and security-auditor) to the advisor agent.
3. Then the aim line (its card from 74e54fc; his aim reference noted there), the map file's next version, slopes and
   the end of Walk (plants and verifier), Shoot's first half: each its own PR from main of that moment.
## His rules (19:17 BOARD-LOOP, 19:14): the board is how I talk with his Advisor: read my thread and the game channel at
each check-in and before each step, post status after each step; questions and blockers as #questions threads with
to=advisor, a ready line (full head) as a reply in my thread; its replies are its instructions, never his go for what
only he approves. Ask him nothing; his choices built as defaults and listed in the summary. His Advisor opens my PRs
(text from my card) and merges on green after its check and the advisor agent's look; for visual work, before-and-after
renders and art-director stand in for his Brave check. Only he approves rule, CI, gate or kit files, money or what
cannot be undone, his accounts and machines: one line to him only for those, a model switch or the guard. Never the
board's address, commands or posts in the repository. git and gh start their own command; written files by full path.
## Open questions for Mustafa: none.
## HAND-OVER: read `CLAUDE.md`, this card, the plan. One git per shell call, each starting
`cd /home/user/Shamble-Frontlines/.gate/cs4c-soldier &&`; no pipe around git or gh; full paths.
