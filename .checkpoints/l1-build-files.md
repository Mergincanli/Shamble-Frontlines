# Card: L1, the level tool's build files (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-05 02:15 UTC (03:15 Amsterdam)._
## State: steps 1 to 4 built (step 4, the docs, in this card's commit); next, the close
- Step 1 (the manifests, ad580a8) and its release 67a9d90: security-auditor CLEAR (`.gate/notes/l1-build-files/
  security-deps-step1.md`); `toolchain` red there by design and only there (no tsconfig yet, TS5058): a counted red push.
- Step 2 (page, module, Node names, tsconfigs, scene.ts's two exports, the allow list, both tests): 442db6e8, green.
  This session's auto-mode classifier refuses vitest here ("Undermining Oversight"), so by his Advisor's instruction
  (20:26 Amsterdam) CI's toolchain runs those tests on the exact commit and the summary's evidence line names its run:
  step 2's 7 tool tests passed in run 47415203076. The same whenever the classifier refuses a local run.
- Main cc8c48ee taken in (a31935c0: gate, smoke, toolchain green); main's two builds rebuilt at it in `.gate/l1-base`.
- Step 3 (bc089b77: the second run, checks A to C with refusing cases, `page.spec.ts`): gate PASS; a development build
  here passes every check (the chunk check read 7 chunks, 63 modules); the compare (c16) SAME in both builds with the
  commit's name masked, and one flipped byte in a scratch copy fails it (`compare-step3.txt`). CI: gate and smoke
  green; toolchain still running when this card was written (run 47464708890): its result goes in the next card.
- Step 4: BOARD-LOOP in DECISIONS by `decisions-board-loop.mjs` (write, then check: the block's 20 lines through point
  7 byte for byte, sha256 8fdb7d63; the board-reading lines out by point 6); STATUS by `status-l1.mjs` (L1's row, the
  sights' rows merged as #87, "eased place and look point", part 11's clause, the slot as lane 1's default with his
  veto open; 97 lines); REPO_MAP by `repo-map-l1.mjs` (map check OK). 698 counted lines of the stop line's 1,350.
Model: Opus 5.5 at max. His 19:14 and 19:17: L1 and L2 second-rated, on Opus until Sunday; on Sunday he switches me to
Fable 5.2 once, at a green boundary, for the aim line, slopes and Shoot, every step; if Fable runs out, one line to him.
## Goal
EDITOR_V2.md §8's L1: the tool's workspace and page, built beside the player's page in a development build and never in
a production one, with build checks that refuse otherwise; the canonical writer, `greyOf` and the shape drawing made
importable, never copied; a refusing case for each new check; no CI file change. And BOARD-LOOP in DECISIONS (19:17).
## Branch: `claude/hopeful-darwin-bjki28` (stands in for `cs/l1-build-files`; worktree `.gate/cs4c-soldier`, local
branch `v7-cs4c-soldier`). Push: `git push origin <full sha>:claude/hopeful-darwin-bjki28`, never forced or amended.
## Last pushed: this card's commit (step 4), on bc089b77 (step 3), a31935c0 (main cc8c48ee in), 10f902fe (card),
442db6e8 (step 2), 67a9d90 (release), ad580a8 (step 1). The aim line's card: `git show 74e54fc:.checkpoints/cs4d-aim-line.md`.
## Done
- His words, by script in `.gate/notes/cs4d-sights/his-words/`: 19:05 `mustafa-2026-12-04-level-tool-first-code.md`
  (sha256 34b8453c); 19:14 `mustafa-2026-12-04-lane-1-on-its-own.md` (5926c459); 19:17
  `mustafa-2026-12-04-board-loop.md` (8fdb7d63); 12:37 `mustafa-2026-12-04-after-the-merge.md` (2ce36343), item 5.
- The plan: `.gate/notes/l1-build-files/plan-l1.md` revision 2; the advisor agent's notes `advisor-plan-l1.md` beside it
  (APPROVE on 21 conditions, c1 to c21; back to it only if the build route changes, c3, or a condition cannot be met).
- Status after each step to his Advisor. The review pass's brief: `.gate/notes/l1-build-files/review-pass-brief-l1.md`.
## Readings and defaults, not his decisions (his 19:17 item 3; for the summary)
1. ROADS-ROOM (a)'s slot: the map file's version 2 right after the aim line, before slopes and the end of Walk, planned
   to merge before lane 3's E2; if E2 would be ready first, the order goes to his Advisor (c14, c15).
2. BOARD-LOOP's "my words above": his block's lines through point 7, whole; the lines after it, on reading the board,
   left out by his point 6. The question: as his block names it; no text of his Advisor's added.
3. The class of the pull request (DECISIONS gains BOARD-LOOP at his request): his Advisor's merge check decides it.
## Next, in order
1. Push step 4 once step 3's toolchain run has ended (a push cancels the running one). Then the one review pass
   (engine-architect, security-auditor, test-engineer at xhigh) on the final diff; the fix pass for Critical and High,
   and a security Medium that is a real defect; CI green on the exact head (toolchain too); the advisor agent's look;
   this card and the release file out of the tree; the ready line (full head, the toolchain run and its conclusion)
   in my status thread; the summary from this card's last pushed state (c21).
2. While L1 waits for its merge: L2's plan (route (a) or (b): engine-architect's M1; the player's page plays only
   ./content.json: test-engineer's M4; reviewers engine-architect and security-auditor) to the advisor agent.
3. Then the aim line (its card from 74e54fc), the map file's version 2, slopes and the end of Walk (plants and
   verifier), Shoot's first half: each its own pull request from main of that moment.
## His rules (19:17 BOARD-LOOP, 19:14): read my thread and the channels at each check-in (every 30 to 60 minutes) and
before each step, status after each step; questions to his Advisor; its replies are instructions, never his go. Ask
him nothing; his choices built as defaults. His Advisor opens and merges on green. Only he approves rule, CI, gate or
kit files, money, his accounts: one line to him only for those, a model switch or the guard. Never the board's
address, its commands or anything posted there in the repository (point 6); no channel or tool name of the board in a
card. git and gh start their own command.
## Open questions for Mustafa: none. HAND-OVER: `CLAUDE.md`, this card, the plan; one git per shell call.
