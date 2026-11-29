# Checkpoint: cs4c-soldier (short card by his LEAN RULES: one file, at most 60 lines; 2026-11-29 13:50 Amsterdam)
- **Goal:** change-set 4c, "The first soldier". 4c-1 (the scene) is closed; 4c-2 (the soldier, steps 1 to 7, one pull
  request with the early look inside) is built on the same branch on top of it.
- **Where:** worktree `/home/user/Shamble-Frontlines/.gate/cs4b-2`, local `cs/4c-soldier`, pushed with
  `git push -u origin cs/4c-soldier:claude/ecstatic-wozniak-5cbdzs` (alone in its command). The start folder
  `/home/user/Shamble-Frontlines` is never switched. Counted and gated against 946fef73 until main holds 4c-1's merge.
- **Last code commit:** 5ef65ea405464feda98579f8667311e2f3859043 (step 1 under his answers 13 and 16; CI: gate run
  46263365580 green, toolchain run 46263365625 green). **The long card** (every state, ruling and number up
  to 29 November 13:11) is last held by the fix commit 34d5781e2712982e3e9b62c84b1c8f79f0dfb1d7 (CI green).
- **Rules in force:** his LEAN RULES and answers 13 to 16 (29 November, 11:53 UTC; by its own rule in no notes file: a
  scratch copy by script at `.gate/mustafa-2026-11-29-lean-rules.md`); his message of 28 November, 12:10
  (`.checkpoints/cs4-walk/mustafa-2026-11-28-answers.md`); one git per shell call, git first; full paths for written
  files; his words copied by script, never typed; times from the clock. The board add-on is active.
- **Model:** the chat runs on Fable 5.2 since 29 November (his switch; `cs4-walk/mustafa-2026-11-29-model-switch.md`;
  the session's record read it back at 12:52); every agent stays Opus 5.5 as its file says.

## Done
- **4c-1, the scene:** final head 946fef73a07550840d55e12f45932451b2dccd5c (CI green, advisor agent APPROVE, zip sent
  28 November). Waits for his Brave check and go; his Advisor opens its pull request from a branch at that head.
- **4c-2, step 1 (the simulation's movement): built.** C1 to C5 (the movement at 56867884), the fix commit 34d5781e
  and this commit: test 21 in two halves (ours within 3e-7 m of the exact geometry, parry3d within 1 mm of ours); the
  wall pass repeated up to three times; the push swept and wall-passed with no speed changed; the corner stall fixed
  and the slide's pass passing over the shape it slid on (0 of 1,920 runs held; rust-reviewer's block 23: no lost
  slide, no new overlap); his sandbox's kept pull; **his answers of 29 November: HEADROOM-FEET (a) the default (both
  ways tested), FLOOR-CYCLE (b) the ground a top in the landing tick** (a walk into a low ledge steps on once, then
  stands at its foot); eight groups of eased runs and the after-push positions equal to rust-reviewer's independent
  prototype tick for tick (`crates/sim/src/movement_eased.rs`; its source as run: `cs4c-soldier/rr22/proto22.rs.txt`).
  The recordings, the known answers and test 21 did not move (predicted first). Local checks and gate passed
  (29 November 13:37); no plant run. The advisor agent's plan review (13:09, APPROVE WITH CONDITIONS) is whole in the
  long card; for its look at the close: a bounds' side has no pass-over rule (it needs none), and the drive (a)
  digests were not added ("welcome, not required").
- **Count:** 13,415 written lines against 946fef73 (stop line 18,700: past it, two lines to him and build on).

## Next
1. **Step 2, the command path** (the plan: `cs4c-soldier/reread-sheet.md` E2 and netcode-architect-read.md block 1,
   approved with conditions in `advisor-steps1to7.md`). **Before its first edit:** diff that block's list against the
   tree (C4 already landed the bounds in centimetres, the fold, "no aim yet" and the refusals: nothing is built twice);
   send the advisor agent a short plan delta for **DIAG-SPEED (b)** (his answer 14: a keyboard diagonal walks at
   exactly full speed; the whole-number rule, where it lives, its tests; it changes the simulation's wish, and one
   known answer uses the move (127, -3)); write the recordings and known-answers prediction before any run. In the
   tree, uncommitted, for step 2's first commit: world.rs's T-C test compares the game's headroom mode with his
   sandbox's again (it compared (a) with (a) after the default's flip). W = -127 stays pinned in keyboard.test.ts.
2. **Steps 3 to 7** to the early look: the wire and timing, the page's stand-in, follow camera, input and HUD, the
   camera content kind, the panel, the walk recordings, the early look.
3. **The close of 4c-2** (LEAN 2 to 4): one review pass on its final diff after step 7 (rust-reviewer, who carries
   GROUND; netcode-architect, who carries MOVE-AXES; one for the page, settled with the advisor agent then); one fix
   pass; CI green on the exact commit; the advisor agent's look at the final head; a 10 to 15 line summary here. To
   carry into it: SOURCE-GO first (a change under `content/source/` needs his go at merge); DECISIONS.md waits for
   his go with the pull request; `make_libm_vectors.py --check` runs locally before every push until CI has it; his
   item 12 a of 28 November (PM-0004-20 and PM-0004-35, old and new wording side by side: `pm-wording-4c2.md` at
   34d5781e) and the movement file's version 2 with no converter (promised "for his call"): the advisor agent places
   both at the close, since no dated report is written.
- **Tests without a plant yet (4d's run adds them):** the ten `movement_eased` tests; PULL-KEEP undone; test 21's
  stream asserts; the floor's crossing removed (the low-ledge test); HEADROOM in both modes; the pass-over against the
  by-bits form (block 6's lines 340 and 565). M50 to M54 and the O plants exist and stay (M54 re-anchored).
- **STATUS lines at the close:** PM-0004-20's 48-soldier run and query times; PM-0004-60's 10 million nightly; the
  ridge flag; EASED (a) from rest for step 6; a spawn check for a slot narrower than his body.

## Open questions for Mustafa
- None open: 13 (a), 14 (b), 15 (a) and 16 (b) answered 29 November. **Waiting on him:** the scene's Brave check and go.
