# Advisor agent: final look at l2-scan-gaps, head 0092e80dfdc1ca7eba7b4ed0265be0910b072d46
_Outside git. Day session, worktree `.gate/cs4c-soldier`, main's advisor.md. 2026-12-05, about 12:15-12:35 UTC.
I wrote this file, `scratch-advisor/`, the harness's own `rules-base.mts` and `rules-head.mts` (rewritten by its run), one
scratchpad file outside the repository (`row87-main.txt`) and the node project's gitignored `test-results/`. I posted
nothing to GitHub._

## Verdict: APPROVE, at 0092e80dfdc1ca7eba7b4ed0265be0910b072d46
- CI's gate, smoke and toolchain are all green on this head (toolchain 145667782576: success, 12:08:01Z to 12:32:58Z).
- **Both findings are closed, on evidence I reproduced.** SEC-L2-1's remainder: CLOSED. SEC-L2G-1: CLOSED.
- **Risk tier 1**, set by `packages/e2e/tests/node/sources.spec.ts`, a test file. The docs are tier 0.
- **Class: ready.** It rests on one judgment call of mine: Low 3 below (a member key in parentheses) is an observation
  inside the tripwire's stated limit, not a security finding left open. Were it one, the class would be needs-mustafa.
  - His Advisor merges after its own merge check, at exactly 0092e80d, and tells Mustafa afterwards (CLAUDE.md, "Who
    merges"; BOARD-LOOP point 4).
  - It cannot merge through the PR Advisor routine: that routine's allow-list refuses `packages/` and `docs/archive/`
    paths.
  - If main moves or the branch gets a new commit before the merge, the new head needs a new look.

## TL;DR
- **SEC-L2-1's remainder:** the scan now reads a member's owner from the parsed code, not from how its text ends. The
  four forms of reading the window's name that passed at #94's merge are refused now, and each has a planted case.
- **SEC-L2G-1:** the fix's own regression is gone. Every form main refused whose value can be the window, a document or
  a clipboard is refused again. The forms main refuses and this head passes are main's false hits: their value is a
  number, a string, a boolean, a function, a constructed object, what `yield` receives, or the left `x` of `x as …`.
- **Findings:** no Critical, High or Medium; three Lows, none a security finding left open. No push needed.
- **Nothing a player sees, hears or feels** changes: no Brave check.

## What I verified myself
- **Head and branches:** `git rev-parse HEAD` = 0092e80d. `git ls-remote`: the branch is at 0092e80d and main at
  08cd1ca8. `git status --porcelain` is empty.
- **The diff:** `git diff --raw --no-renames 08cd1ca8...0092e80d` lists 4 files, all mode 100644: `docs/REPO_MAP.md`,
  `docs/STATUS.md`, `docs/archive/STATUS_ARCHIVE.md`, `packages/e2e/tests/node/sources.spec.ts`. No kit, CI or gate
  file, no decision doc, nothing under `content/source/`, no symlink. No `.checkpoints/` file at the head
  (`git ls-tree`: 0).
- **c1:** the spec's blob is 78843812 at 60f1743f and at 08cd1ca8. The harness's base copy is the same blob (sha256
  b91a489a…, as the card says). The head's spec, f55cfd56, equals b812965a's.
- **The node project:** 5 passed in 1.7 s: the stub, and sources.spec.ts :172 (the tree), :177 (the planted cases),
  :305 and :322.
- **The specs' strict type check,** with CI's flags as the brief gives them: tsc exit 0.
- **The gate, `node tools/gate.mjs`:**
  - Every step passed except [5a] smoke: "Chromium for Playwright could not start" (this seat has no headless_shell).
  - With `--no-smoke`: GATE PASS.
  - The diff touches no legacy, gate or `.github` file, so CI's smoke on this head (run 145667713359, success) is the
    record for smoke.
- **The map check:** OK, 274 entries cover 115 required paths.
- **The size:** 75 lines added and 27 removed, all in sources.spec.ts (tests), against a stop line of 80.
- **c3's harness, on main's copy of the spec and the head's: ALL 39 AS THE PLAN SAYS.**
  - 20 new forms pass main and are refused on the head.
  - SEC-L2G-1's 8 forms are refused on both.
  - The 3 names (`getEntries`, `getEntriesByName`, `documentURI`) are refused on both.
  - `this.window.name` is still refused.
  - The 7 controls pass on both.
- **security-auditor's sweep:** 145,860 owners and 3,354,780 forms; 0 regressions. Refused only on the head:
  window.name 676,414, document.URL 81,606, a clipboard read 22,578. It ran in 1 min 44 s.
- **The builder's recorded outputs:** `c3-harness-fix.txt` (ALL 39) and `sa-combos-fix.txt` (the same counts) match my
  runs.
- **The probes `sa-init-forms`, `sa-init-forms-2` and `compound-probe`:** consistent with b812965a's message and STATUS
  (no output file of them was recorded). Their only REGRESS lines are a destructuring from `new`, `!`, `as typeof`, `yield`, `void`, `typeof` and `+=`.
- **My own operator sweep (`scratch-advisor/ops-probe.mjs`):**
  - 108 operator kinds × 13 operands × 3 ways of reading = 4,212 forms. Each runs inside an async generator in a
    module, so `await` and `yield` parse as operators. Each runs on three copies of the rules: main, a6173a07 and the
    head.
  - Totals: 434 forms lost at a6173a07; 350 lost at the head; 767 refused by the head and not by main.
  - The realistic forms lost 7 each at a6173a07 and 0 at the head. They are: the value right of `??`, `||`, `&&`, `=`,
    `??=`, `||=` or `&&=`, a condition's last branch, `await`, and nestings of these.
  - The 350 still lost come from 50 kinds, judged below.
- **My header probe (`scratch-advisor/header-probe.mjs`): 33 of 33 as the header says.**
  - Refused, among others: a bare `defaultView.name`, `document.defaultView!.globalThis.name`,
    `canvas.ownerDocument.defaultView.parent.name`, `(await window).name`, `(c ? a : window).name`,
    `(x ||= window).name`, `(x &&= top).name`, `const { name } = x &&= window.top`, a comment inside a chain, a JSDoc
    cast in a .js file, `as` in a .tsx file, and a .mjs file.
  - Passing, as "Not read" says: `(c ? window : a).name`, `(window ?? a).name`, `(0, window).name`,
    `window.frames[0].name`, an alias, a nested destructuring, a destructuring assignment, the bare `name`,
    `Reflect.get`, and `window[k].name`.
- **A member key in parentheses (`scratch-advisor/paren-key.mjs`):** it passes on main and head alike (Low 3).
- **#87's row** in the archive is byte for byte main's row (`grep -F -x`: 1 match). STATUS is 100 lines.
- **REPO_MAP :165** says what the code does.
- **#94's merge (REST):** merged_at 2026-12-05T10:45:06Z, which is 11:45 Amsterdam. The merge commit is 08cd1ca8, the
  head was 60f1743f, and both have tree 514b9356.
- **CI on a6173a07:** gate, smoke and toolchain all success.
- **CI on the head:** gate success (145667713091, 12:08:06Z), smoke success (145667713359, 12:08:31Z), toolchain
  success (145667782576, 12:32:58Z).

## SEC-L2-1's remainder: CLOSED
The test is the one I used at L2's close: every form the header says it refuses is refused, and what passes is either
listed under "Not read" or is not a form the header names.
- **The four forms** (`window.globalThis.name`, `self.globalThis.name`, `document.defaultView!.name`, `window!.name`):
  each passes main's rules and is refused on the head (harness rows 1, 2, 5 and 6), and each is planted
  (sources.spec.ts:202-204).
- **The header's other refused forms are refused:** my header probe and security-auditor's sweep, both run here. Its
  147 probes ran at a6173a07, and I did not re-run them.
- **The "Not read" forms pass,** as the header says.

## SEC-L2G-1: CLOSED
- **The finder's own closure test is met:** its eight forms are refused and planted (the harness's 8 "restored" rows;
  sources.spec.ts:206-208).
- **Beyond those eight,** main refuses and the head passes forms of 50 operator kinds. I asked of each kind: can the
  expression's value be its right-hand operand, the thing the name ends with? For every kind the answer is no:
  - Arithmetic and bitwise operators and their compound assignments (`+ - * / % ** << >> >>> & | ^`, `+=` to `^=`):
    the value is a number, bigint or string.
  - Comparisons, equality, `instanceof`, `in`: a boolean.
  - The prefix operators `! typeof void delete - + ~ ++ --`: a boolean, string, undefined or number.
  - `new X` and `new X()`: a call of X, giving the new object or what X returns, never X itself (`new window` throws).
    A value that comes through a call is a form the header says matches no name ("a call"). Main matched only the
    constructor's text (`new foo.window`), never a constructor without a window-like name (`new make()`).
  - `yield x`: the value the caller passes to `next()`. `yield* x`: the delegated generator's return value.
  - `x as …` and `x satisfies …` with a type on the right, with or without `typeof` (`x as foo.window` probed in
    `scratch-advisor/as-type.mjs`: main refuses, the head passes): the value is `x`; the right side is a type.
  - Arrow functions, `async` or not: a function.
- **So none of these values can be the window, a document or a clipboard.** Main refused them only because their text
  ends in `.window`, `.document` or `.clipboard`.

## Findings (CLAUDE.md's scale)
1. **Low, test completeness (not security).**
   - The header (sources.spec.ts:14) and `ownerPath`'s operator list (:81) name `||=` and `&&=`, but neither has a
     planted case. The planted list (:206) has only `x ??= self` and `x = foo.window`.
   - So a change that dropped either from the list would pass the tests, and `const { name } = x ||= foo.window`,
     which main refuses, would pass again.
   - The rule holds today: my header probe and the compound probe refuse both.
   - This leaves c4 ("each named form has its planted case") short by these two forms.
   - Fix: two planted cases in the next change-set that touches the scan. No push now.
2. **Low, wording.**
   - The STATUS row (docs/STATUS.md:21) says "a planted case for each form its header names".
   - The card's summary says of the fix pass's operators "each planted".
   - Both are inexact because of finding 1.
   - Fix: in the pull request's text, now (no push). In STATUS, when the next change-set's start rewrites this row as
     merged.
3. **Low, an observation, not a security finding.** I adopt security-auditor's own label, for these reasons:
   - The form: a member key in parentheses passes on main and head alike: `window[("name")]`,
     `window[("localStorage")]`, `window[("top")].name`, `const { [("name")]: y } = window`.
   - It is not among the forms the header says it refuses. The header writes the key forms out (`x["…"]`,
     `{ "…": a }`, `{ ["…"]: a }`, :5), and says "through parentheses" only of the owner (:12).
   - An owner's computed key "matches none" (:15).
   - Disguising a name on purpose is the class "Not read" already gives ("a name made at run time or by reflection"),
     under the tripwire sentence (:2-3).
   - This pull request does not change it. A later change-set may list `x[("…")]` under "Not read" or read keys through
     parentheses.

**The symbol diff against the plan.**
- Added: `ownerPath` (:76) and `WINDOW` (:105).
- Changed: `memberRead` (:94) returns the owner's names and loses its `tree` argument; `windowLike` (:109) takes those
  names.
- Removed: the two owner regexes and the two rules' regexes; the URL and clipboard rules read the last name
  (:137-138).
- Nothing else in the spec's code changed: the tests only gain planted cases and controls, and ALLOWED is untouched.

**Deviations from the plan.** Both were disclosed, and I accept both; neither is a finding.
- `WINDOW` (:105) is a constant the plan did not list. The card names it.
- #87's merged row moved to the archive instead of #92's. Commit 9fd559d2 says why: #92's row still holds two forward
  lines.

## The plan's conditions, as plan revision 2 numbers them (my notes of revision 1 hold them unnumbered)
- **c1, met:** blob 78843812 at both commits.
- **c2, met:** windowLike (:109-110) is as written. It refuses `defaultView.name`, `document.defaultView!.globalThis.name`,
  `document.defaultView.top.name` and `this.window.top.name`.
- **c3, met:** the harness gives 39 of 39, reproduced here, and the summary and STATUS cite it.
- **c4, met except for finding 1** (`||=`, `&&=`).
- **c5, met:** the header reads the owner from the parsed code, says the window rule in its own words, and keeps the
  tripwire sentence.
- **c6, met:** toolchain ended green on the head.
- **c7, met:**
  - The pull request has its own row (:21).
  - #87's row was moved byte for byte, and the commit names it.
  - L2's row reads as merged: #94, 08cd1ca8, the date and time are right.
- **c8, met:** STATUS and REPO_MAP add no quote of Mustafa and no new decision of his. BOARD-LOOP is only cited.
- **c9, met:** the class is set here, and the pull request merges as "Who merges" says, not by the PR Advisor routine.

**Evidence for a test-only logic change (CLAUDE.md step 4):** the spec is itself an assertion test on the real rules,
and the harness runs those same rules from main and from the head. That holds.

## The summary in 5bdef969's card and the STATUS row, against the evidence
**Both are true, except finding 2.** I reproduced every number in them: 75 lines, 5 of 5, 39 of 39 with its parts,
3,354,780 forms with 0 regressions, the seven false-hit kinds, and CI green on a6173a07.

**Not verifiable from the repository or GitHub:**
- "His Advisor's look at #94 found `window!.name`" and "planted at his Advisor's word." These are not in #94's text or
  its comments. The form itself is planted and refused.
- "Merged by his Advisor." GitHub records only the one account, Mergincanli.
- The ids TE-SG-1 to TE-SG-5. They come from the builder's commit messages. test-engineer's file lists the Lows without
  ids, and by content they match: the NARROWED class, the chain length, the backticks and controls, the harness's
  marks. The "4 of 4" count appears in security-auditor's notes and 5bdef969's message only.
- "Gate PASS and the map check at each commit." I ran both at the head only.

**Where the closures get recorded.** STATUS :78 and the row at :21 still say the closures are mine to judge. There is no
push now: the pull request's text carries this verdict, and the next change-set's start writes the closures into STATUS,
with Low 2's wording.

**Edits to the pull request's text (his Advisor opens it from the card; no push):**
- **Review bullet:** change "…a condition's last branch and through `await`, each planted." to "…each planted except
  `||=` and `&&=` (refused when probed, no planted case yet: the advisor agent's Low)".
- **Plan and approval:** change "Its look at the head: in the ready line." to "Its look at the head 0092e80d: APPROVE;
  SEC-L2-1's remainder and SEC-L2G-1 closed; risk tier 1; class ready."
- **Evidence:** name the head's runs: gate 145667713091, smoke 145667713359, toolchain 145667782576, with its result.
- **Decisions needed:** L2G-SEC does not arise, so "none".

## What I did not verify
- **Vitest and the browser specs:** they run in CI's toolchain job only (green on the head, run 145667782576; not run here).
- **Smoke:** not run here (no Chromium in this seat). CI's smoke on the head is the record.
- **Facts from the board:** his Advisor's look and word, and who pressed merge on #94.
- **The archive's new header line:** I checked the moved row byte for byte, but not the header line's wording.

## Process disclosures
- My early git calls ran behind `cd <worktree> &&`. Some git and gh calls had a pipe or a redirect after them; each one
  was read-only or wrote only my scratch copies.
- The guard refused one Bash call (a relative redirect after a `cd`). I re-ran it with absolute paths.
- My last git and gh calls ran bare.

## Decisions needed
None.

## For Mustafa
Nothing. There is no Brave check, and the class is ready: his Advisor merges after its own merge check, at exactly
0092e80d, and tells him afterwards.
