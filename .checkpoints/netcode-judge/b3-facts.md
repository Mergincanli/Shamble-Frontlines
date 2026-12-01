# B3 facts sheet: PM-0001-30's container runner over both real transports

Read-only research at fb89b68c (worktree .gate/netcode-judge). Paths are relative to `spikes/netcode-proof/` unless
they start with `.checkpoints/`. [unverified] marks what was not checked. Status: all blocks done (Q0-Q8).

## Headline (read first)
**B3 does not "wait for nothing", and one .mjs file cannot do it.** Rust gaps sit in front of any counted run:
(G1) no replay client over the real transports exists in any binary; (G2) npt-server's room log writes no per-tick
state hash `h` and no `tick.v.late_count`, and ends on wall time, so twins hash different tick sets; (G3) npt-server
cannot put `params.suite/recording/twin/buffer_depth_ticks_count` in its header; (G4) the wallclock bite is not wired
into npt-server's binary. With G1-G3 built (G4 for the bite), the runner is ~250 lines of Node.

## Q0 What -30 asks (marks/marks.json, jq `.marks[]|select(.id=="PM-0001-30")`)
- Part C selects `params.suite`=`both-transports`, `profile` P0, `machine.role` C, min 6; role `measured` by default
  (crates/judge/src/eval.rs:1289-1294). Check `twin_hash_mismatch_count` == 0; validity `late-zero`; report
  `header.params.buffer_depth_ticks_count`. Bites `PM-0001-30/wallclock` and `PM-0001-30/late-command` (`expect:
  invalid`, `rule: late-zero`). The notes' "so it is not in `bites`" is stale: the bite is listed.
- `twin_hash_mismatch_count` (figures.rs:219-237): `h` per tick, every log and phase; "a tick hashed in one only
  counting" (:214-215); Empty fails (:225-230). `other_transport_twin` (:240-257): both `measured`, each names the other
  in `params.twin`, transports `wt`/`ws`. `twin_of` (:115-171): same `profile`, `seed`, `bite`; the twin passes
  `every_run_rules` (eval.rs:633-713). marks/README.md:22-24: "a run and its twin log `h` over the same ticks".
- `late-zero` (eval.rs:943-956): sum of `tick.v.late_count` over the **measured** window; missing = INVALID.
- Accepted shape (crates/judge/fixtures/pm-0001-30/base/c-rec1-ws.jsonl:1-5): one `process: room` log, `marks
  ["PM-0001-30"]`, `machine.role "C"`, `profile P0`, `params {suite, recording, transport, twin}`; ticks with
  `v.late_count` and `h`. On such a set: C part PASS, mark NOT-RUN (crates/judge/tests/fixtures.rs:772-782). SERIES.md
  rows: `buffer_depth_ticks_count` (:240), `suite` (:448), `transport` (:451, used-by omits -30), `twin` (:461); **no
  `recording` header-param row** (:440-465).

## Q7 What the lane already fixed for B3
- u6-brief.md:35 U6d row: "B3 -30's container runner over both real transports (150-300)", crates "server or lab,
  net, host, bots, lab"; :39-40 "-30's container runner goes to U6d"; :52-55 "after U6d (its runner) and U6j's J1".
- advisor-u6-brief.md:47-49: "(no block builds that replay over WtClient/WsClient)". Ruling :339-341: "the runner
  hosts clients on WtClient and WsClient, which is B1's kind of glue, and its crate (npt-lab) is already U6d's".
  **The lane planned B3 as Rust in npt-lab (plus a run script), not as one Node file.**
- replan-marks.md:50 "KEEP: L1 by U6d B3 + U6j J1"; :155 the same. plan.md:410 "runs/ (... the container's run
  scripts c-*.mjs ...)"; plan.md:732 "-30 also C (loopback)". No u6d plan file exists in the lane notes.
- Inherited design (u4-build-plan.md:803-827, the pre-check): option B, buffer deep enough for P0, depth recorded,
  `late_count` 0, first `Input` only after `JoinAccepted`; bites wallclock and late-command.

## Q1 What can replay a recording over the real transports today: nothing (G1)
- npt-load (crates/bots/src/load.rs:1-19; modes `run|calibrate|probe` :273): honest `Behaviour`s only (:46), over
  WtClient/WsClient with the room's pin (:4-9, connects :579-590). npt-bots is a stub that exits 2
  (src/bin/npt-bots.rs:3-6). npt-server is the room only (server/src/main.rs:1-30).
- npt-lab (main.rs:1-14, :202-242): simulated time only. precheck.rs:1-40 replays SS P0 over **Loopback and L1 in one
  process** (`scenario::Server`, `SimClock`), never over npt-server or WtClient/WsClient.
- Tests: server/src/tick_loop/tests.rs:1083-1100 drives a synthetic recording over in-process `Loopback`;
  server/tests/binary.rs:1-4 checks OPEN, exits and the pin, no replay. Nothing else (grep recording/replay).
- **Missing:** a replay client over WtClient/WsClient: tokens from the room's 0600 token file (slot fixed per token:
  room/src/roster.rs:96-108), the pin from the hash file, the pre-check's encoder trick (precheck.rs:9-14), wall-clock
  pacing with lead L, first `Input` after `JoinAccepted`, the late-command bite, a summary line. Home by ruling: U6d,
  npt-lab (the netcode lane). B1's glue `Hosted` (load.rs:4-9) is the reusable half.
- Recordings: generated into .gate, never committed (crates/lab/recordings.json "about"). P0 runner: only
  precheck-recordings.json's `SS-P0-s4` (48 clients, 10 s + 290 s); det-recordings.json: SS-P2-s1, ES-P3-s2;
  recordings.json: synthetic SS-s1, ES-s2, TC-s3. Each 9,000 ticks = 300 s at 30 Hz, ~17 MB; made by `npt-lab scenario
  --record` (127.5 s wall: results/u4r-precheck-30/faf42aeb034c/runs.txt:13) or `npt-lab hash`. **Which 3 recordings
  -30 uses is fixed nowhere** (marks.json: "3 recordings of 5 minutes (proposed)").

## Q2 The room's log (npt-server)
- Header (main.rs:521-570): `run, set, role, marks, date, commit, layer, profile, seed, scene, clients` from settings;
  `machine` from `machine_role/...` (free text: role `C` works, binary.rs:28); `process "room"`; `bite` and
  `build.features ["bites"]` in a bites build (:533-540).
- Params: `cmd_timing`, weapon/health, stand-ins (:586-606); `transport` (`wt|ws|both`), `cc`, `wt_crate`, cap, cert,
  split, DelayStream/ImpairSocket numbers from `L2Config::named(seed, profile)` (:425, :721-747). **No `suite`,
  `recording`, `twin`, `buffer_depth_ticks_count`**; Settings are `deny_unknown_fields` (:76-77) (G3).
- Tick records (tick_loop.rs:1159-1185): timers, `ws_skipped_snaps_count`, PM-0001-2's counts, `everyone_in_view`.
  **No `h`, no `late_count`** (G2): `set_hash` only in npt-lab (logs.rs:576) and tests; per-tick `late_count` only in
  logs.rs:666. No `admit` events (grep). Today: all 6 runs INVALID ("no late counter"), the check Empty.
- Tick base: `first_tick: 0` (main.rs:890), `seed` from settings, ticks on the real clock (tick_loop.rs:1198-1212). The
  end: `duration_ms` in 50 ms steps or stdin closing (main.rs:935-960): the last tick differs per run, so twins hash
  different tick sets unless the room stops (or hashes) at a fixed tick (G2).
- Same hash on both transports? Only TickInputs enter the hash (precheck.rs:22-25); RTT reaches no hashed state today
  (rewind.rs:1-2, :13-18: tolerance and cap not built). Equal iff each slot's command runs at the same tick in both:
  join ticks may differ if every client joins before the first replayed tick (join anchor: room/src/input.rs:10-12) and
  the tick offset is one constant for both. npt-server applies no recording scripts (no `Room::script` call in
  crates/server; precheck.rs:26-27 does): the replay is commands only.

## Q3 Determinism on real time
- Option B: one command a client a tick; a command whose tick has run is `Late` (input.rs:309-315), the last repeats
  (input.rs:1-3). Lead L: cap 8 a slot (`CMD_CATCHUP`, input.rs:177, :316-326), so L is 1 to 7 (precheck.rs:15-19).
  "Deep enough for P0, recorded" = L, logged as `header.params.buffer_depth_ticks_count` (SERIES.md:240; the pre-check
  used L 2 on simulated time: runs.txt:129).
- A replay stall over L ticks (233 ms at L 7) gives `late_count` > 0: INVALID, never a false pass. A catch-up burst past
  8 buffered is refused (kind 10), changes the World: a FAIL, not INVALID. The replay must pace from JoinAccepted's tick
  on its monotonic clock and never send past T - L [Medium].
- Flaky in 4 vCPUs: a build or set beside it (hence the lane lock), 48 TLS/QUIC handshakes at once, ws send stalls.
- Time: ~320 s a run (OPEN <5 s, joins, ~10 s lead-in, 300 s, closings <=3 s: main.rs:175-178); 6 runs ~32 min; bite
  runs +3 ~16 min; 3 recordings ~6.5 min; builds extra: ~55-65 min a set.

## Q4 The bites
- wallclock: planted per Decoder (server/src/pump.rs:222-284, `with_bite`), called only by npt-lab (scenario.rs:262,
  :324, :336, :545). npt-server's binary refuses the id (main.rs:295-300) and never calls `with_bite` (G4). Shape: bite
  run (role `bite`, wt, wt sessions bitten) + twin (role `twin`, ws, same `bite`): `twin_of` then skips
  `other_transport_twin` (figures.rs:221-223); a mismatch shows the bite.
- late-command: a replay-client defect (scenario.rs:233; precheck.rs:978-998); judge side done (fixture
  base/late-bite.jsonl; fixtures.rs:197-222). One bite run from G1's bites build, INVALID by `late-zero` alone
  (eval.rs:1561-1593). Not needed for the C part's PASS; needed before the mark can PASS.

## Q5 How the existing runners are built (ops/runs/)
- Head: `#!/usr/bin/env node`, a `//` block (what, refs, usage, "- How it is run", "- Its order"); Node built-ins plus
  check.mjs's `run`, `builtArtifact`; helpers imported as c-u4f-runs.mjs:46-51 does: c-u4f-r2.mjs `sh, sha256, floor,
  build, step, committed, SPIKE, ROOT, GATE` (:39-41, :89-145); c-u4r-runs.mjs `RUN_LIMIT_MS` (1 h, :172),
  `spikeChanged`/`spikeReading` (:186-197), `roomFor`, `judgeRoom`, `setParts`.
- Order: refuse uncommitted tracked files and untracked files under crates/ (`committed`, c-u4f-r2.mjs:139-145);
  refuse `CARGO_TARGET_DIR` (c-u4f-runs.mjs:110); run under `flock -x .gate/shared-target/.lane.lock` (:4-7); 4 GiB
  floor; `cargo build -v --release --locked --offline ... --message-format=json`, copied to
  .gate/netcode-proof-test/bin/ (c-u4f-r2.mjs:117-128); marks.json copied, sha256 in the head; each call bounded in its
  own process group (check.mjs:1951-1964, synchronous: a server beside clients needs `spawn`, which no runner has yet).
- Judge: `npt-judge --marks <copy> --logs <dir> --only <ids> --out verdict.json` (c-u4r-runs.mjs:569); `npt-lab
  contract` (c-u4f-r2.mjs:5-7) checks lab runs (admit events, a lab log): not npt-server's. Raw logs
  .gate/netcode-proof-test/runs/<set>-<commit12>/; results/<set>/<commit12>/ `verdict.json` + `runs.txt`, never
  overwritten (c-u2-pm-0001-3.mjs:48-50, :91-104); `raw-logs.sha256` is kept-logs.mjs's. Exit 1 with `<name>: msg`
  (c-u2:108-113); main guard (c-u4r:604).

## Q6 What a new ops/runs/c-*.mjs touches
- `ops` runs `ops/**/*.test.mjs` (check.mjs:2703): a non-test file is not run. Walkers over every ops/ file:
  browser.test.mjs:98-125 (no `npx`, `npm install|i|exec|create|update`), r1plan.test.mjs:140-145 (no plain
  `/npt/cert-hash.json`). `redact` (check.mjs:2749-2753) scans the whole spike: no non-loopback IP (127/8, ::1 allowed:
  redact-check.mjs:109-120), no `nptj_`/`nptc_`/`nptb_` + 22 chars (:31-37), in the script and in committed results.
  `refs` skips spikes/ (:1884). Nothing pins ops/runs/ (r1-dist.sha256 is R1's dist); repo-map-check needs no row
  (repo-map-check.mjs:4-8). Nothing compiles the runner. Results (outside the fence): committed by the main session.

## Q8 Proposal
Prerequisites outside the fence (netcode lane, U6d B3's Rust half by advisor-u6-brief.md:339-341), ~950-1,150 lines:
- P1 npt-server room log: `h` (World hash) and `tick.v.late_count` on every tick record, as logs.rs:576/:666 (~200).
- P2 npt-server settings: `suite`, `recording`, `twin`, `buffer_depth_ticks_count` into params; a fixed end tick
  (`end_tick`), so both twins hash the same ticks (~160).
- P3 the replay client (an npt-lab subcommand on B1's glue): recording + manifest check, server, ports, transport,
  token and hash files, lead L, start tick D (offset = D - first_tick, wrapping), refuses to send and exits VOID if a
  slot joins at or after D - L; the late-command bite; one summary line (~500-700 with tests).
- P4 bites build: npt-server takes `PM-0001-30/wallclock`, bites WebTransport sessions only (~80). P5 SERIES.md row for
  `recording` (or drop the param) and -30 in `transport`'s used-by (marks lane).
The runner `ops/runs/c-b3-pm-0001-30.mjs` (~230-280 lines), once P1-P4 merge:
1. Usage `--date`, `--dry`; `committed()`, CARGO_TARGET_DIR refusal, lane lock note, names, floor.
2. Build npt-server (measured, bites), npt-lab (measured, bites), npt-judge; copy marks.json and SERIES.md.
3. Regenerate the 3 recordings from their manifest entries, SHA-checked (proposal: SS-P0-s4, SS-P2-s1, ES-P3-s2: honest
   runner recordings with committed hashes; the replay link is P0 whatever they were recorded at).
4. For each recording x {wt, ws}: free ports (node:net and node:dgram on port 0), settings (role measured, marks
   [-30], machine C, profile P0, seed = the recording's, cmd_timing B, warmup_ticks = D, end tick D + 9,000 + margin,
   suite, recording, transport, twin, L), `spawn` npt-server, wait for OPEN (bounded), run the replay (bounded), close
   stdin, wait exit 0; record exits, wall seconds, the replay's summary.
5. Bites: wallclock pair on recording 1 (bite wt + twin ws), late-command one run (wt). 9 runs.
6. `npt-judge --only PM-0001-30` once; runs.txt (commit, tree, sha256s, L, D, load at start and end, one line a run,
   the judge's line, setParts lines); redact-check on the results folder before the session commits.
Expected: C part PASS (6 valid runs, 0 mismatches each), both bites Shown, the mark NOT-RUN until RS's part (R3).
Evidence without a test file: `--dry` prints every settings file and command (a reviewer runs it); pure helpers
exported; an uncounted short set (`--ticks 300`, another set name) before the counted one; the bites prove the check
and `late-zero` on real logs. Risks: false FAIL from end-tick or burst handling, INVALID from container load, port
collisions, orphaned servers on timeout (kill the group), layer value (`L2` as the fixtures, or `loopback`).
