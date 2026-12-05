# Card: L2, the game's start on a handed bundle (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-05 about 09:05 UTC (10:05 Amsterdam)._
## Goal (his 4 December message, items 3 to 5; saved by script, sha256 34b8453c, outside git)
L2 carries how the level tool's page ends a match and comes back, by route (a) or (b) (engine-architect's M1), and a
test that the player's page still plays only `./content.json` when a bundle is offered by address, flag, storage or
message (test-engineer's M4). Reviewers in his words: engine-architect and security-auditor; with them test-engineer.
Its own change-set from main after L1's merge; every step second-rated (Opus 5.5 at max, his 19:14), built before Sunday.
## State: branch `claude/hopeful-darwin-bjki28` (standing in for `cs/l2-start-up`); main 5e246ee9 taken in (465dd8bd).
Steps 1 to 5 done (874caca9 released by c8782c3a; baef2b88; 927cbddb; eacd0f1e; 38859d26); CI green at 2ae7fb88.
The review pass on 2ae7fb88: engine-architect APPROVE (six Lows), test-engineer APPROVE (eight Lows), security-auditor
REVISE for SEC-L2-1 alone (Medium: the source scan saw a message listener only on the window's own names, and missed
other address reads, destructured forms, other file kinds and `packages/types/src`), APPROVE once it is fixed.
The fix pass (this commit): SEC-L2-1 in `sources.spec.ts` (a listener on any receiver, one of a type not written out,
the name taken another way; history, navigation, performance entries, base address, service and shared workers, the
clipboard's text; the window's name by its other names, quoted or destructured; a destructured `bundle` in the Worker;
every script kind; the types folder; the header says "in the plain forms" and what it does not read). Lows folded in:
EA-L2-1 (`start.ts` hands two names, no type), EA-L2-2 with TE-8 (the tool's requests before Play pinned), EA-L2-3
(`main.ts`'s header), EA-L2-5 (tags in any quotes, `new URL(…, import.meta.url)`), EA-L2-6 and the security wording
Low (comments, REPO_MAP), TE-2's race (the hook after the evaluate answers), TE-3 (the level itself in both storages),
TE-5 (the tool's one `bundle` member), TE-7 (each size case reaches the start's rule with the very buffer).
Here, on the fix: the node project 5 of 5, Chromium 5 of 5 on a rebuild, every type check CI runs for the specs, the
tool and the page, gate PASS, map OK. Both rebuilds equal the final head's builds but the commit stamp and the names
that follow from it (every changed file compared), so the request lists and the production marks carry over.
## Size: 1,288 counted lines (added under crates/ and packages/ against main 5e246ee9: 409 code, 879 tests): 800
planned, stop line 1,200; at 1,205 his Advisor's pick (a), go on, with a new stop line of 1,350 for the review's fixes;
the fix pass added 83 (80 of them tests).
## Next
1. security-auditor's one look at SEC-L2-1's fix only.
2. The docs commit: L2's STATUS row (verdicts, the fix, the Lows carried with their homes, the size as it is); the
   summary here (10 to 15 lines). Then the card and `.checkpoints/l2-start-up/dependency-check.md` out of the tree.
3. CI green on the exact head, the advisor agent's look at it, then READY for his Advisor's PR.
- Carried, not fixed: TE-1 (no popup blocker in the specs: untested under any, Brave's included), TE-2's hidden tool
  tab (E3's Brave check), TE-4's aliases (the header names them), TE-6 (the door's names pinned by the type check),
  EA-L2-4 (on a veto for (a), the page contract cannot be undone in one document), EA-L2-5's allowance (the tool may
  name `three` or `@shamble/types` only by a change to `toolMayName`: lane 3's note).
- The summary lists: route (b) a default, his veto open; the Play button a placeholder; no key ends play until E3
  (Escape's clash at `camera/panel.ts:177`); the dev build's second copy of the game in the tool's files (its start
  chunk about 862 KB, the 337 KB Wasm); Vitest by CI alone; flakiness not measured by repeats; the player's dev page
  still plays the replay's fixed file on its button; the size with its numbers and the pick.
## Defaults, his veto open (built as lane 1's picks under BOARD-LOOP point 3, listed in the summary)
- The route: (b), a new tab of the tool's own page (`editor.html#play`); closing the tab ends play. On a veto for (a):
  `startGame` and `contentInHand` stay, the tab goes, and (a) needs a teardown, a leak test and a scoped page contract.
- The stub page's Play button hands the build's own `./content.json` (a placeholder: E3 hands the document's copy).
## Decisions needed: none of his. The route is a default for his veto.
## For Mustafa: nothing until the close; no Brave check planned (nothing a player sees, hears or feels changes).
## Branch and push: worktree `.gate/cs4c-soldier`, local branch `v7-cs4c-soldier`; `git push origin <full sha>:claude/hopeful-darwin-bjki28`,
never forced. Vitest runs in CI only (the auto-mode classifier refuses it here; his Advisor: CI's toolchain run is the
record). Plan revision 3, the review notes and the scratch checks: `.gate/notes/l2-start-up/` (outside git).
## His rules (19:17, 19:14): status after each step; questions to his Advisor, whose replies are instructions, never
his go; ask him nothing; nothing of the board's in the repository; git and gh start their own command.
## Open questions for Mustafa: none. HAND-OVER: `CLAUDE.md`, this card, `.gate/notes/l2-start-up/` (outside git).
