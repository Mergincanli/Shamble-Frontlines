# Card: change-set 4d, first pull request, "the sights" (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-02 13:25 Amsterdam._

## Goal
4d's first of three pull requests (his SIGHTS-CUT (a)): the right mouse button aims; the aimed walk at 0.55 of his
speed, no sprint while aiming; the sights camera as in Testlines; the named actions' table; the gun's height as
content (movement kind version 3); the recordings made anew, `walk` with aimed stretches. Stop line: his 7,200
counted lines. Then "the aim line" (8,400), then "slopes and the end of Walk" (3,300).

## Branch
`claude/hopeful-darwin-bjki28` (stands in for `cs/4d-sights`; his BRANCH-4D of 2026-12-02: 4d is built on this
branch). Worktree `.gate/cs4c-soldier`, local branch `v7-cs4c-soldier`. Push: `git push origin
v7-cs4c-soldier:claude/hopeful-darwin-bjki28`, never forced.

## Last pushed commit
f3ffcc73750dce3d65081c90a9a9f5482cd69d7d (main, taken in once on his word of 2026-12-02: a fast-forward from
ba3e7bdf, #84's merge commit), then this card.

## Done
- #84 (4c-2) merged by merge commit at ba3e7bdf on his go; main taken in; nothing of 4d is built yet.
- The two plans restored outside git (`.gate/notes/cs4d-sights/`), each the same blob as in the notes' last commit
  94055a82546a118eafe38dd023ab327edd88191e: `plan-4d.md` revision 11 (blob 2af483b6, sha256 6211de30…0a78),
  `plan-shoot-1.md` revision 8 (blob c183173d, sha256 df7e3256…66d6). No digest of them was ever written down, so
  the check is the blob's identity. The two reads and his answers of 30 November restored there the same way.
- His message of 2026-12-02 12:06 UTC saved by script outside git
  (`.gate/notes/cs4c-soldier/mustafa-2026-12-02-84-merged-4d-start.md`).

## Next (in this order)
1. The recount of what "sights" must hold beyond the plan's 1,740 designed lines (netcode-architect: step 1's wire
   share and FLAG-BITS; engine-architect: step 2's page share from today's files), summed against 7,200.
2. Docs first: `docs/DECISIONS.md` by script (his words of 2 December on PM-0004-39 and on PM-0004-20 and -35;
   BRANCH-4D; of 30 November SIGHTS-CUT, ROWS-6-7, SPRINT-DELAY-4, BASE-4D, the controller note), STATUS's lines.
   ADR 0004's rows are NOT edited (his word).
3. The advisor agent on the docs diff and the plan's delta, before the docs push and before any code.
4. Step 1 on Fable 5.2 (his word): FLAG-BITS' tie first; `BUTTON_AIM` 6, `AIMING` bit 5, the wire's flag 32 and
   mask 63; RULES-FINITE, PULL-ZERO; `gun_height_m` (version 3); then the recordings once; `first-loop` and
   `lane-walk` byte for byte as they are.
5. Step 2 (the page), the browser spec, the close (one review pass, CI, the advisor agent, his Brave check).

## Kept for later
- The 350 lines over 3,300 in the slopes step: put to him when that step comes (his word, 2 December).
- A note for 4d's close, not a condition (his word): does he stop or walk on when the tab comes back with D held.
- Brave lists: each step says in one plain sentence why it needs his eyes; no step whose outcome is "either is
  fine"; nothing a test holds (the lesson of #84's step 5).
- DECISIONS entries still owed where their part is built: VISION-4D (Shoot), AIM-LINE-4, the window must-fix,
  CAST-COPY, AIM-THROUGH (the aim line).
- This session cannot write to GitHub (the guard refuses `gh api` writes; the GitHub tools do not connect): the
  pull request's text goes to him as a file, as #84's did.

## HAND-OVER
Read: `CLAUDE.md`; this card; `git show 94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier/plan-4d.md`
(whole), then `handover/4d/engine-architect-read-4d.md` and `rust-reviewer-read-4d.md` beside it, and
`for-builder-v7.md` (the tools, the worktree's set-up, the rules of this lane). His saved messages:
`handover/his-words/` at that commit; his message of 2 December is in `docs/DECISIONS.md` only as its entries.
Rules that bite: one git per shell call, git and gh first in their command; files written by full path; never
merge; never force; a take-in of main needs his word; no plant before the end of Walk.

## Open questions for Mustafa
None.
