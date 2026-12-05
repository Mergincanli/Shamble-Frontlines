# Card: L1, the level tool's build files (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-05 02:50 UTC (03:50 Amsterdam)._
## State: built, reviewed, Lows folded in; this commit holds the reviewers' wording fixes and this card. The next commit
takes the card and the release file out of the tree: it is the head CI and the advisor agent judge (its id: ready line).
## The pull request's summary (his Advisor opens the pull request with it; /advisor-report)
# l1-build-files: DONE (2026-12-05; `claude/hopeful-darwin-bjki28` for `cs/l1-build-files`; head: the next commit)
- **What changed and why:** nothing a player sees, hears or feels (the player's files are the same in both builds,
  below). The level tool gets its own package and page (`packages/editor`: `editor.html`, a stub `src/main.ts` that sets
  `TOOL_MARK` and one sentence by `textContent`), built beside the player's page by a second Vite run of the same config
  file in a development build only, never in a production one, with a dev route (`npm run dev -w @shamble/editor`). The
  game's canonical writer, grey rule and shape drawing are importable by it through `@shamble/client`'s new exports map
  (`./canonical-text`, `./scene`), never copied. Added as plan revision 2 lists: `EDITOR_PAGE`, `EDITOR_ASSETS`,
  `TOOL_MARK`, `editorChunkProblems`, `editorFileProblems`, `editorRunProblems`; `solidFaces` and `solidGeometry`
  exported; `SCANNED_SOURCES` gains `packages/editor/src`; nothing removed; no CI file change. Docs: BOARD-LOOP in
  DECISIONS by script, as he asked; L1's STATUS row and the sights' rows merged as #87; the REPO_MAP rows.
- **Plan and approval:** risk tier 1. The advisor agent approved plan revision 2 on 21 conditions, all met (the build
  route held, c3; the compare with its method, control and both builds, c16; toolchain awaited on the exact head, c21).
  Its look at the final head comes after CI there: in the ready line.
- **Evidence:** gate PASS on the final content (checks 1 to 4 and 5b to 5d; smoke by CI); map check OK (271 entries,
  115 paths). CI green on ce5dcded (gate, smoke, toolchain run 47467009885): the client's Vitest 32 files, 332 tests,
  the build checks' 69 among them (8 new: a refusing case for each new check, each beside a passing control); the
  tool's 2 files, 7 tests after its two type checks; Chromium 53 tests (the tool page's 2 among them), Firefox 6.
  Vitest ran in CI only: this session's auto-mode classifier refuses it here; by his Advisor's instruction CI's run is
  the record. The compare: the player's files of main cc8c48ee's builds and of this branch's are the same once the
  commit name and content hashes are masked (production 6 files; development 17, the tool's 2 left out), and one
  flipped byte fails it: at step 3's head (re-run by test-engineer) and on the final content (02:48 UTC). Counted
  lines: 702 of the 1,350 stop line.
- **Review:** engine-architect, security-auditor and test-engineer at ce5dcded: three APPROVE; no Critical, High or
  Medium; no security finding open. 12 Lows: 5 fixed in the docs and one comment (EA-L1-1, EA-L1-3, EA-L1-4, SA L-1,
  TE F6), 1 needs no fix (SA L-2), 6 carried into L2's plan (TE F1 to F5, EA-L1-2).
- **Risks and not verified:** no real build has been refused by check B, check C or the run rule (their refusing
  cases are function tests); the exports map has been resolved only by Vitest and tsc, never by the tool's Vite run or
  dev server (the stub imports nothing yet); the dev route was never started by hand; check B has never read a real
  chunk that holds a tool module.
## Decisions needed: none.
## For Mustafa: nothing (no Brave check: no player-facing change). Defaults built under his 19:17 item 3, veto open:
1. The map file's next version (ROADS-ROOM (a)'s slot): right after the aim line, before slopes and the end of Walk,
   planned to merge before lane 3's E2; if E2 would be ready first, the order goes to his Advisor.
2. BOARD-LOOP's "my words above": his block's lines through point 7, whole; the lines after it, on reading the board,
   left out by his point 6. Whether that entry makes the merge wait for his go: his Advisor's merge check decides.
## Branch: `claude/hopeful-darwin-bjki28` (for `cs/l1-build-files`; worktree `.gate/cs4c-soldier`, local branch
`v7-cs4c-soldier`). Push: `git push origin <full sha>:claude/hopeful-darwin-bjki28`, never forced or amended. Last
pushed before this commit: ce5dcded (step 4, the docs). Model: Opus 5.5 at max; Fable 5.2 from Sunday (his 19:14).
## Next, in order
1. CI green on the head (toolchain too), then the advisor agent's look at it; the ready line (full head, the toolchain
   run and its conclusion) to his Advisor.
2. While L1 waits for its merge: L2's plan to the advisor agent: route (a) or (b) (engine-architect's M1); the player's
   page plays only ./content.json whatever bundle is offered (test-engineer's M4); the carried Lows; the three checks
   scoped to the run that made the files (`advisor-plan-l1.md`, "Not conditions"); reviewers engine-architect and
   security-auditor.
3. Then the aim line (its card: `git show 74e54fc:.checkpoints/cs4d-aim-line.md`), the map file's version 2, slopes and
   the end of Walk (plants and verifier), Shoot's first half: each its own pull request from main of that moment.
## His rules (19:17, 19:14): read my thread and the channels at each check-in and before each step; status after each
step; questions to his Advisor, whose replies are instructions, never his go. Ask him nothing; his choices built as
defaults. His Advisor opens and merges on green. Only he approves rule, CI, gate or kit files, money, his accounts.
Nothing of the board's in the repository (point 6). git and gh start their own command.
## Open questions for Mustafa: none. HAND-OVER: `CLAUDE.md`, this card, `.gate/notes/l1-build-files/` (outside git).
