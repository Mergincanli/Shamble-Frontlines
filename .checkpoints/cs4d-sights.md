# Card: change-set 4d, first pull request, "the sights" (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-02 14:35 Amsterdam._

## Goal
4d's first of three pull requests (his SIGHTS-CUT (a)): the right mouse button aims; the aimed walk at 0.55 of his
speed, no sprint; the sights camera as in Testlines; the named actions' table; the gun's height as content; the
recordings anew. Stop line: his 7,200 counted lines (added under `crates` and `packages` against f3ffcc73).

## Branch
`claude/hopeful-darwin-bjki28` (his BRANCH-4D). Worktree `.gate/cs4c-soldier`, local branch `v7-cs4c-soldier`.
Push: `git push origin v7-cs4c-soldier:claude/hopeful-darwin-bjki28`, never forced.

## Last pushed commit
7404e12 (step 1b), under this card's own commit; on 09f5a09 (1a), fa6cca4 (the rulings' docs), f3ffcc73 (main).

## Done
- Docs first (ab2eecd, fa6cca4); the plan's delta reviewed by the advisor agent, 2026-12-02: APPROVE on conditions.
- Step 1 (a), 09f5a09: `ALL_FLAGS`, the room's tie, the page's flag names, `flags.test.mjs` (reads Rust's source).
- Step 1 (b), 7404e12: `RulesError::NotFinite` at load (also a gravity near 1e-40); a snapshot that cannot be
  written is counted (`snapshots_unwritten`), never sent, its ack refused. Local checks and the gate green.

## The advisor agent's rulings (bind every commit)
1. "Aiming" is bit 5 (32) in the state, on the wire and in the block's row; a locked soldier's row never shows 16;
   the `& 15` pins widen; LAYOUT_HASH unchanged. `flags.test.mjs`'s counts and plants follow the new flag.
2. PULL-ZERO's range (open at 0) is a breaking change by the version rule (ADR 0005, CD-4): it rides in (d)+(e).
3. `gun_height_m`: read by the page's sights plane and `GunAboveHead` in `Rules::take`; NO `Rules::gun_height` yet.
4. The table's row under `content/source/`: before the content commit if green alone; its commit names SOURCE-GO.
5. Camera kind version 3, no converter, six fields; the view margin's range closed [0, 1], its basis written in
   camera.rs (a small positive floor only if the search divides by it); the tool takes versions 1 and 2.
6. All three recordings frozen again; the diff must leave lines 2..N of first-loop's and lane-walk's hashes, their
   vector files, and walk's lines 2..2401 unchanged: else stop and report.
7. A test whose input starts to aim keeps its input; a case aiming removes stays covered; the commit says which.
8. Order left: (c) the rule, wire, row, page reader, tests (then `make_recordings -- --check` passes with no
   refreeze, else stop; an expected value with its own generator is made by that generator); (d)+(e) ONE commit:
   movement version 3 with the three recordings and walk's aimed stretches. Step 2: (f) actions and RMB; (g) camera
   version 3 with a second, mechanical freeze of lane-walk and walk; (h) sights camera (its own flat plane only:
   no cast over the map's shapes here); (i) panel; (j) browser specs.
9. Count (`count-4c.mjs`) at the boundary of steps 1 and 2, in his one line; at 7,200 tell him, stop at step's end.
10. At the close: LAYOUT_HASH unchanged; four targets green; the 1.25 / 1.36 m gap and SOURCE-GO in the text; put
    to the advisor agent that #84's text held no rows (PM-WORDING), and word STATUS's line as DECISIONS does.

## Next
Step 1 (c) on Fable 5.2, then (d)+(e); the gate and local checks after each; then one line to him (his model call).

## Kept for later
- His block of 2 December, 14:28 (nothing of it enters 4d; the level tool's chat records it in DECISIONS, I record
  nothing): BEFORE Shoot's first step, check the Shoot plan against "blocks sight" and "stops shots" being two
  separate marks and tell him in one line whether its size changes. Its other points: for later stops.
- Brave list: one step "sprint, hold the right button, let go"; the sights camera in the five presets by name
  (Foxhole slides, four tip, feet on screen at a corner); the panel's six names and tooltips; "confirm you have
  this version" first, "say merge" last; a one-sentence reason a step. SLOPES-350 and the hidden-tab note: later.
- DECISIONS entries owed with their parts: VISION-4D, AIM-LINE-4, the window must-fix, CAST-COPY, AIM-THROUGH. To
  him: at most 15 lines a message; this session cannot write to GitHub, so the text goes to him as a file.

## HAND-OVER
Read `CLAUDE.md`, this card, `git show 94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier/plan-4d.md`
and `for-builder-v7.md` beside it. One git per shell call, git and gh first; files by full path; never merge or force.

## Open questions for Mustafa
None.
