# Checkpoint: cs4c-soldier (short card by his LEAN RULES: one file, at most 60 lines; 2026-11-29 14:40 Amsterdam)
- **Goal:** change-set 4c, "The first soldier". 4c-1 (the scene) is closed; 4c-2 (the soldier, steps 1 to 7, one pull
  request with the early look inside) is built on the same branch on top of it.
- **Where:** worktree `/home/user/Shamble-Frontlines/.gate/cs4b-2`, local `cs/4c-soldier`, pushed with
  `git push -u origin cs/4c-soldier:claude/ecstatic-wozniak-5cbdzs` (alone in its command). The start folder
  `/home/user/Shamble-Frontlines` is never switched. Counted and gated against 946fef73 until main holds 4c-1's merge.
- **Last code commit:** 5a3a959488f7831a6e49bde7c20fb9927c86184a (step 2's first commit; CI: gate run 46266548000
  green, toolchain run 46266547946 green). **The long card** (every state, ruling and number up to 29 November
  13:11) is last held by the fix commit 34d5781e2712982e3e9b62c84b1c8f79f0dfb1d7 (CI green).
- **Rules in force:** his LEAN RULES and answers 13 to 16 (29 November, 11:53 UTC; by its own rule in no notes file: a
  scratch copy by script at `.gate/mustafa-2026-11-29-lean-rules.md`); his message of 28 November, 12:10
  (`.checkpoints/cs4-walk/mustafa-2026-11-28-answers.md`); one git per shell call, git first; full paths for written
  files; his words copied by script, never typed; times from the clock. The board add-on is active.
- **Model:** Fable 5.2 since 29 November (his switch: `cs4-walk/mustafa-2026-11-29-model-switch.md`); agents Opus 5.5.

## Done
- **4c-1, the scene:** final head 946fef73a07550840d55e12f45932451b2dccd5c (CI green, advisor agent APPROVE, zip sent
  28 November). Waits for his Brave check and go; his Advisor opens its pull request from a branch at that head.
- **4c-2, step 1 (the simulation's movement):** built, last commit 5ef65ea405464feda98579f8667311e2f3859043 (CI
  green), with his answers 13 and 16; the eased runs equal rust-reviewer's prototype tick for tick (source as run:
  `cs4c-soldier/rr22/proto22.rs.txt`). For the close: a bounds' side has no pass-over rule; no drive (a) digests.
- **4c-2, step 2, first commit (5a3a9594):** his answer 14 DIAG-SPEED (b): a keyboard diagonal is full speed to
  within rounding (one plain line of that at the close); T-C compares both headroom modes again; no hash moved.
- **Count:** 13,503 written lines against 946fef73 (stop line 18,700: past it, two lines to him and build on).

## Next
1. **Step 2, the rest of the command path** (the sheet's E2; netcode-architect-read.md blocks 1, 7, 8, 9.3). The
   advisor agent approved this plan delta with conditions on 29 November (two verdicts, in no file); all are below.
   **Commit (i), Rust, nothing crosses the bindings:** sim `aim.rs`: `AIM_REACH_M` (400 m by the direction's length),
   `AimFrom`, `aim_point -> Option`: a hit, else the floor crossing; x and z rounded, a ground aim's y is `bounds_cm`'s
   lower y itself; the clamp is integer and lives in aim.rs (block 7.3's `StaticWorld::clamp_cm` is not built); `None`
   on a world with no box, for a point that is not finite, from below the floor and for an upward miss; never NONE
   (T2-3, T3). post.rs: `Ray`, `PostRay`, `clamp_move`, `Post`'s move and ray; `from_words` fills them as `Post::NONE`
   does (T2-1, T2-2, Z2). endpoint.rs: its world copy, `Sent.aim`, the cast, the move, `rays_refused`, `rays_missed`
   (a world with no box counts there), N-3, T2-8. `LocalMatch::new` hands on the clone.
   **Commit (ii), the 13 numbers cross, with every call site:** `from_words` deleted for `from_numbers`; sim-wasm's
   `input` (T2-9, T2-10); devtools replay; messages.ts, host.ts (the move zeroed at hide), recording.ts, worker-link.ts
   `frame`, the e2e determinism spec (T2-11 to T2-15). A negative unequal pair in reach, (-100, 37), goes from the
   page's post through the word to the room's command, its packed word the same literal in Rust and TypeScript; the
   clamp of (-127, 1) is tested apart.
   **Proofs:** each commit green alone (CI, local checks, gate); recordings.rs and first-loop green with nothing
   re-made at both; at (ii) an empty diff from 5a3a9594 on room/src, world.rs, movement.rs, body.rs and collision.rs,
   doc comments included. PM-0002-14 in step 2: the native half (N-3) and T2-11 to T2-15 with given numbers.
   **Moved to step 4 (the page's keys, camera and ray; until then he does not move from the page):** W = -127 at yaw
   0 (MOVE-AXES condition 5); every key combination inside `move_in_reach` and in the band (DIAG-SPEED); T2-16.
2. **Steps 3 to 7** to the early look: wire and timing; the page's stand-in, camera, input, HUD; the panel; recordings.
3. **The close of 4c-2** (LEAN 2 to 4): one review pass on its final diff after step 7 (rust-reviewer with GROUND,
   netcode-architect with MOVE-AXES, one for the page settled with the advisor agent: the 13-number export touches the
   Rust-TypeScript boundary); one fix pass; CI green; the advisor agent's look; a 10 to 15 line summary here. Tell
   netcode-architect's pass step 2's departures by name: no `clamp_cm` and `None` on a world with no box; the two
   keyboard pins and T2-16 in step 4; the empty-diff base 5a3a9594. Carry: SOURCE-GO first (`content/source/` needs
   his go); DECISIONS.md waits for his go; the libm vectors check before every push; his item 12 a (PM-0004-20 and
   -35, old and new wording: `pm-wording-4c2.md` at 34d5781e) and the movement file's version 2 with no converter.
- **Tests without a plant yet (4d adds them):** the ten `movement_eased` tests; PULL-KEEP undone; test 21's stream;
  the floor's crossing removed; HEADROOM both modes; the pass-over (block 6's lines 340, 565); DIAG-SPEED's band
  rule; step 2's tests, named here at each commit.
- **STATUS lines at the close:** PM-0004-20 (48 soldiers, times); PM-0004-60 nightly; ridge flag; EASED (a); spawn.

## Open questions for Mustafa
- None open: 13 (a), 14 (b), 15 (a) and 16 (b) answered 29 November. **Waiting on him:** the scene's Brave check and go.
