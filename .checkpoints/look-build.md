# Card: LOOK-BUILD, lane 1's build lines for the look test page (lane 1: Builder V10)
_Overwritten, never appended. Written 2026-12-09 14:45 UTC: the plan is approved on seven conditions; the build starts; no tracked file edited yet but the cards._
## Goal
His item 7 of 9 December: the picture track (lane 2) waits on lane 1's build lines for the look test page; not built,
so it is this seat's first pull request, small and on its own, while the reads of Shoot's plan run. A development
build writes `look.html` and its scripts under `look-assets/` beside the player's page, as a fourth Vite run with no
Worker and no WebAssembly; a production build never holds it. The page is a stub that lane 2 builds on.
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/look-build`; draft #115 follows it). Work
copy: the worktree `.gate/shoot-1`. Shoot's card lies beside this one (`.checkpoints/shoot-gun-fires.md`); both
leave the tree before READY. **Nothing is pushed between READY and the merge; Shoot's card comes back after the merge.**
## Last pushed commit before this card: 26e472a9d239226d8de04fef6ba325d55d1479fc.
## The request, and the two sources his item 7 names
The picture track's card, `git show 2f5ed4cc11a110945218aa2b27fcdf9c9bb20e3b:.checkpoints/look-page.md`: 13 numbered
items and the skeleton's two files in `packages/client/src/look-page/`. `look.html` is the 16 lines the scene's page
had at c354b11e, where the card read it (ruled). Source 1, Builder V9's hand-over: no commit named yet, not read;
Builder V8's at e2dbd17a holds no word on it. Source 2, the Picture Builder's thread on the board: read on 9 December;
my finding is that the card at 2f5ed4cc is the whole request. With source 1 missing, his Advisor was asked on the
board before the plan, as his item 7 says, and answered there.
## The plan and its review
- Plan, outside git: `.gate/notes/shoot-1/plan-look-build.md`, revision 2, 185 lines, sha256
  30fc160a0de2f2f7311840d822e5e0e1cf3fff1150d726f2cce00448a3fbc130 (revision 1 was 2659f10a…df17).
- **The advisor agent: APPROVE on seven conditions** (`.gate/notes/shoot-1/advisor-plan-look-build.md`, sha256
  9dae1077899b40537b4db74507378b154ea011ebcd164d6f4a648670c2cd5baf). Risk tier 1. Class: needs-mustafa by the kit's
  letter while main's security Low N4 is open (the production checks read only lower-case endings), ready once its
  fix is in the head; who merges either way: his Advisor. Served by the first rating's model; the call passed extra
  high effort, and the agent's own record shows a number (80) and no named level.
- The conditions, taken into revision 2: (1, High) the proof that players get the same build is "equal but for the
  commit's name": the page's script holds the commit's name, so four files equal the base's by sha256, the script
  once the name is replaced, `index.html` once the script's file name is replaced, built at the final commit from a
  clean tree; (2) the two sources, above; (3) the two run lists cannot disagree in silence: one more refusal, two
  tests, the `worker` field's meaning written down; (4) the source test also holds that the client's exports map has
  no door into `look-page/`, reads the same three folders in each rule, and names what it does not read; (5) the
  stub opened by hand on the final head's development build, with the player's page asking for none of the look's
  files, written into the summary; (6) the narrow reading of "gate file" said in the summary (CI runs `build.mjs`
  by its path), N4's state at READY; (7) nothing pushed between READY and the merge.
## The plan in short
- `build.mjs`: `lookDir`; a third `DEV_RUNS` entry `{ run: "look", worker: null, wasm: null }`; `buildDevPage` hands
  on no Worker chunk and no WebAssembly for it.
- `build-checks.mjs`: `LOOK_PAGE`, `LOOK_ASSETS`, `LOOK_MARK`; a field `worker` on every `DEV_PAGES` entry and the
  look's entry with `worker: false`; a new `noWasmProblems(files)`; `builtPageProblems` holds the look run to it.
- Tests in `build-checks.test.mjs` (each rule's pass and breaches, each breach in the build's own list) and one test
  in `sources.spec.ts` (three only under `render/` and `look-page/`; nothing outside `look-page/` names its files).
- The skeleton's two files; `picture.ts:3`'s comment; one line in STATUS, one row in REPO_MAP.
- Size as planned with the conditions: about 340. Stop line: 600 counted lines (his Advisor's); posted at 500.
- Reviewers, one pass on the final diff: security-auditor, test-engineer, engine-architect. No Brave check.
- The base for the proof: `.gate/notes/shoot-1/look-build-base-production.sha256` (main 4265005a's tree, built
  under the name `1a0fa0bad`); built again from main if main is taken in before READY.
## Done so far
The plan and its review. No code yet.
## Next
1. Build, in steps, the gate after each: the checks and their tests; the build's run; the skeleton; the source
   test; the docs lines. Both real builds; the proof against the base.
2. The one review pass; one fix pass; CI green on #115; the stub by hand on the final head; the advisor agent's look
   at the final head; the cards out of the tree; READY in the status thread, with the browser tests' total at 1.3.
3. If main moves in `build-checks.mjs`'s page checks first (lane 2's fix of N4 is open there): main is taken in by a
   merge, and the base is built again.
## Open questions for Mustafa
None. **The board add-on is active.**
