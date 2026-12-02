# marks/: every pass mark of the netcode proof test, as data

`marks.json` holds every mark the test judges (plan §6.2), one entry per mark, with its draft row. `npt-judge`
reads it together with the runs' results logs (npt-log's JSON Lines) and writes one verdict per mark (plan §6.1).
This file is the contract between the two: the format of `marks.json`, the results-log record kinds the checks read,
and the rules the judge applies. It changes only together with npt-judge and its fixtures.

## 1. The results log (npt-log, format version 1)
One file per process and run, JSON Lines (UTF-8, one record per line, `\n` line ends). The first line is the
header; tick, second and event records follow in time order. Every record has a kind, `k`.

| `k` | Fields | Meaning |
|---|---|---|
| `header` | `schema` (1), `run`, `set`, `role`, `marks`, `machine`, `build`, `bite`, `layer`, `profile`, `seed`, `tick_hz`, `clients`, `scene`, `process`, `slot`, `date`, `params` | one per file, first; see below |
| `tick` | `t` (tick number), `ph` (phase), `v` (name → integer), `s` (name → list of integers), `h` (state hash, 16 hex digits, optional), `hs` (name → list of hashes, one per client slot, optional) | one per simulated tick that the process measured |
| `second` | `sec` (seconds since the log's start), `ph`, `v`, `s` | one per second per process |
| `event` | `ev` (name), `ph`, `t` (tick, optional), `ns` (monotonic ns since the log's start, optional), `f` (name → JSON value) | anything that happens once |
| `footer` | `records` (the count of records before it), `ended` (`clean`, `crash` or `stopped`) | one per file, last; a file without it was cut short |

- **`header`:**
  - `run` names the run; `set` names the run set that is judged together; `role` is the run's part in its set:
    `measured` (the default), `bite` (the bites build, `bite` naming the planted defect), `twin` (a run's twin from
    the same build, named in the other's `params.twin`: PM-0001-3, -21; a run and its twin log `h` over the same
    ticks, since a tick hashed in one only counts as a mismatch), `clean` (a clean reference run),
    `bracket-first` and `bracket-last` (PM-0006-13's lone room), `practice` (PM-0001-18's unjudged WebSocket
    practice run, §2.5), or any role a mark's checks name (`n24`, `logging-off`, `cubic`, …);
  - `marks` lists the marks this run serves; the judge reads a run only for those marks;
  - `machine`: `role` (`RS`, `LG`, `MV`, `C`, `ML`, `MP`, `MAC`, `RD`), `name` (the instance: `RS`, `LG1`, `LG2`,
    …; `ML` the named laptop and `ML*` its stand-in, `MAC-r` the runner and `MAC-b` a borrowed Mac),
    `plan`, `arch`, `cpu`, `vcpus`, `mem_mb`, `location`, `kernel`, `address` (a VM's day address; empty elsewhere:
    §10.6), `threads_per_core`, `smt` (sibling lists), `clock_res_ns` (on an L1 run, the simulated clock's 1 ns);
  - `build`: `commit`, `binary_sha256`, `features`, `profile`;
  - `bite`: the bite id, or `null` in every measured build (plan §4.7);
  - `layer` (`L1`, `L2`, `real`), `profile` (`P0` to `P4`, `B1`, `real-path`), `seed`, `tick_hz`, `clients`,
    `scene` (`SS`, `ES`, `TC`, `CO`, …), `process` (`room`, `bots`, `load`, `lab`, `browser`, `replay`, …), `slot`;
  - `layer` `loopback`: the -30 pre-check's Loopback leg, an npt-lab test whose headers list no mark (never judged);
  - `date`: the run's date (`YYYY-MM-DD`), passed in by the caller (npt-log reads no clock);
  - `params`: name → JSON value, every other setting a mark needs from the header (for example `sim`, which is
    `stress` or `stand-in`; `padding_target_ns`; the queue depths of PM-0001-23 and -24; `cmd_timing`, `A` or `B`).
- **`ph`**, the phase of a tick, second or event record: `warmup`, `measured` or `after`.
- **Names in `v` and `s`** are lowercase with underscores, and end in their unit: `_ns`, `_bytes`, `_bits`,
  `_permille`, `_count`, `_um` (micrometres) or `_microdeg` (millionths of a degree), or are a 0/1 flag with no unit
  suffix. `SERIES.md` lists every name a mark reads, with its unit and the crate that writes it.
- **`hs`** in a tick record (U4j; PM-0001-17, -19, -58): name → one entry per client slot of the run: exactly the
  header's `clients` entries in every record of every log of the run, at index = the room's slot for that client (the
  slot the room's `tick.s` lists use; a client takes it from `JoinAccepted`), the same in every log, each 16
  lowercase hex digits, or `null` where this log has no hash for that slot at that tick (a client not connected, a
  tick it could not complete, a slot another log holds). Read only by figures; npt-log's writer and reader refuse any
  other entry (a 64-bit hash does not fit JSON's safe integers, so it is a string, as `h` is). Its names:
  - `server_hash` (the room's log, at tick t): the server's hash of what it meant that client to hold after decoding
    tick t (`npt_proto::client_hash` over baseline plus delta, the own-state section and the events as sent), never 0;
    written only in the room's log (process `room`), for each connected client from its admission on, in every phase the
    clients log; `null` for a client not connected and for a tick whose snapshot the room did not send that client (one
    the WebSocket send budget skipped); the room sends no snapshot of a tick it does not log, so its last tick record
    covers every snapshot it sent (else a client's hash at the stop is an orphan, which fails the run);
  - `decoded_hash` (only in the clients' logs, process `client` on L1 and `bots` on L2, at the tick t the client
    rebuilt): its hash of the state it holds for t, or the sentinel `0000000000000000` for a tick with a received group
    it could not decode; `null` for a tick with a group lost and none refused (counted in `tick.s.snap_incomplete`). A
    client's rebuilt ticks can go back (a wrong 16-bit rebuild), and records are strictly in tick order, so its writer
    files every hash under its rebuilt tick, buffering and sorting before it writes; a client with two different hashes
    for one tick writes the sentinel there (one hash met twice, as a duplicated datagram gives, is written once), and no
    hash is ever dropped: the writer buffers until every earlier tick is written, or ends its log `crash`. A tick is
    written lost only once none of its groups can still decode: once it has left the client's frame ring (at
    `npt_sim::ACK_RING_TICKS` ticks old), or at the stop (on L1 the runner may decide it there). A group of a tick older
    than one the client has already decoded (L1's reorder step delivers such groups) is decoded and hashed under its own
    tick like any other, or, if the client drops it as stale, it is never acknowledged, the drop is counted, and that
    tick is lost (`null`, `tick.s.snap_incomplete` 1), never the sentinel. On L1's P2, P3 and B1 a measured tick filed
    lost must have a reason in the room's or the link's record, never the client's own: the room sent that client
    nothing then (`hs.server_hash` `null`), or npt-l1 lost a snapshot datagram of it (`tick.s.snap_link_lost_count`, the
    room log); a stale drop is no reason there, since L1 delivers every snapshot datagram well inside the ring
    (PM-0001-17's `snap_lost_unexplained_count`; `snap_whole_despite_link_loss_count` checks the record the other way).
    That covers the ticks from the client's first snapshot on: a snapshot group or full state whose header names a tick
    before the client's first snapshot and at least `npt_sim::ACK_RING_TICKS` ticks behind the newest tick it holds
    names a tick it was never sent (a bad header), so the client files the sentinel under that tick once while it
    remembers that tick (the last `npt_sim::ACK_RING_TICKS` such ticks; a repeat past them is one hash met twice,
    written once), never acknowledged, and `decoded_hash_mismatch_count` counts it as a client hash at a tick the server
    never logged (the advisor's U4e round-1 ruling, R1, and round-2 ruling, Q2). Every tick from a client's first
    snapshot to the end of its log is resolved for that client: a hash, or `null` with `tick.s.snap_incomplete` 1 (a
    tick none of whose groups arrived counts too, known from a later header's tick); every client is admitted, and its
    first snapshot resolved, in the warm-up, or it is a join (-19's; C-U6-11): the rule runs per session of a slot,
    from each `admit` record the room's log holds for it (field `slot`; the record's tick `t`, the room's tick at
    admission) to the slot's next. A session's first snapshot is resolved at or before the room's first measured hash
    of it. A session that left (the slot's last one too: a client that leaves for good) may leave the room's last
    hashes unresolved, in flight when it left, only up to its recorded `session_end` (field `slot`, tick `t`: the
    room's last tick of the session; the first one recorded in the session; the lab's log on L1, the room's on L2),
    never past it. With no `session_end` (still connected at the stop, or a silent stop) the session's span reaches
    the room's last measured hash; so the writer records a `session_end` at the tick a session ends, and none for a
    session still connected at the stop (one at the room log's last tick record or later gives no tail). A slot with
    no `admit` record is one session with no tail, and the room logs no measured hash for a slot before its first
    `admit`. After the measured phase the clients keep logging until every measured tick is resolved, and a tick
    still in flight at the stop is not written;
  - `replay_hash` (only in a `replay` log on x86_64, the x86-64 re-decode of an L2 client's logged bytes, R-8): the
    same as `decoded_hash`, decoded again natively, for the Arm rule.
- **Events the judge reads for validity** (§4): `admit` (`session`, `in_roster`), `control` (`source`: `socket` or
  `session`; `kind`; `applied`; `rostered`; `cap_valid` for session controls; `peer_ok` for socket controls),
  `affinity` (`when`: `start` or `end`; `cpu`; `alone`; `sibling_free`), `person` (`who`, `mark`, `verdict`:
  `pass` or `fail`, `steps`).
- **The writer** never runs on the tick thread: the tick thread hands fixed-size measurements to a writer thread,
  which builds the records (so a record's maps never allocate on the tick).

## 2. `marks.json`
```json
{ "schema": 1, "drafts_commit": "<the commit whose draft rows the row hashes were taken from>", "marks": [ … ] }
```

### 2.1 A mark
| Field | Type | Meaning |
|---|---|---|
| `id` | string | `PM-0001-4`, `PM-0004-67`, `PM-0006-14`, … |
| `title` | string | the row's second cell, shortened if long |
| `draft` | object | `file` (repository path of the ADR) and `row_sha256` (SHA-256 of the row's whole line, without its line end). The drift test finds the row by its id and fails if the hash differs |
| `verdict` | string | the mark's kind: `pass` (pass numbers, judged by script), `reported` (no pass number), `person` (judged by a person), `outside` (not in this change-set: always MOVED with `notes`; it has no parts or checks, and may keep its `bites` as data for the change-set that runs it) |
| `moved` | object | only when the whole mark left this test (2.6): `to`, `why` and `by`. The mark then reads MOVED and is never judged; its other fields stay, as data for the test that takes it |
| `where` | list of strings | where and when it runs (plan §6.2's key: `C`, `R1` to `R7`, `ML*`, `MAC-r`, `MAC-b`, `MP`); informative |
| `parts` | list of parts | the evidence the mark needs (2.2); empty for `outside` |
| `validity` | list of strings | the validity rules of §4 that apply to its runs, beyond the four that apply to every run (a part may add its own: 2.2) |
| `checks` | list of checks | the pass numbers (2.3); empty for `reported`, `person` and `outside` |
| `report` | list of statistics | what is reported beside the verdict (2.4) |
| `bites` | list of objects | `id` and `what`: each planted defect that must fail the mark first; or, with `expect: "invalid"` and `rule`, one that must make its run INVALID by that rule alone (§5) |
| `stand_in` | bool | true only for PM-0001-4: a pass on a lighter sim is STAND-IN (header `params.sim` = `stand-in`) |
| `arm_rule` | bool | true for PM-0001-17, -19, -48 and -54 (ADR 0001's Arm rule) |
| `ws_bound_line` | string | PM-0001-18 holds the WebSocket bound's line (§2.5) verbatim in its `ws_bound_line` (provisional until fixes.rs's bound lands: its `model` says so, so no counted run's header matches it), and `--check-marks` refuses the mark unless the line's X, k, Y and Z equal its `ws_bound` checks' and its `tolerance` the `ws-practice` rule's. A mark with `ws_bound` checks must have it, and only such a mark may |
| `readings` | list of strings | the plan §15 readings that shaped the entry (`R-6`, …) |
| `notes` | string | anything the data cannot say: the setup in short, a proposed reading, what is not yet built |

### 2.2 Parts
A part selects runs and says how many valid runs it needs:
```json
{ "name": "L1 at P2", "select": { "layer": "L1", "profile": "P2" }, "min": 3 }
```
- `select` matches header fields: `layer`, `profile`, `role`, `scene`, `tick_hz`, `clients`, `machine.role`,
  `machine.name`, `machine.arch`, `process`, or `params.<name>`. A run belongs to the part if every listed field is
  equal in at least one of its logs (so `{ "machine.role": "LG" }` picks the runs that have an LG log). `role`
  defaults to `measured`; bite runs are never in a part (§5).
- `min` is the number of valid runs the part needs (3 for a V-S mark; ADR 0001's V-S).
- `validity` (optional) lists rules for this part's runs only, beside the mark's: a part's rules add to the mark's and
  never remove any (PM-0001-25's V-S on its flood parts, not its Origin parts).
- `moved` (optional): the part left this test (2.6); it reads MOVED and its runs are never judged.

### 2.3 Checks
```json
{ "name": "tick p99", "series": "tick.v.work_ns", "stat": "p99", "op": "<=", "value": 16670000 }
{ "name": "0 overruns", "series": "tick.v.overrun", "stat": "sum", "op": "==", "value": 0 }
{ "name": "within 10 % of the lone room", "series": "tick.v.work_ns", "stat": "p99", "op": "<=", "factor": "1.10",
  "against": { "roles": ["bracket-first", "bracket-last"], "combine": "mean" } }
{ "name": "hits registered", "series": "event.shot.view_hit", "stat": "share", "where": { "op": "==", "value": 1 },
  "op": ">=", "value": "0.99", "parts": ["L1 at P2"] }
{ "name": "sync cost linear", "figure": "sync_cost_ratio", "op": "<=", "value": "1.1" }
```
- **`series`**, where the values come from:
  - `tick.v.<name>`: one value per tick record that has the name;
  - `tick.s.<name>`: every sample of every tick record, flattened;
  - `second.v.<name>`, `second.s.<name>`: the same per second;
  - `event.<ev>.<field>`: the field of every event `ev` (numbers, or booleans as 0 and 1);
  - `header.params.<name>`: one value.
- **`window`**: `measured` (the default: records whose `ph` is `measured`), `all`, or `warmup`. **`first`**
  (optional): only the first N records of each log in the window (PM-0004-67 reads the first 36,000 measured ticks).
- **`stat`**: `count`, `sum`, `min`, `max`, `mean`, `p001`, `p50`, `p90`, `p99`, `p999`, or `share` (the share of
  values meeting `where`). Percentiles are by nearest rank: the ⌈q × n⌉-th smallest value, counted from 1 (plan §6.1;
  36,000 values give the 35,640th for p99).
- **An empty series** (the advisor's C2 ruling): a `count` of an event that never happened is 0, a real value; any
  other statistic of an empty series, and any statistic of an empty tick or second series (their counters and flags
  are on every record, 0 included: `SERIES.md`), is a gap. A gap never decides a run by itself when a check fails:
  see §3.
- **`op`**: `<=`, `<`, `==`, `>=`, `>`. **`value`**: an integer in the series' unit, or a decimal string
  (`"0.999"`, `"1.10"`), which the judge reads exactly, as a fraction.
- **`against`** compares with other runs of the same set: the same statistic of the same series in the runs whose
  role is in `roles`, combined by `mean` or `median`. The check passes if this run's statistic `op` `factor` × that
  reference. A missing reference run makes the part NOT-RUN.
- **`figure`** names a computation the judge carries in code (ratios across scale steps, slopes, arithmetic against
  a formula). The judge lists its figures; a test fails if `marks.json` names one it lacks.
- **`from`** (optional) picks the run's logs a check reads, by header fields as in `select` (for example
  `{ "machine.role": "LG" }` or `{ "process": "bots" }`). By default a check reads every log of the run; a run is all
  the logs whose header has the same `run`.
- **`parts`** (optional) limits a check to the named parts; by default a check applies to every part.
- **`pooled`** (optional, `true`): the check is computed once over the values of all the part's runs together
  (PM-0006-19's pooled p99), not run by run.
- **`setup`** (optional, `true`): a setup condition of the run (the S30 starts below the wrap, the queue holds 4
  datagrams, the cheat fired). Its failure or gap makes the run INVALID, never FAIL: the run did not test the mark.
  No bite is shown by a setup check. A setup check reads its own run only (no `pooled`, no `against`).
- **`ws_bound`** (optional, `x`, `y` or `z`; PM-0001-18's WebSocket part): the check holds that number of the
  WebSocket bound (§2.5): `x` and `z` as its `value` (a limit on a statistic), `y` as its `where` value with its
  `value` the bound's k (a count over Y). The judge applies the number times the practice run's factor f, rounded up
  to the next millisecond (k never moves), and prints the numbers in force with M_p, M_m, s and f beside the check.
  Such a check names its parts, each judged by the `ws-practice` rule (§4); a mark has at most one check per letter,
  and the rule makes a run INVALID unless these checks' numbers are the bound's.
- **The one-way delay series on the real network** (PM-0001-3; NPT-L2-ONEWAY, Mustafa, 2026-11-25): no field
  marks it; the judge carries the rule. On L2 the model adds (the profile's round trip − the path's base round trip)
  ÷ 2 each way, and the probe stamps only that added part, so its one-way delays sit half the base below the
  profile's. A check with a `value` over `second.s.probe_up_delay_ns` or `second.s.probe_down_delay_ns` whose `stat`
  is a statistic of place (`mean`, `min`, `max` or a percentile; never `count`, `sum` or `share`) is therefore read,
  in a log on layer `L2` that carries the series, against its written bound minus half that log's
  `header.params.base_rtt_ns`, exactly (a half nanosecond when the base is odd; the model itself floors its half to a
  whole nanosecond, under 1 ns away). Both ends of a tolerance move together, so no tolerance changes. The judge
  prints the bound in force beside the check: `>= 23550000 (the written 23750000 less half the base round trip
  400000)`. Nothing else moves: not the round-trip checks (`probe_rtt_ns`), not a count over the same series, not a
  report (it prints the stamped values), and never a log on L1, which is the model itself. Gaps: such a log without
  `base_rtt_ns`; one that is not a whole number of ns at 0 or above; logs that disagree on it; half a base above the
  written bound (the bound in force would be below 0 ns). Such a check is a plain check:
  the loader refuses `pooled` and `against` on it (each run reads net of its own base).
- **`moved`** (optional): the check left this test (2.6) and is skipped wherever checks are chosen. A bite's entry
  may carry `moved` too (§5).
- **An empty comparison** (the advisor's Q11 ruling, u4-build-plan.md §4.6): a figure that compares pairs
  (`decoded_hash_mismatch_count`, `twin_hash_mismatch_count`) fails, never passes, when it compared nothing. Its check
  comes out `empty`: the run fails, as on a failure (its gaps listed beside it), and no bite is shown by it (§5).

### 2.4 Reported statistics
`{ "name": "tick p50", "series": "tick.v.work_ns", "stat": "p50" }`, or `{ "name": …, "figure": … }`, with the
same `window`, `first`, `where` and `from` as a check. They are written beside the verdict and never decide it. A
report is computed in every part, run by run, unless it names its `parts`; with `pooled` it is computed once per part
over the part's valid runs together.

Agreed for U4, with their first writer (the advisor's rulings; the judge reads them from then): a report may name
`header.params.<name>` or `header.machine.<field>` with stat `value`, printing a string beside the verdict, escaped and
cut to 64 B (browser versions, the negotiated draft, the certificate, the clock resolution: B12); a bite run's header
carries `params.bite_size_ns` or `params.bite_pad_bytes`, printed beside the bite with the size rule B-S or B-N gives
from the part's valid runs, never judged (B10).

### 2.5 Header values the rules read (agreed, written by U4-U8)
- `params.started_utc`: the run's UTC start, ISO 8601 with seconds and `Z` (`2026-11-20T18:05:00Z`); the
  times-of-day rule turns it into Amsterdam time by the EU summer-time rule (the last Sundays of March and October,
  01:00 UTC), tested across a change; a missing value is a gap (B14).
- `params.cmd_timing` (`A` or `B`, OQ-0001-6's options) and `params.cc` (`newreno` or `cubic`): start-up settings from
  the room unit's configuration (L2) or the scenario (L1), never changed during a run (A2).
- `params.killed`: only on a room killed on purpose (PM-0001-27's SIGKILL, PM-0006-22's soak kill), and the exemption
  from `complete` holds only if npt-super's log records that kill of that slot (C4). That check is not built yet:
  npt-super writes no kill record today, so the judge exempts every log that says `killed`; its home is before R5's
  -27 and PM-0006-22 runs. PM-0001-27's figure needs the killed room's run in the set, and reads the survivors'
  ticks of phase `after`: the run script kills the room at the end of the measured window, so `after` begins at the
  kill. PM-0001-59's crashed rooms need none: their catch writes the `crash` footer.
- `hs` in a tick record: built at U4j, §1 (B15).
- `params.burst_spacing_ns` (B1 runs of PM-0001-18): the scheduled interval between burst starts, before each burst's
  random offset; the practice run and its counted run must share it. `params.config_hz` (L2): RS's kernel CONFIG_HZ,
  beside `machine.kernel` (the ruling's `machine.config_hz`: a header param, since npt-log's `Machine` is built by
  npt-lab's machine reader; the WebSocket practice record's header checks read it).
- **The WebSocket bound's machine-readable line** (PM-0001-18; the advisor's nit (f) on U4; fixes.rs's
  run-structured bound writes it, one line in its committed output under `results/u3-ws-fallback/`, in the form
  npt-judge's own parser reads, `parse_bound` in crates/judge/src/practice.rs): the tag `npt-ws-bound v1 `, then
  one JSON object with exactly these fields, no others:
  `model` (the TCP model, `linux-6.8-tcp v3`), `commit` (the full 40-digit commit it ran at), `runs_count` (simulated
  runs, at least 2,000), `client_bursts_count` (per run, 480 for 48 clients x 10 bursts), `x_ns` (X: the smallest
  10 ms step with P(run median <= X) >= 0.99), `y_ns` and `k_count` (Y = 2.5 s and k: P(at most k over Y) >= 0.98),
  `z_ns` (Z: the smallest 100 ms step with P(none over Z) >= 0.98), `m_m_ns` (M_m, the median of the run medians),
  `band_low` and `band_high` (the 1st and 99th percentiles of a correct build's run median / M_m), `tolerance` (1.10,
  or lower by the guard; never above 1.10) and `guard_share` (the share of budget-x2 runs whose run median / M_m is at
  most `tolerance`, at most 0.01). Times are integer ns; the four fractions are decimal strings with at most 6 digits
  after the point (`"0.965"`), read exactly; band_low <= 1 <= band_high. For example (bf9d248's first bound as numbers; its M_m, band and runs are placeholders):
  `npt-ws-bound v1 {"model":"linux-6.8-tcp v3","commit":"<40 hex digits>","runs_count":2000,"client_bursts_count":480,"x_ns":670000000,"y_ns":2500000000,"k_count":5,"z_ns":6900000000,"m_m_ns":654000000,"band_low":"0.965","band_high":"1.035","tolerance":"1.10","guard_share":"0.0000"}`.
  marks.json's PM-0001-18 holds this line verbatim in its `ws_bound_line` (provisional until fixes.rs's bound lands:
  its `model` says so, so no counted run's header matches it), and `--check-marks` refuses the mark unless the line's
  X, k, Y and Z equal its `ws_bound` checks' and its `tolerance` the `ws-practice` rule's.
- **The WebSocket practice run's outcome record** (the run script writes it beside the run, from the run's series and
  the bound's line): one event `ws_practice` (phase `after`) in a log of the practice run (role `practice`, listing
  PM-0001-18), with fields `class` (`IN TOLERANCE`, `BEYOND`, `FAR BETTER` or `INVALID`, the advisor's R7), `m_p_ns`
  (M_p: the run's nearest-rank median over its measured `burst_heal.after_link_ns`), `bound` (the bound's line, byte for
  byte the mark's `ws_bound_line`), `bound_file` and `bound_sha256` (where that line is committed), `x_moved_ns`,
  `y_moved_ns`, `z_moved_ns` and `k_count` (the numbers in force), and, only when they exist, `chance_ruling` (the
  advisor's ruling of chance, R8 (v)) and `second_ruling` (a ruling naming a found and fixed cause, for a second
  practice run of one build). The record's other fields are for people (`s`, `f`, the band, the record count, the mean
  message size), and the judge reads none of them: it recomputes s = M_p / M_m and f exactly (max(1, s), or 1 for FAR
  BETTER: §4), and each moved number as the bound's times f rounded up to the next millisecond, from M_p and the bound's
  line.

### 2.6 Moved (the trim of 2026-11-21 and its re-plan)
A mark, a part, a check or a bite that left this test for a later one carries
`"moved": { "to": "<where it is judged instead>", "why": "<why it left>", "by": "<the decision>" }`, none of the
three blank. Nothing else about it changes: its numbers, series and row hash stay in the file, as data for the test
that takes it. The judge never judges a moved piece and never lets it read PASS:
- **a mark** moved whole reads MOVED whatever its runs hold (its reason counts them; none is judged);
- **a part** reads MOVED and none of its runs is judged;
- **a check** is skipped wherever checks are chosen (a part's runs, its pooled checks, its setup checks, a bite run);
- **a bite** is never evaluated, run or not;
- an `outside` mark takes no label: it left before any trim, and reads MOVED by its kind;
- a check or a reported statistic that names only moved parts is never judged either: it travels with them.

`--check-marks` refuses a label where the judge would not read it, each with its own message: on a mark and also on a
part, check or bite of it (a mark moved whole says it once); on every part of a mark (move the mark); on a part of a
`person` mark (it is judged whole, from its `person` record); on a `ws_bound` check (the bound's line holds its
number); on a part of a mark with the `ws-practice` rule (a bite run takes its numbers from every measured run of
its set: move the mark); on a reported statistic (it decides nothing); and on a mark that another names as its
precondition (`pre:<mark>`), or on a part or check of it (a precondition is judged whole). A kept bite with
`expect: "invalid"` names a rule of the mark or of a kept part, never one that only a moved part holds.

## 3. How a verdict is reached
1. The judge reads every results log under the given folder and keeps, per mark, the runs whose header lists it.
2. Each run is checked against the validity rules (§4): the mark's and its part's. An invalid run is neither a pass
   nor a fail (ADR 0001's V-S).
3. Then its setup checks: a failure or a gap makes the run INVALID.
4. Then every other check (pooled checks once per part). Any failing check fails the run, its gaps listed beside the
   failure; with no failure, any gap makes the run INVALID (the advisor's C2 ruling: a gap never hides a failure). An
   empty comparison (§2.3) fails the run as a failure does.
5. Per part: any valid run that failed makes the part FAIL; else any invalid run makes it INVALID; else anything not
   decidable yet (a figure not built, a precondition that cannot be checked) or fewer than `min` valid runs make it
   NOT-RUN; otherwise it passes. A moved part (§2.6) is not judged: it reads MOVED.
6. Per mark, from its kept parts and kept bites: any part FAIL, or a bite run that passed (§5), makes the mark FAIL;
   else any part INVALID, or an invalid bite run, makes it INVALID; else any part NOT-RUN, or a bite with no run,
   makes it NOT-RUN (the verdict names what is missing); else, when a part, check or bite of it is moved, MOVED (its
   first reason names each moved piece and where it went); else PASS, or STAND-IN when `stand_in` is true and a run
   had `params.sim` = `stand-in`. So a kept failure, invalid run or missing run always shows, and a mark with a moved
   piece never reads PASS, STAND-IN or REPORTED.
7. A `reported` mark comes out REPORTED with its statistics when every part has its valid runs; INVALID, NOT-RUN and
   MOVED work as above. A `person` mark comes out PASS or FAIL from its `person` event, or NOT-RUN. An `outside` mark
   is always MOVED, and so is a mark moved whole, before any of these steps.

## 4. Validity rules
Four rules hold for every run of every mark (plan §6.1, security F1, F3, N11; the advisor's C4), and for every run a
figure compares with (a twin, a practice run):
- **complete:** every log of the run ends with its `footer`, unless its header has `params.killed` true (a room the
  run kills on purpose, as PM-0001-27 does); a cut log makes the run INVALID;
- **build** (C4: plan §4.7's "measured builds never contain them", checked by the judge, not by the run script alone):
  a run that names a bite (header `bite`) must have role `bite` or `twin` (a bite run's twin runs the same bite; a bite run's `logging-off` twin may name it
  too, only as the run a twin figure compares that bite run with: PM-0006-20's planted-format bite) and
  at least one log whose `build.features` lists `bites`; in a run that names none (measured, a measured run's twin,
  clean, practice, …) no log may list `bites`. "At least one log": on L2 the bite lives in one binary (RS's room)
  while LG's bots may run the measured build. Either way round, the run is INVALID (a `bite` run naming no bite is
  never judged: it matches no bite and no part);
- **roster:** any `admit` event with `in_roster` false makes the run INVALID;
- **capability:** a `control` event that was `applied` with `cap_valid` false (session) or `peer_ok` false
  (socket), or one from a `rostered` session with `cap_valid` false, makes the run INVALID. A control-type message
  before `Join` closes that session as malformed and is counted, never INVALID.

The others apply where a mark lists them:
- **`V-S`** (ADR 0001, "Runs and validity"): both `affinity` events (`start`, `end`) say `alone`; the steal share
  of the measured seconds (`second.v.steal_permille` in RS's logs) is at most 10 ‰ (1 %) over the run; LG's clients
  sent their 30 inputs per second each within 1 % (`second.s.inputs_count`, one value per client, against
  `tick_hz`); each LG machine's CPU stayed under 80 % in every measured second (`second.v.cpu_permille` < 800 in
  every log whose `machine.role` is `LG`);
- **`PM-0006-13`** (ADR 0006's density rules): the two bracket runs' p99s lie within 5 % of each other, and LG's
  80 % rule; steal is recorded and reported, never a condition;
- **`lg-80`:** LG's 80 % rule alone;
- **`padding`** (PM-0006-14): every measured tick's `tick.v.padded_step_ns` is at least the header's
  `params.padding_target_ns`; a run whose padding fell short on any tick is INVALID (the busy-wait never ends early,
  so a shorter tick is a fault);
- **`late-zero`** (PM-0001-30): every command ran at its stamped tick, and `tick.v.late_count` sums to 0;
- **`all-ran`** (PM-0001-30): the room refused no command, and every command of the recording reached it: over every
  tick `tick.v.cmd_refused_count` sums to 0, and `tick.v.cmd_accepted_count` plus `tick.v.late_count` sums to
  `header.params.recording_commands_count`; a run that misses either, or lacks one of the four names, is INVALID;
- **`reorder`** (a mark that names reordering, ADR 0001 part 13's key): the run's measured reorder share,
  `header.params.reorder_permille` or the event `reorder`, is above 0;
- **`clean-ref`** (a mark compared with "a clean run"): its 3 clean runs' p99s lie within 2.5 % of their median;
- **`PM-0006-19`** (that row's own rule): each logging-off run's p99 lies within 1 % of the off runs' pooled p99;
- **`pre:<mark>`** (a precondition, the advisor's B8 ruling): the run must pass that mark's checks, those of its
  parts the run matches (its role aside), else those naming no parts; a failure or gap makes the run INVALID (it did
  not run what the mark measures), and a check not computable yet makes it NOT-RUN. `pre:PM-0001-2` is on the SS and
  ES parts at N = 48 of PM-0001-4 to -27 that select on the scene, and on PM-0001-10's scale steps, whose N = 24 and
  36 counts PM-0001-2 checks by GLOSSARY §3's scaling (soldiers, teams and clients with N; 15, 4 and 300 fixed);
  except PM-0001-22's never-ack part, which selects scene SS and 48 clients yet carries no precondition: its designed
  drop leaves 47 clients, which PM-0001-2's "a client on every soldier" refuses (and it changes the slot count
  `everyone_in_view` reads), so the precondition could never hold. Its runs still log PM-0001-2's series (shots,
  projectiles, vehicles, teams, portals), and U4f's report states the load each run carried (the advisor's
  condition 4 on U4; a reading of ADR 0001:1589, for the readings PR). The precondition must be a pass mark with no
  precondition of its own.
- **`ws-practice:<tolerance>`** (PM-0001-18's WebSocket part; Mustafa's WS-BAR and the 10 % tolerance, 2026-11-07; the
  advisor's rulings R4 to R8 on the docs PR): the run is INVALID unless the runs the judge reads hold its practice run
  and that run's record (§2.5) puts the numbers in force. The practice run: role `practice`, listing the mark, built
  from the same binaries (`build.binary_sha256` over its logs), with the same `scene`, `profile`,
  `params.burst_spacing_ns`, `params.ws_tcp_model` (equal to the bound's `model`), `params.config_hz` and RS's
  `machine.kernel` (each present in both runs), started (`params.started_utc`) before the run, holding the four rules
  above, with exactly the bound's `client_bursts_count` measured heal records and exactly one `ws_practice` record. A
  bite run takes the practice run of its set's measured runs that serve the mark with its layer, profile and
  `params.transport` (one build among them, and one practice run in force for them, else INVALID), so it is judged at
  its counted run's numbers. One practice run counts per build: of that build's practice runs started before the run (in
  any set, listing the mark or not), the latest counts, and with more than one only if its record has a `second_ruling`;
  a practice run started after the run never changes its verdict, and one of the build with a missing or unreadable
  `params.started_utc` makes the run INVALID (it might be the one in force). The record: its `bound` is the mark's
  `ws_bound_line` byte for byte; `m_p_ns` is the practice run's own median heal time; with s = M_p / M_m:
  - `IN TOLERANCE` needs band_low <= s <= tolerance, and the practice run's heals at most k over Y' and none over Z'
    (the moved numbers);
  - `BEYOND` needs a `chance_ruling` and s <= tolerance (a lone count or maximum failure);
  - `FAR BETTER` needs a `chance_ruling` and s < band_low;
  - `INVALID` never counts.

  f = max(1, s) for IN TOLERANCE and BEYOND, and f = 1 for FAR BETTER (the advisor's R8 (v): at the bound). The judge
  refuses any f above the tolerance. The record's moved numbers equal the judge's: the bound's times f, rounded up to
  the next millisecond, with k unmoved. Checks (c) to (e) print the class, M_p, M_m, s, the band, f, the tolerance,
  the practice run and any ruling's text beside the numbers in force. So no number is set by hand, and nothing in
  marks.json changes between the practice run and the counted run.

## 5. Bites first
Each bite of a mark needs at least one run with role `bite` whose header names that bite and lists the mark. That run
must fail at least one of the mark's checks: the checks of the parts whose `select` it matches (its role aside), or,
if it matches none, the checks that name no `parts`. A bite run that passes every such check makes the mark FAIL
("the bite did not fail: the check cannot be shown to work"). A bite with no run makes the mark NOT-RUN, naming the
bite. If no check applies to a bite run, the bite is undecided and the mark NOT-RUN. Bite runs follow the same
validity rules, apart from `min`, with the rules of the parts they match; a bite run is shown when any applicable
check fails on a run that holds its validity rules and setup checks, gaps notwithstanding. An empty comparison
(§2.3) shows no bite: a bite run whose only failing checks compared nothing did not test its bite, and is INVALID.
A bite run from a measured build is INVALID by the build rule (§4).

Moved pieces (§2.6): a moved bite is never evaluated. A bite run that matches only moved parts is not a run of this
test, so it is left out: it neither shows nor misses its bite, which then has no run. One that matches no part at all
is judged on the checks that name no `parts`, as before. A moved check shows no bite: a bite run that fails only moved
checks passed every kept one, so its bite is missed (or undecided, and the mark NOT-RUN, when no kept check applies to
that run at all).

A bite with `expect: "invalid"` and a `rule` (PM-0001-30's "the validity check itself") targets that validity rule:
it is shown only when its run is INVALID by that rule alone, every other rule holding; a run that holds the rule makes
it missed, and the mark FAIL; a run invalid by another rule makes it INVALID.

## 6. Verdicts (plan §6.1)
PASS · FAIL · INVALID (a validity rule failed: neither a pass nor a fail, ADR 0001:1497-1498) · STAND-IN (PM-0001-4
on a lighter sim) · REPORTED (no pass number) · NOT-RUN · MOVED (the mark, or a part, check or bite of it, left this
test: §2.6). Every verdict carries its detail: per part, the runs and each check's value against its threshold; a
moved mark, part, check or bite carries where it went.
