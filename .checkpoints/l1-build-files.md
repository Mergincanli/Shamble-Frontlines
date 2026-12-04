# Card: L1, the level tool's build files (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-04 18:50 UTC (19:50 Amsterdam)._
## State: plan revision 1 written, at the advisor agent's review; NO CODE
Model: Opus 5.5 at max. His 19:14 item 5: L1 and L2 are second-rated, on Opus until Sunday; on Sunday he switches me to
Fable 5.2 once, at a green boundary, for the aim line, slopes and Shoot, every step; if Fable runs out, one line to him.
## Goal
EDITOR_V2.md §8's L1: the tool's workspace and page, built beside the player's page in a development build and never in
a production one, with build checks that refuse otherwise; the canonical writer, `greyOf` and the shape drawing made
importable, never copied; a refusing case for each new check; no CI file change. No player sees anything.
## Branch: `claude/hopeful-darwin-bjki28` (stands in for `cs/l1-build-files`; worktree `.gate/cs4c-soldier`, local
branch `v7-cs4c-soldier`). Push: `git push origin v7-cs4c-soldier:claude/hopeful-darwin-bjki28`, never forced or amended.
## Last pushed: this card's commit, on the merge of main b422e8be (#88, #72). The aim line's card left the tree here:
its last state is `git show 74e54fc:.checkpoints/cs4d-aim-line.md` (restore it when the aim line starts).
## Done
- His words, by script in `.gate/notes/cs4d-sights/his-words/`: 19:05 "THE LEVEL TOOL'S FIRST CODE"
  (`mustafa-2026-12-04-level-tool-first-code.md`, sha256 34b8453c); 19:14 "LANE 1 RUNS ON ITS OWN UNTIL SHOOT"
  (`mustafa-2026-12-04-lane-1-on-its-own.md`, sha256 5926c459, saved by `save-his-queued.mjs`: it came mid-turn).
- Main b422e8be merged in. Board thread: doing; start line posted. The plan: `.gate/notes/l1-build-files/plan-l1.md`.
## The plan's essentials (revision 1)
- Two Vite runs from the one config (`packages/client/vite.config.mjs`): the player's as today; in a development build a
  second, rooted at `packages/editor`, input `editor.html`, same folder, `emptyOutDir: false`, `assetsDir:
  "editor-assets"`. Vite names a page by its path under the root (`vite/.../node.js:32092-32098`), so the page stays in
  `packages/editor` (engine-architect's L5). The dev server's `fs.allow` gains `packages/editor`; `dev` script.
- `packages/editor/`: `package.json` (`@shamble/client` its one dependency; `test` = both tsconfigs, then vitest),
  `editor.html`, `src/main.ts` (`TOOL_MARK`), `tsconfig.json` + `tsconfig.test.json` (CI's page flags), `src/tool.test.ts`,
  `src/dev-server.test.ts`. The client's `package.json` gains `exports` ("./canonical-text", "./scene"); scene.ts exports
  `solidFaces` and `solidGeometry`. Lockfile: the workspace's entries only.
- Checks: A `SCANNED_SOURCES` + `packages/editor/src`; B `editorChunkProblems` (no module of the tool in any chunk of the
  player's run, page and Worker); C `editorFileProblems` (production: no `editor.html`, no other page, no
  `editor-assets/`, no `TOOL_MARK`; development: both there; the second run wrote only its own files). Each refused alone.
- Evidence: the refusals; identity (`toBe`) with the game's own module; the writer gives test-scene.json back; grey ends;
  box 12 and ramp 8 triangles; the tsconfig equals CI's flags; both builds green; production files before and after by
  sha256; `packages/e2e/tests/editor/page.spec.ts` in Chromium.
- Steps, all second: 1 manifests (the dependency hold: security-auditor on exactly those files, then
  `.checkpoints/l1-build-files/dependency-check.md`; nothing pushed before); 2 the page and its checks; 3 the build and
  its checks; 4 docs (STATUS: L1's row, the sights rows "merged as #87" by his 12:37 item 5, "eased place and look point";
  REPO_MAP). Size about 410 designed; stop line 1,350 counted (count-4c.mjs's method, base b422e8be).
- Reviewers: engine-architect, security-auditor, test-engineer. No Brave check (production page unchanged). His Advisor
  merges after its check.
## Defaults for his veto (his 19:14 item 2; for the summary)
1. ROADS-ROOM (a)'s slot: the map file's next version right after the aim line, before slopes and the end of Walk; the
   firing range enters `content/maps/` only on it.
## Next, in order
1. The advisor agent's plan review (xhigh, `subagent_type: advisor`); then steps 1 to 4, each green; the close: one
   review pass, the fix pass, CI green on the exact head, the advisor agent's look, this card and the release file out of
   the tree; one line with the head on my board thread; the summary stays in this card's last pushed state.
2. While L1 waits for its merge: L2's plan (route (a) or (b): engine-architect's M1; the player's page plays only
   ./content.json: test-engineer's M4; reviewers engine-architect and security-auditor) to the advisor agent.
3. Then the aim line (restore its card from 74e54fc; his aim reference noted there), the map file's next version,
   slopes and the end of Walk (plants and verifier), Shoot's first half: each its own PR from main of that moment.
## His standing rules (19:14): no asks between his Brave checks; the advisor agent decides what it may; his choices built
as defaults and listed here; blockers on the board to his Advisor; my board thread read before each step; a ready PR is
one board line with its head; no summaries to him; one line to him only for what only he can do; wake myself
(check-ins, PR activity); after a usage cut, carry on from this card. Messages, when any, at most 15 lines; git and gh
start their own command; written files by full path; no GitHub writes from this chat. Board: builder-v7, main1; no
board address, command or post in any repository file.
## Open questions for Mustafa: none.
## HAND-OVER: read `CLAUDE.md`, this card, the plan. One git per shell call, each starting
`cd /home/user/Shamble-Frontlines/.gate/cs4c-soldier &&`; no pipe around git or gh; full paths.
