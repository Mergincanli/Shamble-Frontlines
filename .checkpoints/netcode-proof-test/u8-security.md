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
- [x] 1 threat model
- [x] 2 reads
- [x] 3 brief's list
- [x] 4 own findings (numbered with the list's, in section 2)
- [x] 5 summary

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
- P2 A compromised RS: controls every byte of B4 and knows A2. Narrower than "internet-facing": under 1a fw-rs has
  four rules with one source each (d1.json `firewall_rules_for_his_address`), so RS is reached by those sources only
  (his address on TCP 22; which sources the other three name was not read). P1 through SEC-U8-1 is the likelier way
  to stand in RS's place.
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
- SEC-U8-2's second case needed the plain Info-ZIP unzip. No environment-variable prefix was used: the driver
  `<scratchpad>/u8sec/mk/drive-plain.mjs` sets `process.env.PATH` inside itself (a scratch bin folder holding a link
  to /usr/bin/unzip first) and then imports check() from my worktree's check-results.mjs. Nothing was refused there.
- Run in my worktree (.gate/u8-security at 3bbf2a15) only: check-results.mjs on six scratch archives,
  `node tools/gen-data.mjs --check` (read-only; all seven `same`), one node one-liner (the fingerprint bits). In the
  main folder: reads, greps, sha256sum of the four frozen files, `git diff --stat` between commits. No test or
  mutation in the main folder.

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
- **Fix:** he types the last eight characters (two groups: 22 + 24 = 46 bits, about 7 x 10^13 tries, far beyond the
  15-minute window); twelve (70 bits) if his Advisor wants margin. Hetzner's console shows the code ungrouped
  (README step 11), so he types them straight: compare `$groups[-2] + $groups[-1]` with his text with all white space
  removed (`-replace '\s', ''`), case-sensitive as today. The prompt (`Type the last group of four ...`), README step 11 and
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
- **Fix (check-results.mjs only; R4's plain `sha256sum -c` stays):** (a) before any unpack, refuse a link entry (`l`
  as the first character of `unzip -Z`'s long listing; ordinary entries show `-` or `?` there, as the `?rw-------`
  lines above do, and the laptop's .NET Framework writer was never listed here), and refuse a total uncompressed
  size or entry count above a fixed cap (a results file is a few MB); (b) after the unpack, `lstat` every path and
  refuse anything but regular files and folders: this is the rule that holds whatever (a) misreads; (c) parse SHA256SUMS in JavaScript first: every line
  `^[0-9a-f]{64}  <name>$`, every name one of the archive's own files, the set equal to the others; only then run
  `sha256sum -c`; (d) `spawnSync(..., { timeout: 60000, maxBuffer: ... })` for unzip and sha256sum. Tests: one
  archive per case above, each refused with a fixed reason.

### SEC-U8-3 (Medium as verified; High if Windows' scp accepts `\` or `:` in a server-sent name): row 21's two `scp -r` copies let RS choose what is written on the laptop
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
- **What decides the severity:** one unverified fact (Not verified, item 1). If Windows' scp keeps every received name
  inside the target, this stays Medium (extra files only). If it accepts `\` or `:`, it is High: an on-path party
  reaches it through SEC-U8-1, with no compromise of RS needed. P2 itself is narrower than an internet-facing
  server: d1.json's `firewall_rules_for_his_address` gives fw-rs four rules with one source each under 1a (which
  sources was not read), so RS's game ports are not open to everyone.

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

### SEC-U8-6 (Low): R61's pattern misses forward-slash and lower-case forms of a Windows path
- **Where:** check-results.mjs:35 (`/[A-Za-z]:\\/`) and :60 (`l.includes("\\Users\\")`).
- **What goes wrong:** `C:/Users/<name>/...`, `file:///C:/Users/<name>/...` and `..\users\<name>` pass. The script
  itself writes the first form (Write-SshConfig, r1-run.ps1:905-908, turns `\` into `/`), and node prints the second
  in a stack trace. As built neither reaches the results (the SSH config stays in .gate\npt-run-ssh; node's stderr
  reaches his console only), so R61 holds today; this is about the backstop for a later change.
- **Fix:** `/(?<![A-Za-z])[A-Za-z]:[\\/]/` (the look-behind keeps `https://` out) and `/[\\/]users[\\/]/i`; run the
  widened rule over every walk's results, as R61's brief asked, and report any hit.

### SEC-U8-7 (Low): curl.exe reads his own curl config file
- **Where:** data/commands.json `run.laptop."run 1 #1"` (row 1, and PF13 through Invoke-Row1): `--fail --silent ...`
  with no `-q` first.
- **What goes wrong:** curl loads a `.curlrc` or `_curlrc` from %CURL_HOME%, %USERPROFILE% or %APPDATA% unless `-q` is
  its first argument (curl's manual; not fetched here). Such a file can add `--insecure`, `--proxy` or `--resolve`,
  which N9's removal of the proxy variables does not cover. Under 3b this is his account as it is, and row 2 still
  catches a swapped RS (a wrong A record only swaps which of vms.txt's two addresses is scanned), so the reach is nil
  today.
- **Fix:** `-q` as the first argument of `run 1 #1` (one cell; PF13 and the replay share it).

### SEC-U8-8 (Low): step 2 compares 64 hex characters by eye, against a source the README still calls "the READY post"
- **Where:** README.md:16 and :53-56; data/commands.json `PF0 #1`.
- **What goes wrong:** people compare the first and last few characters of a long hash. The SHA-256 is the only anchor
  of step 1's download: a commit id alone is not one (GitHub serves a fork's commit under the parent repository's raw
  URL; known behaviour, not verified here), and every frozen file's hash and every program's signer chain from the
  script's own bytes. The main session has already settled that the README names the commit and SHA-256 from its
  message to him, not the board's post; that fixes the source.
- **Fix:** let PowerShell compare: `(Microsoft.PowerShell.Utility\Get-FileHash '<path>' -Algorithm SHA256).Hash -eq
  '<the SHA-256 from my message>'`, which must print `True`. This changes PF0's cell and one of his steps (his Advisor
  sees it with READY); if it is not taken, keep the eye compare and add "every character".

### SEC-U8-9 (Low): what runs inside the PowerShell process is neither signature- nor hash-checked
- **Where:** r1-run.ps1:15-27 and every module-qualified call (NetSecurity\, NetConnection\, Microsoft.PowerShell.*\);
  r1-run.ps1:797-801 (`Add-Type -MemberDefinition` for SetThreadExecutionState).
- **What goes wrong:** a module-qualified command loads its module by name from $env:PSModulePath, whose first entry is
  his own Documents\WindowsPowerShell\Modules; -NoProfile does not change that. Add-Type on Windows PowerShell 5.1
  compiles C# by running the .NET Framework's csc.exe, with its source and DLL in %TEMP%, then loads the DLL. Both
  run code in the script's own process from places his account can write, and neither is on N1's list or row 0's
  hashes. His 3b/5a accepts his account as it is, so this is no new risk; but the plan's and 3b's description ("its
  programs checked by signature, its files by hash") is wider than what is checked. Module load order and csc's use
  are from Microsoft's documented behaviour as I know it, not run on 5.1 here.
- **Fix (cheap, optional):** set `$env:PSModulePath = 'C:\Windows\System32\WindowsPowerShell\v1.0\Modules'` on the
  line after N3 (before the first module-qualified call at :27) and check it in Test-RunEnvironment; name csc.exe in
  the plan's list of what runs. Otherwise record both as part of 3b's residual, in words his Advisor can read.

### SEC-U8-10 (Low): the "never send" list leaves out screenshots
- **Where:** README.md:29-34.
- **What goes wrong:** he often sends screenshots (history.md: the create-form screenshots of 28-29 November). A
  screenshot of the window shows paths with his Windows user name and the results path; one of Hetzner's Firewalls
  page after step 7 shows his home address, which README.md:113 keeps out of every chat.
- **Fix:** add to the list: "a screenshot of this window, or of Hetzner's Firewalls page while your address is in it".

### SEC-U8-11 (Low): the container does no address check of its own before the public branch
- **Where:** check-results.mjs (no address or token scan; R61 looks only for Windows paths).
- **What goes wrong:** the only address and token check is the laptop's (rows 22 and 23). A program under his account
  (P3) can change redact-check.mjs after row 0 hashed it (it runs hours later) or the archive after row 24. His 3b
  accepts that results may be changed; the public branch would then still carry whatever the laptop let through, his
  address included.
- **Fix:** before anything from the archive is pushed, the container runs its own copy of the frozen redact-check
  (d17acc97) over the unpacked files and over the list of entry names (which also covers SEC-U8-4), with the two kept
  addresses as its VM list where the session holds them, else each address finding read by hand before the push.

### SEC-U8-12 (Low): the run day starts the script with no check that it is still the reviewed file
- **Where:** README.md:149-153 (step 10 starts `run` directly); README.md:50-56 (step 2's check is the preflight day's
  only); tests/rows.json:1033-1034 (N31: "Get-FileHash against READY's SHA-256, then `preflight` (and later `run`)").
- **What goes wrong:** days can pass between preflight and the run. His approvals paste is "at the commit your
  preflight ran" (README.md:101-103), but nothing on the run day ties the file on disk to it: a second download at
  another commit, an editor's save or a sync tool would go unseen. (A hostile program changing it is 3b's residual.)
- **Fix:** step 10 starts with step 2's check (or SEC-U8-8's `-eq` form), about half a minute of his time; his
  Advisor sees the added step with READY.

## 3. The brief's list, answered as questions

1. **Row 2's host-key check (the last four characters).** Is it strong enough? No: 22 bits, not 24, and an on-path
   party can grind it inside the window. SEC-U8-1 (Medium): two groups (46 bits). The rest of row 2 is sound: the key
   is pinned only after his match and only for `npt-rs` (HostKeyAlias), known_hosts is written from nothing
   (r1-run.ps1:955-957), every later call has StrictHostKeyChecking yes and BatchMode yes (:908), the 15-minute bound
   is checked again after he types (:954), and the comparison is case-sensitive (`-cne`), as base64 needs.
2. **RS-LINES (R55), written after row 23's redaction.** Can it carry anything the redaction would have caught? No.
   Each line must match `^[0-9a-f]{64}  (?:trial\.tar\.gz|bringup\.tar\.gz)$`, anchored, before it is written
   (r1-run.ps1:2159-2167; a line of another form is row 24's stop through the catch at :2181-2184), and the checker
   applies the same form and refuses a name twice (check-results.mjs:77-81). Only 64 hex digits and two fixed names
   can pass. No finding. (The names the other post-redaction files list are a different matter: SEC-U8-4.)
3. **N1's list with R38's two programs.** Are whoami.exe and PING.EXE checked like the rest? Yes, as R38 words it
   (plan :3834-3835: "N1's list adds `C:\Windows\System32\whoami.exe` and `C:\Windows\System32\PING.EXE`, with the
   expected signer Microsoft"): the program table holds exactly those two full paths (r1-run.ps1:42-43), data
   `run.signed` and d1.json's `trusted_programs.signature_checked` hold all eight, and Test-ProgramSigner
   (:831-836) asks Valid and O=Microsoft Corporation (O=OpenJS Foundation for node.exe); row 0 (:854-858) and PF4 (:2460-2466) check each by its fixed full path, and PF4 stops preflight
   at once (R54). What the check proves: a Valid Authenticode status and an O=Microsoft Corporation (or OpenJS
   Foundation) signer. It does not tell one Microsoft binary from another, and it is checked at row 0 while the
   programs run for hours. Both need write access to System32 or Program Files, i.e. an administrator, which the
   threat model leaves out. Not verified: that Windows PowerShell 5.1's Get-AuthenticodeSignature reports the
   catalog-signed inbox programs (whoami, PING, curl, the OpenSSH set) as Valid with that subject on his build; PF4
   shows it on the preflight day. No finding; see SEC-U8-9 for what runs in-process.
4. **Step 8's passphrase-less key.** Acceptable under 3b/5a? Yes. With BatchMode yes a passphrase would need
   ssh-agent, a Windows service that is off by default and needs an administrator to start; a passphrase guards
   only a copied file, while a program under his account (the accepted residual) could read the key or log his typing
   anyway. The key opens RS only from his address (fw-rs TCP 22) and LG only through RS, for about 4 hours.
   `-C npt-r1` (README.md:126) keeps `<user>@<host>` out of the public half that Hetzner stores. Step 15 deletes it in
   Hetzner and on disk. No finding.
5. **R60 and R61: can his Windows user name reach the public results branch?** Not as built. The replay's fault
   reasons are ids, row numbers, line numbers and raw file names (r1-run.ps1:2862-2875). s14-redact.txt holds, when
   clean, only the count line (redact-check.mjs:385); its finding lines (`relative(cwd, file)`, which can hold
   `..\..\Users\<name>`) are written only when row 22 then stops (r1-run.ps1:2089-2092), so no archive is made.
   summary.txt holds fixed words and RS's lines. The archive stores names and times only (ZipArchive, :2190-2205).
   The full path appears only on his screen (`Your results file: <path>`), which the README keeps out of the chat.
   SSH sends no local user name (User npt) and scp sends only remote paths. R61's backstop has one gap
   (SEC-U8-6, Low). What the results file can hold: RS's selected files, TRIAL-*, the laptop-made files, and N27's
   saved outputs after a stop at rows 4, 6, 7 or 9. All pass row 23. The names are the gap (SEC-U8-3, SEC-U8-4).
6. **check-results.mjs on an untrusted archive.** Is it safe to run on whatever he drops? Partly. Its name rule
   refuses absolute paths, `..`, backslashes, folders and duplicates (:48-50); the temporary folder is mkdtemp's
   (random) and is removed in `finally` (:51, :128-130; rmSync does not follow links). But it reads outside the
   archive and has no bounds: SEC-U8-2 (Medium, run here). It quotes archive text in its verdict: SEC-U8-5 (Low). It
   does no address check of its own: SEC-U8-11 (Low).
7. **The fetch: curl.exe from raw.githubusercontent.com at READY's commit, then the SHA-256 before any run.** Is that
   a sound anchor? Yes, if the SHA-256 comes from his chat with the session (the settled README change) and is
   compared exactly. HTTPS with curl's `-f` saves no error page. Everything else chains from the script's bytes: the
   frozen files by hash (row 0, PF3), the programs by fixed path and signer. Weak points: the eye compare
   (SEC-U8-8) and no re-check on the run day (SEC-U8-12). Between his check and the start, a program under his
   account could swap the file; that is 3b's residual.
8. **Preflight's writes (R51), the lock, the README's "never send" list.** Does preflight write only where R51 says?
   Yes, by reading. PF1-PF7 write nothing and run before the lock. Open-PreflightFolder takes N14's lock first, then
   makes a new `.gate\npt-replay\<start id>\` and refuses one that already exists (:2406-2420). PF8's empty config,
   PF10's SSH config, every walk's clone, journal, run folder and known_hosts (:2666-2693, the stand-in scp :2759-2761),
   replay-screen.txt (:2888) and the SAMPLE (:2931-2985: results, raw and the zip under the folder) all stay inside
   it. PF13 writes nothing. PF14 reads his real vms.txt for row 23 (read only). The walks' own locks are the clones'
   (:2838, :2848), and the real lock's handle is kept apart (:2415-2416), so a walk never frees it. The lock itself:
   a FileStream with FileShare None on `.gate\npt-run.lock`, held until the process ends (:804-812). Another program
   under his account can hold it, which only stops a start. The never-send list misses screenshots (SEC-U8-10).
9. **The README's mention of the board.** Does the repository hold the board's address or a post? No. README.md:16
   names "the READY post on the board" with no address, and nothing in spikes/netcode-proof-run/ holds a board URL or
   post (grep: the README's line 16 is the only hit outside the generated block). The fix pass's settled change (the
   commit and SHA-256 from the session's message) removes the mention. No separate finding (see SEC-U8-8).

## 4. Input coverage (the anti-cheat table, adapted: no player action reaches this code)
| Input from an untrusted side | Where it is checked | Gap |
|---|---|---|
| vms.txt | Read-Vms, r1-run.ps1:820-827: exactly two distinct IPv4s, N28's pattern and refusals | none |
| The DoH answer (curl) | Invoke-Row1, :876-888: one A record, one of vms.txt's two | his .curlrc (SEC-U8-7) |
| RS's scanned host key | :936 `<hostline>` pattern; :948-954 his typed last group | 22 bits (SEC-U8-1) |
| RS and LG stdout, every row | fixed-form parsing; a value is reused only after its pattern (Format-RemoteCommand :600-614; `<publine>`, `<hostline>`, `<s>`, `<LG>`) | none found |
| Remote stderr | not captured (P6, by design): raw to his console | RS can print lines that look like the script's; the script's own last line always comes after every remote call, and a file he sends goes to our chat only: accepted, no finding |
| scp of one file | Copy-Checked, :1975-1994: SHA-256 against RS's line, to a fixed local path | none |
| scp -r (collect/, s14/) | only the files RS's lines name are hashed | RS names what is written (SEC-U8-3) |
| Names in RS's sums lines | used only as paths to hash (:2042) and must reappear in SHA256SUMS (:2175, else row 24 stops) | none |
| File names in the results | none | SEC-U8-4 |
| The journal | ConvertFrom-JournalText, :269-285: strict, a cut or odd line stops | none |
| The frozen files | row 0 and PF3 hashes | used hours later (3b's residual) |
| The programs | fixed full paths, row 0 and PF4 signer check | in-process modules and csc (SEC-U8-9) |
| The archive, in the container | check-results.mjs | SEC-U8-2, SEC-U8-5, SEC-U8-11 |

## 5. Summary
- 12 findings: Critical 0, High 0, Medium 3, Low 9.
- Medium: SEC-U8-1 (row 2's typed group is 22 bits and can be ground; type two groups), SEC-U8-2 (the checker reads
  outside the archive and can hang, shown here; parse SHA256SUMS first, refuse links, bound size and time), SEC-U8-3
  (row 21's `scp -r` lets RS name what is written on his laptop; copy file by file to fixed paths). SEC-U8-3 becomes
  High if Windows' scp accepts `\` or `:` in a server-sent name (Not verified, item 1): then an on-path party reaches
  his laptop's files through SEC-U8-1.
- Low: SEC-U8-4 (names not redacted), -5 (the verdict quotes archive text), -6 (R61's pattern), -7 (curl's config
  file), -8 (eye compare of the SHA-256), -9 (in-process modules and Add-Type), -10 (screenshots in the never-send
  list), -11 (no container-side redaction), -12 (no SHA-256 re-check on the run day).
- Confirmed sound, by reading the parts named (r1-run.ps1 outside :52-105 in full; data/commands.json's run, reads,
  values and preflight sections; d1.json's items; replay.json's walk list and env; check-results.mjs in full;
  gen-data.mjs's reads, writes and block check; tests/ by name and the checker's edits): the remote commands' values
  (patterns before use, no quote or backslash: PF9), the pinned SSH config (-F, IdentitiesOnly, ForwardAgent no,
  BatchMode, StrictHostKeyChecking), RS-LINES' form, R51's write boundary and the lock, the journal parser, the
  no-user-name property of every file the results or SAMPLE hold as built.
- The skipped block is what the data says: `node tools/gen-data.mjs --check` in my worktree printed `same` for all six
  data files and for r1-run.ps1's generated block (it compares the block byte for byte with what the data produce,
  gen-data.mjs:1910-1923; tests/frame.test.mjs:105-147 asserts the same). The four frozen files' SHA-256s in the data
  equal the working tree's files, `git diff --stat d17acc97 3bbf2a15 -- spikes/netcode-proof/` is empty, and
  gen-data.mjs:1290-1291 ties redact-check's hash to the pre-push hook's EXPECTED (Stop B's recorded value).
- gen-data.mjs runs no program and reads no network: it reads the plan, the frozen tree and R1.md, and writes its six
  outputs and the .ps1's block only with `--commit` (:1926-1937); `--check` writes nothing.
- SEC-U8-1, -8, -10 and -12 change his steps or README words: they go to his Advisor with READY.
- Under the LEAN rule (fixes for Critical, High and a real defect at Medium), SEC-U8-1 to -3 are fix-pass items; the
  Lows become follow-ups unless the fix pass takes the one-line ones (-6, -7, -10).

## 6. Not verified (and how to check)
1. Whether Windows' inbox scp refuses a server-sent name holding `\`, `:` or a drive form, in legacy SCP mode
   (OpenSSH for Windows 8.1p1) and in SFTP mode (9.x): read scp.c's sink() and sftp-client.c's download_dir at the
   shipped Win32-OpenSSH tag, or run his scp -r against a test server that sends `..\x` (SEC-U8-3).
2. Which OpenSSH his laptop has: PF8 prints `ssh -V` on the preflight day.
3. That raw.githubusercontent.com serves a fork's commit under the parent repository's name (SEC-U8-8): fetch a known
   fork-only commit through the parent's raw URL (a web check; not done, no fetch in this review).
4. curl's config-file search on Windows and `-q` (SEC-U8-7): curl's manual, `-K/--config` and `-q/--disable`.
5. Windows PowerShell 5.1's module autoload order for module-qualified names, and Add-Type's use of csc.exe and %TEMP%
   (SEC-U8-9): Microsoft's about_PSModulePath and Add-Type pages, or Process Monitor on his laptop.
6. That Get-AuthenticodeSignature on 5.1 reports the catalog-signed inbox programs as Valid with O=Microsoft
   Corporation on his build: PF4 shows it on the preflight day.
7. That ProxyJump's child ssh gets `-F` and resolves to System32\OpenSSH\ssh.exe: row 8, as PF10's comment says.
8. Whether his 5.1 window interprets VT escape sequences in remote stderr.
9. Whether the session that pushes results to the public branch runs redact-check (its pre-push mode reads contents
   and commit messages, not names): that push step's own code (SEC-U8-11, SEC-U8-4).
10. That Node's rmSync removes a link without following it: Node's fs.rm documentation.
11. The grind rates behind "seconds on a GPU, a minute or two on CPU cores" (SEC-U8-1) are general knowledge; the
    22 bits are measured here.
12. Not run: the repository's 154 tests (the brief says they pass); only gen-data's `--check` was run.
13. Not read line by line: tests/ beyond each test's name, preflight.test.mjs's checker edits (:640-700) and the
    commands test names; gen-data.mjs beyond its I/O, its laptop-call parser (:1293-1301) and the block and frozen-hash
    code; replay.json's walks beyond their names and env; DROPPED.md (not in the brief's list). The README was read in
    full, data/commands.json in the sections named in section 5.

## Recipe for the test archives
Built on 2026-12-09 in the session scratchpad, which a container restart loses:
/tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/. Any new empty
folder works; the commands below spell out that one. The checker in every run was my worktree's copy at 3bbf2a15,
/home/user/Shamble-Frontlines/.gate/u8-security/spikes/netcode-proof-run/tools/check-results.mjs, in results mode.
Python writes each entry's time at build time, so a rebuilt archive's bytes and SHA-256 differ from mine. The
verdicts do not depend on them. o-real's /etc/hostname line is the hash of this container's hostname file, computed
when it is built.

### The three scripts, word for word
/tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/mk/mkzip.py (the link archive):
```python
import sys, zipfile, hashlib, stat
# mkzip.py <out.zip> <link target> <file whose bytes the link resolves to>
out, target = sys.argv[1], sys.argv[2]
secret = open(sys.argv[3], 'rb').read()
def h(b): return hashlib.sha256(b).hexdigest()
summary = b"builds: x\n"
rsl = b""
files = {"summary.txt": summary, "RS-LINES": rsl}
# RAW-SHA256SUMS is a symlink whose content (the link target) is `target`; sha256sum -c follows it, so its listed
# hash is the target file's content hash.
lines = [h(summary) + "  summary.txt", h(rsl) + "  RS-LINES", h(secret) + "  RAW-SHA256SUMS"]
sums = ("\n".join(sorted(lines, key=lambda l: l[66:])) + "\n").encode()
with zipfile.ZipFile(out, "w") as z:
    for n, b in files.items():
        z.writestr(n, b)
    zi = zipfile.ZipInfo("RAW-SHA256SUMS")
    zi.create_system = 3
    zi.external_attr = (stat.S_IFLNK | 0o777) << 16
    z.writestr(zi, target)
    z.writestr("SHA256SUMS", sums)
```
/tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/mk/mkzip2.py (the four o-* archives):
```python
import sys, zipfile, hashlib
# mkzip2.py <out.zip> <absolute path named in SHA256SUMS> <hash to claim for it, or "real">
out, path, claim = sys.argv[1], sys.argv[2], sys.argv[3]
def h(b): return hashlib.sha256(b).hexdigest()
if claim == "real":
    claim = h(open(path, "rb").read())
files = {"summary.txt": b"builds: x\n", "RS-LINES": b"", "RAW-SHA256SUMS": b""}
lines = [h(b) + "  " + n for n, b in files.items()] + [claim + "  " + path]
with zipfile.ZipFile(out, "w") as z:
    for n, b in files.items():
        z.writestr(n, b)
    z.writestr("SHA256SUMS", ("\n".join(lines) + "\n").encode())
```
/tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/mk/drive-plain.mjs (the checker with the plain Info-ZIP unzip first on PATH, set inside the script):
```js
// Runs check-results.mjs's check() with the plain Info-ZIP unzip (/usr/bin/unzip) first on PATH, as a container or CI
// without this container's links-stay-inside wrapper would. Usage: node drive-plain.mjs <checker> <mode> <zip> <bindir>
import { mkdirSync, symlinkSync, existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const [checker, mode, zip, bindir] = process.argv.slice(2);
mkdirSync(bindir, { recursive: true });
if (!existsSync(join(bindir, "unzip"))) symlinkSync("/usr/bin/unzip", join(bindir, "unzip"));
process.env.PATH = `${bindir}:${process.env.PATH}`;
const { check } = await import(pathToFileURL(checker).href);
console.log(check(mode, zip).line);
```
The canary file, /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/secret.txt:
37 bytes, one line, `TOPSECRET-canary-1234 not a sum line` and an LF (not a secret; I wrote it with the Write
tool). The same by command: `printf 'TOPSECRET-canary-1234 not a sum line\n' > /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/secret.txt`
(not run in that form).

### The build commands (as run)
```sh
python3 -I /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/mk/mkzip.py /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/out-abs.zip /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/secret.txt /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/secret.txt
python3 -I /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/mk/mkzip2.py /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/o-real.zip /etc/hostname real
python3 -I /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/mk/mkzip2.py /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/o-guess.zip /etc/hostname 0000000000000000000000000000000000000000000000000000000000000000
python3 -I /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/mk/mkzip2.py /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/o-none.zip /root/no-such-file-here 0000000000000000000000000000000000000000000000000000000000000000
python3 -I /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/mk/mkzip2.py /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/o-zero.zip /dev/zero 0000000000000000000000000000000000000000000000000000000000000000
```

### Each archive: what it holds, and the checker's verdict at 3bbf2a15
In all five, `summary.txt` holds `builds: x` and an LF (10 bytes); `RS-LINES` is empty. In the o-* archives
`RAW-SHA256SUMS` is empty too. Every entry is stored (no compression), `unx`, with mode bits only: `?rw-------` in
`unzip -Z`. The one exception is out-abs's link entry. The SHA256SUMS lines below are copied from `unzip -p`.
- **o-real.zip** (4 entries: summary.txt, RS-LINES, RAW-SHA256SUMS, SHA256SUMS; all regular). SHA256SUMS:
  `adbcdac3b83a63f127edd2ada9d507260982ff2f42ffbac9d704af0e00f12424  summary.txt`,
  `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  RS-LINES`,
  `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  RAW-SHA256SUMS`,
  `427f93cafd9cc19be6eec03e590c9c6cdf9f688a5eaf21fa8d72351e2b15fd05  /etc/hostname` (this container's hostname file).
  Verdict: `RESULTS: FAIL: SHA256SUMS does not list exactly the archive's other files` (the right hash for a
  container file gets past sha256sum).
- **o-guess.zip**: as o-real, the last line `0000000000000000000000000000000000000000000000000000000000000000  /etc/hostname`.
  Verdict: `RESULTS: FAIL: sha256sum -c SHA256SUMS: /etc/hostname: FAILED` (the file exists; the guess is wrong).
- **o-none.zip**: as o-real, the last line `0000000000000000000000000000000000000000000000000000000000000000  /root/no-such-file-here`.
  Verdict: `RESULTS: FAIL: sha256sum -c SHA256SUMS: /root/no-such-file-here: FAILED open or read` (the file is absent).
- **o-zero.zip**: as o-real, the last line `0000000000000000000000000000000000000000000000000000000000000000  /dev/zero`.
  No verdict: the checker was still running when `timeout 20` stopped it (exit 124). Run as
  `timeout 20 node <checker> results <zip>`.
- **out-abs.zip** (the link archive; 4 entries: summary.txt, RS-LINES regular; `RAW-SHA256SUMS` a SYMLINK,
  `lrwxrwxrwx`, 108 bytes, whose target is the absolute path
  /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/secret.txt;
  SHA256SUMS regular). SHA256SUMS:
  `1272d4c3dcc229e2212ab14d05a947a00a988861132e2ecc94559687fc5a148b  RAW-SHA256SUMS` (the canary file's hash),
  `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  RS-LINES`,
  `adbcdac3b83a63f127edd2ada9d507260982ff2f42ffbac9d704af0e00f12424  summary.txt`.
  - With this container's `unzip` (the wrapper /usr/local/bin/unzip, which saves an outside link as a plain file
    holding its target): `node <checker> results <zip>` gave `RESULTS: FAIL: sha256sum -c SHA256SUMS:
    RAW-SHA256SUMS: FAILED`, exit 1.
  - With the plain unzip: `node /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/mk/drive-plain.mjs /home/user/Shamble-Frontlines/.gate/u8-security/spikes/netcode-proof-run/tools/check-results.mjs results /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/out-abs.zip /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/bin`
    gave `RESULTS: FAIL: RAW-SHA256SUMS holds a line that is no raw tarball's: TOPSECRET-canary-1234 not a sum line`.
    The driver prints the line and exits 0 itself; it does not pass the verdict on as its exit code.
  - The two unpacks by hand, into empty folders:
    `/usr/bin/unzip -q <out-abs.zip> -d /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/plain-x`
    (RAW-SHA256SUMS restored as a link to the canary file; `cat` printed the canary line) and
    `unzip -q <out-abs.zip> -d /tmp/claude-0/-home-user-Shamble-Frontlines/077a208e-2c05-50f2-8333-d6ac6effb7f2/scratchpad/u8sec/wrap-x`
    (the wrapper's notice, exit 0, RAW-SHA256SUMS a plain 108-byte file).
- **Not built:** a relative-target link archive (`out-rel.zip`, a `../../..` target). It was in the one command the
  guard refused (Command log) and was not built afterwards, so no verdict exists for it. Exit codes for o-real,
  o-guess and o-none were not recorded (the checker exits 1 on any FAIL, check-results.mjs:136).
- **As tests for SEC-U8-2's fix:** each of the five should end in a fixed refusal reason that quotes no archive text.
  o-zero must end within the new time bound, and out-abs must be refused as a link before any read, with either unzip.

## Main session drafts for the U8 ruling ask (not the auditor; saved at 97% usage, 12:5x UTC)
## U8 ruling ask (security half; drafted 12:4x UTC, goes into the plan with the netcode half)
Source: u8-security.md (the security-auditor ad96e55f3d969e5c2, 3bbf2a15). Asked: exact strings, since the data
regenerates from the plan. LEAN RULES: fixes only for Critical, High and real Medium; the Lows stay notes.

- **S1 = SEC-U8-1 (Medium), row 2's typed check of RS's host key** (r1-run.ps1:944-954; README step 11). The last
  group of four carries 22 bits, not the plan's 24: a 43-character base64 SHA-256 fingerprint's last character holds
  4 bits. An on-path party can make a key matching 22 bits well inside the 15 minutes.
  - (a) the last two groups, 8 characters, 46 bits (the auditor's fix: compare `$groups[-2] + $groups[-1]` with his
    text, white space removed, case-sensitive);
  - (b) the last three groups, 12 characters, 70 bits (my earlier "72" had the same miscount).
  - Cost to him: (a) a few seconds at step 11; (b) more typing and more typo stops inside the 15-minute window.
  - My pick: (a). Asked: row 2's prompt (now "Type the last group of four of the fingerprint on RS's Hetzner
    console"), README step 11's words and the plan's corrected bit count, each word for word.
- **S2 = SEC-U8-2 (Medium), the container's checker** (tools/check-results.mjs:45-70). `sha256sum -c` reads any path
  SHA256SUMS names before the name check: a yes/no oracle on container files, and a hang on /dev/zero. Links and size
  are not bounded. The fix is in the checker only, not in his steps (u8-security.md :124-131):
  - (a) before the unpack, refuse link entries and a total size or entry count over a fixed cap;
  - (b) after it, refuse anything that `lstat` shows is not a regular file or folder;
  - (c) parse SHA256SUMS in JavaScript first, and run `sha256sum -c` only when its set of names equals the archive's;
  - (d) a timeout and a maxBuffer on every spawnSync.
  - Asked: the caps' numbers and each refusal's fixed text.
  - Tests: one archive per case, from the recipe the auditor is adding to u8-security.md.
- **S3 = SEC-U8-3 (Medium as verified; planned as High), row 21's folder copies** (r1-run.ps1:2038-2045, :1945-1955,
  :1983-1993).
  - **The cause, checked by me:** RS's row 20 lines pass `^[0-9a-f]{64}  \S` alone (:1909). Their name part, RS's own
    text, becomes a local path at :2042 through Path.Combine, and an absolute name replaces the results folder.
  - **The fix:**
    - each RS line's name is held to the auditor's pattern `^(collect|s14)/[A-Za-z0-9._-]+(/[A-Za-z0-9._-]+)*$`,
      with no `.` or `..` part, before any local path is built;
    - no `-r`: one scp per named file, each to a full local file path;
    - row 21 stops on any file in the results folder that no RS line or laptop name accounts for;
    - mutations plant `..`, a backslash, a colon and an absolute name.
  - **Windows' scp:** whether it keeps a received name inside the target is not verified, and with this fix nothing
    relies on it any more.
  - **Asked:** the stop text for a refused name (row 21's own stop, or named as missing); row 21's command form; and
    whether it fits R49's five minutes. The netcode-architect is asked for the cost of one connection per file.
  - **Option, SEC-U8-4 (Low) at the same line:** also refuse a name part that is four dot-separated numbers or holds a
    colon, so his home address cannot reach the public branch as a file name. My pick: take it, because it is the
    same check at the same line.
- **The Lows** (SEC-U8-4 to -12) stay in u8-security.md as notes. Those that change his words go to his Advisor with
  READY, with S1: -8 (the SHA-256 compared by eye), -10 (screenshots missing from the never-send list) and -12 (no
  SHA-256 re-check on the run day).
- **The settled README points** (U8's brief), for the same fix pass: step 2's "READY post on the board" becomes my
  preflight-day message; step 7 keeps C7's counts and adds a plain gloss; the row 0 words go beside step 10, as
  ruled. The exact draft strings are in the scratchpad's u8-fix-readme-draft.md, which goes into this ask.
# U8 fix pass: the README's three settled points (draft; applied only after both reviews)

## 1. README :16 and :55, "the READY post on the board" becomes my message (BOARD-LOOP point 1 of 12-04: his steps come in my messages)
:16 now:  - `<commit>` stands for the commit the READY post on the board names. That post also gives the script's SHA-256: its
          checksum, a long code that changes if one byte of the file changes.
:16 new:  - `<commit>` stands for the commit my preflight-day message names. That message also gives the script's SHA-256:
          its checksum, a long code that changes if one byte of the file changes.
:55 now:  It prints one long code. It must equal the SHA-256 in the READY post, character for character; capital and small
:55 new:  It prints one long code. It must equal the SHA-256 in my preflight-day message, character for character; capital
          and small
(check: the README tests for the step words; a grep for "board" over README.md must print nothing after it)

## 2. README :116, step 7's counts: C7's words kept, plus a plain gloss (source: frozen ops/firewall/rs.txt:10-13, lg.txt:7-8; plan :1711-1720)
:116 now: - Then count each rule's sources: fw-rs 1, 1, 1, 1 and fw-lg 1, 1.
:116 new: - Then count each rule's sources: fw-rs 1, 1, 1, 1 and fw-lg 1, 1. Each number is one rule's count of sources:
            fw-rs's four rules are UDP 30001-30032, TCP 31000-31032, TCP 9100 and TCP 22; fw-lg's two are TCP 22 and ICMP.
            Your address is the one source of fw-rs's TCP 22 and of fw-lg's ICMP; each other rule keeps its one machine
            address (LG's in fw-rs, RS's in fw-lg). A count of 2, or Any, is wrong: stop and tell me.
(check against R1's row 25 and the data's "source_counts": {"fw-rs": [1, 1, 1, 1], "fw-lg": [1, 1]} at plan :2236;
 "stop and tell me" only if the plan's own step says so: else leave that sentence out)

## 3. Beside step 10 (after :159), the advisor agent's ruling "a row 0 stop on the run day", word for word
If the last line starts with 'The laptop is not as your preflight left it': if it ends 'this window runs as administrator', close this window and open a plain Windows PowerShell window; if it ends 'another start of the script is running', close the other window. Then start the run again at once with step 10's command. If it ends with anything else, change nothing: delete LG, then RS, and tell me what it names.
(check: the two endings equal r1-run.ps1:853 and :869, checked 12:1x UTC; the prefix is the data's row 0 text; a README
 test that quotes these three strings from the script)
