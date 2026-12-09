# look-build: the pull request's text (2026-12-09, `claude/sleepy-feynman-9iu1ee`, draft #115)
_The head is the commit after this card's: it takes the two cards out of the tree and changes nothing else. Its full
name, CI's numbers on it and the advisor agent's verdict on it are in the READY line of the status thread._

- **What changed and why:** lane 2's picture track waited on lane 1's build lines for its look test page (his item 7
  of 9 December). A development build now makes that page (`look.html` and its script under `look-assets/`) from
  `packages/client/src/look-page/`, as one more development-only run with no Worker and no WebAssembly. A production
  build never holds it. The page is a stub (it marks itself and says that it runs) for lane 2 to build on. **Nothing
  a player sees, hears or feels changes:** the production build equals main's but for the commit's name.
- **Symbols added, none removed:** `LOOK_PAGE`, `LOOK_ASSETS`, `LOOK_MARK`, `noWasmProblems`, `isScript`, a `worker`
  field on every `DEV_PAGES` entry, a third entry in `DEV_PAGES` and in `DEV_RUNS`, `lookDir`; in `sources.spec.ts`
  one test of three rules (`isThree`, `namesLook`, `lookMayName`) and `bare`. Counted lines of code and tests
  against main 3169568d: 479 of the 600 stop line (planned 340; the tests ran over).
- **Main taken in:** 3169568d (#118, then #116) by a merge, bf9a6936; one conflict, `docs/STATUS.md`, both sides kept
  whole. #116 (N4) widened the production checks; two look cases hold the look test to the wider rule through the
  build's own list (its page's name in another case; its mark in a picture), each red with its rule switched off.
  The script definition built is this change's own `isScript` (`.js`, `.mjs`, `.cjs`, any case): main shares none.
- **Plan and approval:** the advisor agent approved the plan on seven conditions, risk tier 1. Each met: (1) the
  same-build proof is "equal but for the commit's name", from a clean tree; (2) the two sources of his item 7 named;
  (3) the two run lists cannot disagree in silence (one refusal, two tests); (4) the source test also reads the
  client's exports map and names what it does not read; (5) the stub opened by hand on a development build; (6) the
  narrow reading of "gate file", below; (7) nothing pushed between READY and the merge.
- **Evidence,** at bf9a6936, whose tree is the head's but for the two cards (both run again at the head: READY line):
  the gate passes; 90 build-check tests and 7 node tests pass (the new source test is a node case, no browser case:
  160 ms; the node project 2.9 s here, 1.5 s in CI). The same-build proof, against main 3169568d built in its own
  worktree: `bash .gate/notes/shoot-1/look-build-e3.sh <main's production build> <the head's> 3169568d0 bf9a69368`:
  six files in each, no look file, four equal by sha256 (the WebAssembly 267534d4…, the Worker ec204866…, the style
  d88fe19f…, the content 77c0fa0f…), the page's script equal once the commit's name is replaced (645e9595…),
  `index.html` equal once the script's file name is replaced (cfc0bb98…). The stub by hand:
  `node .gate/notes/shoot-1/look-stub-by-hand.cjs <the development build>`: 11 checks pass (the page is served under
  the zip server's own policy, shows its status line and its mark, hides its notice, logs no error and asks only for
  `look.html` and its one script; the player's page runs 90 blocks and asks for no look file). CI on the first code
  push (f91f9d67): Chromium 114 tests in 11.1 minutes raw, 14.4 at pace 1.3; Firefox 8.
- **Review, one pass:** security-auditor, test-engineer, engine-architect: three APPROVE, nothing above Low. One fix
  pass under his small-fix rule of 7 December, each fix with the test that shows it: the source test read a file
  name under parentheses or `as` as computed and let it pass (security-auditor's S1, fixed); two test fixtures did
  not hold their rule alone (test-engineer's). **Security findings, listed at every severity:** S2 (Low; open; on
  main and older than this change; not fixed here; one line in STATUS): a file that is only copied into a build (by a
  style sheet's `url()`, a page's tag other than script and link, or, for the tool's and the scene's files,
  `new URL`) is no module, so no rule reads it. N4 (Low): fixed on main by #116 and in this head by the merge.
- **Class and who merges:** risk tier 1. The plan's review ruled it ready once N4's fix is in the head, which it is;
  S2 came up in the review, so the advisor agent's look at the head says whether it changes the class. His Advisor
  merges after its own check either way. The narrow reading of "gate file": CI runs
  `packages/client/scripts/build.mjs` by its path; this change's own diff touches no file under `.github/`,
  `tools/`, `.claude/` and no `CLAUDE.md` (the merge brought main's #118 CI file in, equal to main's).
- **Not verified:** the development server's route to `look.html`; Firefox on the stub; a case-insensitive file
  system. No committed browser test opens the stub until lane 2's page brings both checks (one line in STATUS).
- **The agents:** each call passed the first rating's model at extra high effort (each record shows the number 80).
- **Lows, not carried:** the `worker` field's comment does not say in one place what holds for a page whose Worker
  loads no WebAssembly; `docs/REPO_MAP.md`'s rows for `picture.ts` and the two run lists tell the state before the
  look entry; no control for a name that only holds a script's ending; one `describe` still says "the two runs"; the
  source test's three rule lines are held by planted cases of their helpers, not by a made-empty line; a tool run
  entry with no WebAssembly named now passes in silence where main threw (no rule is lost); `isThree` takes
  `three/../…` by name (the resolver stops it today) and rule 3 passes bare `three` and `three/src/…` (lane 2's).

## Decisions needed
None.

## For Mustafa
Nothing. No Brave check: nothing a player gets changes. **The board add-on is active.**
