# Card: change-set 4d, first pull request, "the sights" (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-02 18:20 Amsterdam._

## Goal
4d's first of three pull requests (his SIGHTS-CUT (a)): the right mouse button aims; the aimed walk at 0.55 of his
speed, no sprint; the sights camera as in Testlines; the named actions' table; the gun's height as content; the
recordings anew. Stop line: his 7,200 counted lines (added under `crates` and `packages` against f3ffcc73).

## Branch
`claude/hopeful-darwin-bjki28` (his BRANCH-4D). Worktree `.gate/cs4c-soldier`, local branch `v7-cs4c-soldier`.
Push: `git push origin v7-cs4c-soldier:claude/hopeful-darwin-bjki28`, never forced.
## Last pushed commit
ea189c7 (step 1d+e), under this card's own commit; on 2337793 (1c), 7404e12 (1b), 09f5a09 (1a), fa6cca4, f3ffcc73.

## Done: step 1, all of it (count at its end: 1,206 of 7,200, by `count-4c.mjs`)
- Docs first (ab2eecd, fa6cca4); the plan's delta reviewed by the advisor agent, 2026-12-02: APPROVE on conditions.
- (a) 09f5a09: the flag tie. (b) 7404e12: `RulesError::NotFinite`, `snapshots_unwritten`.
- (c) 2337793: `BUTTON_AIM` = 6 held only; `AIMING` = bit 5 in the state, on the wire and in the row; the aimed
  walk at `Rules::ads`, no sprint; the page reads it. CI green on it (gate, smoke, toolchain).
- (d)+(e) ea189c7, ONE commit, names SOURCE-GO: movement kind version 3 (`gun_height_m` 1.36, PULL-ZERO's range),
  `GunAboveHead`, the tool's `constants.<group>.<name>` place and the table's 30th row, the walk's five stretches
  in the sights (2,552 steps), all three recordings frozen again (ruling 6 met, in two stages: the commit's text),
  `content-verdicts.txt` written again, the docs' lines for step 1. Before it: every crate's tests (debug), lints,
  the recordings' and content's checks, the page's unit tests and type checks, the gate. NOT yet seen at this
  card's writing: the whole local sequence (`.gate/local-checks-4d-de.log`) and CI on ea189c7 (four targets).

## The advisor agent's rulings (bind every commit)
3. `gun_height_m`: read by the page's sights plane and `GunAboveHead` in `Rules::take`; NO `Rules::gun_height` yet.
5. Camera kind version 3, no converter, six fields; the view margin's range closed [0, 1], its basis written in
   camera.rs (a small positive floor only if the search divides by it); the tool takes versions 1 and 2.
6. A freeze must leave every hash line recorded before it and the vector files unchanged: else stop and report.
7. A test whose input starts to aim keeps its input; a case aiming removes stays covered; the commit says which.
8. Step 2's order: (f) named actions and the right mouse button (the page counts the aim's presses as a key's, as
   the walk's script does; 4A-TE-4C's pin of scripts.rs's buttons to the page's keyboard.ts goes into (f)'s actions
   test, about 12 lines); (g) camera kind version 3 with a second, mechanical freeze of ALL THREE recordings (first-
   loop's bundle holds the camera since ea189c7: to the advisor agent first); (h) the sights camera (its own flat
   plane only); (i) the panel; (j) the browser specs.
9. Count (`count-4c.mjs`) at the boundary of steps 1 and 2, in his one line; at 7,200 tell him, stop at step's end.
10. At the close: LAYOUT_HASH unchanged; four targets green; the 1.25 / 1.36 m gap and SOURCE-GO in the text; put
    to the advisor agent that #84's text held no rows (PM-WORDING), and word STATUS's line as DECISIONS does.

## Next
1. Read the local sequence's log and CI on ea189c7; a failure is fixed in a new commit, never by a thinner test.
   Then one line to Mustafa at the green boundary of steps 1 and 2, with the count (the model is his to change).
2. Step 2 from (f). The sim crate's scan refuses `next_up()` in tests too: `f64::from_bits(x.to_bits() + 1)`.

## Kept for later
- His block of 2 December, 14:28 (nothing of it enters 4d; I record nothing of it): BEFORE Shoot's first step, check
  the Shoot plan against "blocks sight" and "stops shots" being two marks; tell him in one line if its size changes.
- Brave list: one step "sprint, hold the right button, let go"; the sights camera in the five presets by name
  (Foxhole slides, four tip, feet on screen at a corner); the panel's six names and tooltips; "confirm you have
  this version" first, "say merge" last; a one-sentence reason a step. SLOPES-350 and the hidden-tab note: later.
- DECISIONS entries owed: VISION-4D, AIM-LINE-4, the window must-fix, CAST-COPY, AIM-THROUGH. To him: at most 15
  lines a message; no GitHub writes from this session, so the pull request's text goes to him as a file.

## HAND-OVER
Read `CLAUDE.md`, this card, `git show 94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier/plan-4d.md`
and `for-builder-v7.md` beside it. One git per shell call, git and gh first, no pipe; full paths; never merge or force.

## Open questions for Mustafa: none.
