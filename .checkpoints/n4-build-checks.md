# N4, the production build's checks: DONE (2026-12-09, `claude/optimistic-albattani-mdoonz`, the head named in READY)
Title: N4: the production build's checks read every file for a page's mark, every ending in any case, .htm, .xhtml and .svg as pages (lane 2)
- **What changed and why:** #104's security-auditor N4 (Low, security), by his Advisor's word of 9 December (Mustafa's
  paste of 7 December, item 4: N4 waited for it). In a production build the checks now look for each
  development-only page's mark in every file (the content bundle, the WebAssembly and any binary bytes among them),
  read every ending in any case in every check that picks files by it (`cspProblems`, the one-page rule, the glue,
  bundle, WebAssembly, replay and development-mark picks), and take `.htm`, `.xhtml` and `.svg` as pages (a private
  `PAGE_ENDING`); `build.mjs` reads a production build's `serve.mjs` (only a development build's own copy is left out).
  Nothing a player sees, hears or feels: the checks only read built files.
- **Size and base:** 103 counted lines against main 4265005a (stop line 200, his Advisor's): `build-checks.mjs` 35,
  its tests 60, `build.mjs` 3, STATUS 5 (#116's row; the 2b row's phrase on #104's N4; line 3). Main taken in once
  (fbbc4117, no file changed).
- **Plan:** the advisor agent's APPROVE on five conditions (F1 to F5), written in before building. Rated second by his
  MODEL-FLAG: built in this chat.
- **Evidence:** red first at each step: 24 new cases red one by one on main's code and 10 local breaks of the fix each
  caught; the fix pass's 8 cases red on the reviewed head and 7 local breaks each caught; N4-S2 by a local production
  build with a marked `public/serve.mjs`, passing before the fix and refused after; every break removed at once.
  The build-checks suite 81 of 81; the gate PASS; CI's gate, smoke and toolchain green on the head named in READY.
  No browser case added (Chromium's minutes unchanged).
- **Builds:** at 27eb0dd5 against main 4265005a's, with the commit name masked: production 6 of 6 files equal,
  development 37 of 37; both builds' own checks pass (the new rules read the real production files, `content.json`
  and the WebAssembly among them, and find no mark).
- **Review:** test-engineer APPROVE (24 of its 27 mutants caught, the rest only refuse more); security-auditor REVISE on
  two real defects, both Low, fixed in the one fix pass by his paragraph A with no new review: N4-S1 (the other ending
  picks; his Advisor's word: "every check in build-checks.mjs that picks files by their ending") and N4-S2 (the
  production `serve.mjs`). Nothing Critical, High or Medium.
- **Open, listed (security, Low, no code change):** F3 (a development build's files meet the page rules by the same
  endings; a prefixed `<s:script>` in an `.xhtml` or `.svg` passes them, and production refuses every such file by its
  name; `.shtml`, `.xht` and `.xml` are no page endings) and N4-S3 (an `.svgz`, a mark or a page in UTF-16 or gzip
  bytes, a folder name in another case).
- **Lows, not carried (his paragraph B; their last mention):** the plan review's four (the plan said "no push yet"
  after the card's push; that card commit lacked `[skip ci]`, with no effect; `cspProblems` ends at :130, not :136; an
  svg script with an `href` is named "an inline script", which only refuses more); test-engineer's "24 new cases"
  counting the flipped one. Its two one-line test Lows (an upper-case `.SVG` page, a marked `economy.html.map` named
  once) ride in the fix pass as cases.
- **Not verified:** browsers opening prefixed, UTF-16 or `.svgz` pages; the production host's file types and headers;
  CI's builds byte for byte (the local ones are compared).
## Decisions needed
none
## For Mustafa
nothing to approve if the advisor agent's look leaves no security finding open (risk tier 1, class ready: his Advisor
merges after its own merge check); otherwise his go for the exact head, which his Advisor brings him.
