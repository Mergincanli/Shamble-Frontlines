# B3: what PM-0001-30's container run needs, in Rust, then its run script. Plan
2026-12-01, Netcode Builder 2, on Mustafa's B3-SCOPE (b) of 1 Dec. Read by the advisor agent: APPROVE with seven
conditions, all folded in below. Approved by Mustafa on the evening of 1 Dec; in git by his PLAN-HOME (b), until pull
request 40's close. Sections 9 and 10 were added after the netcode chat's answer, which holds where they differ.
Base: the netcode head fb89b68c. Paths are under `spikes/netcode-proof/`. Change type: netcode (server, tools) and
tests. Risk tier 1; the token-file read puts the security-auditor in a reviewer's seat.

## 1. Goal
Six measured runs in this container (3 recordings x WebTransport and WebSocket, P0, loopback) whose room logs the
judge can read for PM-0001-30 as written: a state hash `h` on every tick record, equal tick sets in a run and its
twin, `tick.v.late_count` for `late-zero`, the four header params, and the mark's two bites shown on real logs.
The same pieces serve R3's part on the real server (RS), which the netcode lane runs.

## 2. Design
- **The room (npt-server)** writes `h`, `late_count`, `cmd_refused_count` and `cmd_accepted_count`, takes the run's
  params, and stops at a fixed tick E. All of it sits behind settings that are absent today: with none of them set,
  the room log is byte for byte today's. The late count is the room's existing one (`ClientCounters::late`, already
  public through `Room::client(slot)`): read, never counted a second time. crates/room/ is not touched at all.
- **The replay client** is a new npt-lab subcommand (`npt-lab netreplay`), as the lane ruled (advisor-u6-brief.md:
  339-341). It reuses the pre-check's `ReplayClient` (precheck.rs:154-258: the encoder trick, the lead, the
  late-command bite under lab's `bites`) over real links, which npt-bots opens for it. One plain loop, no async code
  in npt-lab. **No Cargo.toml or Cargo.lock change:** lab reaches the transports through npt-bots, as it does today.
- **Ticks:** the room starts at tick 0. The replay restamps each command (its tick and view tick) by D - the
  recording's first tick, D being the warm-up's end, the same in both twins. E = D + the recording's ticks. Clients
  stay until the room closes, so no leave falls before E. A client that joins at or after D - L makes the try VOID.
- **Pacing never makes the room refuse a command:** a command stamped T is sent only while T is at most L ahead of
  the newest snapshot tick the client has received (`ClientEndpoint::newest_tick`), L the lead, 1 to 7, logged as
  `buffer_depth_ticks_count`. The client's own clock may delay a send, never bring one forward. So a stalled room
  gives a late command (INVALID), never one refused by the lead bound or the catch-up cap.
- **Nothing here can turn into a false PASS:** a late command counts in `late_count` (INVALID by `late-zero`); a
  dropped log row or an unequal tick set counts as a mismatch (FAIL); and twins that both ran no commands are caught
  by the guard: the replay's summary and the run script refuse to count a run with any refused command, or whose
  accepted commands are not the recording's count (the draft's row, ADR 0001:1622: "a run counts only if every
  command ran at the tick stamped on it").

## 3. Parts, files, symbols, sizes (code + tests)
| Part | Files | Symbols added or changed | Lines |
|---|---|---|---|
| A. Hash and counters in the room log | `crates/server/src/tick_loop.rs`, `tick_loop/tests.rs` | `LoopSettings.tick_hash`; `TickRow.hashed` (the hash and the three counts, or none); `Core.seen`; `command_counts`; `tick_record` writes `h` (`set_hash`), `late_count`, `cmd_refused_count`, `cmd_accepted_count` when on | 70 + 110 |
| B. The run's params and the fixed end | `crates/server/src/main.rs`, `tick_loop.rs`, `tests/binary.rs` | `Settings.suite`, `.recording`, `.twin`, `.buffer_depth_ticks`, `.tick_hash`, `.end_tick` (each optional, checked: short plain text, depth 1-7, E above the warm-up); the four header params; `LoopSettings.end_tick`, `Core.end_tick`: the tick thread stops itself after tick E - 1 | 100 + 200 |
| C. Real links for a caller with no runtime | `crates/bots/src/links.rs` (new), `crates/bots/src/lib.rs` (2 lines) | `NetLinks::new`, `NetLinks::connect` (WtClient or WsClient, the pin); the token file read by the reviewed `tokens` reader and its cap (load.rs:365), no second parser | 60 + 40 |
| D. The replay client | `crates/lab/src/netreplay.rs` (new), `crates/lab/src/main.rs` (dispatch), `crates/lab/src/precheck.rs` (visibility only) | `netreplay::Settings`, `parse`, `run`, `restamp`, `Pace`, `summary`; `USAGE`; `ReplayClient` and `commands_of` become `pub(crate)` with a constructor | 280 + 125 |
| E. The wallclock bite in the binary | `crates/server/src/main.rs`, `tick_loop.rs` (:850), `tick_loop/tests.rs` | the bite list takes `WALLCLOCK_BITE`; WebTransport sessions' `Decoder::with_bite` (bites builds only) | 30 + 50 |
| S. Series rows (my fence) | `marks/SERIES.md` | rows for the header param `recording` and for `tick.v.cmd_accepted_count`; -30 in the used-by of `transport` and `cmd_refused_count` | 8 |
**Total about 1,070** (code about 540, tests about 525), inside his 1,150. My stops: any part past 1.3 times its
size stops that part; the build past 1,500 stops all of it (his).
**The run script** (`ops/runs/c-b3-pm-0001-30.mjs`, his block of 1 Dec: 150-300, my estimate 250) comes after the
Rust parts, counted apart from the 1,150 and inside the 1,500 (the stricter reading of his words; said in my report).
**Left out on the advisor agent's ruling:** applying the recording's scripted spawns in the room. The transports
carry only the clients' commands, so it would test no transport; the mark is met by the recorded inputs alone.

## 4. Tests (each part: pass, fail and gap cases)
- **A:** on: every record's `h` is the World's hash after that tick; a late, a refused and an accepted command each
  count in their tick. Off: a whole record equals, byte for byte, today's binary's with every new setting absent.
- **B:** unknown or malformed values refused with a reason; depth 0 and 8 refused; E at or below the warm-up refused.
  At the binary: a run with E writes exactly E tick records and exits 0. **The twin test** (tests/binary.rs): the
  binary run twice, once over each transport, two clients that join at different ticks in the two runs and send the
  same commands at fixed ticks: equal `h` on every tick of every phase, warm-up included, as the judge compares;
  `late_count` 0. One command sent late: `late_count` above 0. One refused command: counted, and flagged.
- **C:** a link to a closed port reads Closed; a bad token file is refused; the token never appears in an error.
- **D:** `restamp` (ticks and view ticks, the wrap); pacing against a fake clock, and against a stalled fake room
  (late, never refused); a join at or after D - L is VOID; the summary refuses a run with a refused command or a
  wrong accepted count; over Loopback against lab's in-process server, the loop's hashes equal the pre-check's own;
  bites build: the late-command hold gives `late_count` above 0.
- **E:** bitten WebTransport sessions change the World, WebSocket ones do not; the measured build refuses the id.
- **Not covered by a test in CI:** `npt-lab netreplay` against the real `npt-server` binary (lab's tests cannot build
  another package's binary). The run script's short uncounted set and the two bites are that proof.
- Checks on the final head: `node spikes/netcode-proof/check.mjs` whole (13 steps), GitHub's gate, smoke, toolchain.

## 5. Reviewers (one pass, three)
netcode-architect (determinism on real time, the server; with the Rust points: nothing allocated on the tick thread,
no panic paths), security-auditor (the token file, the new settings of a server that faces the internet at R3),
test-engineer (is it proven). Then the advisor agent's read of the head.

## 6. The seam to the netcode chat's own room work (for its answer in step 2)
- **Files I ask for:** the nine Rust files of parts A to E. In `tick_loop.rs` and `main.rs` I only add: fields at the
  end of `TickRow`, `Core` and `Settings`, their checks, and calls at four sites (the row, `tick_record`, the decoder
  at :850, the stop). No rename, no moved code; `run_load` is untouched.
- **What I need from it:** the file list; whether `netreplay` belongs in npt-lab (my lean, its own ruling) or in the
  `npt-bots` stub; which of its U6d blocks touch the same two server files, and who lands first. I take its head in
  before I hand off, and never push to its branch.
- **Its runs are not touched:** every new setting is absent by default (part A's off test pins the log).

## 7. Where PM-0001-30 as written needs Mustafa (his rule 4: I say so, he decides)
- **RUN-COUNTS:** the draft's row says a run counts only if every command ran at its stamped tick; the judge checks
  only `late-zero`. Twins that both ran no commands would be idle, equal, and read PASS. Meanwhile the run script
  guards it (section 2). His choice: (a) the script's guard alone; (b) also a check in marks.json (his file).
- **RECORDINGS:** which three is "proposed" in the mark's notes and fixed nowhere. My proposal: SS-P0-s4, SS-P2-s1,
  ES-P3-s2 (the three runner recordings with committed hashes). Needed before the counted run, not before the build.
- **RERUN:** a try that comes out INVALID (a container stall longer than L ticks) is kept and named, never dropped;
  whether a set may then be run again is a rule the run script's plan brings to him.
- The mark's notes still say the second bite "is not in `bites`"; it is listed. His file: left as it is.

## 8. Risks
A false FAIL from the log writer dropping a row under load (shown in the run's summary); a false INVALID from a busy
container (the lane lock, runs one at a time); 48 handshakes at once; two lanes in two server files (section 6).
Nothing here is seen, heard or felt by a player: no Brave check.

## 9. The exact lines, at fb89b68c, for the netcode lane's reviewer (additions only: no rename, no moved code)
- `crates/server/src/tick_loop.rs`: `LoopSettings` (:69-104, two fields at its end); `TickRow` (:396-408, one field at
  its end); `Core` (:433-452, two fields) and their start in `Core::new` (:490-503) and `start_with` (:1352-1359);
  `Core::wake` (:509-521, no tick past E); `Core::tick` where the row is filled (:566-578); a new function
  `command_counts` beside it; `tick_record` (:1159-1185, the names when on); `tick_thread`'s loop (:1206). Part E, in
  bites builds only: `Connect` (:1228-1236, one field), `Connect::connect` (:1245-1254) and `SessionIo::open`
  (:827-857), where the session's `Decoder` is made.
- `crates/server/src/main.rs`: `Settings` (:77-147, six optional fields at its end); `parse_settings` (:203-316,
  their checks; the bite list at :295-300); `params` (:586-606, the four names when set); the `LoopSettings` it
  builds (:887-903). `wait` is not touched: it already ends when the tick thread does.
- Tests: `crates/server/src/tick_loop/tests.rs`, `crates/server/tests/binary.rs` and main.rs's own test module.
- New files: `crates/bots/src/links.rs` (with two lines in `crates/bots/src/lib.rs`), `crates/lab/src/netreplay.rs`
  (with its dispatch in `crates/lab/src/main.rs`), `ops/runs/c-b3-pm-0001-30.mjs`. `load.rs` is not edited.
- Not touched: crates/room/, crates/proto/, crates/net/, crates/client/, crates/sim/, every Cargo file, R1's package.

## 10. What goes beyond the netcode chat's answer (Mustafa asks it on Wednesday)
- The two extra counters per tick, `cmd_refused_count` and `cmd_accepted_count`: built behind the same setting, named
  in the hand-off, and taken out if it says no. No code writes `cmd_refused_count` today, and PM-0001-58 reads it.
- `crates/lab/src/precheck.rs` (visibility of `ReplayClient` and `commands_of`): part D waits for its yes.
- In tick_loop.rs, the lines of section 9 outside "where the TickRow is filled and formatted": the settings' way
  into the core, the stop at tick E, and the bite's site at the session's decoder.
