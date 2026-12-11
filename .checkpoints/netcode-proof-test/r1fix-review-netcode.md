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
