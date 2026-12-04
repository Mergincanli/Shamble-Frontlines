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

## 11. The build so far (1 Dec, late evening), against this plan
- Built, each its own commit: A 545dab98 (221 lines; plan 180), B 0ec0d0ef (380; plan 300), E 55fb531f (69; plan 80),
  C ea41cbca (130; plan 100), S b9619329 (5). D waits for the netcode chat's yes on precheck.rs.
- B stopped at 1.3 times its size and was cut: the twin test's third run (one client stalled, one command beyond the
  lead bound; seen once: 4 late, 1 refused) left the binary's test. Both cases go to part D's tests.
- Part C has two calls, `NetLinks::wt` and `NetLinks::ws`, in place of one `connect`; the transport's name is checked
  where it is read (part D's arguments).
- Found: the room's I/O step passes 2 `Input`s a tick per connection and drops the rest before the room can count
  them (pump.rs's Input bucket). So the replay client sends one `Input` a snapshot tick, waits for an Open link before
  its first step (the endpoint sends its `Join` once), and a command lost on the way shows only as accepted below
  sent: the guard of section 2 is the one thing that sees it.
- For part D's late-command bite the room's header must name `PM-0001-30/late-command`: one more id in the
  binary's bite list (main.rs), planting nothing in the server. Asked with section 10's items.
- **The whole check on head b9619329: 12 of 13 steps pass; `ops` fails on one test, by its design.** The netcode
  lane's `ops/tests/r1sh.test.mjs:253` pins the room's `Settings` at 40 fields ("a struct change fails here"); part
  B's six optional fields make it 46. Its next test still passes: R1's run script writes every required field. The
  number is in the netcode lane's file, which is not mine to edit: it changes it at the take-in, or names the file.

## 12. The run script, `ops/runs/c-b3-pm-0001-30.mjs` (plan; no code before Mustafa's go; about 250 lines, stop 300)
Read by the advisor agent on 1 Dec: APPROVE with five conditions, all folded in below. For the hand-off: `TickRow`
now sits at clippy's size limit for `Row`, so the netcode lane's next field there needs a plan.
- **Use:** `node spikes/netcode-proof/ops/runs/c-b3-pm-0001-30.mjs --date YYYY-MM-DD [--dry] [--ticks N --set NAME]`,
  under the lane lock, from the repository root, as c-u4r-runs.mjs is run; its helpers are imported, not copied.
- **Order:** refuse uncommitted files and `CARGO_TARGET_DIR`; build npt-server and npt-lab (measured and bites) and
  npt-judge; copy marks.json; make the three recordings again from their manifest entries and check each SHA-256.
  Then one run after another, never two at once: for each recording, over `wt` then `ws`: free ports; the room's
  settings (role measured, marks PM-0001-30, machine role C, layer L2, profile P0, the recording's scene, seed and 48
  clients, cmd_timing B, warm-up D = 300 ticks, end tick D + 9,000, tick_hash, suite `both-transports`, recording,
  twin, buffer depth L = 7); start the room, wait for `OPEN`; run `npt-lab netreplay` to its end; the room ends
  itself at the end tick. Then the bites, on the first recording: `PM-0001-30/wallclock` (a `wt` bite run and its
  `ws` twin, bites builds) and `PM-0001-30/late-command` (one run). Last: `npt-judge --only PM-0001-30`, once.
- **The guard (RUN-COUNTS):** a run counts only if its room exits 0 with exactly D + 9,000 tick records, the replay's
  summary says every client joined before D - L and sent the recording's whole count, and the room's log sums to
  0 late, 0 refused and that same count accepted. Otherwise the run is VOID, with the reason in runs.txt. The
  late-command bite run is held to its own sums: 0 refused, at least 1 late, accepted plus late equal to the count.
  A go that holds any VOID run is never counted: its judge verdict is recorded and marked "not counted, VOID run",
  and a VOID run's logs never sit in the folder the judge reads for a counted set. The count comes from the
  SHA-checked recording, and runs.txt records it.
- **Out:** raw logs under `.gate/netcode-proof-test/runs/<set>-<commit12>/`; `results/<set>/<commit12>/verdict.json`
  and `runs.txt` (commit, tree, each file's sha256, L, D, the machine's load, one line a run with its guard's sums,
  the judge's line), never overwritten. Expected: the C part PASS, both bites shown, the mark NOT-RUN until RS's part.
- **Evidence a reviewer can run:** `--dry` prints every settings file and command and starts nothing; an uncounted
  short set first (`--ticks 300`, its own set name); `node --check`; the ops tests' walkers and `redact` stay green
  (no npm or npx call, loopback addresses only, no token in any output).
- **RUN-COUNTS (b), the check in the pass marks file: his wording to approve before I write anything.** Today the
  contract says of `late-zero` (marks/README.md:334) "every command ran at its stamped tick, and
  `tick.v.late_count` sums to 0", and the judge checks the second half only. Proposed, no number changed:
  1. marks.json, PM-0001-30: `"validity": ["late-zero", "all-ran"]`.
  2. README, the new rule: "**`all-ran`** (PM-0001-30): the room refused no command, and every command of the
     recording reached it: over every tick `tick.v.cmd_refused_count` sums to 0, and `tick.v.cmd_accepted_count`
     plus `tick.v.late_count` sums to `header.params.recording_commands_count`; a run that misses either, or lacks
     one of the four names, is INVALID." Late commands are left to `late-zero` alone, so the mark's late-command
     bite (INVALID by `late-zero`, every other rule held) can still be shown.
  3. The README's line of `late-zero` (:334) stays as it is, word for word: with `all-ran` beside it, it is true as
     written. With option B an accepted command runs at its stamped tick unless it is late, so the two rules
     together are the row's "every command ran at the tick stamped on it".
  4. It needs one more header field from the room, `recording_commands_count` (an optional setting the run script
     fills from the SHA-checked recording, before the run): a fifth header field, so his yes and the netcode
     chat's. Without it the judge can only hold "refused 0 and accepted above 0", and the exact count stays the
     script's guard.
  5. The judge's change (my lane, its own short plan): one validity rule, pass, fail and gap tests on made-up logs.
  6. What hangs on the netcode chat's Wednesday answer: if it refuses the two extra counts per tick, the script's
     guard keeps only the replay's own summary, `all-ran` cannot be built, and RUN-COUNTS goes back to Mustafa.
- **RERUN, his rule to set. Proposed:** a VOID or INVALID run is kept and listed, never dropped. A set counts only
  whole: its six measured runs from one go. A set may be started again, as a new set with the go's number in its
  name, at most twice more; after three goes I stop and report. No single run is ever swapped into a set. Only VOID
  or INVALID goes allow a new go. A go that reads FAIL is never started again: it goes to Mustafa.
- **RESULTS-HOME:** `results/` lies outside my files. Either the netcode chat commits the counted set's results, or
  that one folder is named for me. Asked with section 10's items.

## 13. The judge's rule `all-ran` (plan; Mustafa's RUN-COUNTS (a) of 2 Dec: "yes as worded")
His words: "the second validity rule all-ran beside late-zero, late-zero word for word, no number changed". A change
of its own in my lane (`crates/judge/`, `marks/`), built while part D waits; not counted in B3's 1,500 (my reading,
said in my report). It hangs on the netcode chat's yes to the two extra counts and the fifth header field: on a no,
this commit comes out whole and RUN-COUNTS goes back to him.
- **The rule, as approved:** "the room refused no command, and every command of the recording reached it: over
  every tick `tick.v.cmd_refused_count` sums to 0, and `tick.v.cmd_accepted_count` plus `tick.v.late_count` sums to
  `header.params.recording_commands_count`; a run that misses either, or lacks one of the four names, is INVALID."
- **marks.json:** PM-0001-30's `"validity": ["late-zero"]` becomes `["late-zero", "all-ran"]`. Nothing else.
- **marks/README.md section 4:** that one new line after `late-zero`'s, whose own line is not touched.
- **marks/SERIES.md:** `all-ran` named as the reader of the two counts and of `tick.v.late_count`; a row for
  `header.params.recording_commands_count` (the count the run script takes from the checked recording).
- **Judge:** `Rule::AllRan` in marks.rs (`parse`, `name`); in eval.rs the rule beside `Rule::LateZero`: the three
  sums over every tick record (`Window::All`), the count read from the header of each log that carries them (a whole
  number of 1 or more, the same in each). Reasons name the numbers: "all-ran: 1 commands refused"; "all-ran: 176 of
  the recording's 178 commands reached the room (174 accepted, 2 late)"; a missing name or count says which.
- **Fixtures:** the 23 logs under `crates/judge/fixtures/pm-0001-30/` each gain the two counts on every tick and the
  count in their header, by one throwaway script (not committed), so that every fixture's verdict stays what it was:
  the base set PASS for its part, the late-command bite still shown by `late-zero` alone.
- **Tests on made-up logs (tests/engine.rs):** pass; one refused: INVALID; one command short: INVALID; one late with
  the sum whole: `all-ran` holds and `late-zero` alone breaks (the bite's case); a count of 0, or not a whole number,
  or unequal between a run's logs: INVALID; each of the three tick names missing: INVALID; no count in the header:
  INVALID; a mark that does not name the rule is not touched by it.
- **Checks:** the judge's tests, clippy with warnings as errors, `cargo fmt --check`, `--check-marks`, `check.mjs`'s
  quick steps. **Review:** the test-engineer's read, in B3's one review pass. No planted defects (no milestone).
- **Size:** about 205 changed lines by git's count: code 35, tests 70, the contract 8, and about 92 fixture lines
  rewritten in place. My stop: 240.

## 14. The review pass (4 Dec) and what it left
Three reviewers on f6beb0d4..074c79b8, one pass: netcode-architect, security-auditor, test-engineer. No Critical, no
High. The one fix pass, fee05e8b, touched the run script alone (the new room is the script's): the netcode Mediums
(a go number once started is refused, and go N needs go N-1 to have read VOID or INVALID; each run's worst tick and
load in its line, a bounded wait for a quiet machine), a VOID go's verdict kept as verdict-not-counted.json, and each
recording's real ticks checked against the end tick. The short set was run again at fee05e8b (the security Low on a
set run before its script was committed). Left, each with its home (a Low causes no push; no Rust line may use the
new room):
- With WALLCLOCK-COPIES (a), if he picks it: a test that a changed copy of an accepted command counts as refused
  (refusal kind 3 is untested in part A: the test-engineer's Medium; about 6 lines, his word for the room); the ring
  keyed by the full sequence and spanning at least the redundancy cap plus L; the bitten aim kept inside the map.
- With FAULT-ID-HOME, whoever builds the late-command run: the room's `late` can also count commands it had already
  accepted (dropped at take time), so check all-ran's sum then.
- Run script follow-ups: token cleanup when node itself is killed (a signal handler and a sweep); the guard to check
  the named transport's accept count (48 and 0 in the short set already) and every client in the room to the end;
  the port pick retried before OPEN; a kill skipped once the exit was seen; absolute paths kept out of failure text;
  `--dry` prints a count of 0; a committed test of `guardMisses` (in ops/tests, outside this lane's files).
- Rust follow-ups (no room now): `--count` takes the unknown-option and repeat checks; settings names must start with
  a letter or digit; one token cap shared with load.rs; part A's empty slot resets its reading (a rejoin), with a
  test; netreplay's `sent` counts only encoded commands; netreplay's test sums all eight refusal kinds; the drive
  test's closed link after a join; all-ran's warm-up refused case; the settings tests check reasons, upper bounds
  and the late-join boundary.
- Missing from section 4 and not recorded as dropped: a test that the replay's hashes equal the pre-check's own.
- Nit: SERIES.md's head says 235 series; its table holds 237 rows.

## 15. The crash test that failed both full checks of fee05e8b (4 Dec)
The advisor agent's APPROVE of fee05e8b held only if the second full check read 12 of 13. It read 11 of 13: the ops
pin, as planned, and the netcode lane's crash test, `tick_loop::tests::s1_a_tick_thread_panic_sends_room_ended_crash_
and_writes_the_crash_record_and_footer` (U6a 824d8e7b; its body unchanged by B3). By its condition 2: no green hand-off,
the test untouched, the base (fb89b68c) compared under the same load, the logs to it.
- The failures: check 1 (13:57:47 to 14:04:56 UTC), the measured build; check 2 (14:07:16 to 14:22:12), the bites
  build, its measured build passing. Both "not received within 3 s" (`tests.rs:460`) after the tick thread's panic at
  tick 8 had printed. Check 2's client got JoinAccepted, FullState and 12 Pings (one per 250 ms) and no RoomEnded: the
  session stayed open, so the tick thread had not reached `Core::end`'s close more than about 2.7 s after its panic.
- B3 on that path: no B3 line runs between the panic (`tick_loop.rs:612`) and the end of `Core::end` (`:835`-`:868`)
  in either build (B3's hunks there: the `ended()` test before each tick and in the loop's condition, the hash after
  the room's tick, part E at connect time). With both settings absent `ended()` is false and the row's hash part is
  the default. B3 adds 4 tests to that binary, about 0.2 s of a 6 s run.
- The machine: its idle reclaim dropped the page cache at 13:33:23, 13:47:43 and 13:51:48 UTC (kernel log). Check 1's
  measured run and check 2's bites run were each that binary's first run after the drops (both FAIL); check 2's
  measured run came after check 1 had printed that binary's backtraces (pass).
- After, head and base alike (notes and logs, not committed: `.gate/notes/netcode-judge/`):

| what | runs | failures |
|---|---|---|
| the crash test alone, quiet and under 4 busy loops, head and base, both builds | 160 | 0 |
| the whole server library, the same (the head's bites also without B3's 4 tests) | 100 | 0 |
| the check's own test step (`cargo test --locked --workspace [--all-features]`), 2 rounds | 8 | 0 |
| the crash test alone with each binary's cached pages dropped, then warm | 24 | 0 |

  Cold: the panic at 0.28 s, its backtrace printed by 0.46 to 0.53 s (warm 0.36 to 0.41 s): the guest's cold cache adds
  about 0.1 s against the 3 s wait.
- What it shows: 2 of 2 first runs of a binary after the cache drops failed; 0 of 292 later runs did. What it does not:
  the cause; and the base was never run under the failing condition, which did not come back.
- Check 3, the full check again on the same head (15:48:51 to 16:05:46 UTC): 12 of 13, the test step passing in both
  builds (949 and 1,048 tests), the ops pin alone failing, as planned. So: 2 of 3 full checks failed on the crash test.
- Armed (not committed, `.gate/notes/netcode-judge/flake-cold.sh afterdrop`): when the machine next drops its cache by
  itself, the crash test once per binary, base first: a base failure there would be the comparison under the failing
  condition.
- The advisor agent's fresh verdict (4 Dec, about 16:10 UTC): APPROVE of fee05e8b for the hand-off as a report, not
  as a green head, on three conditions. (1) The hand-off's crash-test line states the facts as facts (2 of 3 full
  checks failed it; each on that binary's first run after a cache drop; 0 failures in 292 runs since, head and base;
  no B3 line on that path, the tick-loop lines inert with the settings absent; the cause not shown; the base not yet
  run under that condition, armed), never "flaky" or "green". (2) The armed run's first result goes to Mustafa and the
  netcode chat in one line before any take-in: the base fails too, the netcode lane's own failure; the base passes and
  the head fails, B3 suspect and back to it before any take-in; no reproduction by the take-in, the netcode chat
  decides on its own test. (3) Nobody edits that test, adds a retry or widens its 3 s wait. The kind-3 test: APPROVE
  as written, on his KIND3-ROOM yes only. The run script's guard: back to refused 0 for the fault run (line 112's
  role test out, its header text with it), as a rider: in a KIND3-ROOM head, else named for the take-in.
- The armed run fired on the machine's own cache drop (kernel log 16:12:59 UTC): the crash test once per binary, base
  first, each its binary's first run after the drop: base measured, base bites, head measured, head bites, 4 of 4 pass
  (the panic at 0.28 to 0.30 s, its backtrace printed by 0.47 to 0.52 s). No reproduction on either side, so the "first
  run after a cache drop" pattern does not explain the two failures either: 0 failures in 296 runs since. By condition
  2 this goes to Mustafa and the netcode chat in one line, and the netcode chat decides on its own test.

## 16. The new head a9a85944 (4 Dec): the kind-3 test and the guard rider
His KIND3-ROOM (a) (17:21 UTC, "KIND3-ROOM a") let the kind-3 test use 5 lines of the script's room; the advisor agent
had approved it as written, and the guard rider with it. One head, a9a85944333c4dcc0f32a74dd8c846b13862797a:
- The test: `b3_a_late_a_refused_and_an_accepted_command_each_count_in_their_tick` gets a changed copy of the accepted
  command (its sequence again, for another tick): refused in tick 6 ([0, 1, 0]), `seq_refused` 1. +5 lines, no line
  changed (the two asserts' messages shortened so rustfmt keeps each on one line).
- The guard rider: the run script's line 112 holds the fault run to refused 0 like every run; its header says why.
  4 lines changed, 296 lines.
- Sizes: the build 1,655 of 1,660; the whole piece 1,884 (the spike's added lines against fb89b68c, 1,920, less the
  follow-ups f6beb0d4's 36).
- Checks: cargo fmt --check; clippy -D warnings, both builds; cargo test -p npt-server --locked, both builds, all pass.
- The short set at a9a85944 (`.gate/netcode-proof-test/runs/c-b3-pm-0001-30-short-a9a85944333c/`): the 6 measured
  runs count (accepted the count, late 0, refused 0), the C part PASS; the fault run VOID by the restored guard
  ("refused 103507, not 0"), the go stopped there (1 run not started) and the judge ran: PM-0001-30 INVALID, as it
  must read until pump.rs moves. The VOID stop has now run; the NOT COUNTED head (a counted go's), the results copy and
  the go refusals beyond --dry still have not.
- GitHub at a9a85944: gate, smoke and toolchain success. check.mjs whole, check 4 (17:32:43 to 17:52 UTC): 12 of 13,
  the test step passing in both builds (949 and 1,048 tests, the crash test among them), the ops pin alone failing
  (`not ok 73 - item 8: the merged Settings holds 40 fields`), as planned. Every full check since fee05e8b: 2 FAIL
  (checks 1 and 2, the crash test), 2 at 12 of 13 (check 3 at fee05e8b, check 4 at a9a85944).
- The advisor agent's read of a9a85944 (4 Dec, about 18:05 UTC): APPROVE for the hand-off's update, no conditions.
  The update must say: the counted go cannot run yet (the fault run VOID until pump.rs moves; the late-command run
  waits for FAULT-ID-HOME; after both the best reading NOT-RUN until RS's part has run, never PASS from this container
  alone); the crash test as facts only (2 of 4 full checks failed it, each on a binary's first run after a cache drop;
  checks 3 and 4 passed it; 0 in the 292 runs between, head and base; the armed run on a real drop 4 of 4, base first;
  no B3 line on its path; the cause not shown; the netcode lane's test, to decide at take-in); both numbers; 12 of 13
  until the re-pin; what never ran; what is kept from the draft. It must not say "green" or "flaky", that the cause is
  known, that the mark passes or the counted go can start, or anything that reads as a change to that test or to
  all-ran. The update went to him in chat, about 18:10 UTC.
