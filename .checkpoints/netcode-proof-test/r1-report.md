# R1's report: SKELETON WRITTEN 2026-11-28, BEFORE R1 RAN. NOTHING BELOW IS A RESULT.
Status: skeleton 0.1 (19:1x UTC on 11-28), notes only. R1 is Thu 3 Dec. Every `<FILL: ...>` names the file it is filled
from after the run: R1's results push to `claude/npt-results` (R1.md:294-301: `collect/`, `probe/presence.txt`,
`ds-selftest/ws_split.txt`, `bringup/facts.txt`, `s14/` whole, `s14-redact.txt`), the laptop session's records, and S14's
model side run here after R1 (R1.md:192-196). Rulings are cited by file:line, never copied (LEAN-MODE item 5). The
obligations below come from a grep for "R1's report" over R1.md, plan.md, the notes and the card, each hit read
(19:0x-19:1x UTC); a ruling another replaced is cited with what replaced it.

## 0. Owed before this report is final
- MOVED merged before it (history.md:7863; replan.md:20, :92): merged 11-26 (48efc9c5), so moved parts read MOVED.
- The probe's three stamp tests, built here after R1's run, with their marks/SERIES.md rows reworded (STAMP-HOME (a):
  history.md:7908; u6c-report.md:136-137; msg-2026-11-25.md:69-71).
- The burst setting `NPT_KC_BURSTS`, built here after R1's run (history.md:7910; the card's take-overs line); the burst
  half of S14 is judged with it (section 3).
- S14's model side, run here on the copied `s14/` folder (R1.md:192-196).
- The advisor's slack-value ruling from presence.txt's printed reads (R1.md:303-304; ADV-U8H-2, advisor-u8-head.md:172).
- The judge over R1's logs with C's -3 bite logs, part verdicts where a bite R1 does not run leaves a mark NOT-RUN
  (R1.md:345-351; u8-stopb-netcode.md:221).

## 1. What ran
- Location `<FILL: fsn1, or his Stop B pick; nbg1-plan.md>`; run commit Y `<FILL: 1ceecc32, or N>`; fill X
  `<FILL: 6e623788, or X''>`; both VMs' `npt-userdata head` showing Y (R1.md:19-20) `<FILL: bring-up prints>`.
- RS (CCX23) and LG (CPX32 in Falkenstein: his LG-TYPE of 11-28 22:51 UTC) created `<FILL: UTC>`, delete-bys
  (R1.md:130-131) `<FILL>`, deleted `<FILL: UTC>`; cost `<FILL: EUR>` against planned 0.79 and the cap 1.00
  (R1.md:127-129 at N1; prices read 2026-11-28 21:37 UTC, hz-read7.json; Tuesday's re-read hz-read-tue.json).
- Bring-up (`bringup/facts.txt`): C-U8-1's kernel, CONFIG_HZ, cpuidle driver, clocksource and THP (R1.md:228)
  `<FILL>`; C5's two refusals (R1.md:251-252) `<FILL>`; condition 4's `alone` and, if 0, the task list (R1.md:241-246)
  `<FILL>`; the dist against r1-dist.sha256 (R1.md:314-319: `DIST-DIFFERS` or not; `dist-accept` only on his typed
  word) `<FILL>`; the server binaries' SHA-256s, kept for this report (SEC-SB-5: advisor-u8-stopb.md:190-196, which
  replaced advisor-u7-brief.md:235's compare after the run) `<FILL: their file, confirmed against r1.sh bringup>`.
- Blocks against R1.md:27-44, each with its start, end and done or stopped marker: `<FILL: the session's records>`.

## 2. The marks, block by block (npt-judge's summaries in `collect/`; laptop readings rough, judged at R8: R1.md:5-6)
| Block (R1.md:27-44) | Marks or checks | Verdict and source |
|---|---|---|
| Headers | -1, -2, PM-0006-11, -16 | `<FILL: collect/>` |
| L2 probe, ImpairSocket's self-test | -3; C-U8-2, -4, -6 | `<FILL: collect/, probe/presence.txt>` |
| Calibration | load spread; -16 | `<FILL: collect/>` |
| Room starts | -16 | `<FILL: collect/>` |
| DelayStream's loaded self-test | condition 10 (C-U8-3, -5); -16 | `<FILL: ds-selftest/ws_split.txt, collect/>` |
| S14 veth and netem | TCP-FREEZE | `<FILL: s14/, model side here>` |
| Four-browser smoke, both transports | -14 (rough), -56's item 2 | `<FILL: collect/, the laptop's records>` |
| Dev certificate by hash | PM-0006-25 (rough) | `<FILL: collect/>` |
| QUIC-blocked fallback | -29 (rough) | `<FILL: collect/>` |
| Ping, laptop and PC | PM-0006-12 (a reading; decides nothing) | `<FILL: the record form's ping events>` |
| -36's home EU path | -36 (rough) | `<FILL: collect/>` |
| First bites | U6a's three room bites (R1.md:345-346) | `<FILL: collect/>` |
**The load machine's CPU** (LG-CPU, his word of 11-28 22:51 UTC: report only, no mark), from `collect/lg-cpu.txt`,
beside the Headers row (-2's every-soldier-connected check reads that room only) and beside any LG-loaded block that
reads INVALID (Headers, Calibration, DelayStream's loaded self-test): `<FILL: each block's two figures>`. The all-48
figure counts the measured seconds in which every bot gave inputs (a closed bot stays in the list at 0: load.rs:87-89,
:165; the second it closes in can still show above 0, so "all 48 connected" holds to within a second); its sec range names the first and last counted second, with gaps possible; a second in which a connected bot
gave 0 inputs is left out, which the every-second figure beside it covers; the probe block has no bots and no figure.
-1, -14 and -36 carry moved parts (replan-marks.md:213): those read MOVED, never PASS, and their kept parts are judged
(replan.md:20; replan-marks.md:205). -56's item 2 (the WebTransport draft each session negotiated) is read from the
room's log if the server records it; with no source, this report records item 2 NOT-RUN and it goes to the advisor
before -56 is judged (advisor-u7-brief.md:238-242) `<FILL>`.

## 3. The instruments (R1.md section 5; the rules stay there)
- **S14 (TCP-FREEZE):** the kernel side from `s14/` (summary.txt, INVALID-s14.txt, rerun/) and the model side here;
  stall and burst-recovery p50 and p99 against compare.py's fixed rule (R1.md:180-196) `<FILL>`. This report records
  the comparison, and the switch if netem wins, under NETEM-BAR (a) (R1.md:196-200) `<FILL>`. The burst half is judged
  with `NPT_KC_BURSTS`; without it, this report says the burst half is NOT-RUN and why, and it goes to the advisor
  before -18's WebSocket part counts (R1.md:200-202) `<FILL>`.
- **DelayStream's loaded self-test:** per direction from `ds-selftest/ws_split.txt`, the judged form and its run
  conditions at R1.md:212-220 `<FILL>`; not run if `alone` read 0 (R1.md:241-246) `<FILL>`.
- **ImpairSocket's self-test:** per direction from the probe's P1 leg (R1.md:221-227) `<FILL>`; U3D-MISS's sampling
  case side by side if it applies (plan.md:1256: n, E, -3's count above d + 1.05a, n × E / 2a) `<FILL>`.
- **-3's one-way checks on L2** read against the profile's one-way delay less half the leg header's base round trip
  (his NPT-L2-ONEWAY (a); built by Netcode Builder 2, merged here 11-27 at cb600ede; the question:
  advisor-u6c-r1.md:112-121) `<FILL: collect/>`.
- **Per probe leg, reported and never judged:** the drops' rise, the up span's excess, the rise less the excess
  (R1.md:235-237) `<FILL: probe/presence.txt>`.
- **Only if the probe's P1 drop rule trips** (his item 5 of 11-29): which machine stalled, from the logs already kept:
  RS's late release and steal per second, LG's per-second CPU, and whether the up packets came as a gap then a burst
  (the pacer catches up in a burst when it wakes late, so a stall on LG alone can also make RS's socket drop); no new
  code for it before R1 `<FILL only if it trips>`.
- **The slack-value rule:** the advisor's ruling at this report (R1.md:303-304) `<FILL>`.

## 4. Known limits (written now; each stays an open finding with its taker until it is closed)
- **The page host's connection limits** (his HOST-LIMITS (b), 11-28: history.md:8263, :8265): it sets no limit on
  connections or their waiting time. Taker: the security baseline, before the first online playtest.
- **The page host's sandbox options** (his HOST-SANDBOX (b), 11-28: history.md:8264-8265): five of its service's
  sandbox settings are not set. Taker: R8, at the latest the security baseline. The R1 reading of the unit's
  sandbox is dropped. No file the run server installs changed for either.
- **The probe's first drop reading** (his NPT-EDGE-SLIVER (a): history.md:7943): it comes just after a leg starts, not
  before; the gap is under a millisecond by reading the code, not measured; the measured window stays fully counted.
- **No hostile client** (R1.md:8-14): R1 holds no throwing or rejoining hostile client and no client restarted mid-run;
  SA-F1-1 stays open until U6d merges.
- **Laptop readings** (R1.md:5-6, LAPTOP (b)): rough, not judged; R8 judges the seven marks.
- **If the load machine is x86** (LG-TYPE (a)): the judge's Arm relief (figures.rs:351) never applies, every hash
  mismatch counts, and the "aarch64-only" reports read 0 by construction: this run gives no cross-architecture evidence
  (B6's LGT plan read, item 3).
- **If `alone` read 0** (R1.md:241-246): the blocks on the tick vCPU are not run; whether DelayStream's numbers lean on
  the tick thread is a follow-up (Stop B's message, section 3).
- **A slow load machine and DelayStream's figures** (his item 4 of 11-28, point 3, left open): whether a load machine
  slow to read its 48 WebSocket streams backs up the server's sends and moves condition 10's ws_split figures is not
  read; the block's CPU line sits beside it. Point 4 (a busy load machine and the timing figures) is answered for the
  probe only: it runs alone (r1.sh:35). Taker: R2's plan.

## 5. Stale words (named, not edited before R1; fixed after it by their own change)
- R1.md:267-275 counts MOVED and U6j as this lane's (both merged 11-26 through Builder 2, 48efc9c5).
- R1.md:322-323 says U6c's container reading of one probe leg does not exist yet; one does (u6c-r2-netcode.md:90-93).
- npt-host.service:6-8 and cloudinit.test.mjs:215 say the page host's remaining sandbox settings come at U6c's merge
  (HOST-SANDBOX (b) moved them to R8).
- LG-TYPE changed it to CPX32 (N1 a0766270): lgtype-plan.md's "Left as they are" list names the stale words left.
- load.rs:13 and :412 say "one value a playing client"; a client whose link closed stays in the list at 0
  (load.rs:87-89, :165), which LG-CPU's stretch relies on (the LG-CPU read's LC-7).

## 6. Open findings
PR #40's closing list, with their takers `<FILL: read at the report>`.

## Decisions needed
`<FILL after the run>`

## For Mustafa
`<FILL after the run>`
