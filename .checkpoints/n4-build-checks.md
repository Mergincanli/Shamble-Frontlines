# Card: N4, the production build's checks (Builder V5, lane 2)

Goal: fix #104's security finding N4 (Low): the production build's checks find the scene's mark in every file, read
file endings in any case, and treat .htm, .xhtml and .svg as pages, each with its test; nothing else (his Advisor's
go of 9 December; Mustafa's paste of 7 December, item 4: N4 waited for that word). Its own small pull request.
Branch `claude/optimistic-albattani-mdoonz` (stands in for `cs/n4-build-checks`), worktree `.gate/step-2-6`.
Base: main 4265005a, taken in by the merge fbbc4117 (its tree equal to main's).
Last pushed commit: this card's commit, on fbbc4117.

## Done
- The page's pull request (#109) merged as 9f03a931, its tree equal to its head f9681bf4; the lane was idle until
  N4's go.
- The plan (outside git): `packages/client/scripts/build-checks.mjs` (a page-ending pattern; `cspProblems`,
  `devFileProblems`' production mark rule and `otherPageProblems`), its tests, and STATUS; about 80 counted lines by
  parts against his Advisor's guess of 300; rated second by his MODEL-FLAG, so built here.

## Next
1. The advisor agent's plan review (a general agent reading main's advisor.md, his paragraphs A and B in its prompt).
2. His Advisor's stop line from the size by parts; his draft pull request from this push.
3. Build, red first: the new tests fail on main's code, then the fix; the build-checks suite, both builds with their
   checks, the builds compared with main's, the gate.
4. One review pass (security-auditor, test-engineer), one fix pass by his paragraph A.
5. STATUS lines; the card out; CI green; the advisor agent's final look; READY.

## Open questions for Mustafa
None.
