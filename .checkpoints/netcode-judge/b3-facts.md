# B3 facts sheet: PM-0001-30's container runner over both real transports

Read-only research at fb89b68c (worktree .gate/netcode-judge). Paths are relative to `spikes/netcode-proof/` unless
they start with `.checkpoints/`. [unverified] marks what was not checked.

## Plan (restart continues after the last finished block)
- Done: Q0, Q7, Q1, Q2. Next: Q3 determinism · Q4 bites · Q5 runner skeleton · Q6 check.mjs/tests · Q8 proposal

## Headline (read first)
**B3 does not "wait for nothing", and one .mjs file cannot do it.** Three Rust gaps sit in front of any counted run:
(G1) no replay client over the real transports exists in any binary; (G2) npt-server's room log writes no per-tick
state hash `h` and no `tick.v.late_count`; (G3) npt-server cannot put `params.suite/recording/twin/buffer_depth_*` in
its header, starts its World at tick 0 and applies no recording scripts. With all three built, the runner is ~250
lines of Node.

## Q0 What -30 asks (marks/marks.json, jq `.marks[]|select(.id=="PM-0001-30")`)
- Part C selects `params.suite`=`both-transports`, `profile` P0, `machine.role` C, min 6. Check
  `twin_hash_mismatch_count` == 0; validity `late-zero`; report `header.params.buffer_depth_ticks_count` (max). Bites
  `PM-0001-30/wallclock` (no expect) and `PM-0001-30/late-command` (`expect: invalid`, `rule: late-zero`). The notes'
  "so it is not in `bites`" is stale: the bite is listed.
- `twin_hash_mismatch_count` (crates/judge/src/figures.rs:219-237): `h` per tick over every log and phase; "a tick
  hashed in one only counting" (:214-215); fails (Empty) when neither hashed a tick (:225-230). `other_transport_twin`
  (:240-257): both `measured`, each names the other in `params.twin`, transports `wt`/`ws` one each. `twin_of`
  (:115-171): same `profile`, `seed`, `bite`; the twin passes `every_run_rules` (eval.rs:633-713: footer,
  `admit.in_roster`, controls, the bites-build rule).
- `late-zero` (eval.rs:943-956): sum of `tick.v.late_count` over the **measured** window; missing = INVALID.
- Accepted shape (crates/judge/fixtures/pm-0001-30/base/c-rec1-ws.jsonl:1-5): one `process: room` log, `role measured`,
  `marks ["PM-0001-30"]`, `machine.role "C"`, `profile P0`, `params {suite: "both-transports", recording: 1,
  transport: "ws", twin: "c-rec1-wt"}`; ticks carry `v.late_count` and `h`.

## Q7 What the lane already fixed for B3
- u6-brief.md:35 U6d row: "B3 -30's container runner over both real transports (150-300)", crates "server or lab,
  net, host, bots, lab". :39-40 "-30's container runner goes to U6d"; :46 U6j "merged before -30's container run";
  :52-55 "-30's C part on both real transports ... after U6d (its runner) and U6j's J1".
- advisor-u6-brief.md:47-49: "replays recordings over both real transports (no block builds that replay over
  WtClient/WsClient)". Ruling :339-341: "the runner hosts clients on WtClient and WsClient, which is B1's kind of glue,
  and its crate (npt-lab) is already U6d's". **The lane planned B3 as Rust in npt-lab, not a Node script.**
- replan-marks.md:50 "KEEP: L1 by U6d B3 + U6j J1 (u6-brief.md:35-36, :57-58); R3"; :155 the same. plan.md:410 "runs/
  (... the container's run scripts c-*.mjs ...)"; plan.md:732 "-26, -30, -59 | R3 (VS5) | -30 also C (loopback)".
- Design B3 inherits from the pre-check (u4-build-plan.md:803-827): option B, buffer deep enough for P0, depth
  recorded, `late_count` 0, 0 replacements and clips, first `Input` only after `JoinAccepted`; bites wallclock (pump,
  one leg) and late-command (VOID). No u6d plan file exists in the lane notes (ls: none) [no other U6d plan seen].

## Q1 What can replay a recording over the real transports today: nothing
- npt-load (crates/bots/src/load.rs:1-19, :46): modes `run`, `calibrate`, `probe` (:273); it hosts honest
  `Behaviour`s `brawl, steady, presses, clamp, never_fires` over WtClient/WsClient through `host_step`; no recording
  input. npt-bots (src/bin/npt-bots.rs, 6 lines) [not opened beyond size].
- npt-server (crates/server/src/main.rs:1-30): the room only; `--settings`; no client side.
- npt-lab: subcommands `probe`, `hash`, `scenario`, ... (main.rs:1-14, :202-242); all on simulated time (main.rs:1-2).
  `precheck.rs:1-40` replays SS P0 over **Loopback and L1 in one process** (`scenario::Server`, `SimClock`), not over
  npt-server or WtClient/WsClient.
- Test helpers: server/src/tick_loop/tests.rs:1083-1100 drives a synthetic recording over in-process `Loopback`
  pairs; server/tests/binary.rs (:1-4, tests :131-420) starts the binary and checks OPEN, exit codes and the pin, with
  no replay. A grep for recording/replay in crates/bots, server, net finds nothing else.
- **Missing (G1):** a replay client on WtClient and WsClient (token from the room's token file, cert pin from the hash
  file, the pre-check's encoder trick, wall-clock pacing with lead L, first `Input` after `JoinAccepted`, its own log
  or summary). Lane home: U6d B3 in npt-lab (advisor-u6-brief.md:339-341), the netcode lane.
- Recordings: generated, never committed (crates/lab/recordings.json "about"). Manifests: recordings.json (synthetic
  SS-s1, ES-s2, TC-s3), det-recordings.json (runner SS-P2-s1, ES-P3-s2), precheck-recordings.json (runner SS-P0-s4: P0,
  48 clients, 10 s + 290 s). Each 9,000 ticks = 300 s at 30 Hz (5 minutes), about 17 MB. Generated by `npt-lab hash`
  (synthetic) or `npt-lab scenario --record` (runner). **Which 3 recordings -30 uses is fixed nowhere** (only "3
  recordings of 5 minutes (proposed)"); one P0 runner recording exists.

## Q2 The room's log (npt-server)
- Header (main.rs:521-570): `run, set, role, marks, date, commit, layer, profile, seed, scene, clients` from the
  settings; `machine` from `machine_role/name/plan/location/address` (free text, so role `C` can be set: binary.rs:28
  sets `"machine_role": "C"`); `process: "room"`; `bite` (bites builds); `build.features ["bites"]` in a bites build.
- Params: `cmd_timing`, weapon/health, stand-ins (main.rs:586-606) plus `transport` (`wt|ws|both`), `cc`, `wt_crate`,
  cap, cert, split, DelayStream/ImpairSocket numbers (main.rs:721-747). **No `suite`, `recording`, `twin`,
  `buffer_depth_ticks_count`**, and Settings is `deny_unknown_fields` (main.rs:76-77): a runner cannot add them (G3).
- Tick records (tick_loop.rs:1159-1185): timers, `ws_skipped_snaps_count`, PM-0001-2's counts, `everyone_in_view`.
  **No `h` and no `late_count`**: `set_hash` is called only by npt-lab's logs.rs:576 and tests; `late_count` per tick
  only by logs.rs:666 (G2). So today all 6 runs come out INVALID (no late counter) and the check Empty (no hash).
- Tick base: `first_tick: 0` hard-coded (main.rs, LoopSettings literal), `seed` from settings; World tick 0 at the
  room's start; no `Room::script` call in crates/server (grep: none), while precheck.rs:28-29 feeds recording scripts.
