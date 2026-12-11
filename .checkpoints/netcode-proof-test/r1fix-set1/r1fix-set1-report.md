# R1-FIX set 1 (R81 to R84): the builder's hand-back (2026-12-11)

The builder of R1-FIX's set 1, in the worktree `.gate/r1fix` (detached at 36614238). Nothing is committed. Built from
"## Ruling: R1's first attempt, row 2's key read and PF15 (2026-12-11)" (R81 to R84 only) and the brief below it.
R83 (b) is built: the main session relayed that his hand paste of (b) passed on his laptop (Windows PowerShell 5.1,
OpenSSH_for_Windows_9.5p2: nothing on the screen, the log one line, `npt@github.com: Permission denied (publickey).`),
and the container run's items 6 and 7 pass below, so the fallback is not taken. R85 and R86 are not built.

## What was built
- **The plan:** one addendum at the end, "## R1-FIX set 1: the builder's addendum (2026-12-11)": the precedence bullet
  in the generator's form ("Ruling: R1's first attempt, row 2's key read and PF15" first, then the U8 fix pass's list)
  and "The generator's precedence" bullet. The file's first 573441 bytes are 36614238's (`cmp -n 573441`: same).
- **r1-run.ps1** (pwsh 7.7's parser: 0 errors; 7-bit ASCII, LF only, no byte-order mark):
  - R81: `$Programs` loses ssh-keyscan (7 entries); Get-RunPaths gains `FetchConfig` and `FetchKnownHosts`
    (`.gate\npt-run-ssh\fetch-config`, `fetch-known_hosts`); new `ConvertTo-SshConfigPath` (the one shared quoting
    helper the ruling allows; Write-SshConfig's output stays byte for byte); new `Read-HostKeyLine -HostName -Config
    -KnownHosts` and `Get-HostKeyFingerprint -Line -File`; Invoke-Row2 makes SshDir first, then reads RS's key with
    Read-HostKeyLine every 30 s inside the 15 minutes until one line of <hostline>'s pattern with RS's address, then
    Get-HostKeyFingerprint on rs-scan.pub; the groups, his 8 characters, the pin and the journal are unchanged.
  - R82: Write-SshConfig's common lines gain `KexAlgorithms curve25519-sha256` and `HostKeyAlgorithms ssh-ed25519`
    after `StrictHostKeyChecking yes`.
  - R83: new `Invoke-PreflightPF15` ((a) then (b), as ruled); Get-PreflightNeeds returns @('PF8') for PF15;
    Invoke-PreflightSteps dispatches PF15 and opens the preflight folder for it; the comments that said PF1 to PF14
    name PF15 (:5, the preflight header, Invoke-PreflightMode's), and the header names PF15's two connections beside
    PF13's DoH read.
  - The replay: the stand-in writes a reply's `fetch` line into `$script:Paths.FetchKnownHosts` from nothing;
    New-ReplayClone takes the pair's key from the first `npt-fetch exit` reply with a `fetch` line (the key computed
    from run.laptop's 'run 2 #1' args, as the stand-in keys every ssh call), and throws on a walk with none.
  - The generated block, regenerated: run.embed gains `fetch`, its 'run 2 #1' and `signed` change; preflight.embed
    gains PF15's step, pf15, the new order and pf10's two keys.
- **tools/gen-data.mjs:** block `R1F` reads the ruling in place and asserts R81's, R82's and R83's quoted words, R81's
  files and fields, row 2's new command cell, R82's npt-rs block and PF10 words, the data bullet, the JSON block
  (whole embed values: run.fetch, 'run 2 #1', run.signed, preflight.order, steps.PF15, pf15; pf10_added the last two of
  pf10.both), GitHub's fingerprint recomputed from its key, the replay's key and field, R84's six README blocks with
  their places (against README.md, read for this assert only) and the map lines; run.fetch.config is also asserted
  equal to the coordinator's proved block in the ask (HostName <host>, Port 22, the known_hosts filled by the script)
  and to pin R82's pair. Table `RULED12` changes row 2's command cell (R81), PF4's command cell and N1's words (lose
  ssh-keyscan.exe), PF10's pass cell (R82's words after " (R48)."); d1's signature list loses ssh-keyscan.exe; addRow
  reads R81's call as a laptop call (no `$Commands` key); laptopArgs admits ssh for 'run 2 #1' only; PF15's row in
  commands.json is the ruling's (no N id, no row tag); rows.json's readme gains `r84_step3`, `r84_step3_pf15`,
  `r84_step7`, `r84_step9_ubuntu`, `r84_step11`, `r84_step14` and `r84_map`; ruling_u8_changes lists the precedence,
  R81 (and its replay change, its cells, d1's list), R82, R83 and R84; pathBound takes in the two fetch files and
  PF15's seven names (L 142, m 76: computed, shown, not asserted).
- **README.md (R84):** step 3's first bullet replaced by the two ruled bullets (96 walks: the transcript's); step 7's
  bullet after the source bullet; step 9's Ubuntu bullet before "**LG first.**"; step 11's paragraph before "It prints
  RS's key fingerprint..."; step 14's sentence after "fw-lg's ICMP rule."; the map lines add `ruling R83` and `ruling
  R84` (step 3) and `ruling R84` (steps 7, 9, 11, 14). His minutes stay 3, 17 and 8 (28).
- **Tests:** run-rows (world: row 2's reply keyed `npt-fetch exit`; harness writes `fetch`/`fetchText`, records each
  fetch's config and the known_hosts at the first remote call; `results()` became `runWalkList(list)` so R1-FIX's own
  walks run apart and WALKS and the replay stay); preflight (fake ssh answers R81's fetch and (b)'s -E call and records
  them; fake ssh-keygen prints a key line's real fingerprint; an `ownOrder` walk keeps the script's embedded order);
  coverage (test 16); frame, commands (ssh-keyscan out of their tables; the replay's fetch key is a laptop key).

## Where each ruled string sits
- Precedence: the plan addendum's "Which text wins:"; commands.json `precedence`; ruling_u8_changes "R1-FIX set 1's
  addendum".
- R81's words, call, files, fields and run.fetch: commands.json ruling_u8_changes ruling "R81"; run.fetch,
  run.laptop['run 2 #1'] and run.signed in run.embed (r1-run.ps1:96, `$RunJson`); rows."run 2".command; the script's
  Get-RunPaths (:194-195), ConvertTo-SshConfigPath (:962), Read-HostKeyLine (:974), Get-HostKeyFingerprint (:991),
  Invoke-Row2 (:1011), the replay stand-in (:2998) and New-ReplayClone (:2898, :2917).
- R82: Write-SshConfig (:943, its `$common` at :947); rows.PF10.pass; preflight.pf10.both's last two (`$PreflightJson`,
  :99); ruling_u8_changes "R82" (its words, anchor, lines, npt-lg's ProxyJump line, the npt-rs block, PF10's words).
- R83: preflight.order, steps.PF15 and pf15 in `$PreflightJson`; rows.PF15; Invoke-PreflightPF15 (:3176),
  Get-PreflightNeeds (:3272), Invoke-PreflightSteps (:3312); ruling_u8_changes "R83".
- R84: README.md :63-68 (step 3), :119-121 (step 7), :143-144 (step 9), :178-181 (step 11), :230-231 (step 14), :258
  and the map lines; rows.json readme `r84_*`; ruling_u8_changes "R84".

## The replay.json diff, in short
Only the fetch's key and one pool entry (and `source.commit`): keys[2] `ssh-keyscan` -> `npt-fetch exit`; pool[2]
`{"status":0,"lines":["192.0.2.10 ssh-ed25519 AAAAC3...Qr1"]}` -> `{"status":255,"lines":[],"fetch":"192.0.2.10
ssh-ed25519 AAAAC3...Qr1"}`. base, walks (96), texts, sample (RAW-SHA256SUMS, RS-LINES, branches) unchanged.

## Test counts
- Before (36614238, `node --test --test-concurrency=1` in tests/): 193 tests, 193 pass, 0 fail (398 s).
- After (the final bytes): 210 tests, 210 pass, 0 fail (460 s). By title: 17 added, none removed.
- The 17: R1-FIX tests 1 to 8 (run-rows), 9 to 15 (preflight; 15 is check-results'), 16 (coverage), and one for R61
  over the new texts (preflight). Existing tests changed where the ruling changes what they assert (no title removed):
  the on-time walk's file list gains the two fetch files and its "every ssh call with the run's config" excepts row
  2's fetch; x-unexpected's "no ssh before row 3" excepts row 2's fetch; the R39-R49 data test's precedence starts with
  the new ruling and its commit is 36614238; the PF12-era program tables lose ssh-keyscan; frame's run.embed and
  Get-RunPaths expectations gain `fetch` and the two fields; the README map's known ids admit R83 and R84; check-results'
  PASS line reads "PF1-PF15 passed" (its step list is the order less PF14, as ruled; check-results.mjs is unchanged).

## Each mutant and the test that caught it
Script mutants: a copy of r1-run.ps1 with one change, run through the named test with NPT_PS1 naming the copy (set in
the spawn's options); plan mutants: a copy of the plan, read by `gen-data.mjs --check --plan <copy>`
(r1fix-builder/mutants.mjs; its output r1fix-builder/mutants-run.txt: 23 BITES, 0 MISSED: 17 script runs, 6 plan
runs):

| Mutant | Caught by |
|---|---|
| fetch config: KexAlgorithms dropped (embed) / (plan's JSON) | test 1 / gen-data ("R81's fetch config pins R82's pair") |
| fetch config: HostKeyAlgorithms dropped (embed) / (plan's JSON) | test 1 / gen-data (same assert) |
| accept-new turned to yes | test 1 |
| HashKnownHosts no dropped | test 1 |
| CheckHostIP no dropped | test 1 |
| User npt dropped | test 1 |
| the delete before each attempt dropped | test 2 |
| "exactly one line" loosened to "a line" | test 4 |
| the exit status required to be 0 | test 3 |
| R82's lines dropped from Write-SshConfig | test 6 and test 13 (two runs) |
| PF15's key changed: in the plan's line only / in its line and pinned / in the script's embed | gen-data ("pf15: the pinned line is GitHub's key under npt-rs") / gen-data ("pf15: the fingerprint is the key's own") / test 9 |
| PF15's fingerprint changed in the plan | gen-data ("pf15: the fingerprint is the key's own") |
| PF15's key compared with -eq | test 10 (the case-changed key) |
| PF15's fingerprint compared with -eq | test 10 (the case-changed fingerprint) |
| (b)'s rule loosened to "Permission denied" anywhere in the log | test 10 (git@github.com's line) |
| PF15's need of PF8 dropped | test 11 |
| PF15 run after PF14 (the script's embedded order) / (the plan's order) | test 12 / gen-data ("PF1 to PF13, PF15, PF14 in order (R83)") |

Each run's reason (the failing assertion's first message line) is in mutants-run.txt, from a second full run made on
the final bytes: the six fetch-config mutants fail "the fetch config, byte for byte" (for "User npt dropped" the diff
shows `-   '  User npt\n'`); the delete mutant ends the stale walk in a pass ("a row's own stop" not met); "a line"
passes "the right line twice"; "exit 0 required" stops the on-time walk at row 2 with row 2's text; R82's drop fails
"the run's SSH config, byte for byte" (test 6) and PF10 on the normal laptop (test 13: expected passed, actual failed,
"PF10 failed: the SSH settings."); the -eq mutants pass the case-changed key or fingerprint; the loosened rule passes
git@github.com's line; the embed key fails test 9 with a_key's text; the dropped need runs PF15 instead of 'Not run';
the swapped order fails "PF13, PF15, PF14 on screen".

## The recorded real-OpenSSH run
Container: OpenSSH_9.6p1 Ubuntu-3ubuntu13.20 client and sshd, pwsh 7.7.0, as root. Driver:
`r1fix-builder/ossh-run.mjs <r1-run.ps1> <scratch folder>` (the real functions loaded from r1-run.ps1 as tests/pwsh.mjs
loads them; only `$script:Programs`' ssh and ssh-keygen set to /usr/bin/ssh and /usr/bin/ssh-keygen). sshd on
127.0.0.1 port 22 (port 22 checked free in /proc/net/tcp first), scratch host keys, `UsePAM no`, `LogLevel VERBOSE`.
The whole transcript, commands and outputs: r1fix-builder/ossh-run-transcript.txt (scratch paths written `<scratch>`).
Results (the server's ed25519 key is a fresh scratch key):
1. **PASS.** `Read-HostKeyLine -HostName '127.0.0.1'` returned `127.0.0.1 ssh-ed25519
   AAAAC3NzaC1lZDI1NTE5AAAAICLWqAmiFrb6Uw55mh5Ty7jdW0usbXgV65pFa4wIO/w2`, equal to the server's public key (no
   brackets on port 22); Test-RunValue <hostline> with 127.0.0.1: True. ssh's own lines on stderr (his screen):
   `Warning: Permanently added '127.0.0.1' (ED25519) to the list of known hosts.` and `npt@127.0.0.1: Permission
   denied (publickey).`. sshd's log: `Invalid user npt from 127.0.0.1 port 49474`, `Connection closed by invalid user
   npt 127.0.0.1 port 49474 [preauth]`; no "Accepted", no session.
2. **PASS.** Get-HostKeyFingerprint on it: `QDp0B6r/AfqCTqkheH4SJ9wrgUcuOXZ2IMaRPvQPWGw`; `ssh-keygen -lf
   host_ed25519.pub`: `256 SHA256:QDp0B6r/AfqCTqkheH4SJ9wrgUcuOXZ2IMaRPvQPWGw host_ed25519 (ED25519)`.
3. **PASS.** sshd stopped: nothing came back, no file (`ssh: connect to host 127.0.0.1 port 22: Connection refused`).
4. **PASS.** sshd with `KexAlgorithms sntrup761x25519-sha512@openssh.com` only: nothing, no file (`Unable to negotiate
   with 127.0.0.1 port 22: no matching key exchange method found. Their offer: sntrup761x25519-sha512@openssh.com,...`).
5. **PASS.** sshd with only an RSA host key: nothing, no file (`... no matching host key type found. Their offer:
   rsa-sha2-512,rsa-sha2-256`).
6. **PASS.** (b)'s call through Write-SshConfig's output (HostName 127.0.0.1, npt-rs's block with R82's two lines),
   the server's key pinned under npt-rs, `ssh -F <cfg> -E <log> -o PubkeyAuthentication=no npt-rs exit`: exit 255,
   stdout no line, stderr empty; the log held exactly `npt@127.0.0.1: Permission denied (publickey).\r\n` (OpenSSH's
   -E lines end in CR LF on Linux too: the CR drop is needed).
7. **PASS.** The same with another ed25519 key pinned: exit 255, stderr empty; the log lacks the denied line and holds
   the "REMOTE HOST IDENTIFICATION HAS CHANGED!" banner ending `Host key verification failed.` (it names the
   known_hosts path, so it is never printed or copied, as R83 rules).
sshd pids 3596 (ed25519), 3800 (sntrup761 only), 3843 (RSA only): each stopped by SIGTERM to its own pid, port 22 free
after each; their per-connection children showed as defunct for a moment after the stop and were reaped; no sshd is
left (`ps`). No other process was touched.

## Checks
- `gen-data.mjs --check`: `same` for all seven outputs (regenerated with `--commit 366142389317e054090aaa136be2479d05ec3579`).
- `node tools/gate.mjs --no-smoke` (worktree root, after `npm ci` in tools/): GATE PASS (checks 1-4 and 5b-5d; 5a
  skipped by the flag).
- `git diff --stat d17acc97da3af789dce9dca7742add5a6d30ae80 -- spikes/netcode-proof` and `git status --short --
  spikes/netcode-proof`: both print nothing.
- `cmp -n 573441` against 36614238's plan: same. pwsh 7.7's parser: 0 errors in r1-run.ps1; 0 CR, 0 non-ASCII bytes,
  no byte-order mark.
- R61 over every new text: the new test (no drive path, no `\Users\` in PF15's text, its data, run.fetch, R81-R84's
  records or R84's README entries). Stronger: the SAMPLE of a whole preflight that ran PF15 (test 12's walk, and
  "preflight as expected") passes the checker in sample mode, which refuses any file not on its list, so none of
  PF15's files (its log included) can ride in a SAMPLE; summary.txt carries only "PF15: passed".
- "The form check": the plan does not define it beyond the brief's line, so it is read as pwsh 7.7's parse (0 errors),
  7-bit ASCII, LF only and no byte-order mark (above), with tests/ascii.test.mjs and tests/ps51-rules.test.mjs (the
  file's form rules), both passing in the 210.

## Readings and misses
None changes a remote command, a stop rule or one of his steps.
1. **The UTF-8 reads (changed during the build):** test 10's "bad byte" case used FF FE, which is also UTF-16's
   byte-order mark; `[System.IO.File]::ReadAllText(path, UTF8)` honours that mark, so the log was decoded as UTF-16
   and the case failed. Both reads now decode the file's bytes as UTF-8 (`UTF8Encoding($false).GetString(
   ReadAllBytes)`), never strict: R83 (b)'s log as ruled, and R81's fetch known_hosts, where R81's own words, "Any
   other end is retried every 30 s", make a bad byte a retry rather than an error no row handles. What the raw decode
   gives up: a file starting with a UTF-8 byte-order mark now leaves U+FEFF on its first line (ReadAllText, as
   Read-RunText uses it, would strip it), so that line is unequal. The container's OpenSSH wrote no mark (the run
   below); his hand pastes do not show the first bytes either way. It does not block: his next PF15 runs the same two
   reads before any paid machine.
2. **Precedence:** the new ruling first, then the U8 fix pass's list, as the brief words it. "Ruling: F1, Windows names
   in R72" was never in the precedence and is still not (its own data reading said the precedence stays the U8 fix
   pass's); naming it is a separate change if wanted.
3. **The commit the data records** is 36614238 (the worktree's HEAD, holding the ruling and the brief), but the data
   hashes the uncommitted addendum's section too, and the R39-R49 data test pins that SHA. The main session's commit
   must carry the addendum byte for byte (the plan file's sha256 is in r1fix-set1.sha256), or the outputs need
   regenerating.
4. **gen-data reads two more sections** (the ask, to tie run.fetch.config to the proved block; the addendum) and
   README.md (assert only, not an output).
5. **Test 8's "old text":** ruled-change records' `from`, `removed` and `replaces`, and the ruling's own quoted words in
   R81's two records (they name what they replace); RULED12's own `words` were worded without the name.
6. **PF15's row in commands.json** carries `table`, `step`, `rule` (R83's words) and its stop text: the ruling gives it
   no command, pass or fail cell.
7. **The preflight harness** now re-parses the script's own preflight.embed for each walk (before, each walk re-parsed
   the previous walk's copy; only the order differed), and an `ownOrder` walk keeps the embedded order, so test 12 can
   catch an order fault in the script itself.
8. **(b)'s `-E` path** goes to ssh.exe through Invoke-Native as one argument, the same way PF10's `-F` path in the same
   folder does; his paste used a path without spaces, so a clone path with spaces first runs at his next PF15.
9. **Refused by the guard or the harness, each then run in an allowed form (for the coordinator to judge):**
   - `git -C <worktree> status --short` (guard: "git: no option before the subcommand"); run instead as `cd <worktree>
     && git status --short`.
   - A line counting CR bytes with `grep -c $'\r'` (guard: no ANSI-C quoting); counted instead with a `node -e` byte
     count.
   - A line that compared test titles with relative redirects after a `cd` (guard: "after a cd the guard cannot follow
     ... write to an absolute path"); run again with absolute paths.
   - `sleep 60; cat <file>` (the harness blocks a foreground sleep); waited instead with an until-loop on the file.
   Not in the rules' letter, named here: that title-compare line, run again, wrote two scratch files (both in the
   scratchpad) in one command; the notes file r1fix-builder.md was appended with `cat >>` here-documents, not Edit or
   Write; the evidence drivers ossh-run.mjs and mutants.mjs write many scratch files each (they are programs run by
   one command). No file under spikes/ or the plan was written by a shell command but by gen-data itself.
10. **The snapshot list** holds every changed or new file but the notes file r1fix-builder.md (it keeps growing; it is
   not a deliverable).
11. **Not built:** R85 and R86 (their own sets, by message). **Not shown here:** Windows' ssh.exe on the script's own
   bytes (LF config, forward-slash quoted paths, alias npt-fetch, -E through the wrapper): his next PF15 shows it.
