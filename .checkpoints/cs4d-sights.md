# Card: change-set 4d, first pull request, "the sights" (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-02 13:55 Amsterdam._

## Goal
4d's first of three pull requests (his SIGHTS-CUT (a)): the right mouse button aims; the aimed walk at 0.55 of his
speed, no sprint while aiming; the sights camera as in Testlines; the named actions' table; the gun's height as
content (movement kind version 3); the recordings made anew, `walk` with aimed stretches. Stop line: his 7,200
counted lines (added lines under `crates` and `packages` against f3ffcc73, 4c-2's method). Then "the aim line"
(8,400), then "slopes and the end of Walk" (3,300).

## Branch
`claude/hopeful-darwin-bjki28` (stands in for `cs/4d-sights`; his BRANCH-4D of 2026-12-02). Worktree
`.gate/cs4c-soldier`, local branch `v7-cs4c-soldier`. Push: `git push origin
v7-cs4c-soldier:claude/hopeful-darwin-bjki28`, never forced.

## Last pushed commit
ab2eecd (docs first), on 4a6ec8c (the first card), on f3ffcc73 (main, taken in once on his word); then this card.

## Done
- #84 merged at ba3e7bdf on his go; main taken in. Nothing of 4d is built: no code edit yet.
- Docs first, pushed (ab2eecd), NOT yet reviewed: nine `docs/DECISIONS.md` entries by script (2 December:
  BRANCH-4D, SLOPES-350, PM-0004-39, PM-WORDING; 30 November: SIGHTS-CUT, ROWS-6-7, SPRINT-DELAY-4, BASE-4D,
  CONTROLLER) and STATUS's lines. ADR 0004's rows untouched (his word). The gate passes.
- Outside git, `.gate/notes/cs4d-sights/`: both plans (the same blobs as at 94055a82: `plan-4d.md` 2af483b6,
  `plan-shoot-1.md` c183173d), the two reads, his saved messages (`his-words/`), the scripts `decisions-4d.mjs`
  (`show`, `write`, `check`) and `status-4d-start.py`, `count-4c.mjs`.
- The recount at today's head (two notes files there): netcode-architect, step 1's wire share 21 / 55 against the
  plan's starred 155 / 170; engine-architect, step 2 467 / 517 with the camera's kind, browser tests 0 / 175.
  My sum: 1,852 designed lines, about 6,100 at the 3.3 ratio (engine-architect's: 2,027, about 6,690): under 7,200.
- The plan's delta, with twelve points for the advisor agent: `plan-delta-sights.md` there.

## Next (in this order)
1. The advisor agent on the delta and on ab2eecd's docs (its rulings: the block row's bit for "aiming", 5 and not
   the plan's 4; FLAG-BITS' form; `gun_height_m`'s readers; the camera kind's version 3; chrome-time's stale row).
2. A docs commit with what it rules, and the ten older "for 4c" follow-ups' lines (walked: the delta, point 9).
3. Step 1 on Fable 5.2, in the delta's order of commits (a) to (e); the gate and the local checks after each.
4. At the green boundary after step 1: one line to him (the model is his to change). Then step 2, (f) to (j).
5. The close: one review pass, CI, the advisor agent, his Brave check (the delta's list), the text as a file.

## Kept for later
- The 350 lines over 3,300 in the slopes step: put to him when that step comes (his SLOPES-350).
- For 4d's close, a note and no condition (his word): does he stop or walk on when the tab returns, D held.
- Brave lists: each step says in one plain sentence why it needs his eyes; no step whose outcome is "either is
  fine"; nothing a test holds (the lesson of #84's step 5).
- DECISIONS entries still owed where their part is built: VISION-4D (Shoot), AIM-LINE-4, the window must-fix,
  CAST-COPY, AIM-THROUGH (the aim line).
- SOURCE-GO applies at this merge (the gun's height row in `content/source/testlines-table.json`). This session
  cannot write to GitHub: the pull request's text goes to him as a file, as #84's did.

## HAND-OVER
Read: `CLAUDE.md`; this card; `git show 94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier/plan-4d.md`
(whole), `handover/4d/engine-architect-read-4d.md` and `rust-reviewer-read-4d.md` beside it, `for-builder-v7.md`
(the tools, the worktree, this lane's rules). His saved messages to 1 December: `handover/his-words/` there; his
message of 2 December stands in `docs/DECISIONS.md` as its entries. The notes outside git die with this container:
a new seat restores the plans from 94055a82 and asks the two counts again, or takes this card's sums.
Rules that bite: one git per shell call, git and gh first in their command; files written by full path; never
merge; never force; a take-in of main needs his word; no plant before the end of Walk.

## Open questions for Mustafa
None.
