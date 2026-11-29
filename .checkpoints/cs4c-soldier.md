# Checkpoint: cs4c-soldier (short card by his LEAN RULES: one file, at most 60 lines; 2026-11-29 13:23 Amsterdam)
- **Goal:** change-set 4c, "The first soldier". 4c-1 (the scene) is closed; 4c-2 (the soldier, steps 1 to 7, one pull
  request with the early look inside) is built on the same branch on top of it.
- **Where:** worktree `/home/user/Shamble-Frontlines/.gate/cs4b-2`, local `cs/4c-soldier`, pushed with
  `git push -u origin cs/4c-soldier:claude/ecstatic-wozniak-5cbdzs` (alone in its command). The start folder
  `/home/user/Shamble-Frontlines` is never switched. Counted and gated against 946fef73 until main holds 4c-1's merge.
- **Last pushed code commit:** 34d5781e2712982e3e9b62c84b1c8f79f0dfb1d7 (C5's fix commit; CI green: gate run
  46261005609, toolchain run 46261005585). **The long card** (every state, ruling and number up to 29 November 13:11)
  is last held by that same commit; the notes folder `.checkpoints/cs4c-soldier/` stays as it is there.
- **Rules in force:** his LEAN RULES and answers 13 to 16 (29 November, 11:53 UTC; by its own rule in no notes file: a
  scratch copy by script at `.gate/mustafa-2026-11-29-lean-rules.md`); his message of 28 November, 12:10
  (`.checkpoints/cs4-walk/mustafa-2026-11-28-answers.md`); one git per shell call, git first; full paths for written
  files; his words copied by script, never typed; times from the clock. The board add-on is active.
- **Model:** the chat runs on Fable 5.2 since 29 November (his switch; `cs4-walk/mustafa-2026-11-29-model-switch.md`;
  the session's record read it back at 12:52); every agent stays Opus 5.5 as its file says.

## Done
- **4c-1, the scene:** final head 946fef73a07550840d55e12f45932451b2dccd5c (CI green, advisor agent APPROVE, zip sent
  28 November). Waits for his Brave check and go; his Advisor opens its pull request from a branch at that head.
- **4c-2, step 1 (the simulation's movement):** C1 to C5 green (the movement at 56867884) and the fix commit 34d5781e:
  test 21 in two halves on rust-reviewer's stream (ours within 3e-7 m of the exact geometry, parry3d within 1 mm of
  ours); the wall pass repeated up to three times; the push swept and wall-passed with no speed changed; the corner
  stall fixed (0 of 1,920 runs held); his sandbox's kept pull; seven groups of eased runs equal to rust-reviewer's
  independent prototype tick for tick (`crates/sim/src/movement_eased.rs`). Local checks and gate passed; no plant run.
- **Count:** 12,737 written lines against 946fef73 (stop line 18,700: past it, two lines to him and build on).

## Next
1. **Commit B** (the advisor agent's plan review of 29 November 13:09: APPROVE WITH CONDITIONS, whole in the long
   card). **Its tree is complete, uncommitted (13:29 Amsterdam): sim's 101 unit tests green, clippy and format clean;
   the full local checks are running (`.gate/local-checks-c5-b.log`); then the gate, the count, the commit (code, this
   card, `docs/DECISIONS.md`, the notes scripts and `rr22/proto22.rs.txt` with `rr22/run22.sh`), push, CI.** In it:
   HEADROOM-FEET (a) the default, asserted literally; the ground counted in the landing crossing (FLOOR-CYCLE (b));
   the slide's pass passes over the shape it slid on (rust-reviewer's B22-1h; its block 23: 0 held, 0 lost-slide
   contacts, no new overlap, a start inside a shape never carried deeper); eight eased groups and the after-push
   positions of blocks 6 and 21 equal to the prototype's final form (block 23, stage "5", in `.gate/rr23/`), block 9
   also under his sandbox's headroom test (stage "g5"); row 41's window-wall top in both modes; the walk into the low
   ledge (28, 34 and 28 of 45 runs step on once and fall once, every run ends still at the ledge's foot); four short
   DECISIONS entries, his words by script. The predictions of 13:12 held: the recordings, world.rs's known answers
   and test 21 did not move. For the advisor agent's look at the close: a bounds' side has no pass-over rule (it needs
   none: the slide along a side leaves exactly no move into it), where the plan said "the sides keep the by-bits rule";
   the drive (a) digests were not added (the yard's drive (a) tests hold as built; "welcome, not required").
2. **Steps 2 to 7** to the early look (the plan: `cs4c-soldier/reread-sheet.md`, approved with conditions in
   `advisor-steps1to7.md`): the command path (DIAG-SPEED (b) here: a keyboard diagonal is full speed), the
   wire and timing, the page's stand-in, follow camera, input and HUD, the camera content kind, the panel, the walk
   recordings, the early look.
3. **The close of 4c-2** (LEAN 2 to 4): one review pass on its final diff after step 7 (rust-reviewer, who carries
   GROUND; netcode-architect, who carries MOVE-AXES; one for the page, settled with the advisor agent then); one fix
   pass; CI green on the exact commit; the advisor agent's look at the final head; a 10 to 15 line summary here. To
   carry into it: SOURCE-GO first (a change under `content/source/` needs his go at merge); DECISIONS.md waits for
   his go with the pull request; `make_libm_vectors.py --check` runs locally before every push until CI has it.
- **Tests without a plant yet (4d's run adds them):** the ten `movement_eased` tests; PULL-KEEP undone; test 21's
  stream asserts; the floor's crossing removed (the low-ledge test); HEADROOM in both modes; the pass-over against the
  by-bits form (block 6's lines 340 and 565). M50 to M54 and the O plants exist and stay (M54 re-anchored on the pass-over).
- **STATUS lines at the close:** PM-0004-20's 48-soldier run and query times; PM-0004-60's 10 million nightly; the
  ridge flag; EASED (a) from rest for step 6; a spawn check for a slot narrower than his body.

## Open questions for Mustafa
- None open: 13 (a), 14 (b), 15 (a) and 16 (b) answered 29 November. **Waiting on him:** the scene's Brave check and go.
