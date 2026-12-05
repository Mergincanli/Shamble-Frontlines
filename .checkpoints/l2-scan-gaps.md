# Card: l2-scan-gaps, SEC-L2-1's remainder in the game's source scan (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-05 about 11:40 UTC (12:40 Amsterdam)._
## State: started. This commit holds this card and STATUS's start rows; the fix is next. No player code changes.
Second-rated work (a test of the page's sources, no simulation arithmetic); no advisor tool.
## Goal
SEC-L2-1's remainder (the advisor agent's look at L2's head 60f1743f, its finding 1, Medium, security; with his
Advisor's look at #94): four forms of reading the window's name that the scan's header
(`packages/e2e/tests/node/sources.spec.ts`) says it refuses pass its rules: `window.globalThis.name`,
`self.globalThis.name`, `document.defaultView!.name`, `window!.name`. None is in the tree. The fix reads a member's
owner from the syntax tree and refuses a window chain; each form the header names gets a planted case, and the three
names never planted (`getEntries`, `getEntriesByName`, `documentURI`) get theirs. His Advisor's routing after #94's
merge: this small pull request first (loop rule 1), then the aim line from the main its merge makes.
Size: about 60 counted lines, all tests; stop line 80.
## Branch: `claude/hopeful-darwin-bjki28` (stands in for `cs/l2-scan-gaps`; worktree `.gate/cs4c-soldier`, local
branch `v7-cs4c-soldier`). Push: `git push origin <full sha>:claude/hopeful-darwin-bjki28`, never forced or amended.
## Last pushed: 735d4c6c (main 08cd1ca8, #94, taken in by a merge; no file changed).
## Done
- Plan revision 2 (`.gate/notes/l2-scan-gaps/plan.md`, outside git): the advisor agent approved revision 1 on nine
  conditions (`advisor-plan.md`), each written in. c1 met: the spec's blob is 78843812 at 60f1743f and at main 08cd1ca8.
- The draft, outside git (`.gate/notes/l2-scan-gaps/draft/`): the node project 4 of 4 with the tree passing; the
  specs' strict type check; 61 counted lines, all tests. c3's harness (`plants-on-both.mjs`) on main's copy and the
  draft: 22 of 22 as planned (15 new forms pass main's rules and are refused here; the three names refused on both,
  planted only now; `this.window.name` kept; three controls pass on both). `window!.name` is planted at his
  Advisor's word (a form the approved rule already refuses: the advisor agent's probe listed it).
- This commit: STATUS (L2 merged as #94; this pull request's row; SEC-L2-1's remainder in the line "From L2's one
  review pass"; lane 1's line under "Next"; the sights' merged row, #87, moved byte for byte to the archive's "In
  flight" so that STATUS stays at 100 lines: #92's row keeps two forward lines, the roads room's place and ADR 0002
  part 11's note).
## Next, in order
1. The fix: the draft over the spec; REPO_MAP's row; STATUS's row (built) and SEC-L2-1's "fixed here" as this pull
   request's claim. The gate, the map check, the node project, the specs' type check, the harness; push; read CI.
2. The one review pass on the final diff: security-auditor and test-engineer (extra high effort); one fix pass for a
   Critical or High; a Low causes no push.
3. The close: STATUS at the close and this card with the summary; then the card leaves the tree (the head); CI green
   on that head; the advisor agent's look at it (it judges SEC-L2-1's closure and sets the class); the ready line
   with the full head to his Advisor, who opens the pull request from this card's summary.
4. Then the aim line, from the main this merge makes: its point 5 re-check, drafted outside git
   (`.gate/notes/cs4d-sights/plan-delta-aim.md`, section 8, revision 6: the "stops short" rule with rust-reviewer's
   read, the picture's red, the re-sum against 8,400 at 3.3; its points on this fix and its STATUS commit to be
   rewritten), to the advisor agent before any code. His aim reference for that plan:
   `.gate/notes/cs4d-sights/his-words/mustafa-2026-12-04-aim-height-and-collision.md` (sha256 025e71b0); Shoot's
   items for its re-check: the delta's section 7, points 3 to 5.
## Open questions for Mustafa: none. SEC-L2-1 is his to decide only if the advisor agent's look leaves it open.
## His rules (19:17, 19:14): status after each step; questions and the ready line to his Advisor, whose replies are
instructions, never his go; ask him nothing; nothing of the board's in the repository; git and gh start their own
command; written files by full path; no GitHub writes from this chat; Vitest runs in CI only.
## HAND-OVER: `CLAUDE.md`, this card, `.gate/notes/l2-scan-gaps/` (outside git).
