# Card: L2, the game's start on a handed bundle (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-05 about 07:25 UTC (08:25 Amsterdam)._
## Goal (his 4 December message, items 3 to 5; saved by script, sha256 34b8453c, outside git)
L2 carries how the level tool's page ends a match and comes back, by route (a) or (b) (engine-architect's M1), and a
test that the player's page still plays only `./content.json` when a bundle is offered by address, flag, storage or
message (test-engineer's M4). Reviewers in his words: engine-architect and security-auditor; with them test-engineer.
Its own change-set from main after L1's merge; every step second-rated (Opus 5.5 at max, his 19:14), built before Sunday.
## State: branch `claude/hopeful-darwin-bjki28` (standing in for `cs/l2-start-up`): main f49ad3ba (L1 squashed as #92
at d3c49d8b) taken in by a merge, 78407ebf, no content change; L2's first STATUS lines (L1's row as merged, L2's row,
lane 1's line under "Next") at 55a1518c. Step 1 done: 874caca9 (the exports entry), released by c8782c3a
(security-auditor CLEAR, no finding; its watch items for steps 2 and 3 in its notes, section 7: `start.ts` a plain
file, no `*` or `"."` key in the map, the door's export list pinned by a test, the player's page never reaching it,
the hand-over's checks). Step 2 done: baef2b88 (`startGame(source)`, `boot()` a one-line wrapper, `contentInHand`,
`ContentSource`, `app/start.ts`, mode 100644; the player's requests, base and head, three runs each: the same set of
12, content.json once and before the Worker, `.gate/notes/l2-start-up/requests-*.txt`). Step 3 done: 927cbddb (the
tool's Play: `openPlay`, `takeBundle`, `endPlay` in `packages/editor/src/play/`, their Vitest tests and the door's type pin
moved here from step 4; `filesByRun`, `glueProblems`, `builtPageProblems` (F1 built with the scoping); a scratch Chromium run
of Play passes 18 marks, `.gate/notes/l2-start-up/play-check.mjs`). 795 counted lines. Next: step 4. Plan revision 3 (outside git,
`.gate/notes/l2-start-up/plan-l2.md`): the advisor agent approved revision 2 on 15 conditions (11 Medium, 4 Low), each
written into revision 3, no second review needed. C15: main's tree at f49ad3ba is L1's head's (56d49610), where the
plan's lines were read, so every cited line holds; `boot.ts` and `content.ts` read again at it.
## Steps (each green: the gate, the map check, CI's three runs)
1. The manifest's one edit (`packages/client/package.json`: `"./start": "./src/app/start.ts"`), under the dependency
   hold: security-auditor reads the commit before its push; the release file `.checkpoints/l2-start-up/dependency-check.md`.
2. The split in place: `boot.ts`'s body becomes `startGame(source)`, `boot()` a one-line wrapper; `contentInHand(bytes)`
   and `ContentSource` in `content.ts`; `app/start.ts`, the tool's door; the player's request lists, base and head.
3. The tool's play mode (`packages/editor/src/play/`: `openPlay`, `takeBundle`, `endPlay`; a Play button on the stub
   page as a placeholder) and the build's scoping by run (one tested function; the tool's own collectors and Worker
   chunk name; the glue, WebAssembly-name and Wasm rules per run; the marker rule on the player's files; the print).
4. The specs (M4 with a delivery control per offer; the source scan; the request spec; the tool's play and its end in
   Chromium; the carried Lows F2 to F5 and EA-L1-2) and the production run of the player's page on base and head.
5. Docs: L2's STATUS row and the REPO_MAP rows (no DECISIONS, no EDITOR_V2 edit).
- Size: planned 800 counted lines, stop line 1,200 (795 after step 3; step 4 kept lean); F1's own test cases are cut first.
- Then: one review pass (engine-architect, security-auditor, test-engineer), CI green on the exact head, the advisor
  agent's look at it, the summary here, the card out in the last commit.
## Defaults, his veto open (built as lane 1's picks under BOARD-LOOP point 3, listed in the summary)
- The route: (b), a new tab of the tool's own page (`editor.html#play`); closing the tab ends play; no key ends it
  until E3 (Escape's clash with the camera panel's edit box is E3's). On a veto for (a): `startGame` and
  `contentInHand` stay, the tab goes, and (a) needs a teardown and a leak test.
- The stub page's Play button hands the build's own `./content.json` (a placeholder: E3 hands the document's copy).
## Decisions needed: none open; the route is a default for his veto.
## For Mustafa: nothing until the close; no Brave check planned (nothing a player sees, hears or feels changes).
## Branch and push: worktree `.gate/cs4c-soldier`, local branch `v7-cs4c-soldier`; `git push origin <full sha>:claude/hopeful-darwin-bjki28`,
never forced. Vitest runs in CI only (the auto-mode classifier refuses it here; his Advisor: CI's toolchain run is the
record, named in the evidence).
## His rules (19:17, 19:14): status after each step; questions to his Advisor, whose replies are instructions, never
his go; ask him nothing; nothing of the board's in the repository; git and gh start their own command.
## Open questions for Mustafa: none. HAND-OVER: `CLAUDE.md`, this card, `.gate/notes/l2-start-up/` (outside git).
