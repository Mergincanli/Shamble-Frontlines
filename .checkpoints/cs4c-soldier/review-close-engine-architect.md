# The close's one review pass, engine-architect, at bff43b3360c36063d649bedf30988842a249049a (2 December 2026)

Copied by script from the agent's transcript (agent a7e0f8e172a2a840a); each report whole, byte for byte.

## 2026-12-02T03:02:31.202Z · 6948 bytes, sha256 dbfa7c696b45aca276b861a32fcac003243b5f1e6137c8c56f5c30f03901e4af

engine-architect, the one close review of change-set 4c-2 at head bff43b3360c36063d649bedf30988842a249049a. `git log -1 --format=%H` printed exactly this hash.
Notes: /home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4c-soldier/engine-architect-close.md. I left engine-architect-7-confirm.md as it was.

1. VERDICT: APPROVE. I found four Lows and nothing that needs the fix pass.

2. FINDINGS (most severe first)
- F-a (Low). The block's flag bits are typed by hand on the page, and nothing ties them to Rust.
  - The copies: packages/client/src/soldier/rows.ts:21-27 and packages/client/src/app/boot.ts:317 `(link.ownFlags & 1)`.
  - Rust's values: crates/protocol/src/messages.rs:182-185 (SOLDIER_* 1/2/4/8) and crates/client-endpoint/src/block.rs:88-89 (OWN_SPRINT_LOCKED 1, OWN_AIM_HELD 2, private). They are equal at head.
  - Why nothing catches a change:
    - The bits are not in the layout table or LAYOUT_HASH (layout_ts.rs:24-26).
    - rows.test.ts:9 tests its own numbers.
    - sim-wasm.test.mjs:88,90 pins only 0b0111 and own flags 2, so SPRINTING 8 and own bit 0 are unpinned.
  - Case: if Rust renumbers SOLDIER_SPRINTING or OWN_SPRINT_LOCKED, every check stays green and the page shows the wrong pose or stamina bar.
  - Smallest fix: a tie test like content-ties.test.mjs that reads the Rust constants (or put the bits into the table and its hash), and a named constant in boot.ts.
- F-b (Low). packages/e2e/tests/skeleton/movement.spec.ts:227 types the spawn (-20, floor, fround(-0.9)), but its header (:6-7) says every expected number comes from the bundle. Fix: read the spawn from the bundle, or say in the header that it is typed.
- F-c (Low). packages/client/src/camera/panel.ts:2 imports "../../../types/src/generated/content/schema/camera.schema.json?raw".
  - That reaches past @shamble/types's only export "." (packages/types/package.json:8-10).
  - It is the only such path import in client/src and sim-worker/src.
  - Fix: add an exports entry for the schema and import it by package name.
- F-d (Low). The comment at packages/e2e/tests/paced/paced.spec.ts:68-69 says "the recording's soldier, far from where the live one stood", but the test only asserts `not.toBeNull()`. The real proof of that run is the hash verdict (:32-46). Fix: drop the clause or assert a distance.
- Observation, not new in 4c-2: no automated check holds that only render/ imports three, or that the page reaches render/ only through picture.ts. Review holds it, and it holds at this head.

Checked and clean:
- The 13-number input. lib.rs:207-221, host.ts:10-24 and :104-118, and recording.ts:190 agree. The Worker's guard at messages.ts:185-199 checks it.
- Typed values in the panel (settings.ts:102-109). Text gives no NaN, Infinity is refused, and huge numbers are held to the limits. The panel has no paste box. A pasted values text goes through testlines.mjs, which refuses unknown keys and `__proto__`.
- textContent is used everywhere.
- Mustafa's `look_follow_rate_per_s` 5 survives every write of the tool, and content/camera/follow.json:21 holds 5.
- Development-only code. build.mjs:261-262 sets the environment flag, vite.config.mjs:93 turns it into `__SHAMBLE_DEVTOOLS__`, and the replay files are copied only when the build is not a production build (build.mjs:283-292). DEV_MARKERS and replayProblems can fail.
- The allocation spec's walking window is honest.
- The key-change count: worker-link.ts reads the time only when the count changes.
- The three content kinds read twice are tied to Rust.
- STATUS claims all hold: the replay kept out of production, 3B-CSS-PROD, 3B-POOL-16 and aim-posts' "no other kind".
- STATUS.md:68, "his line of 3,300":
  - Source: his SIZE-4D-AGAIN (c). His saved answer is "all as recommended" (his-words/mustafa-2026-11-30-all-as-recommended.md), as recorded in plan-4d.md:52-55 and :351-357 and in agent-handbacks.md:1333 and :1554.
  - I did not read the question's own text. It replaced his SIZE-4D 3,450.
- The four new DECISIONS entries quote him exactly. PANEL-WISHES stops its first quote at "(would this add too much work?)" (zip3-check.md:392). The part left out is his reason and "(I just need a simple thing where the text turn yellow)". It holds no second wish, and his own "Yellow C" chose the option.
- REPO_MAP's in-scope numbers match the files:
  - follow.json: version 2, 5 presets
  - soldier.json: version 2, 28 fields
  - testlines-table.json: 29 rows
  - 23 sliders and 13 numbers

3. COVERAGE
- Read whole:
  - crates/devtools/tests/layering.rs, dependency_rules.rs; crates/client-endpoint/src/layout.rs; crates/content/src/camera.rs; crates/sim-wasm/src/lib.rs
  - client: picture.ts, app/boot.ts, render/three-picture.ts, camera/panel.ts, camera/settings.ts, app/content.ts, content-ties.test.mjs, soldier/rows.ts, input/keyboard.ts, overlay/overlay.ts, hud/stamina.ts
  - types: limits.ts, generated/block/layout.ts, layout-check.ts
  - scripts: build-checks.mjs, maths-allowed.mjs, testlines.mjs
  - e2e: allocation, aim-posts, movement, turn, query-counts, paced, camera-panel and soldier specs
  - docs: the DECISIONS and STATUS diffs
- Sampled:
  - REPO_MAP lines 27-31, 58-60, 66-68, 95, 99, 105-160
  - layout_ts.rs:1-110; build.mjs:250-315; e2e report.ts:79-220; host.ts:1-140; sim-worker/src/messages.ts:150-199
  - block.rs:80-95; protocol messages.rs:178-190; build-checks.test.mjs:241-283
  - rules_scan.rs diff; local_match.rs imports; the imports of every new page module; the content JSON counts
- Not read:
  - crates/content: bundle.rs, lib.rs, map.rs, movement.rs, read.rs, schema.rs, ts_export.rs, camera_cases.json
  - client scripts: canonical.mjs, testlines.test.mjs; serve.mjs and serve.test.mjs
  - client src: flags.ts, content.test.ts; camera/ follow, in-use, plain, canonical-text and the CSS; input/move.ts and pointer.ts; overlay/keys.ts, report.ts, dev.css; render/soldiers.ts, ray.ts, scene.ts; soldier/stand-in.ts; styles.css; every other *.test.*
  - e2e: determinism, static-world, wasm-rules, content and skeleton specs; render-counts.json
  - types: index.ts and its test, the generated protocol and content types, content-schema.test.mjs
  - sim-worker boundary tests, apart from the two lines of sim-wasm.test.mjs cited in F-a
  - Left to rust-reviewer: local_match.rs body, hostile_posts.rs, step_alloc.rs
  - Left to netcode-architect: blend.ts, the rest of worker-link.ts, pacing.ts, replay-host.ts, worker.ts, recording.ts, and the rest of host.ts and messages.ts

4. REFUSALS AND GIT
- No command was refused.
- The Edit tool was not available in this run, so I rewrote the notes with Write. That was not a guard refusal.
- Every git call stood alone after `cd ... &&`. One wrote the diff to a notes file with a shell `>` redirect, with no second program.

Cross-lane, one line for rust-reviewer: F-a's tie would read client-endpoint/src/block.rs:88-89, where OWN_SPRINT_LOCKED and OWN_AIM_HELD are private.
