# The aim line's close: the engine seat's one look at the fix of its own High (EA-H1)

Written 2026-12-08 by lane 1's builder (Builder V9). Outside git. Read this whole, then look.

## What this look is, and what it is not
- CLAUDE.md, the loop, point 5: "The fix of a High gets one look by the reviewer who found it, on that fix only.
  ... Never a second round." You found EA-H1 at the one review pass (head 4be2b41a). This is that one look: at the
  fix of EA-H1 and at nothing else in the pull request. Your other High, EA-H2, is the netcode seat's NC-1: its fix
  gets the netcode seat's look, which covers it (the advisor agent's condition 11).
- Mustafa's word of 7 December 2026, paragraphs A to E, holds in this close. Read it at its source, I do not retype
  it: `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/his-words/mustafa-2026-12-07-four-decisions-after-audit.md`,
  lines 40 to 48 (saved by script from his chat; he told me to give it to you as his word of 7 December). In short,
  his words are in the file: A, a real defect of at most 15 changed lines is fixed in the pass whatever its severity
  and gets no new review, and the fix of a High still gets its finder's one look; B, a Low that is no real defect
  gets no id and no status line (it goes under "Lows, not carried" in the pull request's text), and a security
  finding stays listed at every severity; C, STATUS and REPO_MAP change as little as can be, and where CLAUDE.md or
  your agent file says STATUS holds a change-set's lines, lane 1's status file stands for it (it does not exist on
  this branch yet, so open lines sit in STATUS for now); E, none of it is recorded in docs/DECISIONS.md.
- One severity scale (CLAUDE.md). A High that you find in this fix goes to Mustafa under "Decisions needed": there
  is no second fix round. So say plainly whether the fix holds, and rate what you find.

## Your finding, and what was approved as its fix
- Your review: `.gate/notes/cs4d-sights/close/engine-architect-close.md`, EA-H1 (lines 45 to 136), with "Smallest
  fix I accept" at lines 129 to 136.
- The advisor agent's ruling on the fix pass: `close/advisor-fix-ruling.md`, rulings 5 and 7 and condition 8. The
  brief it ruled on: `close/advisor-fix-brief.md`, part 3.3.

## The fix (the diff, and only it)
- `close/fix-diff-eah1.txt`: `git diff 4be2b41a f3d66f43` for `crates/devtools/src/sights_cases.rs` (the writer:
  a third seeded block, 1,000 facings on the stream `Rng::new(SEED, 102)`, after the shots'; and two rules of
  `shot.rs` as three named shots, RR-AL-1 and RR-AL-2, which ride in the same writing of the text),
  `crates/devtools/tests/sights_cases.rs`, `packages/client/src/cast/cast.test.mjs`, `cast/check.ts`,
  `packages/e2e/tests/rules/sights.spec.ts`, `packages/sim-worker/boundary/sights.test.mjs` (the counts).
- The committed text itself, `crates/devtools/vectors/sights-cases.txt`: 4,080 lines, 503,627 bytes, 3,201 cases
  (18 casts, 1,080 rays, 5 floor questions, 1,024 facings, 1,074 shots). Its diff is additions and the `counts`
  line (`git diff --stat 4be2b41a f3d66f43 -- crates/devtools/vectors/sights-cases.txt`); `close/old-lines-stay.mjs`
  shows every old line kept in order.
- The clause in STATUS's sentence on "the six" (row 21 of `docs/STATUS.md`), and the open line "Aim line, EA-H1's
  rest" after line 79: committed as work in progress at 6914c67 (`git diff f3d66f43 6914c67 -- docs/STATUS.md`);
  the advisor agent is ruling on that wording as you read this, so say what you would change in it.

## The evidence so far (in `close/`)
- `reading-a-sweep.md`: your sweep run again by Builder V8 and by me. Your 38 is your script's 53 less the 15 you
  set aside by reading. On the new text the script prints 49 unseen; by your count that is 34. The four you named
  (`cast.ts:303` outer, `:304` outer, `:304` `az / 100`, `:305` `dx * dx`) are now seen, each alone, and nothing
  else moved. Logs: `sweep2-v9-old-text.log`, `sweep2-v9-new-text.log` (the script: `sweep2-v9.mjs`, yours with
  this session's scratch folder).
- `copy-mutants-old-text.log`, `copy-mutants-new-text.log` (`copy-mutants.mjs`): the three named shots' wrong
  variants in the copy, unseen on the old text and found on the new.
- The native test, the WebAssembly boundary test in both profiles, the copy under Node and the Chromium spec read
  the new text in the whole local checks on f3d66f43's tree
  (`/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/local-checks-all.log`; its one browser failure is the
  allocation spec's known refusal on this machine, not the sights'), and CI's toolchain run on f3d66f43 is green
  (`ci-toolchain-f3d66f43.log`): Chromium and Firefox each answer the 3,201 cases, the module's side and the copy's
  (`counts [18,1080,5,1024,1074]`, `same ""`).

## What to answer
1. Does the committed text now hold the copy's facing at an ordinary centre: do the seeded facings cover what
   your finding asked (centres off the grid, the aim near and far, both rule sets), and does each of your four
   narrowings fail the text when taken out alone? Is the stream and the block's place right (every old line kept)?
2. Is N right as recorded (34 by your count, 49 by the script alone), and is the clause in STATUS true to your
   finding: "the six were found among 19 changes tried and are not the whole ... 38 unseen ... the fix pass's 1,000
   seeded facings see those four, and 34 stay unseen ... the rest of the 34 are not measured, and slopes closes
   them too"?
3. Anything in this diff that is a new defect, rated on the one scale, with file:line.
Say what you did not check. Read only: edit nothing in the tree; `git` reads start their own command (no `cd` or
other program in front of git). Do not run cargo, vitest, builds or browsers unless the builder says the machine is
free; your own sweep script under Node is light and may run. Write your notes to
`/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/engine-architect-fix-look.md`
and nowhere else, and give your verdict (HOLDS, or DOES NOT HOLD with the High) in your answer, at most 50 lines.
