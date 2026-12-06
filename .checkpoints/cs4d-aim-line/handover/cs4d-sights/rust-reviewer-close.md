# rust-reviewer: the one review pass at the close of 4d "sights"

Head 325088597470b4edadccbe5332634f080444500d (verified with git log -1). Diff `git diff f3ffcc73...HEAD -- crates`: 43 files, +1636 -243.
Started 2026-12-03.

## Verified (no finding)
- movement.rs:162-170 aimed walk: AIMING set first, `stamina_tick(.., sprint && moving && !aim)`, speed ads > sprint > walk.
  Locked + aim and locked + no aim both take the refill branch (stamina_tick :97-115): lock ends same tick. No new float op
  beyond choosing rules.ads (an f64 multiply then cast at load). No FMA contraction in Rust; Wasm base has none.
- Recordings: first-loop.hashes and lane-walk.hashes change only line 1 (content sha); walk.hashes lines 2..2401 identical
  (hunks @@ -1 and @@ -2399,3 +2399,155), vector.txt sha unchanged in manifest. Cross-target: replay.test.mjs:88 (Node Wasm)
  expects 2552 steps; e2e determinism.spec.ts reads hashes. CI green on ba35dac.
- rules.rs not_finite: destructures every field (compile-time completeness), checks all 28 f32; ints set aside (saturating
  casts, no panic). GunAboveHead before it; equal plays; next double refused (test).
- Rules::take callers outside tests: only sim-wasm lib.rs:113 (map_err, no panic). room lib.rs:472 is in cfg(test).
- room step lib.rs:444-453: newest_sent and snapshots_sent only on encode ok; unwritten counted; ack of an unwritten tick
  refused (test :766). local_match.rs:180 adds unwritten to the block's refused count (wrapping).
- codec: mask 63, occupied required (codec.rs:354); tests refuse 64,128,65,0xC1,0xFF,0,2,32,62.
- block.rs:87 ROW_FLAG_BITS adds SOLDIER_AIMING; lock bit 16 never in a row (test over all 32 occupied sets).
- room const tie lib.rs:47-58: SOLDIER_FLAGS == ALL_FLAGS; flags.test.mjs ties source text (bites for a 1<<n flag left out).
- camera.rs: PRESET_FIELDS [0,1,2,3,23] = names asserted; preset_fields count asserted; one_of returns index; NotOneOf echo.
- content proofs build movement files from FIELDS, so gun_height_m is covered by the verdict classes automatically.
- No `Rules::gun_height` exists (the brief names one): the code keeps "a field with no reader is no field"; each_field row
  for gun_height_m reaches []. Not a defect.

## Findings (as found)
- MEDIUM (real defect, tiny reach): PULL-ZERO does not hold through the f32 narrowing. content movement.rs:43
  `pull_done_under_m` Range::above(0.0, 1.0) is checked on the f64; rules.rs:272 keeps `m.pull_done_under_m as f32`;
  not_finite passes 0.0. pull_done_under_m = 1e-46 (and anything <= ~7.0e-46) narrows to 0.0 (bits 0x0): movement.rs:277
  `length < 0.0` is never true, so 2g's pull decays to a subnormal and stops there: measured with a scratch model of
  movement.rs:271-289 (.gate/rr-close/pull.rs, rustc -O): done 1e-46, share 0.25 -> pull (3e-45, 0) after 1e6 ticks,
  never ends (identical to done 0.0, the case PULL-ZERO refuses); share 0.5 -> (1e-45, 0), never; share 0.6 ends at 113.
  Same mechanism, pre-existing: pull_share_per_step = 1e-46 passes rules.rs:219 (f64 > 0) and narrows to 0 -> the pull
  never shrinks at all ((0.3, 0) after 1e6 ticks). While a pull runs 2h stands him on his body circle (movement.rs:293),
  not his foot, until he moves against it. Fix: in Rules::take refuse when the narrowed `pull_done_under` or
  `pull_share` is not > 0 (by name, beside PullShare), with tests at 1e-46.
- Low: crates/sim/tests/step_alloc.rs:192,203-213: no aimed tick in the allocation test (world commands hold SPRINT only;
  step_soldier intents aim:false). Aimed path is a flag set and a branch: no allocation by reading. Fix: OR 1<<BUTTON_AIM
  into the command buttons on part of the ticks.

- Low: movement_yard.rs:246-268 (the aimed walk in the air): both tables have air_control_pct 100 (his() =
  content/movement/soldier.json:3; TEST_TEXT), so ease_up_air == ease_up bit for bit (air = 1.0 exactly): the case holds
  the target (ads, with Shift held) but cannot tell the air's share from the ground's. Fix: a third table with air 50.
- Low: plan delta item 7 promised a test that first-loop/lane-walk keep every per-tick hash; none exists (grep). The
  evidence holds in the diff hunks and the manifest (vector sha unchanged).
- Whole column in Wasm: replay.test.mjs:149 `glue.replay_hashes(bytes, content)` equals the committed .hashes text for
  every recording, both profiles (read, not only the header comment).

## Also checked (advisor's items)
- Room::step false after a join: only caller local_match.rs:161 (`if room.step(..)`), no expect. OK.
- client-endpoint any_bytes.rs:124 builds flags with SOLDIER_FLAGS (63) and asserts with it (:330): aiming rows fed. OK.
- Cross-target: replay.test.mjs:45-60 replays every .rec on the players' Wasm file to the shared column step for step
  (walk 2552), and the test-only module gives the whole hashes file byte for byte. OK.
- content_proofs.rs:563 case() draws File::valid (FIELDS.len() values) first in every class: why all 38 digests moved.
- PROTOCOL_VERSION messages.rs:11 = 1, no bump rule in its doc; decoder set widened 31 -> 63. Client and room ship in one
  build today: a note for netcode-architect, not mine.
- Canonical number text of 1e-46 is "1e-46" (number.rs:117-142): a canonical file can carry it.

## Read
Whole diff of crates (43 files). Whole: movement.rs 60-240 and 240-300; rules.rs take/not_finite and the diff's tests;
room lib.rs step/on_datagram; block.rs write; camera.rs diff + its test helpers; content movement.rs diff; codec diff;
flags.test.mjs; replay.test.mjs 1-120. Sampled: content_proofs.rs (case, verdicts, File::valid), scripts.rs (diff only),
walk_reaches.rs (diff only), schema.rs (diff only), camera_cases.json (diff only). Not read: movement_eased.rs beyond its
one-line diff, body.rs, collision.rs, content read.rs beyond one_of, number.rs beyond number_text, determinism.spec.ts,
packages/ (not my part), generated TS types.
Not measured: Wasm size (no manifest change, no new dependency), benchmarks (aimed path adds one flag write and a branch).
Refused: `git -C <worktree> log -1 --format=%H` (guard: no option before the subcommand); re-run as cd && git log.
