# R1-FIX set 1: security-auditor review (2026-12-11)

Diff: 632868c81afc99da62b2f6425d698229aa172301..4d2442b1d14e22240ef43429f48bb42a18dcf615 -- spikes/netcode-proof-run
and run-script-plan.md. Ruling: run-script-plan.md:5153-5607 (R81-R84). One review pass.

## Plan
1. Read the ruling (done), the r1-run.ps1 diff (Read-HostKeyLine, Get-HostKeyFingerprint, Invoke-Row2,
   Write-SshConfig, Invoke-PreflightPF15, replay stand-in), README diff.
2. Q1 trust-before-check; Q2 file reach (screen, summary.txt, SAMPLE, results archive); Q3 BOM decode;
   Q4 what PF15 sends; Q5 R82 regression; Q6 README words.
3. Evidence: ossh-run-transcript.txt, mutants-run.txt, r1fix-set1-report.md, his hand pastes.

## Notes (as I go)
- Read: ruling :5153-5607, brief :5609-5652, addendum :5654-5664; r1-run.ps1 at 4d2442b1 (Invoke-Native :207-225,
  Write-SshConfig :943-950, ConvertTo-SshConfigPath :962-965, Read-HostKeyLine :974-986, Get-HostKeyFingerprint
  :991-1001, Invoke-Row2 :1011-1041, Get-RunPaths :174-199, Row 24 :2328-2364, Write-ResultsArchive :2368-2383,
  PF14 :3210-3251, PF15 :3176-3201, Invoke-PreflightSteps :3280-3326, replay stand-in :2964-3003, New-ReplayClone
  :2898-2932), README diff, ossh-run-transcript.txt, r1fix-set1-report.md, history.md:9601-9625, for-advisor.md:37-46.
- Sources read (summaries):
  - PowerShell/openssh-portable (Microsoft's Win32 port), contrib/win32/win32compat/misc.c, w32_fopen_utf8, branch
    latestw_all, fetched 2026-12-11: the UTF-8 BOM write is commented out ("/* write UTF-8 BOM - should we ?*/",
    "/*if (fwrite(utf8_bom, ...") and a BOM is read out if present on read. So Windows OpenSSH writes no BOM into
    known_hosts. Sure: medium-high (current branch, not the 9.5p2 tag itself).
  - openssh/openssh-portable master log.c, fetched 2026-12-11: LOG_STDERR_VIS is (VIS_SAFE|VIS_OCTAL); each message is
    written with "\r\n"; log_redirect_stderr_to opens -E's file with open(O_WRONLY|O_CREAT|O_APPEND, 0600) (no BOM),
    and on failure prints "Couldn't open logfile %s: %s" to stderr (the path on his screen) and exits 1. vis(3):
    VIS_SAFE leaves newline, CR, tab, backspace, bell unencoded, encodes other control chars (ESC). Sure: high.
- Q1 (trust before the 8 chars): none. Fetch files used only at :18/:194-195/:977-983/:1018 and the replay stand-in
  :2999 (grep). Run known_hosts written at :1034 only after the compare at :1032; Write-SshConfig at :1035 after.
  Wire: user npt only (fetch User npt; -F skips system + user configs; no forwarding/agent/env defaults). `exit` only
  after a server accepts "none"; stdout discarded (:980 $null=), stderr to screen VIS_SAFE-filtered (no ESC; newlines
  pass -> fake lines possible, cannot change the compare). RS validated IPv4 (:863, :923) -> no config-line injection.
- Q2 (reach): fetch files in .gate\npt-run-ssh (not under results\ or raw\, :183-195, :1347-1349); results zip root is
  State.Results (:2355-2356); SAMPLE zip root is <pf>\sample\results (:3216-3219, :3263); pf15-* at <pf>\ top level.
  summary.txt gets only "PF15: <verdict>" (:3240). PF15's texts fixed (no path). Residual: ssh's own error lines that
  name a path (-E open failure, known_hosts write failure) go to his screen; improbable; README step 4 (:86-88) tells
  him to leave his user name out of typed lines. No finding.
- Q3 (BOM): no finding. Raw UTF-8 decode is fail-closed (U+FEFF/U+FFFD only make a line unequal), matches R81 "the
  file as UTF-8" and R83 (b) step 4 better than ReadAllText (which honours FF FE as UTF-16). Windows OpenSSH writes no
  BOM (source above); PF15 runs the same decode before any machine.
- Q4 (what goes to github.com): name npt + protocol metadata (his IP, version string, KEX). No key, no password, no agent.
- Q5 (R82): no regression; strict-kex still offered with the pin (transcript:73); jump gets -F. Note: forgoes a future
  post-quantum KEX; OpenSSH 10.1+ client would warn per connection. Not a finding today (his ssh.exe has no PQ KEX).
- Q6 (README): accurate and safe; step 7's count/Any check (README:122-125) catches prefilled Any sources.
- FINDING S1 (Low): (b)'s pass line can be forged pre-host-key-check by a hostile network (server-controlled text
  with newlines in the log, VIS_SAFE). (a) cannot be forged; PF15 is a capability check, no trust rests on it.
- FINDING S2 (Low): fetch config has no ServerAliveInterval; after KEX only RS's LoginGraceTime bounds the call; a
  hostile endpoint that stalls after KEX hangs row 2 past its 15-minute deadline (checked only between attempts).
- Correction: the Q1 note's ":18" is r1-run.ps1:1018.
- More evidence read after the first pass:
  - Committed embed matches the ruling's JSON: run.fetch.config, 'run 2 #1' at r1-run.ps1:97; pf15 (line, pinned,
    b_args, denied, files, what) at :100.
  - mutants-run.txt: 23 BITES, 0 missed; accept-new->yes, User npt dropped (test 1), delete dropped (test 2) all bite.
  - rs.yaml:76-91 (frozen): AuthenticationMethods publickey, PasswordAuthentication no, KbdInteractive no,
    LoginGraceTime 20, AllowAgentForwarding no -> RS lists publickey only, so README step 11's "Permission denied
    (publickey)." holds once 00-npt.conf is in place.
  - Container ssh -G (OpenSSH_9.6p1 Ubuntu; -F /dev/null + the fetch options; no file, no connection): forwardagent no,
    forwardx11 no, gssapiauthentication no, hostbasedauthentication no, clearallforwardings no, no forwards, no
    sendenv/setenv, permitlocalcommand no, stdinnull no, sessiontype default, requesttty auto. Also
    serveraliveinterval 300: Debian's BatchMode patch, not upstream (upstream default 0). Not his 9.5p2.
  - Source (upstream openssh-portable, tag V_9_5_P1, fetched 2026-12-11):
    - ssh.c main: right after ssh_connect, ssh_packet_set_timeout(ssh, options.server_alive_interval,
      options.server_alive_count_max); then ssh_login(..., timeout_ms, ...).
    - sshconnect.c ssh_login: timeout_ms goes only to kex_exchange_identification (the banner); ssh_packet_set_timeout
      is "not called" there; sshconnect2.c has no timeout call.
    - ssh_config.5 (9.5) still says ConnectTimeout "is applied both to establishing the connection and to performing
      the initial SSH protocol handshake and key exchange."
    - master sshconnect.c ssh_login (later): `if (timeout_ms > 0) ssh_packet_set_timeout(ssh, timeout_ms / 1000 + 1,
      1);` before KEX, then "KEX done; use the keepalive timeout for the rest of the session" with server_alive.
    - Reading: on a 9.5 base with ServerAliveInterval 0 (the fetch config sets none; Windows has no Debian patch), KEX
      and the login step have no client time limit; ConnectTimeout bounds connect and banner only. Sure: medium-high
      by reading (packet.c's timeout behaviour from memory; not run). Before R81, ssh-keyscan's -T (default 5 s)
      bounded the whole exchange.
- S2 re-rated: Medium (a ruled stop rule, row 2's 15 minutes, can fail to fire; small reach). Fix: run.fetch.config
  gains `ServerAliveInterval 15` and `ServerAliveCountMax 4` (R48's pair) after ConnectTimeout; proven live by his
  next PF15 (a) before any machine. Hostile "none" grant part (raw remote stderr, his keystrokes forwarded via
  inherited stdin, keepalives answered): no config bounds it; StdinNull yes (upstream 8.7+) is a follow-up option.
- S1 confidence: by reading log.c (VIS_SAFE keeps newlines; item 7's log shows a bare \n mid-message landing as its
  own line, ossh-run-transcript.txt:175); server text with a newline (KEXINIT "Their offer", disconnect reason) not
  demonstrated. Medium. Possible fix "the denied line is the log's only non-empty line" would fail on a newer client's
  extra warning lines (OpenSSH 10.1+'s non-post-quantum warning, from memory): leave as recorded limit.
- No memory file written: the brief allows only this notes file.
- Checks after the advisor's second look:
  - Container ssh -G -F /dev/null: BatchMode=yes -> serveraliveinterval 300; BatchMode=no -> 0; /etc/ssh/ssh_config
    sets neither (only `#   BatchMode no`, line 31). So the 300 is a compiled default tied to BatchMode in Ubuntu's
    build, not upstream's and not a system file. The recorded real-OpenSSH run therefore had a 15-minute packet
    timeout that Windows' ssh.exe lacks: it cannot show that the fetch call is bounded.
  - V_9_5_P1 sshconnect.c ssh_login, verbatim: timeout_ms goes only to kex_exchange_identification ("banner
    exchange"); then ssh_packet_set_nonblocking, ssh_kex2, ssh_userauth2, with no timeout call. Also
    `server_user = options.user ? options.user : local_user;` (so without User npt the Windows account name is sent).
  - V_9_6_P1 ssh_login: the same lines. The container's 9.6p1 can show the stall (builder: a listener that sends a
    banner and then nothing, ssh with -o ServerAliveInterval=0).

## Final findings (supersede the "S2 (Low)" line above)
- **S1, Low (follow-up):** R83 (b)'s pass line can be produced before the host-key check by a hostile network.
  Evidence: r1-run.ps1:3198 accepts any log line equal to `denied`; OpenSSH's stderr/-E vis mode keeps newlines
  (log.c LOG_STDERR_VIS = VIS_SAFE|VIS_OCTAL); item 7's log shows a mid-message \n landing as its own line
  (ossh-run-transcript.txt:175); server-chosen text (KEXINIT "Their offer", a disconnect reason) is logged at INFO.
  Reach: an on-path attacker who relays (a) and forges (b) makes PF15 pass without proving the run's settings. No
  trust rests on PF15; (a) cannot be forged. Sure: medium, by reading. Fix: record as a limit; reword the ruling's
  "ssh prints it only after..." (run-script-plan.md:5280-5281) as "on an honest network".
- **S2, Medium (fix, ruled):** the fetch call has no client time limit during key exchange and login on his
  9.5-based ssh.exe. Evidence: run.fetch.config (r1-run.ps1:97) sets no ServerAliveInterval; 9.5's ssh.c sets the
  packet timeout from ServerAliveInterval (0 = none) right after connect, and ssh_login gives ConnectTimeout only to
  the banner exchange. Row 2's deadline is checked only between attempts (r1-run.ps1:1017-1023). An endpoint that
  stalls after the banner holds row 2 past its 15 minutes with no stop text; RS's LoginGraceTime 20 (rs.yaml:86) ends
  it only on an honest RS with a live path. The ruling's "ConnectTimeout 10 also bounds the key exchange"
  (run-script-plan.md:5215) matches 9.5's man page, not its code. Before R81, ssh-keyscan's -T bounded the whole
  exchange. PF15 (a) shares the gap (no money at stake). Hostile extension: if an endpoint grants the "none" login,
  remote stderr reaches his console raw and his keystrokes go to it through the inherited stdin (Invoke-Native
  :216-219), and keepalives would be answered; it cannot touch the compare at :1032 or yield a credential. Sure:
  medium-high, by reading upstream's 9.5 tag (not Microsoft's tree), packet-read timeout behaviour from recall, not
  run. Fix: run.fetch.config gains `  ServerAliveInterval 15` and `  ServerAliveCountMax 4` after ConnectTimeout
  (R48's pair; his (b) hand paste already ran both lines on his ssh.exe); needs the advisor agent's ruling, gen-data,
  test 1, and his next PF15 (a) proves it live. Settling run (builder): banner-then-silence listener with
  -o ServerAliveInterval=0. Honest-network case flagged for the netcode-architect. Follow-up option: StdinNull yes.
- **Verdict:** no Critical or High. One Medium (S2) for a ruled fix; one Low (S1) as a follow-up. Q1-Q6 otherwise
  clean (notes above).
