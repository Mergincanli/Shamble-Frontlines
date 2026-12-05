# Card: l2-scan-gaps, SEC-L2-1's remainder in the game's source scan (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-05 about 12:15 UTC (13:15 Amsterdam)._
## State: b812965a pushed (the one fix pass); this commit holds STATUS at the close and this card with the summary;
the next commit takes the card out and is the head. Then CI green on that exact head, the advisor agent's look at it
(it judges SEC-L2-1's and SEC-L2G-1's closure and sets the merge class), and READY for his Advisor.
## The pull request's summary (his Advisor opens the pull request with it; /advisor-report)
# l2-scan-gaps: DONE (2026-12-05; `claude/hopeful-darwin-bjki28` for `cs/l2-scan-gaps`; head: the next commit)
- **What changed and why:** nothing a player sees, hears or feels; a test-only change. The game's source scan
  (`packages/e2e/tests/node/sources.spec.ts`) judged who owns a member by how its text ends, so four ways of reading
  the window's name passed it at #94's merge (SEC-L2-1's remainder; none in the tree). It now reads the owner's names
  from the syntax tree: added `ownerPath` and `WINDOW`; `memberRead` gives the owner's names (its `tree` argument
  gone); `windowLike` takes those names, not a text pattern. Planted: the four forms and 16 more, the scan's three names
  never planted (`getEntries`, `getEntriesByName`, `documentURI`), SEC-L2G-1's eight forms, seven passing controls.
- **Plan and approval:** risk tier 1, plan revision 2; the advisor agent approved revision 1 on nine conditions, each
  met (c1: main's spec is L2's head's, blob 78843812; c3: the harness below; `window!.name` planted at his Advisor's
  word; #87's merged row moved to the archive, not #92's, to keep STATUS at 100 lines). Its look at the head: in the
  ready line.
- **Evidence:** gate PASS (smoke by CI) and the map check at each commit; CI green on the head, named in the ready line
  (gate, smoke and toolchain green on a6173a07). Here, at b812965a: the node project 5 of 5, the tree passing; the
  specs' strict type check as CI runs it; c3's harness (outside git) on main 08cd1ca8's copy of the spec (sha256
  b91a489a, byte for byte) and this one: 39 of 39 as planned (20 new forms pass main's rules and are refused here; 12
  refused on both, planted only now: SEC-L2G-1's eight, the three names, `this.window.name`; 7 controls pass on both);
  security-auditor's sweep of 3,354,780 generated forms on both: none that main refuses passes here.
- **Review:** test-engineer APPROVE (five Lows, all taken: one is SEC-L2G-1, two plants, the harness's marks, a STATUS
  count), security-auditor REVISE for SEC-L2G-1 alone (Medium, security: the fix's own regression, a destructuring
  from a value that is not a plain chain, such as `const { URL } = a ?? window.document`, refused by main's text match
  and passed by a6173a07; none in the tree); no Critical or High. The one fix pass (b812965a) fixed it: the owner read
  on to the value right of `??`, `||`, `&&` or an assignment (with `??=`, `||=`, `&&=`, which main refused too), a
  condition's last branch and through `await`, each planted. Both closures are the advisor agent's to judge; left
  open, either keeps this pull request needs-mustafa.
- **Size:** about 50 to 60 planned, stop line 80; 75 at the close, all tests (added under `crates/` and `packages/`).
- **Not verified:** the scan stays a tripwire: what its header lists under "Not read" (an alias, `window.frames[0]`,
  `(0, window)`, reflection, a nested destructuring, a destructuring assignment) passes by design; no browser run
  (nothing a player sees changed); Vitest by CI alone.
## Decisions needed
- **L2G-SEC** (only if the advisor agent's look leaves SEC-L2-1 or SEC-L2G-1 open) · Merge with the scan's remaining
  gap as a STATUS line, or hold it? · Why: a security finding left open needs his go · Options: (a) his go for the
  head; (b) one more change-set for the scan first · Recommendation: (a): the scan is a tripwire, none in the tree.
- Otherwise none of his.
## For Mustafa
Nothing (no Brave check: nothing a player sees, hears or feels changes); his go only in L2G-SEC's case.
## Branch and push: worktree `.gate/cs4c-soldier`, local branch `v7-cs4c-soldier`; `git push origin <full sha>:claude/hopeful-darwin-bjki28`,
never forced. Plan revision 2, the review notes, the harness, the sweep and the probes: `.gate/notes/l2-scan-gaps/`.
## Next, after the merge: the aim line from the main this merge makes: its point 5 re-check (`.gate/notes/cs4d-sights/
plan-delta-aim.md`, section 8: rust-reviewer's "stops short" rule, the re-sum against 8,400 at 3.3) to the advisor
agent before any code.
## His rules (19:17, 19:14): status after each step; questions to his Advisor, whose replies are instructions, never
his go; ask him nothing; nothing of the board's in the repository; git and gh start their own command.
## Open questions for Mustafa: none. HAND-OVER: `CLAUDE.md`, this card, `.gate/notes/l2-scan-gaps/` (outside git).
