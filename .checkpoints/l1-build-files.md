# Card: L1, the level tool's build files (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-05 01:10 UTC (02:10 Amsterdam)._
## State: step 2 pushed and green; next, main taken in, then step 3 (the build's second run and its checks)
- Step 1 (the manifests, ad580a8) and its release 67a9d90 pushed 19:16, alone: security-auditor CLEAR, no finding
  (`.gate/notes/l1-build-files/security-deps-step1.md`); `toolchain` on it red by design and only there: the tool's
  test script found no tsconfig yet (TS5058, job 145298880272); a counted red push. The advisor agent's c12 ruling
  (`advisor-c12-ruling.md`, option B) was overtaken: step 1 went at once, as condition 12 first said.
- Step 2 (page, module, Node names, tsconfigs, scene.ts's two exports, the allow list, both tests) pushed 20:06 as
  442db6e8: gate, smoke and toolchain green. This session's auto-mode classifier refuses the tool's vitest run here
  (twice, "Undermining Oversight"), so by his Advisor's instruction (20:26 Amsterdam) CI's toolchain runs it on the
  exact commit: 2 files, 7 tests pass (run 47415203076, job 145328949067). The summary's evidence line names that run,
  and CI's run stands in the same way whenever the classifier refuses a local run. Here: both type checks, gate PASS.
Model: Opus 5.5 at max. His 19:14 and 19:17: L1 and L2 second-rated, on Opus until Sunday; on Sunday he switches me to
Fable 5.2 once, at a green boundary, for the aim line, slopes and Shoot, every step; if Fable runs out, one line to him.
## Goal
EDITOR_V2.md §8's L1: the tool's workspace and page, built beside the player's page in a development build and never in
a production one, with build checks that refuse otherwise; the canonical writer, `greyOf` and the shape drawing made
importable, never copied; a refusing case for each new check; no CI file change. And BOARD-LOOP in DECISIONS (19:17).
## Branch: `claude/hopeful-darwin-bjki28` (stands in for `cs/l1-build-files`; worktree `.gate/cs4c-soldier`, local
branch `v7-cs4c-soldier`). Push: `git push origin v7-cs4c-soldier:claude/hopeful-darwin-bjki28`, never forced or amended.
## Last pushed: this card's commit, on 442db6e8 (step 2), ac03fc12 (card), 67a9d90 (release), ad580a8 (step 1),
0b26474 (main b422e8be merged in). The aim line's card: `git show 74e54fc:.checkpoints/cs4d-aim-line.md` (restore it).
## Done
- His words, by script in `.gate/notes/cs4d-sights/his-words/`: 19:05 `mustafa-2026-12-04-level-tool-first-code.md`
  (sha256 34b8453c); 19:14 `mustafa-2026-12-04-lane-1-on-its-own.md` (5926c459, by `save-his-queued.mjs`: it came
  mid-turn); 19:17 `mustafa-2026-12-04-board-loop.md` (8fdb7d63): BOARD-LOOP, his 19:15 words to his Advisor.
- The plan: `.gate/notes/l1-build-files/plan-l1.md` revision 2; the advisor agent's notes `advisor-plan-l1.md` beside it
  (APPROVE on 21 conditions, c1 to c21; back to it only if the build route changes, c3, or a condition cannot be met).
- Status after each step to his Advisor. Both questions settled: BOARD-LOOP's entry cites the question as his 19:17
  paste names it, and adds nothing else; the tool's tests run in CI, as above.
## The plan's essentials (revision 2)
- Two Vite runs from the one config: the player's as today; in a development build a second, rooted at
  `packages/editor`, input `editor.html`, `emptyOutDir: false`, `assetsDir: "editor-assets"`, `publicDir: false`,
  before `plainFilesOf(outDir)` (c1). No ADR edit (c2); serve.mjs's policy unchanged (c7).
- Checks: A `SCANNED_SOURCES` + `packages/editor/src`; B `editorChunkProblems` (refuses nothing read, c5, c6); C
  `editorFileProblems` and `editorRunProblems`. Each refused alone. Step 3: those, `page.spec.ts`, the compare (c16:
  scratch `compare-builds.mjs` against main's two builds in `.gate/l1-base`, rebuilt at the main taken in). Step 4:
  docs, BOARD-LOOP by script. Size about 450 designed; stop line 1,350 counted (count-4c.mjs, base b422e8be, c13).
- `.claude/rules/pages.md` loads for any `editor.html` by name; it describes the legacy pages, not v2's (as for
  `packages/client/index.html`); its one shared line, text by `textContent`, is kept. For the reviewers.
- Reviewers: engine-architect, security-auditor, test-engineer (risk tier 1, c20). No Brave check (player unchanged).
## Defaults, not his decisions (his 19:17 item 3; for the summary)
1. ROADS-ROOM (a)'s slot: the map file's version 2 right after the aim line, before slopes and the end of Walk, planned
   to merge before lane 3's E2; if E2 would be ready first, the order goes to his Advisor (c14, c15).
## Next, in order
1. Take main cc8c48ee in (crates/sim's economy and match rules, docs, hosting: no file of L1's); rebuild main's two
   builds at it in `.gate/l1-base` for the compare. Then steps 3 and 4, each green.
2. The close: one review pass, the fix pass, CI green on the exact head (toolchain too), the advisor agent's look, this
   card and the release file out of the tree, then a ready line with the full head and the toolchain run's conclusion
   in my status thread (the summary stays in this card's last pushed state, c21).
3. While L1 waits for its merge: L2's plan (route (a) or (b): engine-architect's M1; the player's page plays only
   ./content.json: test-engineer's M4; reviewers engine-architect and security-auditor) to the advisor agent.
4. Then the aim line (its card from 74e54fc), the map file's version 2, slopes and the end of Walk (plants and
   verifier), Shoot's first half: each its own PR from main of that moment.
## His rules (19:17 BOARD-LOOP, 19:14): read my thread and the channels at each check-in (every 30 to 60 minutes) and
before each step, status after each step; questions to his Advisor; its replies are instructions, never his go. Ask
him nothing; his choices built as defaults. His Advisor opens and merges on green. Only he approves rule, CI, gate or
kit files, money, his accounts: one line to him only for those, a model switch or the guard. Never the board's
address, commands, channel names or posts in the repository. git and gh start their own command.
## Open questions for Mustafa: none. HAND-OVER: `CLAUDE.md`, this card, the plan; one git per shell call.
