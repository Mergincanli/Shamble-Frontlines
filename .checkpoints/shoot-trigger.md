# Card: Shoot's first half, "the SMG at dummies", in four pull requests; the first is "the trigger" (lane 1: Builder V10, seated in on 9 December 2026)
_Overwritten, never appended. Written 2026-12-09 20:07 UTC: step 0 is on the branch, the advisor agent ruled on the one delta, no Shoot code yet._
## Goal
His GUN-FIRST (a) and GUN-SIZE (a) of 9 December 2026 (`docs/DECISIONS.md`, word for word): after the aim line,
lane 1 builds all of Shoot's first half in four pull requests: the trigger; the shot (the darker aim line stays in
it); the dummy and the hit; the walkers and the punch. Stop lines, counted lines of code and tests: 6,600 (his),
6,600 (his), 7,500 (his), 2,400 (his Advisor's); slopes 3,300 (his). Nothing leaves the half, nothing is added.
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/<slug>`; #115 from it is merged; main
3da1ecac came in by a merge with equal trees, 0e3a26a8). Work copy: the worktree `.gate/shoot-1` (local branch
`v10-shoot-1`, pushed by name). The start folder stays at main 11c1077f.
## Last pushed commit before this card: 6e6831767f38b025f97559fc6ece1193fc1b28b1 (step 0: DECISIONS by script, STATUS's order, the card).
## State
- **The advisor agent's ruling on the one delta: APPROVE on 14 conditions; step 0's lines right, none wrong.** The
  trigger's code is released once conditions 1 to 4 stand in the plan's text: they do, in
  `.gate/notes/shoot-1/plan-trigger-after-ruling.md` (outside git; the ruling beside it: `advisor-delta-shoot-1.md`).
- **Its rulings:** the shot's events are a list in the hashed state, as ADR 0004's draft has it (not the lent sink I
  recommended); the six numbers this half reads enter with the trigger; hit and death events are ruled at the dummy
  and the hit's plan; his Export answer becomes one clause in EXPORT-NEW's lane 1 half; the seam holds; the aim
  line's row in STATUS is set to merged with the trigger's docs lines.
- **Its one High, taken in:** the preview link serves the production build, which has no readout. His Brave list
  holds only what the link shows; the readout's items are evidence from a development build.
- **Exact paths:** the tool (`packages/client/scripts/testlines.mjs`) writes `content/weapons/smg.json`; under
  `content/source/` only `testlines-table.json` gains rows (5 fields, 3 held zeros). That table change is why the
  trigger merges only on his typed go for its exact head.
- **The sums, restated after the ruling** (designed lines, then at lane 1's 3.3 times): the trigger 1,852 and 6,112
  of 6,600 (92.6 %); the shot 1,882 and 6,211 of 6,600 (94.1 %). Both stand above 85 % from the first line: the
  count is posted at 5,610, and a size stop while building is likely. A stop line is size only: no test is cut.
- **The trigger holds:** the weapon kind (six numbers), the tool's weapon target, the SMG's file; the fire button
  from the page to the room; the weapon's 10 bytes in the row and its step (the interval with the leftover carried,
  the wait after a sprint, the kept click, the sprint's end); the fold's kept aim as a value; the pacer's bound for
  fire; the block's ready byte; the readout's gun row; the `shoot` recording; the hostile tests. No shot leaves the
  simulation yet: nothing is drawn or heard.
- **The trigger's steps, each its own green commit:** 1 the weapon kind; 2 the tool, the table's rows, the SMG's
  file, the bundles; 3 the simulation and the recordings made anew; 4 the wire, the room, the endpoint, the block;
  5 the page; 6 the `shoot` recording and the hostile tests; 7 the docs lines, the review pass, the fix pass, the close.
- **Before its READY** (conditions 5 to 10): the Brave list by build; the summary says the ready byte is here and
  the darker line in the shot; his Export answer's clause and GUN-SIZE's pointer by script; the class with its
  reasons; the reviewers (rust-reviewer, netcode-architect, engine-architect) get his paragraphs A to C and ALLOC-TRIM.
- **His Advisor's dates, merged by:** the trigger 15 December, the shot 18 December, the dummy and the hit
  22 December, the walkers and the punch 24 December, slopes and the end of Walk 27 December.
- **The docs diet (#121, not on main yet)** moves the decisions of 29 November to 2 December into an archive file.
  At that main-in: main's files, then the decisions script run again in a changed form (two files), never a hand
  merge of his words; STATUS and REPO_MAP from main, lane 1's open lines into its status file (his paragraph C).
- **Wording to set right with the trigger's code** (a Low): the comment at
  `packages/e2e/tests/node/sources.spec.ts:397-399` says no rule reads a copied file; since #116 one does.
## Next, in order
1. The trigger's step 1. The count against 6,600 after each step.
2. The shot (its symbols restated under the list ruling before its first line); the dummy and the hit; the
   walkers and the punch. Then the map file's room for roads (ROADS-ROOM), then slopes and the end of Walk.
## Open with his Advisor (none gates code)
How the readout's items reach him (a development build, or evidence only); whether the shot's merge waits for his
ears; where the shot's work is pushed while the trigger waits between READY and its merge; where entries dated 29
and 30 November are filed after the docs diet. For his notice: the dummy and the hit changes `content/source/` again.
## Open questions for Mustafa
None. To come: his typed go for "the trigger" at its exact head.
## HAND-OVER
In git: this card. **The board add-on is active** (nothing of it in git or the notes). Notes outside git:
`.gate/notes/shoot-1/` (`sources.md`, both plans, the delta and the agent's rulings, the two reads, the sums, the
decisions script `decisions-shoot-0.mjs`, his saved words in `his-words/`).
