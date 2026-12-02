# The close's one review pass, rust-reviewer, at bff43b3360c36063d649bedf30988842a249049a (2 December 2026)

Copied by script from the agent's transcript (agent a1eb7a1286340ec78); each report whole, byte for byte.

## 2026-12-02T03:06:01.396Z · 7827 bytes, sha256 0043fadc77ccb5eefba8dc564e77f56f22e8d9417f0ec17e5dafdf3b57327170

rust-reviewer: the one review at the close of change-set 4c-2, head bff43b3360c36063d649bedf30988842a249049a (checked with `git log -1 --format=%H`; the code is 13748e27's)

## 1. Verdict: APPROVE
I found nothing Critical, High or Medium in the Rust part of the diff, so the fix pass gets nothing from me. Below are three Lows and one wording Low. None of them is already in STATUS's list of recorded items.

## 2. Findings, most severe first
**L1 (Low): a hostile movement file gives rules that are not numbers, and the room stops sending snapshots without saying why.**
- Where: `crates/sim/src/rules.rs:222-232`, with the ranges at `crates/content/src/movement.rs:25-27`.
- The input: `speed_up_time_to_90pct_s` (or `stop_time_to_10pct_s`) set to 1e-308 or 5e-324, with `air_control_pct` at 0.
  - The range `Range::above(0.0, 5.0)` lets these through, and the number grammar reads 5e-324 (`number.rs:242`, `:277`).
  - `LN_10 / 1e-308` is +infinity in f64. The air factor then gives infinity times 0, which is NaN, so `ease_up_air` (or `ease_stop_air`) is NaN, and `Rules::take` still returns Ok.
- The wrong result:
  - Once he is in the air, his speed and then his position become NaN.
  - `encode_snapshot` refuses a soldier that is not finite (codec.rs `soldier_fault`), so `Room::step` writes no snapshot. It has already set `newest_sent` and counted `snapshots_sent` by then (`crates/room/src/lib.rs:443-445`).
  - The match freezes with no panic.
  - Only a content file can do this: the server's own, or the same-origin bundle the Worker loads. `Rules::take`'s own doc says such values are refused there (`rules.rs:3-4`).
- Smallest fix: refuse any derived f32 rule that is not finite (one check in `Rules::take`), or give the two times a floor.
- Not verified by a run: no existing test reaches it. What settles it: one native test that runs `Rules::take` on that table and checks `ease_up_air.is_nan()`.

**L2 (Low): a pull can stick forever when `pull_done_under_m` is 0.**
- Where: `crates/content/src/movement.rs` (the `pull_done_under_m` row, `Range::closed(0.0, 1.0)`).
- With 0 and a pull share of 0.5 or less (his table has 0.5), the pull stops at the smallest float. The share times that smallest float rounds to 0 (exactly half ties to zero), so the pull never reaches (0, 0).
- He then stands on his body circle instead of his foot circle until his speed points against the pull (`movement.rs:261`, `:281`).
- His file has 0.03, so no player meets this.
- Fix: `Range::above(0.0, 1.0)`.
- Not verified by a run.

**L3 (Low): parts of the step have no WebAssembly-against-native run. This is a pointer for 4d's planted-defect run, not a defect.**
- In `crates/devtools/recordings/manifest.txt:5,10,15` every recording's query count equals its step count (1,800, 1,200 and 2,400). So two things never ran in any recording:
  - the wall pass asking the tree again after a push-out (`body.rs:206-214`);
  - the push's query.
- `walk_reaches.rs` checks none of these:
  - a corner contact (`body.rs:396-415`);
  - a head bump (`body.rs:859-882`);
  - a ramp set-back (`body.rs:610-648`).
- The test scene's four floating shapes are roofs resting on the house tops (bottom at 2.6 m, the houses' height). So headroom and the ceiling never stop him in any recording.
- Those branches are held only by the native yard and eased tests. STATUS limits PM-0004-20 to one soldier on the named route, so no record is wrong.

**L4 (wording, Low):** `crates/sim/src/world.rs:23` cites `packages/client/src/keyboard.ts`; the file is `packages/client/src/input/keyboard.ts`. The key order it states matches the file (`keyboard.ts:10-16`).

**Checked and holding**, with detail in my notes:
- **Identical results on both targets:** the step uses only + − × ÷, square roots and comparisons, with no `mul_add` and no maths routine in a tick. I read libm 0.2.16's own source:
  - exp's only per-target path is the x87 one, which neither x86_64 nor wasm32 uses;
  - sincos uses no fused multiply-add;
  - what the default `arch` feature swaps in is either exact or unused here.
- **No NaN from honest play:** every division is guarded (distance > 0, speed above the gate, ramp length and height above 0).
- **The candidates window:** every yard tick is stepped twice, once with the tree's candidates and once with every shape, and the bits are compared (`movement_yard.rs:325-369`).
- **Test 21:** both halves pin their case counts. The exact half holds 3e-7 m against 1.41e-7 m measured.
- **The candidates test:** `collision.rs:977` compares the tree against brute force.
- **The 2,000,000 hostile commands:** floors are asserted on commands run and on every refusal counter, the state is checked finite after every tick, and the door counts are checked per input.
- **The codec:** every read is bounded, and the output buffer is left empty when a snapshot is refused.
- **Allocation tests:** both have a control check that the counter sees an allocation, and they walk a move and a ray every tick.
- **Release builds:** overflow checks are on for our crates and for the named third-party ones.
- **His four decisions:** HEADROOM-FEET (a), DIAG-SPEED (b), STAMINA-TICK (a) and FLOOR-CYCLE (b) match the code.
- **Manifests:** nothing beyond the security check of 28 November. libm `=0.2.16` is now a direct dependency, with `overflow-checks = true` set by name.

## 3. What I read
**Whole:**
- crates/sim/src: movement.rs, body.rs, fmath.rs, rules.rs 1-271, soldiers.rs 1-216, world.rs 1-450, aim.rs 1-133; collision.rs 1-480, 975-1043 and 1440-2124.
- room/src/lib.rs.
- client-endpoint/src: post.rs, endpoint.rs 1-414, block.rs 1-90 and 160-248.
- sim-wasm/src: lib.rs, local_match.rs 40-196.
- protocol/src/codec.rs (the diff).
- Tests: sim/tests/step_alloc.rs, state_hash_alloc.rs 60-208, state_rule.rs 1-120; room/tests/hostile_moves.rs; devtools/tests/walk_reaches.rs, recordings.rs, libm_vectors.rs; devtools/src/rules/libm_ops.rs.
- recordings/manifest.txt; Cargo.toml's profiles; the manifests' diff.

**Sampled:**
- rules_scan.rs, layering.rs, static_world.rs, hostile_commands.rs, hostile_posts.rs.
- The diffs of room/tests/any_bytes.rs, two_instances.rs, two_processes.rs and sim-wasm/tests/step_alloc.rs.
- content/src/number.rs, camera.rs 170-212, and the content diffs (movement, map, read, bundle).
- movement_yard.rs (the finder check and the stamina test); content/maps/test-scene.json.

**Not read:**
- The bodies of movement_yard.rs and movement_eased.rs; collision.rs 480-975 and 1043-1440; the tests in world.rs, soldiers.rs and aim.rs; far_corner.rs; support/marking.rs.
- devtools/src: scripts.rs, replay.rs, world_proofs.rs, content_proofs.rs, files.rs, wasm.rs.
- devtools/tests: dependency_rules.rs, hash_cost.rs, content_files.rs, aim_reach.rs.
- client-endpoint/src/layout.rs and layout_ts.rs, and client-endpoint/tests/any_bytes.rs.
- protocol/src/messages.rs and tests/decoder_inputs.rs.
- The rest of content/src/camera.rs, schema.rs and ts_export.rs.
- make_libm_vectors.py, and the binary recordings and vector files.

## 4. Refused commands and process
- **Refused:** `git diff origin/main...HEAD -- crates Cargo.toml Cargo.lock <exclusions> --output=.gate/notes/cs4c-soldier/rr-close-diff.txt` was denied by the permission system. I did not retry it with another program; I read the files with Read and ran per-file `git diff` to the screen instead.
- **No Edit tool:** this agent has no Edit tool (not a guard refusal), so I rewrote the notes file whole with Write each time.
- **One-git rule:** every git call stood alone after the `cd`; none broke the rule.
- **No test run:** I ran no test.
- **Other commands:** one read-only `python3 -I` look at the test scene's JSON.
- **Notes:** /home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4c-soldier/rust-reviewer-close.md
