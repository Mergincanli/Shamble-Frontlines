# The aim line's close: the netcode seat's one look at the fix of its own High (NC-1, the engine seat's EA-H2)

Written 2026-12-08 by lane 1's builder (Builder V9). Outside git. Read this whole, then look.

## What this look is, and what it is not
- CLAUDE.md, the loop, point 5: "The fix of a High gets one look by the reviewer who found it, on that fix only.
  ... Never a second round." You found NC-1 at the one review pass (head 4be2b41a). This is that one look: at the
  fix of NC-1 and at nothing else in the pull request.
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
- Your review: `.gate/notes/cs4d-sights/close/netcode-architect-close.md` (NC-1 is its High). The engine seat's same
  defect: `close/engine-architect-close.md`, EA-H2 (from line 138).
- The advisor agent's ruling on the fix pass: `close/advisor-fix-ruling.md`: mechanism M2 (ruling 1), its reading of
  `post_used` at its source (lines 12 to 19), and conditions 1 to 5. The brief it ruled on: `close/advisor-fix-brief.md`,
  part 3.1 (the mechanisms M1 to M3 and the eight tests).

## The fix (the diff, and only it)
- `close/fix-diff-nc1.txt`: `git diff 4be2b41a f3d66f43` for `packages/client/src/app/boot.ts`,
  `cast/line.ts`, `cast/line.test.ts`, `cast/line-scene.test.mjs`, `cast/line-heap.loops.mjs`,
  `cast/line-heap.test.mjs`, `soldier/rows.ts`, `soldier/rows.test.ts`. The worktree
  `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line` holds the fix (head f3d66f43 and a card commit on top).
- In words: after a keep (an aim inside the close aim, which does not turn him) the page's facing becomes the
  server's once the frame's newer block holds the aim the page holds (none equals none) and that block's tick ran a
  post made at the page's last turning frame or after it (`rows.ts`'s new reader `postUsed`; `boot.ts` hands the
  frame's post count, `link.posts | 0`). While the page still turns him, nothing is taken from the server.

## The evidence so far (logs in `close/`)
- `line-tests-red-4be2b41a.log`: the new tests on the old `line.ts` (which are red, which pass on both).
- `bites-fix.log`: the bites on the fix, each run in a scratch tree.
- `latch-before-4be2b41a.log` and `latch-after-fix.log`: the real page (the development build, the engine seat's
  `holdRay` sequence and walk-then-stop with the cursor at his feet): apart before, equal after, with the settle's
  angle (`latch-check.cjs` is the script).
- `heap-red-and-freeze.md`, `heap-60-report.md`: the heap test's twelfth kind of frame (his rest after a keep).
- CI's toolchain run on f3d66f43 is green (`ci-toolchain-f3d66f43.log`: the page's unit tests with the heap test,
  every kind of frame at 0 in 9 of 9 windows; Chromium 99 passed; Firefox 8 passed). The whole local checks on the
  same tree (`/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/local-checks-all.log`): Rust, every package's
  tests, both builds, the type checks; Chromium 98 passed and 1 refused to judge (`allocation.spec.ts:146`, "the
  page draws faster than the per-block limit was measured for": this machine's known refusal, with main's files
  too; CI's runner is where that spec runs).

## What to answer
1. Does the fix close NC-1 as you found it: standing still with the cursor at rest, do the page's facing and line
   become the server's, in every case of your finding (the sweep between two of the server's samples, case A, B, C
   of the brief)? Can the page ever take a facing older than its own last turn (the property the ruling names)?
2. Does the rule read `post_used` rightly (the circle, 32 bits, the stale-row exception the reader's comment
   states)? Is anything the fix adds able to reach a command, the state or the wire?
3. Do the tests hold the rule: would each wrong variant you can think of fail one of them? Name a variant that
   would pass, if there is one.
4. Anything in this diff that is a new defect, rated on the one scale, with file:line.
Say what you did not check. Read only: edit nothing in the tree; `git` reads start their own command (no `cd` or
other program in front of git). Do not run cargo, vitest, builds or browsers unless the builder says the machine is
free. Write your notes to
`/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/netcode-architect-fix-look.md`
and nowhere else, and give your verdict (HOLDS, or DOES NOT HOLD with the High) in your answer, at most 50 lines.
