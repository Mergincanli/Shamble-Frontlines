# For the advisor agent: his 8B ask at step b's green boundary (builder V7, lane 1, 2026-12-05)

Change-set 4d's second pull request, "the aim line". Branch `claude/hopeful-darwin-bjki28` (a cloud session limited to
that branch: it stands in for `cs/<slug>`), worktree `/home/user/Shamble-Frontlines/.gate/cs4c-soldier`. Main is
67a3669b. Head 81031af2 (step b), CI green on it at the time of asking (the gate, smoke and toolchain jobs). Steps a1
(fc1d5df0), a2 (cc36684b) and b (81031af2) are built, all rated second, on Opus 5.5 at max. Today is Saturday
5 December 2026. The plan is the delta you approved: `.gate/notes/cs4d-sights/plan-delta-aim.md`, revision 8.

## His rule, word for word
`his-words/mustafa-2026-12-03-export-new-and-8b.md:10` (beside this file; his message of 2026-12-03T21:17Z, copied by
script): "What block 8B held beyond what you already have: until Sunday, when the next step at a green boundary is
rated first, ask the advisor agent whether a later step rated second can be built before it without changing any
step's content, test or pass mark. If yes, build that one and list on your card which first-rated steps wait for
Sunday. If no, push and stop with the one line "MODEL: the next step <name> is rated first and waits for Sunday".
Never stop in the middle of a step for the model."

## The question
The next step is c, rated first. Can any later step rated second (g, h, j or k in the delta's section 5) be built
before c without changing any step's content, test or pass mark? Answer YES (name the step, and the order it would
take) or NO, with a reason for each of g, h, j and k, each citing file:line.

## Where to read (please read the plan and the code; do not take my word for any dependency)
- The order and ratings: `plan-delta-aim.md:188-211` (section 5's table and the paragraphs under it), and section 8,
  point 7 (`:534-545`).
- What each later step holds: the picture's change for red and the heap test it names (`plan-delta-aim.md:298-301`,
  `:440-450`); the heap test's subject in the approved 4d plan
  (`git show 94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier/plan-4d.md`, lines 231-235 and
  311-313); the browser specs in row j.
- Today's code each later step would touch: `packages/client/src/app/boot.ts:285-300` (the development line that g
  removes), `packages/client/src/render/three-picture.ts` (`plainLines`), `packages/client/src/soldier/stand-in.ts`
  (step b's bar), and the folder `packages/client/src/cast/` (does not exist yet: steps f and g make it).
- Your own preview at the re-check: `advisor-recheck.md:253-254`.

## Please
Write your verdict to `.gate/notes/cs4d-sights/advisor-8b.md` (your notes file; edit no source, no doc and no kit
file), and return it in short: YES or NO, one line per step g, h, j, k, and any condition. Severity words only on
the project's one scale, if any finding arises.
