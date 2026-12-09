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
- Blocks 1-8 done, resumed after the 97 % usage stop; what was read in full and what only in part is in "Not
  verified" (tools and tests only in part).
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
- **Where:** r1-run.ps1:1072 (row 6's compare), :1181 (row 9's), with Invoke-Native :204-222 (`$out = & $exe
  @Arguments`, no decoding set) and the top level :15-27 (no [Console]::OutputEncoding anywhere outside the generated
  block); the frozen cause: rs.yaml:2 and lg.yaml:2 each hold one `§` (UTF-8 C2 A7) in a comment, and npt-userdata
  prints the stored user data byte for byte (`exec /usr/bin/cat /var/lib/cloud/instance/user-data.txt`).
- **The Windows rule it relies on, exactly:** (1) when PowerShell captures a native program's stdout (`$out = & exe`),
  it turns the bytes into strings with the encoding in [Console]::OutputEncoding; (2) on Windows that property is the
  console's output code page, which by default is the system's OEM code page (437 in US English, 850 in Western
  Europe, 857 in Turkish) and is 65001 (UTF-8) only when the "Beta: Use Unicode UTF-8 for worldwide language support"
  option is on or something in that console set it (`chcp 65001`); (3) Windows' OpenSSH writes the remote bytes to
  its stdout pipe unchanged (it converts only when it writes to a console).
- **How sure:** (1) and (2) high: from memory of Microsoft's PowerShell documentation (about_Character_Encoding) and of
  the well-known garbled-UTF-8 behaviour of 5.1 with native programs; not read here (no web), and not run on 5.1.
  (3) medium-high, from memory. What was shown: under pwsh 7.7 in scratch, the same mechanism with the encoding
  forced (a native program printing C2 A7 comes back as UTF-8 E2-94-AC-C2-BA under 437 and 850, E2-94-AC-C4-9F under
  857, and as C2-A7 under 65001, this container's default). It cannot be shown here without forcing: Linux pwsh
  defaults to UTF-8 and Linux has no OEM code page. So the 5.1 default goes under "Not verified", with his check.
- **What goes wrong if the rule holds:** row 6 hashes the user data as decoded through the OEM page, so `§` becomes
  two characters, Get-NormalizedSha256 differs from frozen rs.yaml's, and row 6 stops with "RS was not built from the
  pinned cloud config or code" on a VM that was built right: the run day ends there, at every try, until the script
  changes. Row 9 would do the same for LG. Nothing before the run day shows it: preflight contacts no machine, PF8 and
  PF9 pass ASCII only, and the replay's stand-in returns already-decoded strings (data/replay.json holds the line
  with `\u00a7`), so its 82 walks pass.
- **The smallest fix that holds whichever way the rule turns out:** make the two user-data reads ASCII on the wire.
  Rows 6 #1 and 9 #5 become `sudo -n /usr/local/sbin/npt-userdata | base64 -w 0` (no double quote, no backslash: N30
  holds); the script decodes the one line with [System.Convert]::FromBase64String and a strict UTF-8 decoder, then
  normalizes and hashes as today, and N27 saves the decoded text (or the line itself if it does not decode). Every
  Windows code page and UTF-8 read ASCII the same, so the compare no longer depends on any decoding rule, and the full
  byte compare is kept. It changes two remote commands, so it needs a ruling and a re-recorded fixture (the replay's
  two replies become base64 lines). Smaller but rule-dependent: one top-level line,
  `[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)`, put back in a `finally` (it fixes the bug
  only if rule (1) holds as stated). Either way, add one preflight check that shows the truth on his 5.1 on the
  preflight day: node.exe printing U+00A7 (laptop arguments, so N30 does not apply) through Invoke-Native must come
  back as that one character; if it does with no fix, this finding is moot.

### NET-U8-2 (Medium): a restart goes back to LG at rows 8-11 and 13, so it fails once LG is gone and pokes LG mid-block
- **Where:** r1-run.ps1:2247-2265 (Invoke-RunSteps runs rows 0-13 on every start); :1131-1138 (row 8), :1167-1189
  (row 9), :1273-1291 (row 10, its loadkey on LG), :1295-1299 (row 11, a GitHub fetch from LG), :1365-1371 (row 13,
  LG's btime); README.md:179-181 (step 12's restart) against :186-189 (step 13: LG at once on "LG is free").
- **What goes wrong:** every start, a restart included, repeats LG's checks before it reads RS's state. (a) Once he
  has deleted LG (on "LG is free", or by his L + 3 h 55 min rule), a restart stops at row 8 ("LG cannot be reached
  through RS. Delete LG, then RS."), so collect never runs and the counted results RS holds are lost, although the
  rest of the run needs RS only: after row 16's send the one laptop call to LG is row 17's ping, which runs inside
  row 16's poll and never stops the run (:1717-1761), and the bites open RS rooms only (r1.sh:753-765 at d17acc97).
  The README invites this order: step 12 tells him to start again after a closed window or a lost connection, with no
  word about LG. (b) A restart while a counted LG block runs (headers, probe -a2, calibrate, ds-selftest) puts SSH
  sessions, sudo reads, an `npt-ctl loadkey` rewrite and an HTTPS fetch to github.com on LG inside that block's
  measured window; the probe's rate and the load's per-second figures are what LG measures. No test walks a restart
  with LG unreachable. How sure: certain for (a) from the code; (b)'s effect on any mark is unmeasured.
- **Fix (a ruling's, not a builder edit: it skips kept checks, rows B10-B14's, on a restart):** when the pair's
  journal already holds `sent run 16 #2` (row 16 in context C), skip rows 8, 9, 10, 11 and
  13 with one printed line each (row 1a stays: it runs before row 2 opens the journal and needs only Hetzner's page;
  row 7 needs only vms.txt's LG address) ("LG's checks passed in an earlier start; LG is not contacted again"): they passed
  in that earlier start of the same pair (R30's journal is per RS key), and after row 16's send nothing needs E (16a
  is behind; 18a and the live limits name D only). Row 17's ping and "LG is free" then run only if no earlier start
  journalled them: journal `done run 17b` when it prints. A walk: a restart in context C with every LG call failing
  reaches Done. README step 12 adds: "If you have already deleted LG, start the run again all the same: it no longer
  needs LG once the server chain has started."

### NET-U8-3 (Low, from memory): the stay-awake request may not hold a Modern Standby laptop awake
- **Where:** r1-run.ps1:797-801 (Request-StayAwake: SetThreadExecutionState 0x80000001, ES_CONTINUOUS |
  ES_SYSTEM_REQUIRED); PF11 (:2573-2575) passes on any non-zero return; README.md:107 ("Keep the laptop plugged in,
  with its lid open ... The script keeps it awake").
- **What could go wrong:** every send and gate is the laptop's, so a laptop that sleeps starts nothing and wakes to
  14a or 16a past their bounds (M1, M2): the counted results are lost, no machine is kept late. The hinge is recall
  I cannot check here: whether, on a Modern Standby (S0 low-power idle) laptop, the display's idle timeout enters
  standby despite a system-required request. The README's plugged-in, lid-open rule removes the lid and battery
  causes, so no defect is shown; PF11's non-zero return proves only that Windows took the request.
- **Suggestion (optional, a follow-up):** ask for ES_CONTINUOUS | ES_SYSTEM_REQUIRED | ES_DISPLAY_REQUIRED
  (0x80000003), which keeps the display on and so closes the idle path whichever way the recall turns out; README
  step 12 then says "the screen stays on while the run goes". The check on his laptop is in "Not verified".

### NET-U8-4 (Medium): row 17 keeps no ping line on a Windows that is not in English
- **Where:** r1-run.ps1:1753-1760 (keeps lines starting `Packets:` and `Approximate round trip times`, ordinal).
- **What goes wrong:** ping.exe's statistics lines are localized (Dutch "Pakketten: verzonden = ...", German
  "Pakete: Gesendet = ...", Turkish likewise; from memory). On such a Windows the script keeps none, writes
  laptop-ping.txt with its header line only, and names nothing in summary.txt, so W9's laptop half is lost silently
  and nobody can tell a lost ping from a ping that printed nothing. No stop, so the day goes on; the loss is one
  reported figure (operations.md:6: no pass number). His Windows language is not on record in history.md (grep: no
  hit).
- **Fix:** keep only statistics-shaped lines: a line holding two or more ` = <digits>` groups (the packets line and
  the min/max/average line keep that shape in every language, `Sent = 100, Received = 100` or
  `Minimum = 20ms, Maximum = 25ms, ...`, while reply lines write `bytes=32 time=20ms` with no spaces), and drop any
  kept line holding an IPv4 address other than LG's, with any non-ASCII character written as `?` whichever decoding
  is in force. If none is kept, name "laptop ping: no statistics lines" in summary.txt. Not "the last four lines":
  when ping prints no round-trip block ("Destination host unreachable", "TTL expired"), those are `Reply from <a
  LAN or router address>` lines, an address outside vms.txt, and row 23's `--vms` redaction would then refuse to make
  any results file, a stop today's code does not have.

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
- **What goes wrong:** the frozen design had the laptop run nothing while he was away (r1.sh:8-10 at d17acc97:
  "while Mustafa is away the laptop runs nothing"), which covered headers, the counted probe, calibrate, starts and
  ds-selftest; only S14 had company by design (the browser legs and chain-status beside it: R1.md's day table,
  advisor-u8-stopb.md section 4 as r1.sh:111-112 cites it). Now RS forks sshd, a PAM session, bash and two pgrep
  scans of /proc four times a minute through those blocks too. The tick vCPU is kept alone by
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
  (c) The console's "npt RS host keys" line is written by firstboot, which cloud-init runs (from memory of its module
  order: the package update and install before runcmd's script) after its package update and install (rs.yaml:9-12,
  :116-120, runcmd at :237-238): a quick start can reach step 11 before the line shows,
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

### NET-U8-10 (Medium): the full outputs rows 4, 6, 7 and 9 save on a stop never reach the main session
- **Where:** r1-run.ps1:1036-1037, :1075-1076, :1109-1110, :1186-1187 (Save-RunOutput, then Stop-RunStep with no
  `-ShortPath`); Invoke-RunMode :3088-3102 (rows 20m-24 run only after a short-path stop); the stop texts in
  data/commands.json (row 4: "Its last lines are in the results"; rows 6 and 7: "... full output is in the results";
  row 9's second); README.md:197-203 (send only the file a "Your results file:" line names, nothing else from the run
  folder) and :32-34.
- **What goes wrong:** on these four stops the script writes the VM's whole output into the pair's results folder
  and stops; no redaction, SHA256SUMS or archive is made, so no "Your results file:" line prints and he may send
  nothing. C8 (f) and N27 keep that output "so the main session can read a real VM's output and fix an expectation",
  and "Ruling: the saved outputs and row 23" kept it in the sent folder for that reason; N25 says rows 22-24 run on
  "every stop". The only walk that sends a saved output (run-rows.test.mjs:566-568, :591) is a later start of the
  same pair reaching Done, which never follows these stops: their texts say to delete both machines, and a new RS is
  a new pair (R30, R47). These are the likeliest first-day stops (NET-U8-1 at rows 6 and 9; R29's residual at row 7),
  so the one evidence that would show the fault is the evidence that stays on his laptop. How sure: certain from the
  code; no ruling found that narrows N25 for stops before row 12's send (P5 rules only the RS-side short path).
- **Fix (a stop rule, so a ruling's):** after a stop at rows 4, 6, 7 or 9, run rows 23 and 24 on the pair's results
  folder as it stands (no RS call: the saved output is already local; rows 20m-22 skipped, RAW-SHA256SUMS and
  RS-LINES empty), print "Your results file:", then the row's own text, as R45 orders a short path's texts. Row 23's
  `--vms` redaction still guards it (a failed build's log quoting a mirror's address then makes no file, as that
  ruling named). The container's checker already admits these names (check-results.mjs:32). Never "send the raw
  file": it is unredacted.

## Answers to the brief's list (as questions)
- **The marker reads and the decision table in A, B and C:** each row recomputes its context from the pair's journal on
  every loop (Get-StepContext, :1232-1235), B after this start's own send, C from an earlier start's; each entry's
  action is mapped by Get-ActionKind (:1193-1223), and any action it does not know throws (x-unexpected), never a
  silent pass. The deadlines match `reads.limits`: 12r 10 min from the anchor (:1330-1333), 14r 25 + 5 (:1528,
  :1572), 16r D - 0:20 (:1678), 18r 15 min capped at D - 0:20 (:1785-1786), 19r D - 0:03 (:1858). Could-not-read is
  retried inside the cell's own limit (Invoke-MarkerRead :438-445), so the long polls ride out an outage; the 5-minute
  cells are the exception (NET-U8-9). The entries themselves: tools/gen-data.mjs:897-1069 expands the ruling's own
  table cell by cell (R31's one cell replaced, R36's line for 18r added, X14-19A's text at 19a, every "the same"
  written out, one entry per read, step, answer, context and any-block asserted), and a dump of commands.json's
  13r, 18r, 19r and 14r-at-19a entries per context matches R23 with R31 and R36. No fault found (read, not run).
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
  stop's text is printed after the short path's own (R45: Invoke-RunMode :3088-3102). Sound as read (not run).
- **The copies (R48, R49):** both hosts carry ServerAliveInterval 15 and ServerAliveCountMax 4 (:908), so a stalled
  ssh or scp ends within about a minute; R49's one budget is per start, set at row 21's first failure (:1990-1991),
  and Copy-Checked retries the same copy, never moving on, so the budget cannot multiply. Sound as read (not run). The residual R48
  names (a live connection whose far side hangs) stays.
- **M1-M3 and collect:** M1 and M2 stop with -ShortPath (:1467), M3 prints and goes on to 19a (:1463-1465); collect's
  `ended` is R13's whole-line rule, R14's re-run only with `run-collect-2.out absent`, `any-block: none` and now at
  most D - 0:20 (:1879). The counted probe's names all pass R9's allow-list: keep and lg_keep write super-02-a2*,
  room-02-a2-<leg>*, load-02-a2.log and .jsonl (with save_log's .raw and .empty), stat-*, exit, presence,
  INVALID-presence, cut.txt (r1.sh:406-452, :567-594 at d17acc97). Sound as read (not run).
- **The clock check (R32-R34):** F is the laptop's UTC epoch read right after the call less RS's `date +%s` (:976-987),
  journalled before the check (:992), |F| > 60 s stops with the right form and m rounded up (:994-999); row 5 judges
  the first confirmation at its true time with that start's F (:1050-1059). Sound as read (not run). The call's own latency biases F
  up by about a second, inside the 60 s. Not covered: RS's own clock wrong (then F accuses a right laptop and
  `x3-clock` repeats after every Sync now); Hetzner's VMs keep time, so a Not-verified line only.
- **The per-pair folders (R30, R47):** the journal and the run folder are named by RS's confirmed key, both resolved at
  row 2 before any write (:956-961, :1240-1262); Save-RunOutput refuses a write before it (:733); the replay writes
  only under npt-replay\<start id> (R51). Sound as read (not run).
- **The replay's fidelity (82 walks):** run-rows.test.mjs:1769-1810 decodes the transcript back into the same walks
  and asserts each replayed end equals its run-rows twin (exit, last row, every screen line, reached entries, rows
  done, raw files). So PF12 on his 5.1 proves the script's own logic on his host's language rules. It cannot prove
  the host's I/O: the stand-ins replace exactly Invoke-Native, the signatures, the firewall, his typing and the clock,
  so native decoding (NET-U8-1), real ssh-keygen, scp and ping output, and ProxyJump (NET-U8-8) meet their first real
  test on the run day. The VM side is thin where it is hand-made: the on-time walk's collect/ is two files
  (judge.txt, tarball.sha256) where r1.sh writes four or more (verdicts.json and lg-cpu.txt too), and its s14/ is two
  `run-<n>/s14.jsonl` files where npt-s14 writes kernel.txt and nine run JSONs and r1.sh a summary.txt
  (data/replay.json, read by node; npt-s14:53-78, r1.sh:726-733, :802-847). Nothing in the script depends on those
  names, but rows 22-23's redactions and R61's checker have never met the real files' text (see "Not verified").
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
- **Files, from the frozen code (the counts I trust).** Today row 21 makes 9 connections on the normal path:
  r1.tar.gz; `collect/` and `s14/` by `scp -r`; presence.txt, ws_split.txt and facts.txt; trial.tar.gz; and the two
  TRIAL files. One connection per file makes **22** on a clean on-time run:
  - r1.tar.gz: 1;
  - collect/: 4 (judge.txt, verdicts.json, lg-cpu.txt, tarball.sha256: r1.sh:802-847);
  - probe/presence.txt, ds-selftest/ws_split.txt and bringup/facts.txt: 3;
  - s14/: 11 (npt-s14's kernel.txt and three runs each of server-, bursts- and client-run<N>.json, npt-s14:53-78, plus
    r1.sh's summary.txt, r1.sh:726-733);
  - trial.tar.gz: 1;
  - the two TRIAL files: 2.
  It reaches **53** when npt-judge's whole-tree read fails and S14 also re-runs:
  - collect adds split.txt and a verdicts-<b>.json and judge-<b>.txt for each of 9 block folders (18 files);
  - S14 adds INVALID-s14.txt and rerun/'s 11 files.
  The short path's 5 copies are one file each already.
- **The replay's counts differ, and I do not use them.** The on-time walk's fixtures hold collect/ as 2 files and
  s14/ as 2 hand-made `run-<n>/s14.jsonl` (data/replay.json): 13 connections. Those are stand-ins, not RS's layout.
- **Time per connection: about 0.3 to 1 s on a working link. Not measured;** nothing in the record times an ssh call
  (grep of the checkpoint folder). The basis is threefold.
  - SSH needs about 7-8 round trips before data: TCP, the version exchange, key exchange, the user-auth service, the
    public-key query, the signed request, the channel open, and exec or the subsystem. This is RFC 4253, 4252 and
    4254's message order, from memory.
  - I assume a 15-30 ms RTT from his laptop to Falkenstein; row 17 would measure it.
  - On top of that come ssh.exe's start on Windows, and sshd's fork and PAM session per connection on Ubuntu.
  Every file but the two tarballs is kilobytes to about 1 MB (S14's JSON holds 28,500 numbers a field: probe.py:15,
  :97, :139), so transfer time adds little. Cost against today: 13 more connections, about 4-13 s; at 53 files, 44
  more, about 13-44 s.
- **Against R49's one five-minute budget and R48's retried copy.**
  - On a healthy link it costs nothing: the budget counts only from row 21's first failure (:1990).
  - When RS is gone (deleted by his README time), the first failing file starts the budget, and Copy-Checked retries
    that same file. Each try is ConnectTimeout's 10 s plus the 30 s wait: about 7 tries, then row 21's text at about
    5 min 10 s. The file count does not change that.
  - Under R48 a copy that stalls mid-way ends within about 60 s (15 s x 4). A stalled try then costs about 90 s with
    its wait, so the budget holds 3 stalls.
  - On a flaky link the file count does matter: expected failures grow with the number of connections (n x p). At a
    10 % blip rate, 53 connections give about 5 failures, up to 7.5 min of stalls, which is past the 5 minutes.
    Today's 9 give about 1.
- **Does it fit: yes, on a healthy link.** R31's boundary walk ends rows 20-21 near D - 0:06. 13-44 s more still ends
  them before S + 3 h 55 min, which is about D - 0:01.
  - It multiplies row 21's exposure to a flaky link by about 2.5 to 6, against a budget that does not grow.
  - Each remote and local path then comes from row 20's lines, so each needs a strict pattern before use: no `..`,
    no drive letter, no shell character. In the legacy SCP protocol, the default of Windows' OpenSSH 8.x (from
    memory), the remote path goes through RS's shell.
  - A "fixed" path list can be fixed only for the normal file sets. A split judge read or an S14 re-run adds names,
    so a fixed list must name every variant or it misses files.
  - The folder copy has none of these costs.

## Summary
- **Counts: 10 findings: 0 Critical, 1 High, 3 Medium, 6 Low.**
- **High, NET-U8-1:** rows 6 and 9 would stop a correctly built RS and LG. The script hashes the VMs' user data after
  Windows decodes it through the console's OEM code page, and frozen rs.yaml:2 and lg.yaml:2 each hold a `§`.
  - The rule is from memory, high confidence: PowerShell decodes a native program's stdout with
    [Console]::OutputEncoding, and that defaults to the OEM page.
  - I showed the mechanism under 7.7 only with the encoding forced.
  - The fix that holds either way: send the user data as base64 (two remote commands, so a ruling), plus one preflight
    check that shows the truth on his 5.1.
- **Medium:**
  - NET-U8-2: a restart goes back to LG at rows 8-11 and 13, so it fails once LG is deleted and pokes LG mid-block.
    Its fix needs a ruling.
  - NET-U8-4: row 17 keeps no ping line on a Windows not in English.
  - NET-U8-10: rows 4, 6, 7 and 9 save the VM's full output on a stop, but no results file is made, so it never
    reaches the main session: the evidence for NET-U8-1's stop stays on his laptop. Its fix needs a ruling.
- **Low:**
  - NET-U8-3: stay-awake on a Modern Standby laptop (from memory; the display flag is optional).
  - NET-U8-5: PF9 cannot see a split argument on 5.1.
  - NET-U8-6: the 30 s polls run on RS during the measured blocks.
  - NET-U8-7: README steps 11 and 12 wording.
  - NET-U8-8: ProxyJump's -F when the clone path holds a space (from memory).
  - NET-U8-9: 19a and row 20 give up after 5 minutes.
- **Sound as read (not run):**
  - the decision table, as generated and as used in A, B and C;
  - the gates and limits against D and E;
  - the short path, R48 and R49, M1-M3 and collect;
  - R9's allow-list against the counted probe's real names;
  - the clock check and the per-pair folders;
  - the replay's logic fidelity (each of the 82 walks asserted equal to its twin).

## Not verified (and how to check)
- **What I read and what I only skimmed** (nothing was run; no test, no mutation, in any tree):
  - Read whole: r1-run.ps1 outside :52-105, README.md, tools/check-results.mjs, tools/gen-data.mjs:897-1069 and
    :1700-1805.
  - Read for specific entries: data/commands.json, by node, for reads.decide (13r, 18r, 19r, 14r at 19a), the run
    block and the commands; data/d1.json's fit-gate figures; data/replay.json's on-time walk.
  - Read only in part: tests/run-rows.test.mjs (its replay-twin test :1769-1810 and two later tests).
  - Skimmed or not read: the rest of gen-data.mjs, the rest of tests/, rows.json.
- **NET-U8-1's rule on his 5.1.** On his laptop, `[Console]::OutputEncoding.CodePage` prints 437, 850 or 857 if the
  finding applies, and 65001 if it does not. The proposed preflight check is node printing U+00A7 through
  Invoke-Native. It cannot be shown in pwsh 7.7 here without forcing the encoding: Linux pwsh defaults to UTF-8.
- **Whether Hetzner's console stores the pasted `§` as UTF-8 bytes.** The first real row 6 shows it once the fix is
  in; N27 saves rs-userdata.txt on a mismatch, and NET-U8-10 is what lets it reach the main session.
- **No record of his console's code page:** history.md holds his pasted PowerShell output, and a grep for chcp,
  65001, OutputEncoding, code page and the mojibake forms finds nothing, so NET-U8-1's hinge stays recall.
- **5.1's ConvertFrom-Json writing an array as one object** (NET-U8-5): PF9's fixed test would show it. The
  intrinsic `.Count` under StrictMode Latest: PF12's 82 walks meet it on his 5.1.
- **Modern Standby and ES_SYSTEM_REQUIRED** (NET-U8-3): `powercfg /a` (S0 Low Power Idle?) and `powercfg /requests`
  on his laptop while the script holds its request.
- **ping.exe's localized lines** (NET-U8-4): his Windows display language, or one `ping.exe -n 1 127.0.0.1`.
- **ProxyJump's `-F` quoting in Windows' OpenSSH** (NET-U8-8): `ssh -v -E <log>` offline, as its fix names.
- **The real collect/ and s14/ files' text against rows 22-23's redactions and R61's checker:** the replay carries
  thin stand-ins (2 and 2 files). The first real run's archive shows it; the archive stays in hand if refused.
- **Per-connection SSH time and his laptop-to-Falkenstein RTT** (the added question): row 17's ping, or the journal's
  sent and done stamps of row 3's calls on the run day.
- **The run day's real durations:** r1.tar.gz's size and the copy's wall time, collect's real duration against its
  15-minute figure, and the chain's real block times against R1's figures (C4's margins rest on them).
- **Whether Ubuntu 24.04's logind keeps the detached r1.sh processes when their SSH session closes**
  (KillUserProcesses=no, from memory). r1.sh's own `chain` already relies on it.
- **RS's own clock being wrong:** F would then blame a correct laptop, and x3-clock would repeat after every Sync
  now. Hetzner's VMs keep time; not checked.
- **Scratch only:** the two pwsh 7.7 demos are in the session scratchpad's u8net folder. Nothing in the repository was
  run or changed; this file is my only write.
