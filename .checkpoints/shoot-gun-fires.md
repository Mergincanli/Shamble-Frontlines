# Card: Shoot's first half, "the SMG at dummies"; its first pull request, "the gun fires" (lane 1: Builder V10, seated in on 9 December 2026)
_Overwritten, never appended. Written 2026-12-09 15:25 UTC: both reads are back; the new sum passes his line; his item 6c's stop is live; no code._
## Goal
His GUN-FIRST (a) of 9 December 2026 (recorded in `docs/DECISIONS.md` by script in step 0): after the aim line, lane 1
builds all of Shoot's first half in three pull requests, then slopes and the end of Walk. The stand-in sound is in
the first. Stop lines, in counted lines of code and tests: "the gun fires" 9,350 (his); "the dummy and the hit"
6,600 (his); "the walkers and the punch" 2,400 (his Advisor's, size only); slopes 3,300 (his).
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/<slug>`; draft #115 follows it). Work copy:
the worktree `.gate/shoot-1` (local branch `v10-shoot-1`, pushed by name). The start folder stays at main 11c1077f.
## Last pushed commit before this card: f91f9d67bd5964673eaa3c52b944503b6b9ea1fb (the look test page's build lines; its own card lies beside this one).
## State
- **Revision 9 of the plan** (outside git, sha256 806db2fc0bd4a9756cfc55153df434dd45662f5a9e05702e94b069c66ae4f597): the
  advisor agent's APPROVE on eleven conditions. Risk tier 1, class needs-mustafa. **No code is released:** it waits
  for one delta back to the agent, and that delta waits for his Advisor's answer to the stop below.
- **The plan's two reads are back** (netcode-architect, rust-reviewer; the first rating's model, extra high effort
  passed on each call, each agent's record showing the number 80 and no named level). No Critical, no High; five
  Mediums each. They disagree on one design: the shot's event as a list in the hashed state, or as output through a
  lent sink with a test that ties it to the shot's path by bits. That goes to the advisor agent in the delta.
- **The sums again, from the reads' own counts** (bottom-up designed lines, then at lane 1's 3.3 times):
  "the gun fires" 3,717 and **12,266** against his 9,350; "the dummy and the hit", rough, the darker aim line not
  moved in, 2,150 and 7,095 against his 6,600; "the walkers and the punch", not read again, 554 and 1,828 against
  2,400. All three: 6,421 and **21,189** against 18,350.
- The first is rust-reviewer's parts 2,232, netcode-architect's 1,225, the sound 210 and the drawing of the tracer
  and the flash 220, less 170 of double counts. **The 430 of sound and drawing and the 170 taken out are my own
  sizes, not the reads'.** Before the reads it was 2,515 and 8,300: the reads raised it by 48 %. With rust-reviewer's
  own 15 % of doubt taken off it is still about 10,430.
- **His item 6c's stop is live: no line of Shoot's code is written.** His named first move (the darker aim line out,
  to the second pull request) leaves 3,627 and 11,969, and the second is over its own line already. All three are
  2,839 over the three lines together, so no move between pull requests closes it: it is more lines or less scope.
- **The question to his Advisor (on the board), three options:**
  (a) **four pull requests, my pick:** the first is cut at the weapon's step. "The trigger" (the SMG as content, the
  tool's third target, the fire button from the page to the room, the weapon's state and step, the kept click, the
  sprint's end, the `shoot` recording): 1,890 and 6,237. "The shot" (the spread, the path to the range, the shot's
  event to the page, the tracer, the flash, the sound, the click-to-flash time, and the darker aim line, which then
  stays): 1,843 and 6,082. His item 1 says three pull requests, and 9,350 is his: each half's line is his
  Advisor's or his to set. Cost: one more close; the recordings made anew twice, by script; "the trigger" changes
  `content/source/` and so waits for his typed go, and with one branch and nothing pushed between READY and the
  merge, "the shot" stays unpushed for that wait.
  (b) one pull request, his line raised to about 12,300. (c) his Advisor names what leaves Shoot's first half.
- **The pace** (his item 8): Tuesday 15 December does not hold for the whole of "the gun fires". At 2,000 counted
  lines a day from 10 December, under (a): "the trigger" READY about Sunday 13 December, "the shot" about Thursday
  17 December, later by any wait for his go on the first.
- **The Export** (the agent's condition 4): he answered in this chat on 9 December that the newer Export changed no
  gun numbers. Builder V9's comparison (`git show 4d895191b5a25a6d2f8d2e0cc52f70e73661d0be:.checkpoints/cs4d-aim-line/handover/cs4d-sights/close/export-rows.md`)
  finds the 17 `smg`, 6 `shot_geometry` and 5 `pushing` rows equal in both. The one row that differs elsewhere,
  `values.soldier.gun`, is read by no code (grep over `crates/`, `packages/`, `tools/`, `content/`).
- **Item 7 of his message of 8 December** is read whole from that hand-over
  (`…/cs4d-sights/his-words/mustafa-2026-12-08-for-builder-v9.md`, line 32): the agents' model and effort, as built.
## Next, in order
1. The look test page's build lines to READY (card `.checkpoints/look-build.md`): its review pass runs.
2. His Advisor's answer; then the one delta to the advisor agent (the reads' answers and the one disagreement, the
   sums, the symbol list, the defaults for his veto, the corrected Brave list, step 0's commit).
3. Step 0 (DECISIONS by script, STATUS line 30), after the look test page is merged; then step 1.
4. After "the gun fires": the browser check of the line's allocation (ALLOC-BROWSER). After Shoot's first half and
   before slopes: the map file's room for roads (ROADS-ROOM (a)).
## Open questions (to his Advisor; none for Mustafa): the stop above. Detail outside git: `.gate/notes/shoot-1/resum-shoot-after-reads.md` and the two reads' notes.
## Slips (this seat's own, none refused): chained git reads; two scratch files in one command; one board read with a changed page size; a card's time given as UTC that meant Amsterdam.
## HAND-OVER
In git: the two cards. **The board add-on is active** (nothing of it in git or the notes). Notes outside git: `.gate/notes/shoot-1/` (`sources.md`, both plans, the agent's rulings, the reads, his saved words).
