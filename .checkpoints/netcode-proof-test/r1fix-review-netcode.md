# R1-FIX set 1: netcode-architect review (2026-12-11)
Diff: 632868c8..4d2442b1 -- spikes/netcode-proof-run, run-script-plan.md. One review pass (lean rules).
Plan: answer Q1-Q6 with file:line; findings as I go; verdict last.

## Status
- [x] read ruling R81-R84 (plan :5153-5607), ask, coordinator notes, builder addendum
- [x] read script diff (non-generated hunks)
- [ ] Q1 row 2 loop + restart
- [ ] Q2 R82 pins (jump, scp, row 8, row 10)
- [ ] Q3 PF15
- [ ] Q4 replay
- [ ] Q5 UTF-8 / BOM
- [ ] Q6 gen-data

## Notes (one line per finding)
- Q1 read: Read-HostKeyLine r1-run.ps1:974-986 writes fetch-config from nothing (Write-RunFile FileMode.Create :153)
  and deletes fetch-known_hosts (:978) on EVERY call; Invoke-Row2 :1015 makes SshDir before the loop; loop :1017-1024
  checks deadline only after a failed attempt, waits min(30, left) (:777-782). 15 min = 31 attempts on instant fails
  (run-rows test 7 asserts fetches.length 31, tests/run-rows.test.mjs:2663). Restart: deadline = this start's Start
  (:1014); pin line 'npt-rs ' + Substring (:1034), journal/pair key from line.Split(' ')[2] (:1036-1037): same format as
  ssh-keyscan's (`<RS> ssh-ed25519 <key>`, port 22 no brackets; container item 1).
- Q2 read: RS and LG generate only ed25519 host keys (rs.yaml:8, lg.yaml:7 `ssh_genkeytypes: [ed25519]`); no Kex/HostKey
  lines in 00-npt.conf (rs.yaml:76-96, lg.yaml:59-72). Pins match the only key type the servers have; 9.6p1 default
  server KEX offers curve25519-sha256 (container "Their offer"). One config, no Host * block, -F skips system config:
  jump uses npt-rs block (ProxyJump passes -F), inner npt-lg block. Row 8's -o accept-new (:1214) is outer-only.
  scp gets -F (:2047-2055). ProxyJump on Windows (binary, -F with a space) is N18's pre-existing open point, not R82's.
- Q5 source: Win32-OpenSSH misc.c w32_fopen_utf8 (PowerShell/openssh-portable latestw_all, read 2026-12-11): the
  write-side UTF-8 BOM fwrite is commented out; read mode skips a leading UTF-8 BOM; mode passed to _wfopen_s unchanged
  (CRT default text mode: CRLF possible, handled). So ssh.exe writes no BOM in known_hosts. Sure: high for the branch,
  medium that 9.5p2 matches it. Raw UTF-8 decode is fail-closed (false fail, never false pass), and PF15 runs the same
  Read-HostKeyLine on the same ssh.exe before any machine. No finding.
- Q2 source: upstream ssh.c V_9_6_P1 (read 2026-12-11): ProxyJump -> ProxyCommand adds "-F <config>" when -F was given,
  never the outer -o options. So the jump ssh reads npt-rs's block (R82 pins, HostKeyAlias npt-rs, pinned key,
  StrictHostKeyChecking yes) and row 8's -o accept-new reaches only npt-lg. Sure: high (upstream), Windows: N18 open.
- Q3 read: PF15 :3176-3201; needs PF8 :3272; folder :3298; order embed; sample_needs unchanged (:3273). check-results
  reads data.preflight.order less PF14 (tools/check-results.mjs:185). Texts: GitHub down / port 22 blocked -> a_line + b;
  key changed -> a_key + b. (a)'s ssh lines reach screen; (b)'s go to -E log only. Proves what point 6 says; one nuance:
  GitHub's server is not OpenSSH, so Windows ssh.exe vs an OpenSSH 9.6p1 server first meet at row 2 (container covers
  Linux client vs 9.6p1). Low wording follow-up.
- Q4 read: old vs new replay embed compared (node, read-only): walks array identical (96), pool len 146 both, only
  pool[2] and keys[2] differ. The replay never held "a key after two tries" / "no key in 15 minutes": those are
  run-rows WALKS (tests/run-rows.test.mjs:268, :271) and R1-FIX tests 2/4/7 (:2613-2664, 31 fetches, khBefore false).
  Stand-in writes fetch to $script:Paths.FetchKnownHosts (:2998-2999) = State.Paths (Invoke-RunMode :3367-3368).
- Q6 read: gen-data asserts R81/R82/R83 quoted words by literal regex (tools/gen-data.mjs:959, :963, :974); embed values
  from or deepEqual to the parsed JSON block; README blocks against README.md (r84Misses, white space folded).
  source.commit = 36614238 but source.sections hashes the addendum (not in 36614238): label only; owed regeneration.
- FINDING F1 (Medium): fetch config has no ServerAliveInterval, so after the banner the KEX and the none-auth reads have
  no client timeout (ssh.c V_9_6_P1: ssh_packet_set_timeout(server_alive_interval, count); sshconnect.c ssh_login uses
  timeout_ms only for kex_exchange_identification). Ruling's "ConnectTimeout 10 also bounds the key exchange" (plan
  :5215) is wrong. A silent path loss / RS freeze after the banner hangs row 2 up to Windows keepalive (~2 h) on paid
  machines, no message; old ssh-keyscan had -T 5. Tiny window; workaround Ctrl+C + restart. Fix: add R48's
  ServerAliveInterval 15 / ServerAliveCountMax 4 to run.fetch.config (9.5p2 accepted both in his (b) paste), or at least
  correct the ruling's sentence and record the residual risk.
- FINDING F2 (Low): data's source.commit 36614238 cannot regenerate (addendum missing); tracked regeneration at the final
  plan commit, with the R39-R49 test's pin.
- FINDING F3 (Low): point 6 reach wording (GitHub not OpenSSH).
- F1 VERIFIED (2026-12-11, container OpenSSH_9.6p1 client, loopback, no files): node listener on 127.0.0.1:42722
  sends an SSH banner then stays silent. ssh -F /dev/null with the fetch config's options as -o (ConnectTimeout 10):
  `timeout 45` killed it at 45 s (exit 124, no message). Same plus ServerAliveInterval 15 / ServerAliveCountMax 4:
  exit 255 at 60 s, "Connection to 127.0.0.1 port 42722 timed out". Listener stopped by its pid. ssh_config(5) at
  V_9_6_P1 claims ConnectTimeout covers "the initial SSH protocol handshake and key exchange": the code does not.
  Windows 9.5p2 not tested (same ssh.c/packet.c lineage). A live wedged sshd is cut by RS's LoginGraceTime 20; the
  hang needs silence without FIN/RST after the banner (host freeze, path loss).
