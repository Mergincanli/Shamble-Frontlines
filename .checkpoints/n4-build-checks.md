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

- The one review pass at 00f20c7c (reviews outside git, `review-n4-*.md`): test-engineer APPROVE (24 cases red one
  by one on main's code; 24 of its 27 mutants caught, the rest refuse more); security-auditor REVISE on two real
  defects, both Low: N4-S1, the F2 question made whole (`build-checks.mjs` :262, :285, :286, :289 read `.js`/`.css`
  in any case; 8 counted lines, 4 tests as test-engineer specified: glue in `X.JS`, a marker in `X.JS`, one in
  `Y.CSS`, a Worker chunk `worker-abc.JS` with a marker in the page chunk); N4-S2, `build.mjs:373` drops a root
  `serve.mjs` in a production build too, so no rule reads it (`production || name !== "serve.mjs"`, 2 lines; proof:
  a local production build with a marked `packages/client/public/serve.mjs`, red on the head, restored at once).
  N4-S3 (Low, no code: `.svgz`, UTF-16 or gzip bytes, a folder name in another case) joins F3's listed limits.
- More than the one fix, so stopped and posted to his Advisor (both in by paragraph A, or which out?).

## Next
1. His Advisor's answer. The fix pass, by his paragraph A, no new review; STATUS's #116 row (N4-S1 to S3); the
   count (about 90 against the stop line 200).
2. The close: the pull request's text here ("Lows, not carried": test-engineer's three, a `PAGE_ENDING` without `$`
   or `\.` and an untested `ICON.SVG` that only refuse more, and "24 new cases" counting the flipped one), the card
   out, CI green, the advisor agent's final look, READY. Whoever is READY second of this and lane 1's DEV_PAGES
   entry takes main in.

## Open questions for Mustafa
None.
