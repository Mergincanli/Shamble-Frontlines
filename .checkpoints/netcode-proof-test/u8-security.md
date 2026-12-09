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

## Command log
- Refused by the guard (2026-12-09): one Bash line that did `cd <scratchpad>` and then wrote `secret.txt` by a
  relative redirect ("after a cd the guard cannot follow ... write to an absolute path"). Rerun in the form the guard's
  own message names (absolute paths, no cd), with the scratch files under the session scratchpad, not the repository.

## 2. Findings (each written when done)

### SEC-U8-1 (Medium): row 2's typed check is 22 bits, not 24, and an on-path party can grind it in the window
- **Where:** r1-run.ps1:948-954 (the fingerprint split into groups from the end, `$typed` against the last group only);
  README.md:161-168 (step 11); the plan's U8 brief line 4520 ("24 bits").
- **What goes wrong:** a SHA-256 fingerprint is 43 base64 characters. The last one carries 4 bits, not 6 (32 bytes =
  256 bits; 43 x 6 = 258), so the last group of four is 3 x 6 + 4 = 22 bits. Measured here: over 200,000 random
  digests the last character took exactly 16 values (`048AEIMQUYcgkosw`); a sample split reads `... p/gA`, last group
  `p/gA`, 22 bits. An on-path party (P1) sees RS's real key in the clear (the host key travels before encryption),
  can make the early keyscans fail (the loop retries every 30 s for 15 minutes), grinds an ed25519 key whose
  fingerprint ends the same (about 4.2 million tries on average: seconds on a GPU, a minute or two on a few CPU
  cores), then answers the next scan with it. He reads the real console, types the same four characters, and the
  forged key is pinned. That party cannot log into the real RS with his key, but it answers as RS from then on:
  every result, and every file scp writes on his laptop (see SEC-U8-3). The earlier automated review of 4aa4b3fc
  rated it Medium and said 24 bits (for-advisor.md:112-122); its "three groups, 72 bits" is 70 bits.
- **Fix:** he types the last two groups, with the space between them (8 characters: 22 + 24 = 46 bits, about 7 x 10^13
  tries, far beyond the 15-minute window); three groups (70 bits) if his Advisor wants margin. Compare
  `$groups[-2..-1] -join ' '` to his trimmed text. The prompt (`Type the last group of four ...`), README step 11 and
  the README test that holds the prompt word for word change with it. It changes one of his steps, so it goes to his
  Advisor with READY. Correct the plan's "24 bits".

### SEC-U8-2 (Medium): the container's checker reads outside the archive and has no bound on size or time
- **Where:** tools/check-results.mjs:45-53 (list, then `unzip -q` with no size or count limit), :55 (the walk keeps
  links as files), :60 (`readFileSync` follows a link), :66-70 (`sha256sum -c SHA256SUMS` runs BEFORE the check that
  SHA256SUMS lists exactly the archive's own files), and every `spawnSync` with no `timeout` or `maxBuffer`.
- **What goes wrong (all run here, in my worktree at 3bbf2a15, on archives I built in the scratchpad):**
  1. A SHA256SUMS line may name any absolute path, and sha256sum reads it before the name check. The verdict then
     tells the archive's author whether a container file exists and whether it equals a guess:
     `RESULTS: FAIL: SHA256SUMS does not list exactly ...` (hash right), `... /etc/hostname: FAILED` (wrong),
     `... /root/no-such-file-here: FAILED open or read` (absent). A line naming `/dev/zero` never ends: the checker
     was still running when `timeout 20` stopped it (exit 124).
  2. An entry stored as a symlink is restored by a plain Info-ZIP unzip (`/usr/bin/unzip` here: `RAW-SHA256SUMS ->
     <a file outside the folder>`), and the checker reads through it: with the plain unzip first on PATH, the verdict
     printed the outside file's first line (`RAW-SHA256SUMS holds a line that is no raw tarball's: TOPSECRET-canary...`).
     That needs the link target's hash in SHA256SUMS, so it reads only content the author already knows: in effect
     the same oracle as 1. This container's `unzip` is a wrapper that saves an outside link as a plain file
     (`/usr/local/bin/unzip`, links-stay-inside.so), so here 2 is blocked; a container or CI without that wrapper is
     not covered, and nothing in the checker states the dependency.
  3. No cap on the unpacked size or the entry count: a small zip that unpacks to gigabytes fills the temporary disk;
     `readFileSync` of an entry over 2 GB throws, and so does a link to a folder (EISDIR), ending with a stack trace
     instead of a verdict.
- **Who:** whoever makes the file he drops (a program under his account, P3, or anyone who swaps it in the chat, P4).
  His 3b/5a accepts that such a program could "change the results before I send them"; it does not accept a path
  into our container. The reach is small (a yes/no oracle and a hang), hence Medium.
- **Fix (check-results.mjs only; R4's plain `sha256sum -c` stays):** (a) before any unpack, refuse an entry that is
  not a regular file (`unzip -Z` long listing: the first character must be `-`), and refuse a total uncompressed
  size or entry count above a fixed cap (a results file is a few MB); (b) after the unpack, `lstat` every path and
  refuse anything but regular files and folders; (c) parse SHA256SUMS in JavaScript first: every line
  `^[0-9a-f]{64}  <name>$`, every name one of the archive's own files, the set equal to the others; only then run
  `sha256sum -c`; (d) `spawnSync(..., { timeout: 60000, maxBuffer: ... })` for unzip and sha256sum. Tests: one
  archive per case above, each refused with a fixed reason.

### SEC-U8-3 (Medium; the Windows half not verified): row 21's two `scp -r` copies let RS choose what is written on the laptop
- **Where:** r1-run.ps1:2038-2045 (`results.from_rs` entries ending in `/`, collect/ and s14/, copied with
  `Copy-Checked -Folder` into the results folder), :1945-1955 (`Copy-FromRs` adds `-r`), :1983-1993 (only the files
  RS's row-20 lines name are checked after the copy).
- **What goes wrong:** with `-r` the remote side names every file and folder it sends, and scp creates them under the
  target. Upstream OpenSSH 8.0+ refuses a received name holding `/` or equal to `..` (the CVE-2019-6111 fix). On
  Windows a name like `..\..\x` or one with `:` (a drive-relative path or an alternate data stream) holds no `/`.
  Whether Windows' inbox scp (OpenSSH for Windows 8.1p1 on most Windows 10/11; 9.x with SFTP mode on newer 11
  builds) also refuses `\` and `:` is not verified here. If it does not, a compromised RS (P2), or an impersonated one
  (P1 through SEC-U8-1), can write outside the results folder, for example a script into his Startup folder, which
  runs under his account at the next logon. Even with names kept inside, RS can add files that row 20's lines never
  named: Copy-Checked checks only the named ones, they land in the results, Write-ResultsArchive packs every file of
  the folder (:2190-2205), and check-results.mjs:99-100 accepts any name under `collect/` or `s14/`.
- **Fix:** no `-r`. One scp per row-20 line under collect/ and s14/, each to an explicit local FILE path (when the
  target is a file, scp writes there whatever name the server sends), each name first held to
  `^(collect|s14)/[A-Za-z0-9._-]+(/[A-Za-z0-9._-]+)*$` with no `.` or `..` part, so RS's text never becomes a path
  unchecked; then refuse (row 21's stop) any file in the results folder that no RS line or laptop name accounts for.
  The legitimate names are few and fixed (collect: judge.txt, lg-cpu.txt, tarball.sha256, verdicts.json, from
  tests/fixtures/trial-sequence/4-collect/tree.txt; s14: npt-s14's kernel.txt, server-run<N>.json, bursts-run<N>.json,
  client-run<N>.json (spikes/netcode-proof/ops/sbin/npt-s14:60-78), then r1.sh's summary.txt, INVALID-s14.txt,
  rerun-R2.txt, browser-stamps.txt and the same npt-s14 set under rerun/ (r1.sh:725-750)).
  The copies stay inside R49's one 5-minute budget. Check his scp's version on the preflight day (`ssh -V` already
  prints it at PF8).

### SEC-U8-4 (Low): file names in the results are never redacted, and they reach the public branch
- **Where:** redact-check.mjs:295-311 (the d17acc97 copy: names are printed, never scanned); r1-run.ps1:2168-2176
  (RAW-SHA256SUMS and SHA256SUMS, which list every name, are written after row 23's redaction); check-results.mjs:48
  (a name may be any `[A-Za-z0-9._-]` parts, so `203.0.113.9.txt` passes).
- **What goes wrong:** RS sees his home address on every SSH connection. A compromised RS (P2) can name a file under
  collect/ or s14/ after it, for example `s14/<his address>.txt` with clean contents. Rows 22 and 23 pass (contents
  only), the name goes into SHA256SUMS and the archive, the checker passes it, and the public branch carries his
  address. r1.sh's own names hold no address, so this needs P2.
- **Fix:** the per-name pattern of SEC-U8-3 on the laptop, and in check-results.mjs an exact list for collect/ and s14/
  (r1.sh's names above), or at least the refusal of any name part that is four dot-separated numbers or holds `:`.

### SEC-U8-5 (Low): the checker's verdict line quotes text from the archive
- **Where:** check-results.mjs:49 (an entry name), :67 (a sha256sum output line, which carries a name from
  SHA256SUMS), :74 (a RAW-SHA256SUMS line), :121 (a SAMPLE-branches line), :125 (summary.txt's verdict words).
- **What goes wrong:** the one line the session reads, reports and may post holds whatever the archive's author wrote:
  words aimed at the session, or terminal escape bytes. The archive is data; R60 already rules the same for the
  script ("never a screen line's or a file's text").
- **Fix:** name the file, the line number and a fixed reason only, as R60 does; where a value must show, keep only
  `[ -~]` and at most 80 characters.
