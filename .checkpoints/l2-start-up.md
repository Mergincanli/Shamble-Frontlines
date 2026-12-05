# Card: L2, the game's start on a handed bundle (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-05 about 09:45 UTC (10:45 Amsterdam)._
## State: 5a3014b5 pushed (SEC-L2-1's last push, by the advisor agent's ruling); this commit holds L2's STATUS lines
and this card with the summary; the next commit takes the card out and is the head. Then CI green on that exact head,
the advisor agent's look at it (it judges SEC-L2-1's closure and sets the merge class), and READY for his Advisor.
## The pull request's summary (his Advisor opens the pull request with it; /advisor-report)
# l2-start-up: DONE (2026-12-05; `claude/hopeful-darwin-bjki28` for `cs/l2-start-up`; head: the next commit)
- **What changed and why:** nothing a player sees, hears or feels: the player's page plays only its own
  `./content.json`, as before. The level tool (development builds only) gets Play: a tab of its own page
  (`editor.html#play`, route (b), lane 1's default, his veto open) takes the level the tool hands it and runs the game's
  very start on it; closing the tab ends play and the tool comes back (engine-architect's M1). The start is split in
  place (`startGame(source)`, `boot()` its one-line wrapper, `contentInHand` the one size rule), reached by the tool
  only through `@shamble/client/start` (two names, held by the type check); the build's rules hold per run.
- **Plan and approval:** risk tier 1, plan revision 3; the advisor agent approved revision 2 on 15 conditions, each
  met. Its look at the head: in the ready line (it judges SEC-L2-1's closure and sets the merge class).
- **Evidence:** gate PASS (smoke by CI); CI green on the head, named in the ready line (on a0881d07: client Vitest
  336, editor 19 after its two type checks, the browser-free project 5, Chromium 56 with the tool's 5, Firefox 6).
  Here: Chromium's tool specs 5 of 5, the browser-free project 5 of 5, every type check CI runs. M4: the player's page,
  offered a level by address, flag, storage, BroadcastChannel and message (each offer seen to arrive), draws only the
  build's map; its requests, base and 2ae7fb88, three runs each: the same 12, `content.json` once and before the
  Worker, nothing of the tool's. The production player's page starts on base, step 4's head and 2ae7fb88 (4 marks,
  two runs each). The fix pass's rebuilds equal 2ae7fb88's builds but the commit stamp; no built file changed after it.
- **Review:** engine-architect APPROVE (6 Lows), test-engineer APPROVE (8 Lows), security-auditor REVISE for SEC-L2-1
  alone (Medium: the source scan's blind spots); no Critical or High. The one fix pass (a0881d07) fixed it; the
  finder's one look, its last word: NOT CLOSED, narrowly (the scan's header claimed three forms its rules passed). By
  the advisor agent's ruling the finder's own list was finished in one last push (5a3014b5: the header claims by name
  and form, a tripwire), its closure judged by the advisor agent's look on evidence it reproduces; left open there,
  SEC-L2-1 keeps this pull request needs-mustafa. The Lows: fixed with it, or carried in STATUS ("From L2's one review
  pass").
- **Size:** 800 planned, stop line 1,200; at 1,205 (406 code, 799 tests) his Advisor's pick (a), go on, with a stop
  line of 1,350 for the review's fixes; 1,329 at the close (409 code, 920 tests).
- **Not verified:** any popup blocker, Brave's included (headless Chromium only; Firefox runs no tool spec); a hidden
  tool tab's way back; flakiness by repeated runs; that the production page plays (it starts); Vitest by CI alone.
  Recorded: no key ends play until E3 (Escape's clash, `camera/panel.ts:177`); a development build carries a second
  copy of the game in the tool's files (start chunk about 862 KB, the 337 KB Wasm); the player's development page
  still plays the replay's fixed file on its button; the Play button is a placeholder (the build's own `./content.json`).
## Decisions needed
- **L2-SEC** (only if the advisor agent's look leaves SEC-L2-1 open) · Merge L2 with the scan's remaining blind spots as
  a STATUS line, or hold it? · Why: a security finding left open needs his go · Options: (a) his go for the head; (b) a
  change-set for the scan first · Recommendation: (a): the scan is a tripwire; the browser offers test holds M4.
- Otherwise none of his: the route is a default for his veto.
## For Mustafa
Nothing (no Brave check: nothing a player sees, hears or feels changes); his go only in L2-SEC's case.
## Branch and push: worktree `.gate/cs4c-soldier`, local branch `v7-cs4c-soldier`; `git push origin <full sha>:claude/hopeful-darwin-bjki28`,
never forced. Vitest runs in CI only (the auto-mode classifier refuses it here; his Advisor: CI's toolchain run is the
record). Plan revision 3, the review notes, the look, the ruling and the scratch checks: `.gate/notes/l2-start-up/`.
## His rules (19:17, 19:14): status after each step; questions to his Advisor, whose replies are instructions, never
his go; ask him nothing; nothing of the board's in the repository; git and gh start their own command.
## Open questions for Mustafa: none. HAND-OVER: `CLAUDE.md`, this card, `.gate/notes/l2-start-up/` (outside git).
