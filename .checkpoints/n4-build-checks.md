# Card: N4, the production build's checks (Builder V5, lane 2)

Goal: fix #104's security finding N4 (Low): the production build's checks find the scene's mark in every file, read
file endings in any case, and treat .htm, .xhtml and .svg as pages, each with its test; nothing else (his Advisor's
go of 9 December; Mustafa's paste of 7 December, item 4: N4 waited for that word). Its own small pull request, the
draft #116 (opened by his Advisor so that CI runs). Stop line 200 counted lines (his Advisor's).
Branch `claude/optimistic-albattani-mdoonz` (stands in for `cs/n4-build-checks`), worktree `.gate/step-2-6`.
Base: main 4265005a, taken in by the merge fbbc4117 (its tree equal to main's).
Last pushed commit: f011883d (the build step); this card's commit on it.

## Done
- The plan, approved by the advisor agent on five conditions (F1 to F5), written in before building.
- The build step, f011883d: `build-checks.mjs` (a private page-ending pattern, `cspProblems`, `devFileProblems`'
  production mark rule, `otherPageProblems`), its tests, STATUS (#116's row; in the 2b row only the N4 phrase;
  line 3's entry). 71 counted lines against main: the module 21, the tests 45, STATUS 5.
- Red first: on main's code the 4 new or changed tests fail (77 pass); each of the 24 new cases red one by one
  (a soft-assert copy, local, deleted); 10 local breaks of the fix, each caught by named cases, restored at once.
  On the head: 81 pass.
- The builds at f011883d against main 4265005a's, with the commit name masked: production 6 of 6 equal,
  development 37 of 37 equal; both builds' own checks pass. The gate: PASS.

## Next
1. His Advisor's answer on the advisor agent's F2: `glueProblems` and `bundleProblems` also read `.js`/`.css` in
   one case (about 6 lines and 3 tests): in, or named as left out.
2. One review pass on the final diff: security-auditor and test-engineer (his paragraphs A and B in their prompts;
   F2 if left out and F3's limits in the auditor's brief). One fix pass by paragraph A; if the review finds more
   than this one fix: stop and post it.
3. The close: the pull request's text here (with "Lows, not carried"), the card out, CI green, the advisor agent's
   final look, READY. Whoever is READY second of this and lane 1's DEV_PAGES entry takes main in.

## Open questions for Mustafa
None.
