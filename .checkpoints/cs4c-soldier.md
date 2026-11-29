# Checkpoint: cs4c-soldier (short card by his LEAN RULES: one file, at most 60 lines; 2026-11-29 14:01 Amsterdam)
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
- **4c-2, step 1 (the simulation's movement): built** (C1 to C5, the fix commit 34d5781e, and 5ef65ea4 with his
  answers 13 HEADROOM-FEET (a) and 16 FLOOR-CYCLE (b)): its tests, the eased runs equal to rust-reviewer's independent
  prototype tick for tick (`crates/sim/src/movement_eased.rs`; source as run: `cs4c-soldier/rr22/proto22.rs.txt`,
  rebuilt from git and re-run: the same trace digests). For the advisor agent's look at the close: a bounds' side has
  no pass-over rule (it needs none); the drive (a) digests were not added ("welcome, not required").
- **Count:** 13,415 written lines against 946fef73 (stop line 18,700: past it, two lines to him and build on).

## Next
1. **Step 2, the command path** (the sheet's E2; netcode-architect-read.md blocks 1, 7, 8, 9.3; conditions in
   `advisor-steps1to7.md`). **First commit, in the tree now:** world.rs's T-C test compares the game's headroom mode
   with his sandbox's again (local checks passed 14:01), and **DIAG-SPEED (b), approved by the advisor agent with
   conditions (14:00):** in `wish_of`: `FULL_MOVE_SQ = 2 * 89 * 89` (doc: (90, 90) is past 127); inside that band and
   with f32 length squared below 1.0 the wish is divided by its length; tests: the four diagonals and four straights
   within one ulp of length 1, a 60-tick walk through `step_soldier` (bits pinned for one diagonal), (89, 88)
   unchanged, the band move (126, 12) at full length, every in-reach pair at most 1 plus one ulp, (127, -3) and the
   known answers unmoved; DECISIONS entry 14: its status words only. Predicted first: the known answers and the
   recordings do not move (`first-loop` holds no move). At the close, one plain line: full speed to within rounding.
   **Scope checked against the tree (read-only, 14:00): step 1 already built** the bounds in cm, `holds_cm`, the
   command's move and aim, the record rule, the fold, NONE, J1 to J5 and the room's whole half. **Left, in order:**
   (1) sim `aim.rs`: `AIM_REACH_M` 400, `AimFrom`, `aim_point`, its clamp through `bounds_cm()` (an `Option`: a world
   with no box is to settle), T2-3 with T3; (2) client-endpoint `post.rs`: `Ray`, `PostRay`, `from_numbers` (13),
   `clamp_move`, T2-1, T2-2, Z2; (3) `endpoint.rs`: its world copy, `new(.., world)`, `Sent.aim`, the cast, the move,
   `rays_refused` and `rays_missed`, N-3, T2-8; (4) sim-wasm: `input` takes 13, the clone into `Endpoint::new`, T2-9,
   T2-10; (5) devtools `replay.rs`: the two refusals go, the 13-number call; (6) sim-worker: messages.ts, host.ts (the
   move zeroed at hide), recording.ts, the e2e determinism spec, T2-11 to T2-15; (7) client: worker-link.ts `frame`,
   T2-13, the keyboard's move with W = -127 pinned (pinned nowhere yet; block 1.1 gives the page's move to step 4:
   settle the owner), every key combination inside `move_in_reach` and in the band, T2-16; (8) recordings.rs green with
   nothing re-made. Before (1): one short plan delta to the advisor agent (the F5 symbol table its Q1 condition 4 asks;
   the no-box world; the keyboard's owner; the empty-diff proof no longer holds on world.rs).
2. **Steps 3 to 7** to the early look: wire and timing; the page's stand-in, camera, input, HUD; the panel; recordings.
3. **The close of 4c-2** (LEAN 2 to 4): one review pass on its final diff after step 7 (rust-reviewer with GROUND,
   netcode-architect with MOVE-AXES, one for the page settled with the advisor agent); one fix pass; CI green; the
   advisor agent's look; a 10 to 15 line summary here. Carry: SOURCE-GO first (`content/source/` needs his go);
   DECISIONS.md waits for his go; the libm vectors check before every push; his item 12 a (PM-0004-20 and -35, old
   and new wording: `pm-wording-4c2.md` at 34d5781e) and the movement file's version 2 with no converter.
- **Tests without a plant yet (4d adds them):** the ten `movement_eased` tests; PULL-KEEP undone; test 21's stream;
  the floor's crossing removed; HEADROOM both modes; the pass-over (block 6's lines 340, 565); DIAG-SPEED's band rule.
- **STATUS lines at the close:** PM-0004-20 (48 soldiers, times); PM-0004-60 nightly; ridge flag; EASED (a); spawn check.

## Open questions for Mustafa
- None open: 13 (a), 14 (b), 15 (a) and 16 (b) answered 29 November. **Waiting on him:** the scene's Brave check and go.
