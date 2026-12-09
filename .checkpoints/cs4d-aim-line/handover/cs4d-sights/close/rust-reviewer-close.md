APPROVE

# rust-reviewer: the one review pass at the close of 4d's second pull request (the aim line), the Rust side
Head 4be2b41ae530473d976a614f4cb28bd730c30751 (git log -1, before and after). Diff `git diff ddf117cf..4be2b41a`, 86 files.
Written 2026-12-07. The tree was unchanged after every run (`git status --porcelain`: empty).

## Findings
Critical: none. High: none. Medium: none.

Low (no push, no new review). RR-AL-1 and RR-AL-2 are the same class as the brief's recorded Medium (six `f32` steps
of the copy that no committed case sees), but no real input reaches them today: the page's draw length and a gun's range
are never -0.0, and on today's scene no gun height (14 standing heights + 1.36 m) is a shape's y plane (checked with
node over test-scene.json). I propose they join that Medium's closure in slopes, which adds the searched cases.
- RR-AL-1 (Low) crates/sim/src/shot.rs:136, test at :389-396. "A reach not above 0 is 0" is held for -0.0 by nothing.
  The unit test lists -0.0 but compares `Option<(f32, ShotStop)>` with `assert_eq!`, where -0.0 == 0.0; the vector has
  no -0.0 reach (SHOTS: 0.0, -5, NaN; seeded: 0, 50, 400, 1,000, 2^21). Ran: mutation `reach_m >= 0.0` in a scratch
  copy (git archive of the head, outside the tree): sim `shot::` 16 pass, devtools `sights_cases` 6 pass; t for a -0.0
  reach becomes 0x80000000. Fix: compare `t.to_bits()` in that loop, or add a `reach-minus-zero` shot to SHOTS.
- RR-AL-2 (Low) crates/sim/src/shot.rs:210-211. "A side of its box the start lies beyond" (strict `<` / `>`) is held
  by nothing at its boundary. Ran: mutation to `<=` / `>=` in the scratch copy: the same 16 + 6 tests pass. It differs
  only when the start lies exactly in a face's plane (the gun exactly at a box top's height, or his axis on a side
  face's plane extended); the page's copy is strict too today (cast.ts:361-362), but the vector would not catch a copy
  that differs there; presentation only (`short` is the red, not the hit). Fix: one named shot with the start in a
  face's plane (e.g. made map, feet y 1.0, a box top at 2.36 with HIS), or a unit case in
  `a_point_is_on_a_box_within_the_hold_of_a_face_the_start_sees`.
- RR-AL-3 (Low) docs/REPO_MAP.md:109 "`sights-cases.txt` (391,754 bytes)": the file is 391,858 bytes at the head;
  `git cat-file -s` gives 391,754 at step e (40c6f91) and 391,858 from step h (f879331, the `odd-angle` line).
  Line 83's "3,077 lines" is current. Fix: the number.
- RR-AL-4 (Low) docs/REPO_MAP.md:101 "the six named cases with more than one reason are pinned by name": the test pins
  their counts per tag only (tests/sights_cases.rs:76-81, :620-622, `assert_eq!(count(tag), cases)`); the names are in
  a comment. Fix: "pinned by count (5 and 1)", or assert the names.
- RR-AL-5 (Low) docs/STATUS.md:21. The row does not carry the stopping rule's known misses (plan-delta-aim.md:246-249,
  the advisor agent's condition 7: aimed from almost a ramp's own plane, the shot can meet the same ramp before the
  point with no red; ~0.3 % of sampled shots on today's ramps, most within 10 cm, the largest ~6 m), which
  shot.rs:823-825 tests as "the rule's stated limit" (named-graze: roof A's gable stops the shot 6.11 m before the
  point, not short). The brief's "already recorded" carries only the lag half of that section; he could see this at his
  Brave check. Fix: one clause in the row.

## Checked and sound
- The rules' hash: there is no per-field rules hash. A match's rules are identified by the content bundle's sha256,
  which holds `movement/soldier.json`'s text byte for byte: the room is built on it (room lib.rs:192), the endpoint
  refuses an Accepted with another one (client-endpoint endpoint.rs:251), the recording's header names it and the
  replay refuses another bundle (devtools replay.rs:47-53). The new field moved it (manifest.txt: 0350c3ae.. ->
  77c0fa0f.., 11,022 -> 11,912 bytes); nothing can leave a field out. The per-tick state hash holds no rule:
  first-loop and lane-walk kept every per-tick hash across 29 -> 30 fields.
- The float rules: crates/sim/tests/rules_scan.rs walks `crates/sim/src` recursively (`rust_files`, :582-595), so it
  reads shot.rs: part 7's allow-list, `mul_add` held back (MUL-ADD), no hash map, clock or target code; ran: 9 of 9
  pass. (`crates/sim/clippy.toml` does not exist, and neither CI nor tools/gate.mjs runs clippy: the scan is the check.)
- shot.rs whole: only + - * / sqrt abs and compares on f32, in a fixed order (V3::dot x, y, z: vec.rs:33-35); no
  library routine; sqrt and abs are single IEEE instructions on wasm32, x86_64 and aarch64; rustc emits no `contract`
  flag, so LLVM fuses nothing; no `unsafe` (workspace `unsafe_code = "deny"`, Cargo.toml:31-32); no panic outside tests
  (the shape by `.get`, :252-255); no allocation in `shot_path`, `on_shape`, `turn`, `facing_toward`.
- Degenerate and hostile inputs: NaN or infinite feet or facing -> None (:125-135); zero facing -> None; an aim on his
  own centre keeps (0 > 0.02 is false); a NaN centre keeps; NaN or negative reach -> 0; infinite reach -> RAY_REACH; a
  subnormal direction.y gives an infinite crossing, never chosen; any AimCm (i16/u16) runs without panic (`on_floor`
  by i32 compares through `holds_cm`; a shape aim's y at most 655.35 m); the room refuses an aim outside the box
  (room lib.rs:341).
- aim.rs: the lift (`low[1] + 1` fits u16, low < high inside the aim's reach; the 5 mm box with none tested);
  `on_floor`; `turn` and `facing_toward`: 29 cm keeps, 30 cm and 18 x 24 cm (0x3e99999a, the zone's bits) turn, by
  bits; zone 0 is the old 2i to the bit over 1,440 grid points. movement.rs:322 measures from the stepped [x, z].
- rules.rs: `gun_height` and `aim_dead_zone` narrowed once, in `not_finite` (destructuring, compile-time complete),
  `numbers()` and `each_field` (30 rows, each reaching its own rule); content range closed 0..2 (0, 2, -0.01, 2.01 and
  the missing key tested); PULL-ZERO's narrowed refusal present (:303-314).
- content: VERSION 4, FIELDS 30, TEST_TEXT, bundle.rs pins (31, 33), MOVEMENT_VERSIONS (3 and 5 refused), schema words,
  generated types; soldier.json's 0.3 = his Export's `constants.shot_geometry.aim_dead_zone_m` (testlines-export.json:412,
  not changed). The window wall's four boxes as STATUS says; content-worlds.txt 23 -> 27 shapes.
  content-verdicts.txt: its 38 changed lines keep each class's name and count, only the digest moves (the new field
  shifts each class's stream), and CI's content proofs compare it to the generator.
- Recordings: walk.hashes = header + 7 hunks of 3+3+10+3+8+3+2 = 32 lines (the first at line 379, step 378) + 196
  appended; first-loop and lane-walk change line 1 only; the three vector shas unchanged in manifest.txt; walk counts
  2,748 / 861 / 2,458, walk.rec 186,961: STATUS and REPO_MAP hold.
- The sights' cases: 12 + 6 + 80 + 5 + 24 + 71 + 2,000 = 2,198 (198 named). Ran natively: 6 of 6 pass; the model
  reaches all 39 tags; the shadows: doubles 710 lines differ (18 named broken), tie 15 (7), half up 13 (4), keep at the
  zone 5 (5); each named finder broken, each "left" line unchanged. The model is a transcription with no tree, each op
  narrowed from f64 (exactly f32 arithmetic for + - * / sqrt); it shares with the simulation only the solids' corners,
  `bounds_cm`, `floor_y`, the narrowed Rules and the constants. It holds the tree and the copy's arithmetic, not the
  rule: the rule stands on shot.rs's hand-derived cases and the named cases' answers measured by my oracle
  (rust-reviewer-short-rule.md). Enough for its purpose. NaN answers are refused (sights_cases.rs:643-656).
- Cross-target: the test-only module's `sights_cases` in Wasm under Node in release and dev (sights.test.mjs) and in
  Chromium and Firefox (rules/sights.spec.ts), the whole text compared; native debug and release (toolchain.yml:158,
  :162). The close aim's 32 steps replay in Wasm with the walk (replay.test.mjs).
- Manifests: no Cargo.toml or Cargo.lock change, no dependency or feature. `crates/sim/src/loop_rules/` untouched
  (git diff --stat empty); sim-wasm, room, protocol, client-endpoint untouched.
- Wasm size (sim-wasm, cargo release, wasm32, unstripped, before wasm-bindgen and wasm-opt; base by git archive into
  scratch, same toolchain, own target folders): base ddf117cf 372,473 B (gzip -9 139,256), head 370,978 B (138,862):
  -1,495 / -394, from LLVM's inlining choices (the name section shows body.rs functions outlined). Imports 6 and 6,
  exports 92 and 92, both sets equal (Node's WebAssembly.Module.imports / exports); no maths import.
- `cargo clippy -p sim -p content -p devtools --all-targets -- -D warnings`: clean. `cargo fmt --all --check`: clean.
  sim unit tests `shot::`, `aim::`, `rules::` and the close-aim walk: 178 pass.

## Method for "held"
Two rules were mutated (RR-AL-1, RR-AL-2), both picked as likely weak spots; the rest were judged held by reading the
named tests against each clause (each stop's tie order, the floor's start-at-floor case, the hold's one-float bounds,
`stops_short`'s t = 1, the lift's thin box, `on_floor`'s box, the zone's exact bits, each_field), not by mutation.

## Not checked
The TypeScript copy beyond cast.ts:334-367 and :412-421; aarch64 native; the shipped module after wasm-bindgen and
wasm-opt; benchmarks (`facing_toward` adds one compare and one load per soldier per tick; the shot is in no tick); clippy
for wasm32; the browser runs (CI's evidence only). Outside my seat: the handoff card `.checkpoints/cs4d-aim-line.md`
is in the diff at this head.
Scratch: /tmp/claude-0/s/816022815228/scratchpad/base-src and head-src (mutations there only); targets under
/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/target-rust-reviewer/.
