# Checkpoint: cs4c-soldier (short card by his LEAN RULES: one file, at most 60 lines; 2026-11-29 15:25 Amsterdam)
- **Goal:** change-set 4c, "The first soldier". 4c-1 (the scene) is closed; 4c-2 (the soldier, steps 1 to 7, one pull
  request with the early look inside) is built on the same branch on top of it.
- **Where:** worktree `/home/user/Shamble-Frontlines/.gate/cs4b-2`, local `cs/4c-soldier`, pushed with
  `git push -u origin cs/4c-soldier:claude/ecstatic-wozniak-5cbdzs` (alone in its command). The start folder
  `/home/user/Shamble-Frontlines` is never switched. Counted and gated against 946fef73 until main holds 4c-1's merge.
- **Last code commit:** the one that holds this card state: step 2's commit (ii), on top of
  cfeb0442ae250c085a05b6a1877319cf0d1947a2 (step 2's commit (i); CI green: gate 46270830105, toolchain 46270830089).
  **The long card** (every state and ruling to 29 November 13:11): 34d5781e2712982e3e9b62c84b1c8f79f0dfb1d7.
- **Rules in force:** his LEAN RULES and answers 13 to 16 (29 November; a scratch copy by script at
  `.gate/mustafa-2026-11-29-lean-rules.md`); his message of 28 November (`cs4-walk/mustafa-2026-11-28-answers.md`);
  one git per shell call; full paths for written files; his words by script; clock times. The board add-on is active.
- **Model:** Fable 5.2 since 29 November (his switch: `cs4-walk/mustafa-2026-11-29-model-switch.md`); agents Opus 5.5.

## Done
- **4c-1, the scene:** final head 946fef73a07550840d55e12f45932451b2dccd5c (CI green, advisor agent APPROVE, zip sent
  28 November). Waits for his Brave check and go; his Advisor opens its pull request from a branch at that head.
- **4c-2, step 1 (the simulation's movement):** built, last commit 5ef65ea405464feda98579f8667311e2f3859043 (CI
  green), with his answers 13 and 16; the eased runs equal rust-reviewer's prototype tick for tick (source as run:
  `cs4c-soldier/rr22/proto22.rs.txt`). For the close: a bounds' side has no pass-over rule; no drive (a) digests.
- **4c-2, step 2 (the command path): built in three commits.** 5a3a9594: his answer 14 DIAG-SPEED (b), a keyboard
  diagonal is full speed to within rounding (one plain line of that at the close). cfeb0442, Rust: sim `aim_point`
  (a hit within 400 m, else the floor crossing, else nothing; whole centimetres held to the map's box), the post's
  move and ray, `clamp_move`, the endpoint's own world copy and its cast per command, `rays_refused`,
  `rays_missed`. This commit: the input call takes 13 numbers, with every call site (bindings, both replay readers,
  the Worker's guard and host, the page's link, the browser replay spec); a recorded move and ray replay; the host
  lets go of the move when the tab hides. The advisor agent approved the plan delta on 29 November (two verdicts,
  in no file); each condition is met or carried below. No recording moved; the empty diff from 5a3a9594 on
  room/src, world.rs, movement.rs, body.rs and collision.rs holds. Local checks and gate passed (15:25).
- **Step 2's departures, for netcode-architect's pass at the close:** no `StaticWorld::clamp_cm` (the clamp is in
  aim.rs); nothing on a world with no box (counted as missed); no std `round` (it links `roundf` into the players'
  file: the built-file check refused it; a cut and a comparison, pinned against std's, the allow-list untouched); a
  ray with a number beyond the cast's reach is no ray; the two keyboard pins and T2-16 moved to step 4.
- **Count:** 15,193 written lines against 946fef73 (stop line 18,700: past it, two lines to him and build on).
  Step 2 took 1,690 lines against the read's 1,025 or so; 3,507 are left for steps 3 to 7 (told him).

## Next
1. **Step 3, the snapshot's soldier and the block** (the sheet's E3: `reread-sheet.md` line 278; engine-architect's
   layout, `engine-architect-read.md` lines 395 to 565; netcode-architect's wire and timing,
   `netcode-architect-read.md` block 2 from line 216; conditions in `advisor-steps1to7.md`). First: a read-only scope
   check against the tree (what step 1 already built of it), then one short plan delta to the advisor agent if the
   tree departs from the reads, then the build.
2. **Step 4 carries from step 2:** W gives move_y = -127 at yaw 0 (MOVE-AXES condition 5); every key combination
   inside `move_in_reach` and in the band (DIAG-SPEED); T2-16 (10,000 frames, the aim follows the cursor); the
   page's move and ray into `link.frame` (boot.ts posts `NO_WISH` until then, so he does not move from the page).
3. **Steps 5 to 7** to the early look: the camera content kind; the panel; the walk recordings; the early look.
4. **The close of 4c-2** (LEAN 2 to 4): one review pass on its final diff after step 7 (rust-reviewer with GROUND,
   netcode-architect with MOVE-AXES and the departures above, one for the page settled with the advisor agent: the
   13 numbers cross the Rust-TypeScript boundary); one fix pass; CI green; the advisor agent's look; a 10 to 15
   line summary here. Carry: SOURCE-GO first; DECISIONS.md waits for his go; the libm vectors check before every
   push; his item 12 a (`pm-wording-4c2.md` at 34d5781e); REPO_MAP's line on the six-number input; PM-0002-14 is
   met in its ray half only until change-set 8 brings the view time (say "half").
- **Tests without a plant yet (4d adds them):** the ten `movement_eased` tests; PULL-KEEP undone; test 21's stream;
  the floor's crossing removed; HEADROOM both modes; the pass-over (block 6's lines 340, 565); DIAG-SPEED's band
  rule; every test of step 2's two commits (their commit messages name them, file by file).
- **STATUS lines at the close:** PM-0004-20 (48 soldiers, times); PM-0004-60 nightly; ridge flag; EASED (a); spawn.

## Open questions for Mustafa
- None open: 13 (a), 14 (b), 15 (a) and 16 (b) answered 29 November. **Waiting on him:** the scene's Brave check and go.
