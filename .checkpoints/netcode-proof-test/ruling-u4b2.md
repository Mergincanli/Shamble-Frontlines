## Ruling: U4b2's readings (2026-12-08)
The advisor agent, its role from main's `.claude/agents/advisor.md` at 6bf2b80c, at xhigh. Read: the ask (run-script-plan.md,
"U4b2 ruling ask: hand-back 2's readings"), r1-run.ps1 at 2ce33a9a (the working tree), tests/run-rows.test.mjs, and the
earlier rulings in run-script-plan.md. Written in blocks; each point is saved when done.

**Precedence:** this ruling (R39-R49) stands above the earlier rulings where it names them, as data/commands.json's
"precedence" orders them. Each replacement below binds word for word. P13 and P14 block READY. Each closes here, and so
does every other point.

### P1, row 22's folder: keep as built; Low; a cell's words only
- The selected files go to `<run>\results` (T2, R4), so row 22 reads `<run>\results\s14`.
- **R39 (row 22's command cell):** `<run>\r1\s14` becomes `<run>\results\s14`. It is a laptop call, so no remote
  command changes.

### P2, summary.txt before row 23: keep as built; Low
- summary.txt is in the folder he sends, so row 23's redaction must read it. Writing it before row 23 is right.
- Its lines are the builder's words, and they are approved:
  - the three lines C5 and T9 name;
  - every trial `report` and `P1` line;
  - then what the rows named.
- No text, rule or step of his changes.

### P3, the results file's name and line: keep, inside P13's per-pair folder; Low
- **The name:** `npt-r1-results.zip`, in the pair's run folder (R50 below: `.gate\npt-results-raw\<k>\`).
- **The screen line** "Your results file: <path> (SHA-256 <hex>)." is approved word for word. The path shows only on
  his screen.
- The README unit points at it.

### P4, the TRIAL files' source: the builder's reading is right; Medium (my R17 wording); a cell's words only
- Read literally, R17's "from `OUT/r1/probe/` where present there" would take the counted probe's presence.txt and
  exit.txt after a moved trial, labelled TRIAL. That is a wrong result.
- **R40 (row 21's TRIAL cell, replacing R17's words):** "`TRIAL-presence.txt` and `TRIAL-exit.txt` from the place the
  trial's own checksum lines name, `OUT/r1/probe/` or `OUT/trial/` (row 15b's lines, else row 14s's); a file those
  lines do not name is named in summary.txt, never taken from elsewhere."
- No remote command, stop rule or printed text changes.

### P5, where the short path starts: keep as built; Low
- Before bring-up's send there is nothing of this start's on RS to pack. Row 12's stops in context A (`x12-busy`, and
  `x12-cut` found with no journalled send) end without it.
- From the send on, rows 12 and 13 take it, as R15 and R16 say.
- No change.

### P6, two stop texts on the short path: keep as built; Low
- He needs both: why the run stopped, then why no results file could be made. The order is first stop, then its own.
- No change.

### P7, the stops after row 16's call: the short path follows them too; Medium; a stop rule changes, no text
- **The fault: Medium.** C3 keeps the trial "on the laptop, never sent". Row 15b made trial.tar.gz on RS before row
  16, but `x16-limit`, `x18-limit`, `x19` and `x19a` end with no copy. The trial's raw logs then die with RS, which is
  ADR 0001's "kept" lost (my R16's range ended too early).
- **R41 (the short path's range, replacing R15's and R16's "every stop from row 12's send to row 16's call"):**
  "every stop from row 12's send to row 16's call, and the stops `x16-limit`, `x18-limit`, `x19`, `x19a`.
  - Each is followed by rows 20m-24 on what RS holds (row 22 skipped: no s14/).
  - The stops whose state could not be read (`x16-cnr`, `x18-cnr`, `x19-cnr`, `x19a-cnr`) are not, since RS does not
    answer."
- Their texts stay as they are: the counted results are still lost, and the trial and bring-up are kept. Row 20m
  only packs `r1/bringup` beside a chain that still runs; it touches no room.
- **Tests:** each of the four stops is followed by rows 20m-24, and ends with trial.tar.gz and bringup.tar.gz in raw,
  its own text printed after.

### P8, row 25: Done gets a journal line; the run's known_hosts goes at every end; Low; no text, rule or step
- **R42 (row 25):** Done writes `done run 25` to the pair's journal before its text, so the record shows the run
  finished. The "before the return time" limit gets no check: once he is back, his README times rule, and Done has
  nothing to stop.
- **R43 (T10 on every end; the main session's note):** the run's known_hosts file is deleted at every end of a start
  that has written it, in Complete-RunStop after the journal line as well as at row 25.
  - Every start writes it again from nothing (P7), so a restart loses nothing.
  - A stopped day no longer leaves two deleted machines' host keys behind.

### P9, native failures: keep, except row 20's own text and P14's scp retry; Low; a printed text changes
- **Row 20 unread for 5 minutes** is foreseeable, so it gets a row text rather than x-unexpected.
  - **R44 (row 20's stop, new text `x20-cnr`):** "RS's checksums could not be read for 5 minutes, so the results could
    not be checked or copied. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in
    the report."
  - The short path does not follow it, since RS does not answer.
- **Kept as built:**
  - redact-check exiting other than 0 or 1 is x-unexpected: a broken frozen program is no row's case;
  - the lists or the archive not written is row 24's text;
  - row 20m unread is named in summary.txt (R21).
- scp exiting non-zero in row 21 changes under P14 (R49): it is retried before row 21's text.

### P10, row 20m sent again: keep as built; Low
- R21's words ("retried every 30 s for at most 5 minutes") make each retry a new send, and the journal records each.
- Row 20m is re-runnable. Its tar overwrites one small tarball of `r1/bringup`, and its lines come from the last try.
  A later start sending it again is the same.
- No change.

### P11, an error inside the short path: the first stop's text is shown too; Low; printed text order
- **R45 (Invoke-RunMode's short-path catch):** "On the short path, any stop or error prints the first stop's text
  first, then its own text, or x-unexpected's lines." Today only a row stop does.

### P12, the nine row tags: a tag is enough for six; G7, G8 and G11 get a source check; Low
- **Tag enough:**
  - D2 and D4: r1.sh's rule and his step;
  - G4: A4's hash test holds it;
  - G10: rows 22 and 23's tests;
  - G15: the x-unexpected tests;
  - H4: if no walk yet ends in Done with a `stopped` server block and an INVALID line in the counted probe's
    presence.txt, add that one walk.
- **R46 (C9's source checks, three added to tests/):**
  - G7: the .ps1 holds no `npx`, `npm exec`, `npm create`, `npm ci`, `npm install`, `git` or `gh` call;
  - G8: the key's path is used only in Write-SshConfig's `IdentityFile` line, with no read of the key file;
  - G11: no `Invoke-Expression`, `iex` or `[scriptblock]::Create` anywhere.
- **R46's G7 line reads instead** (a plain grep for `git` would hit the comments): "G7: the program table
  ($script:Programs) holds none of `git`, `gh`, `npm`, `npx`, and no code line of the .ps1 calls one of them by name."

### P13, leftovers in the shared run folder: one run folder per machine pair; High; blocks READY, closed here
- **The fault: High** (a wrong result he would send).
  - A short-path day leaves `raw\bringup.tar.gz` and older copied files behind. A later pair's full run then lists
    them in RAW-SHA256SUMS and ships them in its zip as its own.
  - It is R30's old-journal fault, now in the results.
- **R47 (the run folder, replacing Get-RunPaths' fixed `results\` and `raw\`):** "The run folder is
  `.gate\npt-results-raw\<k>\`, where `<k>` is the pair's key from R30: the first 16 lower-case hex digits of the
  SHA-256 of RS's confirmed key field.
  - It holds `results\`, `raw\` and `npt-r1-results.zip`.
  - It is resolved with the journal, right after row 2's confirmation, and nothing is written to it before.
  - A later start of the same pair keeps what is there: a restart, and the saved outputs the saved-outputs ruling
    keeps for the same pair. Another pair's folder is never read or listed."
  - Get-RunPaths names only `.gate\npt-results-raw\`.
  - Row 24 lists only the pair's folder, so its RAW lines and its zip hold this pair's files alone.
- **Tests:**
  - with another key's folder full of files (bringup.tar.gz, collect/, s14/), a full run ships none of them and its
    RAW-SHA256SUMS holds two lines;
  - a restart of the same pair keeps a saved rs-peers.txt;
  - a short path then lists only its own bringup.tar.gz.

### P14, no time bound on a stalled ssh or scp call: SSH keepalives and a retried copy; High; blocks READY, closed
- **The fault: High** (an on-time run can lose its results).
  - With `ConnectTimeout 10` alone, a connection that stops answering mid-call can hang ssh or scp for many minutes,
    past D, with no text.
  - Row 21 also stops at the first scp failure, so one network blip loses results RS still holds.
- **R48 (the run's SSH config, both hosts, after `ConnectTimeout 10`):** `ServerAliveInterval 15` and
  `ServerAliveCountMax 4`.
  - So every ssh and scp call, and ProxyJump's own hop to LG, ends with exit 255 within about a minute once its
    peer stops answering. Then that row's could-not-read or failure rule takes over.
  - PF10's expected `ssh -G` keys add `serveraliveinterval 15` and `serveralivecountmax 4`.
  - Windows' OpenSSH reads both (from memory; PF10 shows it).
  - No remote command changes.
- **R49 (row 21's copies; a stop rule):** "A copy whose scp exits non-zero, or whose SHA-256 differs from RS's line,
  is copied again every 30 s for at most 5 minutes, since a copy overwrites its file. Only then does row 21's text
  stop the run."
- **The residual, named:** a call whose connection still answers while its remote side hangs is not bounded by R48.
  - The reads are short file reads, and r1.sh's long steps run detached.
  - His README time ends it anyway: a deleted RS stops answering, and the call then ends within about a minute,
    with its row's text.
- **Tests:**
  - an scp that fails twice and then succeeds passes row 21;
  - one that fails for 5 minutes stops with row 21's text;
  - Write-SshConfig's two new lines, and PF10's two keys.

### What the builder applies (hand-back 3's first commit)
- **Commands:** no remote command changes.
- **Script:**
  - row 22's folder (R39);
  - row 21's TRIAL source (R40) and its retried copies (R49);
  - the short path after `x16-limit`, `x18-limit`, `x19` and `x19a` (R41);
  - Done's journal line (R42);
  - known_hosts deleted at every end (R43);
  - `x20-cnr` (R44);
  - the short path's first text on any error (R45);
  - the run folder per pair (R47);
  - the SSH keepalives (R48).
- **Data:**
  - `x20-cnr`'s text;
  - PF10's two keys;
  - R41's range in the reads' rules.
- **Cells:**
  - row 22's command (R39);
  - row 21's TRIAL cell (R40);
  - row 20's stop (R44);
  - row 25 (R42);
  - the short path's range (R41).
- **Tests:**
  - as P7, P12, P13 and P14 list;
  - row 20's `x20-cnr`;
  - an error inside the short path that prints the first text (R45);
  - known_hosts gone after a stop (R43).
- **For his Advisor:** nothing to name.
  - No check is dropped and no step of his changes.
  - R41 widens what the trial keeps (C3), and R48 and R49 make the copies hold.
- **For Mustafa:** nothing.
