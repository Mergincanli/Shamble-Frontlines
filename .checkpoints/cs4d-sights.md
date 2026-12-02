# Card: change-set 4d, first pull request, "the sights" (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-02 15:15 Amsterdam._

## Goal
4d's first of three pull requests (his SIGHTS-CUT (a)): the right mouse button aims; the aimed walk at 0.55 of his
speed, no sprint; the sights camera as in Testlines; the named actions' table; the gun's height as content; the
recordings anew. Stop line: his 7,200 counted lines (added under `crates` and `packages` against f3ffcc73).

## Branch
`claude/hopeful-darwin-bjki28` (his BRANCH-4D). Worktree `.gate/cs4c-soldier`, local branch `v7-cs4c-soldier`.
Push: `git push origin v7-cs4c-soldier:claude/hopeful-darwin-bjki28`, never forced.

## Last pushed commit
2337793 (step 1c), under this card's own commit; on 7404e12 (1b), 09f5a09 (1a), fa6cca4, f3ffcc73 (main).

## Done
- Docs first (ab2eecd, fa6cca4); the plan's delta reviewed by the advisor agent, 2026-12-02: APPROVE on conditions.
- Step 1 (a) 09f5a09: the flag tie. (b) 7404e12: `RulesError::NotFinite`, `snapshots_unwritten`.
- Step 1 (c) 2337793: `BUTTON_AIM` = 6 read as held only; `AIMING` = bit 5 in the state, on the wire (`SOLDIER_AIMING`
  32, mask 63) and in the row (never 16); aimed walk at `Rules::ads`, no sprint; the page reads it (readout word,
  report row). The whole local sequence and the gate passed; the recordings replay with nothing frozen again.

## The advisor agent's rulings (bind every commit)
2. PULL-ZERO's range (open at 0) is a breaking change by the version rule (ADR 0005, CD-4): it rides in (d)+(e).
3. `gun_height_m`: read by the page's sights plane and `GunAboveHead` in `Rules::take`; NO `Rules::gun_height` yet.
4. The table's row under `content/source/` is not green alone (the tool reads no `constants.` place yet): it rides
   in (d)+(e), which names SOURCE-GO and touches nothing else under `content/source/`.
5. Camera kind version 3, no converter, six fields; the view margin's range closed [0, 1], its basis written in
   camera.rs (a small positive floor only if the search divides by it); the tool takes versions 1 and 2.
6. All three recordings frozen again; the diff must leave lines 2..N of first-loop's and lane-walk's hashes, their
   vector files, and walk's lines 2..2401 unchanged: else stop and report.
7. A test whose input starts to aim keeps its input; a case aiming removes stays covered; the commit says which.
8. Order left: (d)+(e) ONE commit: movement version 3 (`gun_height_m`, closed 0.1 to 4.0; the test text's at most
   1.0) with the three recordings and walk's aimed stretches appended after "the last walk". Freeze in two local
   stages: version 3 alone (every hash line 2..N and vector file identical), then the stretches. Step 2: (f) actions
   and RMB (the page counts the aim's presses as a key's: the walk's script does already); (g) camera version 3
   with a second, mechanical freeze (of ALL THREE: first-loop's frozen bundle holds the camera from (d)+(e) on; put
   that to the advisor agent); (h) sights camera (its own flat plane only); (i) panel; (j) browser specs.
9. Count (`count-4c.mjs`) at the boundary of steps 1 and 2, in his one line; at 7,200 tell him, stop at step's end.
10. At the close: LAYOUT_HASH unchanged; four targets green; the 1.25 / 1.36 m gap and SOURCE-GO in the text; put
    to the advisor agent that #84's text held no rows (PM-WORDING), and word STATUS's line as DECISIONS does.

## Next
(d)+(e) on Fable 5.2; the gate and the local checks; CI on four targets; then one line to him (his model call).
The hash and vector files as they were before the freeze: `git show 2337793:crates/devtools/recordings/<file>`.

## Kept for later
- His block of 2 December, 14:28 (nothing of it enters 4d; I record nothing of it): BEFORE Shoot's first step, check
  the Shoot plan against "blocks sight" and "stops shots" being two marks; tell him in one line if its size changes.
- Brave list: one step "sprint, hold the right button, let go"; the sights camera in the five presets by name
  (Foxhole slides, four tip, feet on screen at a corner); the panel's six names and tooltips; "confirm you have
  this version" first, "say merge" last; a one-sentence reason a step. SLOPES-350 and the hidden-tab note: later.
- DECISIONS entries owed: VISION-4D, AIM-LINE-4, the window must-fix, CAST-COPY, AIM-THROUGH. To him: at most 15
  lines a message; this session cannot write to GitHub, so the pull request's text goes to him as a file.

## HAND-OVER
Read `CLAUDE.md`, this card, `git show 94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier/plan-4d.md`
and `for-builder-v7.md` beside it. One git per shell call, git and gh first, no pipe; full paths; never merge or force.

## Open questions for Mustafa: none.
