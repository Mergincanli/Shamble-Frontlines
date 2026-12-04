# Card: change-set 4d, second pull request, "the aim line" (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-04 16:06 UTC (17:06 Amsterdam)._
## State: the delta is reviewed and his questions answered; NO CODE (his 4 December, item 4: "Until then, no code.")
Model: Opus 5.5 at max (get_session at 13:30 UTC). His MODEL-FLAG (saved by script,
`.gate/notes/cs4d-sights/his-words/mustafa-2026-12-02-model-flag.md`) and block 8B bind at every green step boundary:
while MODEL-FLAG stands, second-rated steps run on Opus 5.5 at max without the Fable advisor tool (said beside his item
6d's numbers at each close); a step begun is finished on the model it runs on (8B). Record which model built what.
## Goal
4d's second of three pull requests (his SIGHTS-CUT (a)), plan step 3: his aim line from the gun's tip, only while he
aims, cast every frame on the page by a TypeScript copy of the simulation's cast that a committed vector holds bit for
bit (his CAST-COPY (a)); his own figure turned by the page; `shot.rs`; the window wall and his must-fix (AIM-THROUGH
(a)); ADR 0004's two sentences; the close aim, inside 0.3 m his facing is kept (his AIM-CLOSE-WHERE (b)). Stop line:
his 8,400 counted lines (`count-4c.mjs`'s method).
## Branch: `claude/hopeful-darwin-bjki28` (worktree `.gate/cs4c-soldier`, local branch `v7-cs4c-soldier`)
Push: `git push origin v7-cs4c-soldier:claude/hopeful-darwin-bjki28`, never forced, never an amend.
## Last pushed: 8c1aca5 (the card of 15:48) on main's 015b899a (#87 merged); this card's commit on top, [skip ci].
## Done
- The delta, revision 3 (outside git): `.gate/notes/cs4d-sights/plan-delta-aim.md`, against `plan-4d.md` revision 11
  (`git show 94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier/plan-4d.md`). The advisor agent
  (`.gate/notes/cs4d-sights/advisor-plan-aim.md`): REVISE in the text only, all written in; its one look closed F1.
- His answers of 4 December, saved by script in `.gate/notes/cs4d-sights/his-words/`: after the #84 answer, items 1 to
  4 (item 5 left out by his board rule), `mustafa-2026-12-04-after-the-84-answer.md`, AIM-CLOSE-WHERE (b); A2-REACH
  (a), a rule for map heights only (the shot stays a straight cast a ledge can block), `mustafa-2026-12-04-a2-reach.md`.
## The delta's essentials (as ruled, with his (b))
- Size: 2,253 designed, about 5,295 counted at the sights' 2.35, 7,435 at 3.3 (2,003 without the close aim; #87: 4,091).
- The copy's folder `packages/client/src/cast/`: `f32.ts`, `world.ts` (`CastWorld`, `buildCastWorld`), `cast.ts`
  (`castRay`, `aimPoint`, `onFloor`, `facingToward`, `shotPath`), `line.ts` (`AimLine`). Vector names keep "sights".
- Not built by #87: `Rules::gun_height` (comes in c with `shot_start`). `PictureContent`'s gun height is dropped.
- The two marks: no symbol, field, test or DECISIONS entry in 4d; the shot cast stops at every shape.
- Recordings: first-loop and lane-walk keep every hash line byte for byte, else stop and ask the advisor agent first.
- The upright mark is built (his (a)). At step g follow his Advisor's reply in the board's UPRIGHT-MARK question (his
  item 4): its numbers are his sandbox's start values, and his Brave check decides.
- Step a's DECISIONS (by script, sha256-checked): CAST-COPY, AIM-THROUGH, AIM-LINE-4, the window must-fix, VISION-4D;
  the re-check (Next 3) adds AIM-CLOSE-WHERE (b), A2-REACH (a) and his items 2 and 3 after the #84 answer.
## Order and ratings (each green: the gate, the local checks, CI)
a docs first (second) · b the gun bar, its tie in 32 bits (second) · c the simulation, no keep, no version change,
green on today's recordings (first) · d the window wall (first) · c2 the keep, version 4 and the freeze of the three
recordings in one commit (first) · e the vector (first) · f the page's copy (first) · g the line, the mark, his
figure, no simulation maths (second) · h the heap test (second) · j the browser specs (second) · k the close's lines
(second). Step i is out ((a) only). Waiting for Sunday: c, d, c2, e, f; before it only a and b, then the 8B ask.
## Next, in order
1. His L1-ORDER: the level tool's two small pull requests first, once that plan has his go (with the Level Tool
   Planner, which has his walk brief since 4 Dec); their plan goes to the advisor agent before code.
2. His item 5: the next pull request I build (the level tool's first) brings STATUS's sights rows up to date ("In
   flight" and "Waiting on Mustafa": merged as #87), with STATUS line 66's Low ("eased place and look point").
3. Then the aim line: re-check this delta against main (map format, test scene, window's place, STATUS, the count's
   base, the movement version) with his (b) in and his 2 December walk's rules for shots (his notes, shared 4 Dec: A2
   heights only (A2-REACH (a)); A5 a hedge stops no bullet; window openings); changes go to the advisor agent, then a.
4. His items 2 and 3 (after the #84 answer): nothing of #84 goes now. At Slice 1's end, in that milestone's pull
   request: shorten the tests' comments that point at notes no longer in the tree (about 250 lines), among them eased's
   way to the prototype (plain `git log -- <path>` finds nothing on main; b78254c1 holds `rr22/proto22.rs.txt`). Keep
   the headroom mode and `movement_eased.rs`; a movement change that touches eased's pins says in its plan how eased
   follows: the prototype run again from b78254c1, or eased dropped on his word.
## Open questions for Mustafa: none (A2-REACH answered (a), 4 Dec). Waiting for his go on the level tool plan (Next 1).
## His rules (4 December): messages at most 15 lines, story first, ending "Decisions needed" and "For Mustafa"; git
and gh start their own command; every written file named by its full path; no GitHub writes from this chat. Board: as
builder-v7, account main1; questions in its questions channel, status lines in my own thread of its game channel; a
post is never his word; never a board command, the board's address or a post in a file of the repository.
## HAND-OVER: read `CLAUDE.md`, this card, the plan (the `git show` above). One git per shell call, each starting
`cd /home/user/Shamble-Frontlines/.gate/cs4c-soldier &&`; no pipe around git or gh; full paths.
