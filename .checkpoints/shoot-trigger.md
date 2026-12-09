# Card: Shoot's first half, "the SMG at dummies", in four pull requests; the first is "the trigger" (lane 1: Builder V10, seated in on 9 December 2026)
_Overwritten, never appended. Written 2026-12-09 19:31 UTC: the look test page is on main, step 0 is in this commit, no Shoot code yet._
## Goal
His GUN-FIRST (a) of 9 December 2026: after the aim line, lane 1 builds all of Shoot's first half, then slopes and
the end of Walk. His GUN-SIZE (a) of the same day: four pull requests: the trigger; the shot (the darker aim line
stays in it); the dummy and the hit; the walkers and the punch. Stop lines, in counted lines of code and tests: the
trigger 6,600 (his), the shot 6,600 (his), the dummy and the hit 7,500 (his), the walkers and the punch 2,400 (his
Advisor's), slopes 3,300 (his). Nothing leaves the half, nothing is added. Both stand in `docs/DECISIONS.md` since
this commit, word for word; his saved messages: `.gate/notes/shoot-1/his-words/` (outside git).
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/<slug>`). Its first pull request, #115,
is merged; main 3da1ecac came into the branch by a merge with equal trees (0e3a26a8), never a reset. Work copy: the
worktree `.gate/shoot-1` (local branch `v10-shoot-1`, pushed by name). The start folder stays at main 11c1077f.
## Last pushed commit before this card: 341d5263a23b9297031b5195b177ae78ce038447 (the look test page's final head; on main as 3da1ecac, #115).
## State
- **Step 0 is done, in the commit that holds this card:** `docs/DECISIONS.md` by script (13 entries: GUN-SIZE,
  ALLOC-TRIM, ADR-WORDS and GUN-FIRST of 9 December; Shoot's seven of 30 November; AMMO-HALF and SHOOT of
  29 November; lane 1's half of EXPORT-NEW; the clauses of AIM-CLOSE-WHERE and CAST-COPY), each quote checked byte
  for byte against its saved message by the script's own check. `docs/STATUS.md`: lane 1's order under "Next", the
  look test page's row set to merged with S2's text set right, one line on ADR 0001's two reasons. `docs/REPO_MAP.md`:
  one phrase of the look folder's row. The aim line's row still says "(not yet opened)": a line of the delta.
- **Revision 9 of the plan** (outside git, sha256 806db2fc0bd4a9756cfc55153df434dd45662f5a9e05702e94b069c66ae4f597): the
  advisor agent's APPROVE on eleven conditions. Risk tier 1, class needs-mustafa. **No code is released:** it waits
  for the one delta back to the agent, for the four-pull-request cut (`delta-shoot-1-four-prs.md`, outside git).
- **The plan's two reads** (netcode-architect, rust-reviewer): no Critical, no High; five Mediums each. They
  disagree on one design: the shot's event as a list in the hashed state, or as output through a lent sink with a
  test that ties it to the shot's path by bits. The advisor agent rules it in the delta.
- **The sums** (designed lines, then at lane 1's 3.3 times): the trigger 1,890 and 6,237 of 6,600; the shot 1,843
  and 6,082 of 6,600; the dummy and the hit, rough, 2,150 and 7,095 of 7,500; the walkers and the punch 554 and
  1,828 of 2,400. The count goes to his Advisor at 85 percent of a line (5,610; 5,610; 6,375; 2,040; slopes 2,805).
  A stop line is size only: no test, pass mark or review is cut.
- **The cut:** "the trigger": the SMG as content (`content/source/`, so it merges on his typed go for its exact
  head), the tool's third target, the fire button from the page to the room, the weapon's state and step, the kept
  click, the sprint's end, the `shoot` recording. "The shot": the spread, the path to the range, the shot's event to
  the page, the tracer, the flash, the stand-in sound, the click-to-flash time, the darker aim line.
- **His Advisor's dates, merged by:** the trigger 15 December, the shot 18 December, the dummy and the hit
  22 December, the walkers and the punch 24 December, slopes and the end of Walk 27 December. If one will not
  hold, lane 1 says so that day, with the count.
- **ALLOC-TRIM** (in DECISIONS): the heap test's own median check stays the verdict; the browser check of the
  line's allocation is parked; the flaky allocation spec gets a small pass of its own after "the shot" is READY
  (sooner only if it flakes twice more), its paragraph's numbers checked against the run's log and the spec first.
- **The Export:** he answered on 9 December that the newer Export changed no gun numbers (saved outside git).
- **The docs diet (#121, not on main yet)** moves the decisions of 29 November to 2 December into an archive file.
  At that main-in: take main's files and run the decisions script again on them; never merge his words by hand.
  STATUS and REPO_MAP then come from main, and lane 1's open lines go into its own status file (his paragraph C).
- **Wording to set right with the trigger's code** (a Low, no push of its own): the comment at
  `packages/e2e/tests/node/sources.spec.ts:397-399` says no rule reads a copied file; since #116 the production
  build's mark check reads every file's bytes.
## Next, in order
1. The one delta to the advisor agent (the cut, the reads' answers and the one disagreement, the sums, the symbols
   per pull request, the defaults for his veto, the Brave list per pull request, step 0's lines against his saved
   messages). **No Shoot code before its ruling.**
2. The trigger; the shot; the dummy and the hit; the walkers and the punch. Then the map file's room for roads
   (ROADS-ROOM), before slopes; then slopes and the end of Walk.
## Open questions for Mustafa
None. To come: his typed go for "the trigger" at its exact head.
## HAND-OVER
In git: this card. **The board add-on is active** (nothing of it in git or the notes). Notes outside git:
`.gate/notes/shoot-1/` (`sources.md`, both plans, the agent's rulings, the two reads, the sums
`resum-shoot-after-reads.md`, the delta, the decisions script `decisions-shoot-0.mjs`, his saved words).
