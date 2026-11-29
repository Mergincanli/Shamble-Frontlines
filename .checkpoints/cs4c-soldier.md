# Checkpoint: cs4c-soldier (short card by his LEAN RULES: one file, at most 60 lines; 2026-11-29 16:32 Amsterdam)
- **Goal:** change-set 4c, "The first soldier". 4c-1 (the scene) is closed; 4c-2 (the soldier, steps 1 to 7, one pull
  request with the early look inside) is built on the same branch on top of it.
- **Where:** worktree `/home/user/Shamble-Frontlines/.gate/cs4b-2`, local `cs/4c-soldier`; the start folder is never
  switched; counted against 946fef73. Push: `git push -u origin cs/4c-soldier:claude/ecstatic-wozniak-5cbdzs`.
- **Last code commit:** this one (step 3 (ii), the block), on 5df3d3e8 (CI green: gate 46276906278, toolchain
  46276906271). **The long card** (to 29 November 13:11): 34d5781e2712982e3e9b62c84b1c8f79f0dfb1d7.
- **Rules:** his LEAN RULES and answers 13 to 16 (29 November; scratch copy `.gate/mustafa-2026-11-29-lean-rules.md`);
  his message of 28 November (`cs4-walk/mustafa-2026-11-28-answers.md`); one git per shell call, full paths, his
  words by script, clock times; the board add-on is active. The chat runs Fable 5.2 (his switch), agents Opus 5.5.

## Done
- **4c-1, the scene:** final head 946fef73a07550840d55e12f45932451b2dccd5c (CI green, advisor agent APPROVE, zip sent
  28 November). Waits for his Brave check and go; his Advisor opens its pull request from a branch at that head.
- **4c-2, step 1 (the movement):** last commit 5ef65ea405464feda98579f8667311e2f3859043 (CI green), answers 13 and 16.
- **4c-2, step 2 (the command path):** 5a3a9594 (DIAG-SPEED (b)), cfeb0442 (the aim, the post, the endpoint's cast),
  db11a1d8 (the 13-number input with every call site), fab82c5d (the advisor agent's R3 (a) and R4: a direction
  shorter than 400 / RAY_REACH metres is no direction; the guard holds each ray number finite as an f32). No
  recording moved. Told him on 29 November 15:42 (count, rung, PM-0002-14 half).
- **4c-2, step 3 (i), the wire:** 5df3d3e8e077423233f72f739555e1f43a76f517 (CI green): `OwnSoldier` (the row field
  for field), the codec, the room's fill, the endpoint keeps the newest. `MAX_SNAPSHOT_BYTES` 31 to 91.
- **4c-2, step 3 (ii), the block (this commit):** 48 soldier rows of 40 bytes (a row per slot: id, position,
  velocity, `facing_x`, `facing_z`, flags, team, `ready`), the owner's part, the header's count; the writer; the
  layout check reads the hash before the grown header's length. Pinned values moved (the layout changed):
  `LAYOUT_HASH` 0x67fbccab to 0xbe08bfb3, `BLOCK_BYTES` 44 to 1,988, the hash function's three known answers (from a
  second implementation, which first gave the old three). The advisor agent's C1, C4, C5, C6 as ruled on 29
  November, with one finding: a u128 quotient links 128-bit routines the built-file check refuses, so the
  stamina's share is worked out in 64-bit steps, held to the u128 quotient by a test; the allow-list is untouched.
- **Count:** 16,901 of the 18,700 stop line (he is told it will likely be passed and that step 6c leaves first).

## Next: step 3 (iii), the timing (plan approved 29 November)
netcode-architect-read.md block 2 (:241-269, tests B1 to B6 at :286-292) and engine-architect-read.md 3.3 (:444-458):
the pacer hands each tick's due time on (`wake(afterTick(startedAtMs, dueMs))`); the host posts `dueAt` and its pool
grows from 4 to 16; the block message's guard takes `dueAt` only when finite and `dueAt <= startAt <= doneAt`; the
link keeps the three newest blocks (each with the one DataView made when it arrived and its `dueAt`), sends the
fourth-newest back, keeps a ring of arrival minus due and reads the owner's stamina, flags and soldier once per
block; `app/blend.ts` (the allowance rises at once to the largest arrival minus due of the last 64 blocks and falls
about 1 ms a second, within [0, P/2]; the pair is the first held block due after the render time and the one before
it; the share is clamp(1 - (due(newer) - r) / P, 0, 1); with none after it the newest is drawn whole);
`PictureFrame {older, newer, blend, timeMs}`. Green alone; allocation.spec.ts keeps today's limits.
**Carried:** step 4: W = -127 at yaw 0; every key combination in reach and in the band; T2-16; the page posts a
direction of length about 1; allocation "on the walking page"; C1's page test (a soldier facing +x turns the
stand-in by `Math.atan2` as it stands today); the page reads a slot as `id >>> 16`. 4d: pitch joins with the aim's
use (6.1's "pitch 0 while NONE" is dropped). Change-set 5: a remote client takes `stamina_full` from the same
content as its world. Step 6: `walk` holds a shape hit, a floor point, a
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
  (rows, floats), block.rs (seven), sim-wasm lib.rs's row test, layout-check.test.ts, sim-wasm.test.mjs's row test.

## Open questions for Mustafa
- None open. **Waiting on him:** the scene's Brave check and go.
