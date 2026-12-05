# Card: L1, the level tool's build files (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-05 04:15 UTC (05:15 Amsterdam)._
## State: CI green on 2acd5117; this commit adds the pointer line after BOARD-LOOP's quote and holds this card with
the summary; the next commit takes the card out and is the head.
## The pull request's summary (his Advisor opens the pull request with it; /advisor-report)
# l1-build-files: DONE (2026-12-05; `claude/hopeful-darwin-bjki28` for `cs/l1-build-files`; head: the next commit)
- **What changed and why:** nothing a player sees, hears or feels (the player's files are the same in both builds,
  below). The level tool gets its own package and page (`packages/editor`: `editor.html`, a stub `src/main.ts` that sets
  `TOOL_MARK` and one sentence by `textContent`), built beside the player's page by a second Vite run of the same config
  file in a development build only, never in a production one, with a dev route (`npm run dev -w @shamble/editor`). The
  game's canonical writer, grey rule and shape drawing are importable by it through `@shamble/client`'s new exports map
  (`./canonical-text`, `./scene`), never copied. Added as plan revision 2 lists: `EDITOR_PAGE`, `EDITOR_ASSETS`,
  `TOOL_MARK`, `editorChunkProblems`, `editorFileProblems`, `editorRunProblems`; `solidFaces` and `solidGeometry`
  exported; `SCANNED_SOURCES` gains `packages/editor/src`; and three private helpers in `build.mjs` the plan did not
  list (`editorDir`, `folderFiles`, `chunkCollector`). Nothing removed; no CI file change. Docs: BOARD-LOOP in DECISIONS
  by script, as he asked, and one pointer line after its quote (the same block as pasted into the netcode chat ends his
  words "JUST STREAMLINE IT": its `history.md:8612` at 6193e531); L1's STATUS row and the sights' rows merged as #87;
  the REPO_MAP rows. Main 47105b81 is in.
- **Plan and approval:** risk tier 1. The advisor agent approved plan revision 2 on 21 conditions: c1 to c18 and c20
  met; c19's close line: no Critical or High in 702 counted lines (0 per 1,000), red pushes one (67a9d906, toolchain,
  by design: no tsconfig yet); c21 is met by the ready line, which names toolchain's run on the exact head. Its look at
  7a79b60e: REVISE, narrow (main had moved; this summary's text); its look at the delta: in the ready line.
- **Evidence:** gate PASS (checks 1 to 4 and 5b to 5d; smoke by CI); map check OK (271 entries, 115 paths). CI green on
  2acd5117 (gate and smoke run 47474336667, toolchain run 47474336583), the counts of 7a79b60e's run: the client's
  Vitest 32 files, 332 tests, the build checks' 69 among them (8 new: a refusing case for each new check, each beside
  a passing control); the tool's 2 files, 7 tests after its two type checks; Chromium 53 tests (the tool page's 2
  among them), Firefox 6. Vitest ran in CI only: this session's auto-mode classifier refuses it here; by his
  Advisor's instruction CI's run is the record. The compare: the player's files of main's builds and of this
  branch's are the same once the commit name and content hashes are masked (production 6 files; development 17, the
  tool's 2 left out): against main cc8c48ee at step 3's head, with a flipped byte in a scratch copy failing it
  (re-run by test-engineer), and on the final content against main 47105b81 (a first run given a wrong commit name
  said DIFFERENT; kept on record).
- **Review:** engine-architect, security-auditor and test-engineer at ce5dcded: three APPROVE; no Critical, High or
  Medium; no security finding open. 12 Lows: 5 fixed in the docs and one comment (EA-L1-1, EA-L1-3, EA-L1-4, SA L-1,
  TE F6), 1 needs no fix (SA L-2), 6 carried into L2's plan (TE F1 to F5, EA-L1-2). The advisor agent checked the
  BOARD-LOOP entry against his paste in this chat: equal byte for byte, no misquote. A script holds the pointer line
  to the netcode chat's file (git blob 31ec3455) and refuses a changed byte or a changed line of the block.
- **Risks and not verified:** no real build has been refused by check B, check C or the run rule (their refusing
  cases are function tests); the exports map has been resolved only by Vitest and tsc, never by the tool's Vite run or
  dev server (the stub imports nothing yet); the dev route was never started by hand; check B has never read a real
  chunk that holds a tool module.
## Decisions needed
- **L1-GO** · L1 records his BOARD-LOOP in `docs/DECISIONS.md`, as he asked: does it wait for his go, or may his
  Advisor merge it on its own check? · Why: `CLAUDE.md` keeps his go "for a decision of mine set or changed", while
  BOARD-LOOP has him give no "merge" outside its point 5 · Options: (a) his one-line go for L1's final head in his
  Advisor's chat; (b) he rules that entries he asks to record merge on his Advisor's check (a rule change, carried into
  `CLAUDE.md` on his go) · Recommendation: (a) now; (b) only if he wants it.
## For Mustafa
1. His go for L1's final head (its full id: the ready line), in his Advisor's chat, once the advisor agent's look at
   it and CI are green; or his answer to L1-GO. No Brave check: nothing a player sees changes. Defaults, veto open:
   the map file's next version right after the aim line, before slopes (ROADS-ROOM (a)); BOARD-LOOP's "my words
   above" read as his block's lines through point 7.
## Branch and next: `claude/hopeful-darwin-bjki28` (worktree `.gate/cs4c-soldier`, branch `v7-cs4c-soldier`); push
`git push origin <full sha>:claude/hopeful-darwin-bjki28`, never forced. Next: CI and the advisor agent's look at the
head; the ready line; then L2's plan (`.gate/notes/l2-start-up/plan-l2.md`, revision 1) to the advisor agent.
## His rules (19:17, 19:14): status after each step; questions to his Advisor, whose replies are instructions, never
his go; ask him nothing; nothing of the board's in the repository (point 6); git and gh start their own command.
## Open questions for Mustafa: none beyond L1-GO. HAND-OVER: `CLAUDE.md`, this card, `.gate/notes/l1-build-files/`.
