# Checkpoint: cs4c-soldier (short card by his LEAN RULES: one file, at most 60 lines; 2026-11-29 17:19 Amsterdam)
- **Goal:** change-set 4c, "The first soldier": 4c-1 (the scene) is closed; 4c-2 (the soldier, steps 1 to 7) is built.
- **Where:** worktree `/home/user/Shamble-Frontlines/.gate/cs4b-2`, local `cs/4c-soldier`; the start folder is never
  switched; counted against 946fef73. Push: `git push -u origin cs/4c-soldier:claude/ecstatic-wozniak-5cbdzs`.
- **Last code commit:** this one (the blend test in time on CI: f06b7ab1's toolchain run 46281741359 failed on
  a 5 s test limit, numbers the same), on f06b7ab1. **The long card**: 34d5781e2712982e3e9b62c84b1c8f79f0dfb1d7.
- **Rules:** his LEAN RULES and answers 13 to 16 (29 November; scratch copy `.gate/mustafa-2026-11-29-lean-rules.md`);
  his message of 28 November (`cs4-walk/mustafa-2026-11-28-answers.md`); one git per shell call, full paths, his
  words by script, clock times; the board add-on is active. The chat runs Fable 5.2 (his switch), agents Opus 5.5.

## Done
- **4c-1, the scene:** final head 946fef73a07550840d55e12f45932451b2dccd5c (CI green, advisor agent APPROVE, zip sent
  28 November). Waits for his Brave check and go; his Advisor opens its pull request from a branch at that head.
- **4c-2, step 1 (the movement):** last commit 5ef65ea405464feda98579f8667311e2f3859043 (CI green), answers 13 and 16.
- **4c-2, step 2 (the command path):** 5a3a9594 (DIAG-SPEED (b)), cfeb0442 (the aim, the post, the endpoint's cast),
  db11a1d8 (the 13-number input), fab82c5d (a too-short ray direction is none; the guard's f32 range). Told him 15:42.
- **4c-2, step 3 (the snapshot's soldier, the block, the timing): built in three commits.** (i) 5df3d3e8, the
  wire: `OwnSoldier` (the row field for field), the codec, the room's fill; `MAX_SNAPSHOT_BYTES` 31 to 91. (ii)
  fbd348f38b8dcc4d76e7a864b361d0e816b6977c (CI green: gate 46279008074, toolchain 46279007949), the block: 48 soldier
  rows, the owner's part, the header's count; `LAYOUT_HASH` 0x67fbccab to 0xbe08bfb3, `BLOCK_BYTES` 44 to 1,988, the
  hash's three known answers; the stamina's share in 64-bit steps (a u128 quotient links routines the built-file
  check refuses). (iii) f06b7ab1bed670c1f5b2b9c3b91e5ec014789e00, the timing: `dueAt` on each block message, the pool
  4 to 16, the link's three held blocks and `pick`, `app/blend.ts`, `PictureFrame {older, newer, blend, timeMs}`.
- **Step 3's rulings by the advisor agent (29 November, in no file):** C1 to C6 as built; and for (iii): the
  browser test's per-block allocation limit moved from 680 to 766, a re-measure (the due time on the message costs
  five 16-byte numbers per block until the listener is optimised: 568-572 before, 657 and 672 after here; CI read
  610 before). (iii)'s own CI reading goes here once its run is read; above 766 it comes back to the advisor agent
  with a new attribution, never a second raise. The smoothness test stands as built: std over mean of the drawn
  step 2.46 %, 3.75 %, 4.19 % at 60, 120, 144 frames a second against 5 %, on a lateness ASSUMED (a log-normal
  through his one Brave run's median and 99th percentile): a model reading with a small margin, not a measurement.
- **Count:** 17,686 of the 18,700 stop line (he is told it will be passed and that step 6c leaves first).

## Next: step 4, the page (the stand-in soldier, the follow camera, the keys and the cursor's ray, the HUD)
Sources: the sheet's E3 to E5 (`reread-sheet.md` from line 278), engine-architect-read.md blocks 3 and 4 (:395-565)
and 6.1, the conditions in `advisor-steps1to7.md`. First a read-only scope check against the tree, then one short
plan delta to the advisor agent where the tree departs from the reads, then the build. It passes the stop line:
two lines to him in the next report, and build on to the early look (his item 5).
**Carried:** step 4: W = -127 at yaw 0; every key combination in reach and in the band; T2-16; the page posts a
direction of length about 1; allocation "on the walking page"; C1's page test (a soldier facing +x turns the
stand-in by `Math.atan2` as it stands today); the page reads a slot as `id >>> 16`. 4d: pitch joins with the aim's
use (6.1's "pitch 0 while NONE" is dropped). Change-set 5: a remote client takes `stamina_full` from the same
content as its world. The early look's Brave list: watch his walk for any stutter, at his screen's own refresh
rate (say so if it is 144 Hz). Step 6: `walk` holds a shape hit, a floor point, a
point held to the box, a half centimetre and a miss. **The close** (LEAN 2 to 4; one pass, at most three): tell
engine-architect C1, C5, C6; netcode-architect C2, C3, C4 and step 2's departures (no `clamp_cm`; nothing on a world
with no box; no std `round`; a ray beyond the cast's reach or too short is none; pins moved to step 4); rust-reviewer
GROUND. SOURCE-GO first; DECISIONS.md waits for his go; libm vectors check before every push; his item 12 a
(`pm-wording-4c2.md` at 34d5781e); REPO_MAP's six-number line; PM-0002-14 "half"; STATUS lines (PM-0004-20,
PM-0004-60 nightly, ridge flag, EASED (a), spawn).
- **Tests without a plant yet (4d adds them):** the ten `movement_eased`; PULL-KEEP; test 21's stream; the floor's
  crossing; HEADROOM both modes; the pass-over; DIAG-SPEED's band; step 2's: sim aim.rs (ten), post.rs (three),
  endpoint.rs (four), client-endpoint any_bytes.rs, sim-wasm lib.rs, local_match.rs, step_alloc.rs, devtools
  replay.rs, messages/host/recording/worker-link tests, sim-wasm.test.mjs, replay.test.mjs; step 3's: codec.rs
  (the soldier's), decoder_inputs.rs's soldier part, room lib.rs, endpoint.rs (two), local_match.rs's S4, layout.rs
  (rows, floats), block.rs (seven), sim-wasm lib.rs's row test, layout-check.test.ts, sim-wasm.test.mjs's row test,
  blend.test.ts (six), the link's pick and three-held tests, the due-time tests (pacer, host, guard, pool), and the
  allocation spec's per-block limit of 766 (4d's plant run confirms the 215-byte gap against it).

## Open questions for Mustafa
- None open. **Waiting on him:** the scene's Brave check and go.
