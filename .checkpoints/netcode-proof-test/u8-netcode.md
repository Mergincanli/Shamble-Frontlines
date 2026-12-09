# U8: the netcode-architect's review of the run script (spikes/netcode-proof-run/ at 3bbf2a15)

Reviewer: netcode-architect. Read-only; this file is my only write. Effort: xhigh. Started 2026-12-09.
Main folder's spikes/netcode-proof-run/ checked equal to 3bbf2a15 (`git diff --stat 3bbf2a15 -- spikes/netcode-proof-run/`
empty; HEAD 1ee935b8 is checkpoint-only). u8-security.md not read (independence).

## Plan (blocks, in order)
1. Read the plan's U8 brief, rulings R1-R61, fetch and row 0 rulings, his decisions (1a 2a 3b 4a, 5a). DONE.
2. Read README.md (his steps and times).
3. Read r1-run.ps1 outside :52-105 in chunks; data/commands.json, replay.json, d1.json as needed.
4. Own pass: what the run must prove; what makes results wrong; timing vs his windows; restart and failure paths;
   collect and compare. Findings written as found.
5. The brief's list, as questions.
6. tools/check-results.mjs, tools/gen-data.mjs, tests/ (what they prove, what they miss).
7. The added question (row 21 one-file-per-connection cost).
8. Summary, Not verified.

## Notes (as read)
- Blocks 1-8 done (plan U8 brief, rulings, history 1a 2a 3b 4a / 5a, README, script, data, tools, tests).
- Candidate (to verify against Invoke-RunMode): a restart re-runs rows 8-11 and 13 on LG, so (a) a restart after he
  deleted LG on "LG is free" stops at row 8 (x8) and collect never runs; (b) a restart during a counted LG block puts
  SSH sessions, sudo reads and a GitHub fetch on LG inside its measured window.
- Candidate: Request-StayAwake asks ES_CONTINUOUS|ES_SYSTEM_REQUIRED (0x80000001) only; on a Modern Standby laptop the
  display's idle-off may still suspend the process (from memory, not verified). A sleeping laptop misses 14a/16a and
  loses the counted run (no machine kept late).
- Candidate: row 17 keeps only lines starting `Packets:` / `Approximate round trip times`: a non-English Windows
  keeps none, silently (laptop-ping.txt with only its header line).
- Checked r1.sh at d17acc97: bites open RS rooms only (no LG); chain-status prints `%-12s %s` lines then `ls *.ended`;
  `chain` returns at once (setsid nohup ... &); deadline_ok uses `date -d "$(uptime -s)"` on RS (zone-consistent).
- Script read whole (outside :52-105). Invoke-RunSteps (:2245-2301) runs rows 0-13 on every start, rows 8-11 and 13
  on LG included: candidate 1 confirmed in code.
- Checked: frozen rs.yaml:2 and lg.yaml:2 each hold one non-ASCII character, the section sign (UTF-8 C2 A7), in their
  comment line 2 (`plan.md §10.5`). npt-userdata prints the stored user data byte for byte (npt-userdata at d17acc97:
  `exec /usr/bin/cat /var/lib/cloud/instance/user-data.txt`). The script sets no [Console]::OutputEncoding (grep:
  no OutputEncoding, chcp or 65001 anywhere outside the generated block).
- Scratch demo (pwsh 7.7, scratchpad u8net, nothing in the repo): a native program printing C2 A7, decoded under
  [Console]::OutputEncoding 437 and 850, comes back as UTF-8 E2-94-AC-C2-BA (two characters), under 857 as
  E2-94-AC-C4-9F; under 65001 as C2-A7. The replay transcript carries the user data as a decoded string
  (`§` in data/replay.json), so no walk can see it.

## Findings

### NET-U8-1 (High): rows 6 and 9 stop on a correctly built RS and LG, on a laptop whose console is not UTF-8
- **Where:** r1-run.ps1:1072 (row 6's compare), :1181 (row 9's), with Invoke-Native :204-222 (no decoding set) and
  the top level :15-27 (no [Console]::OutputEncoding); the frozen cause rs.yaml:2 and lg.yaml:2 (`§`, UTF-8 C2 A7).
- **What goes wrong:** Windows PowerShell decodes a native program's stdout with [Console]::OutputEncoding, which on
  a default Windows is the OEM code page (437 in English, 850 Western Europe, 857 Turkish; 65001 only with the
  "Beta: Use Unicode UTF-8" option). npt-userdata prints the stored user data byte for byte, so line 2's `§` reaches
  the script as two OEM characters. Get-NormalizedSha256 then hashes different bytes from frozen rs.yaml's, row 6
  stops with "RS was not built from the pinned cloud config or code", and the day is lost on a VM that was built
  right. Row 9 would do the same for LG. Nothing before the run day can show it: preflight contacts no machine, PF8
  and PF9 pass ASCII only, and the replay's stand-in returns already-decoded strings (data/replay.json holds the line
  with `§`). The decoding rule itself is from memory (Microsoft documents [Console]::OutputEncoding as the
  encoding PowerShell uses to read native output; not fetched here), confirmed by mechanism under pwsh 7.7 in
  scratch: C2 A7 decoded as 437 or 850 becomes E2 94 AC C2 BA. How sure: high that the bytes differ on a default
  Windows; medium-high that 5.1 behaves as 7.7 does here.
- **Fix:** at the top level, right after N9's environment and before the first native call, set
  `[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)` (and put the old value back in a `finally`
  around the mode switch, since `-File` shares his window's console). Every remote output is UTF-8 from RS and LG;
  ssh-keygen, curl and node print ASCII; ping.exe and whoami.exe print OEM text, of which the script reads only ASCII
  (the SID; the ping lines, see NET-U8-4). Add one preflight check that proves it on his 5.1 on the preflight day:
  node.exe printing `§` (laptop arguments, so N30 does not apply) through Invoke-Native must come back as the one
  character U+00A7. A test: a stand-in for Invoke-Native that decodes C2 A7 under 437 must fail row 6 today and pass
  with the line set (the stand-in can call [System.Text.Encoding]::GetEncoding(437) under 7.7, as the demo did).

### NET-U8-2 (Medium): a restart goes back to LG at rows 8-11 and 13, so it fails once LG is gone and pokes LG mid-block
- **Where:** r1-run.ps1:2247-2265 (Invoke-RunSteps runs rows 0-13 on every start); :1131-1138 (row 8), :1167-1189
  (row 9), :1273-1291 (row 10, its loadkey on LG), :1295-1299 (row 11, a GitHub fetch from LG), :1365-1371 (row 13,
  LG's btime); README.md:179-181 (step 12's restart) against :186-189 (step 13: LG at once on "LG is free").
- **What goes wrong:** every start, a restart included, repeats LG's checks before it reads RS's state. (a) Once he
  has deleted LG (on "LG is free", or by his L + 3 h 55 min rule), a restart stops at row 8 ("LG cannot be reached
  through RS. Delete LG, then RS."), so collect never runs and the counted results RS holds are lost, although the
  rest of the run needs RS only (rows 16-25 never touch LG; the bites open RS rooms only: r1.sh:753-765 at d17acc97).
  The README invites this order: step 12 tells him to start again after a closed window or a lost connection, with no
  word about LG. (b) A restart while a counted LG block runs (headers, probe -a2, calibrate, ds-selftest) puts SSH
  sessions, sudo reads, an `npt-ctl loadkey` rewrite and an HTTPS fetch to github.com on LG inside that block's
  measured window; the probe's rate and the load's per-second figures are what LG measures. No test walks a restart
  with LG unreachable. How sure: certain for (a) from the code; (b)'s effect on any mark is unmeasured.
- **Fix:** when the pair's journal already holds `sent run 16 #2` (row 16 in context C), skip rows 8, 9, 10, 11 and
  13 with one printed line each (row 1a stays: it runs before row 2 opens the journal and needs only Hetzner's page;
  row 7 needs only vms.txt's LG address) ("LG's checks passed in an earlier start; LG is not contacted again"): they passed
  in that earlier start of the same pair (R30's journal is per RS key), and after row 16's send nothing needs E (16a
  is behind; 18a and the live limits name D only). Row 17's ping and "LG is free" then run only if no earlier start
  journalled them: journal `done run 17b` when it prints. A walk: a restart in context C with every LG call failing
  reaches Done. README step 12 adds: "If you have already deleted LG, start the run again all the same: it no longer
  needs LG once the server chain has started."

### NET-U8-3 (Medium, from memory): the stay-awake request may not hold a Modern Standby laptop awake
- **Where:** r1-run.ps1:797-801 (Request-StayAwake: SetThreadExecutionState 0x80000001, ES_CONTINUOUS |
  ES_SYSTEM_REQUIRED); PF11 (:2573-2575) passes on any non-zero return; README.md:107 ("The script keeps it awake").
- **What goes wrong:** the counted run depends on the laptop staying awake for about three hours: every send (the
  trial, `chain server`, the bites, collect) and every gate is the laptop's. A sleeping laptop starts nothing; on
  waking it meets 14a or 16a past their bounds and takes M1 or M2, so the day's counted results are lost (no machine
  is kept late). ES_SYSTEM_REQUIRED resets the idle sleep timer, but from memory it does not stop the display's idle
  timeout, and on a Modern Standby (S0 low-power idle) laptop the display going off is what enters standby, where
  desktop processes are suspended. PF11's non-zero return proves only that Windows took the request. Not verified:
  how his laptop behaves (`powercfg /a` names S0 Low Power Idle on such a laptop; `powercfg /requests` shows the
  request while the script holds it).
- **Fix:** ask for ES_CONTINUOUS | ES_SYSTEM_REQUIRED | ES_DISPLAY_REQUIRED (0x80000003), so the display stays on
  and idle cannot enter standby; README step 12 adds "The screen stays on while the run goes; leave it so." Cheap,
  and it changes no rule. Also name in "Not verified" for his preflight what PF11 cannot show.

### NET-U8-4 (Medium): row 17 keeps no ping line on a Windows that is not in English
- **Where:** r1-run.ps1:1753-1760 (keeps lines starting `Packets:` and `Approximate round trip times`, ordinal).
- **What goes wrong:** ping.exe's statistics lines are localized (Dutch "Pakketten: verzonden = ...", German
  "Pakete: Gesendet = ...", Turkish likewise; from memory). On such a Windows the script keeps none, writes
  laptop-ping.txt with its header line only, and names nothing in summary.txt, so W9's laptop half is lost silently
  and nobody can tell a lost ping from a ping that printed nothing. No stop, so the day goes on; the loss is one
  reported figure (operations.md:6: no pass number). His Windows language is not on record in history.md (grep: no
  hit).
- **Fix:** keep ping's last four non-empty lines as printed (its statistics block has the same four-line shape in
  every language: the "statistics for <LG>" line, the packets line, the round-trip header, the min/max/avg line),
  with any non-ASCII character written as `?`, so the file stays ASCII under NET-U8-1's UTF-8 decoding of OEM text;
  and if fewer than four lines come back, name "laptop ping: no statistics lines" in summary.txt. LG's address in the
  first line passes row 23 (`--vms`).

### NET-U8-5 (Low): PF9 cannot see a split argument on 5.1
- **Where:** r1-run.ps1:2523-2524.
- **What goes wrong:** Windows PowerShell 5.1's ConvertFrom-Json writes a JSON array as one object (7.0 added
  -NoEnumerate to keep that behaviour; from memory). So `@(ConvertFrom-Json ...)` holds one element, the array, its
  Count is 1, and `[string]$got[0]` joins the arguments with spaces: a command that reached node split at a space
  reads equal to the command. Shown in scratch under 7.7 with -NoEnumerate standing in for 5.1 (pf9-demo.ps1):
  `["set -euo","pipefail; cd OUT"]` gives count 1, the joined text, and PF9's `$bad` False. The 7.7 tests enumerate,
  so they cannot see it. A real split is unlikely (5.1 quotes an argument that holds a space), so PF9 still catches
  a changed character; it does not prove "one argument each" on the host it runs on.
- **Fix:** unwrap one level when the single element is itself an array (`if ($got.Count -eq 1 -and $got[0] -is
  [System.Array]) { $got = @($got[0]) }`) before the count, or match the raw line against `^\["(?:[^"\\]|\\.)*"\]$`;
  a test with a stand-in that returns two arguments must fail PF9 under both behaviours.

### NET-U8-6 (Low): the 30-second polls put about 360 SSH sessions on RS inside the counted chain's measured blocks
- **Where:** r1-run.ps1:1697-1700 (row 16's poll: a 16r read and a chain-status call each 30 s, for about 90 min),
  :1543-1545 (14r every 30 s through the trial), :1874-1876 (19r).
- **What goes wrong:** the frozen design had nothing touch RS while the chain ran (r1.sh:8-10 at d17acc97: "while
  Mustafa is away the laptop runs nothing"). Now RS forks sshd, a PAM session, bash and two pgrep scans of /proc
  four times a minute through headers, the counted probe (-a2), ds-selftest and S14. The tick vCPU is kept alone by
  `npt-ctl cpus`, but the probe and S14 run on the housekeeping vCPUs those sessions share (r1.sh:866 names the
  probe's). No mark is known to move by it; it is an unmeasured load the plan never counted. The trial runs under the
  same 30 s polls, so a P1 trip it causes would show there first and cost the day, with no line saying the polls ran.
- **Fix:** while a read answers `live`, poll every 2 minutes (16r with chain-status, 19r), keeping 30 s only for
  could-not-read retries; every limit stays as ruled, and the latest gate (18a at D - 0:30) loses at most 2 minutes
  of reaction time against its 7-minute margin. Name the cadence in summary.txt ("RS read every <n> s during the
  chain") so R1's report can weigh the probe's P1 lines against it. A follow-up, below the fix bar.

### NET-U8-7 (Low): README step 12's restart words fit a closed window, not a sleeping laptop; step 11 has no wait
- **Where:** README.md:179-181 and :166-168.
- **What goes wrong:** (a) after a sleep the first window is still alive and goes on by itself when the laptop wakes;
  a second start then meets N14's lock (row 0: "another start of the script is running"). (b) "It asks the two
  questions of steps 10 and 11 again" holds by code (Invoke-RunSteps runs rows 1a and 2 on every start), but no test
  asserts it: the resumed walks seed a journal and type both answers, and nothing checks both prompts were asked.
  (c) The console's "npt RS host keys" line is written by firstboot, which cloud-init runs after its package update
  and install (rs.yaml:9-12, :116-120, runcmd at :237-238): a quick start can reach step 11 before the line shows,
  and step 11 says nothing about waiting, while a wrong group stops the day. (d) NET-U8-2's LG case.
- **Fix:** step 12: "If the laptop slept, wake it: the run goes on in its own window. Start it again only if that
  window closed." Step 11: "If the console does not show that line yet, wait a minute and press Enter in the console;
  you have 15 minutes from RS's start." A resume walk asserts both `typed:` calls in its call list.

### NET-U8-8 (Low, from memory): row 8's jump may not receive the run's config path when the clone path holds a space
- **Where:** r1-run.ps1:903-911 (`ProxyJump npt-rs`, every call with `-F <clone>\.gate\npt-run-ssh\config`);
  PF10 (:2536-2569) can show only `ssh -G`'s resolved options, as N18 says.
- **What goes wrong:** OpenSSH builds ProxyJump's command as `ssh ... -F <config> -W '[%h]:%p' <jump>` with the
  config path written in unquoted (from memory of ssh.c; Win32-OpenSSH's build of it is not read here). If his clone
  path holds a space (it sits under his user folder; its name is redacted in history.md:9440), the jump's ssh gets a
  broken `-F`, cannot resolve `npt-rs`, and row 8 stops with "LG cannot be reached through RS": a lost day that the
  preflight cannot see. N18 already names the jump as unverified until row 8; the space is the cheap part to check.
- **Fix:** PF3, which already measures the clone path (R56), also fails a clone path holding a space, with its own
  text ("The clone's folder path holds a space; the run's SSH jump needs one without. Tell me; no machine was
  touched."). Better proof, if the main session wants it: one PF10 call `ssh -F <cfg> -v -E <log> npt-lg true` with
  the sample config's npt-rs at 127.0.0.1, then read the log's "Executing proxy command" line for the `-F` path.

### NET-U8-9 (Low): row 19a and row 20 give up after 5 minutes although RS's results sit ready and D is far
- **Where:** r1-run.ps1:1839 (19a's 14r read, deadline now + 5 min, then `x19a-cnr`), :1905-1912 (row 20's 5 min,
  then `x20-cnr`); R23's "5 minutes where the row says the script's own", R44.
- **What goes wrong:** both stops say "RS's results are then lost". On the latest on-time path the chain ends near
  D - 0:24 and nothing runs on RS; a home-network outage of a little over 5 minutes at that moment (a router restart)
  loses the counted run while he is away, though the polls before it (16r until D - 0:20, 19r until D - 0:03) would
  have ridden out the same outage. How likely: low; the cost when it happens: the whole counted run.
- **Fix (a ruling's, since R23 and R44 set the 5 minutes):** 19a's could-not-read is retried until D - 0:20 (collect
  can still start and end by D - 0:03 on its 15-minute figure, R31's margin kept); row 20's until D - 0:03, the same
  limit as 19r's. No text changes. A follow-up unless the main session wants it with NET-U8-1's pass.

## Answers to the brief's list (as questions)
- **The marker reads and the decision table in A, B and C:** each row recomputes its context from the pair's journal on
  every loop (Get-StepContext, :1232-1235), B after this start's own send, C from an earlier start's; each entry's
  action is mapped by Get-ActionKind (:1193-1223), and any action it does not know throws (x-unexpected), never a
  silent pass. The deadlines match `reads.limits`: 12r 10 min from the anchor (:1330-1333), 14r 25 + 5 (:1528,
  :1572), 16r D - 0:20 (:1678), 18r 15 min capped at D - 0:20 (:1785-1786), 19r D - 0:03 (:1858). Could-not-read is
  retried inside the cell's own limit (Invoke-MarkerRead :438-445), so the long polls ride out an outage; the 5-minute
  cells are the exception (NET-U8-9). No fault found in the table's use.
- **The gates and limits (C4, R31; D-only against E):** 14a and 16a check both D and E, 18a D only (:1432-1440), each
  right before its send, after any wait (R12). The limits naming D only are sound against E: after row 16's send
  nothing loads LG but the chain's LG blocks, which r1.sh starts only before LG's guard (lg-boot + 4 h - 20 min =
  E - 0:15: r1.sh:75-86); ds-selftest then ends by about E - 0:07 and "LG is free" by about E - 0:05, inside his
  L + 3 h 55 min. On R1's figures: build T0 + 0:36, trial to about T0 + 1:12, chain to about T0 + 2:44, Done near
  T0 + 3:00, against his return at L + 3 h 30 min (about T0 + 3:25). At the latest gates (trial at T0 + 1:25, chain at
  T0 + 1:55) the chain ends near T0 + 3:27, 18a misses by about two minutes (M3), collect ends near T0 + 3:42 and
  Done near T0 + 3:47, inside S + 3 h 55 min. S14's same-day re-run fits only for a chain started by about T0 + 1:04
  (r1.sh:742-747: the first run must end by T0 + 2:34) and then ends by about T0 + 3:22, before 18a's bound.
- **The short path (R41):** as ruled: Stop-RunStep's -ShortPath on every stop from row 12's send to row 16's call
  (x16-cnr included, per "hand-back 3 set 1"), Test-ShortPathStop for x16-limit, x18-limit, x19, x19a; the first
  stop's text is printed after the short path's own (R45: Invoke-RunMode :3088-3102). Sound.
- **The copies (R48, R49):** both hosts carry ServerAliveInterval 15 and ServerAliveCountMax 4 (:908), so a stalled
  ssh or scp ends within about a minute; R49's one budget is per start, set at row 21's first failure (:1990-1991),
  and Copy-Checked retries the same copy, never moving on, so the budget cannot multiply. Sound. The residual R48
  names (a live connection whose far side hangs) stays.
- **M1-M3 and collect:** M1 and M2 stop with -ShortPath (:1467), M3 prints and goes on to 19a (:1463-1465); collect's
  `ended` is R13's whole-line rule, R14's re-run only with `run-collect-2.out absent`, `any-block: none` and now at
  most D - 0:20 (:1879). The counted probe's names all pass R9's allow-list: keep and lg_keep write super-02-a2*,
  room-02-a2-<leg>*, load-02-a2.log and .jsonl (with save_log's .raw and .empty), stat-*, exit, presence,
  INVALID-presence, cut.txt (r1.sh:406-452, :567-594 at d17acc97). Sound.
- **The clock check (R32-R34):** F is the laptop's UTC epoch read right after the call less RS's `date +%s` (:976-987),
  journalled before the check (:992), |F| > 60 s stops with the right form and m rounded up (:994-999); row 5 judges
  the first confirmation at its true time with that start's F (:1050-1059). Sound. The call's own latency biases F
  up by about a second, inside the 60 s. Not covered: RS's own clock wrong (then F accuses a right laptop and
  `x3-clock` repeats after every Sync now); Hetzner's VMs keep time, so a Not-verified line only.
- **The per-pair folders (R30, R47):** the journal and the run folder are named by RS's confirmed key, both resolved at
  row 2 before any write (:956-961, :1240-1262); Save-RunOutput refuses a write before it (:733); the replay writes
  only under npt-replay\<start id> (R51). Sound.
- **The replay's fidelity (82 walks):** run-rows.test.mjs:1769-1810 decodes the transcript back into the same walks
  and asserts each replayed end equals its run-rows twin (exit, last row, every screen line, reached entries, rows
  done, raw files). So PF12 on his 5.1 proves the script's own logic on his host's language rules. It cannot prove
  the host's I/O: the stand-ins replace exactly Invoke-Native, the signatures, the firewall, his typing and the clock,
  so native decoding (NET-U8-1), real ssh-keygen, scp and ping output, and ProxyJump (NET-U8-8) meet their first real
  test on the run day.
- **Row 7 and another noble build:** a real residual, named as R29 accepted it. Two more ways to the same stop, not
  named there: firstboot's `unattended-upgrade` (rs.yaml:133-134) can move openssh-server or nftables to a newer
  noble-security build before row 7 runs, and any other table in the root ruleset (an iptables-nft user) prints
  beside `inet npt`. Each stops at row 7 with the output saved (N27): a lost day, never a wrong result. No change.
- **Row 17 on a Windows not in English:** NET-U8-4.
- **U3's 5.1 list:** native stderr under 'Stop' is proven on his host by PF8 (both a passing and a failing call
  through the same wrapper); 5.1's parser and its language rules by PF12's 82 walks; ConvertFrom-Json: the embedded
  data are objects (no array at the top), and the one place an array is parsed is PF9 (NET-U8-5); argument passing by
  PF9 (with NET-U8-5's hole); the code page: the reads are ASCII, but rows 6 and 9's user data are not (NET-U8-1).
- **Step 12's restart paragraph:** "asks the two questions again" is true by code and untested; the sleep case and the
  LG case are wrong for him as worded (NET-U8-7, NET-U8-2). Its times are as sourced (C1's L + 3 h 30 min; R5's
  3 h 55 min; the printed return time E - 0:30 at :1399).
- **Not a finding:** README step 10 lacks the words of "Ruling: a row 0 stop on the run day", which landed at
  8e046294 (12:11 UTC), after 3bbf2a15 (12:03 UTC): for the fix pass.

## The added question: row 21 with one SSH connection per file, each to a fixed full local path
- **Files.** Today row 21 makes 9 connections on the normal path (r1.tar.gz; `collect/` and `s14/` by `scp -r`;
  presence.txt, ws_split.txt, facts.txt; trial.tar.gz; the two TRIAL files). One per file makes **22** on a clean
  on-time run: r1.tar.gz 1; collect/ 4 (judge.txt, verdicts.json, lg-cpu.txt, tarball.sha256: r1.sh:802-847);
  probe/presence.txt, ds-selftest/ws_split.txt, bringup/facts.txt 3; s14/ 11 (npt-s14's kernel.txt and three
  runs of server-, bursts- and client-run<N>.json, npt-s14:53-78, plus r1.sh's summary.txt, r1.sh:726-733);
  trial.tar.gz 1; TRIAL files 2. **Up to 53** when npt-judge's whole-tree read fails (collect adds split.txt and a
  verdicts-<b>.json and judge-<b>.txt per block folder: 9 folders, 18 files) and S14 is VOID or INVALID with its
  same-day re-run (INVALID-s14.txt and rerun/'s 11 files). The short path's 5 copies are one file each already.
- **Time per connection.** About 0.3 to 1 s on a working link, not measured (no ssh timing is on record: grep of the
  checkpoint folder). Basis: SSH needs about 7-8 round trips before data (TCP, version exchange, key exchange, the
  user-auth service, the public-key query and the signed request, channel open and exec or subsystem; RFC 4253,
  4252 and 4254's message order, from memory), at an assumed 15-30 ms laptop-to-Falkenstein RTT (row 17 would
  measure it), plus ssh.exe's start on Windows and sshd's per-connection fork and PAM session on Ubuntu. Every
  file but the two tarballs is kilobytes to about 1 MB (S14's JSON: 28,500 numbers a field, probe.py:15, :97,
  :139), so transfer adds little. Cost against today: 13 more connections, about 4-13 s; at 53 files, 44 more,
  about 13-44 s.
- **Against R49's one budget.** The budget counts only from row 21's first failure (:1990), so a healthy per-file
  copy spends none of it. When RS is gone (deleted by his README time), the first failing file starts the budget and
  Copy-Checked retries that same file: each try is ConnectTimeout's 10 s plus the 30 s wait, about 7 tries, then row
  21's text at about 5 min 10 s, whatever the file count. Under R48 a copy that stalls mid-way ends within about
  60 s (15 s x 4), so a stalled try costs about 90 s with its wait: the budget holds 3 such stalls. The file count
  does matter on a flaky link: expected failures grow with the connection count (n x p), and 53 connections at a
  10 % blip rate give about 5 failures, up to 7.5 min of stalls, past the 5 minutes, where today's 9 give about 1.
- **Does it fit:** yes on a healthy link: R31's boundary walk ends rows 20-21 near D - 0:06, and 13-44 s more keeps
  them before S + 3 h 55 min (about D - 0:01). It roughly multiplies row 21's exposure to a flaky link by 2.5 to 6
  against an unchanged budget. Two costs beyond time: each remote and local path then comes from row 20's lines, so
  each needs a strict pattern before use (no `..`, no drive letter, no shell character: in the legacy SCP protocol,
  which Windows' OpenSSH 8.x still uses by default, from memory, the remote path goes through RS's shell); and "fixed"
  paths can only be fixed for collect's and S14's normal file sets, since a split judge read or an S14 re-run adds
  names, so a fixed list would have to name every variant or miss files. The folder copy has neither cost.

## Summary
- 9 findings: 0 Critical, 1 High, 3 Medium, 5 Low.
- High: NET-U8-1, rows 6 and 9 hash the VMs' user data as decoded through the laptop's OEM code page; frozen
  rs.yaml:2 and lg.yaml:2 hold `§`, so a correctly built RS stops at row 6 on any Windows whose console is not UTF-8,
  and nothing before the run day can show it. One line at the top (UTF-8 [Console]::OutputEncoding) and one preflight
  check fix it.
- Medium: NET-U8-2 (a restart needs LG again: fails once LG is deleted, pokes LG mid-block); NET-U8-3 (stay-awake may
  not hold a Modern Standby laptop; from memory); NET-U8-4 (row 17 keeps nothing on a non-English Windows).
- Low: NET-U8-5 (PF9 blind to a split argument on 5.1), NET-U8-6 (30 s polls on RS during measured blocks),
  NET-U8-7 (README steps 11 and 12 wording), NET-U8-8 (ProxyJump's -F with a space in the clone path; from memory),
  NET-U8-9 (19a and row 20 give up after 5 minutes).
- Sound as built: the decision table's use in A, B and C, the gates and limits against D and E, the short path, R48
  and R49, M1-M3, collect and R9's allow-list against the counted probe's real names, the clock check, the per-pair
  folders, and the replay's logic fidelity (each of the 82 walks asserted equal to its twin).

## Not verified (and how to check)
- That Windows PowerShell 5.1 decodes native stdout with [Console]::OutputEncoding exactly as pwsh 7.7 did in scratch
  (NET-U8-1): on his laptop, `[Console]::OutputEncoding.CodePage`, then the proposed preflight check (node printing
  U+00A7 through Invoke-Native).
- That Hetzner's console stores the pasted `§` as UTF-8 bytes: the first real row 6 (with NET-U8-1's fix) shows it;
  rs-userdata.txt is saved on a mismatch (N27).
- 5.1's ConvertFrom-Json writing an array as one object (NET-U8-5), and the intrinsic `.Count` under StrictMode Latest:
  PF12's 82 walks on his 5.1 meet the second; the first needs PF9's fixed test.
- Modern Standby and ES_SYSTEM_REQUIRED (NET-U8-3): `powercfg /a` and `powercfg /requests` on his laptop.
- ping.exe's localized lines (NET-U8-4): his Windows display language, or one `ping.exe -n 1 127.0.0.1` on his laptop.
- ProxyJump's `-F` quoting in Win32-OpenSSH (NET-U8-8): `ssh -v -E <log>` offline, as named in its fix.
- Per-connection SSH time and his laptop-to-Falkenstein RTT (the added question): row 17's ping, or the journal's
  sent/done stamps of row 3's two calls on the run day.
- r1.tar.gz's size and the copy's wall time; collect's real duration against its 15-minute figure; the chain's real
  block times against R1's figures (C4's margins rest on them).
- Whether Ubuntu 24.04's logind keeps the detached r1.sh processes when the SSH sessions close (KillUserProcesses=no,
  from memory; r1.sh's `chain` already relies on it).
- Nothing was run in the main folder; the two scratch demos (pwsh 7.7) are in the session scratchpad's u8net folder.

## Where I stopped (2026-12-09, the coordinator's 97 % usage stop)
- **Fully written:** NET-U8-1 to NET-U8-9, the answers to the brief's list, the added question's answer, the summary
  and "Not verified". Severity counts as written: 0 Critical, 1 High, 3 Medium, 5 Low (to be redone: see below).
- **In the middle of:** the revision pass after the advisor's read. Done so far: commands.json's `reads.decide` for
  13r, 18r, 19r and 14r at row 19a dumped per context; they match R23 with R31 (19r live until D - 0:03) and R36
  (18r could-not-read prints x18-cnr and goes on; no stop).
- **Still open (on resume):**
  1. NET-U8-3: move to "Not verified" or make it Low (its hinge is recall; the README already asks plugged in, lid
     open); then recount (likely 0 Critical, 1 High, 2 Medium, 6 Low).
  2. Wording fixes: NET-U8-6 (the frozen design ran the browser legs beside S14: narrow the claim to headers, the
     counted probe, calibrate and ds-selftest); NET-U8-2 (row 17's ping touches LG inside row 16's poll; its fix
     skips kept checks, so it needs a ruling, not a builder edit); NET-U8-7 (c) tag the cloud-init order "from memory".
  3. Coverage: say plainly what was read, not run: gen-data.mjs only skimmed (read :897-1069 and :1736-1803 on
     resume), data/d1.json not opened, data/replay.json only grepped, most of tests/ unread, no test run; reword
     "Sound as built" to "read, not run".
  4. The added question: ground "collect 4, s14 11" in the on-time walk's scp `tree` replies in data/replay.json and
     say which count I trust if they differ.
  5. The hand-back line for NET-U8-1 names its hinge: 5.1's decoding rule is from memory; the mechanism was shown
     under pwsh 7.7 with the encoding forced.
