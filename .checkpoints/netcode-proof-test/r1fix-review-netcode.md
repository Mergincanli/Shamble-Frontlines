# R1-FIX set 1: netcode-architect review (2026-12-11)
Diff: 632868c8..4d2442b1 -- spikes/netcode-proof-run, run-script-plan.md. One review pass (lean rules). HEAD of the
main folder is 4d2442b1, so file:line below is r1-run.ps1 at 4d2442b1 unless named otherwise.

## Status
- [x] read the ruling R81-R84 (plan :5153-5607), the ask (:5003-5151), the coordinator's notes and the addendum
- [x] read the script diff (non-generated hunks), gen-data's diff, README diff, replay diff
- [x] Q1 to Q6 answered below; findings; verdict
- [x] F1 verified by a loopback probe (no files written by the probe)

## VERDICT: REVISE (one Medium, real and verified; three Lows as follow-ups)
F1 goes to the advisor agent for a ruling amendment (or an explicit acceptance of the risk). The builder edits nothing
until then.

## Findings, ranked
### F1 (Medium): row 2's key read has no client-side bound after the banner exchange
- **What:** run.fetch.config has ConnectTimeout 10 but no ServerAliveInterval. In OpenSSH, ConnectTimeout bounds the
  TCP connect and the banner exchange only; key-exchange and auth reads are bounded by ServerAliveInterval x
  ServerAliveCountMax, which the fetch config leaves at 0 (no bound).
- **Code:** upstream ssh.c V_9_6_P1 calls `ssh_packet_set_timeout(ssh, options.server_alive_interval,
  options.server_alive_count_max)` between ssh_connect() and ssh_login(); sshconnect.c's ssh_login uses timeout_ms only
  in `kex_exchange_identification(ssh, timeout_ms, NULL)`; ssh_kex2 and ssh_userauth2 get no timeout. ssh_config(5) at
  V_9_6_P1 says ConnectTimeout "is applied both to establishing the connection and to performing the initial SSH
  protocol handshake and key exchange": the code does not do the second half.
- **Probe (container, OpenSSH_9.6p1 client, loopback, no files):** a node listener on 127.0.0.1:42722 sends an SSH
  banner, then stays silent. `ssh -F /dev/null` with the fetch config's options as `-o` (ConnectTimeout 10): still
  running at 45 s, killed by `timeout 45` (exit 124, no message). The same plus `ServerAliveInterval 15`,
  `ServerAliveCountMax 4`: exit 255 at 60 s, "Connection to 127.0.0.1 port 42722 timed out". Listener stopped by pid.
- **So:**
  - The ruling's line "ConnectTimeout 10 also bounds the key exchange" (plan :5215) does not hold.
  - A live but stalled sshd is still cut by RS's `LoginGraceTime 20` (rs.yaml:86).
  - But silence without FIN or RST after the banner (RS frozen mid-handshake, a path that drops) leaves
    Read-HostKeyLine (r1-run.ps1:980) waiting until Windows' TCP keepalive gives up (about 2 h by default: from
    memory, not checked). The paid machines stay up, and nothing new shows on his screen.
  - The old ssh-keyscan had its own bound: ssh-keyscan.1 at V_9_6_P1, -T, "since the last time anything was read from
    that host ... The default is 5 seconds.". So this is a small regression.
  - The window is short (one handshake per 30 s attempt). Workaround: Ctrl+C and start again (row 2 re-runs).
  - PF15 (a) has the same gap, at no cost.
- **Fix (needs the advisor agent's ruling amendment, not a builder edit):** add R48's pair `  ServerAliveInterval 15`
  and `  ServerAliveCountMax 4` to run.fetch.config.
  - His 9.5p2 already accepted both in his (b) hand paste (npt-rs's block holds them), and PF15 (a) then proves the
    new bytes live.
  - The amendment touches the JSON block; gen-data's assert that run.fetch.config equals the ask's proved block
    (gen-data.mjs, the `asked.map(...)` assert); R1-FIX test 1's line list; and one more container item (banner then
    silence: nothing back within about 70 s).
  - It fits the regeneration already owed before READY.
  - Lesser option: correct the ruling's sentence and accept the residual risk.
- **Blocks READY?** As a Medium that is a real defect, the lean rules call for the fix. It does not block on safety:
  it fails closed (no key is trusted) and only costs time.

### F2 (Low, already tracked): the data names a plan commit that cannot regenerate it
- commands.json's `source.commit` is 36614238 (also d1.json, replay.json, rows.json, DROPPED.md, and the R39-R49 test's
  pin at tests/run-rows.test.mjs:1834), while `source.sections` hashes the builder's addendum, which 36614238 lacks.
  The section hashes keep the content provenance right; only the label is off.
- r1-run.ps1 holds no copy of the id (grep: 0 hits), so the owed regeneration should leave the script's bytes alone
  (its hash should not move unless F1's fix lands).
- Follow-up: regenerate at the commit holding the final plan; `gen-data --check --plan <that commit's plan>` says
  same; the run-rows pin moves with it.

### F3 (Low): two reach gaps to say plainly to his Advisor (point 6)
- PF15 talks to GitHub's own SSH server, which is not OpenSSH. Windows ssh.exe 9.5p2 against an OpenSSH 9.6p1 server
  first meets at row 2. The container run covers a Linux client against 9.6p1, and his hand runs cover ssh.exe against
  GitHub. The pinned pair is standard on both, so the risk is very low.
- Row 2's retry and 15-minute paths run only in run-rows under pwsh 7.7. The replay on his laptop (PF12, 5.1) runs
  only the one-read pass: no replay walk overrides key 2. This is not a regression (same at 632868c8). PF15 (a) runs
  the loop's body once on 5.1. Optional follow-up: a replay walk "2: a key after two tries" would put the loop on 5.1
  at no cost (97 walks; SAMPLE-branches changes).

## Answers
### Q1: row 2's loop and a restart: correct
- **Fresh files each attempt:**
  - Read-HostKeyLine (:974-986) writes fetch-config from nothing on every call (Write-RunFile, FileMode.Create, :153).
  - It deletes fetch-known_hosts before the call (:978).
  - It reads the file only after ssh returns (:981-985).
  - Row 2 makes SshDir before the loop (:1015), so ssh's accept-new always has a folder to write into.
- **The loop (:1017-1024):**
  - It checks the deadline only after a failed attempt, then waits min(30 s, time left) (:777-782). The last attempt
    falls on the deadline itself.
  - A refusal, a reset, a timeout (ConnectTimeout 10 covers connect and banner) or a key-exchange refusal (container
    items 3-5) all end with no file, so the attempt is retried.
  - "sshd up but slow": a slow banner is cut at 10 s, and a live stall after the banner by LoginGraceTime 20 (rs.yaml:86).
    A silent stall is F1.
  - Test evidence: R1-FIX tests 2, 4 and 7 (tests/run-rows.test.mjs:2613-2664). They count 31 reads in 15 minutes, the
    file deleted before each (khBefore false), and a stale right line never passing.
- **A restart:**
  - The deadline is this start's (:1014). Row 2 runs again with a fresh fetch, and his 8 characters are asked again.
  - The pin is `'npt-rs ' + line.Substring(RS.Length + 1)` (:1034), written from nothing.
  - The journal and the pair folder use `line.Split(' ')[2]` (:1036-1037).
  - The line's form equals ssh-keyscan's (`<RS> ssh-ed25519 <key>`, no brackets on port 22: container item 1), so the
    pair key, and with it the journal, is unchanged for the same RS.
  - 26 of the replay's 96 walks plant a journal (`w.journals`) and pass row 2 through the same base reply. One is
    "3: RS restarted (T0 61 s later)", which ends at row 3, after row 2.
- **New behaviour checked:** each attempt now ends in a failed pre-auth login as npt on RS. Nothing reads sshd's logs
  or counts failed logins: a grep of spikes/netcode-proof (*.sh, *.yaml) for journalctl, /var/log, auth.log, btmp,
  "Invalid user", preauth, fail2ban, PerSourcePenalties and MaxStartups found nothing, and none of the $Commands do it.
  RS's packages are bind9-dnsutils and tcpdump only (rs.yaml:12). PerSourcePenalties first exists in OpenSSH 9.8 (from
  memory, not checked), so it would not be on 24.04's 9.6p1.

### Q2: R82's pins break no later row on a real RS or LG
- **The servers:** RS and LG generate only an ed25519 host key (`ssh_genkeytypes: [ed25519]`, rs.yaml:8, lg.yaml:7).
  Their sshd drop-ins set no algorithms (rs.yaml:76-96, lg.yaml:59-72). 9.6p1's default server list offers
  curve25519-sha256: see the ask's quoted offer (plan :5016-5017), and container item 1, where the pinned client
  passed against a 9.6p1 sshd. So both pins name what the servers already have.
- **The config:** Write-SshConfig (:943-950) writes one config with two Host blocks and no `Host *`, and -F skips the
  system config. Each connection resolves only its own block.
- **The jump:** upstream ssh.c turns ProxyJump into `<ssh> -F <config> -W '[%h]:%p' npt-rs` and passes none of the
  outer `-o` options. So the jump reads npt-rs's block: R82's pins, HostKeyAlias npt-rs, the pinned key and
  StrictHostKeyChecking yes. The inner connection reads npt-lg's block.
- **Row 8:** its `-o StrictHostKeyChecking=accept-new` (:1214) reaches the npt-lg connection only. With
  HostKeyAlgorithms ssh-ed25519, LG's accepted key is ed25519, which is exactly what row 8 needs (`npt-lg ssh-ed25519 `,
  :1215) and what row 10's <hostline> needs (:1369-1370).
- **scp:** Copy-FromRs passes `-F <config>` (:2047-2055), so npt-rs's block, pins included, applies.
- **Still open, and not R82's:** which ssh binary Windows' ProxyJump starts, and whether `-F` reaches it (a space in
  his path) is plan N18's point, unverified until row 8.

### Q3: PF15 proves what point 6 says, and no more; texts and placement are right
- **(a) (:3182-3189)** runs R81's own function on his ssh.exe with the ruled bytes. It proves:
  - the pinned key exchange and host-key type;
  - accept-new into a forward-slash quoted path;
  - the UTF-8 and CRLF read;
  - ssh-keygen's fingerprint.
  Both compares are -ceq.
- **(b) (:3190-3200)** proves that Write-SshConfig's whole output parses on 9.5p2, and that HostKeyAlias npt-rs with
  StrictHostKeyChecking yes accepts the pinned key. The denied line comes only after the key exchange and the host-key
  check (container items 6 and 7).
- **Not proved, as point 6 says:** the run key's login, ServerAlive in use, ProxyJump and scp. F3 adds GitHub's
  non-OpenSSH server.
- **Failure texts:**
  - GitHub down, or port 22 blocked: `a_line`, then `b`. ssh's own error from (a) is on his screen; (b)'s goes only
    to the log.
  - A changed key: `a_key`, then `b`.
  - All of them end "tell me", which is right: PF15 cannot tell a network block from an SSH fault, and the run would
    meet the same block.
- **Placement:**
  - The order PF1-PF13, PF15, PF14 comes from the embed, which gen-data asserts.
  - PF15 needs PF8 (:3272): without it, 5.1 under 'Stop' could turn ssh's stderr into a terminating error.
  - Its folder is opened (:3298), and sample_needs is unchanged (:3273).
  - check-results takes the order less PF14 (tools/check-results.mjs:185). A failed PF15 still lets PF14 make the
    SAMPLE, which check-results then refuses.
  - The 'Not run' path, the order and the need are all tested (preflight tests 11 and 12; mutants 16 and 17).

### Q4: the replay still exercises row 2 as before; the retry paths are not in it (and never were)
- **Old against new replay embed (read-only):**
  - The walks array is identical (96).
  - The pool has 146 entries both times; only pool[2] (now status 255 with `fetch`) and keys[2] (`npt-fetch exit`)
    differ.
  - No walk overrides key 2. So every replay walk that reaches row 2 passes it on the first read; "on time" is walk 1,
    by exact name. The replay never held "a key after two tries" or "no key in 15 minutes".
- **Where the retry paths run:** in run-rows' WALKS (tests/run-rows.test.mjs:268, :271) and R1-FIX test 7 (:2655-2664),
  under pwsh 7.7. So on his laptop the retry path is not walked (F3).
- **The stand-in and the pair key:**
  - The stand-in writes `fetch` from nothing into `$script:Paths.FetchKnownHosts` (:2998-2999). That is the same
    object as State.Paths in a walk (Invoke-RunMode :3367-3368).
  - New-ReplayClone (:2916-2921) takes the pair key from the first `fetch` line and throws on none. The key is the
    same as before (same line), so RAW-SHA256SUMS and RS-LINES are unchanged.

### Q5: the raw UTF-8 reads are correct and fail closed
- **The known_hosts write:** Win32-OpenSSH's w32_fopen_utf8 (PowerShell/openssh-portable latestw_all, misc.c) has its
  write-side UTF-8 BOM `fwrite` commented out. Read mode skips a leading BOM, and the mode goes to _wfopen_s unchanged
  (text mode: CRLF possible, and handled). So ssh.exe writes no BOM into the fetch known_hosts.
- **The -E log:** log.c (same branch) opens it with `open(logfile, O_WRONLY|O_CREAT|O_APPEND, 0600)` and writes with
  `write(..., "%s%s%.*s\r\n")` after strnvis(VIS_SAFE|VIS_OCTAL). That is ASCII with CRLF, no BOM and no UTF-16 (the
  WINDOWS-only UTF-16 vis applies to syslog only).
- **Why raw beats ReadAllText:** ReadAllText would honour a UTF-16 mark (the builder's FF FE case). The raw decode can
  only fail closed: a BOM or a bad byte makes a line unequal, so row 2 retries and PF15 fails. It never passes falsely,
  and PF15 runs the same functions on his ssh.exe before any machine.
- **How sure:** high for the branch's source; medium that 9.5p2's build matches it. His next PF15 shows it.

### Q6: gen-data asserts the ruled strings; the commit label is F2
- **The quoted words:** R81's, R82's and R83's are asserted as literal regexes over the joined bullets
  (tools/gen-data.mjs:959, :963, :974).
- **The embed values:** the JSON block is parsed, and each embed value is either taken from it (run.fetch, order,
  steps.PF15, pf15) or deepEqual-asserted to it ('run 2 #1', signed, pf10_added). Any edit to the plan's section
  changes its hash in `source.sections`, so `--check` would show it.
- **The README blocks:** R84's six blocks are checked against README.md word for word, white space folded, each at
  its place (r84Misses), together with the map lines.
- **The commit:** see F2. A `gen-data --check --plan` against 36614238's plan must fail, since the addendum is absent.
  That is the label problem, not a content problem.

## Evidence opened
- r1fix-builder/ossh-run-transcript.txt (items 1-7, all pass, sshd pids stopped).
- r1fix-builder/mutants-run.txt: 23 BITES, 0 missed.
- The preflight test titles for R1-FIX tests 9-15 (tests/preflight.test.mjs:1391-1479). The bad-byte case FF FE 0A
  then the denied line passes (:1370-1415).
- Sources read 2026-12-11: openssh-portable V_9_6_P1 ssh.c, sshconnect.c, ssh_config.5 and ssh-keyscan.1;
  PowerShell/openssh-portable latestw_all misc.c and log.c.

## Not verified here
- I ran no tests and no gen-data. The coordinator's runs (210/210, `--check` same, gate PASS) are relied on.
- The test and data diffs I did not open: coverage.test.mjs, frame.test.mjs, commands.test.mjs, the run-rows and
  preflight harness changes beyond the R1-FIX tests, rows.json, and d1.json beyond the signature list.
- Windows ssh.exe 9.5p2 on F1's stall (the same ssh.c lineage; not probed).
- Win32's open()/write() wrappers for -E (only log.c was read).
- ProxyJump on Windows (N18).
- Whether 9.5p2's build matches latestw_all's misc.c and log.c.
- From memory, not checked: Windows' default TCP keepalive of about 2 h; PerSourcePenalties arriving in 9.8.

## What I ran or wrote outside the brief's letter (for the coordinator to judge)
- Two scratchpad files: `git show 4d2442b1:.../r1-run.ps1` and `git show 632868c8:.../replay.json`, each redirected to
  a file in the session scratchpad. They are outside the repository. The first was unused, since HEAD is 4d2442b1.
- Read-only `node -e` reads of data/replay.json (old and new) and data/commands.json.
- The F1 probe: a `node -e` TCP listener on 127.0.0.1:42722, two `timeout ... ssh -F /dev/null ...` calls against it,
  and the listener stopped by its pid. No file was written; known_hosts went to /dev/null.
- Public-source fetches: openssh-portable V_9_6_P1 (ssh.c, sshconnect.c, ssh_config.5, ssh-keyscan.1) and
  PowerShell/openssh-portable latestw_all (misc.c, log.c). No project detail went into them.
- Two guard refusals, each then run in an allowed form:
  - `git -C ...`, rerun from the folder;
  - a heredoc append after a `cd` to a relative path, rerun with an absolute path.
