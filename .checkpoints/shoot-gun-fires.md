# Card: Shoot's first half, "the SMG at dummies", in four pull requests; the first is "the trigger" (lane 1: Builder V10, seated in on 9 December 2026)
_Overwritten, never appended. Written 2026-12-09 17:13 UTC: his answer to the size stop is in; no Shoot code yet. This card leaves the tree with the look test page's READY and comes back after its merge._
## Goal
His GUN-FIRST (a) of 9 December 2026: after the aim line, lane 1 builds all of Shoot's first half, then slopes and
the end of Walk. **His GUN-SIZE answer of 9 December, (a)** (his second paste of that day, saved word for word
outside git: `.gate/notes/shoot-1/his-words/mustafa-2026-12-09-gun-size-alloc-trim-114.md`, its lines 11 to 13):
Shoot's first half is four pull requests: the trigger; the shot (the darker aim line stays in it); the dummy and
the hit; the walkers and the punch. Stop lines, in counted lines of code and tests: the trigger 6,600 (his), the
shot 6,600 (his), the dummy and the hit 7,500 (his), the walkers and the punch 2,400 (his Advisor's), slopes 3,300
(his). The 9,350 for "the gun fires" is replaced by the two 6,600 lines. Nothing leaves the half, nothing is added.
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/<slug>`; draft #115 follows it). Work copy:
the worktree `.gate/shoot-1` (local branch `v10-shoot-1`, pushed by name). The start folder stays at main 11c1077f.
## Last pushed commit before this card: bf9a6936890fa26e92816474cdd88c0981764eec (main 3169568d taken in; the look test page's build lines).
## State
- **Revision 9 of the plan** (outside git, sha256 806db2fc0bd4a9756cfc55153df434dd45662f5a9e05702e94b069c66ae4f597): the
  advisor agent's APPROVE on eleven conditions. Risk tier 1, class needs-mustafa. **No code is released:** it waits
  for one delta back to the agent, for the four-pull-request cut (his paste's item 4).
- **The plan's two reads are back** (netcode-architect, rust-reviewer). No Critical, no High; five Mediums each. They
  disagree on one design: the shot's event as a list in the hashed state, or as output through a lent sink with a
  test that ties it to the shot's path by bits. The advisor agent rules it in the delta.
- **The sums, from the reads' own counts** (designed lines, then at lane 1's 3.3 times): the trigger 1,890 and
  6,237 of 6,600; the shot 1,843 and 6,082 of 6,600; the dummy and the hit, rough, 2,150 and 7,095 of 7,500; the
  walkers and the punch, not read again, 554 and 1,828 of 2,400. The count goes on the board at 85 percent of a
  line (5,610; 5,610; 6,375; 2,040; slopes 2,805). A stop line is size only: no test, pass mark or review is cut.
- **The cut:** "the trigger": the SMG as content (`content/source/`, so it merges on his typed go for its exact
  head), the tool's third target, the fire button from the page to the room, the weapon's state and step, the kept
  click, the sprint's end, the `shoot` recording. "The shot": the spread, the path to the range, the shot's event to
  the page, the tracer, the flash, the stand-in sound, the click-to-flash time, the darker aim line.
- **His Advisor's dates, merged by** (his paste, item 4): the trigger 15 December, the shot 18 December, the dummy
  and the hit 22 December, the walkers and the punch 24 December, slopes and the end of Walk 27 December. If one
  will not hold, lane 1 says so on the board that day, with the count.
- **ALLOC-TRIM** (his paste, item 2): the heap test's own median check stays the verdict, with no hand tally of
  windows unless it fails; the browser check of the line's allocation is parked; the flaky allocation spec gets a
  small pass of its own after "the shot" is READY (sooner only if it flakes twice more), and before that pass its
  paragraph's numbers and names are checked against the run's log and the spec, his Advisor told first if one fails.
- **The Export:** he answered on 9 December that the newer Export changed no gun numbers. Builder V9's comparison
  (`git show 4d895191b5a25a6d2f8d2e0cc52f70e73661d0be:.checkpoints/cs4d-aim-line/handover/cs4d-sights/close/export-rows.md`)
  finds the 17 `smg`, 6 `shot_geometry` and 5 `pushing` rows equal in both.
- **The agents:** item 7 of his message of 8 December, read whole from that hand-over
  (`…/cs4d-sights/his-words/mustafa-2026-12-08-for-builder-v9.md`, line 32): the model and the effort, as built.
## Next, in order
1. The look test page's build lines to READY, then its merge (its text: `.checkpoints/look-build.md` in the commit
   that holds this card). Nothing is pushed between READY and the merge.
2. Step 0, after the look test page is on main: `docs/DECISIONS.md` by script, word for word with each question
   (GUN-FIRST and Shoot's answers from his seat block; GUN-SIZE, ALLOC-TRIM and his two lines on #114 from his second
   paste), the two out-of-date clauses his Advisor's look at #114 named (CAST-COPY, AIM-CLOSE-WHERE), STATUS's order.
3. The one delta to the advisor agent (the cut, the reads' answers and the one disagreement, the sums, the symbols
   per pull request, the defaults for his veto, the Brave list per pull request). **No Shoot code before its ruling.**
4. The trigger; the shot; the dummy and the hit; the walkers and the punch. Then the map file's room for roads
   (ROADS-ROOM), before slopes.
## Open questions for Mustafa
None. To come: his typed go for "the trigger" at its exact head.
## Slips (this seat's own, none refused): chained git reads; two scratch files in one command; one board read with a changed page size; a card's time given as UTC that meant Amsterdam; one command with `date` in front of `gh`.
## HAND-OVER
In git: the two cards, until READY. **The board add-on is active** (nothing of it in git or the notes). Notes outside
git: `.gate/notes/shoot-1/` (`sources.md`, both plans, the agent's rulings, the two reads, the sums
`resum-shoot-after-reads.md`, the delta's draft `delta-shoot-1-after-reads.md`, his saved words in `his-words/`).
