# U8 security review: the R1 run script (spikes/netcode-proof-run/ at 3bbf2a15)

Reviewer: security-auditor. Started 2026-12-09. Read-only; this file is my only write.
Tree checked: `git diff --stat 3bbf2a15 -- spikes/netcode-proof-run/` is empty against the main folder's working tree
(HEAD 58bb5210, a checkpoint commit on top). No local agent memory folder exists in this container (`memory: local`,
nothing found under .claude/), so no earlier threat-model notes were loaded from memory; the threat model below is
rebuilt from the files.

## Plan
1. Threat-model pass: assets, trust boundaries, attacker positions, what reaches a public branch.
2. Read r1-run.ps1 (skipping 52-105), data/commands.json, data/replay.json, data/d1.json, README.md,
   tools/check-results.mjs, tools/gen-data.mjs, tests/.
3. Answer the brief's nine questions (plan, "U8: the review pass") one block each, as questions.
4. Own findings beyond the list.
5. Summary and "Not verified".

## Progress
- [ ] 1 threat model
- [ ] 2 reads
- [ ] 3 brief's list
- [ ] 4 own findings
- [ ] 5 summary

## 1. Threat model (own pass, before the brief's list)

### Assets
- A1 His laptop account and what it holds: the clone (its .gate folder), vms.txt, his Windows user name (in every
  absolute path), his GitHub credentials, his browser. The run must never become a way to run code there.
- A2 His home IPv4 address: RS and LG see it on every SSH connection and ping (fw-rs TCP 22 and fw-lg ICMP name it).
  README: "Type it only in Hetzner's console, never into a chat." Rows 22 and 23 (redact-check) exist to keep it, and
  every other non-VM address, out of what he sends.
- A3 The throwaway key npt_r1 (no passphrase): shell as npt on RS and LG for about 4 hours, from his address only.
- A4 The integrity of the results: what the container checks and what reaches a public branch (the R1 verdict).
- A5 Our container: the checker (tools/check-results.mjs) runs here on the file he drops; this session holds GitHub
  access (gh) and whatever its environment carries. A hostile archive must not read or run anything here.
- A6 The two Hetzner machines and the cost cap (he creates and deletes them; the script creates nothing that costs).

### Trust boundaries
- B1 GitHub raw -> his laptop (step 1's curl.exe), anchored by step 2's SHA-256 against the value he is given.
- B2 The script -> native programs (fixed full paths, signatures checked at row 0) and -> frozen files (.gate\npt-run,
  hashes checked at row 0; redact-check.mjs runs under node.exe).
- B3 Laptop <-> RS over SSH: RS's identity rests on row 2 (ssh-keyscan from the laptop + his typed last group of the
  fingerprint read on Hetzner's console). LG's identity rests on RS (accept-new through the ProxyJump).
- B4 RS/LG -> laptop: every remote stdout line the script parses, every remote stderr byte (passed straight to his
  console), and every file scp brings (single files and two `scp -r` folder copies: collect/ and s14/).
- B5 Laptop -> chat -> container: the zip he drops, unpacked here by `unzip` and read by check-results.mjs.
- B6 Container -> public branch: the verdict line and the archive's parts.

### Attacker positions considered
- P1 On-path between his home connection and Hetzner (ISP, his router, a hostile Wi-Fi): can impersonate RS to the
  laptop if row 2 lets a forged key through; cannot relay his public-key login to the real RS.
- P2 A compromised RS (its game server faces the internet for hours; LG's load is ours, the rest is not): controls
  every byte of B4, knows A2.
- P3 A program under his laptop account (accepted as-is by his 3b/5a: may read the key or change the results before
  he sends them).
- P4 Whoever can put a file into the chat in place of his, or edit it on the way: reaches A5 through B5.
- P5 Whoever can write the place the commit and SHA-256 come from (the README said "the READY post on the board";
  the fix pass changes it to the session's message to him).

### What reaches a public branch (B6)
- The archive's text files (summary.txt, collect/, s14/, probe/presence.txt, TRIAL-*, RS-LINES, SHA256SUMS,
  RAW-SHA256SUMS, s14-redact.txt, laptop-ping.txt), their entry NAMES (in SHA256SUMS too), and the verdict line.
  redact-check reads file CONTENTS only (redact-check.mjs:295-311: the name is printed, never scanned).
