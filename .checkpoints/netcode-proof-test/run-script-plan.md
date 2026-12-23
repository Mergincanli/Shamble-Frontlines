# The R1 run script: plan (NETCODE-SIMPLIFY (b))

Status: plan rev 4 written (2026-12-07 21:4x UTC: rev 3 with the plan review's C1-C12), above the inventory it rests on; for Fable's read and the advisor
agent's review. The binding decision is Mustafa's NETCODE-SIMPLIFY (b), word for word in `history.md` at "## Decision:
Mustafa, 2026-12-07 19:41 UTC" (:9453).

Sources: the frozen run copy at d17acc97da3af789dce9dca7742add5a6d30ae80 (read with `git show <commit>:<path>`;
paths below are relative to `spikes/netcode-proof/`, cited `<file>:<line>` at that commit), and this branch's
`.checkpoints/netcode-proof-test/` files (cited by name and line).

Note on a path: the run plan lives at `ops/runs/R1.md`, not `ops/R1.md`.

## The plan, rev 4 (2026-12-07 21:4x UTC): rev 3 with the plan review's C1-C12 (APPROVE WITH CONDITIONS)

### Rev 4: the plan review's conditions C1-C12, copied word for word by script from its section; where they differ from rev 3's text below, they win
- **C1 (the clocks).** "Every bound names its clock.
  - His clock: the README tells him to write down the clock time he clicks Create for LG (L) and for RS (S).
    - He is back by L + 3 h 30 min.
    - He deletes LG by L + 4 h and RS by S + 4 h, whatever the screen shows.
    - LG goes first: at once when he is back if the screen says 'LG is free', else at L + 4 h at the latest.
    - RS goes once the screen says Done, else at S + 3 h 55 min at the latest.
  - The script's clock: each machine's kernel boot.
    - Its delete-by estimates are boot - 5 min + 4 h, so they err early.
    - Its printed return time is LG's estimate less 30 min. The README says his own L + 3 h 30 min wins if they
      differ.
  - The wait bounds count from RS's boot; they err late by the boot lag, unmeasured, about a minute, and this is named.
    - RS's and LG's builds are both bounded by RS's boot + 45 min, as the frozen T0 + 45 (PROMPT-R1.md:50-52).
    - LG is polled every minute from row 9 until then.
    - The host key's 15 minutes stay as rows 2 and 5 have them.
  - The basis, stated: neither frozen cloud-init file reboots the machine (rs.yaml:11 and lg.yaml:10
    `package_reboot_if_required: false`; automatic reboots off at rs.yaml:102 and lg.yaml:78; no `power_state`). So
    the kernel's boot is the first boot, a little after creation.
  - 'LG's creation + 45 min' is struck.
  - The script prints 'LG is free' once the ping has run and every LG block of the server chain reads done or stopped."
- **C2 (the texts).** "No stop text, README step or printed line asks him to keep a machine past its delete-by.
  - Row 19 reads: 'Collect did not finish on RS. Delete LG, then RS, by your README times; RS's results are then lost,
    and that goes in the report.'
  - Row 21 reads: 'A copied file does not match RS's checksum. No results file was made. Delete LG, then RS, by your
    README times.'"
- **C3 (the trial kept).** "The trial is kept and never judged.
  - After row 15's move, or on a stop at row 14 from results/r1/probe, RS (as npt) tars the trial's files in a folder
    outside results/r1.
  - The script copies that tarball by scp into the run's raw folder beside r1.tar.gz, checks its SHA-256 against
    RS's, and lists it in SHA256SUMS.
  - Only presence.txt and exit.txt, stamped TRIAL, go in the file he drops.
  - `collect` never runs while trial files sit in results/r1, the stop path included.
  - The dropped list says: 'the trial: never judged, by his words; kept on the laptop, never sent'.
  - R1's report names why the counted probe's ids read -a2."
- **C4 (the fit gate).** "The 35-minute rule is struck.
  - With D = RS's delete-by estimate (C1), the script starts:
    - the trial only if now <= D - 2 h 30 min;
    - `chain server` only if now <= D - 2 h 00 min;
    - `chain bites` only if now <= D - 0 h 30 min.
  - The figures: the trial's 25-minute bound and its move; the server chain at R1's block figures (92 min, S14's 48
    included); the bites (6 min); collect to the archive (15 min); at least 7 minutes of margin at each point.
  - Against LG's delete-by estimate E (C1), it also starts the trial only if now <= E - 1 h 25 min, and `chain server`
    only if now <= E - 1 h 00 min. The figures: the trial's 25 minutes, then 35 minutes to ds-selftest's start (the
    server chain's last LG block), before LG's 20-minute guard. A direct trial call skips r1.sh's guard (r1.sh:856).
  - A miss is a failed start check, and each gate says what follows:
    - at the trial's gate or `chain server`'s, nothing more starts and `collect` is not run. The script copies
      results/r1/bringup (and C3's trial tarball, if the trial ran) to the raw folder, and rows 22-24 run on those
      copies;
    - at the bites' gate, the bites are not started, and rows 19-24 run as after a normal end. The bites then read
      NOT-RUN in the report.
  - r1.sh's own guard and its S14 re-run rule stay r1.sh's.
  - Rev 3's 'a failed S14 then re-runs on R2's machine' reads 'may re-run on R2's machine; r1.sh:742-747 decides from
    RS's boot'. The bites check covers the same-day re-run, whose end falls near T0 + 3:43 at the latest."
- **C5 (the trial's rule).** "The trial passes only if, after its process has ended, all three hold:
  - exit.txt reads exactly `probe exit: nonzero 0`;
  - presence.txt holds the six lines `P0: present at both edges` to `B1: present at both edges`, no line containing
    INVALID, and no INVALID-presence.txt sits beside it;
  - its line `report P1 (never judged): rise 0, ...` is there.
  Outside that list:
  - A P1 trip is checked first: the line `report P1 (never judged): rise <n>` with an integer n above 0, whatever any
    other line names. A trip stops with row 14's P1 text.
  - Every other failure stops with the other text, an unread rise or a missing report P1 line included.
  - summary.txt carries every report line and every P1 line as printed."
- **C6 (the dropped list).** "The list for his Advisor adds:
  - (1) 'Stop B's one open item, the npm audit sign-off (history.md:9274-9276): moot under D1 (a), since no npm
    package runs in R1. It returns with the browser legs at R8, after a fresh install (security-auto-mode.md:527-533).'
  - (2) 'The early collect after the server chain (NC-SB-18): one collect after both chains instead.'
  - (3) T2 (v), whole.
  - Rev 3's summary names T2 (i) to (v)."
- **C7 (the firewall).** "Under D1 (a), his address goes into two rules, fw-rs's TCP 22 and fw-lg's ICMP, and out of
  the same two.
  - He reads the source counts fw-rs 1, 1, 1, 1 and fw-lg 1, 1; never Any.
  - The README, row 25's last line and D2's minutes say so.
  - The change from R1.md:113 is named as stricter."
- **C8 (the other fixes).**
  - "(a) Preflight runs on a day before the run, after READY and before his approvals paste. That paste names the
    commit his preflight ran. `run` repeats preflight's cheap checks first.
  - (b) The trial's files in the file he drops are C3's two, and no longer 'open'.
  - (c) The README's Back step adds deleting the key's local files. Its create step says to tick only the new key.
  - (d) The step table decides: bringup, the trial and collect start detached (rows 12, 14 and 19). The bullet
    'Bringup, the trial and collect run in the foreground' is struck.
  - (e) Every child process starts with an explicit environment: PATH of System32, System32\OpenSSH and Node's folder
    only, with NODE_OPTIONS and the proxy variables removed. Every cmdlet is called module-qualified, as
    security-auto-mode.md:505 counts on.
  - (f) Risks adds: 'A correct first VM can fail a start check written by hand from the frozen sources (rows 6, 7 and
    9). On any mismatch the script saves the whole actual output in the results before it stops. The two reviewers
    check each expected line against its frozen source.'
  - (g) Risk tier 2 by effect; the reviewers are unchanged."
- **C9 (row coverage).** "Every script check and README step carries its row id, written `row A4`, so it cannot be read
  as decision D1, pass T1 or leg P1.
  - The passes' new checks get ids N1, N2 … listed in rev 4: the signatures, LG's console confirm, the 5.1 refusal,
    the fit gate, the explicit environment.
  - tests/ holds its own list of the 96 row ids, with each row's kind and the 7 partial drops and the 2 moved items
    marked. The kinds are rev 4's, with T1 and T2 applied, not section 1's: section 1 still marks W3, A14 and others
    'kept'.
  - A test asserts all of these:
    - every kept row and every N id is in the script;
    - every 'his' row is in the README;
    - every dropped, moved or partial row is in the dropped list;
    - no row is open;
    - the .ps1 and the README's command lines are 7-bit ASCII."
- **C10 (preflight's list).** "Preflight gets its own ordered table, like run's: each step, its exact command or call,
  its pass rule, and what a failure tells him.
  - Its replay walk asserts each branch's expected stop or pass:
    - every stop in run's table;
    - a resume in each of T4's three states;
    - the P1 trip, and a trip behind an earlier P1 INVALID line (C5);
    - each of C4's misses.
  - Each branch's result goes into the SAMPLE archive.
  - The container checks the archive with sha256sum -c, and the results against the expected list."
- **C11 (his message).** "The decide message to him is the block below, word for word except the commit."
- **C12 (A1, A2).** "Build only what all three D1 answers share.
  - No certificate or browser code. Nothing goes to him or the board as READY before his D1 answer.
  - PowerShell comes only from Microsoft: packages.microsoft.com's signed repository, or the PowerShell/PowerShell
    release with its published SHA-256 checked. PSScriptAnalyzer comes only from the PowerShell Gallery, its version
    and hash recorded. Both go outside the repository.
  - The evidence reads: 'parsed by PowerShell 7.x; syntax linted for 5.1 (PSUseCompatibleSyntax); 5.1's runtime not
    shown here'.
  - If neither source can be reached, the parse falls to his preflight. No other source is used."

**C11's block (10 lines; plain words, his rule of 29 November, item 9):**
```text
Netcode test (#40): three questions before I post the run script. Nothing to do today.
1. Should R1 leave out the browser tests and the web certificate this time? They move to the later laptop run (R8), which has no date yet. Every server test still runs; what is lost is the laptop's rough browser readings and the ping from your PC, which no later run has yet.
   (a) Yes. (b) No: a Cloudflare access key on your laptop does the two DNS steps. (c) No: you do the two DNS steps yourself in a second sitting, about 10 minutes more. (b) and (c) first need the laptop's browser tools installed fresh, because they were set up during Friday's unchecked hours. My pick: (a).
2. With 1a, your part comes to about 25 minutes, not 15: about 17 when you start, 8 when you come back, and 3 on an earlier day for a free test of the script before any machine exists (rough, untimed). Keep every check at that cost?
   (a) Yes. (b) No: leave your address in two firewall rules between runs, and trust the test server's key without the console check; still about 20 minutes. My pick: (a).
3. On Friday night the laptop session could run git commands without asking you, for about three hours, and nobody has read which ones. How do we close that?
   (a) Before the run day, you paste into PowerShell on your laptop a few read-only lines I send, which list those commands from the session's saved file: about 5 minutes. (b) You accept the leftover risk in one sentence I write for you. My pick: (a).
After your answers: I post the script; you run its free test; then your approvals paste (cap EUR 1.00 before VAT, each machine deleted by its creation plus 4 hours). Answer like "1a 2a 3a".
Details for your Advisor: .checkpoints/netcode-proof-test/run-script-plan.md, commit XXXXXXX.
```


### Rev 3's text, with the lines C1-C12 strike or replace marked

**Goal.** One deterministic PowerShell 5.1 script, spikes/netcode-proof-run/r1-run.ps1. He runs it himself on his
laptop for R1 (and later R2, the same way).
- It drives the two machines he creates (LG on CPX32, then RS on CCX23) in the isolated Hetzner project, with a
  throwaway key, fw-lg and fw-rs, and the cloud-init links at d17acc97.
- Its start checks and one never-judged trial gate the counted run, in the same sitting.
- It keeps the results and their checksums in one local folder.
- It never runs git or gh, never pushes, and creates nothing that costs money.
- It stops at the first failed check, as Q7 defines it.
- Nothing under spikes/netcode-proof changes: the run copy stays pinned at d17acc97.
- Sources: the inventory below (96 rows, sections 1-5), its second pass (P1-P8), its third pass (T1-T6), and the
  security-auditor's rulings (security-auto-mode.md, its last sections).

### Three decisions that are his (to his Advisor on the board; his word in this chat; my pick first)
- **D1 (R1-SCOPE): does R1 run without its certificate and browser legs?**
  - (a) **Yes (Q1 (c)): my pick.**
    - Those legs only ever fed R1's rough, never-judged parts: -14, -29, -36, -56 and PM-0006-25 read NOT-RUN in R1
      with or without them (P3, T5).
    - R8 holds the judged browser legs by his LAPTOP (b), and needs the production certificate anyway. So the
      certificate, the Let's Encrypt agreement and Brave move to R8, which has no date yet.
    - It keeps fw-rs's "never Any" and puts no API token on his laptop.
    - It shrinks what the script trusts on his laptop to signed Windows and Node programs, hash-checked frozen files
      and vms.txt (P7). That matters while the High of the saved git allow is open (D3).
    - Lost and named: C6 (the HTTPS cross-check of RS's host key; the console compare stands in), and the PC ping's
      part of PM-0006-12. That part needs him at the PC mid-run, and no planned run then holds it (T2).
  - (b) With them, by a Cloudflare API token scoped to the zone, which the script uses. It is his account and his
    decision. It is blocked until the laptop's browser tooling (node_modules, browsers.json, the drivers, npm's
    config) is installed fresh with new recorded hashes, since all of it was made inside the High's window and
    nothing independent records it.
  - (c) With them, by his two TXT steps in a second sitting at a clock time: about 6-10 minutes more. It is blocked
    the same way as (b).
[OVERRULED by C11 (D2's minutes as his decide message gives them); kept for the record, do not build from it:]
~~- **D2 (HIS-TIME): how much of his time may a run take?**~~
~~  - **My pick: keep every check, about 25-30 minutes in two sittings.**~~
~~    - Start, about 20 minutes: key, preflight, his address in, create LG then RS, run, the host-key compare.~~
~~    - Teardown, about 8 minutes: delete LG then RS, the key, his address out, the results file.~~
~~    - Every figure is a rough, untimed guess.~~
~~  - (ii) Cut the two steps his list leaves out: keep his /32 in the rules between runs, and trust RS's host key on~~
~~    first use. That only gets back to his list's own 16-20 minutes, so 15 holds only if creating and deleting the~~
~~    machines come in well under the guesses.~~
- **D3 (HIGH-CLOSE): how is the open High settled?**
  - The High: on Friday night a saved "don't ask again" answer let the laptop session run any git command without
    asking him, for about three hours, and no list of those commands has been read.
  - (a) **A read-only look at that session's transcript file: my pick.** It is a file on his disk; no Claude session
    opens and no setting changes. A few PowerShell lines print only the PowerShell commands that start with git, with
    their times, from Fri 21:46:40Z to Sat 01:03Z.
    - Expected: step 4's push, attempt 4, start check 4's `git -C` reads, `git --version`.
    - Any `-c`, `config` or `alias` form stops the plan for the security-auditor.
    - Its weakness, named by the security-auditor: a program that ran then could have edited the file.
    - I draft the lines, each under 100 characters, and the advisor agent and Fable read them first.
    - About 5 minutes of his. It is another laptop step, of the kind he cut tonight, though read-only and outside
      any Claude session. Its output is screened before git, as today's pastes were.
  - D3 gates his approvals paste, not the build.
  - (b) His acceptance of the residual in his own words. The security-auditor's wording: "I accept that the run
    script trusts my laptop account as it is (its programs checked by signature, its files by hash), knowing that a
    program started that night and still running under my account could read the run's throwaway key or change the
    results before I send them."

### My picks (the defaults the reviewers judge)
- **Q3 (a): his console compare of RS's host key.**
  - The script scans and prints the fingerprint in groups of four, and he types its last group.
  - LG's line in vms.txt is confirmed in the console too, as a check.
  - The run's own known-hosts file is used for user and global alike (`UserKnownHostsFile` and
    `GlobalKnownHostsFile`), with `StrictHostKeyChecking yes`.
  - The key is a plain throwaway file, made by him with one ssh-keygen line into the run's folder. Whether it gets a
    passphrase (A11, G6) is for the security-auditor's script review.
- **Q4 (a): the rehearsal's probe is the trial**, called directly before the counted chain.
  - With D1 (a), nothing in the frozen code waits on a fixed clock, and the day ends near T0+3:00 (P1).
  - The trial probe and collect start detached, as the operator pastes did: setsid nohup, input from /dev/null,
    output to a file outside results/r1. Only bringup then rides on his connection. The step table (below, from the
    fourth pass) holds each step's command, time limit, marker and pass rule, and what a stop tells him.
  - On RS, the script moves the trial's files out of results/r1/probe to a folder outside results/r1. collect judges
    every folder inside it, and the tarball takes them all (T3). attempts stays, so the counted probe runs as
    R1-probe-02-a2 (block_start, r1.sh:106-108).
  - The trial's files in the file he drops: C3's two (C8 (b)); its tarball stays on the laptop, never sent.
  - A failed S14 may re-run on R2's machine; r1.sh:742-747 decides from RS's boot (C4).
- **Q5 (b): checksums made on both sides.**
  - On RS, as npt with no sudo, sha256sum of each selected file before the copy.
  - On the laptop, one SHA256SUMS in sha256sum's own format, checked against RS's.
  - Both lists and the archive's SHA-256 go in the folder, which the container checks with `sha256sum -c`.
  - The redact-check runs first, on its hash-checked frozen copy with vms.txt.
- **Q6 (a): spikes/netcode-proof-run/** holds r1-run.ps1, a README of his steps, and tests/.
  - He fetches the script from GitHub's raw link at the commit and checks it with Get-FileHash against READY's SHA-256.
  - He starts it with `powershell -NoProfile -ExecutionPolicy Bypass -File <path>`.
- **Q7, what stops the script** (P4, T1). r1.sh exits 0 on several of these, so the script reads RS's marker files:
  - **Stops:** his listed start checks (machines up, build done, the dist check, the firewall proof, the trial) and any
    step that cannot run.
  - **dist DIFFERS stops:** the frozen design wanted his typed word, which a script cannot give.
  - **`alone` 0 stops:** his words of 29 November 13:25 UTC (history.md:8405) named it among the bring-up passes.
  - **G15 stops.**
  - **A chain block marked stopped:** the chain's own rule.
  - **Results never stop:** INVALID, VOID, MISS and NOT-RUN are results.
  - A running block cannot be halted. The script stops before the next one and never writes bringup/STOP, which would
    record a firewall stop that never happened.
- **Q8 (a): two starts, `preflight` and then `run`.**
  - `preflight` runs before any machine exists, so a failure costs nothing.
  - It walks the whole of `run` in replay mode (below) on his PowerShell 5.1, every stop branch and a resume included.
  - It checks Get-AuthenticodeSignature (Valid, the expected signer) for node.exe, ssh.exe, scp.exe, ssh-keygen.exe,
    ssh-keyscan.exe and curl.exe.
  - It tests 5.1's native stderr behaviour once.
  - It prints the exact arguments ssh would get for each fixed remote command.
  - It ends in a sample results archive from test data, stamped SAMPLE, which he drops into this chat. I check it
    with `sha256sum -c` before any machine exists, so the way out is tested too.
- **F-ORDER:** the script runs `npt-ctl peers` before it reaches LG through RS.
- **Replay mode:** every ssh and scp call goes through one function. In replay mode it answers from a recorded
  transcript of a full run, built from the container test's real r1.sh output, not by hand.
  - `run` never replays: only `preflight` sets the switch.
  - Every replayed line and the sample archive are stamped REPLAY or SAMPLE, so they cannot pass as results.
- **Three hours with him away** (T4):
  - [struck by C8 (d): bringup, the trial and collect start detached, rows 12, 14 and 19]
  - A second `run` start asks RS first, per step (T5):
    - no trace: it may start;
    - an end marker: skip;
    - a trace, no end marker and a live process (pgrep as npt): wait;
    - a trace, no end marker and no live process: refuse and name it, since a re-issue would be a new counted attempt.
  - A write-ahead journal in the results folder records each step's start and end. RS's markers stay the truth.
  - While it runs, the script holds Windows' "system required" request (SetThreadExecutionState, no admin), so the
    laptop does not sleep. The README asks him to keep it plugged in with the lid open.
  - Whether a dropped connection kills a foreground call, and whether r1.sh's exit trap then runs, is unverified. The
    resume rule covers both outcomes.
- **PowerShell 5.1** (P6, T6):
  - Fixed remote commands, in single quotes only, with no double quote or backslash, each value checked first, one
    argument per command.
  - No stderr redirection on native programs; $LASTEXITCODE read on the next line; no pipes between native programs.
  - Out-File -Encoding utf8.
  - Set-StrictMode, and $ErrorActionPreference = 'Stop' for cmdlets.
  - Windows' OpenSSH called by full path, with `-F` pointing at the run's own config.
  - The script refuses PowerShell 7, whose quoting differs.

### The step order: the fourth pass's table, adopted (section "Draft: run's steps in order", 25 rows and F1-F4)
- **Adopted as the order of `run`**, with these picks on the items it left open:
  - The host-key compare's 15 minutes: rows 2 and 5, counted from the script's start, then re-checked against RS's boot (C1). [R6]
  - **Row 11, LG's IPv6 fetch:** a failure stops (Q7: a step that cannot run).
  - **The early collect after the server chain (NC-SB-18):** dropped under D1 (a). It guarded the server results
    before the browser legs, which are gone, and the final collect now comes straight after. Named.
  - **`set -C` as a once-only gate:** the container test shows its behaviour. If it does not hold, the journal and
    RS's markers are the gate.
  - **Trial files:** by C3, kept as a tarball on the laptop and never judged or sent; only presence.txt and exit.txt,
    stamped TRIAL, go in the file he drops.
  - **LG's build limit:** struck by C1 (both builds are bounded by RS's boot + 45 min).
  - **Row 18, whether a stopped server block withholds the bites:** r1.sh's own chain rule decides, and the script does
    not step in. The netcode-architect's review rules on it.
  - **pgrep:** a pattern that cannot match its own remote shell, shown in the container test.
  - **ProxyJump on Windows:** the preflight prints `ssh -G npt-lg` with the run's config, showing the resolved jump and
    the ssh path.
[OVERRULED by C5 (the trial's exact pass rule) and C4 (the fit gates); kept for the record, do not build from it:]
~~- **The trial's pass rule** (row 14, F1):~~
~~  - presence.txt shows all six legs "present at both edges", with no INVALID line, and exit.txt does not read "not~~
~~    seen";~~
~~  - [struck by C4: the 35-minute rule; C4's fit gates replace it]~~
~~  - A P1 trip stops the run before the counted chain, and the machines are deleted. His words of 29 November 13:25 UTC~~
~~    (history.md:8405) put that to him in three lines, with the advisor agent's reading, and nothing in the probe~~
~~    changes before he answers.~~
~~  - The rehearsal's own 1 h 55 min delete-bys go with its 2-hour cap; R1's 4 hours stand.~~
- **Detached** (F2): bringup, the trial and collect all start detached, in Message B's form. Only short, re-runnable
  reads and the chain starts ride the SSH call.
- **The day** (F3): the script ends about T0+3:00, and his return is about T0+3:30. LG's delete-by is about T0+3:45,
  RS's T0+4:00. Whether a failed S14 re-runs the same day is r1.sh's to decide, from RS's boot (r1.sh:742-747); with the trial it is likely, not certain, to move to R2's machine (C4). [R6]
- **Replay** (F4): about half its transcript comes from real r1.sh output, printed by the new container test. The
  VM's own answers (steps.log, npt-userdata, sshd -T, the firewall ruleset, the host-key scan) are made by hand from
  the frozen sources and stamped HAND, so the preflight shows which answers are real.

### For the advisor agent's review: three rulings asked
- Building the D1 (a) script before he answers D1.
- Installing PowerShell here, from Microsoft's own package, for a parse and a 5.1-compatibility lint. Without it, a
  typo costs him a preflight round trip. It is a tooling step, named.
- The departure from "every attempt is kept and judged": the trial is moved out of results/r1 and never judged. It
  rests on his words ("one short trial that is never judged") and is on the dropped list.

### The 14 open rows, closed (T1)
- His console compare: B7.
- Stops: B16 (`alone` 0), B17 (dist DIFFERS) and G15.
- The probe trial: B18.
- Dropped with D1 (a): A6, C3, C4, C5, W4, W6 and W8.
- Waiting on the security-auditor's passphrase ruling: A11 and G6.

### What is dropped, for his Advisor (the board post goes with READY; the full list is T2)
- 16 rows by his own words, quoted in his order.
- Two items moved to the main session.
- Seven partial drops inside kept rows.
- Under D1 (a): the certificate and browser legs and C6.
- Each is listed in T2 with what is lost and why.

[OVERRULED by C12 (build only what all three D1 answers share; no READY before his D1 answer); kept for the record, do not build from it:]
~~### What is built before his answers~~
~~- The D1 (a) script: preflight, key handling, the host-key compare, the bring-up checks, the trial and the counted~~
~~  server chain, collect, the checksums, the journal and resume rule, and replay mode.~~
~~- Nothing for the certificate or browser legs unless D1 says so.~~
~~- D2 changes only the README.~~
~~- D3 (a) adds the transcript look's lines, to be read before he runs them.~~

[OVERRULED by C7 and C8 (his address in two rules; preflight on an earlier day, before his approvals paste; the key's local files deleted; only the new key ticked); kept for the record, do not build from it:]
~~### His steps (README)~~
~~- Before the day: D1-D3 answered, then his approvals paste at the script's commit: R1's cap of EUR 1.00 before VAT,~~
~~  each machine deleted by its creation plus 4 hours. The Let's Encrypt agreement is needed only under D1 (b) or (c).~~
~~  That day, R1.md's Once step 8 re-read (the ACME terms and the prices) comes before my word on it.~~
~~- The day:~~
~~  - make the key;~~
~~  - fetch and check the script, then `preflight`;~~
~~  - his address into the four rules;~~
~~  - create LG, then RS;~~
~~  - `run`, and the host-key compare.~~
~~- Back:~~
~~  - delete LG, then RS (bin icon checked first);~~
~~  - the key in Hetzner;~~
~~  - his address out;~~
~~  - the results file into this chat.~~

### Files and tiers
- New: spikes/netcode-proof-run/r1-run.ps1, its README.md and tests/. Risk tier 2 by effect (C8 (g)), spike code: the
  security-auditor and the netcode-architect review it in one pass (his words), then the advisor agent's look, then
  his Advisor's read on the board.
- Unchanged: spikes/netcode-proof (pinned).
- The slim of .checkpoints/ comes after READY.
  - Kept: the card, this plan, and what the judge needs (replan.md, replan-marks.md, the R1 report skeleton).
  - Whether history.md (his words, the rules' source) and for-advisor.md (his writing rule names it) may stay goes
    to his Advisor on the board.

### Evidence (before READY)
- A container test of the real trial sequence, in spikes/netcode-proof-run/tests, on r1sh.test.mjs's pattern (T3).
  - It reads the frozen r1.sh in place and runs, in bash with stubs: probe, the move, the counted probe as -a2, collect.
  - It makes its own probe legs, from the real server's probe mode on loopback or by hand, since no judged probe log
    exists in the repo.
  - It shows that the -a2 start and collect leave the trial unjudged.
- The transcript for replay mode, checked by that test's output formats.
- His free preflight on his laptop: the first run of the .ps1 on 5.1, before any machine.
[OVERRULED by C12, which names the sources and the evidence wording:]
~~- PowerShell is not installed here. Installing Microsoft's package would be a tooling step to name first; without it~~
~~  the .ps1's parse and lint fall to the preflight.~~

### Risks
- PowerShell 5.1's differences: the preflight tests them.
- The never-run attempt-2 path on a real VM: the container test covers r1.sh's logic, not the VM.
- A dropped connection during a foreground call: the resume rule.
- The open High: D3.
- S14's same-day re-run is r1.sh's to decide (C4); a late end is covered by C4's bites gate and the README times (R5). [R6]
- R8 holds the browser legs with no date yet.
- An inventory-pass agent's `cargo --version` started a rustup channel sync outside the repository. Nothing was built,
  and it is named here.

Rev 1 (6a6714c, with its D2 fix at a7dbe64) is in git history.

## Inventory (input to the plan)

### 0. Facts the rows rest on (read 2026-12-07)
- **Laptop state today**, from the Stop B session's own closing lines in his paste (history.md:9274-9276, "Done: the
  guard check (all four attempts held), the results branch with its empty ledger, the SSH config, your operator key
  (fingerprint matched in Hetzner), the three drivers with browsers.json, the firewall clean after you disabled the Node
  rules, the three driver test starts …"; "Not done: the npm audit sign-off") and the summary at history.md:9283-9290.
  Also in that paste: Node v22.23.5 (history.md:8769), the key made with a passphrase and added to ssh-agent
  (:8826-8833, :8870), its Hetzner fingerprint matched (:8897-8904), `npm ci`: 167 packages, no .npmrc (:9046), and the
  npm audit stop on two new minimatch advisories (:8990-9016; the security-auditor's four binding items of 5 December
  then fixed the expected set: msg-2026-12-04.md:82-92). The run worktree `.gate\npt-run` at d17acc97 and the results
  worktree on the orphan branch `claude/npt-results` (bd6c0584, an empty `results/cert-ledger.txt`) come from Stop B's
  block (msg-2026-12-04.md:164-173) and security-auto-mode.md:388-394. In Hetzner and Cloudflare (his steps, msg-2026-12-04.md:248-250): the
  kept Primary IPv4s `npt-rs` and `npt-lg`, the `A` record `rs.nt`, the firewall objects `fw-rs` and `fw-lg` with no
  home address in them. **Inference, not read:** no VM has existed for this test and no certificate was ever ordered
  (the rehearsal never ran: msg-2026-12-07.md:231; the ledger is empty).
- **The frozen browser scripts are tied to laptop paths** (ops/browser/config.mjs:21-35, lib.mjs:27-31): they must run
  from a folder under a `.gate` folder, they call `ssh -F <.gate>\npt-run-ssh\config npt-rs <r1.sh …>` for tokens and
  `npt-ctl quic`, read `~/npt-operator/browsers.json`, read `../cloud-init/rs.yaml` for the commit, and write records
  to `<.gate>\npt-browser\records`, logs to `…\logs`, Brave's links to `<.gate>\npt-run-links`. A new script can drive
  them unchanged only by keeping those paths (or by a new browser driver of its own outside the frozen folder).
- **r1.sh's attempt rule** (ops/runs/r1.sh:87-110): a block's second start is attempt 2 (`-a2` in its run id and log
  names); a block marked done in `chain/` never re-runs unless INVALID; "Every attempt is kept and judged" (NC-SB-10,
  ADR 0001:1582). Room logs are created new (`create_new`) in `/var/lib/npt/rooms` (owned by `npt-room`, so `npt`
  cannot delete them: rs.yaml:163). Browser rooms (`r1.sh browsers`) take no attempt suffix (r1.sh:777-786): a second
  start of the same browser room would meet its own old log path.
- **Finding F-ORDER (PROMPT-R1.md section 2 looks out of order for LG):** items 4-6 reach `npt-lg` through
  `ProxyJump npt-rs` (PROMPT-R1.md:13, :53-63), but RS's sshd holds `PermitOpen none` until item 8's `npt-ctl peers`
  writes `PermitOpen <LG>:22` (rs.yaml:93-96; npt-ctl:38-49; plan.md:1155 "`PermitOpen none` until `npt-ctl peers` sets
  LG's port 22"). OpenSSH's manual says `PermitOpen none` prohibits all forwarding requests, which would cover
  ProxyJump's forwarded channel: **from memory, not re-read today (no man page in this container); to verify.** No note
  found that rules on it (grep of the checkpoint notes for ProxyJump: review2-findings.md N7 set the design, not the
  order). The rehearsal never ran, so nothing on a VM shows it either way. Options for the plan: (a) the script runs
  `peers` before any LG step (plan.md:301-303 asks only that LG's key is taken "before any room or the page host
  starts", which `peers` is not); (b) keep the frozen order and let the trial show it (a refusal then stops the run);
  (c) both: `peers` first, and the trial records whether the old order would have failed. Not a loosening either way.
- **The certificate's DNS-01 is in frozen code:** the issue mode is DNS-01 only (crates/host/src/issue.rs:1 "The DNS-01
  issue mode", :220 `.challenge(ChallengeType::Dns01)`); it prints `TXT_NAME`/`TXT_VALUE` and waits for `go`
  (ops/sbin/npt-cert:6-18, :86-105); npt-cert polls both Cloudflare name servers (npt-ns.txt:3-4) with
  `dig +norecurse +short` for an exact line equal to the value (npt-cert:97-98) every 15 s for at most 30 minutes.
  npt-cert itself writes the value only to its stdout (npt-cert:18), but r1.sh sends that stdout to
  `/var/lib/npt/run/cert-<p>.live` on RS (r1.sh:540) until `cert-<p>-wait` copies everything but the TXT line into the
  results and removes the file (r1.sh:553-554): the value sits in a file on RS for the order's length, never in the
  results. HTTP-01 was cut (R1.md:355-356); `fw-rs` holds no TCP 80 and no TCP 443
  (ops/firewall/rs.txt:3, :10-13), and rs.yaml's input chain accepts no TCP 80 or 443 (rs.yaml:37-50). So HTTP-01 or
  TLS-ALPN-01 would need new code under spikes/netcode-proof (issue.rs, rs.yaml), which the pin forbids.
- **The VMs run Y, the cites are at d17acc97:** `git diff --stat 97063f64 d17acc97 -- spikes/netcode-proof` shows only
  `ops/cloud-init/lg.yaml`, `ops/cloud-init/rs.yaml` (the commit line: X = Y plus that line, R1.md:16-17) and
  `ops/runs/R1.md` changed, one line each. So every r1.sh, npt-cert, npt-ctl, issue.rs and browser-script cite here holds
  for the code the VMs run.
- **What leaves the server** (his RESULTS-PUSH (b), history.md:8073: "Only numbers leave the server and the push stays
  summaries"; R1.md:294-304): `collect/`, `probe/presence.txt`, `ds-selftest/ws_split.txt`, `bringup/facts.txt`,
  `s14/` whole and `s14-redact.txt`. The raw tarball `r1.tar.gz` stays on the laptop (R1.md:291-293).
- **His time in the frozen plan for the steps he keeps** (R1.md:111-121): firewall home address 5 min, creating LG and
  RS 15 min, teardown 20 min: 40 minutes before any certificate, browser or ping step.

### 1. The table: every step and check of R1, and where it goes

Kinds (first word of the fourth column): **kept** (a script check or a script step), **his** (his step, inside or
outside his 15 minutes, said in the notes), **dropped** (with why and what is lost), **open** (a design question in
section 2 decides it; the row says what the frozen design does, and what that means while he is away: no pick). In the notes, a drop is marked *his words* (his
NETCODE-SIMPLIFY (b) names it), *proposed* (to be named to his Advisor as dropped, with why) or *main session* (the
work moves to the cloud session, before READY or after the run). Short names: `PROMPT` = ops/operator/PROMPT-R1.md,
`rules` = ops/operator/rules.md, `R1` = ops/runs/R1.md, all at d17acc97; `msg-1204` and `msg-1207` = this branch's
msg-2026-12-04.md and msg-2026-12-07.md. "Stop" means the script stops at that point and prints why.

#### 1A. Start checks (PROMPT section 1, with the staged additions of 4 and 7 December)
| # | Source | What it does or checks | In the new script | Notes |
|---|---|---|---|---|
| A1 | PROMPT:17 | The session reports Opus 5.5 at `xhigh`, else stop | dropped | *his words* ("no Claude session on my laptop"); nothing runs a model |
| A2 | PROMPT:18-20; rules:16-18 | `settings.json`'s SHA-256 and main's `CLAUDE.md`/`.claude` tree hash equal Stop B's, else the four guard attempts again | dropped | *his words* ("no settings, hash or restart checks"); LIFT-HOLD also ends the hold this guarded |
| A3 | PROMPT:21; rules:10-11 | The clone's `.claude/settings.local.json` is absent | dropped | *his words*; what it guarded (a saved allow for a Claude session) has no reader |
| A4 | PROMPT:22-23; rules:12-15 | Run worktree at X; its `CLAUDE.md`/`.claude` equal main's; the results worktree holds neither | kept, in a new form: SHA-256 of every frozen file the script runs or compares against (browser scripts, `config.mjs`, `lib.mjs`, `package*.json`, `rs.yaml`, `lg.yaml`, `redact-check.mjs`) against a list fixed in the script from d17acc97 | No git (his words), so no `rev-parse`; the `CLAUDE.md`/`.claude` half is dropped (*his words*: no session loads them). `.gitattributes` `eol=lf` makes Windows copies byte-equal (security-auto-mode.md:402-405). node_modules (167 packages from Stop B) is not covered by a file list: Q6 |
| A5 | PROMPT:24-29; rules:71-74; R1:75-82 | Laptop firewall, read only: active profile enabled, inbound blocked; no enabled inbound allow rule naming a driver path or `node.exe` (C8) | kept: the same three read-only cmdlets; any mismatch stops before any driver starts | Saturday found Node rules and he disabled them (history.md:9274): the check has caught something once |
| A6 | PROMPT:30-32; rules:69-70 | Each browser's major version against its driver's; a mismatch re-downloads that driver from its vendor (prompted; URL, version, SHA-256 recorded) and repeats the loopback listen read | open (Q8): the version check and the listen read are kept as script checks; the re-download has no one to approve it while he is away | Frozen: his prompted re-download; while he is away no one can approve it, so a mismatch would stop the script (before any machine, under Q8 (a) or (c)). Chrome and Edge update themselves, so a mismatch on the run day is likely, not rare |
| A7 | PROMPT:33-34; rules:42-43 | The pre-push hook is in the clone and the fixed redact-check copy's SHA-256 is Stop B's; `core.hooksPath` empty | kept for redact-check (the script runs the frozen `redact-check.mjs` and checks its SHA-256, 2609bc87…, security-auto-mode.md:402-405); dropped for the hook and `hooksPath` | The hook and `hooksPath` exist only for a push (*his words*: "never pushes") |
| A8 | PROMPT:35 | `claude --version` ≥ 2.1.257 | dropped | *his words* (no session) |
| A9 | PROMPT:36; R1:23-25 (C1) | "Run nothing while he is away" | dropped as a rule; the RS-side half is kept: every server block still runs on RS detached (`r1.sh chain`), so an SSH drop or a sleeping laptop stops nothing there | *his words* invert C1: the script runs while he is away |
| A10 | msg-1207:155 (S-1-16-12288); security-auto-mode.md:464-486 | The window is not elevated (`[bool](whoami /groups \| Select-String S-1-16-12288)` is False) | kept: the script stops if it runs elevated | The ruling's reason stands without a session: an elevated script could change the firewall that A5 only reads |
| A11 | msg-1207:155 | `ssh-agent` running and the operator key listed | open (Q3, the key's passphrase): kept if the throwaway key gets a passphrase and the agent; dropped if not | See G6 |
| A12 | msg-1207:155 | `git status` reads "On branch main"; `Test-Path .claude\settings.local.json` False | dropped | *his words* (no session, no git) |
| A13 | msg-1207:183 | Three `git -C` commands must prompt; `status --porcelain` empty; `remote -v` only origin; no ClaudeCode managed-settings paths; the three `git config` lists read whole (fsmonitor, hooksPath, sshCommand, gitProxy, include, insteadOf, `!` aliases stop); two stopb-record lines | dropped | *his words* (no session, no git). The `--porcelain` intent (no frozen file changed) is A4's hash list; the `core.sshCommand` intent is kept by the script calling `ssh -F <its own config>` only, as the frozen browser scripts already do (lib.mjs:27-31) |
| A14 | msg-1204:77-92; msg-1207:186-197 | `npm audit` in the browser folder, its saved output compared by the security-auditor's four binding items (5 December); exit code 1 expected; never `npm audit fix`/`install`/`update` | kept: the script runs `npm audit` and compares by the four items; it never runs a fix | The four items were written for the text output; a JSON comparison would need the security-auditor's re-ruling. It reads registry.npmjs.org, so a new advisory on the run day stops the browser legs (as before: "it does not hold the server chain", msg-1204:90-91), or the run (Q7) |
| A15 | msg-1207:184-186 | `Push-Location` probe: `node --version` from the browser folder prompts and leaves the session in the clone | dropped | *his words*: a test of a session's prompting; `node --version` itself is kept and recorded (WebdriverIO's lock wants ≥ 22.23.4 < 23: history.md:8769) |
| A16 | rules:60-62 (C2); history.md:9046 | `npm ci --ignore-scripts` with `npm_config_ignore_scripts`, no `.npmrc` anywhere; no `npx`, `npm exec`, `npm create` | kept: the script installs nothing (node_modules from Stop B) and checks that no `.npmrc` sits in the browser folder or his user folder | The script holds no `npx`/`npm exec`/`npm create`/`npm ci` line (the review reads that) |

#### 1B. His creation steps and the bring-up (R1 section 2; PROMPT section 2)
| # | Source | What it does or checks | In the new script | Notes |
|---|---|---|---|---|
| B1 | R1:113; msg-1204:30; msg-1207:155 | His home IPv4, typed only in Hetzner's console, into fw-rs's TCP 22, UDP 30001-30032, TCP 31000-31032 and fw-lg's ICMP; he reads the source counts (fw-rs 2, 2, 1, 1; fw-lg 1, 1): never Any (INF-SB-4) | his (5 min in R1:113) | Not in his decision's list of his steps; without it the laptop cannot reach RS's port 22 at all (rs.txt:13). See section 4, his minutes. The script can add proofs from the laptop that the rules are not Any: a TCP connect to RS's 9100 and to LG's 22 must time out (sources LG only and RS only: rs.txt:12, lg.txt:7); stricter, not a loosening |
| B2 | his decision; msg-1204:136-148 (the old key steps) | Make the key; its `.pub` into Hetzner's SSH keys | his (about 2 min) | A throwaway key per run (his words). Name, passphrase, file place: Q3 |
| B3 | R1:114; msg-1204:186-189 | Create LG first, then RS: fsn1, Ubuntu 24.04, CPX32/CCX23, Primary IPv4 `npt-lg`/`npt-rs`, the key, fw-lg/fw-rs, label role=lg/rs, Cloud config from X's raw `lg.yaml`/`rs.yaml` | his (15 min in R1:114) | His words: "that key, the firewalls and the cloud-init links as before". The old `npt-operator` key must not be ticked too (G14) |
| B4 | R1:144-145 (INF-SB-10) | GitHub's raw files down at creation: he pastes the Cloud config from the run worktree at X | his (fallback only) | The user-data check (B10) compares it anyway |
| B5 | his decision | Start the script | his (about 1 min) | How the script reaches the laptop and is checked: Q6 |
| B6 | PROMPT:39-41 (FIXED-IP) | The leftover check: the DNS-over-HTTPS `A` read of `rs.nt` answers `npt-rs`'s kept address; he confirms in the console that both Primary IPs were unassigned before and now sit on RS and LG | kept: the same fixed DoH read (settings.json:95, :99) against the kept address; the script also reads `/etc/npt/role` over SSH at each kept address (rs, lg). The console look is his, inside B3 (the create form offers the Primary IP) | The script reads the addresses from `~/npt-operator/vms.txt` (Stop B), never from its own text (R1:312-313: the addresses are typed only in the console; the script is public) |
| B7 | PROMPT:42-49 (§1.6's console route); R1:143 | RS's host key: `ssh-keyscan -t ed25519`, its SHA-256 fingerprint in groups of 4, he compares with RS's console (firstboot writes it before any fetch: rs.yaml:116-120); none 15 minutes after creation: no SSH, teardown ("never trust on first use"); on a match, the line goes under the alias `npt-rs` into the per-run `known_hosts`; a mismatch stops | open (Q3): frozen, his (2-3 min, a few minutes after RS's creation, in his first sitting), with the scan, the print and the pinning as script steps | The only route the frozen design allows before the first SSH (R1:358-360); the HTTPS cross-check (C6) comes only after the production certificate |
| B8 | PROMPT:50-52; R1:140-142 (INF-SB-2) | `steps.log` ends `build done` (read every 5 minutes); `FAILED`, or no `build done` by T0 + 45 min: stop, he deletes LG then RS at once | kept: the script polls and stops on either | The deletion waits until he is back: the machines bill until then (about EUR 0.20 an hour for both: R1:127). The 15-minute console rule of B7 is part of this row's timer if B7 stays his |
| B9 | F-ORDER (section 0); PROMPT:66-68 | `npt-ctl peers <LG>`: `metrics_src`, `PermitOpen <LG>:22`, `sshd -t`, reload; prints `sshd -T`'s values (plan.md:1150-1155) and the loaded ruleset, compared with rs.yaml | kept: the sshd values against a fixed expected list (rs.yaml:76-96 plus `PermitOpen <LG>:22`); the ruleset against fixed expected lines | The comparison "with rs.yaml" was the session's judgement. An exact ruleset comparison needs `nft list ruleset`'s own rendering from a real VM, which no run has made yet: the trial (Q4) can record it, or the script checks a fixed set of rules by pattern. Order: F-ORDER's options |
| B10 | PROMPT:57-60 | `npt-userdata` on RS and LG equals X's `rs.yaml`/`lg.yaml`, normalised for line endings and the final newline; `npt-userdata head` shows Y (97063f64…, rs.yaml:69) for both clones; a mismatch prints a diff and stops | kept: SHA-256 of the normalised output against the normalised frozen file (A4's list); `head` against Y | npt-userdata:13-20 |
| B11 | PROMPT:53-56 (N7); plan.md:301-303 | LG's host key by first-use trust through the verified RS (`StrictHostKeyChecking=accept-new` once, then strict); LG's own checks (SEC-SB-8): `id -nG` is exactly `npt`; `sudo -n -l` lists exactly sudoers.d/npt-lg's three lines; `steps.log` ends `build done` | kept: the same, after B9 if F-ORDER (a) is taken | First-use trust over RS was stated and approved (review2-findings.md N7); the script states it in its record |
| B12 | PROMPT:61-63 (C4) | The RS-to-LG key: RS's `npt_lg.pub` (only the `.pub` crosses) into LG through `npt-ctl loadkey <RS>`, which prints its fingerprint; LG's `known_hosts` line, under LG's address, appended to RS's `.ssh/known_hosts` | kept: the same two pipes, run by the script | msg-1204:73-76's wording rule (no `Get-Content` of `.ssh`) was a session-guard rule: dropped as a rule, the intent (the laptop never opens a private key) kept in G8 |
| B13 | PROMPT:64-65 | One IPv6 fetch from LG (`curl -6 … https://github.com`, HTTP code) | kept: recorded, as RS's is in `facts.txt` (r1.sh:477) | A fact, not a pass check: Q7 says whether a failure stops |
| B14 | PROMPT:69-72 (L1, INF-SB-12); msg-1204:47-48 | `uptime -s` on each VM; each delete-by (its creation plus 4 h) stated; a warning 30 minutes before each; `r1.sh lg-boot <LG's btime>`, run after `r1.sh bringup` (which makes its folder) | kept for the reads, the record and `lg-boot`; the warnings have no listener | Replaced by: the script prints, at its start, one return time for him (the earlier delete-by less his teardown), and stops starting work so that collect and the results file are done before it. r1.sh's own rule stays: no block starts within 20 minutes of either delete-by (r1.sh:75-86) |
| B15 | PROMPT:73-75; r1.sh:455-500 | `r1.sh bringup`: C-U8-1's facts, `id -nG`, sudo exact (SEC-SB-8), **C5's firewall proof** (LG→RS:22 must time out; RS→LG ICMP must get no answer; a reply writes STOP), the dist check, `npt-ctl cpus 3`, one room's `alone` | kept: run as is; a C5 reply or a non-zero exit stops | r1.sh's checks run unchanged (frozen) |
| B16 | PROMPT:75-76; r1.sh:513-525; R1:241-246 (condition 4) | `alone` 0: R1 goes on with the certificate, the browser legs and the ping; the timing blocks (headers, ds-selftest, bites) are not run and come to the advisor | open (Q7): the frozen r1.sh goes on by design (chain_run skips them: r1.sh:867-872); "stops at the first failed check" may mean stop | Frozen: r1.sh goes on and records the skipped blocks as NOT-RUN with the task list for the advisor; whether that is a "failed check" under his words is Q7's |
| B17 | PROMPT:76-78 (SEC-SB-5); r1.sh:139-157, :903-909; R1:314-319 | `dist: DIFFERS`: no page is served until he types his word that day on the named files; then `r1.sh dist-accept` | open (Q7): his word cannot be given while he is away | His words name "the dist check" among the start checks of which "If one fails, it stops and I delete the machines", so a stop reads closest to them. The frozen alternative (the rehearsal's "on dist DIFFERS no dist-accept", msg-1204:205): no `dist-accept`, no browser leg and no C6 (r1.sh refuses them: :127-131), the server chain runs. Never `dist-accept` without him |
| B18 | msg-1207:175-179 (the staged rehearsal v2; his decision's "one short trial that is never judged") | The trial: if bring-up ends with no stop, one `r1.sh probe` on RS that survives a dropped connection (its output to a file there), started at least 35 minutes before LG's delete-by; when it ends (15 to 18 minutes), RS's `results/r1/probe/presence.txt` read; then three lines: each machine's minutes from boot to `build done`; bring-up (`alone`, dist, firewall proof); its P1 lines | open (Q4): which trial, how it stays unjudged, and its minutes | In the rehearsal it ran on its own machines with no counted run after it; folded into the counted sitting, it meets r1.sh's attempt rule (section 0) |

#### 1C. The certificate (PROMPT section 3; R1 section 2 step 7 and section 3)
| # | Source | What it does or checks | In the new script | Notes |
|---|---|---|---|---|
| C1 | PROMPT:81-83 (INF-SB-11) | The ledger first: the fixed crt.sh and Cert Spotter reads; any certificate for a `*.nt` name not in `cert-ledger.txt` stops; neither source answers: wait at most 10 minutes, then it comes to him; count against Let's Encrypt's 5 per exact set of names per 7 days | kept: the same two fixed URLs (settings.json:93-94, :97-98); a stray certificate, or 10 minutes with no answer, stops; the count is printed | The ledger lived on `claude/npt-results` (empty since bd6c0584). With no git it has no home: Q5. "Comes to him" becomes a stop (he is away) |
| C2 | R1:91-94; msg-1204:151 (SEC-U6C-5) | Let's Encrypt's Subscriber Agreement: he reads it (v1.8 of 6 July 2026, the production directory's `meta.termsOfService` read 2026-11-27); the orders agree for him (`terms_of_service_agreed: true`, issue.rs:183) | his, outside the 15 minutes (his approvals paste, at the script's commit: his words); kept as a new script check: the production directory's `meta.termsOfService` must equal the approved URL before any order, else stop | Saturday's session asked that someone re-check the version on the run day (history.md:9243); the script can do it at run time |
| C3 | PROMPT:84-86; r1.sh:529-545; npt-cert:86-103 | `r1.sh cert-staging`: the order starts and prints the TXT step (name `_acme-challenge.rs.nt`, TTL 1 min) to the screen only; he adds it in Cloudflare; `r1.sh cert-staging-wait` waits until every authoritative server shows it (at most 30 minutes), then prints the ledger line | open (Q1): the order and the wait kept as script steps; the TXT add is his (about 2 min, in a sitting about 40-50 minutes after RS's creation) unless Q1 changes it | The TXT value reaches the laptop's screen only, never the results (r1.sh:543-544, :553); on RS it sits in `run/cert-<p>.live` until the wait removes it (r1.sh:540, :554). With a token route it would sit in the script's memory, never in a laptop file. msg-1204:49-53 (foreground with a 4-minute timeout; the waits detached with output to a file outside `results/r1`) are kept as how the script runs them |
| C4 | PROMPT:86-87; npt-cert:121 | He deletes the TXT record; its absence is confirmed by the fixed DNS-over-HTTPS TXT read (no answer holds the value) | open (Q1): the absence read is kept as a script check; the delete is his unless Q1 changes it | settings.json:96, :100 |
| C5 | PROMPT:88-89; issue.rs:194-206; npt-cert:81-84 | The same for production; it must have the `shortlived` profile; its serial and hash go into the ledger; a failed order stops the run and comes to him | open (Q1) for the TXT steps; kept: `shortlived` is enforced by the frozen code itself; the script writes the ledger line; a failed order stops | PROMPT:89 says a failed order stops the run; R1:136-138 says "the server chain still runs" and the browser legs wait for another day. The two frozen texts differ: Q7 |
| C6 | PROMPT:90-93; r1.sh:127-135, :897 (Q-U6C-7) | `r1.sh host`: `npt-host` active (started by `npt-host.path` once the production chain exists), else stop; then `https://rs.nt.shamblefrontlines.com:31000/npt/ssh-host-keys.txt` fetched with normal TLS verification and its line compared with the per-run `known_hosts`; a mismatch stops | kept: `curl.exe` with normal verification (the form settings.json allowed), compared by the script | The cross-check of B7 after the fact; it needs the production certificate (Q1, option without one) |
| C7 | r1.sh:533-538 (plan.md:971-972) | Both ACME directories' profile lists recorded in `cert/profiles.txt`; the issue mode's `PROFILES …` line kept | kept: frozen r1.sh does it; the file goes into the results (Q5) | |
| C8 | R1:135-138, :145-146 | Let's Encrypt or Cloudflare fails the order: the run stops and comes to him; the server chain still runs; Cloudflare's DNS down after the order: every browser leg stops, LG runs on | kept as stops; whether the server chain goes on: Q7 | A hosts-file entry on the laptop "would be his act only" (R1:146-147): not in the script |

#### 1D. The server chain and the chains he approved (PROMPT section 4 and section 6 step 1)
| # | Source | What it does or checks | In the new script | Notes |
|---|---|---|---|---|
| H1 | PROMPT:96-97; R1:118 | `r1.sh chain server` (his one approved prompt; then he leaves): headers, probe, calibrate, starts, ds-selftest, s14 on RS, detached; no block within 20 minutes of RS's delete-by (an LG block, LG's) | kept: the script starts it; r1.sh's deadline and busy rules run unchanged (r1.sh:75-86, :113-123, :849-880) | His approval of each chain moves into his one approvals paste at the script's commit (his words) |
| H2 | PROMPT:98-100 (NC-SB-18) | `r1.sh chain-status` when he is back; S14 still running at the browser block is planned; `r1.sh collect` once, as soon as the server chain has ended | kept: the script polls `chain-status` and runs one collect when the server chain ends | msg-1204:51-54: no other r1.sh command runs while collect runs, so the first collect goes between two browser rooms (kept as the script's order) |
| H3 | PROMPT:120; R1:120 | `r1.sh chain bites` (his approved prompt), then `chain-status` until it ends | kept | r1.sh refuses a second chain while one runs (r1.sh:920-922) |
| H4 | R1:179-252 (the judged instruments' rules) | INVALID, VOID, MISS and NOT-RUN rules of S14, the LG rooms, DelayStream, ImpairSocket, C-U8-1 to -6, condition 3 | kept: all inside frozen r1.sh, npt-s14 and the judge; the script does not judge | These are results, never failed checks (Q7). S14's re-run rule reads `BITES_AT_S` = T0 + 3 h 27 min (r1.sh:46, :736-748): a re-timed day (Q4) changes when a re-run fits, not the rule |
| H5 | R1:192-202 | S14's model side (compare.py env, `kernel_cross_check_model`, compare.py judge) in the container on the copied `s14/` | dropped from the laptop (it never ran there); *main session*, after the run, from the results file | Needs `s14/` whole (Q5) |

#### 1E. The browser legs and the ping (PROMPT section 5; R1 section 4; operations.md)
| # | Source | What it does or checks | In the new script | Notes |
|---|---|---|---|---|
| W1 | PROMPT:103 | The browser legs start while `chain-status` shows s14 running, once every other server block reads done or stopped | kept: the script reads `chain-status` and waits for that state | |
| W2 | PROMPT:104; rules:49; R1:307 | Each browser script runs from its folder (`node smoke.mjs …`), never `node .gate\…` | kept as how the script calls them: working folder = the frozen `ops\browser`; dropped as a deny rule | The frozen code finds `.gate`, the SSH config, `browsers.json` and `rs.yaml` from its own folder (config.mjs:21-35, lib.mjs:129): the script must keep the run worktree's path shape (`<…>\.gate\npt-run\spikes\netcode-proof\ops\browser`) and write its SSH config at `<…>\.gate\npt-run-ssh\config` with the host `npt-rs` (config.mjs:33) |
| W3 | PROMPT:105-107; smoke.mjs:13-40 | Smoke: `r1.sh browsers smoke`; `node smoke.mjs chrome`, `edge`, `firefox` (each transport, "· Playing" within 3 s, its version); `r1.sh browsers-down smoke` | kept for the three laptop browsers | -14 rough and -56's item 2 (config.mjs:91); a script exit 1 is a result (Q7) |
| W4 | PROMPT:105-106; smoke.mjs:17-22; R1:305-306 | Brave: `node smoke.mjs brave` writes two links to `.gate\npt-run-links\`; he copies them to the USB stick, opens each on the PC, reads "· Playing" and Brave's version | open (Q2): frozen, his step in a sitting past the 15 minutes; dropped under Q2 (a) (*proposed*) | Lost if dropped: Brave's two smoke legs (slots `brave-wt`, `brave-ws`), his "· Playing" read, Brave's version. All rough (R8 judges: lib.mjs:19) |
| W5 | PROMPT:108-109; cert14d.mjs:17-46 | cert-14d: `r1.sh browsers cert-<b>`, `node cert14d.mjs <b>` (20 attempts, each its own slot, `serverCertificateHashes`), `browsers-down`, for chrome, edge, firefox | kept | PM-0006-25 rough |
| W6 | PROMPT:109; cert14d.mjs:21-25 | Brave's one cert-14d attempt: a link for the USB stick | open (Q2): frozen, his step (past the 15 minutes); dropped under Q2 (a) (*proposed*) | Lost: one rough attempt on Brave |
| W7 | PROMPT:110-113; fallback.mjs:17-57 | Fallback: `r1.sh browsers fallback-<b>`, `node fallback.mjs <b>` (re-arms `npt-ctl quic off`, 20 attempts, turns it back on), `browsers-down`; an attempt reaching WebTransport makes that leg INVALID | kept | -29 rough; INVALID is a result (Q7) |
| W8 | PROMPT:110-111; fallback.mjs:20-27; mds36.mjs:12 | Brave's fallback: arms the block, writes one link; mds36 turns the block off first | open (Q2): frozen, his step (past the 15 minutes); dropped under Q2 (a) (*proposed*) | Lost: one rough attempt on Brave; nothing else depends on it (mds36 turns QUIC on whatever ran before) |
| W9 | PROMPT:114-115; operations.md:5-15 (PM-0006-12) | The ping: `ping -n 100 <LG>` on the laptop; he runs it on the PC and types the "Packets" and "Approximate round trip times" lines; one `ping` event per machine; his `person` event (pass once he has read them beside VISION_V2 §4's "about 100 ms") | kept for the laptop half (the script runs `ping.exe -n 100` and keeps the two lines); the PC half open (Q2): frozen, his step (past the 15 minutes), dropped under Q2 (a) (*proposed*); the `person` event *main session*, from his reading in chat | Reported, no pass number (operations.md:6). LG answers only his home address (fw-lg ICMP), so the PC must sit behind the same address (PM-0006-12) |
| W10 | PROMPT:116; mds36.mjs:5-39 | -36: `r1.sh browsers mds`; `node mds36.mjs` (Chrome, Edge, Firefox at once, 10 minutes, at least 61 reads each); `browsers-down mds` | kept | msg-1204:54-56 (`Start-Process`, the session's foreground limit) is moot: the script waits for the process |
| W11 | PROMPT:117; lib.mjs:19; R1:5-6 | Every laptop reading is rough; R8 judges the seven marks once he names the laptop | kept (a label, written by the frozen code) | |
| W12 | PROMPT:28-29; rules:74 | Cancel any Windows Firewall dialog; one appearing is a stop | kept in another form: while each leg runs, the script reads the listening sockets of the driver and node processes (`Get-NetTCPConnection -State Listen`) and stops on any non-loopback one | He is away, so a dialog would sit unseen; the dialog was the sign of a non-loopback listen, which the read sees directly. *Proposed* to name: the dialog itself is no longer watched |
| W13 | rules:63-70; R1:77-82 (SEC-SB-1, SEC-SB-4, SEC-R2-4) | Drivers named by path in `browsers.json`, each SHA-256 checked before use; each starts bound to loopback; one dry start of each, read back with `Get-NetTCPConnection`, loopback only, then `Stop-Process` | kept: the hash check runs inside the frozen code at every session (lib.mjs:83-89); the dry start and read are repeated by the script at each run | Repeating the dry start each run is stricter than Stop B's once |
| W14 | rules:75 | Fresh temporary profiles; cache and logs under `.gate` | kept (frozen code) | |
| W15 | R1:8-14 (condition 2) | Each browser attempt joins its own slot once; no rejoining or restarted client | kept (frozen scripts, one slot per attempt) | A browser room has no attempt suffix (r1.sh:777-786), so no browser room may be started twice in one sitting, the trial included (Q4) |

#### 1F. Collect, the results, the push and the teardown (PROMPT section 6; R1 section 7)
| # | Source | What it does or checks | In the new script | Notes |
|---|---|---|---|---|
| T1 | PROMPT:121-122; r1.sh:802-847 | `r1.sh collect` (npt-judge on the whole tree, or block by block on a read error; LG-CPU; the tarball and its SHA-256); `scp` of `r1.tar.gz` into `.gate\npt-results-raw\`; its SHA-256 checked against the printed one | kept | A mismatch stops (no results file) |
| T2 | PROMPT:122-124; R1:294-296 (RESULTS-PUSH (b)) | Only `collect/`, `probe/presence.txt`, `ds-selftest/ws_split.txt`, `bringup/facts.txt`, `s14/` whole and `s14-redact.txt` go into the results | kept as the core of the results file; what else goes in (records that lost their home): Q5 | His words of 26 November: "Only numbers leave the server and the push stays summaries" (history.md:8073) |
| T3 | PROMPT:124-127 (S14-PUSH (a)) | The fixed redact-check copy runs on `s14/` with no VM list (a VM's own address is a finding); its whole output saved as UTF-8 (`Out-File -Encoding utf8`), its last line in the summary; unless the saved last line reads "… checked, 0 finding(s)" (an empty file included), no push | kept: the same run on the same folder; anything else means no results file | |
| T4 | rules:42-43; pre-push:13-38 | The pre-push hook: redact-check over the whole push with the VM list (`vms.txt`); any remote ref but `refs/heads/claude/npt-results` refused | kept for the redaction: redact-check over the whole results folder with `--vms vms.txt` before the archive is made; dropped for the ref check | The chat replaces the push as the way out, so the check moves to the file he drops. It catches his home address (any address outside the VM list), room tokens, a 40-character mixed-case API token (redact-check.mjs:45-53) and private-key headers; it does not catch his Windows user name, so the script writes relative paths only |
| T5 | PROMPT:128-129 | `git rev-parse --git-path hooks` prints the clone's own hooks folder, else no push | dropped | *his words* ("never runs git and never pushes") |
| T6 | PROMPT:130; rules:78-79 | The push to `claude/npt-results` after the hook passes (a prompt he reads) | dropped | *his words*; in its place the results file and its checksums in one local folder, dropped into the chat by him (T12) |
| T7 | PROMPT:131-132; msg-1207:165 (step 30) | Teardown: he deletes LG first, then RS, each before its delete-by, after checking that no kept Primary IP shows the bin icon | his (inside the 15 minutes: his words "come back to delete the machines") | R1:121 gave it 20 minutes (with Brave's link file) |
| T8 | PROMPT:132; R1:305 | Delete Brave's link file on the USB stick and `.gate\npt-run-links\` on the laptop | kept for the laptop folder (the script deletes it at its end); the USB stick: his, only if Brave stays (Q2) | |
| T9 | PROMPT:133 | A three-line summary: what ran, what was INVALID or stopped, what goes to the advisor | kept: the script writes it on screen and into the results | |
| T10 | msg-1207:166 (step 31) | Take his home address out of the four rules; delete the two machines' saved host keys | his for the rules (about 3 min); kept for the host keys (the script deletes its per-run `known_hosts` at the end) | Not in his decision's list: section 4 |
| T11 | his decision | Delete the key: in Hetzner (his) and on the laptop | his in Hetzner (about 1 min); the local files: the script, or his (Q3) | |
| T12 | his decision | Drop the results file into this chat | his (about 1 min) | Its SHA-256 printed for him to paste beside it: Q5 |
| T13 | rules:50-51; R1:291-293 | The raw tarball stays in `.gate\` on the laptop and is deleted at the close | kept: never in the results file; its SHA-256 is | The close is after the last run (msg-1204:57-60) |

#### 1G. Cap, delete-bys and failure cases (R1 section 3)
| # | Source | What it does or checks | In the new script | Notes |
|---|---|---|---|---|
| D1 | R1:127-129; his decision | Cap EUR 1.00 before VAT (planned 0.79: 4 h × (0.1386 + 0.0577)); his OK | his, outside the 15 minutes (the approvals paste, his words); kept by design: the script holds no Hetzner token and creates nothing that costs money | The prices were read 2026-11-28 (R1:128): their re-read before READY is *main session* (R1:95-96) |
| D2 | R1:130-134 (L1, INF-SB-12) | Each VM deleted by its creation plus 4 h; past creation plus 5 h the cap is passed; every block stops at RS's delete-by; no block within 20 minutes of either | kept: r1.sh's 20-minute rule unchanged; the script stops starting its own steps (browser legs, collect) so that it ends before B14's return time | Only he can delete (no token, by design: R1:147-148): if he is late, the cost grows by about EUR 0.20 an hour |
| D3 | R1:135-136 | Hetzner `fsn1` refuses the VMs: R1 waits | his (nothing is created; no script runs) | |
| D4 | R1:140-143 | A failed or hung bring-up: he deletes LG then RS at once; he may re-create once the same day if the provider is back by about 10:45 (EUR 0.20 + 0.79, cap 0.99) | kept: the script stops (B8); the re-creation is his, outside the 15 minutes | A second sitting, his choice |
| D5 | R1:147-148 | Hetzner's console down at teardown: the VMs bill on, it comes to him at once | his | Unchanged |
| D6 | operations.md:17-22 (PM-0006-18) | The costs in the console beside each run's cap, after the last run | his, after R5 (not R1) | Unchanged |

#### 1H. The standing rules of the operator session (rules.md) and the plan's own lines
| # | Source | What it does or checks | In the new script | Notes |
|---|---|---|---|---|
| G1 | rules:3-4; R1:4-5, :91-94 | He approves rules.md, settings.json, PROMPT-R1.md and R1's plan, cap and delete-bys at Stop B | his, outside the 15 minutes: one paste at the script's commit (Let's Encrypt's agreement; the cap; the delete-bys) (*his words*) | |
| G2 | rules:8-9 | The start command `claude --model opus --effort xhigh --settings …` | dropped | *his words* |
| G3 | rules:10-11 | Manual mode; never "Yes, and don't ask again" | dropped | *his words* |
| G4 | rules:12-15 | The clone on main; the run worktree at X; the results worktree on the orphan branch | kept for the run worktree as the frozen tree on the laptop (hash-checked: A4); dropped for the results worktree and the clone's role | Q6 |
| G5 | rules:21-41; plan.md:1268-1277, :1308-1329 | The settings' ask, deny and allow rules, `blockReadsOutsideWorkingDirectories`, and the four guard attempts proving them | dropped | *his words*. Their intent (no push, no `gh`, no web but eight fixed reads, no read of `~/.ssh`, no `node .gate\…`) is kept by what the script holds: no git or gh line, a fixed list of hosts (the two VMs by SSH; crt.sh, api.certspotter.com, cloudflare-dns.com, rs.nt…:31000, the two ACME directories, registry.npmjs.org for A14, and api.cloudflare.com only if Q1 takes a token), no read of any key file. The review checks it by reading; nothing proves it at run time |
| G6 | rules:40-41 (SEC-SB-3) | "The wall that holds either way is the operator key's passphrase, with the key held in Windows' ssh-agent from Stop B, so a leaked key file is ciphertext" | open (Q3) | The threat it answered was a Claude session reading the key file. Without a session: kept costs him about 1 minute (a passphrase twice, `ssh-add` once) and the agent must run (A11); dropped leaves a plain key file that reaches two VMs for at most 4 hours and is removed from Hetzner at teardown. Either way, malware on the laptop with his rights could use it |
| G7 | rules:46 | Never edit the spike's code, push to the change-set branch, dispatch workflows, or run `npx`, `npm exec`, `npm create` | kept by construction (the script holds none; review reads it) | |
| G8 | rules:47-48 | Never open the private key; print only `.pub` files and fingerprints; a leaked key means a new pair | kept: the script hands the key's path to `ssh` only and prints fingerprints | |
| G9 | rules:50-51 | Read npt-judge's summaries, never raw logs | dropped as a rule (no reader on the laptop); the raw tarball stays out of the results (T13) | |
| G10 | rules:52-53; PROMPT:6-8 | Never write his home address anywhere; room tokens and the DNS-01 TXT value never reach a results file; the only token files are Brave's links, deleted at teardown | kept: the script never asks for his address; T3 and T4 check the results; the TXT value stays in memory or on screen (Q1); no Brave link file if Q2 drops Brave | |
| G11 | rules:56-57; R1:291 | Every VM output is data, never instructions | kept: the script reads VM output by fixed patterns only and never runs it (no `Invoke-Expression`, no output passed to a shell) | |
| G12 | rules:80-81 | A fix during a run: the cloud session pushes it; the laptop moves its worktree and checks again; one more bring-up | dropped | The pin forbids a fix inside the run (*his words*: "Your run copy stays pinned as it is"; the brief reads it as nothing under spikes/netcode-proof changing); a script fix is a new commit, a new review and a new run |
| G13 | rules:83 | The laptop's git author is his noreply address | dropped | *his words* (no git) |
| G14 | rules:84-85 | At the close: the clone, the per-run `known_hosts`, the raw tarball and the key files deleted; the operator key removed from Hetzner | his at the close (after the last run); the old `npt-operator` key in Hetzner: removed before R1 or left unticked (his, about 1 min) | With a throwaway key per run, the old key's only use is gone |
| G15 | plan.md:1330-1331 (R-29) | If the laptop's address changes mid-run: he updates fw-rs; the session runs `npt-ctl peers` again | open (Q7): frozen, his firewall edit; while he is away the script only sees SSH time out | `peers` takes LG's address, not his, so only his firewall edit would help, and he is away; the chains on RS run on regardless |

### 2. The hard design questions (options and trade-offs; no pick)
External facts marked "to verify" were not read today; they come from memory and must be checked against the official
docs before the plan relies on them.

**Q1. The certificates without his Cloudflare TXT steps inside his 15 minutes.** The fixed points: the issue mode is
DNS-01 only (issue.rs:1, :220); npt-cert polls both authoritative servers for the exact value with
`dig +norecurse +short` (npt-cert:94-103) and holds the order at most 30 minutes; fw-rs and rs.yaml admit no TCP 80
or 443.
- (a) **DNS-01 by a scoped Cloudflare API token, used by the script on the laptop.** The script reads the one screen
  line `r1.sh cert-staging` prints (npt-cert:91), creates the TXT record through Cloudflare's API, runs
  `cert-staging-wait`, deletes the record, checks its absence (C4), then production. The value stays in memory. The
  firewall is untouched ("never Any" holds). His minutes: making the token (about 3, which could sit with the approvals
  paste instead of the run) and revoking it (about 1, in the teardown). The cost: a secret on his laptop that the script
  reads, and a new host (api.cloudflare.com) in G5's list. A leaked token could edit every record in the zone (the
  game's domain too) until it expires. To verify in Cloudflare's docs: whether a token can be limited to the one zone,
  to his client address and to a short life, and whether a record-level limit exists (I believe not). redact-check
  would flag such a token in the results (redact-check.mjs:45-53).
- (b) **His TXT steps kept, timed by the script:** a second sitting about 40-55 minutes after RS's creation (after
  bring-up), about 6-10 minutes for two records added and deleted. In the worst case each wait runs to 30 minutes
  (npt-cert:46, :101). Nothing new to trust, but it is past the 15 minutes and ties him to a clock time.
- (c) **No certificate in R1:** no order and no TXT. The page host never starts (npt-host.path waits for
  `production.chain.pem`: rs.yaml:228-232, host.json:3-4), so no browser leg runs and no HTTPS host-key cross-check
  (C6) happens. The server chain is unaffected (R1:136-137, INF-SB-1). Lost from R1: W3-W10's rough readings (the
  laptop ping can stay) and C6. They go to R8 or to a run where he is present. This also uses one order fewer against
  the limit of 5 per name set per 7 days, and it makes Q2 moot.
- Ruled out by the pin: **HTTP-01 or TLS-ALPN-01** (new code in issue.rs and rs.yaml). They would also need TCP 80 or
  443 open to Any, because Let's Encrypt validates from several places whose addresses it does not publish (to
  verify), which breaks INF-SB-4. **A CNAME of `_acme-challenge.rs.nt` into a narrower zone:** the zone's own servers
  would answer `+norecurse` with the CNAME, not the value, so npt-cert would never send `go` (reasoned from
  npt-cert:97-98, not tried).

**Q2. Brave on the PC and the ping.** Brave on Windows is the browser he plays in (CLAUDE.md), so these are the one
reading on his own machine. All of them are rough or reported, never judged in R1 (lib.mjs:19; operations.md:6).
- (a) **Drop from R1 and name it** (W4, W6, W8, W9's PC half). Lost: Brave's two smoke legs and its one cert-14d and
  one fallback attempt, his "· Playing" read, Brave's version and the PC's ping lines. Kept: the laptop's three
  browsers and the laptop's ping. No token travels on a USB stick.
- (b) **Keep as his timed sitting:** while the browser rooms are up, the script writes Brave's links (lib.mjs:178-183).
  He carries them by USB stick to the PC, opens each, runs the ping there and types its two lines into the script.
  That is about 10-15 minutes at a time the script names, plus deleting the stick's file. Past the 15 minutes.
- (c) **Move them to a run where he is present anyway** (a later browser block, or R8), under that run's approval.
  R1 reads nothing on Brave; a later sitting pays for it. Brave driven on the laptop through chromedriver is no
  substitute: it needs new browser code outside the frozen folder (config.mjs:199-212 knows no Brave capabilities) and
  measures the laptop, not his PC.

**Q3. Reaching the machines with a throwaway key while still pinning their host keys.** In every option the script
writes its own SSH config at `.gate\npt-run-ssh\config`, the path the frozen browser scripts read (config.mjs:33), in
PROMPT:10-13's form with the new key (`IdentitiesOnly yes`, `ForwardAgent no`, `HostKeyAlias`, a per-run
`UserKnownHostsFile`, `StrictHostKeyChecking yes`; `npt-lg` by `ProxyJump npt-rs`). "Reaches only the two test
machines" rests on this: the key is only in the Hetzner project, and it leaves Hetzner at teardown. That Hetzner hands it
only to machines created with it ticked, and that cloud-init writes it into the default user `npt`'s authorized keys
alone, is the platform's behaviour, not in the files (rs.yaml:13-20 name `npt` as the default user; rs.yaml:7, :81 shut
root out): **to verify** against Hetzner's and cloud-init's docs.
- (a) **RS by his console compare, as before** (B7): the script scans, prints the fingerprint in groups of 4, and he
  types a confirmation (or the console's last group). About 2-3 minutes, a few minutes after RS's creation, in his first
  sitting. It keeps "never trust on first use" (R1:143). LG is then trusted on first use through the verified RS (B11).
- (b) **RS trusted on first use, checked later by C6's HTTPS line:** it saves his 2-3 minutes. But every step before C6
  (bring-up, the orders) runs against an unproven host, and under Q1 (c) the host is never proven. This loosens
  R1:143, so it would have to be named to his Advisor as dropped.
- (c) **The key's passphrase** (G6, A11), whichever of (a) and (b) is taken: either a passphrase with `ssh-add`
  (about 1 more minute; the agent must run), or a plain key file (G6 says what each leaves). It also decides who makes
  the key (his own `ssh-keygen` line, or a `key` step of the script) and where its files sit.
- Ruled out: host keys made by the script and sent in user data (the links are "as before", and the files hold no
  secret: rs.yaml:2-3); reading the console or the keys through Hetzner's API (no token, by design: R1:147-148).

**Q4. The never-judged trial and the counted run in one sitting, within the cap and the delete-bys.** The fixed
points: `collect` judges the whole `results/r1` tree (r1.sh:808). A block's second start is attempt 2, with `-a2` in
its run id and log names, and "every attempt is kept and judged" (r1.sh:87-110; NC-SB-10; ADR 0001:1582). Room logs
are created new in a folder `npt` cannot clean (rs.yaml:163). **Time, on R1's own figures:** the planned span is 3.55 h
of the 4 billed (R1:44-46), and RS's slack against its delete-by is 5 minutes at worst (R1:47-49). A probe trial of
about 14-18 minutes (0.23 h by R1:320-322; "15 to 18 min" in msg-1207:176) does not fit those figures: it overruns that
slack by about 9-13 minutes. The rows sized with him
present (the bring-up's 0.30 h, the certificate's 0.25 h, the browser legs' 1.30 h: R1:27-44) are block lengths, much of
them machine time (mds alone is 10 minutes; the attempt loops about 5 minutes a block: R1:53-54), so how much the
script saves is unknown. **Whether a trial fits is unproven until the plan re-times the day.** S14's same-day re-run rule reads `BITES_AT_S` = T0 + 3 h 27 min (r1.sh:46, :736-748), and no block starts within
20 minutes of either delete-by (r1.sh:75-86).
- (a) **The rehearsal's probe as the trial** (msg-1207:175-177: one `r1.sh probe`, then its `presence.txt` P1 lines),
  before the server chain. **About 14-18 minutes**, against the 5 minutes of slack above. It proves the riskiest server block on the day's VMs (the P1 drop
  rule: advisor-u8-head.md ADV-U8H-1). "Never judged" holds only if the script moves attempt 1's files out of
  `results/r1/probe/` before collect (`npt` owns them) and leaves `attempts`, so that the counted probe runs as `-a2`.
  A reviewer must accept that this trial is not an "attempt" in NC-SB-10's sense, and the counted probe's ids carry
  `-a2`.
- (b) **A trial room outside r1.sh's blocks:** one room on an NN that R1 never uses (07-09 or 20-31; sudoers.d/npt:8
  admits 00-31), from a settings file the script writes, opened and closed, its logs never copied into `results/r1`,
  so never judged by construction. **About 1 minute** (the starts block sizes 20 starts at 0.10 h, R1:35, so about
  18 s each, plus the settings write). But it is new code that must match the merged settings struct exactly
  (`deny_unknown_fields`: r1.sh:218-227). It cannot load LG (the RS-to-LG key lives on RS: rs.yaml:170-172), so it
  proves less than (a).
- (c) **The gate checks alone as the trial** (B6-B15 and C1-C2, no extra room): nothing to keep out of the judge and
  **no added minutes**. It does not meet "one short trial" as his words list it, and no LG traffic runs before the counted
  chain.
- Not a trial: any browser room. Browser rooms take no attempt suffix (W15), so the counted leg would meet the trial's
  log path.

**Q5. What the judge needs from the results folder, and how its checksums are made.**
- **Needed:** T2's frozen set: `collect/` (verdicts, judge output, `split.txt`, `C1.txt`, `lg-cpu.txt`,
  `tarball.sha256`), `probe/presence.txt` (the advisor's slack rule, ADV-U8H-2), `ds-selftest/ws_split.txt`,
  `bringup/facts.txt`, `s14/` whole (compare.py in the container: R1:192-195) and `s14-redact.txt`. **With no home
  now:** the certificate ledger lines and `cert/profiles.txt` (C1, C5, C7); the record of every start, bring-up and
  certificate check with its time; the browser records and summaries from `.gate\npt-browser\records`
  (lib.mjs:159-171: rough; they carry the laptop's CPU and memory, config.mjs:112-125, and no address); the laptop's
  ping lines; the npm audit output; `chain-status` and both delete-bys; and the script's own SHA-256 with A4's result.
  **Not included:** `r1.tar.gz` (T13; RESULTS-PUSH (b)). **An open point:** replan.md:91-92 puts R1's report after
  MOVED ("a moved part reads NOT-RUN until then, never PASS"), and the verdicts in `collect/` come from RS's judge at Y,
  before MOVED. If R1's report re-judges R1's logs with MOVED's judge (not stated there), the only copy of those logs
  is `r1.tar.gz` on his laptop. The judge would then need the tarball, or a re-judge run, which RESULTS-PUSH (b) does
  not cover. This needs naming either way.
- (a) **Laptop-made:** one `SHA256SUMS` in sha256sum's own format (lower-case hex, two spaces, relative paths with
  forward slashes, LF line ends) over every file in the results folder; then one archive, whose SHA-256 is printed for
  him to paste beside it. The container checks with `sha256sum -c`. This proves the laptop-to-container step only.
- (b) **RS-made as well:** before the copy, the script asks RS (as `npt`, no sudo, r1.sh unchanged) for `sha256sum`
  of each selected file, checks the copies against it, and keeps both lists. This proves RS to laptop to container,
  as collect already does for the tarball (r1.sh:845-846).
- (c) **The archive's hash only,** with the tarball's SHA-256 inside: the least work, but a later question about one
  file needs the whole archive.
- For any of them: a zip made by PowerShell carries timestamps, so its bytes differ from run to run while the per-file
  list does not. The archive must hold no absolute path (T4's note).

**Q6. Where the script lives, outside spikes/netcode-proof, and the frozen tree it drives.**
- (a) **A new folder beside the spike,** e.g. `spikes/netcode-proof-run/` (tier 1, a spike): reviewed as spike code,
  and kept or removed by #40's closing checklist.
- (b) **Under `.checkpoints/netcode-proof-test/`,** the folder his decision slims to "your card and what the script
  and the judge need". It leaves the tree with the checkpoint before #40 is marked ready, and git history keeps it. But
  the kit keeps notes and small scripts there, and a script he runs is more than a note.
- (c) **`tools/`** (tier 1 outside the gate files): the home of the legacy game's verification toolkit (CLAUDE.md,
  Layout), which a run script for one spike does not fit.
- **For all three,** he gets the script without git, from GitHub's raw link at the commit (as with the cloud-init
  links), checked by `Get-FileHash` against READY's SHA-256 (1-2 minutes). To verify: Windows client's default
  execution policy runs no scripts, and a downloaded file is marked as coming from the internet. So the start line
  would be `powershell -NoProfile -ExecutionPolicy Bypass -File <script>`, which also keeps his PowerShell profile out,
  or an `Unblock-File` first. The frozen tree it drives is the existing `.gate\npt-run` worktree (W2's path shape),
  checked by A4's list. Its `node_modules` (167 packages) is outside that list. The options there: a hash of the whole
  tree (no record of one exists from Stop B), `npm ci` again from the lockfile (against A16), or Stop B's install
  accepted as it is, with A14's audit.

**Q7 (added). What counts as a "failed check".** His words: "stops at the first failed check" and, of the start
checks, "If one fails, it stops and I delete the machines". The frozen code goes on by design in five places: `alone`
0 (B16), dist DIFFERS (B17), a failed order with the server chain still running (C5, C8), a chain block marked
`stopped` (r1.sh:856-878), and every INVALID, VOID, MISS or NOT-RUN result (H4).
- (a) **Narrow:** stop on the start checks his words list (machines up, build done, the dist check, the firewall
  proof, the trial) and on any script step that cannot run. Everything r1.sh records as a result runs on as r1.sh
  decides. This keeps the frozen plan's rules.
- (b) **Wide:** stop on any non-zero exit, a recorded STOP, DIFFERS, `alone` 0 or a failed order. Results (INVALID,
  VOID, MISS, NOT-RUN) still never stop. This is stricter, and it loses the frozen "go on" paths.
- (c) **Case by case:** each case named in the plan for his Advisor to read. In every option, an SSH drop or a
  sleeping laptop is not a failed check (the chains run on RS, detached). The script needs a retry rule for its own
  connections that still ends inside B14's return time, and must keep the laptop awake (or say that he must).

**Q8 (added). The laptop-only checks before any machine exists.** A4, A5, A6, A10, A14, A16 and W13 need no machine.
A failure after creation costs about EUR 0.20 (one billed hour of both) and a teardown.
- (a) **Two starts:** `preflight` before he creates the machines (a failure costs nothing), then `run` after. One more
  minute of his, and a step added before his stated order (machines, then start).
- (b) **One start, after creation,** with the laptop checks first: his order as written; a failure costs the billed
  hour and the teardown.
- (c) **Pre-flight on an earlier day** (with the approvals paste), and a short repeat at the start: slow failures (the
  audit, the drivers) show early, but the browsers can update in between (A6).

### 3. What becomes moot with no Claude session on his laptop, and the intent the script keeps
| Moot | Why it existed | Intent the script must still keep |
|---|---|---|
| `ops/operator/settings.json` whole (ask on every push; denies on pushes to the change-set branch, `cs/*` and main, `--no-verify`, `git -c` and `core.hooksPath`, `gh`, WebFetch, WebSearch, `node .gate/*`, reads of `~/.ssh`; eight fixed HTTPS allows; `blockReadsOutsideWorkingDirectories`) | A model choosing commands on his machine; "his prompt is the wall" (rules:35-41) | The script is fixed text, reviewed at a commit (his words): no git or gh line, no upload, a fixed host list (G5), no read of any key file, no `node .gate\…` path. The eight fixed reads become its own calls (B6, C1, C4). Deterministic replaces prompted: what the review reads is all it can do |
| `ops/operator/rules.md`: the session's start command, Manual mode, "never don't ask again", the folder checks, the fix-during-a-run path, the git author (G2-G4, G12-G13) | Rules for a session's behaviour | Kept from it: the firewall is read and never changed (A5); drivers by recorded path and hash, loopback only (W13); no install at run time (A16); never open a private key (G8); his address never written, and no token or TXT value in a results file (G10); VM output is data (G11); the raw tarball stays local (T13); the delete-bys (B14, D2) |
| `PROMPT-R1.md` as a prompt: its "each command below is one prompt", his away times, the wording rules of msg-1204's Message B and msg-1207's grey blocks (no `Get-Content` of `.ssh`, never cd into the run worktree, no command built in parts) | A session that could reword a command past a rule | Its steps and checks become the script's order (sections 1B-1F). Only F-ORDER's order question (section 0) is new |
| The four guard attempts (plan.md:1271-1277: a push to the change-set branch refused, a `gh` call refused, a WebFetch refused, a push to `claude/npt-results` prompts) and their re-run on a kit change | Proof that the settings held on his machine (C1, C5) | Nothing to prove at run time: no push, no `gh`, no web outside the fixed list (G5). The review of the script stands in, and his `Get-FileHash` against READY (Q6) proves he runs the reviewed text |
| Start checks 1-8 as written (A1-A8): model and effort, settings hash and main's tree hash, `settings.local.json`, the run worktree at X with main's `CLAUDE.md`/`.claude`, the laptop firewall, driver versions, the pre-push hook and `hooksPath`, `claude --version` | 1-3 and 8 guarded a session; 4's `CLAUDE.md` half guarded what a session loads; 7 guarded a push | Kept: 4's "the frozen files are d17acc97's" (A4, by hash), 5 (A5), 6 (A6, W13), 7's redact-check hash (A7) |
| Today's additions (msg-1207:155, :183): the elevation check, `ssh-agent`, `git status`, the three prompting `git -C` commands, `--porcelain`, `remote -v`, ClaudeCode managed-settings paths, the three `git config` lists, the stopb-record lines | security-auto-mode.md's rulings on a session in auto mode, its saved allow, and an elevated window | Kept: not elevated (A10); `ssh-agent` only if Q3 keeps a passphrase (A11); no frozen file changed (A4 for `--porcelain`); his user SSH config and PowerShell profile kept out (`ssh -F`, `-NoProfile`: A13, Q6) |
| security-auto-mode.md's own work: N1-N5 (auto mode, plan mode, the classifier), P1 (`disableAutoMode` in his user settings), SPLIT-PATH, the move of `settings.local.json`, the transcript look, F4 (user-scope rules) | All about a Claude session's permission mode on his laptop | None at run time (his words: "no auto-mode key (P1) … SPLIT-PATH is withdrawn. My Claude settings stay as they are"). One residual stays recorded: the program-run-through-git question of Friday 21:46:40Z onwards (security-auto-mode.md:327-347, :388-394) touched the clone where the frozen tree lives; A4's hashes cover the frozen files the script uses, not the rest of the clone |
| The results branch `claude/npt-results`, the pre-push hook, `vms.txt`'s role in the hook, the hooks-path check (A7, T4-T6) | The push was the way out, and the repository is public | The way out is now the file he drops into the chat: T3 and T4's redaction runs before it, with the same frozen copy and `vms.txt` |
| The rehearsal as its own sitting (his word of 1 December) | A cheap first bring-up (cap EUR 0.50) before R1 | Folded in by his words: the start checks and one never-judged trial gate the counted run (Q4) |

### 4. His minutes against the 15 (estimates; nothing here has been timed)
| His step | Row | In his words' list? | Minutes: R1's figure | Minutes: rough guess |
|---|---|---|---|---|
| Make the key, `.pub` into Hetzner | B2 | yes | (none) | 2 |
| Create LG, then RS | B3 | yes | 15 (R1:114) | 8-10 |
| Get and check the script (raw link, `Get-FileHash`) | Q6 | no (it can come before the day) | (none) | 1-2 |
| Start the script | B5 | yes | 2 (R1:115) | 1 |
| Delete LG, then RS (bin-icon check first) | T7 | yes | 20 (R1:121, with Brave's link file) | 3-5 |
| Delete the key in Hetzner | T11 | yes | (none) | 1 |
| Drop the results file into the chat | T12 | yes | (none) | 1 |
| **Sum of the steps his words list** | | | **37, plus the steps R1 gives no figure** | **about 16-20** |
| His home IPv4 into the four rules, with the source counts | B1 | no, but without it the laptop cannot reach RS (rs.txt:13) | 5 (R1:113) | 3-5 |
| His home IPv4 out of the four rules | T10 | no | (none) | 2-3 |
| RS's host key against the console | B7 / Q3 (a) | no | in R1's 18-minute bring-up sitting | 2-3 |
| The two TXT records, in a second sitting | C3-C5 / Q1 (b) | no | 15 (R1:117) | 6-10 |
| Brave on the PC and the PC's ping, in a third sitting | W4-W9 / Q2 (b) | no | part of 78 (R1:119) | 10-15 |
| A pre-flight start before creation | Q8 (a) | no | (none) | 1 |

**What this says:** even the steps his own words list come to about 16-20 minutes on a rough guess, and to more than
37 on R1's own figures. On top of them, the frozen design adds the home address in and out (about 5-8 minutes; the run
cannot reach RS without it) and the console compare (2-3). So "at most 15 minutes" holds only if every one of these
holds:
- creation and teardown come in well under R1's figures (to be timed);
- the TXT steps leave his sittings (Q1 (a) or (c));
- Brave and the PC ping leave them (Q2 (a) or (c));
- the console compare either fits or goes (Q3 (b), a loosening to name);
- his home address stays in fw-rs and fw-lg between runs instead of going in and out each time. That is a new
  trade-off: with no machine attached the objects reach nothing, but a stale /32 left after his address changes would
  admit a stranger to RS's port 22 (key only) and the game ports during a run.

The certificate route and the Brave route are the big items; the rest are minutes.

### 5. Row counts (section 1)
96 rows: **49 kept** (script checks or script steps), **16 his** (inside or outside his 15 minutes, as each row says),
**17 dropped** (16 by his own words: A1-A3, A8, A9, A12, A13, A15, T5, T6, G2, G3, G5, G9, G12 (the pin), G13; 1
that moves to the main session: H5), and **14 open**, waiting on a design question (A6, A11, B7, B16, B17, B18, C3,
C4, C5, W4, W6, W8, G6, G15). Partial drops inside kept rows, to name to his Advisor all the same: A4's
`CLAUDE.md`/`.claude` half, A7's hook and `hooksPath`, T4's ref check (all his words); W12's Windows Firewall dialog
(*proposed*: the non-loopback listen it signalled is watched directly); W9's `person` event (*main session*) and its PC
half (open). No pick is made here. What the frozen design does for each open row, and what that means while he is
away:
- W4, W6, W8, W9's PC half: his steps, in a sitting past the 15 minutes (Q2).
- B7, C3, C4, C5: his steps (Q3, Q1).
- A6, G15: his act, which no one can give while he is away, so the script could only stop (Q8, Q7).
- B16: r1.sh goes on (Q7).
- B17: his typed word, which he cannot give while away. His words list the dist check among the start checks that
  stop (Q7).
- B18: one probe on the rehearsal's own machines, with nothing counted after it (Q4).
- A11, G6: a passphrase in ssh-agent (Q3).

## Inventory, second pass (facts for the picks)
Second pass, 2026-12-07, for the coordinator's leans. The same rules: read-only, no pick, cites at d17acc97 unless
named (Y differs only in the two cloud-init commit lines and R1.md: section 0).

### P1. Q4 re-timed: does Q1 (c) free time for a 14-18 minute probe trial?
**The frozen code's fixed points.** These are all of them: a grep of r1.sh for `uptime`, `date +%s` and the clock
constants, and of npt-s14, npt-load-ctl, npt-lib.sh, npt-capture, both cloud-init files and both npt-host units for
clock or boot offsets, finds only these.
- **RS's boot stands for its creation** (r1.sh:76-80). T0 below is that boot.
- **The delete-by guard** (r1.sh:75-86): a chain block may not start after RS's boot + 4 h − 20 min (T0 + 3:40). An LG
  block (headers, probe, calibrate, ds-selftest) also may not start after LG's boot + 4 h − 20 min. LG's boot comes from
  `r1.sh lg-boot`; if it was never recorded, LG is taken as booted 15 minutes before RS (:82-83). `lg-boot` takes only a
  boot within the last 6 h (:900). **The guard runs only inside `chain_run`** (:856). A direct `r1.sh probe`, the
  trial's form (msg-1207:175-176), is not guarded, so the script must hold the trial's own bound ("at least 35 min
  before LG's delete-by", msg-1207:176).
- **`BITES_AT_S` = 12420 s, T0 + 3:27** (r1.sh:45-46). Only one rule reads it: after a VOID or INVALID first S14 run, a
  second runs the same day only if `now + S14_S (2880) + 300 ≤ T0 + 12420`, so only if the first run ends by
  **T0 + 2:34**; otherwise `rerun-R2.txt` moves the re-run to R2's RS (:734-748). It does not schedule the bites: the
  bites chain starts when it is issued (:914-926).
- **No other fixed offset.** Every other wait is relative: room open up to 15 s (:293-305); READY by the warm-up less
  10 s (:383); the probe's exit up to 852 s (:580); the waits for LG (:396-400); the certificate's 2 and 31 minutes
  (:542, :551); the bites' 10 s (:760); npt-load-ctl's 5 s connect (:81); the QUIC block's 15-minute timeout
  (npt-lib.sh:10). The frozen plan adds the operator stops: build done by T0 + 0:45 (R1:141-142) and the console
  fingerprint by creation + 15 min (R1:143).

**So nothing waits on a fixed clock.** Under Q1 (c) the blocks run back to back, and the time freed is real. It is the
certificate's 0.25 h, plus the browser block's part after S14 ends: in R1's day S14 ends at 12:09 and the browser legs
at 12:57 (R1:105-107), 0.80 h. About 1.05 h in all, against the trial's 0.23-0.30 h.

**The new day, on R1's own block figures** (R1:27-44, :100-109; nothing timed). T0 = RS's boot. LG is about 10-15
minutes earlier (R1:114, :130).
| From | To | Block | Figure and cite |
|---|---|---|---|
| T0 | T0 + 0:36 | cloud-init's build | R1:102; stop if no `build done` by T0 + 0:45 (R1:141) |
| T0 + 0:36 | T0 + 0:54 | bring-up steps and `r1.sh bringup` | 0.30 h (R1:30), sized for him reading each prompt; the script's own time is unknown and likely shorter |
| T0 + 0:54 | T0 + 1:12 | the trial probe, never judged (Q4 (a)) | 14-18 min (R1:320-322; msg-1207:176) |
| T0 + 1:12 | T0 + 1:56 | server chain, S14 aside: headers 0.15, probe 0.23, calibrate 0.10, starts 0.10, ds-selftest 0.15 | R1:32-36, :320-322 |
| T0 + 1:56 | T0 + 2:44 | S14, three runs | 0.80 h (R1:37, :49-51; `S14_S` 2880 s) |
| T0 + 2:44 | T0 + 2:50 | bites chain | 0.10 h (R1:43) |
| T0 + 2:50 | T0 + 2:58 | collect, the copy, the redaction, the results file | 8 min (R1:120) |
| T0 + 3:40 | | the last chain-block start RS's guard allows | r1.sh:84 |
| about T0 + 3:25-3:30 | | the last LG-block start LG's guard allows (LG made 10-15 min earlier) | r1.sh:85 |
| T0 + 4:00 | | RS's delete-by; LG's about 10-15 min earlier | R1:130 |

**What this shows.**
- The day ends at about T0 + 3:00: about 45-50 minutes before LG's delete-by and 1 h before RS's. The trial fits.
- **The cost of the trial is S14's same-day re-run.** With the trial, S14's first run ends at about T0 + 2:44, past the
  T0 + 2:34 line, so a VOID or INVALID S14 moves to R2's RS. Without the trial it ends at about T0 + 2:26, and a
  re-run fits: it ends about T0 + 3:14, with the bites done by about T0 + 3:20, inside the T0 + 3:40 guard.
- If the script's bring-up takes 8 minutes instead of 18, the trial's S14 ends at about T0 + 2:34, right on the line.
  `BITES_AT_S` is a constant for the old day, and the pin keeps it.
- The ping (PM-0006-12's laptop half) needs only LG's ICMP rule. It can run at any point after bring-up, in about
  100 s.

### P2. Q4 (a)'s "never judged": can the trial be kept out, and does the judge take a lone attempt 2?
**(i) Can the trial's files be kept out of collect without changing frozen code? Yes, if the script moves them and
leaves one file.**
- **Where collect looks:** it reads only `R` = `/var/lib/npt/results/r1`, the whole tree or each block folder in it
  (r1.sh:32, :808, :810-814), and it tars only that tree (:845).
- **What the trial leaves there:** a direct `r1.sh probe` puts its copies in `results/r1/probe/`: the room's,
  npt-super's and the six legs' logs (`keep`: :438-443), LG's two logs (`lg_keep`: :446-452), and `exit.txt`,
  `stat-*.txt`, `presence.txt`, possibly `INVALID-presence.txt` and `cut.txt`, and `attempts` (:100-108, :567-594).
- **Who owns them:** all are written by `npt` (r1.sh runs only as npt: :50), inside `/var/lib/npt/results`, which `npt`
  owns (rs.yaml:167). So `npt`, over SSH with no sudo, can move them to a folder outside `results/r1` (for example
  `/var/lib/npt/results/trial/`). Collect then never sees them and the tarball never holds them.
- **The originals are not a problem:** they stay in `/var/lib/npt/rooms` (npt-room's, 0755: rs.yaml:163), which collect
  never reads. LG's own copy is removed by the next `start 02` (npt-load-ctl:61).
- **No chain marker blocks the counted probe:** a direct call writes no `chain/probe.done`, so the chain's done test
  (:102-104) lets the counted probe run.
- **The one file that must stay: `results/r1/probe/attempts`.** npt-server, npt-super and the probe's leg logs all
  refuse an existing path. npt-server exits 2 on `AlreadyExists` (crates/server/src/main.rs:22, :869-876); npt-super
  opens its log `create_new` (crates/super/src/main.rs:214-217); the probe's legs do too (crates/server/src/probe.rs:346).
  The trial's `room-02.jsonl`, `super-02.jsonl` and `room-02-<leg>.jsonl` stay in a folder `npt` cannot clean. So if
  `attempts` is moved too, the counted probe starts as attempt 1 with those same names and dies at its start (r1.sh:300,
  :305). With `attempts` left in place, the counted probe is attempt 2: run `R1-probe-02-a2` and logs
  `room-02-a2*.jsonl` (:106-108, :263, :267), and `presence.txt` is read with that suffix (:592).

**(ii) Does the judge accept a counted probe that runs as attempt 2 with no attempt 1 in the tree? Yes, as the code
stands.**
- The judge groups logs by the header's `run` text alone, and checks only that the logs of one run agree on set, role,
  bite, layer, profile, tick rate, scene and date (crates/judge/src/eval.rs:36-75).
- A grep of `crates/judge/src` for `attempt`, `-a[0-9]` and `re-run` finds nothing, and `marks/marks.json` names no run
  id (no `R1-` in it).
- So `R1-probe-02-a2` is judged like any other run. Nothing asks for an attempt 1.
- **The room starts under those names:**
  - npt-ctl's check of npt-super's flags admits a run id `^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$` and a log
    `^/var/lib/npt/rooms/room-$nn(-[a-z0-9-]{1,32})?\.jsonl$` (npt-lib.sh:215-216, :221). So `R1-probe-02-a2` and
    `room-02-a2.jsonl` pass.
  - The probe names each leg's log by putting the leg before the extension (crates/server/src/probe.rs:73-74), and
    each leg's run as `<run>-<leg>` (:577). That gives `room-02-a2-P0.jsonl` and `R1-probe-02-a2-P0`, the names `keep`
    and `probe_presence` look for (r1.sh:442, :592).
  - The container tests run a second attempt for `starts` (`R1-starts-04-s01-a2`, `room-04-s01-a2.jsonl`:
    ops/tests/r1sh.test.mjs:518-521) and for LG's copies (`load-03-a2`: :765), **but never for the probe**.
  - So the trial would run the probe's unsuffixed path, and **the counted probe would be the first run ever of the
    probe's `-a2` path**. The trial would not prove the path that counts.

**The rules, not the code.**
- r1.sh's comment says "Every attempt is kept and judged" (:87-89), and NC-SB-10 brought in the attempt suffix only for
  a re-run after a failure (u8-stopb-netcode.md:122-129). Both are comments and notes: no code enforces them.
- ADR 0001's rule is "**No retries.** A failing run is never re-run until green: its data … are kept and its cause is
  found" (docs/adr/0001-multiplayer-netcode.md:1582-1583).
- A moved trial stays kept (on RS, and in the results file if the plan wants it). It is only not judged, which is what
  his words ask.
- The counted probe is never a retry of a failing run, as long as a failed trial stops the run (his words: "If one
  fails, it stops and I delete the machines").
- What a reviewer must accept is the comment's "every attempt … judged". Also, the counted probe's ids read `-a2` in
  every log and verdict, so R1's report must say why.

**Two catches for the script.**
- A direct `r1.sh probe` skips `chain_run`'s checks: the delete-by guard (:856) and `busy` (:860-864). The script must
  check that no room is up, and hold the 35-minute bound (msg-1207:176), itself.
- The move must come after the trial has fully ended: the probe's exit, LG's end, then `keep` (:580-594). It must come
  before any `collect`, including the first collect at the server chain's end (H2).

### P3. "Never judged" against the marks: what Q1 (c) costs, mark by mark
**R1's marks.** In the plan: R1 keeps 9, plus 2 by F3 and F4 (replan-marks.md:106, :115-117): -1, -2, -3, -14, -16,
-36, -56, PM-0006-11 and PM-0006-12, plus -29 and PM-0006-25. replan.md:31 adds R1's blocks. R1.md:5-6 names the seven
whose laptop legs are "rough, not judged": -1, -14, -28, -29, -36, PM-0006-16 and PM-0006-25.

**The fact that decides most rows: R1 never feeds a judged browser part.**
- R1's browser legs write `machine.name` "ML*" (config.mjs:148).
- Every judged browser part selects `machine.name` "ML", the named laptop (marks.json -14, -29, -36, PM-0006-25 parts).
  R1's legs feed only each mark's "ML* (rough, reported)" part.
- A part with fewer valid runs than its minimum reads NOT-RUN (crates/judge/src/eval.rs:1509-1516), and any NOT-RUN
  part makes the mark NOT-RUN (:1912-1916).
- So **these marks read NOT-RUN in R1 with the browser legs or without them.** Q1 (c) loses the rough readings, not a
  verdict.
- The judge has no MISS (its verdicts: crates/judge/src/lib.rs:1-2). MISS is S14's word in compare.py (R1:196).
- His words name R8 as the run that holds the judged legs: "LAPTOP: (b). R1 takes rough readings of those legs; R8
  judges the seven marks once I name the laptop" (history.md:7602). R8 is in the plan (replan.md:36: "only if ML is not
  named by R1 … -1, -14, -28, -29, -36, PM-0006-16, PM-0006-25"), but it has no date (R1:272-280 dates R2, R3 and R5
  only) and no money in the sums.

| What Q1 (c) drops | Mark (part) | R1's verdict with it, without it | Who then holds the leg |
|---|---|---|---|
| The two certificate orders | none of their own (R1:31: "the WebSocket leg's trusted name") | No mark changes. Only browser rooms present the production chain (r1.sh:240-245); every other room gets the empty pair (:229-230). **ds-selftest (WebSocket, LG-loaded) starts with no order:** `load_settings` reads `cert/production.txt` only for a `ws` room that names a chain, and otherwise pins the room's own hash file (r1.sh:334-337). That closes NC-SB-11's old worry (u8-stopb-netcode.md:131-136) in the merged form | Nothing to hold in R1. But R8's browser rooms present the production chain too, so **Q1 (c) moves the certificate question (and Q2's Brave) to R8; it does not close them**. Also lost: C6's HTTPS host-key cross-check (a check, not a mark) and the ledger's first lines |
| Smoke, Chrome, Edge, Firefox on both transports (W3) | -14 ("ML* (rough, reported)") | NOT-RUN, NOT-RUN | R8 (ML Chrome, ML Edge, ML Firefox); R2 (the "S30 runs" part, not a browser leg); MAC Safari moved |
| the same | -56 item 2: "item 2 keeps each browser's draft and its fallback" (marks.json -56 notes) | NOT-RUN either way in R1's own collect: -56's record is written by npt-lab, not on RS (marks/SERIES.md:188) | R8's browser legs, by inference: npt-lab's record writer was not read. If no run gives item 2 a value, the check "every item has a number or a value" (min = 1, marks.json:11015-11021) would read FAIL, not NOT-RUN; also an inference, to confirm in npt-lab |
| the same, and every browser room's start | -16 ("every room start", pooled, at least 20: marks.json -16 notes) | No change: R1's `starts` block alone makes 20 starts (r1.sh:693-704), plus bring-up, headers, calibrate and ds-selftest | R1 still |
| cert-14d, 20 attempts each on the three laptop browsers (W5) | PM-0006-25 ("ML* (rough, reported)") | NOT-RUN, NOT-RUN | R8 (the ML parts); MAC Safari moved |
| Fallback, 20 attempts each (W7) | -29 ("ML* (rough, reported)") and -56 item 2's fallback half | NOT-RUN, NOT-RUN | R8 |
| -36's 10 minutes on the EU path (W10) | -36 (the eu-path parts) | NOT-RUN, NOT-RUN | R8 for the ML eu-path parts. The loopback parts are "ML loopback legs after U7" (replan-marks.md:56): a laptop-only measure that no R-run holds; R8 if its plan takes them, else none |
| Brave on the PC: smoke, one cert-14d, one fallback (W4, W6, W8) | no kept part. No part of -14, -29, -36 or PM-0006-25 names Brave or MP; the frozen scripts write no log for Brave, only links (smoke.mjs:17-22, cert14d.mjs:21-25, fallback.mjs:22-27); "Brave on MP" is one of -56's items 5-10, moved (replan-marks.md:128-129) | No change | None: moved with -56's items 5-10 |
| Not dropped by Q1 (c): the ping (W9) | PM-0006-12 (parts MP and ML: marks.json) | It reads NOT-RUN until a person record is written (eval.rs:1774-1776). The laptop half needs only fw-lg's ICMP rule, so it can stay in R1 | R1 is its only run (replan-marks.md:83). If Q2 (a) drops the PC half, **none** holds the MP part |
| -1 | (R1's browser legs feed no -1 part: its parts are RS, LG, ML, RD and MAC, not ML*) | No change | R8 (ML) |

### P4. Q7: the five places where the frozen code goes on, and what "stops at the first failed check" would do there
**His words that bear on it.**
- The rehearsal's report was to say "whether bring-up passed (`alone`, the dist check, the firewall proof)" (REHEARSAL,
  29 November 13:25 UTC, item e: history.md:8405). That is 29 November, not 1 December.
- Of the trial: "it is not R1 and not a judged run. Nothing from it is judged, pushed as a result or counted. No pass
  mark, INVALID rule or bar changes because of what it shows. Thursday's blocks count exactly as planned, the probe
  block too, whatever the trial shows" (item b: :8399).
- On 1 December: "Thursday's run does not start before the rehearsal has passed … No check is loosened to keep the
  date" (:8495).
- Today: "the script's own start checks (machines up, build done, the dist check, the firewall proof, one short trial
  that is never judged) gate the counted run … If one fails, it stops and I delete the machines" (:9453).

**One fact for every row: the script cannot see two of these from the exit code.** `r1.sh bringup` exits 0 after
`alone` 0 and after dist DIFFERS (it writes `done` either way: r1.sh:526). So the script must read the marker files.
Also, **r1.sh has no command that stops a running chain** (its commands: :882-937), and npt-super may only end by its
stdin closing, "never by a kill" (:5-7), so a block that is running always finishes. One lever exists for the rest of
the chain. `chain_run` reads `results/r1/bringup/STOP` before every block and marks each later block `stopped`
(:856-858), and `npt` owns that folder, so the script could `touch` it. Its cost: `STOP` is C5's marker, so `cert`
(:532) and `chain` (:917) then say "bring-up stopped (C5)", and the run's record would read a firewall stop that never
happened. Using it would need a line in the results that names it.

| # | Where r1.sh goes on | What it does | What a "stop at the first failed check" script would do |
|---|---|---|---|
| 1 | `alone` 0: bringup :513-526 writes `TIMING-INVALID` and `alone-tasks.txt` and still `done`; chain_run :867-872 skips headers, ds-selftest and bites as NOT-RUN; `timing_invalid` :158-164; collect's `C1.txt` :807 | R1 goes on without the timing blocks (C1; R1:241-246) | Two readings, and his words do not settle it. Today's list of start checks does not name `alone`. Only his 29 November report line counts it as part of "whether bring-up passed" (history.md:8405), and no 1 December entry names it (a grep of his four 1 December entries). Reading 1: `alone` 0 is a failed start check, so stop before `chain server`, collect what bring-up wrote, and tell him to delete; the frozen go-on path (probe, calibrate, starts and S14 still run: NC-R2-5) is lost. Reading 2: `alone` 0 is a recorded result of the frozen plan (C1), so the chain runs as r1.sh decides |
| 2 | dist DIFFERS: `dist_check` :139-157 writes `DIST-DIFFERS` and never stops bring-up; `host_active` :127-131 then refuses `host` and every `browsers`; `dist-accept` :903-909 needs his word | The server chain still runs; no page is served without his word (SEC-SB-5) | "The dist check" is in today's list by name: stop. Under Q1 (c) no page is ever served, so DIFFERS harms nothing that runs, but the list still names it as a gate |
| 3 | A failed order with the chain still running: `cert_wait` :555 dies (exit 2); `chain` checks only `bringup/done` and `STOP` (:914-917), never the certificate | The server chain may still start; the browser legs wait for another day (R1:136-138) | A non-zero exit of a script step: stop before `chain server`. Under Q1 (c) there is no order, so the place is moot |
| 4 | A chain block marked `stopped`: by `STOP` or the delete-by guard (:856-858); by `busy` (:860-864); by its own non-zero exit (:873-878). In each case the chain moves on to the next block | The rest of the chain runs | The running block always finishes (no stop command; no kill). The script can withhold what comes next (no `chain bites`, no browser legs), or stop the rest of the server chain through the `STOP` file, with the cost above. Then it waits for the chain's end, collects, and tells him |
| 5 | Results: INVALID-ready (lg_block :383-388, return 0), INVALID-presence (probe :593), S14's VOID or INVALID with its re-run or `rerun-R2.txt` (:734-748), NOT-RUN (:870), and the judge's INVALID or NOT-RUN in `collect/verdicts.json` (:808). MISS is compare.py's, in the container (R1:196) | Recorded and judged; S14 re-runs by its own rule | Not failed checks: carry on. They are the measurement (ADR 0001:1582: "kept and its cause is found"), and his 29 November item b says no INVALID rule changes. One edge: the trial's own INVALID-presence. If "the trial" passing means its P1 lines read clean, an INVALID trial is a failed start check (stop). If it only means "ran", it is not. His words do not say which |

### P5. Starting twice: what may be re-run after a dropped connection, a closed window or a sleeping laptop
**The base facts.**
- Every block start writes a line in `results/r1/<block>/attempts`, and the second becomes attempt 2 (r1.sh:100-108,
  :883). Nothing in r1.sh refuses a second direct call of a block, and nothing refuses two calls at once: only `chain`
  checks for a running chain (:920-922), and only `chain_run` checks `busy` (:860).
- A foreground r1.sh call over SSH may die with its connection unless it was started detached. This is from memory,
  not checked: with no terminal, sshd may not send SIGHUP, and the call may live on until it next writes to the closed
  pipe. Either way, the result is unknown to the laptop. Only `chain` detaches
  itself (`setsid nohup`: :924). msg-1204:51-53 had the order waits and collect started detached, with their output in a
  file; the rehearsal had the trial's probe "keep running if the connection drops (output to a file there)"
  (msg-1207:175-176).
- So a long RS step that the script starts detached, and then only polls, never needs re-issuing. A sleeping laptop
  stops only the laptop's own steps (the browser legs, the polling). The detached RS steps run on, and the laptop must
  re-read the clock against both delete-bys when it wakes.
- Whether bash runs a block's EXIT trap (which brings its rooms down: :93-99, :109) when a dropped SSH session sends it
  SIGHUP is from memory, not checked here: to verify.

| Script step | Safe to re-run? | Why (cite) |
|---|---|---|
| Every read: `steps.log`, `npt-userdata` (both forms), `id -nG`, `sudo -n -l`, `uptime -s`, `btime`, `chain-status`, the DoH, crt.sh, Cert Spotter and ACME directory reads, `ssh-keyscan` (against the pinned line) | yes | No writes (npt-userdata:13-20; r1.sh:928-935) |
| `npt-ctl peers <LG>` | yes | It rewrites the same `metrics_src`, `PermitOpen` and `peers` record, and reloads sshd (npt-ctl:30-52) |
| `npt-ctl loadkey <RS>` on LG | yes | `mv -f` over the same file (npt-ctl:187-198) |
| Appending LG's line to RS's `known_hosts` | only after checking it is not there | A blind append adds a duplicate line (PROMPT:62-63) |
| `r1.sh lg-boot <s>` | yes | It overwrites one file (:898-902) |
| `npt-ctl quic on`; the laptop's `ping -n 100`; redact-check; hashing; the `scp` of the tarball | yes | Each is idempotent, or reads only (npt-lib.sh:11) |
| `r1.sh collect` | yes, but never while a chain or another collect runs | It overwrites its files and the tarball (:802-847); msg-1204:53-54's rule |
| `r1.sh browsers-down <room>` | mostly | `room_down` tolerates a room that is already down; `keep` copies again; `stamps.txt` gets a second `down` line (:788-797) |
| `r1.sh bringup` | **never** once started | A second call is attempt 2 of a counted block (its `alone` room serves -16), with a second C5 and `cpus` (:100-108, :455-527) |
| The trial `r1.sh probe`, and any other block called directly | **never** | Each call is a new attempt (:100-108). For the trial, P2's move would also be lost |
| `r1.sh chain server` / `chain bites` | **never** once its `chain/<name>.chain.log` exists | While it runs, a second call is refused (:920-922). After it ends, a second call re-runs every block not `done`, or `done` but INVALID, as new attempts (:102-104, :849-880). For a block that is `done` and clean, `block_start` dies and `chain_run` writes `stopped` beside `done`, so `chain-status` then prints `stopped` for a finished block (:874-878, :929-932) |
| `r1.sh cert-staging` / `cert-production` | **never** | Each call starts a new ACME order against Let's Encrypt's limits; msg-1204:50: "If one is cut, never run it again" |
| `r1.sh browsers <room>` | **never** | On a room that is up, a second call overwrites the holder and pid files (:284-292). Then `npt-ctl rooms start` deletes the running room's token and hash files (npt-ctl:163-164) before the new npt-super dies on its own existing log path (super main.rs:214-217). The running room is left with no token file, and a stray holder |
| `node smoke.mjs` / `cert14d.mjs` / `fallback.mjs` / `mds36.mjs` against a room already used | **never** | It would join used slots again: a rejoining client, which condition 2 rules out (R1:8-14, :150-152) |
| `r1.sh dist-accept` | never by the script | His typed word only (:903-909) |

**The state that would let a second start resume without a new attempt.** Both sides are needed.
- **RS already holds the truth for what runs there**, with no new code: `results/r1/<block>/attempts`, `bringup/done`
  and `STOP`, `TIMING-INVALID`, `DIST-DIFFERS`, `chain/<b>.running|done|stopped`, `chain/<name>.chain.log|ended`,
  `run/cert-<p>.pid|live` during an order and `cert/<p>.txt` after it, `browsers/stamps.txt` (one `up` and one `down`
  line per room), `run/room-NN.holder` (a room is up while that pid lives: :115-118), `bringup/lg-boot.txt`,
  `state/peers`, `state/cpus`, and `collect/tarball.sha256`.
- **The laptop needs a journal of its own** for what only it knows: each step written as "issued" *before* it is sent,
  then "done" with its result; the laptop-side legs (each browser script, the ping, the redaction, the archive); and
  the delete-by times. It would live in the run's one local results folder. A single-instance lock beside it would
  stop two copies of the script running at once.
- **The resume rule these facts allow:** a step marked "issued" with no "done" is re-issued only if its RS marker
  proves it never started (no `attempts` line, no `chain.log`, no `cert-<p>.pid`, no `up` stamp). Otherwise the script
  polls it, or stops. The script can also ask RS as `npt` whether r1.sh is running (`pgrep -u npt -f r1.sh` needs no
  sudo), before it starts anything.

### P6. PowerShell 5.1 and native programs' stderr (ssh, scp, node, npm), from Microsoft's docs (read 2026-12-07)
Sources, all on learn.microsoft.com, each page's moniker checked:
- about_Preference_Variables, views 5.1 and 7.4;
- about_Automatic_Variables 5.1;
- about_Redirection 5.1 and 7.4;
- Out-File 5.1.

**What the docs say.**
- **5.1 has no `$PSNativeCommandUseErrorActionPreference`.** The 5.1 preference page lists no such variable. On 7.4
  its default is `$false`, and "When `$PSNativeCommandUseErrorActionPreference` is `$true`, native commands with
  non-zero exit codes issue errors according to `$ErrorActionPreference`" (7.4 page). So in 5.1 a non-zero exit code
  never raises an error by itself, whatever `$ErrorActionPreference` says.
- **`Stop` in 5.1:** "When set to **Stop**, it escalates non-terminating errors to script-terminating errors" (5.1
  page, `$ErrorActionPreference`). On native commands the 5.1 page says only: "Many native commands write to `stderr`
  as an alternative stream for additional information. This behavior can cause confusion …"
- **Redirected stderr:** the 7.4 page: "Beginning in PowerShell 7.2, error records redirected from native commands,
  like when using redirection operators (`2>&1`), aren't written to the `$Error` variable and the preference variable
  `$ErrorActionPreference` doesn't affect the redirected output." **The 5.1 pages state no rule for this case.** That
  before 7.2 (so in 5.1) each redirected stderr line becomes an error record that `$ErrorActionPreference = 'Stop'` turns
  into a script-terminating error is inferred from that "Beginning in 7.2" sentence and from memory. It is not written
  in a 5.1 page: to confirm on his laptop with one harmless command, for example `ssh -V 2>&1` under `Stop`.
- **Without `2>&1`:** stderr is not one of PowerShell's streams. It goes to the console, and in 5.1 only the exit code
  reaches the script. "For native commands (executables), `$?` is set to **True** when `$LASTEXITCODE` is 0, and set to
  **False** when `$LASTEXITCODE` is any other value"; "`$LASTEXITCODE` Contains the exit code of the last native
  program or PowerShell script that ran" (about_Automatic_Variables 5.1).
- **Bytes:** "PowerShell doesn't support the redirection of binary data. If you redirect byte-stream data, PowerShell
  treats the data as strings. This redirection results in corrupted data" (about_Redirection 5.1). Only 7.4 changed
  this: "PowerShell preserves the byte-stream data when redirecting the **stdout** stream of a native command to a
  file or when piping byte-stream data to the **stdin** stream of a native command", but not when stderr is merged
  (about_Redirection 7.4, Example 7).
- **Encodings in 5.1:**
  - "`$OutputEncoding` … Determines the character encoding method that PowerShell uses when piping data into native
    applications … **Default**: ASCIIEncoding object" (5.1 page; 7.4's is UTF8Encoding).
  - `>` is "functionally equivalent to piping to `Out-File` with no extra parameters" (about_Redirection 5.1), and
    Out-File 5.1's `-Encoding`: "The default value is `unicode`" (UTF-16, little-endian). So in 5.1 a `>` file is
    UTF-16, as PROMPT:126 already assumed ("not `>`, which writes UTF-16").
  - The 5.1 about_Redirection page's own Notes say "the redirection operators use `UTF8NoBOM` encoding". That
    contradicts its Out-File page; it reads as a 7.x sentence left in the 5.1 view. Trust the cmdlet's own parameter
    default, and say `-Encoding` every time.

**The safe pattern for 5.1 these facts allow** (the plan picks the form).
1. `$ErrorActionPreference = 'Stop'` for cmdlets only. Call each native program with `&` and **no stderr redirection
   into PowerShell** (no `2>&1`, no `2>`), so its stderr goes to the console and cannot throw.
2. Read `$LASTEXITCODE` on the very next line into a variable, and `throw` unless it is the one expected value. Never
   test `$?` after a redirected native call.
3. For stderr that must be kept, let the program write it itself (`ssh -E <file>` logs to a file, from memory of
   OpenSSH's manual, to verify; node and npm as their own scripts write it). Or run the call through `Start-Process -NoNewWindow -Wait -PassThru
   -RedirectStandardError <file>` and read `.ExitCode` (how Start-Process encodes those files is not checked: to verify).
4. Never pipe one native program into another (PROMPT:61-63's `ssh … cat … | ssh …` would pass through 5.1's strings
   and ASCII `$OutputEncoding`). Capture into a variable, check it against a fixed pattern (G11), then hand it on.
   Never pipe or redirect binary: the tarball travels by `scp` straight to a file (T1).
5. Write every file with `Out-File -Encoding utf8` (or `Set-Content -Encoding UTF8`), never `>`. 5.1's `utf8` writes a
   BOM; whether the container's `sha256sum -c` and redact-check read a BOM cleanly is to check (Q5).
6. Under PowerShell 7.4 or later, the same script would meet `$PSNativeCommandUseErrorActionPreference` and the 7.2
   stderr rule. So the script must check `$PSVersionTable.PSVersion` and refuse any host it was not tested on.

### P7. Everything the script would read or run on his laptop, against the open High
**The High** (security-auto-mode.md:327-353): between Fri 21:46:40Z and the end of Stop B (Sat 01:03Z), a saved
`PowerShell(git *)` allow let any `git` command run unasked. "Only the transcript can rule out a program run through
git (`git -c core.fsmonitor=<program> …`)", which would have run with his rights. It stays open until the transcript
look. So what matters for each item is: was it made or changed in that window, could his rights change it, and does a
check exist that would catch a change.

**When things were made** (from his paste and Stop B's order):
- Before the window: Stop B's steps 1-2 made the run worktree `.gate\npt-run`, the copies in `~\npt-operator` and
  `vms.txt` (msg-1204:164-169); step 4's allow was written at 21:46:40Z (history.md:9429).
- Inside the window: step 8's drivers and `browsers.json` (after step 4's push at 21:48:03Z: security-auto-mode.md:338),
  Node v22.23.5 (installed by him at the start of the 00:21Z paste: history.md:8732), `npm ci` (:9046), and the old
  key `npt_operator` (:8826-8833).

| Item | Read or run | Q1 (c) | Q1 (a) | Made in the window? | A check that exists, or could |
|---|---|---|---|---|---|
| The script file (wherever he saves it) | run by powershell.exe | yes | yes | no (new) | `Get-FileHash` against READY's SHA-256 (Q6) |
| `powershell.exe` 5.1 (System32) | host | yes | yes | no | system-owned; his user profile kept out by `-NoProfile`. His user module folder (Documents\WindowsPowerShell\Modules) could hold a module whose command shadows a built-in name: calling module-qualified names (`Microsoft.PowerShell.Utility\Get-FileHash`) would close that (precedence not checked: to verify) |
| His user environment (HKCU\Environment): PATH, `NODE_OPTIONS`, proxy variables, `PSModulePath` | read by every child process | yes | yes | writable by his rights | none today. The script can start every child with an explicit environment: a fixed PATH of System32, System32\OpenSSH and Node's folder; no `NODE_OPTIONS`; no proxies |
| OpenSSH client: `ssh.exe`, `scp.exe`, `ssh-keyscan.exe`, `ssh-keygen.exe` (System32\OpenSSH), plus `ssh-add.exe` and the ssh-agent service if Q3 keeps a passphrase | run | yes | yes | no (Windows) | System-owned, if called by full path. Git for Windows ships its own `ssh.exe`, which a PATH lookup can find first (from memory: to verify on his laptop with `where.exe ssh`). The frozen browser scripts call `ssh` by name (lib.mjs:28), so under Q1 (a) PATH decides which ssh runs |
| `curl.exe`, `ping.exe`, `whoami.exe` (System32); the NetSecurity and NetTCPIP cmdlets | run | yes (curl: B6's DoH read only) | yes (plus crt.sh, Cert Spotter, the ACME directory, DoH TXT, C6) | no | System-owned. curl.exe trusts Windows' certificate store, and a root added to his user store would let a man in the middle answer those reads (from memory, to verify). Under Q1 (c) only B6 depends on it |
| `node.exe` (Program Files\nodejs, v22.23.5) | runs redact-check | yes | yes (also the browser scripts) | **yes** (installed by him in the window) | admin-owned. Its SHA-256 can be compared with nodejs.org's published `SHASUMS256.txt` for v22.23.5. Whether the MSI installs the same `node.exe` as `win-x64/node.exe` is not checked: to verify |
| `redact-check.mjs`, the frozen copy (`.gate\npt-run\…\ops\operator\` or `~\npt-operator\`) | run by node | yes | yes | copied before; changeable after | its SHA-256 equals the frozen blob 2609bc87… (security-auto-mode.md:402-405). It imports only Node's own modules (redact-check.mjs:22-26), so nothing planted beside it is loaded, if `NODE_OPTIONS` is cleared |
| `~\npt-operator\vms.txt` | read | yes | yes | before; changeable | RS's line against the public DoH `A` record (B6). LG's address has no public source: he could confirm it in the console, or the script prints it for him at creation |
| `.gate\npt-run` (the worktree at d17acc97): `rs.yaml`, `lg.yaml`, `sudoers.d/npt-lg` (B10, B11) | read (compare only) | yes | yes | before; changeable | A4's hash list against d17acc97's blobs |
| `.gate\npt-run\…\ops\browser\`: smoke, cert14d, fallback, mds36, lib, config, `package*.json` | run by node | **no** | yes | before; changeable | A4's hash list |
| `.gate\npt-run\…\ops\browser\node_modules\` (167 packages, WebdriverIO and its tree) | run by node (imported) | **no** | yes | **yes** (`npm ci` in the window: history.md:9046) | **none recorded.** The lock's integrity hashes cover the downloaded tarballs, not the installed files. Options: a fresh `npm ci` into a new folder, or acceptance (Q6) |
| `npm` (Node's own copy) and its config (`%USERPROFILE%\.npmrc`, Node's global `npmrc`, the cache under `%LOCALAPPDATA%\npm-cache`) | run (`npm audit`, A14) | **no** | yes | node's install yes; config writable | A16's `.npmrc` check covers only the files it names |
| `~\npt-operator\browsers.json` | read (the browser and driver paths, the driver SHA-256s) | **no** | yes | **yes** (Stop B step 8) | **none independent:** `verifyDriver` checks each driver against this same file (config.mjs:191-197). A program that changed both would pass. Only partial hashes are in the repository (msedgedriver `9f6afcbf…8f41`, geckodriver `e95b4eac…020d`: history.md:8746-8747); the full ones are only in that file and the Stop B record on his laptop |
| chromedriver, msedgedriver, geckodriver (`…\drivers\…`, history.md:8778) | run | **no** | yes | **yes** | as above; the loopback read (W13) catches a listen, not a changed binary |
| Chrome, Edge, Firefox (paths in browsers.json) | run | **no** | yes | installed in or before; auto-updating | where they sit decides who can write them (Program Files: admin; a per-user Chrome: his rights). Not known from the repository |
| `%TEMP%` (WebDriver's fresh profiles), `.gate\npt-browser\{records,logs,cache}` | written, then read | no | yes | n/a | written fresh each run |
| `.gate\npt-run-ssh\config` and its `known_hosts` | written by the script, then read by ssh (and by the browser scripts under Q1 (a)) | yes | yes | made in the window (Stop B step 7) | the script rewrites both from nothing at each start |
| The throwaway key (`~\.ssh\` or the run folder) | read by ssh only | yes | yes | no (new) | made at the run (Q3) |
| The old key `~\.ssh\npt_operator` | not used | no | no | **yes** | moot for the run; its `.pub` still sits in Hetzner (G14) |
| A Cloudflare API token | read | no | only if Q1 (a) takes a token | no (new) | a new secret, kept out of the results by redact-check's pattern (redact-check.mjs:45-53) |
| The results folder, `.gate\npt-results-raw\` | written | yes | yes | n/a | its own checksums (Q5) |
| The clone itself, its `.git`, `.gate\npt-results` | not read, not run | no | no | the clone yes | the script never runs git, so git's hooks and config never fire (his words) |

**What this shows:** under Q1 (c) the High attaches only to:
- `node.exe` (checkable against nodejs.org);
- the redact-check copy (checked);
- `vms.txt`, the frozen yaml files (checked);
- his user environment (cleared by the script);
- curl.exe's trust store (one DoH read).

Under Q1 (a) it attaches as well to the four items with no independent check, all made inside the window:
`node_modules`, `browsers.json`, the three drivers and npm's config.

### P8. What Q1 (c) would make moot in the first pass (each to name to his Advisor as dropped, with why)
- **The certificate block:** C1-C8.
- **The browser legs:** W1-W15, except W9's laptop ping, which needs only fw-lg's ICMP rule.
- **The laptop-browser checks:** A6 (driver versions), A14 (npm audit), A16 (npm config), W13 (driver hash and dry
  start). Also B17's dist check loses its effect, because no page is ever served, but it stays a named start check.
- **What stays:** every bring-up and server-chain row, and T1-T13.
- **What moves rather than goes:** the browser rooms' production chain, and so Q1 itself, moves to R8 with Brave (P3).

## Inventory, third pass
Third pass, 2026-12-07, against the plan's rev 1 (commit 6a6714c, above the inventory). Read-only, no pick of its own.
D1 (a) throughout: no certificate and no browser legs in R1.

### T1. The 14 open rows under rev 1's picks
| Row | What it was | Under rev 1 (D1 (a), Q3 (a), Q4 (a), Q7, Q8 (a)) |
|---|---|---|
| A6 | browser against driver major versions; a prompted driver re-download | **moot (dropped)**: no browser or driver runs under D1 (a) |
| A11 | ssh-agent running, the operator key listed | **dropped**: rev 1's key is a plain throwaway file with no passphrase, so no agent. The security-auditor rules on the passphrase (rev 1, Q3) |
| B7 | RS's host key against the console | **his step** (Q3 (a)): the script scans and prints the fingerprint in groups of four; he types its last group; the script pins it under `npt-rs`. The 15-minute "no fingerprint, no SSH" rule stays |
| B16 | `alone` 0 | **a stop** (rev 1's Q7: his 29 November words). The frozen go-on path (probe, calibrate, starts, S14) is not run, and that loss is named |
| B17 | dist DIFFERS, which wanted his typed `dist-accept` | **a stop** (rev 1's Q7). Under D1 (a) no page is ever served, so the stop guards a list check whose harm cannot arise in R1 |
| B18 | the trial | **kept as a script step** (Q4 (a)): one direct `r1.sh probe` after bring-up, at least 35 minutes before LG's delete-by; its files moved on RS to a folder **outside `results/r1`** (T3, "Where the trial's files go"); `attempts` left, so the counted probe is `-a2` (P2) |
| C3 | the staging order and his TXT add | **dropped** (D1 (a): no order) |
| C4 | his TXT delete and the DoH absence read | **dropped** (D1 (a)) |
| C5 | the production order, `shortlived`, the ledger line | **dropped** (D1 (a)) |
| W4 | Brave's smoke on the PC | **dropped** (D1 (a)); feeds no kept mark part (P3); "Brave … move[s] to R8" (rev 1, D1 (a)) |
| W6 | Brave's one cert-14d attempt | **dropped**, the same |
| W8 | Brave's one fallback attempt | **dropped**, the same |
| G6 | the passphrase as "the wall that holds either way" (rules:40-41) | **dropped**, as A11: the security-auditor's ruling decides whether it stands |
| G15 | his address changes mid-run | **a stop** ("any step that cannot run", rev 1's Q7): the laptop sees SSH time out; the chains already started on RS run on |

### T2. Everything dropped, for his Advisor (row, what is lost, why)
**(i) Dropped by his own words.** In his order: "No rehearsal, no auto-mode key (P1), no settings, hash or restart
checks, and no Claude session on my laptop for this test", and of the script: "never runs git and never pushes"
(history.md:9453). Each row below guarded a Claude session or a push; with neither, nothing is left for it to guard.

| Row | What is lost | Why |
|---|---|---|
| A1 | the check that the laptop session ran Opus 5.5 at `xhigh` | no session |
| A2 | the hash of the operator settings file and of main's `CLAUDE.md`/`.claude`, and the four guard attempts on a change | no session, no settings file; LIFT-HOLD ended the hold it served |
| A3 | the check that the clone holds no saved "don't ask again" file | no session to read it |
| A8 | the check that Claude Code is ≥ 2.1.257 | no session |
| A9 (as a rule) | "run nothing while he is away" | his words invert it: the script runs while he is away. The RS side stays: chains still run detached |
| A12 | "On branch main" and the saved-answer check | no session, no git |
| A13 | the three prompting `git -C` tests, `status --porcelain`, `remote -v`, the managed-settings paths, the three `git config` lists, the two record lines | no session, no git. `--porcelain`'s intent stays as A4's hash list; `core.sshCommand`'s intent stays as `ssh -F` |
| A15 | the `Push-Location` probe of a session's prompting | no session (`node --version` is still read) |
| G2 | the session's start command | no session |
| G3 | Manual mode, never "Yes, and don't ask again" | no session |
| G5 | every ask, deny and allow rule in the operator settings, the read block outside the working folders, and the four guard attempts | no session. Their intent (no push, no gh, no web but fixed reads, no key file read) is kept by what the script holds, checked by reading it, not at run time |
| G9 (as a rule) | "read the judge's summaries, never raw logs" | no reader on the laptop; the raw tarball still stays out of the results file |
| G12 | a fix during a run, by moving the laptop's worktree | his words "Your run copy stays pinned as it is": a fix is a new commit, review and run |
| G13 | the laptop's git author address | no git |
| T5 | the hooks-path check before the push | no push |
| T6 | the push to `claude/npt-results` itself | no push; the results file he drops into the chat replaces it |

**(ii) Moved to the main session (not lost).**
- H5: S14's model side, run in the container on the copied `s14/`.
- W9's `person` event for PM-0006-12: written from his reading in chat.

**(iii) Partial drops inside kept rows.**
| Row | The part dropped | Why |
|---|---|---|
| A4 | the run worktree's `CLAUDE.md`/`.claude` equal to main's | no session loads them; the frozen files' own hashes stay |
| A7 | the pre-push hook and `core.hooksPath` | no push; redact-check's own hash stays |
| T4 | the hook's refusal of any branch but `claude/npt-results` | no push; redact-check on the whole results folder stays |
| B12 | the wording rule "no `Get-Content` of `.ssh`" | a guard on a session's command text; the laptop still never opens a private key (G8) |
| B14 | the 30-minute warnings before each delete-by | no one to hear them; replaced by one return time the script prints at its start, and the script finishing before it |
| W2 | the deny on `node .gate\…` | a guard on a session (and moot under D1 (a): no browser script runs) |
| W12 | watching for a Windows Firewall dialog | he is away; replaced by reading the listen sockets directly (and moot under D1 (a)) |

**(iv) Dropped by D1 (a): no certificate and no browser legs in R1** (P8).
| Row | What is lost | Why (and where it goes) |
|---|---|---|
| C1 | the certificate ledger reads (crt.sh, Cert Spotter) and the rate-limit count | no order. To R8 |
| C2 | Let's Encrypt's agreement for R1, and the run-time check of its version | no order. To R8, with his agreement then |
| C3, C4, C5 | the staging and production orders, his TXT steps, the absence read, the `shortlived` ledger line | no order. To R8 |
| C6 | the HTTPS cross-check of RS's host key against the line the page host publishes | no page host without the production certificate (rs.yaml:228-232). B7's console compare is RS's only host-key proof |
| C7 | the record of both ACME directories' profile lists | no order. To R8 |
| C8 | the provider-failure paths of an order | no order |
| W1, W3, W5, W7, W10, W11, W14, W15 | the laptop's rough readings: smoke on both transports (-14, -56 item 2), cert-14d (PM-0006-25), fallback (-29), -36's 10 minutes on the EU path, and their rules | no page host. All read NOT-RUN in R1 with or without them (P3); R8 holds the judged legs (his LAPTOP (b), history.md:7602); R8 has no date |
| W4, W6, W8 | Brave on the PC: two smoke legs, one cert-14d and one fallback attempt, his "· Playing" read and Brave's version | no page host; no kept mark part names Brave (P3). To R8, by rev 1's words |
| W9 (PC half) | the PC's 100 echoes for PM-0006-12's MP part | not the certificate: the ping needs only fw-lg's ICMP rule. It needs him at the PC during the run, in a sitting past his 15 minutes (Q2), so rev 1 drops it with Brave. **No planned run holds the MP part** (P3); the laptop half stays |
| W2, W12, W13 (rest), T8 | how browser scripts are called; the listen watch during legs; the drivers' hash check and dry start; deleting Brave's link files | no browser script runs |
| A6 | the browser-against-driver version check | no browser runs |
| A14 | the npm audit against the security-auditor's four items | node_modules is not loaded |
| A16 | the `.npmrc` and no-install checks | npm is not run |
| B17 (its effect) | the guard that no page is served from a dist that differs | no page is served at all. It stays as a named start check that stops |

**(v) Dropped by rev 1's other picks.**
| Row | What is lost | Why |
|---|---|---|
| A11, G6 | the key's passphrase in ssh-agent, which rules.md called "the wall that holds either way" | it guarded against a Claude session reading the key file. The throwaway key reaches two machines for at most 4 hours and leaves Hetzner at teardown; malware with his rights could use it either way. The security-auditor rules (rev 1, Q3) |
| B16's go-on path | under `alone` 0, the frozen plan still ran the probe, calibrate, starts and S14 (NC-R2-5) | rev 1 stops on `alone` 0 (his 29 November words, history.md:8405), so those blocks are not run that day |
| H4's S14 same-day re-run (a consequence, not a check) | a VOID or INVALID S14 re-run the same day | r1.sh decides from RS's boot (r1.sh:742-747); with the trial, S14 likely ends after T0 + 2:34, so the re-run likely moves to R2's RS [R6] |

### T3. The container test: can the trial, the move, the counted `-a2` probe and collect be run here?
**Yes: a test already runs r1.sh's real probe block in this container's way.**
- **The test:** spikes/netcode-proof/ops/tests/r1sh.test.mjs, "3.1 NC-R2-1: the probe block waits for LG's end …"
  (:716-733).
- **How it runs:** check.mjs's ops step runs `node --test ops/**/*.test.mjs` from the spike folder (check.mjs:2691-2703).
  Its `r1bash` cuts each named function from r1.sh's own text (`fn`: :16-20) and runs it in bash after r1.sh's
  `readonly` constants and the real npt-lib.sh, with the VM's state in a temporary folder (`prep` :30-36, `r1bash`
  :38-53).
- **What is stubbed:** in that test, the real `probe`, `keep`, `lg_keep` and `save_log` run; `room_up`, `room_down`,
  `lg`, `logq`, `setting`, `room_settings`, `load_settings`, `probe_presence`, `stat_cpu` and `sleep` are stubs
  (:719-725).
- **Beside it:** "item 4" runs the real `room_settings 02 probe` and the real `probe_presence` on fixture leg logs
  (:81-180). "2.11" runs `block_start` twice and shows `ATT` = `-a2` with the settings' run and log `-a2`, for `starts`
  (:509-524). "3.8" shows LG's copies as `load-03-a2.*` (:757-766).
- **The real binary:** its probe mode runs on loopback in crates/server/tests/binary.rs:420 (cargo test); `leg_log`
  is tested on arbitrary paths (crates/server/src/probe_tests.rs:61-66); exit 2 on an existing log is tested
  (binary.rs:183-214).
- **What no test does:** run the real npt-judge on a probe tree. r1sh.test.mjs's judge is a stand-in that only parses
  JSON (`JUDGE_STUB`: :457-470). `NPT_R1_TREE` keeps an S30 tree "for the main session's npt-judge run" (:737-745).

**The real sequence, as a new test outside the pin** (for example under spikes/netcode-proof-run/tests/). It reads the
frozen r1.sh, npt-lib.sh and marks.json at their pinned paths, changes none of them, and uses the same cut-and-stub
method:
1. **The trial.** A bash run of the real `block_start probe` then `probe`. A stub `room_up` writes fixture logs under
   the names the real `room_settings` put in the settings file: `room-02.jsonl`, `super-02.jsonl` with `room_start` and
   `room_exit`, and `room-02-<leg>.jsonl` by the leg rule. Result: `attempts` holds 1 line, the run is `R1-probe-02`,
   and the copies sit in `results/r1/probe/`.
2. **The script's move.** Everything in `results/r1/probe/` except `attempts` goes to a `trial/` folder beside
   `results/r1`, as the script will do on RS as `npt`.
3. **The counted probe**, in a new bash run, like the new SSH call on the day. The real `block_start` reads the
   1-line `attempts`, so `n` = 2 and `ATT` = `-a2` (r1.sh:106-108). The real `room_settings` writes run
   `R1-probe-02-a2` and log `…/room-02-a2.jsonl` (:263, :267), as test 2.11 already shows for `starts`. The real
   `keep` then copies `room-02-a2*.jsonl`, and `probe_presence` reads `02-a2` (:591-592). The stub `room_up` keeps the
   trial's originals in its stand-in rooms folder; on RS they stay in `/var/lib/npt/rooms` and are never deleted.
4. **The real `collect`**, with `BIN` pointing to the real npt-judge, built from crates/judge at d17acc97 (in a `.gate`
   worktree), and `--marks` the frozen marks.json. The checks:
   - `results/r1/probe/` holds only `-a2` logs, and `attempts` holds 2 lines;
   - collect's judge call reads only `R` (r1.sh:808, :813), so neither `trial/` nor the rooms folder is read;
   - the tarball holds only `R` (:845);
   - the frozen judge reads the lone `R1-probe-02-a2` tree and exits clean. Its verdict on the fixture's numbers does
     not matter; its grouping by run name does (eval.rs:36-75).

**What it cannot show:** the real wrappers and binaries on a VM, where the `-a2` names meet `sudo npt-ctl rooms start`,
systemd-run, setpriv, npt-super's live log and LG's npt-load. Those are covered only by name patterns: npt-ctl's check
admits `-a2` (npt-lib.sh:215-221); the probe's leg rule works on any path (probe_tests.rs:61-66). The day's counted
probe is still the first real run of that path.

**Can it run here: the method can; the test has not been run, and two preconditions bear on it.**
- **Tools:** this container has bash 5.2.21, python3 3.13.18, node v22.23.5 and a Rust toolchain (1.99.1). No npt-judge
  is built under `.gate`. My one `cargo --version` call in the last pass started a rustup channel sync outside the
  repository; nothing was built.
- **The frozen files can be read in place:** `git diff --stat d17acc97 HEAD -- spikes/netcode-proof` is empty, so this
  checkout's spike is the pinned copy. Building the judge still needs a target folder under `.gate`.
- **No probe-leg log that the real judge accepts exists in the repository.** No tracked file holds a
  `"process":"probe"` header, and the judge's fixtures have no probe legs; `pm-0001-30` only shares the prefix. The leg
  logs that r1sh.test.mjs builds were made for `probe_presence`'s Python read. The real judge's read is strict, so they
  may fail it (unknown). The test must make its legs: from the real npt-server in probe mode on loopback (as
  binary.rs:420 and probe_tests.rs:222 already do), or by hand, checked against the judge's reader. That is real work
  and an open unknown.
- **So, plainly:** that r1.sh starts the counted probe as `-a2`, and that collect leaves the trial out, are shown here
  by reading the code (and, for `-a2`, by test 2.11 on `starts`), not by a run. The sequence test is buildable, but not
  built.

**Where the trial's files go, stated once.** On RS they must sit **outside `results/r1`**, for example
`/var/lib/npt/results/trial/` (`npt` owns `/var/lib/npt/results`: rs.yaml:167). Collect judges every folder in `R`
(r1.sh:808-814), and the tarball takes all of `R` (:845). This corrects rev 1's "the results folder's trial/" and T1's
first B18 wording, if either is read as inside `results/r1`. Two consequences:
- The trial's raw `.jsonl` logs are in **no tarball**, so they stay on RS and die with it unless the script copies
  them separately.
- Which trial files may enter the results file he drops is **open**. His RESULTS-PUSH (b) says "Only numbers leave the
  server and the push stays summaries" (history.md:8073). `presence.txt` and `exit.txt` are numbers; the raw leg logs
  are not.

**Q4 re-weighed with that in mind.**
- (a) is testable on everything but the real binaries on a VM.
- (b), a trial room outside r1.sh, would need new settings-writing code, testable the same way, and would still prove
  less: no LG, no probe legs.
- (c), the gate checks alone, needs no test and proves the least.
- **So Q4 (a) still stands**, on reading the code. The container test in rev 1's Evidence should run this exact
  sequence with the real judge, which first needs probe-leg logs the real judge accepts (above).

### T4. Each never-re-issue step: detached or foreground, and what RS shows
| Step | How r1.sh starts it | RS's markers, in the order written | What a second start reads |
|---|---|---|---|
| `bringup` | **foreground**, in the SSH call's own process: the dispatch runs `block_start bringup`, then `bringup` (r1.sh:883, :885); nothing in it detaches. Only room 00's holder and npt-ctl are `setsid` children (:289-291) | `results/r1/bringup/attempts` first (`block_start`: :106-107); then `facts.txt`, `sudo-l.txt`, `sudo-exact.txt`, `c5-lg.txt`, `c5-rs.txt`, and `c5.txt` or `STOP` (:462-500); `dist.txt`, maybe `DIST-DIFFERS` (:150-155); `cpus.txt` (:503); room 00's logs and `alone-stat.txt` (:505-512); `alone.txt`, or `TIMING-INVALID` and `alone-tasks.txt` (:513-525); `done` last (:526) | no `attempts`: never started, so it may start. `attempts` but neither `done` nor `STOP`: started, outcome unknown, so refuse and name it (the block's EXIT trap brings room 00 down if bash reached its exit: :93-99, :109). `done` or `STOP`: finished; read its files |
| A block called directly: the trial's `r1.sh probe` | **foreground** (:883, :891) | `results/r1/probe/attempts` (one line per start: :106-107); `run/room-02.holder` while the room is up (:290, cleared at :315); `exit.txt` (:586); `presence.txt` (:592), maybe `INVALID-presence.txt` (:593); after the script's move, the `trial/` folder | no `attempts`: may start. `attempts` without `presence.txt`, or a live holder pid: started, unknown, so refuse. `presence.txt`: finished, so the move comes next. `trial/` present: moved, so the counted chain comes next |
| A block inside a chain (headers, the counted probe, calibrate, starts, ds-selftest, s14, bites) | **detached**, as `bash "$SELF" "$b" > chain/<b>.log` under the chain's own detached process (:873-878) | `chain/<b>.running` (:873), then `chain/<b>.done` or `.stopped` (:875-877); `.stopped` also comes from STOP, the deadline, `busy` or `alone` 0 (:857, :862, :870); the block's own `<b>/attempts` | read through the chain's markers below; never started by hand |
| `chain server`, `chain bites` | **detached**: `setsid nohup bash "$SELF" chain-run <name> < /dev/null > "$R/chain/<name>.chain.log" 2>&1 &`, and the SSH call returns at once (:924-925) | `chain/<name>.ended` removed first (:923); `chain/<name>.chain.log` made by the start's own redirection (:924); the per-block markers; `chain/<name>.ended` written by the chain's EXIT trap (:854) | no `chain.log`: never started, so it may start. `chain.log` but no `ended`: running, so poll `chain-status` (:928-935); r1.sh itself refuses a second start then (:920-922). `ended`: finished; never re-issue (P5) |
| `collect` | **foreground** (:913, :802-847). msg-1204:51-53 had the operator start it detached (`setsid nohup`, output to a file outside `results/r1`); r1.sh does not do that itself | `collect/` made and `judge.txt` emptied first (:804-805); `C1.txt` (:807); `verdicts.json`, or `split.txt` with `verdicts-<b>.json` (:808-815); `lg-cpu.txt` (:819); `/var/lib/npt/results/r1.tar.gz`, then `collect/tarball.sha256` last (:845-846) | re-runnable (P5), but never while a chain or another collect runs. `judge.txt` newer than `tarball.sha256`, or no `tarball.sha256`: running or cut, so check for a live process before rerunning. `tarball.sha256` newest: finished |

**The rule these markers allow has three states, not two.**
- **No trace on RS:** never started, so it may start.
- **An end marker:** finished, so it is skipped and its files are read.
- **A trace with no end marker and no live process:** the start was made and its outcome is unknown. This must
  **refuse**, because a re-issue is a new counted attempt (r1.sh:106-108), and the script names it for him.

"Refuse only when RS shows no trace" would get this backwards. A second start runs a step only when RS shows no trace
of it, and refuses on a trace without an end.

**A check that needs no new code.** `pgrep -u npt -f 'r1.sh (bringup|probe|chain-run|collect)'` runs as `npt` with no
sudo. It tells "still running" from "died" for the foreground steps. A foreground step can also be started detached by
the caller instead of by r1.sh: `setsid nohup bash … r1.sh bringup < /dev/null > /var/lib/npt/results/<step>.out 2>&1 &`,
as msg-1204:51-53 did for collect. The output file outside `results/r1` then holds its stdout for the laptop to read, and
a dropped connection can no longer reach it.

### T5. -56's item 2 in R1 under D1 (a): NOT-RUN, as a fact
- **No record writer exists at d17acc97, nor anywhere else in this branch's code.** At HEAD, outside the spike,
  `record_item` appears only in `.checkpoints/` notes and scratch (marks-draft.jsonl, series-draft.md,
  scratch-te/b6.py, names.json and registry.py, and this file), none of them a run's writer.
  - A grep of all of spikes/netcode-proof for `record_item` finds only the series' row in marks/SERIES.md:188, which
    names npt-lab as its writer, and marks.json's three checks and notes (:11000-11030).
  - crates/lab has no record step: its only "record" items are the scenario recording option (scenario.rs:2229,
    :872-884) and C62H-BOUND's link record (:29, :214), neither of which writes `record_item`.
  - marks.json's notes describe a step still to build: "The record step reads each item once and writes one
    `record_item` event per item … (2) each browser's negotiated draft and its behaviour with UDP blocked …"
    (marks.json:11030).
- **What the judge does without one.**
  - -56 has one part, "the record", selecting `params.suite` = `record`, minimum 1 (marks.json, -56 parts).
  - Nothing in R1 writes such a log: not r1.sh, not the wrappers, and not the browser scripts, whose suites are smoke,
    cert-14d, fallback and mds (config.mjs:62).
  - So that part has 0 valid runs against a minimum of 1 and reads NOT-RUN (crates/judge/src/eval.rs:1509-1516). A
    NOT-RUN part makes the mark NOT-RUN, ahead of any MOVED piece (:1912-1916; the moved 10-item check cannot lift it).
  - The checks on item values ("every kept item read once and written (4 items)", "every item has a number or a
    value": marks.json:11007-11021) are read only over a record log's events. With no record log they are never
    evaluated, so they cannot read FAIL.
- **So in R1 under D1 (a), -56 reads NOT-RUN, and so does its item 2.** The same holds with the browser legs: D1 (a)
  changes nothing here. replan-marks.md:80 keeps -56 for "every kept run", and F11 (:128-129) moves items 5-10.
- **Correction:** rev 1's "may read FAIL if no run fills it (npt-lab's record writer is unread)" (D1 (a), Lost and
  named) and P3's line should read: "NOT-RUN in R1; a FAIL could arise only once a record writer is built and writes
  item 2 with no value". Who builds that writer is not settled in the files read: marks.json says the record step is
  npt-lab's (SERIES.md:188), and the card's MOVED unit is the judge's (replan.md:20).

### T6. PowerShell 5.1's passing of quotes to native programs, and ssh's remote commands (Microsoft's docs, read 2026-12-07)
Sources: about_Parsing in the 5.1 and 7.4 views; about_Preference_Variables 7.4, `$PSNativeCommandArgumentPassing`.

**What the docs say.**
- **5.1:** "When running native commands from PowerShell, the arguments are first parsed by PowerShell. The parsed
  arguments are then joined into a single string with each parameter separated by a space." And: "Normally,
  PowerShell's command line parsing removes the quote character you provided … This string is then assigned to the
  **Arguments** property of a `ProcessStartInfo` object. Quotes within the string must be escaped using extra quotes or
  backslash (`\`) characters." "The backslash (`\`) character isn't recognized as an escape character by PowerShell.
  It's the escape character used by the underlying API" (about_Parsing 5.1).
  So 5.1 does not escape a double quote inside an argument: the program's own command-line split sees it raw.
- **7.3 and later:** "PowerShell 7.3 changed the way the command line is parsed for native commands … The new behavior
  is a **breaking change** from the Windows PowerShell 5.1 behavior". With `$PSNativeCommandArgumentPassing` at
  `Windows` (the default on Windows) or `Standard`:
  - "Literal or expandable strings with embedded quotes the quotes are now preserved" (`'a" "b'` arrives as `a" "b`);
  - "Empty strings as arguments are now preserved".
  `Windows` mode keeps the old `Legacy` passing only for cmd.exe, cscript.exe, wscript.exe (the preference page adds
  find.exe and sqlcmd.exe) and for .bat, .cmd, .js, .vbs and .wsf files (about_Parsing 7.4; about_Preference_Variables
  7.4). That empty-string arguments are dropped in 5.1 is inferred from "now preserved"; the 5.1 page does not say it.
- **The way out the docs name:** "Use the stop-parsing token (`--%`) or the `Start-Process` cmdlet to avoid the native
  argument passing when needed". `--%` passes the rest of the line literally, expands only `%NAME%` variables, and lasts
  only to the line's end or a pipe (about_Parsing 5.1 and 7.4).

**What this means for ssh (two parsings, the second from memory of OpenSSH, to verify).**
1. ssh.exe splits its own Windows command line into words.
2. ssh then joins every word after the host, with spaces, into one remote command, which `npt`'s login shell (bash) on
   RS parses again.
So a remote command survives only if its quotes get through step 1 unchanged.

**What breaks, and what does not.**
- **Breaks in 5.1:** a remote command that must itself contain a double quote, such as `bash -c "…"` inside the remote
  command, or a `printf "%s"`. 5.1 passes the inner `"` unescaped, so ssh.exe's split eats or regroups it, and bash on
  RS sees different words.
- **Breaks in 5.1:** an empty argument (it disappears).
- **Breaks in 5.1, for local paths too:** `-F <config>`, `-i <key>`, scp's local target and node's script path go
  through the same split. A path with a space (his Windows user folder's name could hold one) is safe only as one
  quoted word. A path ending in a backslash right before the closing quote turns that quote into a literal (the C
  runtime's rule, from memory, to verify). So the script passes full paths with no trailing backslash.
- **Breaks the other way:** the same script run under PowerShell 7.3 or later. Hand-escaping (`\"`) written for 5.1 is
  escaped a second time there, because "the quotes are now preserved".
- **Survives:** PROMPT-R1's forms whose only quotes inside the remote command are single quotes, for example
  msg-1204:75-76's `ssh -F … npt-rs "printf '%s\n' '<LG address> <key type> <key>' >> .ssh/known_hosts"`. The outer
  double quotes are PowerShell's and are removed; the argument has spaces, so it is passed as one quoted word, and
  single quotes mean nothing to the Windows split.

**The safe pattern these facts allow** (the plan picks the form).
- Every remote command comes from a fixed table in the script and holds **no double quote and no backslash**. Quoting
  for the remote shell uses single quotes only.
- Any value put into a command (an IPv4, an NN, a block name, an epoch) is first checked against a strict pattern, as
  r1.sh's own `npt_valid_*` and npt-ctl's do (npt-lib.sh), so no value can carry a quote, a space or a shell character
  (G11).
- Each command goes to ssh.exe as one PowerShell argument, written as a single-quoted PowerShell literal or built with
  `-f` after the checks, so PowerShell expands nothing in it. No empty argument is ever passed.
- The script checks `$PSVersionTable.PSVersion` and runs only on the 5.1 it was tested on (as P6), because 7.3 changes
  this passing.
- The preflight can prove the passing on his machine before any VM: pass the same command strings to
  `node.exe -e 'console.log(JSON.stringify(process.argv.slice(1)))'` and compare what arrives with what was meant. Whether node's split of the Windows command
  line matches ssh.exe's is from memory, to verify.

## Draft: run's steps in order (fourth pass)
A draft for the plan, rev 2 (b3c4c5c), under D1 (a): no certificate and no browser legs. Read-only research, no code.
Cites are at d17acc97 unless named. Time limits marked "the script's own" have no frozen source; they are proposals,
and the reviewers set them.

**How every remote call is sent.** `C:\Windows\System32\OpenSSH\ssh.exe -F <run folder>\ssh_config npt-rs '<command>'`,
with the command as one single-quoted PowerShell literal (a quote inside it is doubled, `''`, which PowerShell passes
as one `'`). The `ssh_config` has `npt-rs` (the kept address, user `npt`, the throwaway key, `IdentitiesOnly yes`,
`ForwardAgent no`, `HostKeyAlias npt-rs`, the run's own `UserKnownHostsFile` and `GlobalKnownHostsFile`,
`StrictHostKeyChecking yes`, `BatchMode yes`, `ConnectTimeout 10` on the pattern of r1.sh's own `lg` call,
r1.sh:72-73) and `npt-lg` (the same with `ProxyJump npt-rs`, `HostKeyAlias npt-lg`).
- **The values put into commands:** `<RS>` and `<LG>` from vms.txt, each checked as a plain IPv4 (npt-lib.sh's
  `npt_valid_ipv4` form); `<s>` LG's boot as 10 digits; `<publine>` RS's key line, checked against
  `^ssh-ed25519 [A-Za-z0-9+/]+=* npt-rs-to-lg$`; `<hostline>` LG's `known_hosts` line, checked the same way.
- **`R1SH`** stands for `bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh` (r1.sh:4, :30). **`OUT`** stands
  for `/var/lib/npt/results`, which `npt` owns and which lies outside `results/r1` (rs.yaml:167).
- **The detached form** (msg-1204:51-53's pattern: "setsid nohup, input from /dev/null, each with its output in a file
  in /var/lib/npt/results, outside results/r1"), with bash's noclobber:
  `set -C; setsid nohup R1SH <block> < /dev/null > OUT/run-<step>.out 2>&1 &`.
  - The `set -C` (noclobber) is a proposal beyond msg-1204, for bringup and the trial only (rows 12 and 14), never
    collect, which may be re-run. With it, the output file's creation is a once-only gate, so a re-sent start finds
    the file and fails before r1.sh runs. bash's `set -C` semantics are from memory: to verify.
- **Before the first SSH contact,** `run` repeats preflight's cheap laptop checks: 5.1, not elevated, A4's hashes, the
  signatures, vms.txt. It opens the journal and takes the single-instance lock, and holds the "system required" request.

| # | Step | Exact fixed remote command | Fg / detached | Time limit (source) | Marker read, and the pass rule | A stop tells him |
|---|---|---|---|---|---|---|
| 1 | The DoH read: rs.nt's `A` record (B6) | (local) `curl.exe --fail --silent --show-error --max-time 30 -H 'accept: application/dns-json' 'https://cloudflare-dns.com/dns-query?name=rs.nt.shamblefrontlines.com&type=A'` | local | 30 s (settings.json:99's form) | the answer holds exactly vms.txt's RS address | "rs.nt does not point at npt-rs's kept address. Delete LG, then RS." |
| 2 | First contact: RS's host key (B7, Q3 (a)) | (local) `ssh-keyscan.exe -t ed25519 <RS>`, retried; `ssh-keygen.exe -lf` on the line | local | until RS's creation + 15 min (R1:143; PROMPT:46-47). The script counts from its own start, which comes after RS's creation, and checks again against RS's boot at step 5 | he types the last group of four of the SHA-256 fingerprint the console shows (firstboot writes it before any fetch: rs.yaml:116-120); equal: the line goes under `npt-rs` in the run's known-hosts file | "RS's host key did not match its console, or showed no key in 15 minutes. Nothing was trusted. Delete LG, then RS." |
| 3 | RS answers as RS, and its boot (T0) | `cat /etc/npt/role`, then `uptime -s` | fg | ConnectTimeout 10 (r1.sh:72-73's form), a few tries | exactly `rs` (rs.yaml:70-73); T0 = RS's boot (r1.sh:76-80), read here so that rows 2 and 4 can use it | "The machine at npt-rs's address is not RS. Delete both." |
| 4 | RS's build done (B8) | `cat /var/lib/npt/bringup/steps.log` | fg, polled | every 5 min (PROMPT:50-51); `build done` by T0 + 0:45 (R1:141-142; msg-1207:164, step 29) | last line ends `build done` (rs.yaml:235); a `FAILED` line (rs.yaml:115) stops at once | "RS's build failed (or took over 45 minutes); its last lines are in the results. Delete LG, then RS." |
| 5 | The delete-bys and his return time (B14) | (none: row 3's T0) | local | (none) | RS's delete-by = T0 + 4:00; the return time printed for him (LG's delete-by, from row 13, then updates it); row 2's 15 minutes re-checked against T0 | (no stop; the record) |
| 6 | RS's cloud config and code (B10) | `sudo -n /usr/local/sbin/npt-userdata`, then `sudo -n /usr/local/sbin/npt-userdata head` | fg | the script's own | the first output's SHA-256, normalized for line ends and the final newline, equals frozen rs.yaml's (A4's list); `head` prints `clone` and `build` both Y = 97063f64… (rs.yaml:69; npt-userdata:17-20) | "RS was not built from the pinned cloud config or code. Delete both." |
| 7 | `npt-ctl peers` (F-ORDER, B9) | `sudo -n /usr/local/sbin/npt-ctl peers <LG>` | fg | the script's own | exit 0; a `peers: … sshd -t ok; reloaded` line (npt-ctl:52); the `sshd -T` keys equal rs.yaml:76-96 plus `permitopen <LG>:22`; the ruleset lines match fixed patterns (B9) | "RS's SSH or firewall settings are not as built. Delete both." |
| 8 | LG's host key, first use through the verified RS (B11) | (local) `ssh.exe -F … -o StrictHostKeyChecking=accept-new npt-lg true` | fg | ConnectTimeout 10 | exit 0, and a new `npt-lg` line in the run's known-hosts file; every later call is strict | "LG cannot be reached through RS. Delete LG, then RS." |
| 9 | LG built, and answers as LG, as configured (B10, B11) | on `npt-lg`, **first polled like row 4**: `cat /var/lib/npt/bringup/steps.log`; then `cat /etc/npt/role`; `id -nG`; `sudo -n -l`; `sudo -n /usr/local/sbin/npt-userdata`; `sudo -n /usr/local/sbin/npt-userdata head` | fg, polled | **no frozen limit for LG** (R1:141-142 names RS's build only). LG is a different machine type (CPX32), and no build has ever been timed; the plan must set LG's own limit, for example LG's creation + 0:45 | `build done` (a `FAILED` line stops at once); `lg`; exactly `npt`; exactly sudoers.d/npt-lg's three lines (by the sudo_exact rule: r1.sh:168-185); lg.yaml's hash; Y twice | built: "LG's build failed (or ran past its limit); its last lines are in the results. Delete LG, then RS." Otherwise: "LG is not the machine the plan built. Delete LG, then RS." |
| 10 | The RS-to-LG key (C4, B12) | on RS: `cat .ssh/npt_lg.pub`; on LG, with `<publine>` as stdin: `sudo -n /usr/local/sbin/npt-ctl loadkey <RS>`; on RS: `grep -qxF '<hostline>' .ssh/known_hosts \|\| echo '<hostline>' >> .ssh/known_hosts` | fg | the script's own | `<publine>` matches its pattern; loadkey prints the key's fingerprint (npt-ctl:198); the known-hosts line present once | "RS's key could not be set on LG. Delete LG, then RS." |
| 11 | One IPv6 fetch from LG (B13) | on LG: `curl -6 -sS -o /dev/null -w '%{http_code}' --max-time 10 https://github.com` | fg | 10 s (PROMPT:64-65) | recorded. Whether a non-200 stops is open (B13); RS's own fetch is in `facts.txt` (r1.sh:477) | (open) |
| 12 | `r1.sh bringup` (B15-B17) | `set -C; setsid nohup R1SH bringup < /dev/null > OUT/run-bringup.out 2>&1 &` | **detached** | r1.sh's own waits are short: room up 15 s (r1.sh:293-305), the TCP check 5 s (npt-load-ctl:81), ping 3 × 2 s (r1.sh:492), room down 15 s (:314); the script's own bound, e.g. 10 min | the first trace is `OUT/run-bringup.out` (made by the start's redirection). **The end is the process gone** (`pgrep -u npt -f 'r1[.]sh'` prints nothing), because a C5 stop writes `STOP` and never `done` (:489-499). Then the markers: `done` and no `STOP` passes on to the checks below; `STOP` is C5's stop; neither means bring-up failed (read `run-bringup.out`). The checks: `c5.txt` present (C5: :488-500); `dist.txt` reads `dist: equal to the expected list (N files)` and no `DIST-DIFFERS` (:150-155); `alone.txt` reads `alone 1: …` and no `TIMING-INVALID` (:513-525) | C5: "A firewall is not in force. No room was opened. Delete LG, then RS." DIFFERS: "RS built a page that differs from the reviewed one." `alone` 0: "The game tick's CPU on RS is not free (alone 0)." Any other: "Bring-up failed; its output is in the results." |
| 13 | LG's boot for its delete-by (B14) | on LG: `grep btime /proc/stat`; on RS: `R1SH lg-boot <s>` | fg | lg-boot takes a boot within 6 h (r1.sh:900) | `<s>` is 10 digits; `results/r1/bringup/lg-boot.txt` holds it (:901); LG's delete-by = `<s>` + 4:00 | "LG's boot time could not be recorded." |
| 14 | The trial: one direct `r1.sh probe`, never judged (B18, Q4 (a)) | first, as its own call, `pgrep -u npt -f 'r1[.]sh'` (must print nothing), then `set -C; setsid nohup R1SH probe < /dev/null > OUT/run-trial.out 2>&1 &` | **detached** | the start: at least 35 min before LG's delete-by (msg-1207:176), the script's own check, because a direct call skips r1.sh's guard (r1.sh:856). The run: the probe's exit within 852 s (PROBE_TOTAL_S + 120: :580-585), then LG's end within 120 s (:589), about 15 to 18 minutes in all (msg-1207:176-177); the script's bound, e.g. 25 min | the process ended, and `results/r1/probe/presence.txt` exists (:592). **The pass rule** (F1 below): six lines `<leg>: present at both edges` for P0, P1, P2, P3, P4, B1 (:679); no `INVALID` line and no `INVALID-presence.txt` (:593); `exit.txt` does not read `not seen within 852 s` (:585-586) | P1's drop line: "The trial tripped the P1 drop rule. Its numbers are in the results for the advisor's reading. The counted run did not start, and nothing in the probe changes before your answer. Delete LG, then RS." Any other: "The trial probe failed; the counted run did not start. Delete LG, then RS." |
| 15 | Move the trial out of the judged tree (P2, T3) | `mkdir OUT/trial && find OUT/r1/probe -mindepth 1 -maxdepth 1 ! -name attempts -exec mv -t OUT/trial/ {} + && cp OUT/run-trial.out OUT/trial/` (copied, not moved: `OUT/run-trial.out` stays as row 14's once-only gate) | fg | the script's own | `OUT/r1/probe` holds only `attempts`, with one line; `OUT/trial/presence.txt` present. On a resume, an existing `OUT/trial` means done | "The trial's files could not be moved aside; the counted run did not start." |
| 16 | The counted server chain (H1) | first, as its own call, `pgrep -u npt -f 'r1[.]sh'` (nothing), then `R1SH chain server` | fg call; **r1.sh detaches the chain itself** (`setsid nohup … chain-run`: r1.sh:924-925) | the blocks: headers 0.15, probe 0.23, calibrate 0.10, starts 0.10, ds-selftest 0.15, S14 0.80 h (R1:32-37, :320-322), about 1.5 h; no block starts within 20 min of RS's delete-by, nor an LG block within 20 min of LG's (r1.sh:75-86) | `chain/server.chain.log` appears (:924). Then `R1SH chain-status` is polled (:928-935) until `chain/server.ended` (:854). Each block reads `done` or `stopped`; the counted probe's `attempts` gains line 2 and its logs read `-a2` | "A server block stopped; the results so far are collected. No bites were run." (Results such as INVALID never stop: Q7) |
| 17 | The laptop ping to LG (W9's laptop half), **once `chain-status` shows S14 running**, when no LG-loaded block runs (R1's ping sat beside S14 alone: R1:105-107, :119), or after both chains | (local) `ping.exe -n 100 <LG>` | local | about 100 s (msg-1204:57) | the "Packets" and "Approximate round trip times" lines kept (operations.md:5-15); reported, no pass number (:6) | (no stop) |
| 18 | The bites chain (H3) | after `server.ended`: `R1SH chain bites`. Whether a `stopped` server block withholds the bites is **open**: a reading of rev 2's "A chain block marked stopped: the chain's own rule" | fg call; detached by r1.sh (:924) | 0.10 h (R1:43); the same delete-by guard | `chain/bites.ended`; `bites` reads `done` | "The bites block stopped; the rest is collected." |
| 19 | `r1.sh collect` (T1, H2) | after both chains have ended: `setsid nohup R1SH collect < /dev/null > OUT/run-collect.out 2>&1 &` (no `set -C`: collect may be re-run after a cut, P5 and T4) | **detached** (msg-1204:51-53) | no frozen limit (R1:120 gives bites and collect 8 minutes); the script's own bound, e.g. 15 min. No other r1.sh command while it runs (msg-1204:53-54) | the process ended; `collect/tarball.sha256` present and newer than `collect/judge.txt` (:805, :846); `judge.txt` present; maybe `split.txt` (:809) | "Collect did not finish on RS. The machines hold the only copy, so delete them only after the results file is safe." |
| 20 | RS-side checksums (Q5 (b)) | `cd OUT/r1 && sha256sum collect/* probe/presence.txt ds-selftest/ws_split.txt bringup/facts.txt; find s14 -type f -exec sha256sum {} +` (a `;`, so a missing file cannot skip S14's hashes) | fg | the script's own | one `<hex>  <path>` line per file; a file missing on RS is named (for example `ws_split.txt` after a stopped ds-selftest) | (a missing file is recorded, not a stop) |
| 21 | Copy the results (T1, T2) | (local) `scp.exe -F … npt-rs:/var/lib/npt/results/r1.tar.gz <run>\raw`, then each selected file and `s14/` by `scp -r`; the trial's numbers (`OUT/trial/presence.txt`, `exit.txt`) only if his RESULTS-PUSH (b) allows (open: T3) | local | msg-1204:57 ("the results' scp" covered by its timeout); the script's own | each copy's SHA-256 (Get-FileHash, lower-cased) equals RS's line; the tarball's equals `collect/tarball.sha256` | "A copied file does not match RS's checksum. The machines still hold the originals." |
| 22 | The redaction of `s14/` (T3) | (local) `node.exe <frozen>\ops\operator\redact-check.mjs <run>\r1\s14` | local | the script's own | its whole output saved with `Out-File -Encoding utf8` as `s14-redact.txt`; its last line reads `… checked, 0 finding(s)` (PROMPT:124-127) | "A server address or a secret was found in S14's files. No results file was made." |
| 23 | The redaction of the whole folder (T4) | (local) `node.exe <frozen>\…\redact-check.mjs --vms <vms.txt> <run>\results` | local | the script's own | exit 0, no finding (redact-check.mjs:20) | "A finding in the results (an address, a token or a key). No results file was made." |
| 24 | SHA256SUMS, the archive and the summary (Q5 (b), T9) | (local) | local | the script's own | `SHA256SUMS` in sha256sum's own format over the folder, equal to RS's lines for RS's files; the archive made; its SHA-256 printed; `summary.txt` with three lines | "The results file could not be made." |
| 25 | The end | (local) | local | before the return time | the run's known-hosts file deleted (T10); the throwaway key left for him to delete with the Hetzner entry (T11); the teardown steps printed | (the last line he reads: "Done. Delete LG, then RS, the key in Hetzner, your address in the four rules; then send the results file.") |

Notes on the table:
- **25 rows**: steps 1-11 before bring-up, 12 bring-up, 13-15 the trial, 16-18 the counted chains and the ping, 19-24
  collect to the archive, 25 the end.
- Row 10's `\|\|` is only Markdown's escape inside a table cell. The command itself is `||`, with no backslash.
- Row 10's `loadkey` reads RS's key line on stdin (npt-ctl:191), so the script must hand ssh a PowerShell string as
  input. That is not a native-to-native pipe. 5.1 encodes it with `$OutputEncoding`, ASCII by default, and ends it
  with CRLF (P6). The key line is ASCII, and loadkey strips `\r` (npt-ctl:191). Still, this is the one input pipe in
  `run`, and the preflight's replay should show what arrives.
- PROMPT:98-100's early collect (NC-SB-18), once the server chain ended, guarded results living only on RS through the
  78-minute browser block. Under D1 (a) the bites follow within minutes, so one collect after both chains reads the
  same. Dropping that early collect is a choice to name (it would be the one change from PROMPT's order besides
  F-ORDER).
- At every stop, the script still saves what it has, then names the step. The journal records the stop, so a second
  `run` start refuses it (T4's three states).
- **The stop path also passes rows 22-24.** Whatever a stop leaves goes through both redactions and the checksums
  before it becomes a file he may send. If either redaction finds anything, no sendable file is made, and the stop line
  says so.
- **`pgrep -f` matching itself** (rows 12, 14, 16), from memory, to verify: the remote command runs under a shell whose
  own command line holds the pattern's text. So the pattern is written `'r1[.]sh'`, which that command line does not
  match, and the check is its own call, never in the same command as a start.
- **ProxyJump on Windows** (rows 8-11, 13), unverified: ssh.exe starts a second ssh for the jump. Which binary it
  finds, and whether `-F <run folder>\ssh_config` reaches it (a space in his folder name matters here), are to check.
  `ssh.exe -G npt-lg` in the preflight prints the computed settings with no machine.

### F1. The trial's rules: carried over or dropped
| Rule | Source | In the draft |
|---|---|---|
| "If the fix cannot be ready in time, or if the trial trips the P1 drop rule, tell me in three lines with your advisor agent's reading, and change nothing in the probe before I answer" | his REHEARSAL words, 29 November 13:25 UTC, item e (history.md:8405) | **carried** (row 14): the P1 drop line (`P1: INVALID: <d> drops on the probe's P1 socket between its reads (C-U8-6)`: r1.sh:677) stops the run before the counted chain. The reading goes to the advisor agent from the results file afterwards, and nothing changes before his answer. Today's words make the stop end the day: "If one fails, it stops and I delete the machines" (history.md:9453) |
| The trial's report: "what the trial probe printed for P1 (the drops' rise, INVALID or not)" | the same item e (history.md:8405) | **carried**: `presence.txt`'s `report P1 (never judged): rise …` line and its INVALID or present line (r1.sh:654-655, :677-679) go into summary.txt and the results |
| Any other INVALID line in the trial (a missing log or edge read, the rate not within 1 %, a missing P1 read: r1.sh:639-674) | today's list: "one short trial that is never judged … If one fails, it stops" (history.md:9453) | **carried** as a stop. It is a reading of the rule, since "fails" is not defined there |
| What the trial's run was: "If R1's REPORT … only if the probe's P1 drop rule trips on Thursday: say which machine stalled" | history.md:8413 | **not the trial's**: a rule for the counted probe's report, kept for R1's report, never a stop |
| "No 'build done' 45 minutes after the test server's creation, or anything stops: change nothing, delete both machines" | the staged rehearsal, step 29 (msg-1207:164); R1:141-142 | **carried** (row 4): `build done` by T0 + 0:45 |
| "start one r1.sh probe on RS that keeps running if the connection drops (output to a file there), at least 35 min before LG's delete-by" | the staged rehearsal's grey block (msg-1207:175-176) | **carried** (row 14): detached with its output in `OUT/run-trial.out`; the 35-minute check is the script's own, because a direct call skips r1.sh's deadline guard (r1.sh:856) |
| "when it ends (15 to 18 min), read RS's results/r1/probe/presence.txt" | msg-1207:176-177 | **carried** (row 14): the process's end, then `presence.txt` |
| "item 9's delete-bys are boot plus 1 h 55 min" | msg-1207:174 | **dropped**: that was the rehearsal's own 2-hour cap of EUR 0.50. R1's are each machine's creation + 4 h (R1:130; his approvals paste) |
| "on dist DIFFERS no dist-accept" | msg-1207:175 | **carried, and stricter**: DIFFERS stops (rev 2's Q7) |
| "its lg-boot comes just after item 10, which makes its folder" | msg-1207:174-175; msg-1204:47-48 | **carried** (row 13, after bring-up) |
| "Then stop: no certificate, chain, collect or push" | msg-1207:177 | **replaced** by his words of today: the trial gates the counted run "in the same sitting" (history.md:9453) |
| "each machine's minutes from boot to build done, and whether it finished; bring-up (alone, dist, firewall proof); its P1: and report P1 lines" | msg-1207:177-179 | **carried** as summary.txt's three lines (row 24): `steps.log`'s times, bring-up's three passes, P1's lines |

### F2. Detached: the trial and collect, and bringup too
- **The trial (row 14) and collect (row 19)** run detached, in msg-1204:51-53's form.
- **Bringup can be detached as well (row 12), as the draft has it.**
  - Nothing in it reads stdin or needs a terminal: its reads are files and commands (r1.sh:455-527). `sudo -n -l`
    goes through a pipe (`| cat`, :484), and sudoers has no password (sudoers.d/npt:5-14). The room's stdin is its
    own fifo (:287-292). `lg` uses `BatchMode=yes` (:72).
  - Under `setsid nohup`, the environment (HOME for `.ssh/npt_lg`) carries over from the SSH session.
  - Its `die` messages go to `OUT/run-bringup.out` instead of the laptop's screen, and the laptop reads them from the
    file. It is also a counted block whose second start is a new attempt, so it is exactly the kind of step a dropped
    connection should not be able to cut.
- **What stays in the SSH call's foreground:** only short steps that are reads or safe to re-run (P5): rows 3-11,
  13, 15, 20, the `chain` starts (which return at once: r1.sh:925) and `chain-status`.
- **Unverified:** whether `setsid nohup` under a non-interactive SSH session fully detaches on Ubuntu 24.04's sshd (no
  pty: from memory). r1.sh's own `chain` relies on the same form (:924), so the run tests it either way.

### F3. The re-timed day, from RS's creation (T0)
On R1.md's block figures, nothing timed. T0 stands for RS's boot (r1.sh:76-80).
- **T0 − 0:15 to − 0:10:** LG created first (R1:114, :130). If its boot is unrecorded, r1.sh takes T0 − 0:15
  (r1.sh:83).
- **T0 + 0:00 to 0:15:** row 2's host-key compare, within creation + 15 min (R1:143).
- **T0 + 0:36:** `build done` (R1:102); the stop line is T0 + 0:45 (R1:141).
- **T0 + 0:36 to 0:54:** rows 3-13. R1:30 sizes this 0.30 h with him reading each prompt; likely shorter.
- **T0 + 0:54 to 1:12:** the trial, 15 to 18 min (msg-1207:176-177). Its start bound, LG's delete-by − 0:35, falls
  near T0 + 3:10 (msg-1207:176).
- **T0 + 1:12 to 1:56:** the server chain's headers, probe (-a2), calibrate, starts and ds-selftest (R1:32-36, :320-322).
- **T0 + 1:56 to 2:44:** S14, three runs (R1:37; `S14_S` 2880 s: r1.sh:46). The same-day re-run line is T0 + 2:34
  (`BITES_AT_S` 12420 s less 3180 s: r1.sh:743), so it is missed and a failed S14 moves to R2 (r1.sh:746).
- **T0 + 2:44 to 2:50:** the bites (R1:43).
- **T0 + 2:50 to 2:58:** collect, the copy, the checksums, the redaction, the archive (R1:120). The ping runs during
  the chain.
- **About T0 + 3:00:** the script ends.
- **About T0 + 3:25 to 3:30:** the last LG chain-block start LG's guard allows (r1.sh:85). **T0 + 3:40:** RS's
  (r1.sh:84).
- **About T0 + 3:45 to 3:50:** LG's delete-by. **T0 + 4:00:** RS's (R1:130). Each machine's creation + 5 h passes the
  cap (R1:132-133).
- **His return time:** before LG's delete-by less his teardown, so about T0 + 3:30 on these figures. That leaves
  about 30 minutes after the script's end.

### F4. Replay mode: which real outputs could feed the transcript
- **From r1sh.test.mjs today** (`r1bash` returns the stdout of r1.sh's own functions, run in bash with stubs: :38-53):
  - `probe_presence` on fixture legs (:104-180): real `presence.txt` lines, present and INVALID, P1's drop line
    included;
  - `room_settings` (:81-100, :258-330): real settings JSON, `-a2` included (:509-524);
  - `dist_check` and `host_active` (:424-470): the real `dist:` lines and refusals;
  - `sudo_exact` (:600-647): its real `exactly the N command lines` or difference lines;
  - `chain_run` under `TIMING-INVALID` (:473-506): real `chain/` markers;
  - `collect` (:663-690): its real split output;
  - `save_log` (:693-713), `lg_block` (:380-422) and `room_up`'s refusal (:649-661).
  These are real r1.sh text in every case, but the VM behind them is stubbed.
- **From check.mjs's ops step** (`node --test ops/**/*.test.mjs` and `wrappers.test.sh`: check.mjs:2691-2707): node
  test counts and `ok <name>` / `FAIL <name>` lines (wrappers.test.sh:13-16). They check the run's parts, but are not
  outputs a VM step returns, so they do not feed a transcript.
- **From the new container test (T3), written to print what it saw:** the step-by-step files of the real sequence.
  The trial's `attempts`, `exit.txt` and `presence.txt`; the move's result; the counted probe's `-a2` names; the
  chains' marker files and `chain-status`'s text (the dispatch's code, r1.sh:928-935, which no test runs today, would
  have to be run whole, not cut as a function); and collect's files with `tarball.sha256`. That is the best source:
  real r1.sh code end to end, with only the VM stubbed.
- **What no test can give** (the VM's own outputs): `steps.log`, `npt-userdata`, `uptime -s`, `sshd -T`,
  `nft list ruleset`, `ssh-keyscan`, `id -nG` and `sudo -n -l` on a real machine, `npt-ctl peers` and `loadkey`
  output, and the real probe and S14 numbers. For these the transcript is written by hand from the frozen sources:
  - rs.yaml's and lg.yaml's text;
  - the sudoers files;
  - npt-ctl:52, :55-58, :198's print forms;
  - firstboot's `step` lines (rs.yaml:114-235).
  Each line is marked hand-made, and the first real run replaces them.
- So the transcript can be about half real r1.sh output (everything r1.sh itself prints and writes) and half
  hand-made VM output. Rev 2's "recorded, hand-checked transcript of a full run" then holds as "real where r1.sh
  speaks, hand-made where the VM speaks".

## Plan review (advisor agent, 2026-12-07 21:2x UTC)
Reviewer: the advisor agent, its role from main's `.claude/agents/advisor.md` at 6bf2b80c (not this branch's copy),
effort xhigh. Reviewed: rev 3 (357262e) whole, with the inventory, its passes and the step table below it.

**Verdict: APPROVE WITH CONDITIONS** (C1-C12 below). Three Highs as written (the trial not kept, the clocks, the
trial's 35-minute rule) and the rest Medium or Low; each closes by a condition the builder applies without judgment.
Rev 4 takes C1-C12 word for word before any code; the main session checks each condition's text is in rev 4, and my
look at the final head checks the build against them. A condition that cannot go in word for word comes back to me
alone. D1-D3 stay his.

**What I checked myself (read only; nothing run, installed or committed):**
- his decision (history.md:9453-9477) and his 29 November message (:8391-8423: items 1e, 5 and 9);
- security-auto-mode.md:312-533; the P1 trip's old definition (advisor-stopb-plan.md:1810-1816, :1873;
  for-advisor.md:987, :1070); msg-2026-12-07.md:140-200;
- at d17acc97: r1.sh:25-135, :186-200, :380-400, :560-700, :720-937; PROMPT-R1.md:42-56; R1.md:95-148;
  ops/firewall/rs.txt:10-13 and lg.txt:7-8; docs/adr/0001-multiplayer-netcode.md:1582-1583;
  crates/super/src/main.rs:310-342 (room_exit's `nonzero` is 0 or 1).
- **Not checked:** anything on a VM or on Windows; PowerShell's behaviour (not installed here); Hetzner's lag from
  creation to the kernel's boot; the `set -C`, `pgrep` and ProxyJump points the plan itself marks "to verify".

### The plan step (main's advisor.md, Plan review)
- **Goal and scope: yes.** It fits his decision. The scope is one script, its README and tests in a new
  spikes/netcode-proof-run/, and nothing under spikes/netcode-proof changes.
- **Files: yes.** The step table names every step; no symbol is removed. **Tier: a gap (O7, Low).** It is risk tier 2
  by effect, not 1, and the run itself is tier 3 through his approvals paste.
- **Evidence: yes, with C9, C10 and C12.** The container test of the trial sequence (T3), the replay transcript and
  his preflight, with labelled parse and lint. Logic evidence is a deterministic test on the real r1.sh and the real
  .ps1; the netcode type's latency, jitter and loss tests do not apply to an operations script.
- **Risks: honest,** plus O4 and S14's same-day re-run (C4, C8 (f)). **Reviewers: yes.** The security-auditor and the
  netcode-architect in one pass (his words), then my look, then his Advisor's read; the security-auditor covers tier 2.
- **No player-facing change,** so no Brave checklist. His steps are the README and C11.
- **Checkpoint, agents and model: yes.** The card and this plan are kept and pushed (card :144). This review is the
  one agent the card names as running. It runs on Opus at xhigh (netcode).

### The asked rulings (A)
- **A1, building before D1: approved, scoped (C12).** His own decision puts "the Let's Encrypt agreement" in his
  approvals paste, so D1 (a) departs from his words and stays his decision.
  - Build only what all three D1 answers share: preflight, the key, the host-key compare, the bring-up checks, the
    trial, both chains, collect, the checksums, the journal and resume, replay.
  - No certificate or browser code. Nothing goes to him or the board as READY before his D1 answer.
  - (b) or (c) would be a plan delta first.
- **A2, PowerShell here: approved as a named tooling step, labelled for what it proves (C12).**
  - Microsoft's Linux package is PowerShell 7.x: the host the script refuses. There is no 5.1 for Linux.
  - A 5.1 lint needs a second download: PSScriptAnalyzer (PSUseCompatibleSyntax, target 5.1), a syntax check only.
  - Neither shows 5.1's runtime (argument passing, stderr, encodings). Neither shows that 5.1 reads a BOM-less .ps1
    in the ANSI code page (from memory: to confirm in about_Character_Encoding's 5.1 view), hence C9's ASCII test.
- **A3, the departure: approved for "never judged" only, not for "not kept" (High as written; C3).**
  - His words are "one short trial that is never judged" (history.md:9453).
  - Rev 3 also lets the trial's raw logs "stay on RS and go with the machine" (:153). That goes past them:
    - ADR 0001 reads "its data, seed, build commit, machine, browser and profile are kept and its cause is found"
      (:1582-1583);
    - r1.sh reads "Every attempt is kept and judged" (:89);
    - on a P1 trip, the logs his item 5 names ("which machine stalled, from the logs you already keep":
      history.md:8413) would be deleted with RS.
  - Raw logs may reach his laptop: r1.tar.gz already does, and only his file in the chat must stay numbers
    (RESULTS-PUSH (b)).

### Creation against boot (B): High as written; C1 and C2
- **Who holds what.**
  - Only he sees creation: the console, or his own note when he clicks Create.
  - The script sees only each kernel's boot (`uptime -s`, `btime`).
  - Only he can delete (no token, by design: R1.md:147-148). So he holds the delete-bys; the script only advises.
- **Rev 3 mixes the clocks.**
  - RS's 45 minutes count from RS's boot (row 4).
  - The host key's 15 minutes count "from RS's boot", which cannot be read before the key is pinned. Row 2 counts from
    the script's start, and row 5 re-checks against boot.
  - "LG's build limit: 45 minutes from LG's creation" (:154) is new. The frozen design has one build bound, T0 + 45
    (PROMPT-R1.md:50-52); LG's own check only reads `build done` (:53-56).
  - That new limit, about T0 + 0:30-0:35, passes before row 9 first reads LG, after RS's build at about T0 + 0:36. A
    healthy LG still building would stop the run.
- **The delete-bys.**
  - "Boot + 4 h" errs late against "each machine deleted by its creation plus 4 hours", which is what he approves (his
    words).
  - Row 19 ("delete them only after the results file is safe") and row 21 ("The machines still hold the originals")
    invite him past them.
- **The README's time to be back, whatever happened:** the clock time he clicked Create for LG, plus 3 hours 30
  minutes, written down by him at creation. LG goes by that time plus 30 minutes, and RS by its own creation plus 4
  hours, whatever the screen shows.

### The trial's 35-minute rule (C): High as written; C4
- **It was sized for the rehearsal, which ended at the probe** (msg-2026-12-07.md:175-177).
- **On F3's figures, a counted chain behind it can be lost.**
  - The bound falls near T0 + 3:10. A trial that passes at it ends near T0 + 3:28.
  - That is after LG's guard, LG's boot + 3:40, about T0 + 3:25-3:30 (r1.sh:85).
  - The counted chain then can mark headers, the counted probe, calibrate and ds-selftest stopped, and run starts.
  - It can start S14 near T0 + 3:3x, inside RS's guard (T0 + 3:40: r1.sh:84). S14 runs 48 minutes, so it runs past
    RS's delete-by with no collect, and the counted R1 is lost.
  - A resume after a sleeping laptop reaches that path.
- **"Before r1.sh's 20-minute guard" is not enough either.**
  - The guard checks block starts only and counts from boot.
  - It was sized for the probe ("the probe alone runs 14 minutes": r1.sh:77), not for S14's 48 minutes or collect.
  - On the guards alone, the latest trial start is about T0 + 1:42: the bites must start before T0 + 3:40, after the
    trial's 25 minutes, the move and 92 minutes of server chain. That leaves no time for collect before RS's delete-by.
- **The right gate:** the whole counted sequence, through the results file, fits before RS's delete-by with a margin,
  checked at three points (C4). On the plan's day it passes with about 30 minutes to spare: the trial at T0 + 0:54,
  against a bound near T0 + 1:25.
- **S14's same-day re-run (Medium; C4).**
  - Rev 3 says "a failed S14 then re-runs on R2's machine" (:88, :171). In fact r1.sh decides, from RS's boot
    (r1.sh:742-747).
  - With a bring-up quicker than R1's 18 minutes, the first S14 can end by T0 + 2:34. A VOID or INVALID S14 then
    re-runs the same day, ending by T0 + 3:22.

### The P1 trip (D): not the same test; Medium; C5
- **The old definition** (RH-6: advisor-stopb-plan.md:1810-1816, :1873; for-advisor.md:1070): "the P1 drop rule trips
  when report P1's rise is above 0, whatever the P1: line names".
- **As a stop, rev 3's rule covers every trip.** P1's "present at both edges" needs equal drop counts at both edges
  (r1.sh:675-679), and the rise is made from the same two counts (:649, :652). So no trip passes.
- **The two still differ.**
  - Row 14 names a trip by the drop line `P1: INVALID: <d> drops …` (:677), which prints only when every earlier P1
    check passed (:659-674). A trip behind an earlier P1 INVALID line (header, a missing read, the rate, the slack or
    policy reads) gets the "trial probe failed" text, not his item e's path.
  - exit.txt can read `probe exit: nonzero 1` (npt-super writes 0 or 1: crates/super/src/main.rs:310-311). Rev 3
    rejects only "not seen".

### The dropped list (E): Medium; C6
- **On it:** today's added start checks. The items of msg-2026-12-07.md:155 and :183 are:
  - row A10 (kept);
  - A11 (T2 (v));
  - A12, A13 and A15 (T2 (i));
  - A7 (T2 (iii));
  - A14 and A16 (T2 (iv)).
  - The reopened session's git list (:140-143) is D3.
- **Not on it:**
  - Stop B's one open item, "Not done: the npm audit sign-off" (history.md:9274-9276). T2 has row A14 ("node_modules
    is not loaded"), but does not name it as that item or say where it goes. It is moot under D1 (a).
  - The early collect after the server chain (NC-SB-18): dropped in rev 3's picks (:148-149), missing from T2.
  - Rev 3's summary of the list (:190-195) leaves out T2 (v): the key's passphrase, `alone` 0's go-on path, and S14's
    same-day re-run.

### His address (F): two rules, not four; Medium; C7
- **Under D1 (a), nothing on the laptop reaches RS's game ports.**
  - UDP 30001-30032 and TCP 31000-31032 (rs.txt:10-11) serve the browser legs and the page host.
  - The page host never starts without the production certificate (rs.yaml:228-232).
- **He needs two rules:** fw-rs's TCP 22 (rs.txt:13, the laptop's SSH) and fw-lg's ICMP (lg.txt:8, the laptop's ping,
  which is kept).
- **The source counts he reads become fw-rs 1, 1, 1, 1** (LG only, in the two game-port rules) **and fw-lg 1, 1.**
  - That is stricter, not a loosening, and a change of his step in R1.md:113 that is named.
  - It saves about 2 of D2's minutes (in and out).
  - The README (:211) and row 25 say "four".

### His words (G) and the two build directions (H)
- **G (Medium; C11).** Rev 3's D1-D3 are text for the board, full of codes he cannot read: Q1 (c), C6, -14,
  PM-0006-12, R8, "the High", P7. C11 has his lines written out. D2's figure there assumes C7 and C8 (a).
- **H: both are conditions (C9, C10; Medium each).**
  - The coverage test is the mechanical proof of his sentence: "each check the operator session ran becomes a check
    the script runs, or you name it to my Advisor as dropped, with why" (history.md:9453).
  - The rows live in a checkpoint file that is due to be slimmed, so the test carries its own row list.
  - Without the test, a kept row can fall out unseen. Row A5 (the laptop firewall read) is kept in section 1 and
    named nowhere in rev 3.

### My own findings
- **O1 (Medium): the plan contradicts itself on never-re-issue steps.**
  - Q4 (a) has the trial and collect detached, and "only bringup" riding the connection (:80-83).
  - "Three hours with him away" has bringup, the trial and collect in the foreground (:121-123).
  - F2 and the step table have all three detached (:168-169; rows 12, 14 and 19).
  - Fixed by C8 (d).
- **O2 (Medium, security: it rides along in the fix pass): two of the security-auditor's bounds are missing.**
  - Its ruling bounds the open High partly by "P7's explicit child environment, -NoProfile and qualified names"
    (security-auto-mode.md:505).
  - Rev 3 has `-NoProfile`. It has neither the explicit environment (:965) nor module-qualified cmdlet names (:964).
  - Fixed by C8 (e).
- **O3 (Medium): preflight comes after his approvals.**
  - Its SAMPLE round trip sits on the run day, before creation, and his approvals paste, at the script's commit, comes
    before it.
  - A fault found then costs a new commit, a new review and a new approvals paste, and on the day a wait for my check.
  - Fixed by C8 (a).
- **O4 (Medium): a correct machine can fail a hand-written check.**
  - Rows 6, 7 and 9 compare a first-ever VM's output with expectations made by hand: npt-userdata normalized,
    `sshd -T` keys, ruleset patterns, `sudo -n -l` lines.
  - A correct machine can fail one on its first run, and that ends the day. Risks does not name it.
  - Fixed by C8 (f).
- **O5 (Low):** Q4 (a) calls the trial's files in the results file "open" (:87); the step-order picks choose
  presence.txt and exit.txt (:152-153).
- **O6 (Low):** the README's "Back" leaves out the key's local files (his words: "delete the machines and the key"),
  and its create step does not say to tick only the new key (row G14).
- **O7 (Low):** risk tier 2 by effect: the script holds a private key's path and drives rented machines. The reviewers
  are unchanged; the run itself is tier 3, through his approvals paste.

### Conditions (exact words, for rev 4)
- **C1 (the clocks).** "Every bound names its clock.
  - His clock: the README tells him to write down the clock time he clicks Create for LG (L) and for RS (S).
    - He is back by L + 3 h 30 min.
    - He deletes LG by L + 4 h and RS by S + 4 h, whatever the screen shows.
    - LG goes first: at once when he is back if the screen says 'LG is free', else at L + 4 h at the latest.
    - RS goes once the screen says Done, else at S + 3 h 55 min at the latest.
  - The script's clock: each machine's kernel boot.
    - Its delete-by estimates are boot - 5 min + 4 h, so they err early.
    - Its printed return time is LG's estimate less 30 min. The README says his own L + 3 h 30 min wins if they
      differ.
  - The wait bounds count from RS's boot; they err late by the boot lag, unmeasured, about a minute, and this is named.
    - RS's and LG's builds are both bounded by RS's boot + 45 min, as the frozen T0 + 45 (PROMPT-R1.md:50-52).
    - LG is polled every minute from row 9 until then.
    - The host key's 15 minutes stay as rows 2 and 5 have them.
  - The basis, stated: neither frozen cloud-init file reboots the machine (rs.yaml:11 and lg.yaml:10
    `package_reboot_if_required: false`; automatic reboots off at rs.yaml:102 and lg.yaml:78; no `power_state`). So
    the kernel's boot is the first boot, a little after creation.
  - 'LG's creation + 45 min' is struck.
  - The script prints 'LG is free' once the ping has run and every LG block of the server chain reads done or stopped."
- **C2 (the texts).** "No stop text, README step or printed line asks him to keep a machine past its delete-by.
  - Row 19 reads: 'Collect did not finish on RS. Delete LG, then RS, by your README times; RS's results are then lost,
    and that goes in the report.'
  - Row 21 reads: 'A copied file does not match RS's checksum. No results file was made. Delete LG, then RS, by your
    README times.'"
- **C3 (the trial kept).** "The trial is kept and never judged.
  - After row 15's move, or on a stop at row 14 from results/r1/probe, RS (as npt) tars the trial's files in a folder
    outside results/r1.
  - The script copies that tarball by scp into the run's raw folder beside r1.tar.gz, checks its SHA-256 against
    RS's, and lists it in SHA256SUMS.
  - Only presence.txt and exit.txt, stamped TRIAL, go in the file he drops.
  - `collect` never runs while trial files sit in results/r1, the stop path included.
  - The dropped list says: 'the trial: never judged, by his words; kept on the laptop, never sent'.
  - R1's report names why the counted probe's ids read -a2."
- **C4 (the fit gate).** "The 35-minute rule is struck.
  - With D = RS's delete-by estimate (C1), the script starts:
    - the trial only if now <= D - 2 h 30 min;
    - `chain server` only if now <= D - 2 h 00 min;
    - `chain bites` only if now <= D - 0 h 30 min.
  - The figures: the trial's 25-minute bound and its move; the server chain at R1's block figures (92 min, S14's 48
    included); the bites (6 min); collect to the archive (15 min); at least 7 minutes of margin at each point.
  - Against LG's delete-by estimate E (C1), it also starts the trial only if now <= E - 1 h 25 min, and `chain server`
    only if now <= E - 1 h 00 min. The figures: the trial's 25 minutes, then 35 minutes to ds-selftest's start (the
    server chain's last LG block), before LG's 20-minute guard. A direct trial call skips r1.sh's guard (r1.sh:856).
  - A miss is a failed start check, and each gate says what follows:
    - at the trial's gate or `chain server`'s, nothing more starts and `collect` is not run. The script copies
      results/r1/bringup (and C3's trial tarball, if the trial ran) to the raw folder, and rows 22-24 run on those
      copies;
    - at the bites' gate, the bites are not started, and rows 19-24 run as after a normal end. The bites then read
      NOT-RUN in the report.
  - r1.sh's own guard and its S14 re-run rule stay r1.sh's.
  - Rev 3's 'a failed S14 then re-runs on R2's machine' reads 'may re-run on R2's machine; r1.sh:742-747 decides from
    RS's boot'. The bites check covers the same-day re-run, whose end falls near T0 + 3:43 at the latest."
- **C5 (the trial's rule).** "The trial passes only if, after its process has ended, all three hold:
  - exit.txt reads exactly `probe exit: nonzero 0`;
  - presence.txt holds the six lines `P0: present at both edges` to `B1: present at both edges`, no line containing
    INVALID, and no INVALID-presence.txt sits beside it;
  - its line `report P1 (never judged): rise 0, ...` is there.
  Outside that list:
  - A P1 trip is checked first: the line `report P1 (never judged): rise <n>` with an integer n above 0, whatever any
    other line names. A trip stops with row 14's P1 text.
  - Every other failure stops with the other text, an unread rise or a missing report P1 line included.
  - summary.txt carries every report line and every P1 line as printed."
- **C6 (the dropped list).** "The list for his Advisor adds:
  - (1) 'Stop B's one open item, the npm audit sign-off (history.md:9274-9276): moot under D1 (a), since no npm
    package runs in R1. It returns with the browser legs at R8, after a fresh install (security-auto-mode.md:527-533).'
  - (2) 'The early collect after the server chain (NC-SB-18): one collect after both chains instead.'
  - (3) T2 (v), whole.
  - Rev 3's summary names T2 (i) to (v)."
- **C7 (the firewall).** "Under D1 (a), his address goes into two rules, fw-rs's TCP 22 and fw-lg's ICMP, and out of
  the same two.
  - He reads the source counts fw-rs 1, 1, 1, 1 and fw-lg 1, 1; never Any.
  - The README, row 25's last line and D2's minutes say so.
  - The change from R1.md:113 is named as stricter."
- **C8 (the other fixes).**
  - "(a) Preflight runs on a day before the run, after READY and before his approvals paste. That paste names the
    commit his preflight ran. `run` repeats preflight's cheap checks first.
  - (b) The trial's files in the file he drops are C3's two, and no longer 'open'.
  - (c) The README's Back step adds deleting the key's local files. Its create step says to tick only the new key.
  - (d) The step table decides: bringup, the trial and collect start detached (rows 12, 14 and 19). The bullet
    'Bringup, the trial and collect run in the foreground' is struck.
  - (e) Every child process starts with an explicit environment: PATH of System32, System32\OpenSSH and Node's folder
    only, with NODE_OPTIONS and the proxy variables removed. Every cmdlet is called module-qualified, as
    security-auto-mode.md:505 counts on.
  - (f) Risks adds: 'A correct first VM can fail a start check written by hand from the frozen sources (rows 6, 7 and
    9). On any mismatch the script saves the whole actual output in the results before it stops. The two reviewers
    check each expected line against its frozen source.'
  - (g) Risk tier 2 by effect; the reviewers are unchanged."
- **C9 (row coverage).** "Every script check and README step carries its row id, written `row A4`, so it cannot be read
  as decision D1, pass T1 or leg P1.
  - The passes' new checks get ids N1, N2 … listed in rev 4: the signatures, LG's console confirm, the 5.1 refusal,
    the fit gate, the explicit environment.
  - tests/ holds its own list of the 96 row ids, with each row's kind and the 7 partial drops and the 2 moved items
    marked. The kinds are rev 4's, with T1 and T2 applied, not section 1's: section 1 still marks W3, A14 and others
    'kept'.
  - A test asserts all of these:
    - every kept row and every N id is in the script;
    - every 'his' row is in the README;
    - every dropped, moved or partial row is in the dropped list;
    - no row is open;
    - the .ps1 and the README's command lines are 7-bit ASCII."
- **C10 (preflight's list).** "Preflight gets its own ordered table, like run's: each step, its exact command or call,
  its pass rule, and what a failure tells him.
  - Its replay walk asserts each branch's expected stop or pass:
    - every stop in run's table;
    - a resume in each of T4's three states;
    - the P1 trip, and a trip behind an earlier P1 INVALID line (C5);
    - each of C4's misses.
  - Each branch's result goes into the SAMPLE archive.
  - The container checks the archive with sha256sum -c, and the results against the expected list."
- **C11 (his message).** "The decide message to him is the block below, word for word except the commit."
- **C12 (A1, A2).** "Build only what all three D1 answers share.
  - No certificate or browser code. Nothing goes to him or the board as READY before his D1 answer.
  - PowerShell comes only from Microsoft: packages.microsoft.com's signed repository, or the PowerShell/PowerShell
    release with its published SHA-256 checked. PSScriptAnalyzer comes only from the PowerShell Gallery, its version
    and hash recorded. Both go outside the repository.
  - The evidence reads: 'parsed by PowerShell 7.x; syntax linted for 5.1 (PSUseCompatibleSyntax); 5.1's runtime not
    shown here'.
  - If neither source can be reached, the parse falls to his preflight. No other source is used."

**C11's block (10 lines; plain words, his rule of 29 November, item 9):**
```text
Netcode test (#40): three questions before I post the run script. Nothing to do today.
1. Should R1 leave out the browser tests and the web certificate this time? They move to the later laptop run (R8), which has no date yet. Every server test still runs; what is lost is the laptop's rough browser readings and the ping from your PC, which no later run has yet.
   (a) Yes. (b) No: a Cloudflare access key on your laptop does the two DNS steps. (c) No: you do the two DNS steps yourself in a second sitting, about 10 minutes more. (b) and (c) first need the laptop's browser tools installed fresh, because they were set up during Friday's unchecked hours. My pick: (a).
2. With 1a, your part comes to about 25 minutes, not 15: about 17 when you start, 8 when you come back, and 3 on an earlier day for a free test of the script before any machine exists (rough, untimed). Keep every check at that cost?
   (a) Yes. (b) No: leave your address in two firewall rules between runs, and trust the test server's key without the console check; still about 20 minutes. My pick: (a).
3. On Friday night the laptop session could run git commands without asking you, for about three hours, and nobody has read which ones. How do we close that?
   (a) Before the run day, you paste into PowerShell on your laptop a few read-only lines I send, which list those commands from the session's saved file: about 5 minutes. (b) You accept the leftover risk in one sentence I write for you. My pick: (a).
After your answers: I post the script; you run its free test; then your approvals paste (cap EUR 1.00 before VAT, each machine deleted by its creation plus 4 hours). Answer like "1a 2a 3a".
Details for your Advisor: .checkpoints/netcode-proof-test/run-script-plan.md, commit XXXXXXX.
```

**Decisions needed:** D1-D3, his, in C11's words; nothing new from this review. **For Mustafa:** nothing until rev 4.

### C11 changes (confirm)
- **Confirmed, both changes, word for word as the coordinator proposed** (2026-12-07). C11's block binds with them
  applied.
  - (1) The sum was mine and wrong: 17 + 8 + 3 is 28. Line 4 reads: "2. With 1a, your part comes to about 28 minutes,
    not 15: about 17 when you start, 8 when you come back, and 3 on an earlier day for a free test of the script
    before any machine exists (rough, untimed); 3a below adds about 5 more. Keep every check at that cost?" In line 5,
    "still about 20 minutes" becomes "still about 23 minutes".
  - (2) It names ruling A1's departure from his own paste. In line 3, "(a) Yes." becomes "(a) Yes; the Let's Encrypt
    agreement then waits for R8 and leaves this approval."

## [SUPERSEDED by "D3 (a), rev 2" below: the advisor agent's read found two Highs] D3 (a): the transcript look, draft (unit D3a; for the advisor agent's, Fable's and his Advisor's reads; sent only if he answers 3a)
- **What it does:** it reads Saturday's Stop B session file or files on his laptop, read-only. It prints how many
  PowerShell commands ran in the High's window (Fri 4 Dec 21:46 UTC to Sat 5 Dec 01:04 UTC). It then lists, in order,
  those that use git as a command: at the start of the command, or after ; | & or (.
- **What it never does:** open a Claude session, change a setting, or write a file.
- **The lines.** He pastes them one at a time, each with Enter. Each is at most 95 characters, in 7-bit ASCII:
```powershell
$d = (Get-ChildItem "$HOME\.claude\projects" -Directory -Filter '*Shamble-Frontlines').FullName
$d
$s = (Select-String -Path "$d\*.jsonl" -Pattern 'Stop B, not R1' -SimpleMatch -List).Path
$s
$r = Select-String -Path $s -Pattern '"name":"PowerShell"' -SimpleMatch
$j = $r | ForEach-Object { $_.Line | ConvertFrom-Json }
$j = $j | Where-Object { $_.timestamp -ge '2026-12-04T21:46' }
$j = $j | Where-Object { $_.timestamp -lt '2026-12-05T01:04' }
$c = $j | ForEach-Object { $_.message.content } | Where-Object { $_.name -eq 'PowerShell' }
$g = $c | Where-Object { $_.input.command -match '(^|[;|&(]\s*)git ' }
"PowerShell commands in the window: $($c.Count); with git in them: $($g.Count)"
$g | ForEach-Object { $_.input.command }
```
- **Pass and stop rules:**
  - `$d` prints one folder. If it prints none (another Claude config folder, for example), he stops and tells me.
  - `$s` prints one or two files (Stop B's sessions). If it prints none, he stops.
  - The count line, then the commands. The security-auditor's expected list: step 4's commit and push, attempt 4,
    start check 4's `git -C` reads, `git --version`. Any `-c`, `config` or `alias` form stops the plan for the
    security-auditor.
  - If a line starts with >>, he presses Ctrl+C and tells me. Red text means stop.
- **His paste:** the count line and the commands come here. His user folder's name is left out of git, and the
  security-auditor rules on the list.
- **Its weakness, named by the security-auditor:** a program that ran that night could have edited the file.
- **Tested:** the same logic, in Node, on this session's own transcript, with Bash in place of PowerShell and an
  evening window. The filter picked out git used as a command word, at a command's start or after a separator.
  PowerShell itself was not run here: there is no pwsh, and its install was refused by this session's permission
  check (unit U7), so the lines' syntax is checked by the readers and by his first paste.

## Rev 4 spec completion (U1)
U1 of the build, 2026-12-07: read-only research written into this one file, no code, no commit. It completes rev 4
(C1-C12 at this file's top, binding) as a spec. Cites are at d17acc97 unless named.

### U1.1 run's step table, rewritten for rev 4
**Conventions.**
- A cell changed by a condition carries its tag: `[C1]` to `[C8]`, or `[rev 3]` for rev 3's picks on the fourth
  pass's open items. Untagged cells are the fourth pass's text as fixed there.
- New rows keep the old numbers by a letter (`14a`, `15b`), so C2-C8's row numbers still point at the right row.
- `R1SH`, `OUT`, `<RS>`, `<LG>`, `<s>`, `<publine>` and `<hostline>` mean what the fourth pass's draft says.
- Every remote call is sent as there: Windows' OpenSSH by full path, `-F` pointing at the run's config, the command as
  one single-quoted literal, and an explicit child environment `[C8]`.

**The clocks** `[C1]`:
- **T0** is RS's kernel boot (`uptime -s`, row 3). **LGB** is LG's kernel boot (`btime`, row 13).
- **D**, RS's delete-by estimate, is T0 − 0:05 + 4:00 = T0 + 3:55. **E**, LG's, is LGB − 0:05 + 4:00. Both err early.
- **The printed return time** is E − 0:30. His own L + 3:30 wins if they differ (the README).
- **The wait bounds count from T0** and err late by the boot lag, about a minute, unmeasured and named. Neither cloud-init
  file reboots the machine (rs.yaml:11, lg.yaml:10, rs.yaml:102, lg.yaml:78), so a kernel's boot is its first boot.

| # | Step | Exact fixed remote command | Fg / detached | Time limit (source) | Marker read, and the pass rule | A stop tells him |
|---|---|---|---|---|---|---|
| 0 | `run` repeats preflight's cheap checks first `[C8]` | (local) N3 (5.1), row A10 (not elevated), N1 (signatures), row A4 and row A7 (frozen-file hashes), row A5 (the laptop firewall read), vms.txt read and checked (row B6); then N9 (the explicit environment), N14 (the lock and the journal), N17 (the "system required" request) `[C8]` | local | the script's own | each as its preflight step (U1.3) | "The laptop is not as your preflight left it: <the check>. No machine was touched by the script." |
| 1 | The DoH read: rs.nt's `A` record (row B6) | (local) `curl.exe --fail --silent --show-error --max-time 30 -H 'accept: application/dns-json' 'https://cloudflare-dns.com/dns-query?name=rs.nt.shamblefrontlines.com&type=A'` | local | 30 s (settings.json:99's form) | the answer holds exactly vms.txt's RS address | "rs.nt does not point at npt-rs's kept address. Delete LG, then RS." |
| 1a | LG's address against the console (N2) `[rev 3]` | (local) the script prints vms.txt's LG address; he types `y` if Hetzner's Primary IPs page shows the same for `npt-lg` | local | the script's own | his `y` | "LG's kept address is not the one in vms.txt. Delete LG, then RS." |
| 2 | First contact: RS's host key (row B7) | (local) `ssh-keyscan.exe -t ed25519 <RS>`, retried; `ssh-keygen.exe -lf` on the line | local | 15 min, counted from the script's start, as row 2 had it and re-checked at row 5 `[C1]` (R1:143; PROMPT:46-47) | he types the last group of four of the console's SHA-256 fingerprint (rs.yaml:116-120); equal: the line is pinned under `npt-rs` in the run's known-hosts file, which is both `UserKnownHostsFile` and `GlobalKnownHostsFile` (N11) `[rev 3]` | "RS's host key did not match its console, or showed no key in 15 minutes. Nothing was trusted. Delete LG, then RS." |
| 3 | RS answers as RS, and T0 | `cat /etc/npt/role`, then `uptime -s` | fg | ConnectTimeout 10 (r1.sh:72-73's form) | exactly `rs` (rs.yaml:70-73); T0 read (N12) `[C1]` | "The machine at npt-rs's address is not RS. Delete LG, then RS." |
| 4 | RS's build done (row B8) | `cat /var/lib/npt/bringup/steps.log` | fg, polled | every 5 min (PROMPT:50-51); `build done` by T0 + 0:45 `[C1]` (PROMPT:50-52) | last line ends `build done` (rs.yaml:235); a `FAILED` line (rs.yaml:115) stops at once | "RS's build failed, or was not done 45 minutes after RS started. Its last lines are in the results. Delete LG, then RS." |
| 5 | D, and the 15 minutes re-checked (row B14) | (none) | local | (none) | D = T0 + 3:55 `[C1]`; row 2's 15 minutes re-checked against T0 `[C1]`; D printed beside his S + 4 h | "RS's host key was confirmed more than 15 minutes after RS started. Delete LG, then RS." |
| 6 | RS's cloud config and code (row B10) | `sudo -n /usr/local/sbin/npt-userdata`, then `sudo -n /usr/local/sbin/npt-userdata head` | fg | the script's own | the first output's SHA-256, normalized for line ends and the final newline, equals frozen rs.yaml's; `head` prints Y twice (rs.yaml:69). **On any mismatch the whole actual output is saved in the results before the stop (N27)** `[C8]` | "RS was not built from the pinned cloud config or code. Its full output is in the results. Delete LG, then RS." `[C8]` |
| 7 | `npt-ctl peers` (F-ORDER, row B9) | `sudo -n /usr/local/sbin/npt-ctl peers <LG>` | fg | the script's own | exit 0; `peers: … sshd -t ok; reloaded` (npt-ctl:52); `sshd -T`'s keys equal rs.yaml:76-96 plus `permitopen <LG>:22`; the ruleset's lines match fixed patterns. **On any mismatch the whole output is saved first (N27)** `[C8]` | "RS's SSH or firewall settings are not as built. The full output is in the results. Delete LG, then RS." `[C8]` |
| 8 | LG's host key, first use through RS (row B11) | (local) `ssh.exe -F … -o StrictHostKeyChecking=accept-new npt-lg true` | fg | ConnectTimeout 10 | exit 0, and a new `npt-lg` line in the run's known-hosts file | "LG cannot be reached through RS. Delete LG, then RS." |
| 9 | LG built, and as configured (rows B10, B11) | on `npt-lg`, polled first: `cat /var/lib/npt/bringup/steps.log`; then `cat /etc/npt/role`; `id -nG`; `sudo -n -l`; `sudo -n /usr/local/sbin/npt-userdata`; `sudo -n /usr/local/sbin/npt-userdata head` | fg, polled | **every minute from row 9 until T0 + 0:45** `[C1]` (LG's own creation limit struck `[C1]`) | `build done` (a `FAILED` line stops at once); `lg`; exactly `npt`; exactly sudoers.d/npt-lg's three lines (the sudo_exact rule: r1.sh:168-185); lg.yaml's hash; Y twice. **On any mismatch the whole output is saved first (N27)** `[C8]` | "LG's build failed, or was not done 45 minutes after RS started." / "LG is not the machine the plan built; its full output is in the results." Both end "Delete LG, then RS." `[C1]` `[C8]` |
| 10 | The RS-to-LG key (R1.md's own condition C4; row B12) | on RS: `cat .ssh/npt_lg.pub`; on LG, with `<publine>` as stdin: `sudo -n /usr/local/sbin/npt-ctl loadkey <RS>`; on RS: `grep -qxF '<hostline>' .ssh/known_hosts \|\| echo '<hostline>' >> .ssh/known_hosts` | fg | the script's own | `<publine>` and `<hostline>` match their patterns (N28); loadkey prints the fingerprint (npt-ctl:198); the line present once | "RS's key could not be set on LG. Delete LG, then RS." |
| 11 | One IPv6 fetch from LG (row B13) | on LG: `curl -6 -sS -o /dev/null -w '%{http_code}' --max-time 10 https://github.com` | fg | 10 s (PROMPT:64-65) | `200`; **a failure stops** `[rev 3]` | "LG cannot reach the internet over IPv6. Delete LG, then RS." `[rev 3]` |
| 12 | `r1.sh bringup` (rows B15-B17) | first, as its own call, `pgrep -u npt -f 'r1[.]sh'` (prints nothing: N15); then `set -C; setsid nohup R1SH bringup < /dev/null > OUT/run-bringup.out 2>&1 &` (N16) | **detached** `[C8]` | r1.sh's short waits (r1.sh:293-305, :314, :492; npt-load-ctl:81); the script's own bound, 10 min | first trace `OUT/run-bringup.out`; the end is the process gone; then `done` and no `STOP` → `c5.txt`; `dist.txt` "dist: equal to the expected list (N files)" and no `DIST-DIFFERS`; `alone.txt` "alone 1: …" and no `TIMING-INVALID` (r1.sh:488-526) | C5: "A firewall is not in force. No room was opened. Delete LG, then RS." DIFFERS: "RS built a page that differs from the reviewed one. Delete LG, then RS." `alone` 0: "The game tick's CPU on RS is not free (alone 0). Delete LG, then RS." Other: "Bring-up failed; its output is in the results. Delete LG, then RS." |
| 13 | LGB, E and the return time (row B14) | on LG: `grep btime /proc/stat`; on RS: `R1SH lg-boot <s>` | fg | lg-boot takes a boot within 6 h (r1.sh:900) | `<s>` is 10 digits; `bringup/lg-boot.txt` holds it (:901); E = LGB + 3:55 and the return time E − 0:30 printed (N12) `[C1]` | "LG's boot time could not be recorded. Delete LG, then RS." |
| 14a | The trial's fit gate (N4, N7) `[C4]` | (local: the clock) | local | now ≤ D − 2:30 and now ≤ E − 1:25 `[C4]`; the 35-minute rule struck `[C4]` | both hold | a miss: path M1 below `[C4]` |
| 14 | The trial: one direct `r1.sh probe`, never judged (row B18) | first `pgrep -u npt -f 'r1[.]sh'` (nothing: N15); then `set -C; setsid nohup R1SH probe < /dev/null > OUT/run-trial.out 2>&1 &` (N16) | **detached** `[C8]` | the script's bound **25 min** `[C4]` (r1.sh's: the probe's exit within 852 s, :580-585; LG's end within 120 s, :589) | after the process has ended `[C5]`: **(1)** `exit.txt` reads exactly `probe exit: nonzero 0`; **(2)** `presence.txt` holds the six lines `P0: present at both edges` to `B1: present at both edges`, no line containing `INVALID`, and no `INVALID-presence.txt` beside it; **(3)** its line `report P1 (never judged): rise 0, …` is there. **The P1 trip is checked first:** a line `report P1 (never judged): rise <n>` with an integer n above 0 trips, whatever any other line names. summary.txt carries every `report` line and every `P1` line as printed `[C5]` | P1 trip: "The trial tripped the P1 drop rule. Its numbers are in the results for the advisor's reading. The counted run did not start, and nothing in the probe changes before your answer. Delete LG, then RS." Every other failure, an unread rise or a missing `report P1` line included: "The trial probe failed; the counted run did not start. Delete LG, then RS." `[C5]` Then row 14s |
| 14s | On a stop at row 14: the trial kept `[C3]` | once the trial's process has ended: `cd OUT && tar -czf trial.tar.gz r1/probe run-trial.out; sha256sum trial.tar.gz; sha256sum r1/probe/presence.txt r1/probe/exit.txt` (each `;`, as row 20, so a file the trial never wrote cannot skip the tarball's hash) | fg | the script's own. If the process still lives at row 14's 25-minute bound, it cannot be halted (no kill: r1.sh:5-7); 14s waits up to 5 more minutes for it to end, then tars what exists and names the trial as cut | the tarball lies outside `results/r1`, its SHA-256 printed; a missing TRIAL file named, not a stop; **no collect runs**, because trial files still sit in `results/r1` `[C3]` | (part of row 14's stop; then rows 21-24 on the copies, as path M1) |
| 15 | Move the trial out (P2, T3) | `mkdir OUT/trial && find OUT/r1/probe -mindepth 1 -maxdepth 1 ! -name attempts -exec mv -t OUT/trial/ {} + && cp OUT/run-trial.out OUT/trial/` | fg | the script's own | `OUT/r1/probe` holds only `attempts`, with one line; `OUT/trial/presence.txt` present; an existing `OUT/trial` means done (resume) | "The trial's files could not be moved aside; the counted run did not start. Delete LG, then RS." |
| 15b | The trial's tarball `[C3]` | `cd OUT && tar -czf trial.tar.gz trial && sha256sum trial.tar.gz trial/presence.txt trial/exit.txt` | fg | the script's own | the tarball outside `results/r1`; RS's three SHA-256 lines kept for row 21 (N13) `[C3]` | "The trial's files could not be packed; the counted run did not start. Delete LG, then RS." |
| 16a | `chain server`'s fit gate (N5, N8) `[C4]` | (local: the clock) | local | now ≤ D − 2:00 and now ≤ E − 1:00 `[C4]` | both hold | a miss: path M2 below `[C4]` |
| 16 | The counted server chain (row H1) | first `pgrep -u npt -f 'r1[.]sh'` (nothing: N15); then `R1SH chain server` | fg call; r1.sh detaches the chain itself (r1.sh:924-925) | the blocks at R1's figures, about 92 min with S14's 48 `[C4]` (R1:32-37, :320-322); r1.sh's own 20-minute guards stay r1.sh's (r1.sh:75-86) `[C4]` | `chain/server.chain.log` appears; `R1SH chain-status` polled until `chain/server.ended` (:854, :928-935); the counted probe's `attempts` gains line 2 and its logs read `-a2` | **Not a stop** `[rev 3]`: a block marked `stopped` is a summary line ("A server block stopped; see the summary"), and r1.sh's chain rule goes on. The one stop is the `chain` call itself refusing (a non-zero exit with "bring-up is not done", "bring-up stopped (C5)" or "the … chain still runs": r1.sh:914-922): "The server chain could not be started. Delete LG, then RS, by your README times." |
| 17 | The laptop ping (row W9's laptop half) | (local) `ping.exe -n 100 <LG>`, as soon as every LG block (headers, probe, calibrate, ds-selftest) reads done or stopped, whether S14 is running or the chain has ended, so no LG-loaded block runs beside it (R1:105-107, :119) | local | about 100 s (msg-1204:57) | the "Packets" and "Approximate round trip times" lines kept (operations.md:5-15) | (no stop) |
| 17b | "LG is free" `[C1]` | (local) | local | (none) | printed once the ping has run and every LG block of the server chain reads done or stopped `[C1]` (N24) | (no stop: the README's "LG goes first, at once when he is back if the screen says 'LG is free'" `[C1]`) |
| 18a | The bites' fit gate (N6) `[C4]` | (local: the clock) | local | now ≤ D − 0:30 `[C4]` | it holds | a miss: path M3 below `[C4]` |
| 18 | The bites chain (row H3) | after `server.ended`: `R1SH chain bites`. r1.sh's own chain rule decides on a stopped server block; the script does not step in `[rev 3]` | fg call; detached by r1.sh (:924) | 0.10 h (R1:43); the same r1.sh guards | `chain/bites.ended`; `bites` reads `done` | **Not a stop** `[rev 3]`: a `stopped` bites block is a summary line. The one stop is the `chain` call refusing (r1.sh:914-922): "The bites could not be started; the rest is collected." |
| 19a | No trial files in `results/r1` before collect (N23) `[C3]` | `test -d OUT/trial && find OUT/r1/probe -name 'room-02.jsonl' -o -name 'super-02.jsonl' -o -name 'room-02-[PB][0-9].jsonl' -o -name 'load-02.jsonl'` | fg | the script's own | `OUT/trial` exists, and the `find` prints nothing (only the counted `-a2` names remain) `[C3]` | "Trial files are still in the judged folder, so collect was not run. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report." `[C2]` `[C3]` |
| 19 | `r1.sh collect` (rows T1, H2) | after both chains have ended (or path M3): `setsid nohup R1SH collect < /dev/null > OUT/run-collect.out 2>&1 &`. One collect after both chains; the early collect after the server chain is dropped `[rev 3]` `[C6]` | **detached** `[C8]` | the script's bound 15 min `[C4]` (no frozen limit; R1:120); no other r1.sh command while it runs (msg-1204:53-54) | the process ended; `collect/tarball.sha256` present and newer than `collect/judge.txt` (:805, :846) | **"Collect did not finish on RS. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report."** `[C2]` |
| 20 | RS-side checksums (Q5 (b)) | `cd OUT/r1 && sha256sum collect/* probe/presence.txt ds-selftest/ws_split.txt bringup/facts.txt; find s14 -type f -exec sha256sum {} +` | fg | the script's own | one `<hex>  <path>` line per file; a missing file named, not a stop | (no stop) |
| 21 | Copy the results (rows T1, T2) | (local) `scp.exe -F … npt-rs:/var/lib/npt/results/r1.tar.gz <run>\raw`; `scp.exe -F … npt-rs:/var/lib/npt/results/trial.tar.gz <run>\raw` `[C3]`; each selected file and `s14/` by `scp -r`; `OUT/trial/presence.txt` and `OUT/trial/exit.txt` (or, after a row 14 stop, `OUT/r1/probe/`'s two) saved as `TRIAL-presence.txt` and `TRIAL-exit.txt` `[C3]` `[C8]` | local | msg-1204:57; the script's own | each copy's SHA-256 (Get-FileHash, lower-cased) equals RS's line; r1.tar.gz's equals `collect/tarball.sha256`; **trial.tar.gz's equals row 15b's (or 14s's) line (N13)**, and it is listed in SHA256SUMS `[C3]`. The two TRIAL files keep their bytes, so their hashes match RS's lines | **"A copied file does not match RS's checksum. No results file was made. Delete LG, then RS, by your README times."** `[C2]` |
| 22 | The redaction of `s14/` (row T3) | (local) `node.exe <frozen>\ops\operator\redact-check.mjs <run>\r1\s14`; **skipped when no `s14/` was copied** (paths M1 and M2, a row 14 stop), and summary.txt names it skipped `[C4]` | local | the script's own | its whole output saved with `Out-File -Encoding utf8` as `s14-redact.txt`, last line `… checked, 0 finding(s)` (PROMPT:124-127) | "A server address or a secret was found in S14's files. No results file was made. Delete LG, then RS, by your README times." `[C2]` |
| 23 | The redaction of the whole folder (row T4) | (local) `node.exe <frozen>\…\redact-check.mjs --vms <vms.txt> <run>\results` | local | the script's own | exit 0 (redact-check.mjs:20) | "A finding in the results (an address, a token or a key). No results file was made. Delete LG, then RS, by your README times." `[C2]` |
| 24 | SHA256SUMS, the archive and the summary (Q5 (b), row T9) | (local) | local | the script's own | `SHA256SUMS` in sha256sum's own format, equal to RS's lines for RS's files and listing trial.tar.gz `[C3]` under a `raw/` path, with r1.tar.gz, both never sent. The container check is then `sha256sum -c --ignore-missing` plus a check that every listed file outside `raw/` is present (a C3-against-C10 misfit, named); the archive made; its SHA-256 printed; summary.txt with the three lines and every trial `report` and `P1` line `[C5]` | "The results file could not be made. Delete LG, then RS, by your README times." `[C2]` |
| 25 | The end | (local) | local | before the return time | the run's known-hosts file deleted (row T10); the key's two files left for him (row T11) | **"Done. Delete LG, then RS, by your README times; the key in Hetzner and its two files; your address out of the two rules (fw-rs TCP 22, fw-lg ICMP); then send the results file."** `[C1]` `[C7]` `[C8]` |

**C4's miss paths** `[C4]`
| Path | At | What follows | A stop tells him |
|---|---|---|---|
| M1 | row 14a (N4 or N7), before any trial | nothing more starts, and `collect` is not run. The script copies `results/r1/bringup` to the raw folder, with RS-side SHA-256 lines first, and rows 22-24 run on those copies. If row 14 stopped instead, row 14s's trial tarball goes too | "Not enough time is left before the delete-bys for the trial and the counted run. Nothing more starts. Delete LG, then RS, by your README times." |
| M2 | row 16a (N5 or N8), after a passed trial | the same, with C3's trial tarball (row 15b) copied as well | "Not enough time is left before the delete-bys for the counted server chain. Nothing more starts. Delete LG, then RS, by your README times." |
| M3 | row 18a (N6) | the bites are not started; rows 19-24 run as after a normal end; the bites read NOT-RUN in the report | "Too little time is left for the bites before RS's delete-by. They were not run; the rest is collected." |

**Counts:** 35 rows (rows 0-25 plus 1a, 14a, 14s, 15b, 16a, 17b, 18a, 19a), and 3 miss paths. Changed or new by a
condition:
- C1: rows 2-5, 9, 13, 17b and 25;
- C2: rows 19, 19a and 21-24;
- C3: rows 14s, 15b, 19a, 21 and 24;
- C4: rows 14a, 14, 16a, 16, 18a and 19, and M1-M3;
- C5: rows 14 and 24;
- C6: row 19;
- C7: row 25;
- C8: rows 0, 6, 7, 9, 12, 14, 19, 21 and 25;
- rev 3: rows 1a, 2, 11 and 18.

### U1.2 C9's N ids: the checks the passes and the conditions add (none is a section-1 row)
| Id | What it checks | Where it lives |
|---|---|---|
| N1 | Get-AuthenticodeSignature is Valid, with the expected signer, for node.exe, ssh.exe, scp.exe, ssh-keygen.exe, ssh-keyscan.exe and curl.exe (rev 3's Q8; P7) | preflight PF4; run row 0 |
| N2 | LG's console confirm: vms.txt's LG address equals the console's `npt-lg` Primary IP, by his `y` (rev 3's Q3) | run row 1a; the README's create step |
| N3 | The 5.1 refusal: `$PSVersionTable.PSVersion` is 5.1 and `PSEdition` is Desktop; any 7.x refuses (rev 3; T6) | preflight PF1; run row 0 |
| N4 | C4's gate: the trial starts only if now ≤ D − 2:30 | run row 14a |
| N5 | C4's gate: `chain server` starts only if now ≤ D − 2:00 | run row 16a |
| N6 | C4's gate: `chain bites` starts only if now ≤ D − 0:30 | run row 18a |
| N7 | C4's gate: the trial starts only if now ≤ E − 1:25 | run row 14a |
| N8 | C4's gate: `chain server` starts only if now ≤ E − 1:00 | run row 16a |
| N9 | The explicit child environment: PATH is only System32, System32\OpenSSH and Node's folder; `NODE_OPTIONS` and the proxy variables removed (C8 (e)) | preflight PF7; run row 0; every child call |
| N10 | Every cmdlet is called module-qualified (C8 (e); security-auto-mode.md:505) | a source check in tests/ (C9's test); the whole script |
| N11 | The run's own known-hosts file is both `UserKnownHostsFile` and `GlobalKnownHostsFile`, with `StrictHostKeyChecking yes` (rev 3's Q3) | preflight PF10 (`ssh -G`); run rows 2 and 8 |
| N12 | The boot-time clock reads (C1): RS's `uptime -s` gives T0 and D; LG's `btime` gives LGB, E and the return time E − 0:30 | run rows 3, 5 and 13 |
| N13 | The trial tarball's SHA-256 on the laptop equals RS's line, and it is listed in SHA256SUMS (C3) | run rows 14s, 15b and 21 |
| N14 | The single-instance lock and the write-ahead journal; on a second start, T4's three states read from RS's markers (P5, T4) | preflight PF12 (replay); run row 0 and every never-re-issue step |
| N15 | No live r1.sh before a start (`pgrep -u npt -f 'r1[.]sh'`, its own call) (fourth pass) | run rows 12, 14 and 16 |
| N16 | The once-only gate on a detached start (`set -C` on its output file) (fourth pass; rev 3: its behaviour shown in the container test) | run rows 12 and 14 |
| N17 | Windows' "system required" request (SetThreadExecutionState, no admin) is held for the whole run (rev 3) | preflight PF11; run row 0 |
| N18 | ProxyJump on Windows: `ssh.exe -G npt-lg` with the run's config shows the resolved jump through `npt-rs` and the run's key and known-hosts files (rev 3). Which ssh binary the jump starts, and whether `-F` reaches it, stay unverified until run row 8 | preflight PF10 |
| N19 | 5.1's native stderr behaviour, tested once under `$ErrorActionPreference = 'Stop'` with no redirection (P6) | preflight PF8 |
| N20 | The arguments each fixed remote command reaches a native program with, shown through node's argv echo and compared with the intended text (T6) | preflight PF9 |
| N21 | The SAMPLE round trip: the sample archive's SHA256SUMS checked by `sha256sum -c` in the container, and its results against the expected list (rev 3's Q8; C10) | preflight PF14; his drop into the chat |
| N22 | Every replayed line and the sample archive are stamped REPLAY or SAMPLE, and `run` never replays (rev 3) | preflight PF12-PF14; a source check |
| N23 | Collect never runs while trial files sit in `results/r1` (C3) | run row 19a; the stop paths M1 and M2 and row 14s |
| N24 | "LG is free" printed only once the ping has run and every LG block of the server chain reads done or stopped (C1) | run row 17b |
| N25 | The stop path: rows 22-24's redactions and checksums run on whatever a stop leaves before any file is sendable (fourth pass) | every stop; paths M1-M3 |
| N26 | The TRIAL stamp: only `TRIAL-presence.txt` and `TRIAL-exit.txt` from the trial go in the file he drops; trial.tar.gz stays in the raw folder, never sent (C3) | run rows 21 and 24 |
| N27 | On a mismatch at rows 6, 7 or 9, the whole actual output is saved in the results before the stop (C8 (f)) | run rows 6, 7 and 9 |
| N28 | Each value put into a command (IPv4, 10-digit boot, key and host lines) matches its strict pattern first (T6) | run rows 7, 10 and 13; every templated call |
| N29 | The .ps1 and the README's command lines are 7-bit ASCII (C9) | tests/ only |
| N30 | The fixed remote commands hold no double quote and no backslash (T6) | tests/ (a source check); preflight PF9 |

| N31 | His fetch, check and start of the script: Get-FileHash against READY's SHA-256, then `preflight` (and later `run`) with `-NoProfile -ExecutionPolicy Bypass` (rev 3's Q6; C8 (a)) | the README; preflight PF0 |

31 N ids. N29 and N30 are test-only, and N10 is a source rule, so C9's "every N id is in the script" cannot hold
literally for those three. N31 is a README step.

### U1.3 C10's preflight: ordered steps, then the replay branches it asserts
When: on a day before the run, after READY and before his approvals paste, which names the commit this preflight ran
(C8 (a)). It needs no machine, and a failure costs nothing.

| # | Step | Exact command or call | Pass rule | A failure tells him |
|---|---|---|---|---|
| PF0 | He checks the script, then starts it (README) | `(Microsoft.PowerShell.Utility\Get-FileHash <path> -Algorithm SHA256).Hash`, against READY's SHA-256; then `powershell -NoProfile -ExecutionPolicy Bypass -File <path> preflight` | equal | "This is not the reviewed script. Do not run it; tell me." |
| PF1 | The host (N3) | `$PSVersionTable.PSVersion`, `$PSVersionTable.PSEdition` | 5.1, Desktop | "This PowerShell is not Windows PowerShell 5.1. Start it from the plain 'Windows PowerShell' window." |
| PF2 | Not elevated (row A10) | `[bool](whoami.exe /groups \| Microsoft.PowerShell.Utility\Select-String S-1-16-12288)` | False | "This window runs as administrator. Close it and open a normal one." |
| PF3 | The frozen files (rows A4, A7) | `Microsoft.PowerShell.Utility\Get-FileHash` on each file of A4's list in `.gate\npt-run`, and on `redact-check.mjs` | each equals the script's d17acc97 value (redact-check 2609bc87…) | "A frozen file differs from the pinned commit: <file>. Tell me." |
| PF4 | The trusted programs (N1) | `Microsoft.PowerShell.Security\Get-AuthenticodeSignature` on node.exe, ssh.exe, scp.exe, ssh-keygen.exe, ssh-keyscan.exe, curl.exe, by full path | `Status` Valid; the signer's subject as expected (Microsoft for Windows' programs; the OpenJS Foundation for node.exe, expected value to confirm) | "<program> is not signed as expected. Tell me." |
| PF5 | vms.txt (row B6) | read `~\npt-operator\vms.txt` | exactly two plain IPv4s (N28) | "vms.txt does not hold the two kept addresses." |
| PF6 | The laptop's firewall (row A5) | `NetConnection\Get-NetConnectionProfile` (its module per learn.microsoft.com, read 2026-12-07); `NetSecurity\Get-NetFirewallProfile -PolicyStore ActiveStore`; `NetSecurity\Get-NetFirewallRule -Direction Inbound -Enabled True -Action Allow \| NetSecurity\Get-NetFirewallApplicationFilter` | the active profile enabled with inbound blocked; no allow rule names node.exe | "Your laptop's firewall lets something in that the run must not have: <rule>. Tell me." |
| PF7 | The explicit environment (N9) | the script builds the child environment and prints its PATH | PATH is exactly System32, System32\OpenSSH and Node's folder; no `NODE_OPTIONS`, `HTTP(S)_PROXY` or `ALL_PROXY` | "The run's environment could not be set." |
| PF8 | 5.1's stderr behaviour (N19) | `& 'C:\Windows\System32\OpenSSH\ssh.exe' -V` under `$ErrorActionPreference = 'Stop'`, no redirection; `$LASTEXITCODE` on the next line | no terminating error; `$LASTEXITCODE` 0; the version printed | "PowerShell treats ssh's messages as errors here. Tell me." |
| PF9 | The argument passing (N20, N30) | each fixed remote command passed to `node.exe -e 'console.log(JSON.stringify(process.argv.slice(1)))'`, the same way it will go to ssh.exe | node receives the command text unchanged, one argument each | "A command would reach ssh changed: <command>. Tell me." |
| PF10 | The SSH settings (N11, N18) | `ssh.exe -F <run>\ssh_config -G npt-rs` and `… -G npt-lg` (a sample key path) | `identitiesonly yes`, `forwardagent no`, `stricthostkeychecking yes` (true), `userknownhostsfile` and `globalknownhostsfile` both the run's file, `proxyjump npt-rs` for `npt-lg`, `batchmode yes`, `connecttimeout 10`. `-G` prints resolved options only (from memory): which ssh binary the jump starts, and whether `-F` reaches it, stay unverified until run row 8 | "The SSH settings did not resolve as planned: <key>. Tell me." |
| PF11 | Staying awake (N17) | SetThreadExecutionState with "system required", through Add-Type | a non-zero return | "Windows refused to keep the laptop awake; keep it plugged in and active." |
| PF12 | The replay walk (N14, N22) | `run`'s whole table in replay mode, from the transcript, every branch below | each branch's stop or pass is the expected one; every line stamped REPLAY | "The script's own walk found a fault: <branch>. Tell me; no machine is needed to fix it." |
| PF13 | The DoH read live (row B6) | row 1's `curl.exe` call | the answer holds vms.txt's RS address | "rs.nt does not point at npt-rs's kept address. Tell me before the run day." |
| PF14 | The SAMPLE archive (N21) | rows 22-24 on the walk's results: both redactions, SHA256SUMS, the archive, its SHA-256 printed; each branch's result inside, stamped SAMPLE | both redactions clean; the archive made | "The sample results file could not be made. Tell me." His step: drop the SAMPLE file into the chat, where it is checked with `sha256sum -c` and against the expected list (C10) |

**The replay branches PF12 asserts** (C10), each with its expected stop or pass, and each result in the SAMPLE archive:
- **A clean run:** every row passes; summary.txt and the archive as expected.
- **Every stop in run's table**, with the expected text:
  - rows 0, 1, 1a, 2 (mismatch and 15 minutes), 3, 4 (FAILED and 45 minutes), 5 and 6 to 13;
  - row 12's four stops: C5, DIFFERS, `alone` 0, other;
  - row 14's two stops, each followed by row 14s;
  - rows 15 and 15b; rows 16 and 18 only as the `chain` call refusing (a `stopped` block is a summary line, not a
    stop); then 19a, 19 and 21 to 24, with row 22 skipped on the short paths.
- **Resume, in T4's three states**, each at a never-re-issue step (bringup, the trial, a chain, collect):
  1. no trace on RS: it starts;
  2. an end marker: it skips;
  3. a trace with no end marker: with a live process it waits, and with none it refuses and names the step.
  Also a second `run` start while one runs: the lock refuses.
- **The P1 trip:** `report P1 (never judged): rise 3, …` with all six legs present: P1 text.
- **A trip behind an earlier P1 INVALID line** (C5): `P1: INVALID: a slack or policy read … is missing` together with
  `report P1 (never judged): rise 2, …`: still P1 text. Also `rise unread` (the other text) and a missing `report P1`
  line (the other text).
- **C5's exit rule:** `probe exit: nonzero 1` with six present legs and rise 0: the other text.
- **Each of C4's misses:** N4 and N7 at row 14a (path M1); N5 and N8 at row 16a (path M2); N6 at row 18a (path M3).
  Each is forced by the replay clock set just past its bound, and each gives its path's text.

### U1.4 tests/rows.json (rev 4's kinds, T1 and T2 applied, under D1 (a); no row open)
**Kinds:**
- `kept`: a script check or step.
- `his`: in the README; any script part beside it is named.
- `dropped`: on the dropped list, with its group from T2.
- `moved`: to the main session.
- `partial`: with `kept`, `dropped` and, for W9, `moved` parts.

`d1` marks a row whose kind depends on D1 (U1.5).

```json
{
  "schema": 1,
  "basis": "rev 4 (C1-C12) with T1 and T2 applied, D1 (a); d17acc97 for the frozen sources",
  "rows": [
    {"id": "A1", "kind": "dropped", "group": "T2 (i)", "why": "no Claude session (his words)"},
    {"id": "A2", "kind": "dropped", "group": "T2 (i)", "why": "no settings, hash or restart checks (his words)"},
    {"id": "A3", "kind": "dropped", "group": "T2 (i)", "why": "no session to read a saved answer"},
    {"id": "A4", "kind": "partial", "kept": "SHA-256 of every frozen file the script uses (PF3, row 0)", "dropped": "the run worktree's CLAUDE.md/.claude equal to main's", "group": "T2 (iii)"},
    {"id": "A5", "kind": "kept", "where": "PF6, row 0"},
    {"id": "A6", "kind": "dropped", "group": "T2 (iv)", "why": "no browser or driver runs", "d1": true},
    {"id": "A7", "kind": "partial", "kept": "redact-check's own SHA-256 (PF3, row 0)", "dropped": "the pre-push hook and core.hooksPath", "group": "T2 (iii)"},
    {"id": "A8", "kind": "dropped", "group": "T2 (i)", "why": "no session"},
    {"id": "A9", "kind": "dropped", "group": "T2 (i)", "why": "as a rule: his words invert it; chains still run detached on RS"},
    {"id": "A10", "kind": "kept", "where": "PF2, row 0"},
    {"id": "A11", "kind": "dropped", "group": "T2 (v)", "why": "plain throwaway key, no agent; the security-auditor rules"},
    {"id": "A12", "kind": "dropped", "group": "T2 (i)", "why": "no session, no git"},
    {"id": "A13", "kind": "dropped", "group": "T2 (i)", "why": "no session, no git; intents kept by row A4 and ssh -F"},
    {"id": "A14", "kind": "dropped", "group": "T2 (iv)", "why": "no npm package runs; Stop B's open audit sign-off returns at R8 (C6 (1))", "d1": true},
    {"id": "A15", "kind": "dropped", "group": "T2 (i)", "why": "a test of a session's prompting"},
    {"id": "A16", "kind": "dropped", "group": "T2 (iv)", "why": "npm is not run", "d1": true},
    {"id": "B1", "kind": "his", "note": "his address into two rules, fw-rs TCP 22 and fw-lg ICMP; counts fw-rs 1, 1, 1, 1 and fw-lg 1, 1 (C7)", "d1": true},
    {"id": "B2", "kind": "his", "note": "make the throwaway key"},
    {"id": "B3", "kind": "his", "note": "create LG, then RS; note L and S (C1); tick only the new key (C8 (c))"},
    {"id": "B4", "kind": "his", "note": "fallback: paste the cloud config from the run worktree"},
    {"id": "B5", "kind": "his", "note": "start run"},
    {"id": "B6", "kind": "kept", "where": "rows 0 and 1, PF5, PF13"},
    {"id": "B7", "kind": "his", "note": "types the fingerprint's last group; the scan, print and pin are run rows 2 and 5"},
    {"id": "B8", "kind": "kept", "where": "row 4"},
    {"id": "B9", "kind": "kept", "where": "row 7"},
    {"id": "B10", "kind": "kept", "where": "rows 6 and 9"},
    {"id": "B11", "kind": "kept", "where": "rows 8 and 9"},
    {"id": "B12", "kind": "partial", "kept": "the RS-to-LG key and LG's known_hosts line (row 10)", "dropped": "the session's wording rule on .ssh", "group": "T2 (iii)"},
    {"id": "B13", "kind": "kept", "where": "row 11 (a failure stops)"},
    {"id": "B14", "kind": "partial", "kept": "the boot reads, D, E, lg-boot and the printed return time (rows 3, 5, 13)", "dropped": "the 30-minute warnings", "group": "T2 (iii)"},
    {"id": "B15", "kind": "kept", "where": "row 12"},
    {"id": "B16", "kind": "kept", "where": "row 12 (alone 0 stops)"},
    {"id": "B17", "kind": "kept", "where": "row 12 (DIFFERS stops)"},
    {"id": "B18", "kind": "kept", "where": "rows 14a-15b (the trial)"},
    {"id": "C1", "kind": "dropped", "group": "T2 (iv)", "why": "no order; to R8", "d1": true},
    {"id": "C2", "kind": "dropped", "group": "T2 (iv)", "why": "no order; the agreement moves to R8", "d1": true},
    {"id": "C3", "kind": "dropped", "group": "T2 (iv)", "why": "no order", "d1": true},
    {"id": "C4", "kind": "dropped", "group": "T2 (iv)", "why": "no order", "d1": true},
    {"id": "C5", "kind": "dropped", "group": "T2 (iv)", "why": "no order", "d1": true},
    {"id": "C6", "kind": "dropped", "group": "T2 (iv)", "why": "no page host; row 2's console compare stands in", "d1": true},
    {"id": "C7", "kind": "dropped", "group": "T2 (iv)", "why": "no order", "d1": true},
    {"id": "C8", "kind": "dropped", "group": "T2 (iv)", "why": "no order", "d1": true},
    {"id": "D1", "kind": "his", "note": "the cap in his approvals paste; the script holds no Hetzner token"},
    {"id": "D2", "kind": "kept", "where": "C4's gates and r1.sh's guards (rows 14a, 16a, 18a)"},
    {"id": "D3", "kind": "his", "note": "Hetzner refuses the machines: R1 waits"},
    {"id": "D4", "kind": "kept", "where": "rows 4 and 9 stop; re-creating is his"},
    {"id": "D5", "kind": "his", "note": "Hetzner's console down at teardown"},
    {"id": "D6", "kind": "his", "note": "the costs reading, after R5"},
    {"id": "G1", "kind": "his", "note": "his approvals paste at the script's commit, after preflight (C8 (a))"},
    {"id": "G2", "kind": "dropped", "group": "T2 (i)", "why": "no session"},
    {"id": "G3", "kind": "dropped", "group": "T2 (i)", "why": "no session"},
    {"id": "G4", "kind": "kept", "where": "the run worktree as the frozen tree (row A4)", "note": "its results-worktree half is dropped by his words but is on no T2 list"},
    {"id": "G5", "kind": "dropped", "group": "T2 (i)", "why": "no session; intents kept by what the script holds"},
    {"id": "G6", "kind": "dropped", "group": "T2 (v)", "why": "plain throwaway key; the security-auditor rules"},
    {"id": "G7", "kind": "kept", "where": "by construction (C9's test reads the script)"},
    {"id": "G8", "kind": "kept", "where": "the key's path goes to ssh only"},
    {"id": "G9", "kind": "dropped", "group": "T2 (i)", "why": "as a rule: no reader; the raw tarball stays out of the results"},
    {"id": "G10", "kind": "kept", "where": "rows 22-23; no address asked"},
    {"id": "G11", "kind": "kept", "where": "fixed patterns only (N28)"},
    {"id": "G12", "kind": "dropped", "group": "T2 (i)", "why": "his words: the run copy stays pinned"},
    {"id": "G13", "kind": "dropped", "group": "T2 (i)", "why": "no git"},
    {"id": "G14", "kind": "his", "note": "the old npt-operator key unticked (C8 (c)); the close after the last run"},
    {"id": "G15", "kind": "kept", "where": "any step that cannot run stops"},
    {"id": "H1", "kind": "kept", "where": "rows 16a-16"},
    {"id": "H2", "kind": "partial", "kept": "chain-status polling and one collect after both chains (rows 16, 19)", "dropped": "the early collect after the server chain (NC-SB-18)", "group": "C6 (2)", "d1": true},
    {"id": "H3", "kind": "kept", "where": "rows 18a-18"},
    {"id": "H4", "kind": "kept", "where": "r1.sh's own rules; the script does not judge"},
    {"id": "H5", "kind": "moved", "to": "the main session: S14's model side in the container", "group": "T2 (ii)"},
    {"id": "T1", "kind": "kept", "where": "rows 19 and 21"},
    {"id": "T2", "kind": "kept", "where": "rows 20 and 21"},
    {"id": "T3", "kind": "kept", "where": "row 22"},
    {"id": "T4", "kind": "partial", "kept": "redact-check over the whole results folder with vms.txt (row 23)", "dropped": "the hook's refusal of any branch but claude/npt-results", "group": "T2 (iii)"},
    {"id": "T5", "kind": "dropped", "group": "T2 (i)", "why": "no push"},
    {"id": "T6", "kind": "dropped", "group": "T2 (i)", "why": "no push; the results file replaces it"},
    {"id": "T7", "kind": "his", "note": "delete LG, then RS, by the README times (C1)"},
    {"id": "T8", "kind": "dropped", "group": "T2 (iv)", "why": "no Brave link files", "d1": true},
    {"id": "T9", "kind": "kept", "where": "row 24"},
    {"id": "T10", "kind": "his", "note": "his address out of the two rules (C7); and kept: the run's known-hosts file deleted (row 25)", "d1": true},
    {"id": "T11", "kind": "his", "note": "the key in Hetzner and its two local files (C8 (c))"},
    {"id": "T12", "kind": "his", "note": "drop the results file into the chat"},
    {"id": "T13", "kind": "kept", "where": "the raw tarball stays in the raw folder, never sent"},
    {"id": "W1", "kind": "dropped", "group": "T2 (iv)", "why": "no page host", "d1": true},
    {"id": "W2", "kind": "dropped", "group": "T2 (iv)", "why": "no browser script; was a T2 (iii) partial", "d1": true},
    {"id": "W3", "kind": "dropped", "group": "T2 (iv)", "why": "no page host; R8", "d1": true},
    {"id": "W4", "kind": "dropped", "group": "T2 (iv)", "why": "no page host; Brave to R8", "d1": true},
    {"id": "W5", "kind": "dropped", "group": "T2 (iv)", "why": "no page host; R8", "d1": true},
    {"id": "W6", "kind": "dropped", "group": "T2 (iv)", "why": "no page host; Brave to R8", "d1": true},
    {"id": "W7", "kind": "dropped", "group": "T2 (iv)", "why": "no page host; R8", "d1": true},
    {"id": "W8", "kind": "dropped", "group": "T2 (iv)", "why": "no page host; Brave to R8", "d1": true},
    {"id": "W9", "kind": "partial", "kept": "the laptop's ping (row 17)", "dropped": "the PC's ping: him at the PC mid-run; no planned run holds PM-0006-12's MP part", "moved": "the person event, to the main session", "group": "T2 (ii) and (iv)", "d1": true},
    {"id": "W10", "kind": "dropped", "group": "T2 (iv)", "why": "no page host; R8", "d1": true},
    {"id": "W11", "kind": "dropped", "group": "T2 (iv)", "why": "no browser reading", "d1": true},
    {"id": "W12", "kind": "dropped", "group": "T2 (iv)", "why": "no browser leg; was a T2 (iii) partial", "d1": true},
    {"id": "W13", "kind": "dropped", "group": "T2 (iv)", "why": "no driver runs", "d1": true},
    {"id": "W14", "kind": "dropped", "group": "T2 (iv)", "why": "no browser runs", "d1": true},
    {"id": "W15", "kind": "dropped", "group": "T2 (iv)", "why": "no browser attempt", "d1": true}
  ],
  "partials": ["A4", "A7", "B12", "B14", "H2", "T4", "W9"],
  "moved": ["H5", "W9 (its person event)"]
}
```

### U1.5 The D1-dependent data, in one block
Everything below is read by the script as data. A 1b or 1c answer replaces these values. What it cannot replace is
listed after the block.

```json
{
  "schema": 1,
  "d1": "a",
  "rows_dependent": ["A6", "A14", "A16", "B1", "C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8", "H2", "T8", "T10",
    "W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10", "W11", "W12", "W13", "W14", "W15"],
  "fit_gates": {
    "source": "C4",
    "figures_min": {"trial_bound": 25, "server_chain": 92, "s14_inside_server_chain": 48, "bites": 6,
      "collect_to_archive": 15, "margin_at_least": 7, "trial_end_to_ds_selftest_start": 35, "lg_guard": 20},
    "against_D": {"trial": "D - 2:30", "chain_server": "D - 2:00", "chain_bites": "D - 0:30"},
    "against_E": {"trial": "E - 1:25", "chain_server": "E - 1:00"},
    "d1b_d1c": "recompute: add the certificate (0.25 h: R1:31) before the trial and the browser legs (R1:38-42) beside S14; the figures above do not hold"
  },
  "firewall_rules_for_his_address": {
    "source": "C7",
    "rules": ["fw-rs TCP 22", "fw-lg ICMP"],
    "source_counts": {"fw-rs": [1, 1, 1, 1], "fw-lg": [1, 1]},
    "named_as": "stricter than R1.md:113",
    "d1b_d1c": {"rules": ["fw-rs TCP 22", "fw-rs UDP 30001-30032", "fw-rs TCP 31000-31032", "fw-lg ICMP"],
      "source_counts": {"fw-rs": [2, 2, 1, 1], "fw-lg": [1, 1]}, "source": "R1.md:113"}
  },
  "collect_schedule": {
    "source": "rev 3's pick; C6 (2)",
    "early_collect_after_server_chain": false,
    "d1b_d1c": "true: PROMPT-R1.md:98-100's collect once the server chain ends, before the browser block (NC-SB-18)"
  },
  "trusted_programs": {
    "source": "N1; P7",
    "signature_checked": ["node.exe", "ssh.exe", "scp.exe", "ssh-keygen.exe", "ssh-keyscan.exe", "curl.exe"],
    "hash_checked_frozen_files": ["redact-check.mjs", "rs.yaml", "lg.yaml", "sudoers.d/npt-lg"],
    "d1b_d1c": "add, after a fresh install with new recorded hashes (rev 4 D1 (b)): chromedriver, msedgedriver, geckodriver, Chrome, Edge, Firefox, npm and node_modules, browsers.json, and the frozen browser scripts (smoke, cert14d, fallback, mds36, lib, config, package*.json); 1b adds the Cloudflare token"
  },
  "hosts_reached": {
    "source": "row G5",
    "list": ["npt-rs (SSH)", "npt-lg (SSH through npt-rs)", "cloudflare-dns.com (row 1)"],
    "d1b_d1c": "add crt.sh, api.certspotter.com, the page host rs.nt.shamblefrontlines.com:31000 (row C6) and registry.npmjs.org (row A14); 1b adds api.cloudflare.com"
  },
  "approvals_paste": {
    "items": ["R1's cap of EUR 1.00 before VAT", "each machine deleted by its creation plus 4 hours"],
    "d1b_d1c": "add Let's Encrypt's Subscriber Agreement (row C2)"
  },
  "his_minutes": {
    "source": "C11's question 2",
    "start": 17, "back": 8, "preflight_day": 3,
    "d1c": "about 10 more, in a second sitting at a clock time"
  },
  "results_selected": {
    "source": "rows T2, T3; C3",
    "from_rs": ["collect/", "probe/presence.txt", "ds-selftest/ws_split.txt", "bringup/facts.txt", "s14/"],
    "laptop_made": ["s14-redact.txt", "summary.txt", "the laptop ping lines", "SHA256SUMS"],
    "trial_sent": ["TRIAL-presence.txt", "TRIAL-exit.txt"],
    "raw_never_sent": ["r1.tar.gz", "trial.tar.gz"],
    "d1b_d1c": "add cert/ (the ledger lines and profiles.txt: rows C1, C5, C7) and the browser records and summaries (rough)"
  },
  "marks_not_run_by_scope": {
    "source": "P3, T5",
    "list": ["PM-0001-14", "PM-0001-29", "PM-0001-36", "PM-0001-56", "PM-0006-25"],
    "note": "NOT-RUN in R1 under every D1 answer; the list is the report's wording"
  },
  "dropped_list_groups": {"T2 (iv)": "present only under D1 (a)", "W9 PC half": "D1 (a): dropped; 1b/1c: still needs him at the PC (Q2)"},
  "timeline_end": {"source": "F3; P1", "script_ends": "T0 + 3:00", "d1b_d1c": "R1.md's 3.55 h day; C4's gates recomputed"}
}
```

**What a 1b or 1c answer cannot change by data alone.** The certificate steps (rows C1-C8) and the browser legs
(W1-W15) are steps that rev 4 does not build (C12: "No certificate or browser code"). Under 1b or 1c they are new rows
and new code, reviewed as such. Data covers the gates, rules, lists, texts and figures above. The flow of `run` changes
only by adding those two step groups.

### Read: D3a (2026-12-08 00:0x UTC)
Reviewer: the advisor agent, its role from main's `.claude/agents/advisor.md` at 6bf2b80c, at xhigh. Read: the section
"## D3 (a): the transcript look, draft" (c475315), security-auto-mode.md:327-347, :384-395 and :511-521,
msg-2026-12-04.md:116-176 (Stop B's grey block), and history.md:9295-9345.

**Verdict: REVISE.** Two Highs, both closed by the replacement lines below.
- Every line is read-only: no write, no set, no Claude session.
- What still goes back: the widened window and its expected list, to the security-auditor for its ruling, since it
  drafted the window.
- Nothing was run here. The 5.1 points below are from memory, marked as such; his first paste is their test.

**Findings.**
- **High: the window misses Monday's session.**
  - The allow sat in the clone's `.claude\settings.local.json` past Saturday. His 12:58 UTC paste on 7 December
    reads `Test-Path` True (history.md:9332-9334), and no move is on record after it.
  - At 12:16 UTC he resumed Claude in the clone (`claude --resume`) and pressed Shift+Tab into auto mode
    (history.md:9313-9318). Every PowerShell git command that session ran also ran unasked.
  - So the window ends when the file left, or now, not at Sat 01:04.
  - Stop B's steps 1-2 also ran in auto mode, approved by the classifier (security-auto-mode.md:407-415). A start at
    4 December covers them at no cost.
- **High: the pattern misses git uses.** `(^|[;|&(]\s*)git ` with `-match` (no `(?m)`) misses five forms:
  - git at the start of a later line of a multi-line command or here-string;
  - after `{` (`if (...) { git -c … }`, `% { git … }`);
  - git followed by a tab, a newline or nothing;
  - `git.exe`;
  - a quoted `& 'git'`.
  - Tested on 11 sample strings in Node (.NET's `\b` and case-insensitive `-match` behave the same for these). The
    draft caught 3 of 8 git uses, and `\bgit\b` caught all 8, with no false hit on GitHub, gh or README.
  - It lists more than "git as a command word", such as `.git\hooks` paths. That is over-inclusive, which is right:
    the security-auditor reads the list.
- **Medium: no timestamps, and no order across files.** The security-auditor's design asks for "the PowerShell tool
  calls … with their timestamps" (security-auto-mode.md:517-518). Stop B is two sessions, split by the restart in
  its step 2 (msg-2026-12-04.md:166-167), and a resume can copy history into a new file. The replacement prints
  "<timestamp> <command>" and sorts out duplicates.
- **Medium: a false stop under the wider window.** Stop B's step 2 set "my GitHub noreply address as this clone's git
  author" (msg-2026-12-04.md:166), a planned `git config user.email` (and perhaps `user.name`). So the stop rule
  reads: any `-c`, and any `config` other than those, or any `alias`.
- **Medium: the expected list.**
  - For the draft's own window it lacks `git -C <results> rev-parse --git-path hooks` (security-auto-mode.md:390)
    and the second attempt 4: the first attempt and its redo (:332-335).
  - Widened, it adds:
    - step 1's `git fetch`, `git worktree add --detach .gate/npt-run d17acc97…`, and start check 4's `git -C`
      `rev-parse` and `diff` reads;
    - step 2's `git config user.email` / `user.name` and the hooks-path read;
    - step 3's attempt 1, a push to the change-set branch, which was denied: denied calls are still tool calls;
    - step 4's orphan branch, add, commit and push;
    - step 8's start check 4 reads in PowerShell, the hooks path, and `git --version`;
    - from Monday's resumed session, none.
- **Low:**
  - `-Filter '*Shamble-Frontlines'` misses a `.gate` worktree's project folder, and two hits break `"$d\*.jsonl"`.
    `-Recurse` also covers subagent transcripts.
  - `Select-String` without `-Encoding UTF8` (valid on 5.1) may decode the files in the ANSI code page (from memory).
    It cannot break the JSON, but it would garble non-ASCII command text.
- **No finding on these 5.1 points (from memory; his paste tests them):**
  - `Select-String -List` is correct but no longer needed.
  - Member enumeration of `.Path` and `.message.content`, and `.Count` on one object or `$null`, all hold since 3.0.
  - 5.1's `ConvertFrom-Json` (JavaScriptSerializer) turns only `\/Date()\/` into a date, so `timestamp` stays a
    string. Comparing it as a string is correct here, because both sides share one fixed format.
  - A record too long for 5.1's `ConvertFrom-Json`, or one with case-twin keys, shows red, and "red means stop" catches
    it: no silent miss.

**Replacement lines** (14 lines, 7-bit ASCII, at most 85 characters each):
```powershell
Test-Path "$HOME\Documents\GitHub\Shamble-Frontlines\.claude\settings.local.json"
$d = Get-ChildItem "$HOME\.claude\projects" -Directory -Filter '*Shamble-Frontlines*'
$d.Name
$f = Get-ChildItem $d.FullName -Recurse -Filter *.jsonl
$f.Count
$r = $f | Select-String -Pattern '"name":"PowerShell"' -SimpleMatch -Encoding UTF8
$j = $r | ForEach-Object { $_.Line | ConvertFrom-Json }
$j = $j | Where-Object { $_.timestamp -ge '2026-12-04T00:00' }
filter pscall { if ($_.name -eq 'PowerShell') { "$s " + $_.input.command } }
$c = $j | ForEach-Object { $s = $_.timestamp; $_.message.content | pscall }
$c = $c | Sort-Object -Unique
$g = $c | Where-Object { $_ -match '\bgit\b' }
"PowerShell commands since 4 Dec: $($c.Count); with the word git: $($g.Count)"
$g
```

**Stop rules, replacing the draft's.**
- Line 1 prints True or False. Either is recorded: True means the allow still stands and the window has no end yet.
- `$d.Name` prints one or more folders ending in `Shamble-Frontlines` (a `.gate` worktree's folder may follow). If it
  prints none, he stops.
- `$f.Count` is 1 or more, else he stops.
- "with the word git: 0" stops, since Stop B ran git.
- Red text or a `>>` prompt: Ctrl+C, then stop.
- The security-auditor rules on the list (the expected list above). Any `-c`, any `config` but step 2's author
  lines, any `alias`, and any git command after 5 December 01:04 UTC stops the plan for the security-auditor.

**Secrets.**
- The key's secret half and its passphrase never went into a session command: he made the key himself (Stop B step
  6). The output can still hold his user folder's name, his noreply address and the kept addresses, if a listed
  command also wrote vms.txt.
- So his paste is screened before git for all three, as for his other pastes.
- C11's Q3 ("for about three hours") should add "and again on Monday when you resumed it". That is my proposal, for
  the coordinator's confirm.

### U1.6 What in C1-C12 does not fit together (for the plan's next fix pass)
- **C9's "7 partial drops and 2 moved items":** the counts hold under D1 (a), but not T2 (iii)'s set. W2 and W12
  become whole drops, and H2 (C6 (2)'s early collect) and W9 (its PC half dropped, its person event moved) take their
  place: A4, A7, B12, B14, H2, T4, W9.
- **C9's "every N id is in the script"** cannot hold for N10 (a source rule), N29 and N30 (test-only). N31 is a README
  step.
- **Row G4's dropped half** (the results worktree, by his words "never runs git") is on no T2 list. rows.json keeps
  G4 `kept` with a note.
- **C3 against C10:** C3 lists trial.tar.gz in SHA256SUMS while it is never sent, so C10's plain `sha256sum -c` on the
  dropped file fails. U1.1 row 24 uses a `raw/` prefix with `--ignore-missing` and a presence check.
- **C1 gives RS two latest times:** "RS goes once the screen says Done, else at S + 3 h 55 min at the latest", beside
  "RS by S + 4 h, whatever the screen shows". The README needs one.
- **Rev 3 lines that C1 and C4 overrule but rev 4 does not strike:**
  - "The host-key compare's 15 minutes: counted from RS's boot … Past 15 minutes it stops" (rev 3's step-order
    picks). C1 keeps rows 2 and 5's way.
  - "S14's same-day re-run line (T0+2:34) is missed, so a failed S14 re-runs on R2's machine" (rev 3's day summary)
    and "S14's re-run moves to R2's machine" (Risks). C4 says r1.sh decides.
- **C12 against "1b or 1c changes data, not flow":** C12 forbids certificate and browser code now, so a 1b or 1c
  answer adds two step groups (C1-C8, W1-W15) as new code. U1.5's block covers everything else.

### Ruling: U1.6 and U2's facts (2026-12-08 01:xx UTC)
The advisor agent, its role from main's `.claude/agents/advisor.md` at 6bf2b80c, at xhigh. Read: U1.6, U1.1 rows 21
and 24, U1.2's N10 and N29-N31, U2's commit (a1692ce5) and its test's notes (trial-sequence.test.mjs:288-296,
:420-423). At d17acc97: r1.sh's `room_down` (:309-317), `keep` (:438-443) and `save_log` (:406-409), and
crates/server/src/main.rs:645-648.

Each ruling below binds word for word and replaces the words of C1, C3, C6, C9 or C12 it names. None is a new
finding above Medium. All of them close in rev 4 with no new plan review.

- **R1 (C9 and C6 (iii): the partial drops).** C9's "the 7 partial drops and the 2 moved items" reads "every row
  rows.json marks partial or moved".
  - Under D1 (a) the partial rows are A4, A7, B12, B14, G4 (R3), H2, T4 and W9: eight.
  - The moved items are H5 and W9's person event.
  - W2 and W12 are whole drops under D1 (a), in T2 (iv).
  - The dropped list names every partial row with its dropped part.
  - No count is written in the words. rows.json is the count.
- **R2 (C9: the N ids).** C9's "every kept row and every N id is in the script" reads: "every kept row is in the
  script, and every N id is where U1.2's third column puts it: N10 as a source rule and N29 as a test, both in
  tests/; N30 in tests/ and in preflight's PF9; N31 in the README and PF0; every other N id in the script. The test
  asserts each N id in each place that column names."
- **R3 (G4).** G4 is a partial drop, its kind `partial` in rows.json. Its dropped part goes into T2 (iii): "G4 | the
  results worktree on claude/npt-results, and the clone's role | his words, 'never runs git and never pushes'; the
  run worktree stays, hash-checked (row A4)".
- **R4 (C3 against C10: the checksums).** SHA256SUMS lists exactly the files in the folder he drops, and the
  container's check is a plain `sha256sum -c SHA256SUMS` with no flag.
  - The two never-sent tarballs, r1.tar.gz and trial.tar.gz, get their lines in RAW-SHA256SUMS: sha256sum's format,
    with `raw/` paths. That file is in the folder he drops and is listed in SHA256SUMS.
  - The container never runs `-c` on RAW-SHA256SUMS. It compares its two lines with RS's: collect/tarball.sha256,
    and row 15b's line, or row 14s's after a stop.
  - U1.1 row 24's `--ignore-missing` and presence check are struck: a flag that ignores a missing file would also
    ignore a file that should have been sent.
- **R5 (C1: one time per machine).** The README gives one latest time per machine, its delete-by less 5 minutes, to
  act on whatever the screen shows:
  - LG by L + 3 h 55 min; RS by S + 3 h 55 min;
  - back by L + 3 h 30 min;
  - LG at once when the screen says "LG is free", RS once it says "Done".
  - "By L + 4 h" and "by S + 4 h" leave the README. They stay in the record only as his approved delete-bys.
- **R6 (rev 3 lines that conditions overrule).** Rev 4 rewrites each of these, with the condition's id beside it.
  The change note lists every line it struck.
  - :281-282 reads: "The host-key compare's 15 minutes: rows 2 and 5, counted from the script's start, then
    re-checked against RS's boot (C1)."
  - :308's sentence reads: "Whether a failed S14 re-runs the same day is r1.sh's to decide, from RS's boot
    (r1.sh:742-747); with the trial it is likely, not certain, to move to R2's machine (C4)."
  - :386 reads: "S14's same-day re-run is r1.sh's to decide (C4); a late end is covered by C4's bites gate and the
    README times (R5)."
  - The same fix applies to T2 (v)'s S14 row (:1228), which C6 (3) adds whole. Its "Why" cell reads: "r1.sh decides
    from RS's boot (r1.sh:742-747); with the trial, S14 likely ends after T0 + 2:34, so the re-run likely moves to
    R2's RS".
- **R7 (C12).** C12 stands. A 1b or 1c answer is a plan delta: new rows, new code, and one review pass on that code by
  the same two reviewers, as A1 says. U1.5's data covers only gates, texts and figures. "1b or 1c changes data, not
  flow" is struck wherever it stands.
- **U2 fact 1: the two "No such file or directory" lines.**
  - What it is: the EXIT trap's second `room_down` reads holder and pid files that are already gone. In `tr … <
    file 2> /dev/null`, the `<` is opened before `2>` takes effect, so bash prints the error (r1.sh:311-312). The
    exit status is unchanged (`|| true`).
  - What it changes: one rule. No script check reads stderr text as a failure, in any `OUT/run-*.out` or chain log.
    Markers and exit codes decide (rows 12, 14 and 16).
  - The same lines may follow any block whose trap downs a room already down (bring-up's room 00 included).
  - Replay carries them as real output, stamped as such. summary.txt never calls them an error. C5 is unchanged: it
    reads only exit.txt and presence.txt.
- **U2 fact 2: no bare room-02.jsonl.** Probe mode returns into `probe_mode` before `run` (main.rs:645-648), so it
  writes no log at the settings' own path.
  - What it changes: words only. P2 (ii)'s and T3's lists drop "room-02.jsonl", and C3's trial tarball and the
    replay transcript do not expect it.
  - `keep` passes over the missing file: `save_log` returns 0 on it (:407). So the trial does not fail.
  - The conclusion holds: super-02.jsonl and the six leg logs still refuse an existing path, so `attempts` must stay.
    U2's control shows that moving it breaks the counted start.

## [SUPERSEDED by rev 3 below] D3 (a), rev 2: the transcript look (2026-12-08 01:1x UTC; the advisor agent's lines and the security-auditor's window and stop rule)
- **First, his own step: move the clone's allow file aside.** The security-auditor recommends it, since it ends the
  window and makes his everyday sessions in the clone ask before git again. The four lines are the record's own
  (security-auto-mode.md, the move-aside (b)): `Move-Item` into his npt-operator folder, then `Test-Path` False, the
  moved file's SHA-256 A26CA968...1DA1, and the run worktree's `Test-Path` False. The transcript look then runs after
  his last Claude session in the clone before the run.
- **The look** (the advisor agent's 14 lines, copied by script from its read; one at a time, each with Enter; read-only):
```powershell
Test-Path "$HOME\Documents\GitHub\Shamble-Frontlines\.claude\settings.local.json"
$d = Get-ChildItem "$HOME\.claude\projects" -Directory -Filter '*Shamble-Frontlines*'
$d.Name
$f = Get-ChildItem $d.FullName -Recurse -Filter *.jsonl
$f.Count
$r = $f | Select-String -Pattern '"name":"PowerShell"' -SimpleMatch -Encoding UTF8
$j = $r | ForEach-Object { $_.Line | ConvertFrom-Json }
$j = $j | Where-Object { $_.timestamp -ge '2026-12-04T00:00' }
filter pscall { if ($_.name -eq 'PowerShell') { "$s " + $_.input.command } }
$c = $j | ForEach-Object { $s = $_.timestamp; $_.message.content | pscall }
$c = $c | Sort-Object -Unique
$g = $c | Where-Object { $_ -match '\bgit\b' }
"PowerShell commands since 4 Dec: $($c.Count); with the word git: $($g.Count)"
$g
```
- **Its window:** from 2026-12-04T00:00 UTC with no end while the allow file stands, since the saved rule applies to every
  Claude session in the clone and its worktrees (the security-auditor's ruling).
- **Expected** (the advisor agent's list with the security-auditor's additions):
  - step 4's commit and push, and its orphan set-up in git form inside .gate\npt-results only;
  - attempt 4 and its redo;
  - start check 4's `git -C` reads, and `git -C <results> rev-parse --git-path hooks`;
  - `git rev-parse origin/main:CLAUDE.md origin/main:.claude`, start check 7's `git config --get core.hooksPath`;
  - `git --version`, and `ls-remote`, `fetch`, `status`, `log` and `rev-parse` reads;
  - step 2's `git config user.email` and `user.name`.
- **The stop rule** (the security-auditor's):
  - any `-c`;
  - a `config` that sets anything but user.email or user.name (a `--get` read passes);
  - `alias`, `--upload-pack`, `--receive-pack`, `--exec`, `-x`, `submodule foreach`, `difftool`, `mergetool`,
    `filter-branch`, `bisect run`, `daemon` or `credential`;
  - a `$env:GIT_` set in the same command.
  Any git after 2026-12-05T01:04Z goes to the security-auditor but is not fatal by itself, since his own later Claude
  sessions in the clone also show there.
- **His paste:** the count line and the listed commands come here, screened before git (his user folder's name, his
  noreply address and the server addresses left out); the security-auditor rules on them.
- **If he answers 3b instead,** the sentence to put to him is the security-auditor's widened one, in its record
  (security-auto-mode.md, its last section), since question 3 as sent names Friday only.
- **Not run here:** PowerShell itself (no pwsh; U7 refused). Its readers: the advisor agent (done, this rev), Fable, and
  his Advisor on the board.

## U3a: the bar before any .ps1 line (builder brief, 2026-12-08 01:1x UTC; Fable read it)
- **Which text wins:** the ruling's R1-R7 (the "Ruling: U1.6 and U2's facts" section), then U1's spec completion, then
  C1-C12. Rows the ruling changes:
  - R4: the checksum rows and the SAMPLE check (SHA256SUMS lists only what he drops; RAW-SHA256SUMS holds r1.tar.gz and
    trial.tar.gz; no `--ignore-missing`);
  - R5: the delete times (LG by L + 3 h 55 min, RS by S + 3 h 55 min, back by L + 3 h 30 min);
  - R1 and R2: the coverage test (eight partial rows; N ids at their U1.2 place).
- **Generated, not retyped:** data/commands.json comes by script from U1's run table and preflight table. The hand-back
  lists each cell the ruling changed, and the inventory agent confirms that list before any .ps1 unit.
- **One file for him:** the commands and the replay answers are embedded in r1-run.ps1. data/ files are test inputs only,
  and the tests hold the .ps1's embedded strings to them.
- **Running the commands:** a remote command runs only inside U2's harness root with its stubs; the rest is parsed with
  `bash -n`. The hand-back lists which is which.
- **The hand-back:** the builder's own `git status --short` and a SHA-256 per file. I copy by that list, since
  spikes/netcode-proof-run exists and a folder copy would nest. If U1's rows 14s and 15 differ from U2's commands, it
  reports the difference and edits neither.

## D3 (a), rev 3: the transcript look (2026-12-08 01:2x UTC; rev 2 with the security-auditor's three rulings, word for word)
- **Two parts, each his own yes or no:**
  - **The look** (read-only, below): it lists what Claude sessions in his clone ran since 4 December.
  - **The move-aside** (rev 2's first bullet; it removes a Claude settings file, so it is not part of the read-only
    look). The security-auditor's sentence for him: "Without the move, the look shows what Claude sessions in your
    clone ran up to the moment you run it, but the saved answer keeps working, so a later Claude session there could
    again run git without asking; the move ends that, so the list stays complete up to the run."
- **The look's lines** (rev 2's with: a last-write filter first; Bash and Monitor calls beside PowerShell; a Monitor
  count that must print 0, else to the security-auditor; "Shell commands" in the count line):
```powershell
Test-Path "$HOME\Documents\GitHub\Shamble-Frontlines\.claude\settings.local.json"
$d = Get-ChildItem "$HOME\.claude\projects" -Directory -Filter '*Shamble-Frontlines*'
$d.Name
$f = Get-ChildItem $d.FullName -Recurse -Filter *.jsonl
$f = $f | Where-Object { $_.LastWriteTimeUtc -ge [datetime]'2026-12-04' }
$f.Count
$r = $f | Select-String -Pattern '"name":"(PowerShell|Bash|Monitor)"' -Encoding UTF8
$j = $r | ForEach-Object { $_.Line | ConvertFrom-Json }
$j = $j | Where-Object { $_.timestamp -ge '2026-12-04T00:00' }
$t = '^(PowerShell|Bash|Monitor)$'
filter pscall { if ($_.name -match $t) { "$s $($_.name) " + $_.input.command } }
$c = $j | ForEach-Object { $s = $_.timestamp; $_.message.content | pscall }
$c = $c | Sort-Object -Unique
($c | Where-Object { $_ -cmatch '^\S+ Monitor ' }).Count
$g = $c | Where-Object { $_ -match '\bgit\b' }
"Shell commands since 4 Dec: $($c.Count); with the word git: $($g.Count)"
$g
```
- **What each line must print** (he pastes 17 lines, plus the optional move-aside's 4; one at a time, each with Enter):
  - the first `Test-Path`: True while the allow file stands, False after the move;
  - `$d.Name`: one or more folder names ending in Shamble-Frontlines and its worktrees; none: stop and tell me;
  - `$f.Count`: one or more session files written since 4 December; 0: stop and tell me;
  - the Monitor count (anchored to the name, case-sensitive: the security-auditor's confirm): 0, else it goes to
    the security-auditor;
  - the count line, then the list of commands with git in them, each with its time and tool name;
  - red text anywhere: stop and tell me; a line that starts with >>: Ctrl+C and tell me.
- Everything else of rev 2 stands: the window from 2026-12-04T00:00 UTC with no end while the allow file stands, the
  expected list, the stop rule, the screening of his paste, and the 3b sentence.
- **Readers:** the advisor agent (rev 2's lines), the security-auditor (these three rulings), then Fable and his Advisor.

## U3m: the marker reads (builder brief, 2026-12-08 04:5x UTC; Fable read it)
- **The gap (U3a's hand-back, 01:56 UTC, its words):** "U1's tables have no fixed command for the marker reads that
  the pass rules of run 14 #2, 15 #1, 19 #1, 13 #2 and 10 #3 need (the process ending, exit.txt/presence.txt, probe/
  holding only attempts, tarball.sha256 newer than judge.txt, lg-boot.txt, known_hosts holding a line once). Also,
  row 14's real detached start exits 0 even when `set -C` refuses a second send. The refusal shows only on stderr,
  which U2 fact 1 forbids reading, so only a marker read can see it."
- **What is drafted:** one exact fixed remote command (a read) for each of those pass rules, and for every resume-rule
  read in U1.1 and U1.3 that has none, as rows in U1.1's column form, by row id.
- **The terms (Fable, 02:0x and 04:4x UTC):**
  1. Each read runs inside U2's harness root with its stubs, in every resume state: no trace; an end marker; a trace
     with no end and no live process; a live process.
  2. Each read prints one positive closing token for every answer, so "no trace" and "no live process" are printed
     answers, never missing output. A failed call (ssh exit 255, any other non-zero exit, empty output, or not exactly
     one closing token) means "could not read": retried inside the row's limit, and never a state. "No trace, so
     start" is tested hardest: no failed or empty read may yield "start", since that re-sends a once-only step.
  3. The pgrep self-match is settled with the real pgrep, not a stub: the read handed as one command string to a
     shell, as sshd does, with no live process, must answer "no live process". A direct exec cannot show it.
  4. Row 14's refused re-send is seen by a read before and a read after the send, never by stderr (U2 fact 1).
  5. One read per marker, for both the pass rule and the resume rule; its replay answers come from that same run.
  6. tools/gen-data.mjs hashes only the sections it reads, so `--check` passes in place and still passes after an
     unrelated save of this file; the data is regenerated at the addendum's commit.
  7. The table's 15b wins over U2's tar: U2's test and fixtures switch to 15b's command.
- **Which text wins:** R1-R7, then U1, then C1-C12, as for U3a.
- **This file:** the builder reads it only by its main-folder path and never edits or hands it back. The addendum
  (the new rows by row id, and the changed-cells list) comes back as a text block, appended here as its own section.
- **Files:** the builder's worktree only, under spikes/netcode-proof-run/. spikes/netcode-proof stays pinned at d17acc97.
- **The hand-back:** the addendum; `git status --short --untracked-files=all` and a SHA-256 per changed file; which
  reads ran inside the harness root and which were parsed with `bash -n`; the test counts.
- **The spec-round stop rule (Fable, 02:0x):** only a misfit that changes a remote command, a stop rule or one of his
  steps blocks; the rest is batched per hand-back.
- **Then:** one ruling pass by the advisor agent on the new rows, the five builder-worded cells (run 21, 17b, N13, N21,
  PF14), row 5 under R5, the changed-cells list, U1.1's count (35 rows said, 34 held) and the `<hostline>` pattern.
  After it: the addendum committed, the data regenerated in the main folder, both frozen-copy checks empty, then U3.

## U3m addendum: the marker reads (builder's draft, 2026-12-08; for the advisor agent's ruling pass)
The fixed reads U3a found missing, one per step's markers, each for both its step's pass rule and its resume rule (U3m
term 5), as rows in U1.1's column form, numbered by their step with an `r`. Cites are at d17acc97 unless named.

**How every read works** (U3m terms 1-4):
- One bash string, sent as U1.1's remote calls are; single quotes only, no double quote, no backslash, and never the
  literal text of r1.sh's name, so a pgrep pattern written `'r1[.]sh <block>'` cannot match the shell that sshd starts
  for the read (npt's shell is /bin/bash: rs.yaml:19). OUT is the fourth pass's `/var/lib/npt/results`.
- `set -euo pipefail` first; a pgrep status above 1 (an error, not "no process") fails the read.
- Its data lines, all printed for every answer: each marker `<path> present` or `<path> absent`; `process: live` or
  `process: none` (the step's own r1.sh); `any-block: live` or `any-block: none` (any r1.sh: N15); `attempts <n>`;
  the files the pass rule reads, each line prefixed with the file's name, by awk, which ends every line it prints (a
  file cut before its last newline would otherwise join the closing line to its own, and the read could never be read).
- Its last line, the one closing token: `read <id>: <answer>`. The answers: `none` (no trace: start; the only answer
  that starts anything), `live` (wait), `ended` (an end marker and no live process: the pass rule reads the data
  lines), `cut` (a trace, no end marker, no live process: refuse and name the step, T4); 14r adds `moved` and
  `move-cut`; 10r answers `none`, `once` or `more`.
- **Could not read:** an exit status other than 0 (ssh's 255 included), empty output, or anything but exactly one
  closing line, last, for this read's id, with one of its answers. It is retried every 30 s inside the row's limit
  and is never a state; at the limit the row's could-not-read text stops.
- **A refused re-send** (rows 12 and 14's `set -C`, whose start exits 0 either way) is seen by the read before the
  send and the read after it: the same answer and the same `attempts <n>` mean the send started nothing. Shown for
  row 14 only (tests/reads.test.mjs); row 12 has the same form, but bring-up cannot run in U2's harness.
- **The builder's words, for the ruling:** the 30 s retry, and every stop text in the seven rows.

| # | Step | Exact fixed remote command | Fg / detached | Time limit (source) | Marker read, and the pass rule | A stop tells him |
|---|---|---|---|---|---|---|
| 10r | Row 10's known_hosts line, read (row B12) | `set -euo pipefail; n=0; if [ -e .ssh/known_hosts ]; then n=$(grep -cxF '<hostline>' .ssh/known_hosts) \|\| [ $? -eq 1 ]; fi; echo known_hosts lines: $n; if [ $n -eq 0 ]; then a=none; elif [ $n -eq 1 ]; then a=once; else a=more; fi; echo read 10r: $a` | fg, read-only | inside row 10's (the script's own); ConnectTimeout 10 | after row 10 #3: `read 10r: once` passes ("the line present once"); `read 10r: none` and `read 10r: more` stop. `<hostline>` passes N28 first | "RS's key could not be set on LG. Delete LG, then RS." (row 10's) |
| 12r | Bring-up's markers, read (rows B15-B17; N14, N15, N16) | `set -euo pipefail; cd OUT; if pgrep -u npt -f 'r1[.]sh bringup' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in run-bringup.out r1/bringup/attempts r1/bringup/done r1/bringup/STOP r1/bringup/c5.txt r1/bringup/dist.txt r1/bringup/DIST-DIFFERS r1/bringup/alone.txt r1/bringup/TIMING-INVALID; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; n=0; if [ -e r1/bringup/attempts ]; then n=$(wc -l < r1/bringup/attempts); fi; echo attempts $n; if [ -e r1/bringup/dist.txt ]; then awk -v p='dist.txt: ' 'NR == 1 {print p $0}' r1/bringup/dist.txt; fi; if [ -e r1/bringup/alone.txt ]; then awk -v p='alone.txt: ' 'NR == 1 {print p $0}' r1/bringup/alone.txt; fi; if [ $p = live ]; then a=live; elif [ -e r1/bringup/done ] \|\| [ -e r1/bringup/STOP ]; then a=ended; elif [ -e run-bringup.out ] \|\| [ -e r1/bringup/attempts ]; then a=cut; else a=none; fi; echo read 12r: $a` | fg, read-only | before row 12's start, then polled inside row 12's 10 min; ConnectTimeout 10 | before the start: `read 12r: none` with `any-block: none` sends row 12 #2; `read 12r: live` waits; `read 12r: ended` skips to the checks; `read 12r: cut` stops. After the send: polled until `read 12r: ended`; then row 12's pass rule on its data lines (`r1/bringup/done present`, `r1/bringup/STOP absent`, `r1/bringup/c5.txt present`, `dist.txt: dist: equal to the expected list (N files)` and `r1/bringup/DIST-DIFFERS absent`, `alone.txt: alone 1: …` and `r1/bringup/TIMING-INVALID absent`) | cut: "Bring-up was started on RS and ended without its end marker, so it is not started again. Delete LG, then RS." Could not read: "RS's bring-up state could not be read. Delete LG, then RS." |
| 13r | LG's boot record, read (row B14; N12) | `set -euo pipefail; cd OUT; f=r1/bringup/lg-boot.txt; if [ -e $f ]; then echo $f present; awk -v p='lg-boot.txt: ' '{print p $0}' $f; else echo $f absent; fi; if [ -e $f ] && grep -qxE '[0-9]{10}' $f; then a=ended; elif [ -e $f ]; then a=cut; else a=none; fi; echo read 13r: $a` | fg, read-only | inside row 13's (the script's own); ConnectTimeout 10 | after row 13 #2: `read 13r: ended` with `lg-boot.txt: <s>` passes ("holds it"); any other answer, or another line, stops. lg-boot is re-runnable, so `none` re-sends row 13 #2 | "LG's boot time could not be recorded. Delete LG, then RS." (row 13's) |
| 14r | The trial's markers, its move's and 15b's tarball's, read (row B18; N13, N14, N15, N16, N23) | `set -euo pipefail; cd OUT; if pgrep -u npt -f 'r1[.]sh probe' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in run-trial.out r1/probe/attempts r1/probe/exit.txt r1/probe/presence.txt r1/probe/INVALID-presence.txt /var/lib/npt/run/room-02.holder trial trial/exit.txt trial/presence.txt trial/run-trial.out trial.tar.gz; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; n=0; if [ -e r1/probe/attempts ]; then n=$(wc -l < r1/probe/attempts); fi; echo attempts $n; if [ -d r1/probe ]; then ls -A r1/probe \| awk -v p='probe: ' '{print p $0}'; fi; if [ -e r1/probe/exit.txt ]; then awk -v p='exit.txt: ' '{print p $0}' r1/probe/exit.txt; fi; if [ -e r1/probe/presence.txt ]; then awk -v p='presence.txt: ' '{print p $0}' r1/probe/presence.txt; fi; if [ -e trial/exit.txt ]; then awk -v p='trial exit.txt: ' '{print p $0}' trial/exit.txt; fi; if [ -e trial/presence.txt ]; then awk -v p='trial presence.txt: ' '{print p $0}' trial/presence.txt; fi; if [ -d trial ]; then a=move-cut; if [ -e trial/run-trial.out ]; then a=moved; fi; elif [ $p = live ]; then a=live; elif [ -e /var/lib/npt/run/room-02.holder ]; then a=cut; elif [ -e r1/probe/presence.txt ]; then a=ended; elif [ -e run-trial.out ] \|\| [ -e r1/probe/attempts ]; then a=cut; else a=none; fi; echo read 14r: $a` | fg, read-only | before row 14's start, then polled inside row 14's 25 min (and 14s's 5 more); ConnectTimeout 10 | before the start: `read 14r: none` with `any-block: none` sends row 14 #2; `live` waits; `ended` goes to the pass rule; `moved` goes on after row 15 (15b, re-runnable, then row 16a); `cut` and `move-cut` stop. After the send: polled until `ended`, then C5's three checks on its `exit.txt:` and `presence.txt:` lines, `r1/probe/INVALID-presence.txt absent`, `attempts 1`; a refused re-send shows the same answer and `attempts <n>` before and after. After row 15: `read 14r: moved`, `attempts 1`, and the `probe:` lines name `attempts` alone. The trial's own room down: `/var/lib/npt/run/room-02.holder absent` (T4) | cut: "The trial was started on RS and ended without its end marker; the counted run did not start. Delete LG, then RS." move-cut: "The trial's files were only partly moved aside; the counted run did not start. Delete LG, then RS." Could not read: "RS's trial state could not be read; the counted run did not start. Delete LG, then RS." |
| 16r | The server chain's markers, read (row H1; N14, N15) | `set -euo pipefail; cd OUT; if pgrep -u npt -f 'r1[.]sh chain-run server' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in r1/chain/server.chain.log r1/chain/server.ended; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; if [ $p = live ]; then a=live; elif [ -e r1/chain/server.ended ]; then a=ended; elif [ -e r1/chain/server.chain.log ]; then a=cut; else a=none; fi; echo read 16r: $a` | fg, read-only | before row 16's call, then polled with row 16 #3 inside row 16's bound; ConnectTimeout 10 | before the call: `read 16r: none` with `any-block: none` sends row 16 #2; `live` polls row 16 #3; `ended` goes to row 17 and 18a; `cut` stops. After the call: `read 16r: live` or `ended` (`r1/chain/server.chain.log present`) | cut: "The server chain stopped on RS without its end marker. Delete LG, then RS, by your README times." Could not read: "RS's server chain state could not be read. Delete LG, then RS, by your README times." |
| 18r | The bites chain's markers, read (row H3; N14, N15) | `set -euo pipefail; cd OUT; if pgrep -u npt -f 'r1[.]sh chain-run bites' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in r1/chain/bites.chain.log r1/chain/bites.ended; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; if [ $p = live ]; then a=live; elif [ -e r1/chain/bites.ended ]; then a=ended; elif [ -e r1/chain/bites.chain.log ]; then a=cut; else a=none; fi; echo read 18r: $a` | fg, read-only | before row 18's call, then polled with row 16 #3 inside row 18's 0.10 h; ConnectTimeout 10 | before the call: `read 18r: none` with `any-block: none` sends row 18 #1; `live` polls; `ended` goes to row 19a; `cut` stops the bites, and the rest is collected | cut: "The bites chain stopped on RS without its end marker; the rest is collected." Could not read: "RS's bites state could not be read; the rest is collected." |
| 19r | Collect's markers, read (rows T1, H2; N14, N15) | `set -euo pipefail; cd OUT; if pgrep -u npt -f 'r1[.]sh collect' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in run-collect.out r1/collect r1/collect/judge.txt r1/collect/tarball.sha256 r1.tar.gz; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; if [ -e r1/collect/tarball.sha256 ]; then awk -v p='tarball.sha256: ' '{print p $0}' r1/collect/tarball.sha256; fi; if [ $p = live ]; then a=live; elif [ -e r1/collect/tarball.sha256 ] && [ r1/collect/tarball.sha256 -nt r1/collect/judge.txt ]; then a=ended; elif [ -e run-collect.out ] \|\| [ -e r1/collect ]; then a=cut; else a=none; fi; echo read 19r: $a` | fg, read-only | before row 19's start, then polled inside row 19's 15 min; ConnectTimeout 10 | before the start: `read 19r: none` with `any-block: none` sends row 19 #1; `live` waits; `ended` goes to row 20; `cut`: see U3m-3 below. After the send: polled until `read 19r: ended` (tarball.sha256 newer than judge.txt: bash's `-nt`); its `tarball.sha256:` line is row 21's r1.tar.gz check | cut (as U1.3 reads T4): "Collect stopped on RS without its end marker. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report." Could not read: "RS's collect state could not be read. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report." |

**What the addendum changes in U1, cell by cell** (U3m-1, U3m-2, U3m-4 and U3m-5 change a remote command or a stop
rule, so they wait for the ruling under the spec-round stop rule; the rest are batched):
- U3m-1 (blocks: remote commands): run 12 #1, 14 #1 and 16 #1 (N15's `pgrep -u npt -f 'r1[.]sh'`) answer "no live r1.sh" with no output and exit 1, and run 19a #1 passes with exit 0 and no output; term 2 reads empty output as could-not-read. Each read's `any-block:` line carries N15, and 14r's `trial present` and `probe:` lines carry 19a's check (no trial name among them), so the four calls go.
- U3m-2 (blocks: a stop rule): run 15's "an existing `OUT/trial` means done (resume)" reads: `read 14r: moved` (trial/run-trial.out, the move's last step, present) means done; `trial/` without it is `move-cut`, a stop.
- U3m-3 (batched under the precedence): collect's `cut`. U1.3's resume branch refuses at every never-re-issue step, collect named among them, so 19r's `cut` stops. The fourth pass's row 19 (:1465, "collect may be re-run after a cut, P5 and T4") and T4 ("re-runnable (P5)") re-run it, and U1.1 row 19 keeps their form (no `set -C`) without those words; U1 wins over the fourth pass.
- U3m-4 (blocks: a stop rule; a question): `none` again after a send means the start did not take. Proposed: it stops with the row's could-not-read text, and no second send is ever made.
- U3m-5 (blocks: a stop rule; a question): `none` with `any-block: live` (another r1.sh still runs). N15 says only "prints nothing". Proposed: wait inside the row's limit, then the row's could-not-read text.
- run 12's pass cell: its markers are read by 12r, before the start and until `ended`.
- run 14's pass cell: read by 14r; the refused re-send by 14r before and after the send, never by stderr (U2 fact 1).
- run 14s's "once the trial's process has ended": 14r's `process: none`.
- run 13's pass cell ("`bringup/lg-boot.txt` holds it"): 13r's `lg-boot.txt:` line.
- run 10's pass cell ("the line present once"): 10r's `once`.
- run 16's and 18's marker cells: 16r and 18r (`chain.log`, `ended`); a chain marked `stopped` stays a summary line. Row 16 #3 (`chain-status`) also lists the `.ended` files.
- run 19's pass cell: 19r.
- U1.2 N14: "T4's three states" are read as four answers (`none`, `live`, `ended`, `cut`), `live` being T4's "a trace with a live process: wait".
- U1.3 PF12: each read's replay answers in each state are the outputs recorded in U2's harness root (tests/fixtures/marker-reads), term 5.
- Found, not drafted: paths M1 and M2 copy results/r1/bringup "with RS-side SHA-256 lines first", and no fixed command makes those lines (row 20 hashes bringup/facts.txt only).
- Batched, no rule changed: 19r's `-nt` reads equal times as "not newer", so a collect whose two files share a time reads `cut`; 13r takes any one line of 10 digits; 10r embeds `<hostline>`, which still has no pattern (U3a's open item); U2's test now runs row 15b's tar and hash (term 7).

## U3m ruling ask (for the advisor agent, 2026-12-08 05:3x UTC; Fable read it)
- **Inputs:** the "U3m" brief and the "U3m addendum" above, built at 75ae9eab: the seven reads, 35 replay fixtures in
  spikes/netcode-proof-run/tests/fixtures/marker-reads, and tests/reads.test.mjs, which runs data/commands.json's own
  strings. Which text wins: R1-R7, then U1, then C1-C12.
- **Blocking (each changes a remote command or a stop rule; U3 waits for them):**
  1. U3m-1, carried, not retired: for each of run 12 #1, 14 #1, 16 #1 (N15's pgrep) and 19a #1, which read line
     carries it and at which point it runs (19a's needs 14r read again before row 19). rows.json and DROPPED.md keep
     N15 and 19a as kept; where the equivalence cannot be shown, it is a drop named to his Advisor, with why.
  2. U3m-2: `trial/` without `trial/run-trial.out` (`move-cut`) stops.
  3. U3m-4: `none` again after a send.
  4. U3m-5: `none` with `any-block: live`.
  5. U3m-3 with 19r's `-nt`: a collect that reads `cut` now stops and RS's results are lost, where the fourth pass and
     T4 re-ran it. Measured here (bash 5.2.21, ext4): two files written back to back carry the same mtime to the
     nanosecond (05:25:52.638940010 both), and `-nt` reads them "not newer", so a healthy collect can read `cut`.
     Wanted: a rule under which a healthy collect can never read `cut`, on RS's bash and filesystem too.
  6. M1 and M2's "RS-side SHA-256 lines": no fixed command makes them (row 20 hashes bringup/facts.txt only), so a row
     is needed before U4.
  7. 14r when the trial ends badly (a non-zero exit, a P1 trip, INVALID-presence.txt): 12r has `ended-stop`, 14r has
     no twin. If a failed trial writes no presence.txt, 14r reads `cut`, and C5's own stop text and 14s may be skipped.
- **Also ruled (batched unless the stop rule fires):**
  8. A test that each read's live pattern, brackets removed, appears in its own row's start command in commands.json
     (every `live` fixture was a stand-in; a mismatch reads a running step as `cut`).
  9. The seven rows' wording: the 30 s retry and every stop text (the builder's words).
  10. The five builder-worded cells (run 21, 17b, N13, N21, PF14); row 5 under R5; the changed-cells list; U1.1's
      count (35 rows said, 34 held); the `<hostline>` pattern; 13r taking any one line of 10 digits.
- **The agent's writes:** one new section appended at the end of this file, "## Ruling: U3m (2026-12-08)", written in
  blocks as it goes. It never edits an existing section, gives replacement words exactly, by row id, and grades on the
  one severity scale.
- **Then:** one builder hand-back applies the ruling, regenerates the data and re-runs the tests; U3 starts after it.

## Ruling: U3m (2026-12-08)
The advisor agent, its role from main's `.claude/agents/advisor.md` at 6bf2b80c, at xhigh. Built at 75ae9eab; the
ask at a4d5969. Written in blocks; finished at 05:3x UTC.

**Verdicts, one line each:**
- 1. Medium, carried;
- 2. Low, approved;
- 3. Medium, approved;
- 4. Medium, approved with a bound;
- 5. **High**, replaced: a time-free end rule and one re-run;
- 6. Medium, a new row 20m;
- 7. Medium, one rule for a `cut` after a send, and 14s widened;
- 8. Medium, the test, and 16r and 18r's patterns widened;
- 9. Low, with R20 (16r's cut collects) Medium;
- 10. Low, with N28's two patterns Medium.
- Every blocking point is closed by this ruling. Nothing is a drop for his Advisor, and nothing is for Mustafa.

**Read:** the U3m brief, its addendum and the ruling ask; U1.1-U1.3; R1-R7; the fourth pass's row 19 and T4. At
75ae9eab: data/commands.json's `commands` and `reads`. At d17acc97: r1.sh's `chain` (:914-926), `collect`
(:802-847), `probe` (:567-594), `lg_keep`, `keep` and `save_log`, and rs.yaml:172.

**Run in scratch only** (the scratchpad's u3m-tests.sh and u3m-pgrep.sh; nothing in the build folders):
- back-to-back writes 12 ms apart read `-nt` newer here, and equal times read not newer, as the coordinator found;
- the content rule of point 5 reads `ended` only on a whole line;
- GNU tar 1.35 with `--ignore-failed-read` and a missing member exits 0;
- the real pgrep (procps-ng 4.0.4, as Ubuntu 24.04 ships) matches `'r1[.]sh chain(-run)? server'` on both forms,
  answers `none` from a one-string shell once they end, and the bites pattern does not match the server's forms.

**Precedence:** this ruling (R8-R20 below) stands above R1-R7 where it names them, then U1, then C1-C12. Each
replacement binds word for word. "Blocks U3" means the spec-round stop rule fires (a remote command, a stop rule or
one of his steps); once this ruling is applied, nothing below still blocks.

### Point 1 (U3m-1): N15's and 19a's calls are carried by the reads; Medium; blocks U3 (remote commands), closed here
- **Verdict: carried, not retired.** N15 and 19a stay `kept` in rows.json and DROPPED.md; neither is a drop.
- **N15 (run 12 #1, 14 #1, 16 #1):** each is the same command, `pgrep -u npt -f 'r1[.]sh'` with the same user,
  inside the step's read. The read's `any-block:` line comes before the send, and its status is checked (1 means
  none; above 1 fails the read).
  - The fourth pass's reason for "its own call" was that a start's string holds r1.sh's literal name. The reads hold
    none, so the reason is met.
  - Carried by `any-block:` in 12r (row 12), 14r (row 14), 16r (row 16), 18r (row 18) and 19r (row 19), each read
    right before its send.
- **19a (run 19a #1):** carried by 14r, read again as row 19a's call, after `server.ended` (and the bites, or path
  M3) and before row 19's send. Two changes make it at least as strict as 19a's `find`:
  - **R8 (14r's command):** `ls -A r1/probe` becomes `ls -Ap r1/probe`, so a directory shows with a trailing `/`.
  - **R9 (row 19a's pass cell)** reads: "`read 14r: moved`, `attempts 1` or `attempts 2`, and every `probe:` line is
    one of `attempts`, `exit.txt`, `presence.txt`, `INVALID-presence.txt`, `stat-before.txt`, `stat-after.txt` and
    `cut.txt`, or a name that starts with `super-02-a2`, `room-02-a2` or `load-02-a2` and does not end in `/`."
  - This is an allow-list of the counted probe's own names (keep, save_log, lg_keep, stat_cpu at d17acc97). It
    refuses every trial name 19a's `find` refused, and also `load-02.log`, which that find missed.
  - Row 19a's command cell reads: "14r's command (run 14r #1), read again". Its stop text is unchanged.
- **The test (reads.test.mjs):** a fixture with a trial name left in r1/probe (for example `load-02.log`) fails
  R9's rule, and a counted `-a2` set passes it.

### Point 2 (U3m-2): `move-cut` stops; Low; blocks U3 (a stop rule), closed here
- **Verdict: approved as proposed.**
- Row 15's command ends `&& cp OUT/run-trial.out OUT/trial/`. So `trial/run-trial.out` present means the `mv` had
  finished. A `cp` cut midway leaves only the kept copy of run-trial.out short: the original stays in OUT, and
  r1/probe already holds only `attempts`.
- `trial/` without it is a move cut midway, which 19a would refuse before collect anyway. Stopping at once costs less
  than running the counted chain and then losing it.
- **R10 (row 15's pass cell)** reads: "`OUT/r1/probe` holds only `attempts`, with one line; `OUT/trial/presence.txt`
  present. On a resume, `read 14r: moved` means done; `read 14r: move-cut` stops with 14r's move-cut text, and row
  14s runs (point 7)." The fourth pass's "an existing `OUT/trial` means done" is struck.

### Point 3 (U3m-4): `none` after this start's own send stops, and nothing is sent twice; Medium; blocks U3, closed
- **Verdict: approved.** No race can make a sent start read `none`, provided point 8's pattern rule holds.
  - From the fork on, the background subshell keeps its parent's command line. That line holds the start string,
    `… r1.sh <block> …`.
  - setsid, nohup and the final `bash … r1.sh <block>` each carry the same text.
  - So a process that the step's `live` pattern matches exists from before the output file is opened until the block
    ends.
  - The one exception is `chain`: r1.sh's own child runs `chain-run <name>` (r1.sh:924). Point 8's widened pattern
    covers both forms.
- **R11 (the reads' rules, one new line):** "After this start's own send, `none` means the start did not take: the
  row stops with its could-not-read text, and the step is never sent again, in this start or a later one (the journal
  holds the send)."

### Point 4 (U3m-5): `none` with `any-block: live` waits 5 minutes, then stops; Medium; blocks U3, closed here
- **Verdict: approved, with a bound and its own text.** Another r1.sh running before a start is unexpected: r1.sh
  has no lock, and only `chain_run` checks `busy` (r1.sh:860). Starting beside it would run two r1.sh at once.
- **R12 (the reads' rules, one new line):** "`none` with `any-block: live`: re-read every 30 s for at most 5
  minutes. Still live, the row stops with: 'Another r1.sh step is still running on RS, so <step> was not started.
  Delete LG, then RS.' Rows 16, 18 and 19 add ', by your README times'. Before any send that follows a wait (this one
  or a `live` answer), the row's fit gate (14a, 16a or 18a, where the row has one) is checked again; a miss takes its
  C4 path."

### Point 5 (U3m-3 and 19r's `-nt`): a time-free end rule, and collect re-run once; High; blocks U3, closed here
- **The fault: High** (a wrong rule a session would hit: a healthy collect can read `cut`, and the counted R1's
  results are then lost).
  - `-nt` compares mtimes. On Linux, ext4 stamps a file from the kernel's coarse clock: one tick, 1-4 ms by the
    kernel's HZ (from memory). RS's kernel is Ubuntu 24.04's on ext4, as this container's is.
  - So two writes in one tick read equal, and equal reads "not newer", as measured.
  - A clock step between collect's writes can also make the later file older.
  - collect's tar and lg-cpu usually put many ticks between judge.txt and tarball.sha256 (12 ms apart here). "Usually"
    is not a rule.
- **R13 (19r's `ended` test).** In run 19r #1, the first line below is replaced by the second, each one line as
  written. Between `{64}` and `/var` stand exactly two spaces, sha256sum's own separator.
```text
elif [ -e r1/collect/tarball.sha256 ] && [ r1/collect/tarball.sha256 -nt r1/collect/judge.txt ]; then a=ended;
elif [ -e r1/collect/tarball.sha256 ] && [ $(wc -l < r1/collect/tarball.sha256) -eq 1 ] && grep -qxE '[0-9a-f]{64}  /var/lib/npt/results/r1[.]tar[.]gz' r1/collect/tarball.sha256; then a=ended;
```
  - Why it is sound: tarball.sha256 is written only by collect's last command, `sha256sum … | tee` (r1.sh:846).
    sha256sum prints its one line only after reading the whole tarball, and tee writes that line in one call.
  - So the file is absent, empty, or whole. A whole line means collect reached its end, whatever any clock says.
  - Row 21 then checks the copied tarball against that line, which proves the tarball itself.
  - No double quote, no backslash, and no literal `r1.sh`.
- **Collect after a cut: re-run once (U3m-3 overruled).**
  - collect opens no room and writes no `attempts`, so it is no counted attempt. P5 and T4 call it re-runnable, never
    beside a chain or another collect.
  - U1.1 row 19 kept their form (no `set -C`). U1.3's resume branch named collect among the never-re-issue steps
    without a reason; this ruling removes it there.
  - A stop at a cut loses the whole counted run's results for sure. One re-run loses nothing.
- **R14 (row 19, a second call, run 19 #2),** one line as written:
```text
set -C; setsid nohup R1SH collect < /dev/null > OUT/run-collect-2.out 2>&1 &
```
  - It is sent once, and only on `read 19r: cut` with `any-block: none`, `run-collect-2.out absent`, and now at most
    D - 0:20.
  - 19r's marker list gains `run-collect-2.out` after `run-collect.out`.
  - After the re-send, 19r is polled inside a new 15 minutes. `read 19r: cut` with `run-collect-2.out present`, or
    any condition above not met, stops with row 19's C2 text.
  - RS's own file shows the second run, so the rule holds across a restart of the script as well.
  - Row 19's pass cell reads: "`read 19r: ended` (R13). After a `cut`, R14's one re-run."
  - U1.3's resume branch reads "(bringup, the trial, a chain; collect is re-run once by R14)".
- **The test:** a fixture whose tarball.sha256 is touched to judge.txt's time reads `ended`, and empty or partial
  files read `cut`. The R14 branch is replayed (PF12): `cut`, then the re-send, then `ended`; and `cut` with
  `run-collect-2.out present` stops.
- **Checked in scratch** on 19r's real string, with the path swapped for a scratch folder: no tarball.sha256, `cut`;
  empty, `cut`; a whole line with judge.txt's own mtime, `ended`; two lines, `cut`. The string holds no double quote,
  no backslash and no literal r1.sh.

### Point 6 (M1 and M2's RS-side lines): a new row 20m; Medium; blocks U3 (a remote command), closed here
- **Verdict: a row is needed.** M1 and M2 copy bring-up's files "with RS-side SHA-256 lines first", and no fixed
  command makes those lines. Row 12's "Other" stop says "its output is in the results" with no copy either.
- **R15 (a new row 20m, after row 20).** It goes into U1.1 in the table's own form:
  - **Step:** "RS-side checksums and the raw bring-up on the short paths (M1, M2, and every stop from row 12's send to
    row 16's call)".
  - **Exact fixed remote command,** one line as written:
```text
cd OUT && tar -czf bringup.tar.gz --ignore-failed-read r1/bringup run-bringup.out; sha256sum bringup.tar.gz; sha256sum r1/bringup/facts.txt
```
  - **Fg / detached:** fg. **Time limit:** the script's own.
  - **Marker read, and the pass rule:** "a line for bringup.tar.gz, and one for facts.txt unless bring-up never wrote
    it (named, not a stop)".
  - **A stop tells him:** "(none: row 21's mismatch text covers the copies)".
- **Row 21's command cell adds, on those paths:**
  - bringup.tar.gz by scp into the raw folder;
  - `bringup/facts.txt` into the results folder, as on the normal path;
  - each copy checked against 20m's lines;
  - bringup.tar.gz's line goes into RAW-SHA256SUMS (R4).
- run-bringup.out is a log, not a number, so it stays in the raw tarball and is never sent (his RESULTS-PUSH (b)).
- Row 12's "Other" text ends "its output is kept on your laptop", in place of "in the results".
- After a row 14 stop, row 14s's trial tarball goes too (as M1 says).

### Point 7 (14r when the trial ends badly): one rule for a `cut` after a send, and 14s widened; Medium; blocks U3
- **The facts at d17acc97.** 12r has no `ended-stop` answer at 75ae9eab. Its `ended` covers `done` or `STOP`, and row
  12's pass rule tells them apart. 14r's `ended` is its twin.
  - presence.txt is opened by tee at r1.sh:592 even when probe_presence fails. So every trial that reaches line 592 (a
    non-zero exit, a P1 trip, an INVALID line, an INVALID-presence.txt) reads `ended`, and C5's three checks decide,
    with C5's own texts.
  - Only a trial that died before line 592 (for example room_up, `lg "token 02"` or `lg "start 02"` failing: set -e,
    or `die`) reads `cut`.
- **R16 (the reads' rules, one new line):** "A `cut` read after this start's own send of that step is the step's own
  failure:
  - the row's own failure text goes to him: row 12's 'Other', row 14's 'other', rows 16 and 18's chain texts; row 19
    follows R14;
  - a `cut` found before any send in this start (a resume) gives the read row's cut text;
  - every stop at row 14, at 14r's `cut` or `move-cut`, and at rows 15 and 15b runs row 14s before rows 20m-24, as
    path M1, so the trial is always kept (C3)."
- **R17 (row 14s's command),** one line as written, so it also keeps a half-moved trial:
```text
cd OUT && tar -czf trial.tar.gz --ignore-failed-read r1/probe trial run-trial.out; sha256sum trial.tar.gz; sha256sum r1/probe/presence.txt r1/probe/exit.txt trial/presence.txt trial/exit.txt
```
  - Row 21's TRIAL cell reads: "`TRIAL-presence.txt` and `TRIAL-exit.txt` from `OUT/r1/probe/` where present there,
    else from `OUT/trial/`".
  - A missing file is named, not a stop, as row 14s already says.
  - GNU tar exits 0 on a missing member with `--ignore-failed-read`, and only warns on stderr, which no check reads (U2
    fact 1).

### Point 8 (the live-pattern test): yes, and 16r and 18r's patterns widen; Medium; blocks U3 (remote commands)
- **Verdict: the test is required, and as asked it would fail for 16r and 18r.**
  - `chain server` and `chain bites` start a child that r1.sh runs as `bash "$SELF" chain-run <name>` (r1.sh:924).
  - Between r1.sh's fork and that exec, the child still reads `… r1.sh chain <name>`. So `'r1[.]sh chain-run server'`
    can miss a just-started chain whose chain.log already exists, and read it as `cut`.
- **R18 (16r and 18r's commands):** each pattern on the left becomes the one on the right, one line each as written.
  pgrep reads an extended regex.
```text
run 16r #1:  'r1[.]sh chain-run server'  ->  'r1[.]sh chain(-run)? server'
run 18r #1:  'r1[.]sh chain-run bites'   ->  'r1[.]sh chain(-run)? bites'
```
  - Checked in scratch with the real pgrep: the pattern matches both forms.
  - From a one-string shell, once both had ended, it answers `none`.
  - The bites pattern does not match the server's forms.
- **R19 (the test, in reads.test.mjs):** "For each read with a `live` pattern P (an extended regex), P matches:
  - (a) its row's start command string from commands.json (the forked subshell carries that text);
  - (b) the command line r1.sh runs for the step: `bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh <block>`
    for 12r, 14r and 19r, and also `… r1.sh chain-run <name>` for 16r and 18r, read from r1.sh:924 at d17acc97 with
    `$SELF` from r1.sh:30;
  - and P never matches its own read's command string (term 3, as now)."

### Point 9 (the seven rows' wording): approved with three changes; Low except the 16r cut, Medium
- **The 30 s retry:** approved.
  - Where a row's limit is "the script's own" (10r, 13r), the could-not-read retry lasts at most 5 minutes.
  - R11, R12 and R16 above add their lines.
- **The stop texts:** approved as drafted, but for these:
  - row 12's "Other" (point 6);
  - R12's new text;
  - R16's split between this start's sends and a resume.
- **R20 (16r's `cut`; Medium; a stop rule, so it blocks U3, closed here).**
  - The cause: chain-run writes `.ended` on every exit (r1.sh:854), so a `cut` there means the chain process died
    hard. The blocks it finished are already in results/r1, and collect needs no chain.
  - 16r's cut text reads: "The server chain stopped on RS without its end marker; no bites were run, and the rest is
    collected."
  - Rows 19a-24 then run, as after a normal end. The bites are not called: r1.sh would refuse them (r1.sh:921).
  - 18r's cut text stays as drafted ("the rest is collected").

### Point 10 (the five cells, row 5, the list, the count, `<hostline>`, 13r): batched; Low unless named
- **Run 21:** "and it is listed in SHA256SUMS `[C3]`" becomes "and its line is in RAW-SHA256SUMS (R4)". Point 6's
  copies and R17's TRIAL source are added.
- **Run 24:** R4 is applied in full. SHA256SUMS lists exactly the files he drops. RAW-SHA256SUMS holds r1.tar.gz's and
  trial.tar.gz's lines, and bringup.tar.gz's on the short paths. The container's check is a plain `sha256sum -c
  SHA256SUMS`, and `--ignore-missing` is struck.
- **17b:** approved as is.
- **N13:** "and it is listed in SHA256SUMS (C3)" becomes "and its line is in RAW-SHA256SUMS (R4)".
- **N21:** approved. Add "and RAW-SHA256SUMS's lines compared with RS's (R4)".
- **PF14:** approved. The SAMPLE archive carries a RAW-SHA256SUMS of its own, as a real one does.
- **Row 5 under R5:** "D printed beside his S + 4 h" becomes "D printed, beside the README's rule: RS deleted by S + 3
  h 55 min at the latest (R5)".
- **The changed-cells list:** approved, with this ruling applied. Its "Found, not drafted" item is closed by point 6;
  its last "Batched" item is closed by points 5 and 10.
- **U1.1's count:** "Counts: 35 rows" becomes "Counts: 34 step rows (rows 0-25 plus 1a, 14a, 14s, 15b, 16a, 17b,
  18a, 19a); with 20m, 35; the seven read rows (10r-19r) are counted apart".
- **`<hostline>` and `<publine>` (N28): Medium.** They are values put into remote commands, so they need their
  patterns before U3's row 10 code. The patterns, each the whole line:
  - `<hostline>`: `^<LG> ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI[A-Za-z0-9+/]{43}$`, where `<LG>` is vms.txt's LG
    address as N28 checks it, and the key equals the one pinned for `npt-lg` at row 8.
  - `<publine>`: `^ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI[A-Za-z0-9+/]{43} npt-rs-to-lg$`, since rs.yaml:172 makes the
    key with that comment.
  - An Ed25519 key's base64 is 68 characters, always starting with that 25-character prefix (checked in scratch).
  - Neither pattern admits a quote, a backslash or a space beyond the two fixed ones.
- **13r (Low):** in run 13r #1, the first line below becomes the second, each one line as written. lg-boot writes
  one line (r1.sh:901). The pass rule also requires that the `lg-boot.txt:` line equals the `<s>` sent.
```text
if [ -e $f ] && grep -qxE '[0-9]{10}' $f; then a=ended;
if [ -e $f ] && [ $(wc -l < $f) -eq 1 ] && grep -qxE '[0-9]{10}' $f; then a=ended;
```

### What the builder applies (one hand-back)
- **Commands** (commands.json, regenerated):
  - run 14r #1: `ls -Ap` (R8);
  - run 19r #1: R13's line, and `run-collect-2.out` in its list (R14);
  - new run 19 #2 (R14);
  - new run 20m #1 (R15);
  - run 14s #1 (R17);
  - run 16r #1 and run 18r #1 (R18);
  - run 13r #1 (point 10);
  - run 12 #1, 14 #1, 16 #1 and 19a #1 leave the command list, carried as point 1 says.
- **Cells:**
  - rows 12 ("Other"), 14s, 15 (R10), 19 (R14), 19a (R9), 21, 24 and 5;
  - 16r's cut text (R20);
  - the reads' rules (R11, R12, R16, and the 5-minute bound);
  - N13 and N21;
  - U1.3's resume branch (R14);
  - U1.1's count;
  - N28's two patterns.
- **Tests:**
  - R9's allow-list, both ways;
  - R13's states (equal mtime `ended`; empty, partial or two lines `cut`);
  - R14's re-run branch;
  - R16's split between this start's sends and a resume;
  - R17 with a half-moved trial;
  - R19's pattern test;
  - 20m's string under `bash -n` and the quote and backslash rule.
  - The 35 fixtures are re-recorded wherever a read's string changed (term 5).
- **Not to his Advisor as a drop:** nothing. N15 and 19a are carried. Collect's re-run (R14) restores P5 and T4's
  design, and no rule of his is touched.
- **For Mustafa:** nothing. No step of his changes, and no decision is his.

## U3m apply: the ruling R8-R20 (builder brief, 2026-12-08 05:4x UTC; Fable read it)
- **What:** apply "## Ruling: U3m (2026-12-08)" in one hand-back: its "What the builder applies" list, plus two places
  it implies:
  - N15's places in U1.2's third column move from the four removed calls to the reads' `any-block:` lines (12r, 14r,
    16r, 18r, 19r), and 19a's to row 19a's re-read of 14r, so the coverage test asks for tags where the checks now are;
  - row 21's TRIAL cell and 20m's RAW-SHA256SUMS line, as R15 and R17 give them.
- **Which text wins:** R8-R20 where they name R1-R7, then R1-R7, then U1, then C1-C12. A clash between R8-R20 and
  R1-R7 is reported, not resolved.
- **Generated, not retyped:** the ruled rows and cells come back as a second addendum, "## U3m addendum 2: the ruled
  rows", in U1.1's column form, by row id. The generator reads it, lets it win by row id over U1 and the first
  addendum, and hashes it. Each changed command string equals the ruling's own block byte for byte (compared before
  the append).
- **No repairs:** a ruled string that fails in the harness is reported with its failing state, never altered.
- **Tests:** R9 both ways; R13's states (equal mtime `ended`; empty, partial or two lines `cut`); R14's branch (cut,
  re-send, ended, and a second cut stopping); R16's split; R17 with a half-moved trial; R19 against commands.json's
  real start strings and r1.sh's own command lines; term 3 again on the widened 16r and 18r patterns; 20m under
  `bash -n` and the quote and backslash rule; the fixtures re-recorded wherever a read's string changed.
- **The worktree:** its four generated files differ from the branch's (75ae9eab) only by the commit line. Its scratch
  plan is the main plan at 1470d14, a blank line, then addendum 2.
- **Kept:** DROPPED.md may differ from 75ae9eab only by its commit line, and no row of rows.json moves from kept to
  dropped.
- **The hand-back:** addendum 2 as a text block; one table giving, for each of R8-R20, the row, cell or test where it
  landed; which states ran for real and which were hand-made; `git status` and a SHA-256 per changed file; the test
  counts.
- **Not changed here:** R14's gate (D - 0:20) for a second collect of up to 15 minutes leaves about 5 minutes for rows
  20m-24 and his deletes. It goes to the review pass (U8).
- **Then:** integrated as for U3m. No second ruling pass unless the builder reports a misfit under the spec-round stop
  rule. Then U3.

## U3m addendum 2: the ruled rows (builder, 2026-12-08; the ruling "Ruling: U3m (2026-12-08)" R8-R20 applied)
The rows and cells that ruling changes, by row id, in U1.1's, U1.2's and the first addendum's column forms. Each row
here wins by its id over U1.1 and over the first addendum; row 20m is new, after row 20. Which text wins: R8-R20 where
they name R1-R7, then R1-R7, then U1, then C1-C12. The ruling's own words are copied by script from its section; the
rest of each cell is U1's or the first addendum's, and the builder's joining words are named in the list at the end.
A command key keeps its number when a call leaves its row (run 12 #2, 14 #2, 16 #2 and 16 #3 stay); the number of a
call that left is not reused.

**The reads' rules, as ruled** (they join the first addendum's "How every read works"):
- **Point 1:** Each is the same command, `pgrep -u npt -f 'r1[.]sh'` with the same user, inside the step's read. The read's `any-block:` line comes before the send, and its status is checked (1 means none; above 1 fails the read). Carried by `any-block:` in 12r (row 12), 14r (row 14), 16r (row 16), 18r (row 18) and 19r (row 19), each read right before its send.
- **R11:** After this start's own send, `none` means the start did not take: the row stops with its could-not-read text, and the step is never sent again, in this start or a later one (the journal holds the send).
- **R12:** `none` with `any-block: live`: re-read every 30 s for at most 5 minutes. Still live, the row stops with: 'Another r1.sh step is still running on RS, so <step> was not started. Delete LG, then RS.' Rows 16, 18 and 19 add ', by your README times'. Before any send that follows a wait (this one or a `live` answer), the row's fit gate (14a, 16a or 18a, where the row has one) is checked again; a miss takes its C4 path.
- **R16:** A `cut` read after this start's own send of that step is the step's own failure:
  - the row's own failure text goes to him: row 12's 'Other', row 14's 'other', rows 16 and 18's chain texts; row 19 follows R14;
  - a `cut` found before any send in this start (a resume) gives the read row's cut text;
  - every stop at row 14, at 14r's `cut` or `move-cut`, and at rows 15 and 15b runs row 14s before rows 20m-24, as path M1, so the trial is always kept (C3).
- **Point 9:** Where a row's limit is "the script's own" (10r, 13r), the could-not-read retry lasts at most 5 minutes.

**U1.1's count (point 10):** Counts: 34 step rows (rows 0-25 plus 1a, 14a, 14s, 15b, 16a, 17b, 18a, 19a); with 20m, 35; the seven read rows (10r-19r) are counted apart

**N28's two patterns (point 10), each the whole line:**
- `<hostline>`: `^<LG> ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI[A-Za-z0-9+/]{43}$`, where `<LG>` is vms.txt's LG address as N28 checks it, and the key equals the one pinned for `npt-lg` at row 8.
- `<publine>`: `^ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI[A-Za-z0-9+/]{43} npt-rs-to-lg$`, since rs.yaml:172 makes the key with that comment.

**U1.3's resume branch (R14):** the never-re-issue steps read (bringup, the trial, a chain; collect is re-run once by R14).

| # | Step | Exact fixed remote command | Fg / detached | Time limit (source) | Marker read, and the pass rule | A stop tells him |
|---|---|---|---|---|---|---|
| 5 | D, and the 15 minutes re-checked (row B14) | (none) | local | (none) | D = T0 + 3:55 `[C1]`; row 2's 15 minutes re-checked against T0 `[C1]`; D printed, beside the README's rule: RS deleted by S + 3 h 55 min at the latest (R5) | "RS's host key was confirmed more than 15 minutes after RS started. Delete LG, then RS." |
| 12 | `r1.sh bringup` (rows B15-B17) | first 12r (run 12r #1), its `any-block:` line carrying N15 (point 1); then `set -C; setsid nohup R1SH bringup < /dev/null > OUT/run-bringup.out 2>&1 &` (N16) | **detached** `[C8]` | r1.sh's short waits (r1.sh:293-305, :314, :492; npt-load-ctl:81); the script's own bound, 10 min | first trace `OUT/run-bringup.out`; the end is the process gone; then `done` and no `STOP` → `c5.txt`; `dist.txt` "dist: equal to the expected list (N files)" and no `DIST-DIFFERS`; `alone.txt` "alone 1: …" and no `TIMING-INVALID` (r1.sh:488-526) No script check reads stderr text as a failure, in any `OUT/run-*.out` or chain log. Markers and exit codes decide (U2 fact 1). Its markers are read by 12r, before the send and until `ended`. | C5: "A firewall is not in force. No room was opened. Delete LG, then RS." DIFFERS: "RS built a page that differs from the reviewed one. Delete LG, then RS." `alone` 0: "The game tick's CPU on RS is not free (alone 0). Delete LG, then RS." Other: "Bring-up failed; its output is kept on your laptop. Delete LG, then RS." |
| 14 | The trial: one direct `r1.sh probe`, never judged (row B18) | first 14r (run 14r #1), its `any-block:` line carrying N15 (point 1); then `set -C; setsid nohup R1SH probe < /dev/null > OUT/run-trial.out 2>&1 &` (N16) | **detached** `[C8]` | the script's bound **25 min** `[C4]` (r1.sh's: the probe's exit within 852 s, :580-585; LG's end within 120 s, :589) | after the process has ended `[C5]`: **(1)** `exit.txt` reads exactly `probe exit: nonzero 0`; **(2)** `presence.txt` holds the six lines `P0: present at both edges` to `B1: present at both edges`, no line containing `INVALID`, and no `INVALID-presence.txt` beside it; **(3)** its line `report P1 (never judged): rise 0, …` is there. **The P1 trip is checked first:** a line `report P1 (never judged): rise <n>` with an integer n above 0 trips, whatever any other line names. summary.txt carries every `report` line and every `P1` line as printed `[C5]` No script check reads stderr text as a failure, in any `OUT/run-*.out` or chain log. Markers and exit codes decide (U2 fact 1). Read by 14r; a refused re-send is seen by 14r before and after the send. | P1 trip: "The trial tripped the P1 drop rule. Its numbers are in the results for the advisor's reading. The counted run did not start, and nothing in the probe changes before your answer. Delete LG, then RS." Every other failure, an unread rise or a missing `report P1` line included: "The trial probe failed; the counted run did not start. Delete LG, then RS." `[C5]` Then row 14s |
| 14s | On a stop at row 14: the trial kept `[C3]` | once the trial's process has ended: `cd OUT && tar -czf trial.tar.gz --ignore-failed-read r1/probe trial run-trial.out; sha256sum trial.tar.gz; sha256sum r1/probe/presence.txt r1/probe/exit.txt trial/presence.txt trial/exit.txt` (each `;`, as row 20, so a file the trial never wrote cannot skip the tarball's hash; R17 keeps a half-moved trial too) | fg | the script's own. If the process still lives at row 14's 25-minute bound, it cannot be halted (no kill: r1.sh:5-7); 14s waits up to 5 more minutes for it to end, then tars what exists and names the trial as cut | the tarball lies outside `results/r1`, its SHA-256 printed; a missing TRIAL file named, not a stop; **no collect runs**, because trial files still sit in `results/r1` `[C3]` | (part of every stop at row 14, at 14r's `cut` or `move-cut`, and at rows 15 and 15b, as R16 gives it; then rows 20m-24 on the copies, as path M1) |
| 15 | Move the trial out (P2, T3) | `mkdir OUT/trial && find OUT/r1/probe -mindepth 1 -maxdepth 1 ! -name attempts -exec mv -t OUT/trial/ {} + && cp OUT/run-trial.out OUT/trial/` | fg | the script's own | `OUT/r1/probe` holds only `attempts`, with one line; `OUT/trial/presence.txt` present. On a resume, `read 14r: moved` means done; `read 14r: move-cut` stops with 14r's move-cut text, and row 14s runs (point 7). | "The trial's files could not be moved aside; the counted run did not start. Delete LG, then RS." |
| 16 | The counted server chain (row H1) | first 16r (run 16r #1), its `any-block:` line carrying N15 (point 1); then `R1SH chain server` | fg call; r1.sh detaches the chain itself (r1.sh:924-925) | the blocks at R1's figures, about 92 min with S14's 48 `[C4]` (R1:32-37, :320-322); r1.sh's own 20-minute guards stay r1.sh's (r1.sh:75-86) `[C4]` | `chain/server.chain.log` appears; `R1SH chain-status` polled until `chain/server.ended` (:854, :928-935); the counted probe's `attempts` gains line 2 and its logs read `-a2` No script check reads stderr text as a failure, in any `OUT/run-*.out` or chain log. Markers and exit codes decide (U2 fact 1). Read by 16r. | **Not a stop** `[rev 3]`: a block marked `stopped` is a summary line ("A server block stopped; see the summary"), and r1.sh's chain rule goes on. The one stop is the `chain` call itself refusing (a non-zero exit with "bring-up is not done", "bring-up stopped (C5)" or "the … chain still runs": r1.sh:914-922): "The server chain could not be started. Delete LG, then RS, by your README times." |
| 19 | `r1.sh collect` (rows T1, H2) | after both chains have ended (or path M3), and after 19a's re-read of 14r: `setsid nohup R1SH collect < /dev/null > OUT/run-collect.out 2>&1 &`; after a `read 19r: cut`, once: `set -C; setsid nohup R1SH collect < /dev/null > OUT/run-collect-2.out 2>&1 &` (R14). One collect after both chains; the early collect after the server chain is dropped `[rev 3]` `[C6]` | **detached** `[C8]`, both calls | the script's bound 15 min `[C4]` (no frozen limit; R1:120); no other r1.sh command while it runs (msg-1204:53-54). It is sent once, and only on `read 19r: cut` with `any-block: none`, `run-collect-2.out absent`, and now at most D - 0:20. After the re-send, 19r is polled inside a new 15 minutes. | `read 19r: ended` (R13). After a `cut`, R14's one re-run. | **"Collect did not finish on RS. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report."** `[C2]` `read 19r: cut` with `run-collect-2.out present`, or any condition above not met, stops with row 19's C2 text. |
| 19a | No trial files in `results/r1` before collect (N23) `[C3]` | 14r's command (run 14r #1), read again | fg; after `server.ended` (and the bites, or path M3) and before row 19's send (point 1) | the script's own | `read 14r: moved`, `attempts 1` or `attempts 2`, and every `probe:` line is one of `attempts`, `exit.txt`, `presence.txt`, `INVALID-presence.txt`, `stat-before.txt`, `stat-after.txt` and `cut.txt`, or a name that starts with `super-02-a2`, `room-02-a2` or `load-02-a2` and does not end in `/`. | "Trial files are still in the judged folder, so collect was not run. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report." `[C2]` `[C3]` |
| 20m | RS-side checksums and the raw bring-up on the short paths (M1, M2, and every stop from row 12's send to row 16's call) | `cd OUT && tar -czf bringup.tar.gz --ignore-failed-read r1/bringup run-bringup.out; sha256sum bringup.tar.gz; sha256sum r1/bringup/facts.txt` | fg | the script's own | a line for bringup.tar.gz, and one for facts.txt unless bring-up never wrote it (named, not a stop) | (none: row 21's mismatch text covers the copies) |
| 21 | Copy the results (rows T1, T2) | (local) `scp.exe -F … npt-rs:/var/lib/npt/results/r1.tar.gz <run>\raw`; `scp.exe -F … npt-rs:/var/lib/npt/results/trial.tar.gz <run>\raw` `[C3]`; each selected file and `s14/` by `scp -r`; `TRIAL-presence.txt` and `TRIAL-exit.txt` from `OUT/r1/probe/` where present there, else from `OUT/trial/` `[C3]` `[C8]`. On the short paths (M1, M2, and every stop from row 12's send to row 16's call), as R15 gives it: `bringup.tar.gz` by scp into the raw folder; `bringup/facts.txt` into the results folder, as on the normal path; each copy checked against 20m's lines; bringup.tar.gz's line goes into RAW-SHA256SUMS (R4) | local | msg-1204:57; the script's own | each copy's SHA-256 (Get-FileHash, lower-cased) equals RS's line; r1.tar.gz's equals `collect/tarball.sha256`; **trial.tar.gz's equals row 15b's (or 14s's) line (N13)**, and its line is in RAW-SHA256SUMS (R4). The two TRIAL files keep their bytes, so their hashes match RS's lines | **"A copied file does not match RS's checksum. No results file was made. Delete LG, then RS, by your README times."** `[C2]` |
| 24 | SHA256SUMS, the archive and the summary (Q5 (b), row T9) | (local) | local | the script's own | `SHA256SUMS` in sha256sum's own format, equal to RS's lines for RS's files `[C3]`. R4 is applied in full. SHA256SUMS lists exactly the files he drops. RAW-SHA256SUMS holds r1.tar.gz's and trial.tar.gz's lines, and bringup.tar.gz's on the short paths. The container's check is a plain `sha256sum -c SHA256SUMS`, and `--ignore-missing` is struck. (point 10) The container never runs `-c` on RAW-SHA256SUMS. It compares its two lines with RS's: collect/tarball.sha256, and row 15b's line, or row 14s's after a stop. (R4); the archive made; its SHA-256 printed; summary.txt with the three lines and every trial `report` and `P1` line `[C5]` | "The results file could not be made. Delete LG, then RS, by your README times." `[C2]` |
| 10r | Row 10's known_hosts line, read (row B12) | `set -euo pipefail; n=0; if [ -e .ssh/known_hosts ]; then n=$(grep -cxF '<hostline>' .ssh/known_hosts) \|\| [ $? -eq 1 ]; fi; echo known_hosts lines: $n; if [ $n -eq 0 ]; then a=none; elif [ $n -eq 1 ]; then a=once; else a=more; fi; echo read 10r: $a` | fg, read-only | inside row 10's (the script's own); ConnectTimeout 10; a could-not-read retried for at most 5 minutes (point 9) | after row 10 #3: `read 10r: once` passes ("the line present once"); `read 10r: none` and `read 10r: more` stop. `<hostline>` passes N28 first | "RS's key could not be set on LG. Delete LG, then RS." (row 10's) |
| 12r | Bring-up's markers, read (rows B15-B17; N14, N15, N16) | `set -euo pipefail; cd OUT; if pgrep -u npt -f 'r1[.]sh bringup' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in run-bringup.out r1/bringup/attempts r1/bringup/done r1/bringup/STOP r1/bringup/c5.txt r1/bringup/dist.txt r1/bringup/DIST-DIFFERS r1/bringup/alone.txt r1/bringup/TIMING-INVALID; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; n=0; if [ -e r1/bringup/attempts ]; then n=$(wc -l < r1/bringup/attempts); fi; echo attempts $n; if [ -e r1/bringup/dist.txt ]; then awk -v p='dist.txt: ' 'NR == 1 {print p $0}' r1/bringup/dist.txt; fi; if [ -e r1/bringup/alone.txt ]; then awk -v p='alone.txt: ' 'NR == 1 {print p $0}' r1/bringup/alone.txt; fi; if [ $p = live ]; then a=live; elif [ -e r1/bringup/done ] \|\| [ -e r1/bringup/STOP ]; then a=ended; elif [ -e run-bringup.out ] \|\| [ -e r1/bringup/attempts ]; then a=cut; else a=none; fi; echo read 12r: $a` | fg, read-only | before row 12's start, then polled inside row 12's 10 min; ConnectTimeout 10 | before the start: `read 12r: none` with `any-block: none` sends row 12 #2; `read 12r: live` waits; `read 12r: ended` skips to the checks; `read 12r: cut` stops. After the send: polled until `read 12r: ended`; then row 12's pass rule on its data lines (`r1/bringup/done present`, `r1/bringup/STOP absent`, `r1/bringup/c5.txt present`, `dist.txt: dist: equal to the expected list (N files)` and `r1/bringup/DIST-DIFFERS absent`, `alone.txt: alone 1: …` and `r1/bringup/TIMING-INVALID absent`) A `cut` after this start's own send gives row 12's "Other" text (R16). | cut, found before any send in this start (R16): "Bring-up was started on RS and ended without its end marker, so it is not started again. Delete LG, then RS." Could not read: "RS's bring-up state could not be read. Delete LG, then RS." any-block live (R12): "Another r1.sh step is still running on RS, so bring-up was not started. Delete LG, then RS." |
| 13r | LG's boot record, read (row B14; N12) | `set -euo pipefail; cd OUT; f=r1/bringup/lg-boot.txt; if [ -e $f ]; then echo $f present; awk -v p='lg-boot.txt: ' '{print p $0}' $f; else echo $f absent; fi; if [ -e $f ] && [ $(wc -l < $f) -eq 1 ] && grep -qxE '[0-9]{10}' $f; then a=ended; elif [ -e $f ]; then a=cut; else a=none; fi; echo read 13r: $a` | fg, read-only | inside row 13's (the script's own); ConnectTimeout 10; a could-not-read retried for at most 5 minutes (point 9) | after row 13 #2: `read 13r: ended` with `lg-boot.txt: <s>` passes ("holds it"); any other answer, or another line, stops. lg-boot is re-runnable, so `none` before its send sends row 13 #2; `none` after this start's own send: open, R11 against this cell's re-send (this addendum's list, open 3) The pass rule also requires that the `lg-boot.txt:` line equals the `<s>` sent. | "LG's boot time could not be recorded. Delete LG, then RS." (row 13's) |
| 14r | The trial's markers, its move's and 15b's tarball's, read (row B18; N13, N14, N15, N16, N23) | `set -euo pipefail; cd OUT; if pgrep -u npt -f 'r1[.]sh probe' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in run-trial.out r1/probe/attempts r1/probe/exit.txt r1/probe/presence.txt r1/probe/INVALID-presence.txt /var/lib/npt/run/room-02.holder trial trial/exit.txt trial/presence.txt trial/run-trial.out trial.tar.gz; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; n=0; if [ -e r1/probe/attempts ]; then n=$(wc -l < r1/probe/attempts); fi; echo attempts $n; if [ -d r1/probe ]; then ls -Ap r1/probe \| awk -v p='probe: ' '{print p $0}'; fi; if [ -e r1/probe/exit.txt ]; then awk -v p='exit.txt: ' '{print p $0}' r1/probe/exit.txt; fi; if [ -e r1/probe/presence.txt ]; then awk -v p='presence.txt: ' '{print p $0}' r1/probe/presence.txt; fi; if [ -e trial/exit.txt ]; then awk -v p='trial exit.txt: ' '{print p $0}' trial/exit.txt; fi; if [ -e trial/presence.txt ]; then awk -v p='trial presence.txt: ' '{print p $0}' trial/presence.txt; fi; if [ -d trial ]; then a=move-cut; if [ -e trial/run-trial.out ]; then a=moved; fi; elif [ $p = live ]; then a=live; elif [ -e /var/lib/npt/run/room-02.holder ]; then a=cut; elif [ -e r1/probe/presence.txt ]; then a=ended; elif [ -e run-trial.out ] \|\| [ -e r1/probe/attempts ]; then a=cut; else a=none; fi; echo read 14r: $a` | fg, read-only | before row 14's start, then polled inside row 14's 25 min (and 14s's 5 more); ConnectTimeout 10 | before the start: `read 14r: none` with `any-block: none` sends row 14 #2; `live` waits; `ended` goes to the pass rule; `moved` goes on after row 15 (15b, re-runnable, then row 16a); `cut` and `move-cut` stop. After the send: polled until `ended`, then C5's three checks on its `exit.txt:` and `presence.txt:` lines, `r1/probe/INVALID-presence.txt absent`, `attempts 1`; a refused re-send shows the same answer and `attempts <n>` before and after. After row 15: `read 14r: moved`, `attempts 1`, and the `probe:` lines name `attempts` alone. The trial's own room down: `/var/lib/npt/run/room-02.holder absent` (T4) Read again as row 19a's call (R9). A `cut` after this start's own send gives row 14's "other" text (R16). | cut, found before any send in this start (R16): "The trial was started on RS and ended without its end marker; the counted run did not start. Delete LG, then RS." move-cut: "The trial's files were only partly moved aside; the counted run did not start. Delete LG, then RS." Could not read: "RS's trial state could not be read; the counted run did not start. Delete LG, then RS." any-block live (R12): "Another r1.sh step is still running on RS, so the trial was not started. Delete LG, then RS." |
| 16r | The server chain's markers, read (row H1; N14, N15) | `set -euo pipefail; cd OUT; if pgrep -u npt -f 'r1[.]sh chain(-run)? server' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in r1/chain/server.chain.log r1/chain/server.ended; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; if [ $p = live ]; then a=live; elif [ -e r1/chain/server.ended ]; then a=ended; elif [ -e r1/chain/server.chain.log ]; then a=cut; else a=none; fi; echo read 16r: $a` | fg, read-only | before row 16's call, then polled with row 16 #3 inside row 16's bound; ConnectTimeout 10 | before the call: `read 16r: none` with `any-block: none` sends row 16 #2; `live` polls row 16 #3; `ended` goes to row 17 and 18a; a `cut` found before any send in this start (a resume) gives R20's text; rows 19a-24 then run, as after a normal end, and the bites are not called (R20). A `cut` after this start's own send: open, R16 against R20 (this addendum's list, open 2). After the call: `read 16r: live` or `ended` (`r1/chain/server.chain.log present`) | cut: "The server chain stopped on RS without its end marker; no bites were run, and the rest is collected." Could not read: "RS's server chain state could not be read. Delete LG, then RS, by your README times." any-block live (R12): "Another r1.sh step is still running on RS, so the server chain was not started. Delete LG, then RS, by your README times." |
| 18r | The bites chain's markers, read (row H3; N14, N15) | `set -euo pipefail; cd OUT; if pgrep -u npt -f 'r1[.]sh chain(-run)? bites' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in r1/chain/bites.chain.log r1/chain/bites.ended; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; if [ $p = live ]; then a=live; elif [ -e r1/chain/bites.ended ]; then a=ended; elif [ -e r1/chain/bites.chain.log ]; then a=cut; else a=none; fi; echo read 18r: $a` | fg, read-only | before row 18's call, then polled with row 16 #3 inside row 18's 0.10 h; ConnectTimeout 10 | before the call: `read 18r: none` with `any-block: none` sends row 18 #1; `live` polls; `ended` goes to row 19a; `cut` stops the bites, and the rest is collected A `cut` after this start's own send gives row 18's chain text (R16). | cut: "The bites chain stopped on RS without its end marker; the rest is collected." Could not read: "RS's bites state could not be read; the rest is collected." any-block live (R12): "Another r1.sh step is still running on RS, so the bites chain was not started. Delete LG, then RS, by your README times." |
| 19r | Collect's markers, read (rows T1, H2; N14, N15) | `set -euo pipefail; cd OUT; if pgrep -u npt -f 'r1[.]sh collect' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in run-collect.out run-collect-2.out r1/collect r1/collect/judge.txt r1/collect/tarball.sha256 r1.tar.gz; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; if [ -e r1/collect/tarball.sha256 ]; then awk -v p='tarball.sha256: ' '{print p $0}' r1/collect/tarball.sha256; fi; if [ $p = live ]; then a=live; elif [ -e r1/collect/tarball.sha256 ] && [ $(wc -l < r1/collect/tarball.sha256) -eq 1 ] && grep -qxE '[0-9a-f]{64}  /var/lib/npt/results/r1[.]tar[.]gz' r1/collect/tarball.sha256; then a=ended; elif [ -e run-collect.out ] \|\| [ -e r1/collect ]; then a=cut; else a=none; fi; echo read 19r: $a` | fg, read-only | before row 19's start, then polled inside row 19's 15 min; ConnectTimeout 10 | before the start: `read 19r: none` with `any-block: none` sends row 19 #1; `live` waits; `ended` goes to row 20; `cut` after this start's own send: R14's one re-run (row 19); a `cut` found on a resume: open, R16 against R14 (this addendum's list, open 1). After the send: polled until `read 19r: ended` (R13: tarball.sha256 holds one whole sha256sum line for r1.tar.gz); its `tarball.sha256:` line is row 21's r1.tar.gz check | cut (as U1.3 reads T4): "Collect stopped on RS without its end marker. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report." Could not read: "RS's collect state could not be read. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report." any-block live (R12): "Another r1.sh step is still running on RS, so collect was not started. Delete LG, then RS, by your README times." |

| Id | What it checks | Where it lives |
|---|---|---|
| N13 | The trial tarball's SHA-256 on the laptop equals RS's line, and its line is in RAW-SHA256SUMS (R4) | run rows 14s, 15b and 21 |
| N15 | No live r1.sh before a start: the reads' `any-block:` line (`pgrep -u npt -f 'r1[.]sh'`, with its status checked), carried (point 1) | run rows 12r, 14r, 16r, 18r and 19r |
| N21 | The SAMPLE round trip: the sample archive's SHA256SUMS checked by a plain `sha256sum -c SHA256SUMS`, with no flag, in the container (R4), and RAW-SHA256SUMS's lines compared with RS's (R4), and its results against the expected list (rev 3's Q8; C10) | preflight PF14; his drop into the chat |

**Open: three clashes inside the ruling, each on a stop rule** (no cell decides them; they go to the ruling pass):
1. **19r's `cut` on a resume** (a restart of the script finds collect cut, none of its sends in this start). R16's second line: "a `cut` found before any send in this start (a resume) gives the read row's cut text", so 19r's cut text stops and RS's results are lost. R14: collect is re-sent once on `read 19r: cut` with `any-block: none` and `run-collect-2.out absent`, and "RS's own file shows the second run, so the rule holds across a restart of the script as well", so it re-runs. 19r's pass cell names R14 after this start's own send only.
2. **16r's `cut` after this start's own send** (the server chain this start called dies without `server.ended`). R16's first line: "rows 16 and 18's chain texts", so row 16's "The server chain could not be started. Delete LG, then RS, by your README times." stops, and nothing is collected. R20: 16r's cut text, "no bites were run, and the rest is collected", and "Rows 19a-24 then run, as after a normal end". 16r's pass cell gives R20 on a resume only.
3. **13r's `none` after this start's own send of row 13 #2** (lg-boot.txt still absent). The first addendum's 13r cell, approved by point 9: "lg-boot is re-runnable, so `none` re-sends row 13 #2". R11: "After this start's own send, `none` means the start did not take: the row stops with its could-not-read text, and the step is never sent again". 13r's pass cell keeps the send before its read only.

**What addendum 2 changes, cell by cell** (the ruling's words unless named as the builder's):
- run 5's pass cell: point 10's row 5 words.
- run 12: its command cell loses run 12 #1 (N15's pgrep), carried by 12r's `any-block:` (point 1; builder's joining words); its "Other" stop text ends "its output is kept on your laptop" (R15); its pass cell names 12r (builder's words, from the first addendum's list).
- run 14: its command cell loses run 14 #1, carried by 14r (point 1; builder's joining words); its pass cell names 14r and the refused re-send (builder's words, from the first addendum's list).
- run 14s: R17's command; its stop cell as R16 gives it (builder's joining words).
- run 15's pass cell: R10.
- run 16: its command cell loses run 16 #1, carried by 16r (point 1; builder's joining words); its pass cell names 16r.
- run 19: run 19 #2 (R14); its pass cell R14's; R14's send and poll rules in its time-limit cell and R14's stop rule in its stop cell (builder's placing).
- run 19a: its command cell R9's ("14r's command (run 14r #1), read again"), so run 19a #1 leaves the command list; its timing as point 1 gives it; its pass cell R9. Its place for N23 (`run row 19a`, U1.2) is unchanged: the anchor now marks the 14r re-read; only N15's places moved.
- run 20m: new (R15).
- run 21: R17's TRIAL cell, R15's short-path copies, and point 10's pass words.
- run 24's pass cell: point 10's R4 words.
- 10r and 13r: point 9's 5-minute retry; 13r's command and pass words as point 10 gives them; 13r's re-send marked open (open 3; builder's words).
- 12r, 14r, 16r, 18r and 19r: R12's text in their stop cells, with "<step>" named by the builder: bring-up, the trial, the server chain, the bites chain, collect.
- 12r, 14r and 18r: R16's after-send line named in their pass cells (builder's words).
- 14r's command: R8 (`ls -Ap`).
- 16r: R18's pattern; R20's cut text, and R20's rows 19a-24 in its pass cell, for a resume (open 2); R12's text.
- 18r: R18's pattern; R12's text.
- 19r: R13's line and `run-collect-2.out` in its list (R14); its pass cell names R14's re-run after this start's own send (open 1); R12's text.
- N13: point 10's words. N15: its places move to the reads' `any-block:` lines (12r, 14r, 16r, 18r, 19r), as point 1 carries it (the apply brief). N21: point 10's added words.
- The reads' rules: point 1's carry, R11, R12, R16 and point 9's bound. U1.1's count and N28's two patterns: point 10's. U1.3's resume branch: R14's.
- Kept, not changed: 17b (point 10: approved); DROPPED.md and rows.json's kinds (point 1: N15 and 19a are carried).
- Batched, not applied (not on the ruling's apply list): R4's container check compares "its two lines" (r1.tar.gz's and the trial's), and on the short paths RAW-SHA256SUMS also holds 20m's bringup.tar.gz line; paths M1 and M2 still read "copies results/r1/bringup" and "rows 22-24", where R15 and R16 give bringup.tar.gz by row 20m and "rows 20m-24"; PF14's cell does not yet say point 10's "The SAMPLE archive carries a RAW-SHA256SUMS of its own, as a real one does".
- A behaviour change, by R13: the first addendum's 19r `cut` state (judge.txt written after a whole tarball.sha256) now reads `ended`.

## U3m ruling ask 2 (for the advisor agent, 2026-12-08 06:2x UTC; Fable read it)
- **Inputs:** "U3m addendum 2: the ruled rows" above and its "Open" list, built at 94923bf5 (reads test 16 pass, 48
  states). Which text wins: R8-R20 where they name R1-R7, then R1-R7, then U1, then C1-C12.
- **The three clashes the builder found** (each on a stop rule, so U3 waits), with its picks:
  1. 19r's `cut` found on a resume: R16 (19r's cut text, a stop that loses RS's results) against R14 (one re-run, "so
     the rule holds across a restart of the script as well"). Its pick: R14.
  2. 16r's `cut` after this start's own send: R16 (row 16's "could not be started" stop; nothing is collected)
     against R20 ("no bites were run, and the rest is collected"; rows 19a-24 run). Its pick: R20.
  3. 13r's `none` after this start's own send of row 13 #2: the first addendum's approved "`none` re-sends row 13 #2"
     against R11 (stop, and never send again). Its pick: R11, unless re-runnable steps are exempt; if the re-send is
     kept, a bound on it.
- **Also asked (Fable):**
  4. 14s's and 20m's exit status. R17's 14s hashes four files, and presence.txt and exit.txt each exist in only one
     place (r1/probe or trial), so its last `sha256sum` may exit non-zero in every state; 20m's facts.txt may be
     absent on a short path. Run 14s on the failed-trial fixture and read its status. If it is non-zero, say which
     statuses pass, since "exit codes decide" (U2 fact 1) would otherwise stop a step meant never to stop.
  5. 18r's twin of point 2: whether "row 18's chain text" after its own send (R16) also reads "could not be started"
     for a chain that did start.
  6. M1 and M2's stale words ("copies results/r1/bringup", "rows 22-24"): folded in, or confirmed batched.
- **The form of the answer:** one decision table, a row per read and answer in each context (before any send in this
  start, after this start's own send, found on a resume), with its action and exact text. The builder puts that table
  into commands.json, so that the tests' `passR9`, `decideR14`, `textR16` and `trialSource` read it instead of holding
  their own reading, and the script embeds it byte for byte.
- **The agent's writes:** one new section at the end of this file, "## Ruling: U3m opens (2026-12-08)", in blocks. It
  edits no existing section, gives exact words by row id, and grades on the one severity scale.
- **Then:** one small builder pass: addendum 3 wins by row id, the table goes into commands.json, the data is
  regenerated and the tests re-run. Then U3.

## Ruling: U3m opens (2026-12-08)
The advisor agent, its role from main's `.claude/agents/advisor.md` at 6bf2b80c, at xhigh. Read: "U3m addendum 2"
(94923bf5's rows) and "U3m ruling ask 2" (a48722b). Written in blocks.

**Where the clashes come from:** my own R16 was too wide. Its first line sent every after-send `cut` to "the row's own
failure text". Rows 16 and 18 have only a call-refused text, and row 19 had R14. Its "never sent again" (R11) was meant
for the never-re-issue steps only. The table below replaces R11's and R16's general lines wherever it covers a read.
It ranks above R8-R20.

**Run in scratch only** (the scratchpad's u3m-14s.sh). R17's 14s exits 1 in every trial state tried:
- the trial died before presence.txt;
- a C5 stop;
- a half-moved trial;
- tar unable to write.
R15's 20m exits 0 with facts.txt and 1 without it. The tarball line is present whenever tar succeeds.

### The six points
1. **19r's `cut` found on a resume: R14 wins. Medium** (my wording; a restart after a cut collect would have lost
   the counted results).
   - RS's own `run-collect-2.out` decides, in every context.
   - Blocks U3 (a stop rule); closed by the table.
2. **16r's `cut` after this start's own send: R20 wins. Medium.**
   - The chain started, so "could not be started" is false.
   - Collecting what the finished blocks wrote loses nothing.
   - Row 16's call-refused text stays only for the call's own non-zero exit.
   - Blocks U3; closed.
3. **13r's `none` after this start's own send: stop. Low.**
   - Row 13 #2 is a foreground call. Its exit is known before 13r reads, so `none` after an exit-0 send is an anomaly,
     not a slow start.
   - Row 13 is re-runnable (P5), so R11's "never sent again" does not bind a later start: each start sends row 13 #2
     at most once.
   - Blocks U3; closed.
4. **14s's and 20m's exit status: statuses 0 and 1 pass, and their lines decide. Medium.**
   - sha256sum exits 1 for any missing file, and R17 hashes four files of which some are always missing.
   - Any other status, ssh's 255 included, is could-not-read.
   - **R21:** in both commands, the `;` after the tar becomes `&&`, so a failing tar can never be followed by a hash of
     a partial archive.
   - Blocks U3 (a remote command); closed.
5. **18r's twin of point 2: the same ruling. Medium.**
   - After this start's own call, a bites chain that started and then died gives 18r's cut text and rows 19a-24, never
     "could not be started".
   - Blocks U3; closed.
6. **M1's and M2's stale words: folded in now. Low; batched, no stop rule.**
   - **R22.** M1's "What follows" reads: "nothing more starts, and `collect` is not run. Row 20m packs bring-up on RS
     and prints its lines, and rows 21-24 run on the copies. If row 14 stopped instead, row 14s's trial tarball goes
     too."
   - M2 reads: "the same, with row 15b's trial tarball copied as well."
   - R4's "compares its two lines" reads "compares its lines (two, or three on the short paths) with RS's".
   - PF14 adds: "The SAMPLE archive carries a RAW-SHA256SUMS of its own, as a real one does."

**R21's two commands, one line each as written** (they replace R17's and R15's):
```text
cd OUT && tar -czf trial.tar.gz --ignore-failed-read r1/probe trial run-trial.out && sha256sum trial.tar.gz; sha256sum r1/probe/presence.txt r1/probe/exit.txt trial/presence.txt trial/exit.txt
cd OUT && tar -czf bringup.tar.gz --ignore-failed-read r1/bringup run-bringup.out && sha256sum bringup.tar.gz; sha256sum r1/bringup/facts.txt
```
- **Their pass rule (rows 14s and 20m),** in place of their pass cells:
  - "Exit 0 or 1 is done, and the lines decide.
  - A `<hex>  trial.tar.gz` (or `bringup.tar.gz`) line means packed; with none, summary.txt names it 'could not be
    packed'. That is no stop of its own, since the row already runs inside one.
  - A missing file's line is named, not a stop.
  - Any other exit status, or empty output, is could-not-read: retried every 30 s for at most 5 minutes, then named in
    summary.txt the same way."

### The decision table (R23; it goes into commands.json as `reads.decide`, and the tests and the script read it)
**The contexts, from the journal** (RS's markers still decide the answer):
- **A, never sent:** the journal holds no send of this step.
- **B, sent now:** this start sent it.
- **C, sent before:** an earlier start's journal holds the send, and this start has not sent it.

**Rules for every cell:**
- An answer a cell does not list is could-not-read.
- Could-not-read is retried every 30 s inside the cell's limit (5 minutes where the row says "the script's own"), then
  stops with the read's `cnr` text.
- "Never again" binds this start and every later one. It applies to rows 12 #2, 14 #2, 15, 16 #2, 18 #1, 19 #1 and
  19 #2. Row 13 #2 is re-runnable (P5): each start sends it at most once.
- Every stop from row 12 to row 16's call takes the short path (rows 20m-24).
- Every stop at row 14, 15 or 15b runs row 14s first (R16's third line).
- Before every send that follows a wait, the row's fit gate (14a, 16a, 18a) is checked again; a miss takes its C4
  path (R12).
- Limits count from this start's send in B, and from the journal's send time in C.

| Read (for step) | Answer | A: never sent | B: sent now | C: sent before |
|---|---|---|---|---|
| 10r (row 10 #3) | once / none / more | (10r is read only after row 10 #3, which every start sends: row 10 is re-runnable) | once: pass. none or more: stop `x10` | (as B) |
| 12r (row 12 #2) | none | any-block none: send row 12 #2. any-block live: wait at most 5 min, then stop `x12-busy` | stop `x12-cnr`; never again | stop `x12-cnr`; never again |
| 12r | live | poll inside 10 min; at the limit stop `x12-limit` | the same | the same |
| 12r | ended | row 12's pass rule on its data lines: pass → row 13; else row 12's C5, DIFFERS, `alone` 0 or Other text | the same | the same |
| 12r | cut | stop `x12-cut` | stop `x12-other` | stop `x12-cut` |
| 13r (row 13 #2) | none | send row 13 #2 | stop `x13` | send row 13 #2 |
| 13r | ended | the `lg-boot.txt:` line equals this start's `<s>`: pass; else send row 13 #2 | equals `<s>`: pass; else stop `x13` | as A |
| 13r | cut | send row 13 #2 | stop `x13` | send row 13 #2 |
| 14r (row 14 #2) | none | any-block none: row 14a, then send row 14 #2. any-block live: wait at most 5 min, then stop `x14-busy` | stop `x14-cnr`; never again | stop `x14-cnr`; never again |
| 14r (row 14) | live | poll inside 25 min, then 14s's 5 more; then stop `x14-cut` | the same | the same |
| 14r (row 14) | ended | C5's three checks: pass → row 15; a P1 trip → stop `x14-p1`; else stop `x14-other` | the same | the same |
| 14r (row 14) | cut | stop `x14-cut` | stop `x14-other` | stop `x14-cut` |
| 14r (row 14) | moved | rows 14 and 15 done: row 15b, then 16a | (cannot follow row 14's send) | as A |
| 14r (row 14) | move-cut | stop `x14-movecut` | (cannot follow row 14's send) | stop `x14-movecut` |
| 14r (row 15) | moved | (read as row 14's lines) | R10's pass rule: pass → row 15b; else stop `x15` | (read as row 14's lines) |
| 14r (row 15) | ended or move-cut | — | stop `x15` | — |
| 14r (row 15b) | moved | — | 15b's three lines came back and `trial.tar.gz present`: row 16a; else stop `x15b` | row 15b is re-runnable: send it again, once |
| 14r (row 19a) | moved | R9's rule: pass → row 19 #1; else stop `x19a` | (19a sends nothing) | as A |
| 14r (row 19a) | any other | stop `x19a` | — | stop `x19a` |
| 16r (row 16 #2) | none | any-block none: row 16a, then send row 16 #2. any-block live: wait at most 5 min, then stop `x16-busy` | the call exited non-zero: stop `x16-call`, short path. Exit 0, then none: stop `x16-cnr`; never again | stop `x16-cnr`; never again |
| 16r | live | poll (row 16 #3) until D - 0:20; at the limit stop `x16-limit` | the same | the same |
| 16r | ended | row 17, then 18a | the same | the same |
| 16r | cut | `x16-cut` (R20), no bites, rows 19a-24 | the same | the same |
| 18r (row 18 #1) | none | any-block none: row 18a, then send row 18 #1. any-block live: wait at most 5 min, then stop `x18-busy` | the call exited non-zero: `x18-call`, rows 19a-24. Exit 0, then none: `x18-cnr`, rows 19a-24; never again | `x18-cnr`, rows 19a-24; never again |
| 18r | live | poll until 15 min after the call or D - 0:20, whichever comes first; at the limit stop `x18-limit` | the same | the same |
| 18r | ended | row 19a | the same | the same |
| 18r | cut | `x18-cut`, rows 19a-24 | the same | the same |
| 19r (row 19 #1, #2) | none | any-block none: send row 19 #1. any-block live: wait at most 5 min, then stop `x19-busy` | stop `x19-cnr`; never again | stop `x19-cnr`; never again |
| 19r | live | poll until D - 0:10; at the limit stop `x19` | the same | the same |
| 19r | ended | row 20 | the same | the same |
| 19r | cut | `run-collect-2.out absent`, any-block none and now at most D - 0:20: send row 19 #2 (R14); else stop `x19` | the same | the same |

- 19r's `live` until D - 0:10 replaces R14's "inside a new 15 minutes". The 15 minutes stay C4's planning figure.
- Row 19 #2's own B row is the `cut` line above, with `run-collect-2.out present`, so it stops `x19`.

**The texts, exact** (`reads.texts` in commands.json). Those marked new are this ruling's words; the rest are the
rows' own, as U1.1 and the two addenda have them.
- `x10`: "RS's key could not be set on LG. Delete LG, then RS."
- `x12-busy`: "Another r1.sh step is still running on RS, so bring-up was not started. Delete LG, then RS."
- `x12-cnr`: "RS's bring-up state could not be read. Delete LG, then RS."
- `x12-limit` (new): "Bring-up was still running on RS after 10 minutes, so the run did not go on. Delete LG, then
  RS."
- `x12-cut`: "Bring-up was started on RS and ended without its end marker, so it is not started again. Delete LG,
  then RS."
- `x12-other`: "Bring-up failed; its output is kept on your laptop. Delete LG, then RS."
- `x13`: "LG's boot time could not be recorded. Delete LG, then RS."
- `x14-busy`: "Another r1.sh step is still running on RS, so the trial was not started. Delete LG, then RS."
- `x14-cnr`: "RS's trial state could not be read; the counted run did not start. Delete LG, then RS."
- `x14-cut`: "The trial was started on RS and ended without its end marker; the counted run did not start. Delete LG,
  then RS."
- `x14-movecut`: "The trial's files were only partly moved aside; the counted run did not start. Delete LG, then RS."
- `x14-p1`: "The trial tripped the P1 drop rule. Its numbers are in the results for the advisor's reading. The counted
  run did not start, and nothing in the probe changes before your answer. Delete LG, then RS."
- `x14-other`: "The trial probe failed; the counted run did not start. Delete LG, then RS."
- `x15`: "The trial's files could not be moved aside; the counted run did not start. Delete LG, then RS."
- `x15b`: "The trial's files could not be packed; the counted run did not start. Delete LG, then RS."
- `x16-busy`: "Another r1.sh step is still running on RS, so the server chain was not started. Delete LG, then RS, by
  your README times."
- `x16-call`: "The server chain could not be started. Delete LG, then RS, by your README times."
- `x16-cnr`: "RS's server chain state could not be read. Delete LG, then RS, by your README times."
- `x16-limit` (new): "The server chain was still running on RS when collect had to start, so nothing was collected.
  Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report."
- `x16-cut` (R20): "The server chain stopped on RS without its end marker; no bites were run, and the rest is
  collected."
- `x18-busy`: "Another r1.sh step is still running on RS, so the bites chain was not started. Delete LG, then RS, by
  your README times."
- `x18-call`: "The bites could not be started; the rest is collected."
- `x18-cnr`: "RS's bites state could not be read; the rest is collected."
- `x18-limit` (new): "The bites chain was still running on RS when collect had to start, so nothing was collected.
  Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report."
- `x18-cut`: "The bites chain stopped on RS without its end marker; the rest is collected."
- `x19-busy`: "Another r1.sh step is still running on RS, so collect was not started. Delete LG, then RS, by your
  README times."
- `x19-cnr`: "RS's collect state could not be read. Delete LG, then RS, by your README times; RS's results are then
  lost, and that goes in the report."
- `x19`: "Collect did not finish on RS. Delete LG, then RS, by your README times; RS's results are then lost, and that
  goes in the report."
- `x19a`: "Trial files are still in the judged folder, so collect was not run. Delete LG, then RS, by your README
  times; RS's results are then lost, and that goes in the report."

**Severity of the new limits (Medium):** the `live` limits for 12r, 16r, 18r and 19r were undefined, so a hung step
would have been waited on past the delete-bys. The limits fit C4's gates and C1's README times. They change stop rules,
so they block U3; this ruling closes them.

### What the builder applies (one small pass, addendum 3 by row id)
- **Commands:** runs 14s #1 and 20m #1 become R21's two lines.
- **Data:**
  - `reads.decide`: the table above, one entry per read, step, answer and context, with its action and text id;
  - `reads.texts`: the texts above, byte for byte;
  - `reads.limits`: 12r 10 min; 14r 25 + 5 min; 16r until D - 0:20; 18r 15 min or D - 0:20; 19r until D - 0:10;
    could-not-read 5 min where "the script's own".
- **Cells:**
  - rows 14s and 20m's pass cells (R21's rule);
  - M1, M2, R4's words and PF14 (R22);
  - R11's and R16's general lines, now "as `reads.decide` gives it";
  - 13r's open cell, closed by the table;
  - 16r's and 18r's after-send cells, closed by the table.
- **Tests:**
  - `passR9`, `decideR14`, `textR16` and `trialSource` read `reads.decide` and `reads.texts`;
  - one test walks every table row in each of A, B and C over the fixtures and checks the action and text;
  - 14s on the four scratch states above (exit 1, lines as listed) and 20m with and without facts.txt (exit 0, then
    1) both pass R21's rule;
  - R21's two strings pass `bash -n`, with no double quote, no backslash and ASCII only.
- **Not a drop for his Advisor:** nothing. Every change keeps or adds a check.
- **For Mustafa:** nothing.

## U3m apply 2: the opens ruling R21-R23 (builder brief, 2026-12-08 06:3x UTC; Fable read it)
- **Context A's anchor** (the advisor agent's answer, 06:2x UTC, Low, its words): "in context A, the 12r, 14r and 18r
  `live` limits count from this start's first read of that step. 18r's D - 0:20 cap still applies. After the wait,
  the row's fit gate (14a, 16a or 18a) is checked again before the next send, as R12 says, so a long wait cannot push
  the counted chain past D."
- **What:** the "What the builder applies" list of "Ruling: U3m opens (2026-12-08)", as addendum 3 by row id, with the
  anchor above.
- **Expanded:** `reads.decide` writes out every "the same" and "as A" or "as B" cell per context. Afterwards the data
  holds no "the same", no "open", and an empty `u3m_blocking`.
- **Total:** a walk test finds exactly one entry per read, answer and context, plus could-not-read and `any-block:
  live`.
- **Send-safe:** a test that no entry sends bring-up, the trial or a chain on anything but `none` with no earlier
  send, and collect only by R14.
- **Held:** a test that r1-run.ps1 embeds `decide`, `texts` and `limits` byte for byte. It fails until the .ps1
  exists, and every failure still reads "does not exist yet".
- **R21's exit rule** covers 14s and 20m only. Their scratch states become fixtures, "tar cannot write" included.
- **Base:** the plan as it stands; the hand-back names that file's SHA-256, and no commit is named here.
- **Tools:** the hand-back names the awk, grep, pgrep and tar versions the reads ran under, against what rs.yaml
  installs.
- **Kept:** DROPPED.md may differ only by its commit line, and no row of rows.json changes kind.
- **The hand-back:** addendum 3 as a text block; for each of R21-R23 and the anchor, where it landed; which states
  ran for real; `git status` and a SHA-256 per changed file; the test counts.
- **The round closes here:** this is the last spec pass before U3. A later finding opens a ruling only if it loses
  results on an on-time run or keeps a machine past its delete-by.
- **For U8, not changed here:** bites sent at D - 0:30, plus 0.10 h, plus collect's 15 minutes, end at D - 0:09, a
  minute past 19r's D - 0:10; a collect re-sent at D - 0:20 gets 10 minutes; the new limits name D only, where C4 also
  gates against E.

## U3m addendum 3: the opens ruling applied (builder, 2026-12-08; "Ruling: U3m opens (2026-12-08)" R21-R23 and the anchor)
The rows and cells that ruling changes, by row id, in U1.1's, its miss paths' and U1.3's column forms. Each row here
wins by its id over U1.1, the first addendum and addendum 2. Which text wins: "Ruling: U3m opens" (R21-R23, and the
apply brief's anchor), then R8-R20 where they name R1-R7, then R1-R7, then U1, then C1-C12. The ruling's words are
copied by script from its section and from the apply brief; the builder's joining words are named in the list at the
end. The decision table, its texts and its limits are read by the generator from the ruling's own section ("The
decision table (R23)", "The texts, exact", "What the builder applies") and written out per context as
`reads.decide`, `reads.texts` and `reads.limits`; nothing of them is retyped here.

**Context A's anchor** (the apply brief): in context A, the 12r, 14r and 18r `live` limits count from this start's first read of that step. 18r's D - 0:20 cap still applies. After the wait, the row's fit gate (14a, 16a or 18a) is checked again before the next send, as R12 says, so a long wait cannot push the counted chain past D.

**The reads' rules, as ruled again** (they replace addendum 2's R11 and R16 lines; the others stand):
- **R11:** as `reads.decide` gives it.
- **R16:** as `reads.decide` gives it.
- **The table's rules for every cell (R23):**
  - An answer a cell does not list is could-not-read.
  - Could-not-read is retried every 30 s inside the cell's limit (5 minutes where the row says "the script's own"), then stops with the read's `cnr` text.
  - "Never again" binds this start and every later one. It applies to rows 12 #2, 14 #2, 15, 16 #2, 18 #1, 19 #1 and 19 #2. Row 13 #2 is re-runnable (P5): each start sends it at most once.
  - Every stop from row 12 to row 16's call takes the short path (rows 20m-24).
  - Every stop at row 14, 15 or 15b runs row 14s first (R16's third line).
  - Before every send that follows a wait, the row's fit gate (14a, 16a, 18a) is checked again; a miss takes its C4 path (R12).
  - Limits count from this start's send in B, and from the journal's send time in C.

| # | Step | Exact fixed remote command | Fg / detached | Time limit (source) | Marker read, and the pass rule | A stop tells him |
|---|---|---|---|---|---|---|
| 14s | On a stop at row 14: the trial kept `[C3]` | once the trial's process has ended: `cd OUT && tar -czf trial.tar.gz --ignore-failed-read r1/probe trial run-trial.out && sha256sum trial.tar.gz; sha256sum r1/probe/presence.txt r1/probe/exit.txt trial/presence.txt trial/exit.txt` (the tar's `&&` keeps a failing tar from a hash of a partial archive, R21; each later `;`, as row 20, so a missing TRIAL file cannot skip the others; R17 keeps a half-moved trial too) | fg | the script's own. If the process still lives at row 14's 25-minute bound, it cannot be halted (no kill: r1.sh:5-7); 14s waits up to 5 more minutes for it to end, then tars what exists and names the trial as cut | Exit 0 or 1 is done, and the lines decide. A `<hex>  trial.tar.gz` (or `bringup.tar.gz`) line means packed; with none, summary.txt names it 'could not be packed'. That is no stop of its own, since the row already runs inside one. A missing file's line is named, not a stop. Any other exit status, or empty output, is could-not-read: retried every 30 s for at most 5 minutes, then named in summary.txt the same way. | (part of every stop at row 14, at 14r's `cut` or `move-cut`, and at rows 15 and 15b, as R16 gives it; then rows 20m-24 on the copies, as path M1) |
| 19 | `r1.sh collect` (rows T1, H2) | after both chains have ended (or path M3), and after 19a's re-read of 14r: `setsid nohup R1SH collect < /dev/null > OUT/run-collect.out 2>&1 &`; after a `read 19r: cut`, once: `set -C; setsid nohup R1SH collect < /dev/null > OUT/run-collect-2.out 2>&1 &` (R14). One collect after both chains; the early collect after the server chain is dropped `[rev 3]` `[C6]` | **detached** `[C8]`, both calls | the script's bound 15 min `[C4]` (no frozen limit; R1:120); no other r1.sh command while it runs (msg-1204:53-54). It is sent once, and only on `read 19r: cut` with `any-block: none`, `run-collect-2.out absent`, and now at most D - 0:20. 19r's `live` until D - 0:10 replaces R14's "inside a new 15 minutes". The 15 minutes stay C4's planning figure. | `read 19r: ended` (R13). After a `cut`, R14's one re-run. | **"Collect did not finish on RS. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report."** `[C2]` `read 19r: cut` with `run-collect-2.out present`, or any condition above not met, stops with row 19's C2 text. |
| 20m | RS-side checksums and the raw bring-up on the short paths (M1, M2, and every stop from row 12's send to row 16's call) | `cd OUT && tar -czf bringup.tar.gz --ignore-failed-read r1/bringup run-bringup.out && sha256sum bringup.tar.gz; sha256sum r1/bringup/facts.txt` | fg | the script's own | Exit 0 or 1 is done, and the lines decide. A `<hex>  trial.tar.gz` (or `bringup.tar.gz`) line means packed; with none, summary.txt names it 'could not be packed'. That is no stop of its own, since the row already runs inside one. A missing file's line is named, not a stop. Any other exit status, or empty output, is could-not-read: retried every 30 s for at most 5 minutes, then named in summary.txt the same way. | (none: row 21's mismatch text covers the copies) |
| 24 | SHA256SUMS, the archive and the summary (Q5 (b), row T9) | (local) | local | the script's own | `SHA256SUMS` in sha256sum's own format, equal to RS's lines for RS's files `[C3]`. R4 is applied in full. SHA256SUMS lists exactly the files he drops. RAW-SHA256SUMS holds r1.tar.gz's and trial.tar.gz's lines, and bringup.tar.gz's on the short paths. The container's check is a plain `sha256sum -c SHA256SUMS`, and `--ignore-missing` is struck. (point 10) The container never runs `-c` on RAW-SHA256SUMS. It compares its lines (two, or three on the short paths) with RS's: collect/tarball.sha256, and row 15b's line, or row 14s's after a stop. (R4); the archive made; its SHA-256 printed; summary.txt with the three lines and every trial `report` and `P1` line `[C5]` | "The results file could not be made. Delete LG, then RS, by your README times." `[C2]` |
| 12r | Bring-up's markers, read (rows B15-B17; N14, N15, N16) | `set -euo pipefail; cd OUT; if pgrep -u npt -f 'r1[.]sh bringup' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in run-bringup.out r1/bringup/attempts r1/bringup/done r1/bringup/STOP r1/bringup/c5.txt r1/bringup/dist.txt r1/bringup/DIST-DIFFERS r1/bringup/alone.txt r1/bringup/TIMING-INVALID; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; n=0; if [ -e r1/bringup/attempts ]; then n=$(wc -l < r1/bringup/attempts); fi; echo attempts $n; if [ -e r1/bringup/dist.txt ]; then awk -v p='dist.txt: ' 'NR == 1 {print p $0}' r1/bringup/dist.txt; fi; if [ -e r1/bringup/alone.txt ]; then awk -v p='alone.txt: ' 'NR == 1 {print p $0}' r1/bringup/alone.txt; fi; if [ $p = live ]; then a=live; elif [ -e r1/bringup/done ] \|\| [ -e r1/bringup/STOP ]; then a=ended; elif [ -e run-bringup.out ] \|\| [ -e r1/bringup/attempts ]; then a=cut; else a=none; fi; echo read 12r: $a` | fg, read-only | before row 12's start, then polled inside 10 min (`reads.limits`: counted from this start's send in B, the journal's send time in C, and in A this start's first read of the step (the anchor)); ConnectTimeout 10 | before the start: `read 12r: none` with `any-block: none` sends row 12 #2; `read 12r: live` waits; `read 12r: ended` skips to the checks; `read 12r: cut` stops. After the send: polled until `read 12r: ended`; then row 12's pass rule on its data lines (`r1/bringup/done present`, `r1/bringup/STOP absent`, `r1/bringup/c5.txt present`, `dist.txt: dist: equal to the expected list (N files)` and `r1/bringup/DIST-DIFFERS absent`, `alone.txt: alone 1: …` and `r1/bringup/TIMING-INVALID absent`) A `cut` after this start's own send gives row 12's "Other" text (R16). | cut, found before any send in this start (R16): "Bring-up was started on RS and ended without its end marker, so it is not started again. Delete LG, then RS." Could not read: "RS's bring-up state could not be read. Delete LG, then RS." any-block live (R12): "Another r1.sh step is still running on RS, so bring-up was not started. Delete LG, then RS." |
| 13r | LG's boot record, read (row B14; N12) | `set -euo pipefail; cd OUT; f=r1/bringup/lg-boot.txt; if [ -e $f ]; then echo $f present; awk -v p='lg-boot.txt: ' '{print p $0}' $f; else echo $f absent; fi; if [ -e $f ] && [ $(wc -l < $f) -eq 1 ] && grep -qxE '[0-9]{10}' $f; then a=ended; elif [ -e $f ]; then a=cut; else a=none; fi; echo read 13r: $a` | fg, read-only | inside row 13's (the script's own); ConnectTimeout 10; a could-not-read retried for at most 5 minutes (point 9) | after row 13 #2: `read 13r: ended` with `lg-boot.txt: <s>` passes ("holds it"); any other answer, or another line, stops. lg-boot is re-runnable (P5): each start sends row 13 #2 at most once, and `none` after this start's own send stops, as `reads.decide` gives it (point 3). The pass rule also requires that the `lg-boot.txt:` line equals the `<s>` sent. | "LG's boot time could not be recorded. Delete LG, then RS." (row 13's) |
| 14r | The trial's markers, its move's and 15b's tarball's, read (row B18; N13, N14, N15, N16, N23) | `set -euo pipefail; cd OUT; if pgrep -u npt -f 'r1[.]sh probe' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in run-trial.out r1/probe/attempts r1/probe/exit.txt r1/probe/presence.txt r1/probe/INVALID-presence.txt /var/lib/npt/run/room-02.holder trial trial/exit.txt trial/presence.txt trial/run-trial.out trial.tar.gz; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; n=0; if [ -e r1/probe/attempts ]; then n=$(wc -l < r1/probe/attempts); fi; echo attempts $n; if [ -d r1/probe ]; then ls -Ap r1/probe \| awk -v p='probe: ' '{print p $0}'; fi; if [ -e r1/probe/exit.txt ]; then awk -v p='exit.txt: ' '{print p $0}' r1/probe/exit.txt; fi; if [ -e r1/probe/presence.txt ]; then awk -v p='presence.txt: ' '{print p $0}' r1/probe/presence.txt; fi; if [ -e trial/exit.txt ]; then awk -v p='trial exit.txt: ' '{print p $0}' trial/exit.txt; fi; if [ -e trial/presence.txt ]; then awk -v p='trial presence.txt: ' '{print p $0}' trial/presence.txt; fi; if [ -d trial ]; then a=move-cut; if [ -e trial/run-trial.out ]; then a=moved; fi; elif [ $p = live ]; then a=live; elif [ -e /var/lib/npt/run/room-02.holder ]; then a=cut; elif [ -e r1/probe/presence.txt ]; then a=ended; elif [ -e run-trial.out ] \|\| [ -e r1/probe/attempts ]; then a=cut; else a=none; fi; echo read 14r: $a` | fg, read-only | before row 14's start, then polled inside 25 min, then 14s's 5 more (`reads.limits`: counted from this start's send in B, the journal's send time in C, and in A this start's first read of the step (the anchor)); ConnectTimeout 10 | before the start: `read 14r: none` with `any-block: none` sends row 14 #2; `live` waits; `ended` goes to the pass rule; `moved` goes on after row 15 (15b, re-runnable, then row 16a); `cut` and `move-cut` stop. After the send: polled until `ended`, then C5's three checks on its `exit.txt:` and `presence.txt:` lines, `r1/probe/INVALID-presence.txt absent`, `attempts 1`; a refused re-send shows the same answer and `attempts <n>` before and after. After row 15: `read 14r: moved`, `attempts 1`, and the `probe:` lines name `attempts` alone. The trial's own room down: `/var/lib/npt/run/room-02.holder absent` (T4) Read again as row 19a's call (R9). A `cut` after this start's own send gives row 14's "other" text (R16). | cut, found before any send in this start (R16): "The trial was started on RS and ended without its end marker; the counted run did not start. Delete LG, then RS." move-cut: "The trial's files were only partly moved aside; the counted run did not start. Delete LG, then RS." Could not read: "RS's trial state could not be read; the counted run did not start. Delete LG, then RS." any-block live (R12): "Another r1.sh step is still running on RS, so the trial was not started. Delete LG, then RS." |
| 16r | The server chain's markers, read (row H1; N14, N15) | `set -euo pipefail; cd OUT; if pgrep -u npt -f 'r1[.]sh chain(-run)? server' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in r1/chain/server.chain.log r1/chain/server.ended; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; if [ $p = live ]; then a=live; elif [ -e r1/chain/server.ended ]; then a=ended; elif [ -e r1/chain/server.chain.log ]; then a=cut; else a=none; fi; echo read 16r: $a` | fg, read-only | before row 16's call, then polled with row 16 #3 until D - 0:20 (`reads.limits`); ConnectTimeout 10 | before the call: `read 16r: none` with `any-block: none` sends row 16 #2; `live` polls row 16 #3; `ended` goes to row 17 and 18a; a `cut`, in every context, gives R20's text; rows 19a-24 then run, as after a normal end, and the bites are not called (R20; point 2, as `reads.decide` gives it). After the call: `read 16r: live` or `ended` (`r1/chain/server.chain.log present`) | cut: "The server chain stopped on RS without its end marker; no bites were run, and the rest is collected." Could not read: "RS's server chain state could not be read. Delete LG, then RS, by your README times." any-block live (R12): "Another r1.sh step is still running on RS, so the server chain was not started. Delete LG, then RS, by your README times." |
| 18r | The bites chain's markers, read (row H3; N14, N15) | `set -euo pipefail; cd OUT; if pgrep -u npt -f 'r1[.]sh chain(-run)? bites' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in r1/chain/bites.chain.log r1/chain/bites.ended; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; if [ $p = live ]; then a=live; elif [ -e r1/chain/bites.ended ]; then a=ended; elif [ -e r1/chain/bites.chain.log ]; then a=cut; else a=none; fi; echo read 18r: $a` | fg, read-only | before row 18's call, then polled with row 16 #3 until 15 min after the call or D - 0:20, whichever comes first (`reads.limits`: the 15 min counted from this start's send in B, the journal's send time in C, and in A this start's first read of the step (the anchor); the D - 0:20 cap in every context); ConnectTimeout 10 | before the call: `read 18r: none` with `any-block: none` sends row 18 #1; `live` polls; `ended` goes to row 19a; `cut`, in every context, gives 18r's cut text, and rows 19a-24 run (point 5, as `reads.decide` gives it). | cut: "The bites chain stopped on RS without its end marker; the rest is collected." Could not read: "RS's bites state could not be read; the rest is collected." any-block live (R12): "Another r1.sh step is still running on RS, so the bites chain was not started. Delete LG, then RS, by your README times." |
| 19r | Collect's markers, read (rows T1, H2; N14, N15) | `set -euo pipefail; cd OUT; if pgrep -u npt -f 'r1[.]sh collect' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in run-collect.out run-collect-2.out r1/collect r1/collect/judge.txt r1/collect/tarball.sha256 r1.tar.gz; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; if [ -e r1/collect/tarball.sha256 ]; then awk -v p='tarball.sha256: ' '{print p $0}' r1/collect/tarball.sha256; fi; if [ $p = live ]; then a=live; elif [ -e r1/collect/tarball.sha256 ] && [ $(wc -l < r1/collect/tarball.sha256) -eq 1 ] && grep -qxE '[0-9a-f]{64}  /var/lib/npt/results/r1[.]tar[.]gz' r1/collect/tarball.sha256; then a=ended; elif [ -e run-collect.out ] \|\| [ -e r1/collect ]; then a=cut; else a=none; fi; echo read 19r: $a` | fg, read-only | before row 19's start, then polled until D - 0:10 (`reads.limits`); ConnectTimeout 10 | before the start: `read 19r: none` with `any-block: none` sends row 19 #1; `live` waits; `ended` goes to row 20; `cut`, in every context: R14's one re-run (row 19), as `reads.decide` gives it (point 1). After the send: polled until `read 19r: ended` (R13: tarball.sha256 holds one whole sha256sum line for r1.tar.gz); its `tarball.sha256:` line is row 21's r1.tar.gz check | cut: R14's one re-run, as `reads.decide` gives it; else row 19's C2 text (`x19`). Could not read: "RS's collect state could not be read. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report." any-block live (R12): "Another r1.sh step is still running on RS, so collect was not started. Delete LG, then RS, by your README times." |

| Path | At | What follows | A stop tells him |
|---|---|---|---|
| M1 | row 14a (N4 or N7), before any trial | nothing more starts, and `collect` is not run. Row 20m packs bring-up on RS and prints its lines, and rows 21-24 run on the copies. If row 14 stopped instead, row 14s's trial tarball goes too. | "Not enough time is left before the delete-bys for the trial and the counted run. Nothing more starts. Delete LG, then RS, by your README times." |
| M2 | row 16a (N5 or N8), after a passed trial | the same, with row 15b's trial tarball copied as well. | "Not enough time is left before the delete-bys for the counted server chain. Nothing more starts. Delete LG, then RS, by your README times." |

| # | Step | Exact command or call | Pass rule | A failure tells him |
|---|---|---|---|---|
| PF14 | The SAMPLE archive (N21) | rows 22-24 on the walk's results: both redactions, SHA256SUMS, the archive, its SHA-256 printed; each branch's result inside, stamped SAMPLE | both redactions clean; the archive made The SAMPLE archive carries a RAW-SHA256SUMS of its own, as a real one does. (R22) | "The sample results file could not be made. Tell me." His step: drop the SAMPLE file into the chat, where it is checked with a plain `sha256sum -c SHA256SUMS`, with no flag (R4) and against the expected list (C10) |

**What addendum 3 changes, cell by cell** (the ruling's words unless named as the builder's):
- run 14s and run 20m: R21's two commands, and R21's pass rule for both, in place of their pass cells; 14s's command note names R21's `&&` (builder's words).
- run 19's time-limit cell: R23's "19r's `live` until D - 0:10 replaces R14's 'inside a new 15 minutes'"; the 15 minutes stay C4's planning figure (builder's placing).
- run 24's pass cell: R22's words for R4's comparison.
- 12r, 14r, 16r, 18r and 19r's time-limit cells: `reads.limits`, with the anchor for context A where the ruling names it (builder's words).
- 13r's pass cell: the clash on its re-send closed by point 3 and the table (builder's words).
- 16r's and 18r's pass cells: the after-send `cut` closed by points 2 and 5 and the table (builder's words).
- 19r's pass cell: its resume `cut` closed by point 1 and the table (builder's words). 19r's stop cell: its own cut text, which the table never gives (R14 re-runs, else `x19`), and its "(as U1.3 reads T4)" taken out (builder's edit).
- M1 and M2: R22's words. PF14: R22's sentence.
- The reads' rules: R11's and R16's general lines now "as `reads.decide` gives it"; the table's rules for every cell and the anchor added.
- The builder's reading in `reads.decide`: an answer a cell does not list, and could-not-read, stop with the read's `cnr` text, taken as `x<n>-cnr` where the texts have one and `x10` or `x13` where they do not; 14r's at rows 15, 15b and 19a is `x14-cnr`.
- Raised for a ruling, not repaired (the stop rule's first arm: it loses results on an on-time run): at row 19a, a 14r that cannot be read for 5 minutes stops with `x14-cnr` after the counted run and before collect, so RS's results are lost. Its text says "the counted run did not start" and "Delete LG, then RS.", and not that the results are lost or that the loss goes in the report, which `x19a` (row 19a's other stop) both says.
- Not changed: every remote command but 14s's and 20m's; DROPPED.md and rows.json's kinds.
- Kept as the ruling words it, though it says "the same": M2's "What follows" (R22). `reads.decide` holds no "the same": the generator writes each such cell out.
- Batched for U8, as the apply brief names them: bites sent at D - 0:30, plus 0.10 h, plus collect's 15 minutes, end at D - 0:09, a minute past 19r's D - 0:10; a collect re-sent at D - 0:20 gets 10 minutes; the new limits name D only, where C4 also gates against E.

## Ruling: X14-19A (2026-12-08 07:0x UTC; the advisor agent's answer, recorded by the main session)
- **The ask** (the builder's last pass at cc0ce177): at row 19a, a 14r that cannot be read for 5 minutes stopped with
  `x14-cnr` after the counted run and before collect, so RS's results were lost while the text said "the counted run
  did not start" and "Delete LG, then RS.".
- **The answer, its words, Medium:** "Confirmed word for word, Medium: as written, the stop would tell him the counted
  run did not start and would leave out "by your README times", both wrong at that point. Your new text `x19a-cnr`,
  "RS's trial state could not be read before collect, so collect was not run. Delete LG, then RS, by your README
  times; RS's results are then lost, and that goes in the report.", is used for every could-not-read and unlisted 14r
  answer at row 19a, and the stop path is unchanged. I agree that collecting anyway, option (c), stays out: C3's check
  would not have run first."
- **The text, exact** (`reads.texts`, new):
  - `x19a-cnr` (new): "RS's trial state could not be read before collect, so collect was not run. Delete LG, then RS,
    by your README times; RS's results are then lost, and that goes in the report."
- **Applied:** by the builder as addendum 4, in U3's first hand-back.

## U3: the .ps1 frame (builder brief, 2026-12-08 09:5x UTC; Fable read it)
- **First, addendum 4** (its own commit, before any .ps1 line): "Ruling: X14-19A" applied. The new text `x19a-cnr`
  goes into `reads.texts`, and `reads.decide` gives it for every could-not-read and unlisted 14r answer at row 19a.
  Generated from that section, with the walk and total tests updated. Handed back as a text block "## U3 addendum 4:
  x19a-cnr", with its own SHA list.
- **The frame:** spikes/netcode-proof-run/r1-run.ps1, and nothing of U4 (run's steps), U5 (preflight, replay, the
  SAMPLE) or U6.
  1. 7-bit ASCII (N29) with LF line ends. The root .gitattributes (`* text=auto eol=lf`) gives every checkout LF, so
     READY's SHA-256 is the repository's bytes.
  2. First `Set-StrictMode -Version Latest` and `$ErrorActionPreference = 'Stop'`; then N3 (PowerShell 7 refused for
     run) and N9 (the explicit child environment), both before the first native call.
  3. Every cmdlet module-qualified (N10), and no alias at a command's place.
  4. One native-call wrapper: Windows OpenSSH by full path with `-F`; no stderr redirection on a native program;
     `$LASTEXITCODE` read on the next line; no pipe between native programs.
  5. One write helper for every file: UTF-8 with no byte-order mark, and LF line ends, with a test on its exact
     bytes. Windows PowerShell 5.1's `Out-File -Encoding utf8` writes a byte-order mark and CRLF, which R4's plain
     `sha256sum -c SHA256SUMS` in the container would trip on. Any Out-File left carries `-Encoding utf8`.
  6. The embedded data, byte for byte: the commands, `reads.decide`, `reads.texts` and `reads.limits`. The generator
     writes it between two marker lines, and `--check` covers it. No embedded line starts with `'@`, and no text is
     embedded only to turn a test green.
  7. The journal: a send is journalled before it goes out, so a crash between the two reads as sent (B or C), never
     as A. A test maps journal states to the contexts A, B and C.
  8. The read loop: one read, its closing token parsed, could-not-read retried every 30 s inside the cell's limit,
     and the action and text taken from the embedded `reads.decide`.
  9. The decide walk inside the script (every entry resolves to an action and a text), so that his preflight runs
     the same walk on 5.1 (U5 calls it).
  10. The modes: the switch (run, preflight, replay), with stubs for U4 and U5.
- **Checked with PowerShell 7.7.0** (his 4a): the .ps1 parses with no error. 7-only syntax is found by AST node type
  (ternary, pipeline chain, null-coalescing, null-conditional), not by text. Pure functions are tested from the AST's
  definitions, never through a mode. 7.7 shows logic, not 5.1's behaviour: cmdlets differ (ConvertFrom-Json, for
  one). A test that needs pwsh fails when pwsh is missing; it never skips.
- **Expected flips** (of the 17 "does not exist yet" failures), 12: ascii's .ps1 test, commands' embed test, the nine
  5.1-rule tests and reads' held test. Still red, by design: commands' stop-text test (the embed holds 28 of its 73
  parts; the rows' own texts come with U4), coverage's two (row tags, N-id places) and README's two.
- **Which text wins:** "Ruling: X14-19A" and "Ruling: U3m opens", then R8-R20, then R1-R7, then U1, then C1-C12.
- **The round is closed:** a finding opens a ruling only if it loses results on an on-time run or keeps a machine
  past its delete-by.
- **The hand-back:** addendum 4's text block; the .ps1 and every changed file with a SHA-256 each; the test counts
  and which flipped; any misfit.

## U3 addendum 4: x19a-cnr (builder, 2026-12-08; "Ruling: X14-19A" applied)
- **What it applies:** "Ruling: X14-19A". The generator reads that section: the new text from its "The text, exact"
  bullet, checked word for word against the answer's quote, and the place the answer names for it ("every
  could-not-read and unlisted 14r answer at row 19a").
- **`reads.texts`:** `x19a-cnr` added (new; marked as the ruling X14-19A's), in the ruling's words. 30 texts.
- **`reads.decide`:** 14r's could-not-read at row 19a, in A and in C, now stops `x19a-cnr` in place of `x14-cnr`; B
  stays n/a there (19a sends nothing). Row 19a lists `moved` and "any other", so no unlisted answer reaches it today;
  one that did would take `x19a-cnr` too. 14r's could-not-read at rows 14, 15 and 15b keeps `x14-cnr`. Still 173
  entries, and the stop path is unchanged.
- **`precedence`:** read from the U3 brief's "Which text wins" line: "Ruling: X14-19A" and "Ruling: U3m opens", then
  R8-R20, then R1-R7, then U1, then C1-C12.
- **Tests** (tests/reads.test.mjs): the total test checks `x19a-cnr` word for word, given at row 19a only
  (could-not-read in A and C), and 14r's `x14-cnr` everywhere else; the walk pins the two cells by literal.
- **Not changed:** every row, command and stop cell; DROPPED.md, d1.json and rows.json beyond their source lines;
  addendum 3's "Raised for a ruling" line stays as the history this ruling answers.
- **Generated at c81b5b06** (the plan that holds the ruling and the U3 brief). The generator reads neither this
  addendum nor anything after the U3 brief, so appending this text changes no output.

## U3's hand-back: what it leaves to U4, U5 and U8 (2026-12-08 10:3x UTC; the builder's report, in short)
- **Built:** addendum 4 at 80e1eac2 and the frame at 59cc8431 (73 tests, 68 pass; the 5 red by design).
- **For U4 (run's steps):**
  - the map from step to send keys (row 10 to run 10 #3, row 19 to #1 and #2, row 19a to none, and so on);
  - the deadline arithmetic from reads.limits, the anchors and D, and what "the script's own" 5 minutes count from;
  - tying each send's command to its key's embedded text, and putting values into it (N28);
  - N14's single-instance lock;
  - where the journal lives: in the results folder or not, since R4 lists exactly the files he drops and row 23
    redacts `<run>\results`;
  - a ruled stop text for a cut or unreadable journal (today it throws).
- **For U5 (preflight, replay):**
  - a preflight check of the wrapper's own form on 5.1 against a failing call (ssh at exit 255 with stderr, under
    'Stop'), since PF8 runs `ssh -V` uncaptured at exit 0;
  - Test-DecideWalk in preflight;
  - whether replay must run under PowerShell 7 here: N3 now refuses 7 in every mode, not only in run.
- **For U8 and his preflight (never verified on Windows PowerShell 5.1):** native stderr under 'Stop'; 5.1's own
  parser; its ConvertFrom-Json and StrictMode property access; native argument passing; the console's code page (the
  reads print ASCII). The run folder is the script's own folder (`$PSScriptRoot`), with ssh_config in it: the
  builder's reading.
- **Batched under the stop rule:** none of these loses results on an on-time run or keeps a machine past its
  delete-by.

## Ruling: x-unexpected (2026-12-08 10:4x UTC; the advisor agent's answer, recorded by the main session)
- **The ask:** one top-level catch for an error no row handles; U1 rules no text for it, so today it would end in red
  text with no delete instruction. The main session proposed a text that told him to drop summary.txt.
- **The answer, its words, Medium:** "Replace, Medium: as proposed, summary.txt would go out without the two
  redactions and checksums of rows 22-24, which N25 requires before any file may be sent. Word for word:
  `x-unexpected`: "The run script stopped on an error it does not handle; nothing more is sent. Delete LG, then RS, by
  your README times. Send no file from the run folder; type the last step this screen names into the chat." The catch
  writes the journal's last line first and contacts neither machine. On screen it prints only "Last step: <row id>",
  plus the error's first line on his console, never into any file. Every row's own stop text still wins inside its
  row."
- **The text, exact** (new):
  - `x-unexpected` (new): "The run script stopped on an error it does not handle; nothing more is sent. Delete LG,
    then RS, by your README times. Send no file from the run folder; type the last step this screen names into the
    chat."
- **Applied:** by the builder in U4a, generated from this section as x19a-cnr was.

## U4a: run's steps, rows 0 to 13 (builder brief, 2026-12-08 10:4x UTC; Fable read it)
- **First commit: the run folder, as the plan's P7 places it.**
  - The results go in `<clone>\.gate\npt-results-raw\`, and the SSH config and its known_hosts in
    `<clone>\.gate\npt-run-ssh\`. `<clone>` is the folder two levels above the script, and it must hold
    `.gate\npt-run` (the frozen tree).
  - Never the script's own folder: that is a tracked path in his clone of a public repository, and `.gate` is
    ignored by git.
  - The journal lives beside the results, outside the files he drops and outside anything sent. Its detail field
    holds keys only, never a value put into a command (`<hostline>` carries LG's address).
- **The top-level catch,** as "Ruling: x-unexpected" words it: one catch around the run mode. It writes the
  journal's last line first, contacts neither machine, and prints the ruled text and "Last step: <row id>". The
  error's own first line goes to his console only, never into a file.
- **One clock:** one function gives "now" for every D and E comparison, as C1 and R5 rule them (each machine's
  kernel boot; the delete-by estimates are boot - 5 min + 4 h). It is tested with a clock that jumps, as a sleeping
  laptop's does.
- **One wrapper:** scp, ssh-keyscan and node go through the native-call wrapper too, from a fixed list of full paths.
- **Proof by execution:** the step driver takes an injected remote call and clock, so pwsh 7.7 walks it over the
  fixtures: rows 0 to 13 on time, and every resume state those rows meet.
  - Every stop text of rows 0 to 13 is printed by some walk, and every kept row of 0 to 13 runs in one.
  - A tag or an embedded text alone proves nothing.
- **Texts:** the rows' stop texts come from the generated block, never retyped.
- **His D1 (a):** the D1-dependent items take the (a) branch (U1.5's data block, by row id).
- **Expected:** the five red tests stay red until U4b, but their miss counts drop. Report each count against U3's
  (44 stop-text parts, 35 untagged rows, 56 missing N places).
- **Out:** rows 14 onward and the miss paths (U4b), U5, U6 and the README.
- **Which text wins:** the latest rulings first ("Ruling: x-unexpected", "Ruling: X14-19A", "Ruling: U3m opens"),
  then R8-R20, then R1-R7, then U1, then C1-C12.
- **The round is closed:** a finding opens a ruling only if it loses results on an on-time run or keeps a machine
  past its delete-by.
- **The hand-back:** the run folder fix as its own commit and the rest as a second, each with every changed file and
  its SHA-256; the test counts and the miss counts; any misfit.

## Ruling: U4a's four points (2026-12-08)
The advisor agent, its role from main's `.claude/agents/advisor.md` at 6bf2b80c, at xhigh. Read: r1-run.ps1 rows 2-7
and the journal code, and tests/run-rows.test.mjs, at 4aa4b3fc. At d17acc97: rs.yaml, lg.yaml, npt-ctl's `peers` and
npt-lib.sh's `npt_metrics_rule`. Written in blocks.

**Run in scratch only** (the scratchpad's deb, sshd-x, client-x, wrap-x and nft-x folders, and u4a-sshd.sh and
u4a-nft.sh). Ubuntu 24.04's own packages were fetched from the archive with `apt-get download` and unpacked with
`dpkg-deb -x`; nothing was installed. This container is Ubuntu 24.04.5, as RS is.
- **sshd:** openssh-server 1:9.6p1-3ubuntu13.20. Its `sshd -T` ran on the package's own sshd_config, with rs.yaml's
  00-npt.conf, a peers-made 00-npt-open.conf (`PermitOpen 203.0.113.7:22`) and the cloud image's 50- and 60- drop-ins.
  The privilege-separation user was given only inside a private mount namespace. npt-ctl's own grep picked exactly 15
  lines, in this order:
  - `logingracetime 20`, `maxauthtries 3`, `permitrootlogin no`, `passwordauthentication no`,
    `kbdinteractiveauthentication no`, `x11forwarding no`, `gatewayports no`, `allowtcpforwarding local`;
  - `allowagentforwarding no`, `allowstreamlocalforwarding no`, `allowusers npt`, `authenticationmethods publickey`,
    `permittunnel no`, `permitopen 203.0.113.7:22`, `permitlisten none`.
  - The builder's compare reads them EQUAL to rs.yaml's block plus `PermitOpen <LG>:22`.
- **nft:** nftables 1.0.9-1ubuntu0.2. It loaded rs.yaml's ruleset in a private network namespace, then
  `npt_metrics_rule`'s own `add element inet npt metrics_src { 203.0.113.7 }`, and `nft list ruleset` printed the
  rendering in point 3. Three things differ from rs.yaml's text:
  - a set's `type …;` prints without its semicolon, and `flags interval, timeout;` prints as `flags interval,timeout`;
  - metrics_src gains an `elements = { … }` line;
  - the icmpv6 type set prints its members in another order (`packet-too-big` first).
  - The kernel here is 6.18 and RS's is Ubuntu 24.04's. Only an anonymous set's member order should depend on that
    (from memory), hence point 3's sorting.

### Point 1: T0 from the kernel's epoch, not `uptime -s`; High as built; a remote command and a stop rule, closed
- **The fault.** `uptime -s` prints RS's local time, and neither cloud-init file sets a zone. So an RS image east of
  UTC would make T0, D and every bound derived from them late by hours. That keeps a machine past its delete-by.
  - r1.sh's own guard is not hurt: `date -d "$(uptime -s)" +%s` reads both sides in RS's own zone (r1.sh:80, :742).
- **R24 (run 3 #2):** `uptime -s` becomes `grep btime /proc/stat`, the same command as run 13 #1.
  - The coordinator's awk form holds double quotes, which N30 forbids in a remote command. `TZ=UTC uptime -s` would
    work, but an epoch is zone-free by construction.
  - Row 3's pass cell reads: "exactly one line `btime <s>`, `<s>` ten digits (N28); T0 is that epoch, in UTC."
  - The stop text is unchanged.
- **R25 (row 3, a restart):** "The pair's journal (point 4) keeps the first T0 it read. A later start whose T0 differs
  from it by more than 60 s stops row 3 with `x3-reboot`: 'RS has restarted since your first start, so its delete-by
  can no longer be read from it. Delete LG, then RS, by your README times.' Otherwise D and every bound count from the
  first T0."
  - Why: a boot is a first boot only as long as RS never restarts (R1's basis: no reboot in either cloud-init file).
    An unplanned restart would move T0 and D late.
- **Tests:**
  - row 3 with a `btime` line;
  - a non-ten-digit or two-line answer stops;
  - a restart whose T0 moved by 61 s stops with `x3-reboot`, and one that moved by 1 s passes.

### Point 2: row 5 on a restart; Low; confirms the builder's reading, with no new stop
- **Verdict: confirmed.** Row 5 checks row 2's 15 minutes against the first `done run 2 #1` that the pair's journal
  holds, so a restart does not fail it.
- **The coordinator's extra stop is not needed.** Under point 4 the journal is chosen by RS's confirmed key, so a
  different key never meets this pair's journal. He compares RS's key with the console at every start (row 2), and that
  compare stays the proof.
- **R26 (row 2's journal line):** `done run 2 #1` carries the confirmed fingerprint in its detail: `host key confirmed
  SHA256:<43 characters>`. The record then names which key each start confirmed.

### Point 3: what row 7 compares; sshd Low (shown), the ruleset Medium; a stop rule added, closed here
- **sshd -T: the builder's compare stands, now shown on Ubuntu's own sshd** (above).
  - **R27 (row 7's pass cell, sshd half):** "Between `--- sshd -T (the plan's keys)` and `--- nft list ruleset`
    stand exactly 15 lines. Each is lower-cased with its runs of white space made one space. As a sorted list they
    equal the same form of rs.yaml's 00-npt.conf block (frozen, its 14 lines) plus `PermitOpen <LG>:22`. Any other
    line, a missing line or a duplicate stops."
  - Source: rs.yaml at d17acc97, and this ruling's dump from openssh-server 1:9.6p1-3ubuntu13.20.
- **The ruleset: matched, not only saved.** U1.1 row 7 and row B9 keep "the ruleset's lines match fixed patterns",
  and the build only saves them, which drops a kept check. The rendering is now known.
  - **R28 (row 7's pass cell, ruleset half):** "Every line after `--- nft list ruleset` is normalized:
    - trimmed, its runs of white space made one space, and blank lines dropped;
    - inside every `{ … }` that opens and closes on the same line, the comma-separated members sorted (ordinal) and
      joined with `, `.
    - The lines in order then equal data/rs-ruleset.txt, normalized the same way, with `<LG>` replaced by vms.txt's LG
      address.
    - Any difference stops with row 7's text, the whole output saved first (N27)."
  - Order is kept on purpose: a rule moved to another chain must fail. Only a one-line set's member order is freed.
- **R29 (data/rs-ruleset.txt, new; provenance in its first comment line, which the compare skips):** this ruling's
  rendering from nftables 1.0.9-1ubuntu0.2, LG's address written `<LG>`. Its 42 lines after normalization (checked
  by script against nft's real output, with R28's normalization: equal):
```text
table inet npt {
set metrics_src {
type ipv4_addr
elements = { <LG> }
}
set quic_off {
type inet_service
flags interval,timeout
}
set acme_v4 {
type ipv4_addr
flags timeout
}
chain input {
type filter hook input priority filter; policy drop;
ct state invalid drop
ct state established,related accept
iifname "lo" accept
icmpv6 type { nd-neighbor-advert, nd-neighbor-solicit, nd-router-advert, packet-too-big } accept
udp sport 67 udp dport 68 accept
tcp dport 22 accept
udp dport @quic_off ip saddr != @metrics_src drop
meta nfproto ipv6 udp dport @quic_off drop
udp dport 30001-30032 accept
tcp dport 31000-31032 accept
tcp dport 9100 ip saddr @metrics_src accept
}
chain forward {
type filter hook forward priority filter; policy drop;
}
chain output {
type filter hook output priority filter; policy accept;
meta skuid { 2001, 2002 } ip daddr 169.254.169.254 drop
meta skuid { 2001, 2002 } ip6 daddr fe80::a9fe:a9fe drop
meta skuid 2001 ip daddr 127.0.0.53 drop
meta skuid 2001 th dport 53 drop
ct state established,related accept
oifname "lo" accept
meta skuid 2002 tcp dport 443 ip daddr @acme_v4 accept
meta skuid { 2001, 2002 } ct state new drop
}
}
```
- **The remaining risk, named:** RS's image may carry another noble build of openssh or nftables than the ones run
  here. Both are 9.6p1 and 1.0.9 throughout noble (from memory). A mismatch stops at row 7 with the whole output saved,
  as C8 (f) designed.
- **Tests:**
  - row 7's fixture uses this ruling's dump in its order, and the ruleset as nft printed it, tabs included;
  - one ruleset fixture with the icmpv6 members reordered passes;
  - one with a rule moved from `chain input` to `chain output` stops, and so does one with metrics_src's element
    missing.

### Point 4: one journal per machine pair, named by RS's confirmed key; High as built; a stop rule, closed here
- **The fault: High.** The T0 - 1 h cutoff fails exactly where R1.md allows a second pair: D4's re-creation the same
  day after a failed bring-up, within an hour of the first pair's T0.
  - The first pair's `sent run 12 #2` would then read as context C for the new pair, and stop its on-time run with
    `x12-cnr`.
- **The coordinator's T0-named file does not fit the order of the rows.** The journal is needed before T0 is known
  (rows 0-2 write to it, and row 3 needs row 2's pin). A T0 that moves on a restart (R25) would also open a new journal
  mid-run.
- **R30 (the journal's name):** "The journal is `.gate\npt-run-journal-<k>.txt`, where `<k>` is the first 16
  lower-case hex digits of the SHA-256 of RS's confirmed key field (its 68 base64 characters). It is opened right after
  row 2's confirmation, and row 0's `start` line is written into it then. No journal line is written before row 2; the
  lock stays its own file. The T0 - 1 h cutoff (Get-PairJournal) is struck: every line of the pair's file is the
  pair's."
  - A new RS has a new host key (rs.yaml's `ssh_genkeytypes: [ed25519]` at first boot), so another pair's journal is
    never read. A restarted RS keeps its key on disk, so its journal stays the same.
- **Tests:**
  - the old-journal walks (run-rows.test.mjs:199-204) put the old lines in another key's file and pass on time;
  - a same-day second pair within the hour (D4) passes on time;
  - a restart of the same pair reads its own file (context C).

### What the builder applies (U4b's first commit)
- **Remote command:** run 3 #2 becomes `grep btime /proc/stat` (R24).
- **Script:**
  - row 3's parse and R25's restart check, with `x3-reboot`;
  - R26's journal detail;
  - R27 and R28 in row 7;
  - R30's journal name, opened after row 2, with Get-PairJournal's cutoff struck.
- **Data:**
  - data/rs-ruleset.txt (R29);
  - `x3-reboot` among the script's texts.
- **Cells:**
  - row 3's command and pass cells;
  - row 7's pass cell (R27, R28);
  - N14: the journal per machine pair, named by RS's key.
- **Tests:** as each point lists.
- **Drops for his Advisor:** none. The ruleset match is kept, not dropped.
- **For Mustafa:** nothing. No step of his changes.

## U4b: run's steps, row 14 onward and the miss paths (builder brief, 2026-12-08 11:5x UTC; starts after the 14:40 UTC usage reset; Fable reads it then)
- **In two hand-backs, each pushed:** U4b1 is the ruling's commit and then rows 14 to 19a; U4b2 is rows 20 to 25 and
  the miss paths M1, M2 and M3.
- **U4b1's first commit: "Ruling: U4a's four points" (R24-R30) applied,** as its "What the builder applies" list
  gives it:
  - run 3 #2's new command, row 3's parse, and R25's restart check with `x3-reboot`;
  - R26's journal detail;
  - R27 and R28 in row 7, with data/rs-ruleset.txt generated from the ruling's own block (R29), never retyped;
  - R30's journal per machine pair, with the time cutoff struck;
  - the cells for rows 3 and 7, and N14;
  - the tests listed under each point.
- **Then the rows,** by the plan's tables and `reads.decide`, on the frame as it stands: one clock, one wrapper, the
  journal, and the top-level catch.
- **Proof by execution:**
  - The walks reach row 24 on time, and go through M1, M2 and M3 and every resume state of rows 14 onward.
  - Every stop text is printed by some walk, and every kept row runs in one.
- **Expected flips** when U4b2 lands: commands' stop-text test and coverage's two (row tags and N places). README's two
  stay red until the README unit.
- **Tests:** run with `--test-concurrency=1`, or fix reads.test's term 3 so that it ignores another file's live
  stand-in.
- **Which text wins:** "Ruling: U4a's four points", "Ruling: x-unexpected", "Ruling: X14-19A" and "Ruling: U3m
  opens", then R8-R20, then R1-R7, then U1, then C1-C12.
- **The round is closed:** a finding opens a ruling only if it loses results on an on-time run or keeps a machine
  past its delete-by.
- **For U8, not changed here:**
  - row 2's 24-bit fingerprint check (an automated security review; for-advisor.md's 11:4x section);
  - the ruling's remaining risk: another noble build of openssh or nftables on RS's image would stop row 7, with the
    output saved;
  - U3's hand-back list.
- **The hand-back:** each commit's files with their SHA-256s; the test counts and the miss counts; any misfit.

## U4b1: additions to the U4b brief (2026-12-08 14:4x UTC; Fable read them)
- **Row 10 #2's stdin:** the frame pipes the key line to ssh (`[string]$InputText | & $exe @Arguments`). Windows
  PowerShell 5.1 may add a carriage return there, which would make 10r's whole-line grep miss on an on-time run. The
  advisor agent rules the fix (asked at 14:4x UTC). It goes into U4b1's first commit with a test on the exact bytes,
  and the main session forwards the answer.
- **R26 wins for its journal line:** the `done run 2 #1` line holds the confirmed fingerprint. A test keeps every
  other line keys only, and no line of the journal holds an address.
- **The ruleset** is embedded in the .ps1's generated block; data/rs-ruleset.txt is a test input only.
- **The laptop's clock:** "now" is the laptop's UTC clock (Get-RunClock), compared with D from RS's epoch. Add a walk
  with the laptop 10 minutes slow against RS, and report what it does. Do not repair it.
- **The boundary walk:** bites sent at D - 0:30, with collect taking its full 15 minutes. If it ends in `x19`, report
  it for one ruling line before U4b2.
- **The fit gates** (14a, 16a, 18a) decide in U4b1. Their miss paths end at a named stub until U4b2.

## Ruling: row 10 #2's stdin (2026-12-08 14:4x UTC; the advisor agent's answer, recorded by the main session)
- **The answer, its words, Low:** "No fix is needed and no remote command changes; the CR cannot cause an `x10` stop
  (Low). Whatever line ending Windows PowerShell 5.1 adds, the frozen `npt-ctl loadkey` deletes CRs: `key=$(head -c
  512 | head -n 1 | tr -d '\r')` (npt-ctl:191 at d17acc97). It then rebuilds the stored line with `printf` from the
  cleaned key, so LG's authorized_keys line carries no CR. 10r reads RS's known_hosts, which row 10 #3 writes from the
  command text, not from stdin. Row 10 #2 remains the only piped input in `run`." Its source: Microsoft's
  about_Pipelines page in its 5.1 view says nothing about the line ending; the CRLF stays a recollection, made moot
  by the frozen code. Optional test: the pinned npt-ctl still has that `tr -d '\r'` line.
- **Checked by the main session:** npt-ctl:191 at d17acc97 reads exactly that line.
- **For U4b1:** no fix; the optional test is added.

## Ruling: U4b1's points (2026-12-08)
The advisor agent, its role from main's `.claude/agents/advisor.md` at 6bf2b80c, at xhigh. Read: r1-run.ps1 at f4385a00
(rows 14-19a: the gates at :1345, the limits at :1554, :1654 and :1734, R14's re-run at :1755, and row 18's handling
at :1642-1666). Written in blocks.

### Point 1: 19r's live limit moves to D - 0:03; High; a stop rule, closed here
- **The fault: High** (a run that passed every gate loses RS's results).
  - My R23 put 19r's limit at D - 0:10. That ate C4's own margin: the bites' gate at D - 0:30 was sized as the bites'
    6 minutes, collect's 15 and 9 minutes over.
- **The builder's options are rejected, both:** 18a at D - 0:31 or 19r at D - 0:09 each moves the knife edge by one
  minute. A collect one minute slower than its figure would still lose the run.
- **R31 (19r's `live` limit, in R23's table and `reads.limits`):** "until D - 0:10" becomes "until D - 0:03".
  - At the latest gates, the bites sent at D - 0:30 end at D - 0:24, and collect then ends at D - 0:09 on its
    figure. That leaves 6 minutes for a slow collect.
  - R14's re-run, sent by D - 0:20, ends at D - 0:05, leaving 2.
  - x19's text, as it stands, tells him to delete by his README times.
- **Against C2 and his README times:** rows 20-21 still need RS after collect.
  - The README says RS goes "once the screen says Done, else at S + 3 h 55 min at the latest". So if he deletes RS
    mid-copy at his README time, row 21's or a read's could-not-read text follows, and his time wins.
  - No text asks him to wait past it.
  - On the boundary walk, rows 20-21 end near D - 0:06, before S + 3:55 (D is S + 3:55 plus the boot lag).
- **Tests:** the builder's boundary walk now ends in Done. The same walk with collect 7 minutes over its figure ends
  in `x19`.

### Point 2: the laptop's clock checked against RS's at row 3; High; a remote command, a stop rule and one of his steps
- **The fault: High.** With the laptop 10 minutes slow, 14a lets the trial start past its true gate, and row 5
  passes a late confirmation.
  - Worse, his own README times are counted on a clock. If he wrote L and S from a fast laptop clock and later deletes
    by a correct one, he deletes late: past the delete-by he approved.
  - r1.sh's `deadline_ok` guards only chain blocks, and it reads RS's clock (r1.sh:80).
- **R32 (run 3 #2):** `grep btime /proc/stat` (R24) becomes `grep btime /proc/stat; date +%s`. There is no double
  quote and no backslash (N30), and it stays one call.
  - Row 3's pass cell reads: "exactly two lines: `btime <s>` and `<n>`, each ten digits (N28).
    - T0 = `<s>`.
    - F = the laptop's UTC epoch, read right after the call returns, less `<n>`; F above 0 means the laptop is fast.
    - The `done run 3 #2` journal line is written first, with detail `T0=<s> F=<F>`. Then |F| is checked."
- **R33 (the bound and its stop):** "|F| at most 60 s passes. Every bound then keeps the laptop's clock, whose error is
  inside every margin; the smallest is R14's 2 minutes. |F| above 60 s stops row 3 with `x3-clock`, where m is |F| in
  minutes, rounded up:
  - F above 0: 'This laptop's clock is <m> minutes fast against the test server's. Nothing was changed on the
    machines, and they stay. Set the clock (Settings, Time and language, Date and time, Sync now). If you wrote your
    two Create times from this clock, take <m> minutes off them. Then start run again.'
  - F below 0: the same, with 'slow' for 'fast' and 'add <m> minutes to them' for 'take <m> minutes off them'.
  - Nothing has been sent at row 3 (row 7's peers call is the first send). So the start after his fix meets context
    A everywhere and goes on."
- **R34 (row 5, with F):** "Row 2's 15 minutes: the first `done run 2 #1` time in the pair's journal, less the F of
  that start's `done run 3 #2` line (or this start's F where that start has none), is at most T0 + 15 min."
  - So a confirmation made under a wrong clock is judged at its true time.
- **R35 (his steps, the README, before 'create LG'):** "Set this laptop's clock: Settings, Time and language, Date and
  time, Sync now. Write your two Create times from this clock."
  - About half a minute, inside D2's rough figure, so D2's words do not change.
  - A new step of his, so it goes to his Advisor with READY's board post (not a drop).
- **Tests:**
  - F of +61 s and -61 s stop with each form of `x3-clock` and its m;
  - F of 30 s passes;
  - a restart after `x3-clock` (context A) passes;
  - row 5 with a first confirmation whose start had F = -600 s, judged at its true time, stops when that true time is
    past T0 + 15.

### Point 3: row 18's could-not-read collects; the code is confirmed; Medium; a stop rule, closed here
- **Verdict: the builder's departure is right, and my table's generic line was wrong for 18r.**
  - x18-cnr's own words are "the rest is collected", and a stop there would lose the counted results.
  - Collect still cannot start beside a live bites chain: 19r's `any-block:` line comes before row 19 #1, and R12
    waits, then stops with `x19-busy`.
  - If RS stays unreachable, 19a's 14r read fails first, with `x19a-cnr`.
- **R36 (R23's rules, one line added):** "For 18r, could-not-read at its limit prints `x18-cnr` and goes on to rows
  19a-24; it is no stop."

### Point 4: N12's words; Low; no command, rule or step changes
- **R37 (U1.2's N12, its 'What it checks' cell):** "The clock reads (C1, R24, R32): RS's `btime` (run 3 #2) gives T0
  and D, and RS's `date +%s` in the same call gives the laptop's offset F; LG's `btime` (run 13 #1) gives LGB, E and
  the return time E - 0:30." The 'Where it lives' cell is unchanged.

### Point 5 (noted for U8): ping.exe and whoami.exe join N1's list; Low
- The script runs both: whoami.exe for the elevation check (PF2, row 0) and ping.exe for row 17. Both are
  catalog-signed inbox programs, so `Get-AuthenticodeSignature` reads Valid with Microsoft as the signer, as for
  curl.exe (from memory; the preflight shows it).
- **R38 (U8):** N1's list adds `C:\Windows\System32\whoami.exe` and `C:\Windows\System32\PING.EXE`, with the expected
  signer Microsoft. This extends the security-auditor's list of six, so it goes to that reviewer's look at U8.

### What the builder applies (U4b2's first commit)
- **Remote command:** run 3 #2 becomes `grep btime /proc/stat; date +%s` (R32).
- **Script:**
  - row 3's parse, F and `x3-clock` (R32, R33), with the journal detail `T0=<s> F=<F>`;
  - row 5 by R34;
  - 19r's limit at D - 0:03 (R31);
  - row 18's handling stays as built (R36).
- **Data:**
  - `reads.limits` 19r: D - 0:03;
  - `x3-clock` with its two forms;
  - R23's rules line (R36).
- **Cells:**
  - row 3 (command and pass);
  - row 5 (pass);
  - N12 (R37);
  - the README's new clock step (R35).
- **Tests:** as points 1 and 2 list. Point 5 waits for U8.
- **For his Advisor:** R35 is a new step of his (half a minute), to name with READY. It is not a drop. R38 goes to the
  security-auditor at U8.
- **For Mustafa:** nothing to decide now. R35 reaches him as a README step at READY.

## U4b2: run's rows 20 to 25 and the miss paths (builder brief, 2026-12-08 16:3x UTC; starts after the 19:40 UTC usage reset; Fable reads it then)
- **First commit: "Ruling: U4b1's points (2026-12-08)" (R31-R38) applied,** as its own "U4b2's first commit" list
  gives it:
  - run 3 #2's new command, row 3's parse, F and `x3-clock` (both forms), with the journal detail `T0=<s> F=<F>`;
  - row 5 by R34;
  - 19r's live limit at D - 0:03, in `reads.limits` too;
  - R36's line in R23's rules;
  - the cells for rows 3 and 5, N12 (R37), and the README's clock step (R35) in the data the README unit will read;
  - R38's two programs (whoami.exe, PING.EXE) in N1's signature list;
  - its tests: the boundary walk ends in Done, and a collect 7 minutes over its figure ends in `x19`; F of +61 s and
    -61 s stops in each form, and 30 s passes; a restart after `x3-clock` passes; row 5 with F = -600 s is judged at
    its true time.
- **Then the rows:** 20, 20m, 21, 22, 23, 24 and 25, and the miss paths M1, M2 and M3 in place of U4b1's named
  stubs, by the plan's tables and `reads.decide`, on the frame as it stands.
- **Proof by execution:**
  - The walks reach row 25 on time, and through M1, M2 and M3 and every resume state of rows 20 onward.
  - Every stop text is printed by some walk, and every kept row runs in one.
- **Expected flips:** commands' stop-text test and coverage's two (row tags, N places), if no text or tag belongs to
  U5 (preflight, replay, the SAMPLE). Name any that do. README's two stay red until the README unit.
- **Tests:** run with `--test-concurrency=1`.
- **Which text wins:** "Ruling: U4b1's points", "Ruling: U4a's four points", "Ruling: row 10 #2's stdin", "Ruling:
  x-unexpected", "Ruling: X14-19A" and "Ruling: U3m opens", then R8-R20, then R1-R7, then U1, then C1-C12.
- **The round is closed:** a finding opens a ruling only if it loses results on an on-time run or keeps a machine
  past its delete-by.
- **The hand-back:** each commit's files with their SHA-256s, in a list that names each file once (no "(new)" tags in
  the path column); the test counts and the miss counts; any misfit.

## U4b2: additions to the U4b2 brief (2026-12-08 19:5x UTC; Fable read them)
- **Three hand-backs, each pushed** (U4b1 ran 97 minutes unpushed, against his "about an hour"): the ruling R31-R38's
  commit; then rows 20 to 25; then M1, M2 and M3.
- **R32's real output,** captured in this container (Ubuntu 24.04.5): `grep btime /proc/stat; date +%s` printed
  exactly two lines, `btime 1796759122` and `1796759396`. That form becomes the fixture.
- **Real tools for the on-time walk:** its results folder goes through the real frozen redact-check.mjs and the real
  `sha256sum -c SHA256SUMS`, both present here. A planted address must stop it.
- **The archive:** the script writes each entry's name itself, with forward slashes. As recalled, Windows PowerShell
  5.1's Compress-Archive writes backslashes, which 7.7 on Linux never shows; check that against Microsoft's own
  sources. A test opens the archive with a real unzip.
- **Native failures:** scp or node exiting non-zero in rows 20 to 24, RS deleted mid-copy included. The hand-back
  lists which of them end in `x-unexpected`.
- **The saved outputs and row 23:** rows 4, 6, 7 and 9 save their outputs into `<run>\results`, and row 7's holds LG's
  address, so row 23's redaction would stop an on-time run. The advisor agent rules where they go (asked at 19:5x
  UTC); the main session forwards the answer for the rows 20 to 25 hand-back.

## Ruling: the saved outputs and row 23 (2026-12-08 19:5x UTC; the advisor agent's answer, recorded by the main session)
- **The ask** (the main session's): rows 4, 6, 7 and 9 save their outputs into `<run>\results`, row 7's holds LG's
  address, so row 23's redaction would stop an on-time run; the proposal was to move them to `<run>\raw\`.
- **The answer, its words, Low:** "Replace the proposal: no move, no change (Low). The premise does not hold.
  - **The redaction admits these addresses:** row 23 runs redact-check with `--vms`, and its own header says only an
    address outside the run's VM list (and its built-in list: loopback, 169.254.169.254, fe80::a9fe:a9fe) is a finding
    (redact-check.mjs:6, :18, :109-122 at d17acc97). So LG's address in `permitopen <LG>:22` passes.
  - **An on-time run writes none of the four:** at f4385a00 each is saved only on its own row's mismatch
    (r1-run.ps1:973, :1002, :1036, :1111), so they appear only on a stop path. That is also where C8 (f) and N27 want
    them: "saved in the results" so the main session can read a real VM's output and fix an expectation.
  - **They must stay in the sent folder:** in `raw\`, nobody would ever read them.
  - **Nothing else needs them:** neither the judge nor summary.txt uses any of the four.
  - **No remote command, stop rule or step of his changes.**
  - **One case, named:** a failed build's rs-steps.log could quote a mirror's or GitHub's address. Row 23 would then
    refuse to make a sendable file on that stop path. That stop has already lost the day, the redaction is right, and
    the file stays on his laptop."
- **Checked by the main session:** redact-check.mjs:6-7 at d17acc97 (it fails on an address outside the run's VM
  list and the built-in allow-list); r1-run.ps1:1035-1037 at f4385a00 (rs-peers.txt is saved only when row 7's check
  fails, just before its stop).
- **For U4b2:** no change.

## U4b2 ruling ask: hand-back 2's readings (for the advisor agent, 2026-12-08 23:0x UTC; Fable read it)
Hand-back 2 (run rows 20 to 25 and the short path) is in at 2ce33a9a: 107 tests, 103 pass, the 4 red waiting on U5,
M1-M3 and the README. Rows 20 and 20m's real output (commands.test in U2's harness root) matches the walks' path
forms. Every walk that ends in Done, the 21 resumed ones included, carries both raw tarballs and both TRIAL files.
The builder read the plan in the places below; each needs a verdict (keep, or the change, and its severity). Only a
point that changes a remote command, a stop rule, a printed text or one of his steps needs exact words.
- **P1, row 22's folder:** the cell names `<run>\r1\s14`, but the selected files go to `<run>\results` (T2, R4), so
  row 22 reads `<run>\results\s14`.
- **P2, summary.txt:** written just before row 23, so row 23's redaction reads it too. Its lines are the builder's
  words: each machine's build minutes, bring-up's three passes, the trial's P1 line, every trial `report` and `P1`
  line, then what the rows named (a file missing on RS, a skipped s14 redaction, could not be packed).
- **P3, the results file:** named `npt-r1-results.zip` in `.gate\npt-results-raw\` (the plan names neither). The
  screen line "Your results file: <path> (SHA-256 <hex>)." is the builder's words; the README unit will point at it.
- **P4, R17's "from OUT/r1/probe/ where present there":** read as "where the trial's own checksum lines name them
  there". On the normal path 15b's lines name trial/; read literally, it would take the counted probe's files.
- **P5, the short path's start:** rows 12 and 13 take it on every stop after bring-up's send ("every stop from row
  12's send to row 16's call"); row 12's stops in context A, before any send, do not.
- **P6:** on the short path, a stop of rows 21 to 24 prints the first stop's text first, then its own.
- **P7:** x16-limit, x18-limit, x19 and x19a stay terminal stops without the short path; their texts say the results
  are lost (the short path's range ends at row 16's call).
- **P8, row 25:** Done writes no journal line; its limit "before the return time" is not checked (no text for it).
- **P9, native failures:** row 20 unread for 5 minutes is x-unexpected, its detail "RS's checksums (row 20) could
  not be read in 5 minutes." on his console; scp exiting non-zero in row 21 (RS deleted mid-copy too) is row 21's
  text; redact-check exiting other than 0 or 1 is x-unexpected; the lists or the archive not written is row 24's
  text; row 20m unread on the short path is named in summary.txt, no stop (R21).
- **P10 (Fable):** row 20m changes RS (it writes bringup.tar.gz) and is sent again on every could-not-read inside its
  5 minutes (a test counts 11 sends), and again by a later start. Check R15's and R21's words on sending it more
  than once.
- **P11 (Fable):** an unhandled error inside the short path prints x-unexpected only; the first stop's text (the
  reason the short path ran) is never shown.
- **P12, the nine row tags:** D2, D4, G4, G7, G8, G10, G11, G15 and H4 are now comment tags beside the function that
  does each row's words (r1-run.ps1 at 2ce33a9a: :1374, :1002, :821, :191, :874, :2031, :554, :2183, :1605), which
  turned the row-tag test green. Is a tag enough for each, or does a row need a test?
- **P13 (Fable; grep by the main session), leftovers in the run folder:** nothing empties or refuses an existing
  `results\` or `raw\` (Get-RunPaths at :164-186 only names them; Save-RunOutput at :707-712 and row 21 at :1919-1922
  create them). Row 24 lists every file under both. The journal is one per machine pair (R30), but the run folder is
  one for all pairs. So a short-path day leaves `raw\bringup.tar.gz` and old `collect\` or `s14\` files, and a later
  pair's full run ships them: three RAW lines on a normal path and another run's files in the zip. The walks show a
  start keeping files already there (the stale SHA256SUMS; the seeded rs-peers.txt, which the saved-outputs ruling
  wants kept for the same pair). R30's old-journal fault, in the results: a rule is needed.
- **P14 (Fable; grep by the main session), what bounds row 21's copies:** its limit cell says "the script's own", and
  nothing bounds a call in time. The run's SSH config (Write-SshConfig at :877-884) sets `ConnectTimeout 10` and
  `BatchMode yes`, no `ServerAliveInterval`; Invoke-Native runs `& $exe @Arguments` with no timeout. A stalled scp,
  or any ssh call stalled mid-way, hangs past D with no text. The bound and its words are needed (and whether it
  holds for every remote call, not only row 21's).
- **The main session's note:** on the short path row 25 does not run, so the run's known_hosts stays (T10).
- **Not verified, for U5's preflight and U8:** Windows PowerShell 5.1 itself (ZipArchive after Add-Type,
  Get-FileHash, scp.exe's `-r` into an existing folder), node.exe with Windows paths, RS's real layout in rows 20-24.

## U4b2 hand-back 3: what carries over (2026-12-08 23:0x UTC; the main session)
The builder a2da0fe83e84677e2 ended with the container restart after hand-back 2 and cannot be messaged. A fresh
builder takes hand-back 3 from this file alone, never from the old worktree (its notes there are untracked):
- **The branch at 2ce33a9a is its start:** hand-backs 1 and 2 are in, by their SHA lists.
- **Its brief:** "U4b2: run's rows 20 to 25 and the miss paths" and "U4b2: additions" above, then "Ruling: U4b2's
  readings" (R39-R49, recorded below) as its first commit, as R31-R38 were for hand-back 1.
- **Which text wins:** "Ruling: hand-back 3 set 1's two readings", "Ruling: R49's five minutes", "Ruling: U4b2's
  readings", "Ruling: the saved outputs and row 23", "Ruling: U4b1's points", "Ruling: U4a's four points", "Ruling:
  row 10 #2's stdin", "Ruling: x-unexpected", "Ruling: X14-19A" and "Ruling: U3m opens", then R8-R20, then R1-R7,
  then U1, then C1-C12.
- **Checked by the main session before the launch (00:5x UTC):** every Save-RunOutput call sits in rows 4 to 17
  (r1-run.ps1:1007, :1046, :1080, :1157, :1699), after row 2, so R47's pair folder exists before any write; the
  known_hosts file is written anew by row 2 (:928, RS's line) and row 8 adds LG's (:1104-1106, accept-new) on every
  start, so R43's delete at every end cannot break a restart.
- **The old builder's last line, word for word:** "M1, M2, M3 in place of the stubs (Invoke-MissPath), on
  Invoke-ShortPath for M1/M2; M3 rows 19-24."
- **Its scratch:** the mutation scripts (mutate-u4b1.mjs, mutate-u4b2-s2.mjs) are in the session's scratchpad, u3/.
- **The form of each hand-back stays:** files and SHA-256s with the path column alone, counts, misfits; no commit.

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
- **Recorded by the main session (2026-12-08 23:1x UTC):** byte for byte from the advisor agent's ruling-u4b2.md (committed at d66d805e). One slip of words, Low: P3's "R50 below" names R47's per-pair folder.

## Ruling: R49's five minutes (2026-12-09)
Confirmed, Medium: R49's 5 minutes are one budget for row 21 as a whole, counted from row 21's first failed copy. A
later failed copy is copied again every 30 s only while that budget lasts, and the first failure after it is spent
stops the run with row 21's text. As written per copy, up to nine copies could run 45 silent minutes after RS is gone,
past his README times.

## Ruling: hand-back 3 set 1's two readings (2026-12-09)
1. **x16-cnr and the short path: (a), kept as built; Low** (my R41 wording was the misfit). R41's sub-bullet reads:
   "The stops `x18-cnr`, `x19-cnr` and `x19a-cnr` are not followed by the short path; `x16-cnr` is, as for every row 16
   stop, so the trial and bring-up are kept when RS still answers (an exit-0 call, then `none`), and when it does not
   answer the short path ends with row 21's text after x16-cnr's, well before D."
2. **R40's "else row 14s's": (a); Low.** R40's last clause reads: "When row 15b's lines are absent, the TRIAL files come
   from row 14s's lines, whether or not those hold a tarball line; a missing tarball line is named 'trial: could not
   be packed' in summary.txt, as R21 says, and is no stop."

## U5: preflight, the replay walk and the SAMPLE (builder brief, 2026-12-09 02:0x UTC; starts after the 05:40 UTC usage reset and the ruling below; Fable read it)
- **Goal:** the script's other two modes on top of U4's run: `preflight` (PF1-PF14) and the replay walk it runs
  (PF12), and the SAMPLE archive (PF14) with the container's check of it (N21). His preflight day then needs no
  machine, and ends in one file he drops into this chat.
- **Start:** the branch at 02f162ef (U4b2 done). The worktree already exists:
  `/home/user/Shamble-Frontlines/.gate/u5-builder`, made by the main session with `git worktree add --detach` at
  02f162ef, its run folder and frozen copy checked equal. Work only there, with full paths for every write. Never
  restore paths with a checkout: the guard refuses it.
- **The plan:** the worktree's own copy is stale (02f162ef's, without U5's sections). Copy the pinned plan over it by
  full path first, and check its SHA-256.
- **Sources, in this order:**
  - the PF rows in data/commands.json: the generator's merged view of U1.3's table, every ruling applied (R38's two
    signatures in PF4, R48's two keys in PF10, PF14's RAW-SHA256SUMS);
  - U1.3's "replay branches PF12 asserts" (C10), read against today's run: where a branch names a mechanism a ruling
    replaced (T4's three resume states, the lock), keep its intent with today's mechanism (the journal's contexts A,
    B and C; N14's lock), and name each mapping in the report;
  - N14, N21 and N22 in U1.2, and rev 3's Q8;
  - "U3's hand-back" (For U5): the wrapper's form on 5.1 against a failing call (ssh at exit 255 with stderr, under
    'Stop'); Test-DecideWalk inside preflight; replay against N3.
- **Which text wins:** "Ruling: U5's five points", "Ruling: hand-back 3 set 1's two readings", "Ruling: R49's five
  minutes", "Ruling: U4b2's readings", "Ruling: the saved outputs and row 23", "Ruling: U4b1's points", "Ruling: U4a's
  four points", "Ruling: row 10 #2's stdin", "Ruling: x-unexpected", "Ruling: X14-19A" and "Ruling: U3m opens", then
  R8-R20, then R1-R7, then U1, then C1-C12.
- **The generator's precedence** comes from the bullet above from U5 on.
- **Two facts checked by the main session (05:4x UTC):**
  - `run` already takes N14's lock: Lock-RunStart (r1-run.ps1 at 02f162ef, :799) opens `.gate\npt-run.lock` with
    FileShare None at row 0 (:861). Preflight takes the same lock (R51); nothing is added to `run`.
  - This container has no ssh, so R53's exit-255 answer was not run here. PF8 itself shows it on his laptop; list it as
    not verified.
- **What to build:**
  1. **Preflight:** PF1-PF14 in the script, in order, each with its pass rule and its failure text from the data. A
     failure stops preflight with that text, and no machine is ever contacted (PF13's one DoH read aside). PF0 is his
     (the README unit).
  2. **The replay walk (PF12):** run's whole table against a transcript the script carries (generated data, never a
     live call), reaching every branch C10 lists. Every line is stamped REPLAY, and `run` never replays (N22). N3
     stands, so it runs on 5.1 on his laptop; under 7.7 the tests reach it as run-rows does today, by its functions,
     not the mode switch. Put your reading of this in the report.
  3. **The SAMPLE (PF14):** rows 22-24 on the walk's results, stamped SAMPLE, with its own RAW-SHA256SUMS; the archive
     made and its SHA-256 printed.
  4. **The container's check (N21):** a small node script under tools/ that I run on the file he drops. It runs
     `sha256sum -c SHA256SUMS` with no flag, compares RAW-SHA256SUMS's lines with the expected ones, and checks the
     results against the expected list, printing one verdict line.
- **How the parts share (Fable's read):**
  - PF2-PF6 call the same functions as row 0, whose text says "not as your preflight left it".
  - The transcript lives inside the one script PF0 hashes, and is the same data the test walks use. The report shows
    that the replay's ends equal run-rows' for the same walks.
  - One checker handles both the SAMPLE and the real results file, and refuses each in the other's mode. Otherwise
    the round trip proves nothing about the run day.
  - The report gives preflight's wall time, since his minutes are ruled.
- **Out of scope:** the README (its own unit), U8. No pasteable text form: PF14's drop on preflight day is itself the
  test of whether the chat takes the zip.
- **Tests:** as for U4:
  - every PF step's pass and its failure;
  - each replay branch reached, with its expected end;
  - the SAMPLE passing the container's check, and the check failing on a changed file;
  - mutations per rule.
  Also move run-rows' data-test pin to the plan's new commit, as the last builder named.
- **Form:** three sets: (1) preflight's steps PF1-PF11 and PF13; (2) the replay walk (PF12); (3) the SAMPLE (PF14)
  and the container's check. Each set is snapshotted with its SHA-256 list (path column alone) and a report file.
  Send one message to main after each set, then go straight on. No commit.
- **Commands:** as for U4b2:
  - no environment-variable prefix, no $'...' quoting, no write under a .git folder;
  - git and gh each start their own command;
  - every written file named by its full path.
  A refused command: stop that step and report it, never another route to the same effect.

## U5 ruling ask: five points before the launch (for the advisor agent, 2026-12-09 02:1x UTC; Fable named them)
C10's branch list and U1.3's table come from rev 4, before R8-R49. Each point needs a rule's exact words. Points 2
and 3 block the launch.
- **Q1, PF12's branches against today's table:** does "every stop in run's table" now cover the stops later rulings
  added (x3-clock, x3-reboot, x20-cnr, the four late stops with their short path, R49's retried copies, paths
  M1-M3)? And what are T4's three resume states, and the lock, in today's words (the journal's contexts A, B and C;
  N14's lock)? My pick: every printed stop text in the data's run rows and script texts is reached once, the set the
  coverage test computes, with T4's states mapped to A, B and C.
- **Q2, where the replay writes:** if it used the pair's run folder, the pair journal or `.gate\npt-run-ssh`, a
  run-day start could meet its files (R30's and P13's fault a third time). My pick: its own folder,
  `.gate\npt-replay\`, holding its journal, results and the SAMPLE; `run` never reads it.
- **Q3, an error no PF step handles:** the likeliest result of his first run on real 5.1. x-unexpected's words tell
  him to delete machines. My pick: preflight's own text, "Preflight stopped on an error it does not handle. No machine
  was touched. Type the last step this screen names into the chat.", the error's first line on his console only.
- **Q4, U3's failing-call check, and Test-DecideWalk:** the check needs a command that contacts no machine, a pass
  rule and a text. My pick: `ssh.exe -o NoSuchOption=1 -G npt-check` (exit 255, its message on stderr) through
  Invoke-Native under 'Stop': it passes when the wrapper returns status 255 with no terminating error and stderr not
  among the lines, with PF8's text on a failure. Test-DecideWalk is PF12's first step, with PF12's text.
- **Q5, stop or list:** the brief says a failure stops preflight, and the plan does not say. PF11's text reads like a
  warning. My pick: every step runs and each failure prints its text, except PF1 (the host), which stops at once;
  the last line counts the failures, and preflight passes only with none.

## Ruling: U5's five points (2026-12-09)
The advisor agent, its role from main's `.claude/agents/advisor.md` at 6bf2b80c, at xhigh. Read: "U5: preflight, the
replay walk and the SAMPLE", "U5 ruling ask: five points before the launch", and data/commands.json's PF0-PF14 at the
working tree (02f162ef). Q2 and Q3 blocked the launch; this ruling closes both. Rulings R50-R54.

- **Q1, PF12's branches: the pick, widened; Medium.**
  - **R50 (C10's list, as PF12 reads it today):** "PF12 reaches, each with its expected end:
    - every printed stop text in the data's run rows, read texts and script texts, once each: the set the coverage
      test computes, x3-clock (both forms), x3-reboot, x20-cnr and x19a-cnr included;
    - Done on the normal path;
    - the short path's end after M1, M2, a row 12-16 stop, and each of `x16-limit`, `x18-limit`, `x19` and `x19a`,
      with trial.tar.gz and bringup.tar.gz in its raw folder;
    - M3;
    - R49's budget both ways: a copy that fails and then succeeds passes, and a spent budget stops with row 21's text;
    - T4's three states, read as the journal's contexts: a resume at each never-re-issue step's read in A (never sent),
      B (sent now) and C (sent before), with R23's table's action for each;
    - N14's lock refusing a second start while one runs."
  - The report names each mapping from C10's old words.
- **Q2, where the replay writes: its own folder, one per preflight; High; blocks the launch, closed here.**
  - **R51:** "Preflight writes only under `.gate\npt-replay\<start id>\`, a new folder for each preflight start. It holds
    the replay's journal, its run folder (results, raw), its SSH config and known_hosts, and the SAMPLE. Outside it,
    preflight writes only N14's lock, the same lock `run` takes. `run` never reads, lists or deletes anything under
    `.gate\npt-replay\`, and preflight never touches the pair journals, `.gate\npt-results-raw\` or `.gate\npt-run-ssh\`.
    PF10's `-F` names that folder's own config."
  - A new folder per start needs no deletion, and an old preflight's files can never meet a run.
- **Q3, an error no PF step handles: the pick, word for word; High; blocks the launch, closed here.**
  - **R52:** "In preflight, an error no step handles prints `x-preflight-unexpected`: 'Preflight stopped on an error it
    does not handle. No machine was touched. Type the last step this screen names into the chat.' Then 'Last step:
    PF<n>' (or the replay's row id, as 'PF12, row <id>'). The error's first line goes to his console only, never into a
    file. x-unexpected never prints in preflight."
- **Q4, the failing-call check and Test-DecideWalk: the pick, with `-F`; Low.**
  - **R53:** "PF8 adds one call: `ssh.exe -F <the replay folder's empty file ssh_config_empty> -o NoSuchOption=1 -G
    npt-check`, through Invoke-Native under `$ErrorActionPreference = 'Stop'`.
    - It passes when the wrapper returns status 255 with no terminating error, and ssh's message is not among the
      returned lines.
    - A failure prints PF8's text.
    - The empty `-F` file keeps his own `~\.ssh\config` out, as every call of the script does.
    - Test-DecideWalk is PF12's first step, with PF12's text."
- **Q5, stop or list: a list, but the trust steps stop at once; Medium (High if built as the pick: a failed signature
  or hash would still let later steps run that program or that frozen file).**
  - **R54:** "PF1 (the host), PF2 (not elevated), PF3 (the frozen files), PF4 (the signatures) and PF7 (the explicit
    environment) each stop preflight at once with their text: every later step runs those programs and files under that
    environment.
    - Every other step runs, and each failure prints its text.
    - A step whose input an earlier failure took away prints 'Not run: <PF id>, because <PF id> failed.' and counts as
      a failure.
    - The SAMPLE (PF14) is made only when PF1-PF5 and PF7 passed and the walk ran to its end. Its summary.txt carries
      every step's verdict line.
    - The last line is either 'Preflight passed. Drop this file into the chat: <path> (SHA-256 <hex>).' or 'Preflight
      found <n> failure(s), each named above. No machine was touched. Type them into the chat, and drop this file if one
      was made: <path>.'
    - Preflight passes only with none."
- **For his Advisor:** nothing dropped. R54's two closing lines are his screen's words at preflight, and go with the
  README unit.
- **For Mustafa:** nothing to decide.

## U5 ruling ask 2: the three sets' readings (for the advisor agent, 2026-12-09 08:0x UTC)
U5 is in at 5e8d8eaa: 141 tests, 139 pass, only the README's two red. The builder's readings are in its three
reports (/home/user/Shamble-Frontlines/.gate/u5-builder/.checkpoints/netcode-proof-test/u5-set1-report.md to
u5-set3-report.md). Each needs a verdict; exact words only where a stop rule, a printed text or one of his steps
changes. None blocks the README unit's start; each lands as its first commit.
- **Q6, R4 in results mode:** only r1.tar.gz's RS line travels in the archive (collect/tarball.sha256). Row 15b's or
  14s's trial line and 20m's bring-up line were checked by the laptop at row 21 and are in no file, so the checker
  names them "not compared here". (a) Keep, and R4's container compare reads: r1.tar.gz's line against
  collect/tarball.sha256, the others as the laptop checked them at row 21; (b) carry RS's lines in the results. My
  pick (the builder's too): (a). Neither tarball is ever sent, and RS keeps no file of those lines to copy. Under (a)
  the container no longer compares two RAW lines that R4 says it compares: does that go on DROPPED.md and to his
  Advisor, since his rule is that no test is cut?
- **Q7, the longest path:** 128 characters below `.gate\` (a replay walk's ds-selftest/ws_split.txt), plus his clone's
  own path, against Windows' 260 on .NET Framework. (a) A preflight check of the clone path's length, with its own
  text; (b) shorter replay paths; (c) a note only. My pick: (a), since his clone path is unknown to me. If (a): where
  it sits (before PF12 writes the long paths), whether a failure stops at once or marks PF12 and PF14 "Not run", and
  whether it covers the run day's folder too (RS's real file names in rows 20-24 were never measured).
- **Q8, the builder's own screen and file words:**
  - each step's "PF<n> passed: <name>." or "PF<n> failed: <name>." line, then its texts;
  - PF7's "PATH=<value>";
  - the SAMPLE's stamped lines;
  - SAMPLE.txt's four lines and SAMPLE-branches.txt.
  My pick: approved as built; they go to his Advisor with READY as new words on his screen.
- **Q9, R50 as built:** M1's short path keeps bringup.tar.gz only (no trial has run), and T4 is read as each
  never-re-issue step in contexts A, B and C (82 walks), not every decide entry. My pick: approved.
- **Q10, two cases ending in x-preflight-unexpected:** N14's lock already held at PF8, and PF2 with whoami unreadable.
  My pick: the held lock gets its own text, as row 0 names that check ("another start of the script is running");
  whoami unreadable stays as built.
- **Q11:** the `replay` mode refuses when started on its own (only preflight runs the walk). My pick: approved.
- **Q12 (Fable), a failure before PF1:** R52 covers errors inside preflight's mode. Before it, at the top level and
  uncaught, run the parser, N3's refusal (a throw), N9's PATH and two ConvertFrom-Json calls on the embedded data
  (r1-run.ps1 at 5e8d8eaa, :1-30 and :3074-3075), and 5.1 has never run this file. He would see red PowerShell text
  and no PF line. What does he do then, and what may he send back (its first lines may hold his clone's path, with his
  Windows user name)? Those words go into the README.
- **Q13 (Fable), a laptop path in the SAMPLE:** the SAMPLE's files hold no laptop path as built (SAMPLE.txt's four lines,
  summary.txt's verdict words), except that a faulted walk's line in SAMPLE-branches.txt quotes its reasons, and a
  reason may quote a screen line holding a path under his clone (row 24's "Your results file" line). redact-check does
  not look for a user name, and the results branch is public. My pick: a fault's reason names what differs (exit code,
  row, line number), never a line's text.

## Ruling: U5's readings (2026-12-09)
The advisor agent, its role from main's `.claude/agents/advisor.md` at 6bf2b80c, at xhigh. Read: "U5 ruling ask 2: the
three sets' readings", and r1-run.ps1 at the working tree (5e8d8eaa): its top level (:1-40, :3074-3076) and its lock
check (:869, :2396). Rules R55-R61. None blocks the README unit; each lands as its first commit.

- **Q6, R4 in results mode: (b), RS's lines carried; Low; no check is dropped.**
  - **R55:** "Row 24 writes `RS-LINES` into the results folder: the lines RS printed for trial.tar.gz (row 15b's, or
    row 14s's) and bringup.tar.gz (row 20m's), as printed, one per line; SHA256SUMS lists it. The container compares
    raw/trial.tar.gz's and raw/bringup.tar.gz's RAW-SHA256SUMS lines with RS-LINES' hashes for the same names, and
    raw/r1.tar.gz's with collect/tarball.sha256. A tarball with no RS line is named 'not compared: no RS line', as
    summary.txt names it."
  - This keeps R4's compare whole for one small text file, so nothing goes on DROPPED.md.
- **Q7, path length: (a), inside PF3; Low.**
  - **R56:** "PF3 first checks the length: the clone's full path, plus 1, plus L, plus 40, is at most 259 characters.
    - L is the longest path below the clone that the script writes or reads, computed from the data at build time.
      The replay's longest is 128 below `.gate\`.
    - 40 allows for RS's own file names, which were never measured.
    - A failure stops at once, as PF3 does: 'The clone's folder path is <n> characters long; the run needs it at most
      <m>. Tell me; no machine was touched.'
    - The same bound covers the run day's folder, since both live below the same clone."
- **Q8, the builder's screen and file words: approved as built; Low.** They go to his Advisor with READY, as new words
  on his screen.
- **Q9, R50 as built: approved; Low.**
- **Q10, the two x-preflight-unexpected cases: the pick; Low.**
  - **R57:** "In preflight, N14's lock already held stops with: 'Another start of the script is running. Close the
    other window, or wait for it to end, then start preflight again. No machine was touched.'"
  - whoami unreadable stays x-preflight-unexpected.
- **Q11, `replay` refused on its own: approved; Low.**
- **Q12, a failure before PF1: README words; Medium.** A parse error, N3's throw or the embedded data's
  ConvertFrom-Json all show PowerShell's red text, whose "At <path>" line holds his Windows user name.
  - **R58 (the README, beside the preflight step):** "If the window shows red text and no line that starts with PF:
    if it says 'This PowerShell is not Windows PowerShell 5.1', close it, open the plain Windows PowerShell window and
    start again. Otherwise copy nothing from the window: type 'Preflight: red text before PF1' into this chat and wait
    for one line from me."
  - **R59:** N3's top-level refusal keeps its own text, which the README quotes.
- **Q13, a laptop path in the SAMPLE: the pick, and a checker guard; High** (his user name would reach a public
  branch; redact-check does not look for it).
  - **R60:** "In SAMPLE-branches.txt and every file the SAMPLE or the results hold, a fault's reason names what differs
    (the branch, the row id, the expected and actual exit status or text id, a line number), never a screen line's or a
    file's text."
  - **R61 (tools/check-results.mjs, both modes):** "The checker refuses an archive any of whose text files holds a
    Windows drive path (a letter, a colon, a backslash) or the text `\Users\`, and names the file and line number."
  - A test plants each in a SAMPLE and sees it refused.
- **For his Advisor:**
  - Q8's words and R57's and R58's texts are new words on his screen or in his README, with READY.
  - Nothing is dropped.
- **For Mustafa:** nothing to decide.

## The README unit (builder brief, 2026-12-09 08:1x UTC; starts at the 10:46 UTC check-in after the usage reset; Fable read it)
- **Goal:**
  1. R55-R61 applied in the script and the checker ("Ruling: U5's readings"): RS-LINES and its compare (R55); PF3's
     path-length check (R56); R57's text for a held lock; fault reasons that never quote a line (R60); the checker
     refusing a Windows drive path or `\Users\` (R61). Add one mutant: the replay's probe stops when Invoke-Native's
     stand-in does not take over (only the clock's stand-in is shown today).
  2. spikes/netcode-proof-run/README.md, his procedure for both days, the preflight day and the run day. It holds:
     - each of his steps: rows.json's 16 `his` rows, in the order the run needs them;
     - N2 and N31 at their places (PF0 is his check of the script's SHA-256 against READY's, then the start command);
     - R35's clock step before "create LG";
     - R58's words beside the preflight step, and N3's text quoted as R59 says;
     - what each closing line means for him (R54's two, Done's), and what he sends back and what he never sends.
     The two README tests go green (N29: its command lines in 7-bit ASCII).
- **Start:** the worktree /home/user/Shamble-Frontlines/.gate/readme-builder, made by the main session with `git
  worktree add --detach` at 5e8d8eaa. Copy the pinned plan over its stale copy by full path first, check its SHA-256,
  then run the three checks (the run folder against 5e8d8eaa, the frozen copy against d17acc97, the frozen copy's
  status). Work only there.
- **Sources:**
  - rows.json (the `his` rows' notes, n_ids' places.readme, readme_steps);
  - the plan's lines that name the README;
  - U1.3's PF0;
  - his decisions in history.md's 09:38 UTC entry of 2026-12-08: 1a (R1 without its certificate and browser legs),
    2a (about 28 minutes of his time, every check kept), 3b;
  - C7 and C8 (his address in two rules; preflight on an earlier day; only the new key ticked);
  - R5's rule (RS deleted by S + 3 h 55 min at the latest);
  - R35, R54, R57, R58 and R59.
- **Which text wins:** "Ruling: U5's readings", "Ruling: U5's five points", "Ruling: hand-back 3 set 1's two
  readings", "Ruling: R49's five minutes", "Ruling: U4b2's readings", "Ruling: the saved outputs and row 23", "Ruling:
  U4b1's points", "Ruling: U4a's four points", "Ruling: row 10 #2's stdin", "Ruling: x-unexpected", "Ruling: X14-19A"
  and "Ruling: U3m opens", then R8-R20, then R1-R7, then U1, then C1-C12.
- **The generator's precedence** comes from the bullet above from now on.
- **How the script reaches him (no new step of his):** Q6 (a) at the plan's :231-233 and :703-718. He gets the script
  without git, from GitHub's raw link at READY's commit, and saves it where Get-RunPaths finds the clone (r1-run.ps1,
  :156-186): `<your clone>\spikes\netcode-proof-run\r1-run.ps1`, two folders below the clone that holds `.gate\npt-run`.
  He checks it with PF0's Get-FileHash against READY's SHA-256 and starts it with PF0's command.
- **Tests for his words, each with a mutation that bites (Fable's read):**
  - every prompt the script asks him (rows 1a and 2, every Read-OperatorLine) is in the README word for word;
  - every screen text the README quotes equals the data's text byte for byte;
  - the hash command and both start commands equal PF0's cell and the script's mode names.
- **Ids out of his steps:** his steps carry no row id or N id. One closing section maps each step to its ids (`row B1`,
  `N31`, `PF0`). Tie the map to the steps, or two README tests go hollow: each id in the map names a step number that
  exists, and the R35 check compares step numbers (or the step's own words), not where an id sits. Each gets a
  mutation that bites: R35's step moved after "create LG"; a step deleted while its map line stays.
- **His clone is on main (G4), which has no `spikes/` folder:** so his fetch step creates
  `<your clone>\spikes\netcode-proof-run\` and saves the file there. How he downloads it comes from a short ruling
  ("Ruling: the script's fetch", to come while set 1 runs); build the README's fetch step from it in set 2. Take the
  raw link's form from the frozen R1.md:18 (`https://raw.githubusercontent.com/Mergincanli/Shamble-Frontlines/<X>/...`),
  never from memory.
- **Where his steps' words come from:** the plan's `his` rows and the frozen R1.md lines they cite, with the minutes
  from that table summed against 2a's 28. The report lists each step the builder worded itself, for his Advisor.
- **A walk table in the report:** each prompt and closing line of preflight, of the on-time run and of one stop,
  beside the README step that covers it.
- **R55's file:** row 24 writes RS-LINES after row 23's redaction, so it holds only lines of the exact form (64 hex
  digits, two spaces, `trial.tar.gz` or `bringup.tar.gz`), checked before it is written.
- **R61's rule:** "a letter, a colon, a backslash" also matches JSON-escaped text such as `error:\n`. Run the rule over
  U2's recorded outputs, every walk's results file, the frozen cloud-init files and row 7's fixtures (the real RS and
  LG text N27's saved outputs can hold), and report any hit before it ships.
- **Writing (the README is his):**
  - plain words, short numbered steps, each with its rough minutes;
  - no code or tag without its meaning;
  - every command copy-pasteable, its folder a placeholder such as `<your clone>`, never a real user name;
  - his approvals paste is his Advisor's, so the README names when it comes and does not draft it.
- **Out of scope:** U8 (the review pass); any change to `run` beyond what R55 names.
- **Form:** two sets: (1) R55-R61 and the mutant; (2) the README. Each set is snapshotted with its SHA-256 list (path
  column alone) and a report file. Send one message to main after each set, then go straight on. No commit.
- **Commands:** as for U5:
  - plain commands only;
  - no environment-variable prefix, no $'...' quoting, no write under a .git folder;
  - git and gh each start their own command, with no option before the subcommand;
  - every written file named by its full path.
  A refused command: stop that step and report it, never another route to the same effect.

## Ruling: the script's fetch (2026-12-09)
(a), Low. The README gives his two commands, in plain Windows PowerShell: `Microsoft.PowerShell.Management\New-Item
-ItemType Directory -Force -Path '<your clone>\spikes\netcode-proof-run'`, then `C:\Windows\System32\curl.exe -fsSL -o
'<that folder>\r1-run.ps1' '<raw link at READY's commit>'`. PF0's Get-FileHash against READY's SHA-256 follows, and
nothing changes in the script. One README line covers the untracked folder: "The new folder spikes\netcode-proof-run
stays untracked in your clone: never add it to git, and delete it at the close with the run's other files (row G14),
before your next `git pull` of main."

## U8: the review pass (brief, 2026-12-09 12:0x UTC; Fable read it)
- **What is reviewed:** the run script's final state at 3bbf2a15: spikes/netcode-proof-run/ (r1-run.ps1, README.md,
  data/, tests/, tools/gen-data.mjs, tools/check-results.mjs), against the rulings in this plan (R1-R61 and the fetch
  ruling) and his decisions in history.md (1a 2a 3b 4a of 2026-12-08 09:38 UTC, 5a of 12:08 UTC). 154 tests pass.
- **One round** (CLAUDE.md's review budget; his LEAN rules: one review pass, fixes only for Critical, High and a real
  defect at Medium). Each reviewer writes its findings block by block into
  `.checkpoints/netcode-proof-test/u8-<role>.md`, each with its severity on CLAUDE.md's scale, file and line, and its
  fix; the rest become follow-ups. Then the advisor agent's look at the final head, his Advisor's read on the board,
  and READY with the script's SHA-256.
- **How each reviewer works:**
  - its own threat-model pass first, then the list below as questions to answer, not answers to confirm;
  - read-only: it writes only its notes file, by full path, and runs no test or mutation in the main folder. If it
    wants one, it makes its own worktree with `git worktree add --detach /home/user/Shamble-Frontlines/.gate/u8-<role>
    3bbf2a151dceceb2494033f90a2de5db336c2184` and works there;
  - it skips r1-run.ps1:52-105 (the generated block: the embedded data, about half the file's bytes) and reads
    data/commands.json, data/replay.json and data/d1.json instead;
  - no web fetch: a fact it cannot check goes in its notes as not verified;
  - the builders' command rules (plain commands; no environment-variable prefix, no $'...' quoting; git with no option
    before the subcommand; a refused command is reported, never worked around).
- **The security-auditor** (first, now):
  - row 2's host-key check: he types the last four characters of the fingerprint (24 bits), deferred here from the
    automated review of 4aa4b3fc;
  - RS-LINES (R55), which row 24 writes after row 23's redaction;
  - N1's signature list with R38's two programs (whoami.exe, PING.EXE);
  - step 8's passphrase-less throwaway key (A11 dropped it; his 3b accepts the laptop account as it is);
  - R60 and R61: no Windows user name reaching the public results branch; what the results file can hold;
  - check-results.mjs on an untrusted archive (entry names, `unzip`, its temporary folder);
  - the fetch: curl.exe from raw.githubusercontent.com at READY's commit, then the SHA-256 check before any run;
  - preflight's writes (R51), the lock, and the README's "what you never send" list;
  - the README's mention of the board (no address or post in the repository).
- **The netcode-architect** (after the 15:40 UTC usage reset):
  - the run's logic against the run table and the rulings: the marker reads and the decision table in contexts A, B
    and C; the chains' gates and limits (C4, R31; the D-only limits against E); the short path (R41); the copies'
    budget and keepalives (R48, R49); M1-M3 and collect;
  - the clock check (R32-R34) and the per-pair folders (R30, R47);
  - the replay's fidelity (82 walks, each ending as its test twin);
  - row 7 stopped by another Ubuntu noble build of openssh or nftables;
  - row 17's ping output on a Windows not in English;
  - U3's 5.1 list (native stderr under 'Stop', 5.1's parser, ConvertFrom-Json, argument passing, the code page);
  - step 12's restart paragraph (the builder's words; no test asserts a second start asks both prompts again). Step
    12's times are sourced: the plan's :18 and :1763 ("He is back by L + 3 h 30 min") and :24 (the printed return time
    is LG's estimate less 30 min; his README time wins).
- **Settled by the main session for the fix pass** (no review question): the README names the commit and SHA-256 from
  my message to him, not "the READY post on the board" (his words of 4 December: his own steps reach him in my
  messages); step 7's counts are C7's own words ("He reads the source counts fw-rs 1, 1, 1, 1 and fw-lg 1, 1"), kept
  word for word with a plain gloss of what each number counts.
- **Asked of the advisor agent** (a step of his no ruling covers): a row 0 stop on the run day, whose text names no
  machine action while both machines exist.

## Ruling: a row 0 stop on the run day (2026-12-09)
(b), narrowed, Medium: he may fix only the two causes that are his window's own state. A changed frozen file, a
signature, the firewall, vms.txt or the environment is a trust check that he must never work around on the day. No
printed text changes. The README's words, beside step 10: "If the last line starts with 'The laptop is not as your
preflight left it': if it ends 'this window runs as administrator', close this window and open a plain Windows
PowerShell window; if it ends 'another start of the script is running', close the other window. Then start the run
again at once with step 10's command. If it ends with anything else, change nothing: delete LG, then RS, and tell me
what it names."

## U8 ruling ask: both reviews (2026-12-09)
Source: u8-security.md (SEC-U8-n) and u8-netcode.md (NET-U8-n), both on 3bbf2a15. One review pass under the LEAN RULES:
fixes for Critical, High and real Medium only, and nobody re-reads the fix, so each point asks for exact strings
(commands.json and replay.json regenerate from the plan: give this ruling's place in "Which text wins").

- **Q1 = NET-U8-1 (High): rows 6 and 9's user-data compare.** Invoke-Native (r1-run.ps1:204-222) captures with
  `$out = & $exe @Arguments`, so PowerShell decodes RS's bytes; frozen rs.yaml:2 and lg.yaml:2 hold a `§` (UTF-8 C2 A7).
  If 5.1 decodes with the console's OEM code page (the reviewer's rule, from memory; Microsoft's about_Character_Encoding
  for 5.1 and 7.5 does not state it: not verified), a rightly built RS and LG stop at rows 6 and 9 on every try.
  - **Offered:** base64 on the wire for 'run 6 #1' and 'run 9 #5' only; decoded on the laptop with a strict UTF-8
    decoder, then normalized and hashed as today. 'run 6 #2' and 'run 9 #6' (`head`) print two ASCII lines, the clones'
    commits (frozen npt-userdata:17-20): no change.
  - **Not offered:** setting [Console]::OutputEncoding. It changes every native program's decoding, ping.exe's
    included, and rests on the unverified rule, which no fix should rely on.
  - **Asked:**
    - (a) The two commands' exact strings, and how a failed npt-userdata is told from an empty one, since behind a pipe
      the status is base64's. My pick: `sudo -n /usr/local/sbin/npt-userdata > /tmp/npt-userdata.txt && base64 -w 0
      /tmp/npt-userdata.txt`, so a failed read keeps a non-zero status and the row's own stop.
    - (b) What N27 saves on a stop: the decoded text, or the line when it does not decode.
    - (c) The replay's two replies re-recorded as base64 lines of the real frozen bytes, `§` included, so his
      preflight's replay proves the decode on his own 5.1 console. No extra preflight step.
- **Q2 = NET-U8-10 (Medium): a stop at rows 4, 6, 7 or 9 makes no results file**, so the output it saves (C8 (f),
  N27) stays on his laptop. These are the likeliest first-day stops.
  - **Offered (the reviewer's):** after such a stop, run rows 23 and 24 on the pair's results folder as it stands:
    - no RS call; rows 20m-22 skipped (row 22 checks only s14/ and skips itself when no s14/ was copied, :2083-2094);
    - row 23's whole-folder redaction with --vms (:2129-2134) still guards the saved outputs;
    - RAW-SHA256SUMS and RS-LINES empty;
    - then "Your results file:" and the row's own text, in R45's order.
  - **Asked:**
    - (a) The archive's exact file set for each of the four stops.
    - (b) That Q4's stricter SHA256SUMS parse accepts an empty RAW-SHA256SUMS and RS-LINES, with a checker test per stop.
    - (c) The four stop texts' exact words (rows 4, 6 and 7 say "... in the results" today).
    - (d) His README words after an early stop.
- **Q3 = SEC-U8-1 (Medium): row 2's typed host-key check carries 22 bits, not the plan's 24.** The last group of four of
  a 43-character base64 fingerprint is 3 full characters and 4 bits (r1-run.ps1:944-954).
  - **Options:** (a) the last two groups, 8 characters, 46 bits; (b) the last three, 12 characters, 70 bits (the
    card's older "72" had the same miscount). My pick: (a), a few seconds at step 11 and out of reach in 15 minutes.
  - **Asked:** row 2's prompt (now "Type the last group of four of the fingerprint on RS's Hetzner console"); README
    step 11's words; the compare (white space removed, case-sensitive); the plan's bit count corrected.
- **Q4 = SEC-U8-2 (Medium): the container's checker** (tools/check-results.mjs:45-70) runs `sha256sum -c` before it
  checks the names, so it is a yes/no oracle on container files and hangs on /dev/zero; it also has no bound on links
  or size.
  - **Offered (u8-security.md:124-131):**
    - (a) before the unpack, refuse link entries, and an unpacked size or entry count over a cap;
    - (b) after it, lstat every path: only regular files and folders;
    - (c) parse SHA256SUMS in JavaScript first: each line `^[0-9a-f]{64}  <name>$`, every name one of the archive's
      own files, the sets equal; only then `sha256sum -c`;
    - (d) a timeout and a maxBuffer on every spawnSync.
  - **Asked:** the caps (my pick: 256 MB unpacked, 2,000 entries, 60 s per spawn) and each refusal's fixed text.
  - **Tests:** one archive per case, from the recipe at u8-security.md:384-500.
- **Q5 = SEC-U8-3 (Medium; planned as High): row 21's two folder copies** (`scp -r` of collect/ and s14/,
  :2038-2045) let RS name what is written on his laptop.
  - **The cause:** RS's row 20 lines pass `^[0-9a-f]{64}  \S` alone (:1909). Their name part becomes a local path
    through Path.Combine (:2042), and an absolute name replaces the folder. Whether Windows' scp keeps a received name
    holding `\` or `:` inside the target is not verified; the fix must not rely on it.
  - **Offered:**
    - each RS line's name is held to a strict pattern (relative, under collect/ or s14/, parts `[A-Za-z0-9._-]+`, no
      `.` or `..` part) before any local path is built;
    - no `-r`: one scp per named file, each to a full local file path (the single-file branch at :2046 already does
      this);
    - only programs R38 already checks.
  - **Cost (u8-netcode.md:287-332):** 22 connections on a clean run, up to 53 (a split judge read and an S14 re-run),
    against 9 today; about 0.3 to 1 s each, not measured. It fits R49's one five-minute budget on a healthy link, with
    about 2.5 to 6 times the exposure on a flaky one.
  - **Asked:**
    - (a) The pattern, proven against every legitimate name, the split-judge and S14 re-run variants included
      (u8-security.md:150-153, u8-netcode.md:288-301): a false refusal stops a good run.
    - (b) What a budget run-out part-way through the files means, with r1.tar.gz already in hand: named in
      summary.txt, or row 21's stop.
    - (c) Whether the "unaccounted file" refusal is still needed. Without -r, RS can no longer add files, and the
      refusal could misfire on a restart or on Q2's saved outputs.
    - (d) The stop text for a refused name.
    - (e) SEC-U8-4 (Low) at the same check: also refuse a name part that is four dot-separated numbers or holds a
      colon, so his address cannot reach the public branch as a file name. My pick: take it, as the same check at
      the same line.
    - (f) The replay fixture with the real name layout, not today's 2 + 2 stand-ins.
- **Q6 = NET-U8-2 (Medium): a restart repeats rows 8-11 and 13 on LG.**
  - **What goes wrong:** it stops at row 8 once he has deleted LG, so collect never runs and RS's counted results are
    lost. It also touches LG inside a measured block.
  - **Offered (u8-netcode.md:93-101):**
    - when the pair's journal holds `sent run 16 #2`, skip rows 8, 9, 10, 11 and 13 with one printed line each;
    - row 17's ping and "LG is free" run only if no earlier start journalled them;
    - a walk: a restart in context C, with every LG call failing, reaches Done;
    - README step 12 gains one sentence.
  - **Asked:** the printed line, the journal key and step 12's words, exactly.
- **Q7 = NET-U8-4 (Medium): row 17 keeps only lines starting `Packets:` and `Approximate round trip times`**
  (:1753-1760).
  - **What goes wrong:** on a Windows not in English (his language is not on record), no line is kept, and W9's laptop
    half is lost silently.
  - **Offered (u8-netcode.md:124-131):**
    - keep a line holding two or more ` = <digits>` groups;
    - drop a kept line holding an IPv4 address other than LG's;
    - write a non-ASCII character as `?`;
    - when none is kept, name "laptop ping: no statistics lines" in summary.txt.
  - **Asked:** the pattern and the text, exactly.
- **Q8: the README.** The three points U8's brief settled:
  - step 2's "READY post on the board" becomes my preflight-day message;
  - step 7 keeps C7's counts and adds a plain gloss;
  - the row 0 words go beside step 10, as ruled.
  - Also: Q3's step 11, Q6's step 12 and Q2's words after an early stop.
  - My draft strings are at u8-security.md's end ("Main session drafts"). The draft's sentence "A count of 2, or Any,
    is wrong: stop and tell me" is dropped unless this ruling supplies it.
- **The Lows, not fixed (LEAN RULES):** SEC-U8-4 (unless Q5 (e)) to -12; NET-U8-3 and -5 to -9.
  - Those that change his words go to his Advisor with READY: SEC-U8-8, -10 and -12, and NET-U8-7, with Q2's, Q3's
    and Q6's words.
- **The fix pass:**
  - set 1: Q1 and Q2, so a cut leaves the High built;
  - set 2: Q3, Q5, Q6 and Q7;
  - set 3: Q4 and Q8.
  - Each changed path gets a replay walk: the replay is the only place the run rows' code runs on his 5.1 before the
    run day.

## Ruling: U8's two reviews (2026-12-09)
The advisor agent, its role from main's `.claude/agents/advisor.md` at 6bf2b80c, at xhigh. Written in blocks; finished.
Read: the ask (Q1-Q8), u8-security.md and u8-netcode.md (both on 3bbf2a15), r1-run.ps1 and README.md in the main
folder, and npt-userdata at d17acc97. Rules R62-R79.

**Which text wins:** this ruling (R62-R79) stands above every earlier ruling and U1 cell where it names them. Then come
the earlier rulings as data/commands.json's "precedence" orders them (R55-R61, R50-R54, R39-R49, R31-R38, R24-R30,
R8-R23, R1-R7), then U1, then C1-C12. Each string below binds byte for byte; the data regenerates from them.

### Q1 = NET-U8-1, rows 6 and 9's user data: base64 on the wire; High, kept
- **R62 (run 6 #1 and run 9 #5),** one line each as written:
```text
set -o pipefail; sudo -n /usr/local/sbin/npt-userdata | base64 -w 0
```
  - npt's shell is bash (rs.yaml:19), so `pipefail` makes the pipeline's status non-zero whenever npt-userdata (sudo
    or its `cat`: npt-userdata:13-14) fails. A failed read then keeps a non-zero status and the row's own stop.
  - An empty user data exits 0 with empty output, and fails the hash compare with N27's save.
  - No temp file, no double quote, no backslash (N30).
  - This replaces the asked `> /tmp/... &&` form, which would leave a fixed-name file in a shared /tmp.
- **R63 (rows 6 and 9's laptop side):** "The one output line is decoded by `[System.Convert]::FromBase64String`,
  then by `[System.Text.UTF8Encoding]::new($false, $true)`, which throws on any invalid byte. Only then is it
  normalized and hashed as today. A line that does not decode is a mismatch."
- **R64 (N27's save on a stop, Q1 (b)):** "The decoded text when it decodes; else the base64 line as received,
  headed '--- not valid base64 or UTF-8'." `run 6 #2` and `run 9 #6` are unchanged.
- **R65 (the replay, Q1 (c)):** "The replay's replies for run 6 #1 and run 9 #5 are base64 of the frozen rs.yaml's
  and lg.yaml's own bytes, `§` included, so his preflight's walk proves the decode on his own 5.1." No preflight step
  is added.
- [Console]::OutputEncoding stays untouched, as the ask says.

### Q2 = NET-U8-10, a stop at rows 4, 6, 7 or 9 makes a results file; Medium, kept
- **R66 (the early path):** "A stop at row 4, 6, 7 or 9 first prints its own text. Then rows 23 and 24 run on the pair's
  results folder as it stands, with no RS call: rows 20m to 22 do not run. RAW-SHA256SUMS and RS-LINES are written
  empty. Then comes 'Your results file: <path> (SHA-256 <hex>).'. If row 23 or 24 stops, its own text follows instead."
- **The file set, for each stop (Q2 (a)):**
  - always summary.txt, RAW-SHA256SUMS (empty), RS-LINES (empty) and SHA256SUMS;
  - plus the row's saved output: rs-steps.log (row 4), rs-userdata.txt (row 6), rs-peers.txt (row 7), lg-checks.txt
    (row 9's second case);
  - plus whatever an earlier start of the same pair left in that folder, as R47 keeps it.
- **R67 (the stop texts, Q2 (c)), each replacing the row's text:**
  - row 4: "RS's build failed, or was not done 45 minutes after RS started. Its last lines are in the results file.
    Delete LG, then RS, then send the results file."
  - row 6: "RS was not built from the pinned cloud config or code. Its full output is in the results file. Delete LG,
    then RS, then send the results file."
  - row 7: "RS's SSH or firewall settings are not as built. The full output is in the results file. Delete LG, then
    RS, then send the results file."
  - row 9, first: "LG's build failed, or was not done 45 minutes after RS started. Delete LG, then RS, then send the
    results file."
  - row 9, second: "LG is not the machine the plan built; its full output is in the results file. Delete LG, then RS,
    then send the results file."
- **How Q2 meets Q4 (Q2 (b)):** the checker's JavaScript parse accepts a RAW-SHA256SUMS and an RS-LINES of zero lines.
  Its expected list in results mode accepts each early file set above. There is one checker test per stop, and one
  with an earlier start's file present.
- **His README words (Q2 (d)):** none new. Step 13's "If the screen printed a line that starts with 'Your results
  file:', send that file too" already covers it.
- R62's pipeline was not run here: the shell check was refused in this session. Its statuses rest on bash's
  documented `pipefail`, and the fix pass's own tests show them in U2's harness root.

### Q3 = SEC-U8-1, row 2's typed check: the last two groups, 46 bits; Medium, kept
- **R68 (row 2's prompt):** "Type the last two groups of four of the fingerprint on RS's Hetzner console (8 characters)".
- **R69 (row 2's compare):** "his text with all white space removed equals `$groups[$groups.Count - 2] +
  $groups[$groups.Count - 1]`, case-sensitive (`-ceq`)". The 15-minute bound is unchanged.
- **R70 (README step 11),** replacing its prompt block and the paragraph under it:
  - the prompt block shows R68's line;
  - the paragraph reads: "In Hetzner, open npt-rs's console (Servers, npt-rs, Console). Above its login line it shows
    "npt RS host keys (SHA256):" and one line per key: take the line that ends in (ED25519). Type the last eight
    characters of its long code, capital and small letters exactly as shown, and press Enter; spaces do not matter. If
    they differ from the script's last two groups, the script stops and trusts nothing."
- **The plan's bit count:** every "24 bits" for row 2's check reads "46 bits (the last two groups: 7 characters of 6
  bits and one of 4)".

### Q4 = SEC-U8-2, the container's checker: the four guards, with fixed caps and texts; Medium, kept
- **R71 (tools/check-results.mjs, in this order, both modes):**
  - (a) before the unpack, from `unzip -Z`'s long listing:
    - a link entry: "refused: the archive holds a link entry";
    - more than 2,000 entries: "refused: the archive holds more than 2,000 entries";
    - an unpacked total over 256 MB (268,435,456 bytes): "refused: the archive unpacks to more than 256 MB";
  - (b) after the unpack, `lstat` on every path: "refused: <name> is not a regular file or folder";
  - (c) SHA256SUMS parsed in JavaScript before any `sha256sum -c`:
    - every line must be `^[0-9a-f]{64}  <name>$`: "refused: SHA256SUMS line <n> is not one hash and one name";
    - every name one of the archive's own files: "refused: SHA256SUMS names a file the archive does not hold (line <n>)";
    - every archive file but SHA256SUMS listed: "refused: the archive holds a file SHA256SUMS does not list: <name>";
  - (d) every spawnSync with `timeout: 60000` and `maxBuffer: 16777216`: "refused: <program> did not finish in 60 s".
- Names are printed only after R61's drive-path and `\Users\` refusal has passed, so no laptop path is echoed.
- **Tests:** one archive per case, from u8-security.md:384-500's recipe. Each early file set from Q2 passes.

### Q5 = SEC-U8-3, row 21's folder copies: checked names, one scp per file; Medium, kept
- **R72 (row 21's names, before any local path is built):** "Each row 20 line's name is accepted only if it is one of
  `probe/presence.txt`, `ds-selftest/ws_split.txt` and `bringup/facts.txt`, or matches
  `^(collect|s14)/[A-Za-z0-9._-]+(/[A-Za-z0-9._-]+)*$`. No part of it may be `.` or `..`, and it holds no
  `[0-9]{1,3}([.][0-9]{1,3}){3}` (SEC-U8-4, taken: his address can then never become a file name).
  - A line whose name fails is not copied, and is taken out of the RS lines that row 24 checks.
  - summary.txt names it 'row 21: RS's line <n> named a file outside the expected form; not copied', by its number
    and never by its text, and the run goes on."
  - The pattern admits every legitimate name: collect's judge.txt, verdicts.json, lg-cpu.txt, tarball.sha256, C1.txt,
    split.txt, verdicts-<block>.json and judge-<block>.txt; and s14's kernel.txt, server-, bursts- and
    client-run<N>.json, summary.txt, INVALID-s14.txt, rerun-R2.txt, browser-stamps.txt and rerun/'s same set.
  - So a false refusal on a good run needs a name outside `[A-Za-z0-9._-]`, which neither r1.sh nor npt-s14 writes.
- **R73 (row 21's copies):** "No `-r`. One scp per accepted line, from `npt-rs:/var/lib/npt/results/r1/<name>` to the
  results folder's file of the same relative name, its folders made first, each copy checked against its line."
- **R74 (R49's budget, replacing 'counted from row 21's first failed copy'):** "counted from the first failed copy
  since the last copy that succeeded. Row 21 also ends by D at the latest. A copy that fails once the budget is
  spent, or at D, stops with row 21's text."
  - RS gone still ends in about 5 minutes. A flaky link no longer exhausts one budget across 22 to 53 connections.
  - Part-way (Q5 (b)) is row 21's stop. The files already copied are not sent, and r1.tar.gz stays in raw on his
    laptop (T13).
- **Not taken (Q5 (c)):** the auditor's "refuse any unaccounted file" step.
  - Without `-r`, RS can no longer add a file.
  - The step would misfire on Q2's saved outputs and on a same-pair restart's files.
  - R71 (c) still holds that what is sent equals what SHA256SUMS lists.
- **Q5 (d):** no stop text: R72's summary line is the answer.
- **Q5 (f), the replay's fixture:**
  - the real layout: 22 files on the on-time walk, and one walk with a split judge read and an S14 re-run (53);
  - five planted names, each not copied and named: `..`, a backslash, a colon, an absolute name and an IPv4 part.

### Q6 = NET-U8-2, a restart repeats rows 8-11 and 13 on LG; Medium, kept
- **R75:** "When the pair's journal holds `sent run 16 #2`, rows 8, 9, 10, 11 and 13 are skipped, and one line is
  printed: 'Rows 8 to 11 and 13 skipped: an earlier start already started the server chain, so the laptop does not
  need LG again.'
  - E and the return time are then not printed again, and his README times stand.
  - Row 17 writes `done run 17 #1` after the ping, and row 17b writes `done run 17b` after 'LG is free'. A later start
    runs each only when the pair's journal does not hold its line."
- **R76 (README step 12, the restart bullet, one sentence added at its end):** "If you have already deleted LG,
  start it again all the same: once the server chain has started, the run needs only RS."
- **Test:** a restart in context C with every LG call failing reaches Done.

### Q7 = NET-U8-4, row 17's kept lines in any language; Medium, kept
- **R77:** "Row 17 keeps each line of ping.exe's output, trimmed, that holds two or more matches of ` = [0-9]+`.
  - It drops a kept line holding an IPv4 address other than LG's.
  - It writes each character outside 7-bit ASCII as `?`.
  - With no line kept, summary.txt names 'laptop ping: no statistics lines'."
- The English output keeps its "Packets:" line and the "Minimum = …" line. The header line holds no number and goes.

### Q8, the README's points; Low
- **Draft 1** (board to message, :16 and :55) and **draft 3** (row 0's words beside step 10): approved, word for word as
  drafted at u8-security.md:550-572.
- **Draft 2** (step 7): approved, with its last sentence supplied from the rehearsal's own step ("If any of these
  differs, create no machine and tell me"). Its last sentence reads: "If a count differs, or a rule shows Any, create
  no machine and tell me."
- Also step 11 (R70) and step 12 (R76). No words for Q2 (step 13 covers it).

### How the fixes meet
- **Q2 with Q4:** empty RAW-SHA256SUMS and RS-LINES pass R71's parse, and each early file set passes the expected list.
- **Q5 with the connection cost:** one scp per file inside R74's budget, which resets on a success, bounded by D.
- **Q5 with Q2's saved outputs:** no unaccounted-file refusal, so saved outputs and a restart's files never misfire.
  R72's refused lines leave the RS lines that row 24 checks.
- **The fix pass's order** (the ask's sets 1-3) stands, with a replay walk per changed path.

- **For his Advisor at READY:**
  - new words on his screen and in his README: R67's five stop texts, R68's prompt and R70's step 11, R75's printed
    line and R76's step 12, and Q8's three points;
  - one proposed fix not taken, the auditor's unaccounted-file refusal (Q5 (c), why above);
  - the Lows that touch his words stay notes: SEC-U8-8, -10, -12 and NET-U8-7.
- **For Mustafa:** nothing to decide. No severity was changed.

## U8's fix pass: the builder's brief (2026-12-09)
- **What:** build "Ruling: U8's two reviews" (R62-R79) into spikes/netcode-proof-run/ in three sets. Work only in the
  worktree the main session made for you, /home/user/Shamble-Frontlines/.gate/u8-fix. Never write the main folder.
  - **Set 1:** Q1 (R62-R65) and Q2 (R66, R67 and the file sets).
  - **Set 2:** Q3 (R68-R70), Q5 (R72-R74 and the replay fixture), Q6 (R75-R76) and Q7 (R77).
  - **Set 3:** Q4 (R71: the checker, with its tests from the recipe at u8-security.md:384-500) and Q8 (the README:
    u8-security.md's "Main session drafts" as approved, step 7's last sentence as supplied, R70 and R76).
- **The data:** commands.json, replay.json and r1-run.ps1's generated block regenerate from the plan through
  tools/gen-data.mjs.
  - Put the ruling's strings where the generator reads them, the way the earlier units did with their addenda.
  - Your addendum carries the precedence bullet in the generator's form, naming this ruling first. The ruling's own
    "Which text wins" line (:4675) is not a bullet.
  - After each set, `gen-data.mjs --check` says `same` for all seven outputs.
- **Proof for each set:**
  - each changed path gets a replay walk in data/replay.json: R65's replies are base64 of the frozen rs.yaml's and
    lg.yaml's own bytes, and R72's walks use the real layout plus its five planted names;
  - every new check has a mutation that bites;
  - R62's pipeline statuses are shown in U2's harness root where the shell lets you. If a command is refused, report
    it and do not try another way;
  - the 9 test files pass with `node --test --test-concurrency=1` (154 today): new tests are added, none removed;
  - pwsh 7.7's parser finds no error in r1-run.ps1, and the script is ASCII, LF, with no BOM;
  - `node tools/gate.mjs --no-smoke` passes;
  - `git diff --stat d17acc97 -- spikes/netcode-proof` and `git status --short -- spikes/netcode-proof` print nothing;
  - R61's refusal holds over every new text.
- **Snapshots:** each set goes into your worktree's `.checkpoints/netcode-proof-test/u8fix-setN/`, with:
  - `u8fix-setN.sha256`: sha256sum lines, worktree-relative;
  - `u8fix-setN-report.md`: what was built, where each ruled string sits, the test counts and the misses.
  - Then send a message to main. Never commit.
- **Rules:**
  - Plain commands: no environment-variable prefix, no `$'...'` quoting, no git option before the subcommand.
  - Absolute paths for every write and redirect.
  - The guard refuses `git checkout` and `git restore`. A refused command means stop and report.
  - No web.
  - Keep notes as you go in `u8fix-builder.md`, in your worktree's notes folder, so that a fresh builder can continue
    after a cut.
  - Batch your readings in the set's report. A misfit blocks only when it changes a remote command, a stop rule or
    one of his steps.

## U8 fix pass: the builder's addendum (2026-12-09)
The builder of U8's fix pass, in its worktree's copy of the plan (the brief's "Your addendum carries the precedence
bullet"). The ruled strings stay where the ruling wrote them: the generator reads "Ruling: U8's two reviews" in place.
- **Which text wins:** "Ruling: U8's two reviews", "Ruling: U5's readings", "Ruling: U5's five points", "Ruling:
  hand-back 3 set 1's two readings", "Ruling: R49's five minutes", "Ruling: U4b2's readings", "Ruling: the saved
  outputs and row 23", "Ruling: U4b1's points", "Ruling: U4a's four points", "Ruling: row 10 #2's stdin", "Ruling:
  x-unexpected", "Ruling: X14-19A" and "Ruling: U3m opens", then R8-R20, then R1-R7, then U1, then C1-C12.
- **The generator's precedence** comes from the bullet above from now on.

## U8 fix pass, set 2: the builder's addendum (2026-12-09)
The builder of U8's fix pass, set 2 (Q5, Q6, Q7 and Q3), in its worktree's copy of the plan, after set 1's addendum.
The ruled strings stay where the ruling wrote them: the generator reads "Ruling: U8's two reviews" in place, and it
reads nothing in this section. Set 1's addendum's "Which text wins" stays the precedence.
- **Set 2a (Q5: R72-R74, Q5 (c), (d) and (f)):** the generator's block `U8Q5` asserts R72's, R73's and R74's words byte
  for byte. R72 goes to run.embed's `names`; R73's remote form and R74's budget words go to `copies`. R73's words
  replace row 21's "each selected file and `s14/` by `scp -r`" in addendum 2's command cell, and R72's are appended to
  its pass cell (the table RULED9). Q5 (c), (d) and (f) are listed in commands.json's `ruling_u8_changes`.
- **R56's figure (set 2a, a ruling asked of main):** Q5 (f)'s 53-copy walk makes the replay's longest path end in
  `results\collect\verdicts-ds-selftest.json`. R56's L moves from 133 to 142, and m from 85 to 76. R56's "128 below
  `.gate\`" (:4387) no longer holds; the ruling's text, when it comes, is appended below.
- **R56's bound (the advisor agent's ruling, (a), Low, relayed by main, 2026-12-09):** "R56 under R73's real layout: L
  is the longest path below the clone that the replay data names, computed by gen-data at build time; today it is
  142, so PF3's m is 76 (259 - 1 - 40 - 142). R56's '128 below .gate\' is replaced by that computed value. gen-data
  and tests/preflight.test.mjs assert m = 259 - 1 - 40 - L from the computed L, never a fixed number; the 40 stays."
- **Set 2b (Q6: R75, R76 and its test; Q7: R77):** the generator's block `U8Q67` asserts R75's, R76's and R77's words
  and Q6's test byte for byte. R75 goes to run.embed's `lg_skip` (its journal line, its five rows, its printed line)
  and `journal_done` (row 17's and 17b's keys); R77 to `ping`, with R72's address form for "an IPv4 address" (the
  builder's reading). R77's words replace row 17's pass cell (the table RULED10). R76's sentence goes to rows.json's
  `readme` and ends step 12's restart bullet in README.md. The journal reader accepts `done run 17b` with no detail,
  as it accepts R42's `done run 25`.
- **Set 2c (Q3: R68-R70 and the plan's bit count):** the generator's block `U8Q3` asserts R68's prompt, R69's compare
  and R70's README words byte for byte. R68 and R69 replace row 2's typed-check words in its pass cell (the table
  RULED11). The script writes R68's prompt as its Read-OperatorLine literal (the README's tests read it there) and
  R69's compare as `($typed -replace '\s', '') -cne ($groups[$groups.Count - 2] + $groups[$groups.Count - 1])`.
  R68's line and R70's paragraph go to rows.json's `readme`; README.md's step 11 carries them.
- **The plan's bit count (R70's last bullet, applied here, the old lines unedited):** row 2's typed check is 46 bits
  (the last two groups: 7 characters of 6 bits and one of 4). So :3726's "row 2's 24-bit fingerprint check" reads
  "row 2's 46-bit fingerprint check (the last two groups: 7 characters of 6 bits and one of 4)", and :4520's "(24
  bits)" reads "(46 bits (the last two groups: 7 characters of 6 bits and one of 4))". The plan holds no other "24
  bits" for row 2's check: :4591 (U8's ruling ask) and :4737 (the ruling) quote the old figure as their own subject.

## U8 fix pass, set 3a: the checker's addendum (2026-12-10)
The builder of U8's fix pass, set 3a (Q4: R71), in its worktree's copy of the plan, after set 2's addendum. The
generator reads R71 where the ruling wrote it ("Ruling: U8's two reviews", Q4) and reads nothing in this section.
- **R71 bound:** the generator's block `U8Q4` asserts R71's order, its listing (`unzip -Z`), its eight texts, its caps
  (2,000 entries; 268,435,456 bytes = 256 MB), its two spawn numbers (60000 = 60 s; 16777216 = 16 MiB), its line form,
  its names bullet and its tests bullet byte for byte, and lists them in commands.json's `ruling_u8_changes` (ruling
  "R71"). tools/check-results.mjs holds them as its `R71` constant; tests/preflight.test.mjs holds the two equal.
- **Two texts the ruling does not word, both refusals:**
  - R71's names bullet, applied to the one name printed before the unpack: an entry whose name is no plain relative
    path and holds R61's drive path or `\Users\` is named "an entry is no plain relative path: entry <n>, whose name
    holds a Windows drive path or \Users\ (R61)", <n> its place in unzip -Z1's list. Any other bad name is printed as
    before.
  - R71 (a)'s listing, read as zipinfo's long format (`unzip -Z -l`): when its trailer ("<n> files, <x> bytes
    uncompressed, ...") or its entry lines do not hold together, "the archive cannot be listed (unzip -Z -l)".
- **One option the ruling does not name:** every spawn also has `killSignal: "SIGKILL"`, so a program that ignores
  SIGTERM cannot outlast the 60 s.
- **The verdict form is kept:** each R71 text follows the mode's "RESULTS: FAIL: " or "SAMPLE: FAIL: ".

## Ruling: row 0's README words (2026-12-10)
The advisor agent's answer, written by the advisor agent on the main session's ask. It replaces two things only: the
README words in "Ruling: a row 0 stop on the run day" and Q8's draft 3 (u8-security.md:570), which "Ruling: U8's two
reviews" approved word for word. Everything else in both rulings stands. The builder names this ruling first in its
precedence bullet.
- **The finding holds; Medium, fails safe.** Row 0's text is "The laptop is not as your preflight left it: <the
  check>. No machine was touched by the script." (data/commands.json, row 0; Stop-Row0, r1-run.ps1:874-877). Every
  row 0 line ends with "No machine was touched by the script.", so "if it ends '...'" never matches, and the approved
  words send him to delete both machines on checks 2 and 8, the two the ruling meant to save. No trust check is
  worked around, but the ruling's (b) is lost.
- **The words: only the anchor changes.** Each of the three "ends" becomes "names"; the prefix and the two quoted
  checks stay. Against all nine checks (r1-run.ps1:884-906), only check 2 names 'this window runs as administrator'
  and only check 8 names 'another start of the script is running' (check 1 says "this window's groups"); the seven
  others fall to "anything else".
- **The README words**, beside step 10 after README.md:162, exactly, as one line:

If the last line starts with 'The laptop is not as your preflight left it': if it names 'this window runs as administrator', close this window and open a plain Windows PowerShell window; if it names 'another start of the script is running', close the other window. Then start the run again at once with step 10's command. If it names anything else, change nothing: delete LG, then RS, and tell me what it names.

- **"The last line" holds.** On a row stop Complete-RunStop (r1-run.ps1:2443) writes one thing to the screen, the
  row's own text (Write-RunLine); its journal line (Add-JournalLine, a file write) and the known_hosts delete are
  silent and try-wrapped, and it returns 1. Row 0 is neither an early row (run.early: 4, 6, 7, 9) nor a short-path
  stop. Only the PowerShell prompt follows, as after step 13's much longer "the screen's last line", so the README's
  own sense of "last line" covers it, a wrapped line included.
- **The README test (set 3):** the two quoted checks equal the literals at r1-run.ps1:888 and :904 byte for byte, and
  the prefix equals the start of row 0's data text, in README.md and in rows.json's `readme`.
- **Not in his words; Lows, notes for his Advisor at READY:**
  - Check 5 can name a node.exe path under his user folder (Get-FirewallFindings: "an inbound allow rule for
    <program>"). Step 4 tells him to leave his Windows user name out of preflight's lines; these words do not.
  - Lock-RunStart returns false on any failure to open the lock file, not only on a second start, so with no other
    window open a restart stops the same way.
- **Not checked here:** gen-data.mjs --check once the builder applies this (outside this ruling's reads).

## Ruling: F1, Windows names in R72 (2026-12-10)
The advisor agent's answer to the coordinator's ask, written by the advisor agent. It adds R80 to R72 ("Ruling: U8's
two reviews", Q5); R72's own words, R73 and R74 stand. R78 and R79 stay unused (F6 in u8-final-look.md). Source:
Microsoft's "Naming Files, Paths, and Namespaces" (learn.microsoft.com/en-us/windows/win32/fileio/naming-a-file),
"Naming Conventions", as the coordinator's fetch quotes it. F1 is Medium, security; R80 closes it once built and
looked at.
- **R80 (row 21's names, with R72, before any local path is built):** "Each part of a row 20 line's name, the text
  between its slashes, is also refused when its text before its first dot, upper-cased, is one of CON, PRN, AUX, NUL,
  COM1, COM2, COM3, COM4, COM5, COM6, COM7, COM8, COM9, LPT1, LPT2, LPT3, LPT4, LPT5, LPT6, LPT7, LPT8 and LPT9, or when
  it ends in a dot. Two lines are both refused when, for some k, the first k parts of the one name and the first k
  parts of the other are equal ignoring case but not as written, or when the two whole names are the same as written.
  A refused line is not copied, is taken out of the RS lines that row 24 checks, and is named once in summary.txt by
  R72's own line, by its number."
- **Its data, in run.names, byte for byte:** `devices` holds the 22 names above, upper case, in that order. `summary`
  is unchanged: "row 21: RS's line <n> named a file outside the expected form; not copied". No new text reaches his
  screen, his README or summary.txt.
- **How it is read:**
  - Upper-casing is ASCII only (R72's pattern admits only [A-Za-z0-9._-]): `ToUpperInvariant()` in the script and
    `toUpperCase()` in gen-data and the tests, then compared exactly (`-ceq`, `===`).
  - "Its text before its first dot" is the whole part when the part holds no dot. A part that starts with a dot has an
    empty text before it, which names no device.
  - The twin rule runs over every row 20 line, whatever R72 says of it, the three fixed names included. A twin at a
    folder (k short of the whole name) counts, because Windows folders are case-blind too.
  - <n> stays the line's place among row 20's lines, from 1; a line that fails several rules is named once.
  - Not refused, by design: COM0 and LPT0 (not on Microsoft's list); the superscript forms and a space, which R72's
    pattern already refuses.
- **The proof (set F1):**
  - run-rows.test.mjs:2240's test over every name the frozen r1.sh and npt-s14 write also shows that none trips R80,
    and that no two of them, nor any of them with the three fixed names, are twins at any depth.
  - The real-function test (:2260) adds these. Refused: `collect/CON.json`, `collect/con`, `s14/nul`, `s14/Prn.txt`,
    `collect/Aux/x.txt`, `collect/COM1.tar.gz`, `collect/lpt9`, `collect/x.`, `collect/d./x.txt`. Passed:
    `collect/CONsole.txt`, `collect/COM0.txt`, `collect/LPT10.txt`, `collect/nul-x.txt`, `collect/a.CON`. Both refused:
    `collect/twin.txt` with `collect/TWIN.txt`, `collect/d/a.txt` with `collect/D/b.txt`, `bringup/facts.txt` with
    `BRINGUP/facts.txt`, and one name given twice as written.
  - Q5 (f)'s planted-names walk gains eight row 20 lines, and no new walk: `collect/CON.json`, `s14/nul`,
    `collect/Aux/x.txt`, `collect/x.`, `collect/twin.txt`, `collect/TWIN.txt`, `collect/d/a.txt` and `collect/D/b.txt`.
    Each is not copied, never appears in scp's arguments or a local path, and is named once by its number. The walk
    count stays 96.
  - gen-data's nameOk (in pathBound) applies R80's part rules. The twin rule only drops names, so leaving it out keeps
    L an upper bound. The computed L stays 142 and m 76, shown in the set's report; no fixed number is asserted
    (R56's bound).
  - One mutant per rule bites: the device list, the final dot, a whole-name twin, a folder twin.
  - gen-data asserts R80's words and the devices list byte for byte and lists R80 in ruling_u8_changes; `--check` says
    `same` seven times; the gate and the test files pass.
- **CON's console effect** stays not verified and is no longer relied on: R80 refuses the name, whatever Windows would
  do with it.
- **For his Advisor:** no new words on his screen, in his README or in his file, because R72's line is reused. The
  follow-on head stands only if his Advisor picks (a); on (b) it is dropped and F1 stays a recorded risk. The new head
  needs the advisor agent's look before it replaces 546ffece as READY.

## Ruling ask: R1's first attempt, row 2's key read and a live SSH check (2026-12-11)
The coordinator's ask to the advisor agent, written by the coordinator. His words: history.md's "Decision: Mustafa,
2026-12-11 14:30 UTC" entry. Change type: logic and netcode (the run script, its data, tests and README); risk tier 1.
After the build: one review pass (security-auditor, netcode-architect), then the advisor agent's look, then READY.

### What happened (his report, and what was checked here)
- R1's first attempt stopped at row 2, before RS's key was confirmed, so nothing was trusted. He deleted LG, then RS,
  the npt-r1 key and the two firewall rules that held his address.
- ssh-keyscan.exe (Windows' OpenSSH_for_Windows_9.5p2, LibreSSL 3.8.2) failed every 30 s with "choose_kex:
  unsupported KEX method sntrup761x25519-sha512@openssh.com". On his laptop, `ssh.exe -Q kex` lacks sntrup761 (it ends
  at curve25519-sha256), and `ssh-keyscan.exe -t ed25519 github.com` fails the same way. ssh-keyscan takes no `-o`, so
  its key exchange cannot be pinned.
- Why it lands on sntrup761: SSH picks the first method on the client's list that the server also offers.
  ssh-keyscan's own list starts with sntrup761, and Ubuntu 24.04's sshd (OpenSSH 9.6p1) offers it (seen here: "Their
  offer: sntrup761x25519-sha512@openssh.com,curve25519-sha256,curve25519-sha256@libssh.org,…"). So the scan picks a
  method its build cannot run. ssh.exe's list lacks sntrup761, so it would pick curve25519-sha256.
- The frozen server setup pins no key exchange, host-key type or cipher: its sshd_config.d files (rs.yaml:76-96,
  lg.yaml:59-70) set only login rules. So a client pin on curve25519-sha256, which OpenSSH 9.6 and 10.2 offer by
  default, meets the servers' defaults.
- Hetzner preselected Ubuntu 26.04 for RS (sshd OpenSSH_10.2p1 Ubuntu-2ubuntu3.8), against README step 9's 24.04.
- Not affected, by reading the script: row 10 reads LG's key on RS (Linux). Every later row uses ssh.exe or scp.exe,
  whose default list lacks sntrup761 on his laptop (his -Q kex). That is a reading, not a live test: no ssh.exe
  connection has run on his laptop yet.

### The method, proved here (OpenSSH 9.6p1 client and server, Ubuntu 24.04's own version)
- This config, then `ssh -F <it> npt-fetch exit` against a local sshd on 127.0.0.1 port 2222:
  ```
  Host npt-fetch
    HostName 127.0.0.1
    Port 2222
    User npt
    KexAlgorithms curve25519-sha256
    HostKeyAlgorithms ssh-ed25519
    StrictHostKeyChecking accept-new
    UserKnownHostsFile "<fresh file>"
    GlobalKnownHostsFile "<fresh file>"
    HashKnownHosts no
    UpdateHostKeys no
    CheckHostIP no
    BatchMode yes
    PubkeyAuthentication no
    PasswordAuthentication no
    KbdInteractiveAuthentication no
    ConnectTimeout 10
    ConnectionAttempts 1
  ```
  - It exits 255 after "Warning: Permanently added '[127.0.0.1]:2222' (ED25519) to the list of known hosts." and
    "npt@127.0.0.1: Permission denied (publickey).".
  - The fresh file holds exactly one line, `[127.0.0.1]:2222 ssh-ed25519 AAAA…`, whose key equals the server's ed25519
    public key.
  - The server's log reads "Connection closed by invalid user npt … [preauth]": no login, no session, no command.
- A refused port, and a key exchange the server does not offer, each exit 255 and leave no line.
- Not tested here: Windows' ssh.exe 9.5p2 itself. The live preflight check below is for that.
- **On his laptop**, at 14:47 UTC, the same read by hand passed on Windows' own ssh.exe (OpenSSH_for_Windows_9.5p2, in
  Windows PowerShell 5.1, the config written with CRLF line ends): HostName github.com, Port 22. It printed exactly
  "Warning: Permanently added 'github.com' (ED25519) to the list of known hosts.", "npt@github.com: Permission denied
  (publickey)." and "256 SHA256:+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU github.com (ED25519)" (history.md's 14:47
  UTC entry). So every option above exists in his build, and his ssh.exe runs curve25519-sha256.

### The ask: R81 to R84, with the coordinator's lean
- **R81 (row 2 reads RS's key with ssh.exe, not ssh-keyscan):**
  - Before each attempt, the script writes a fresh `<clone>\.gate\npt-run-ssh\fetch-config` (the config above, with
    HostName <RS> and Port 22; paths quoted with forward slashes, as Write-SshConfig quotes them) and deletes
    `<clone>\.gate\npt-run-ssh\fetch-known_hosts`. It runs `ssh.exe -F <fetch-config> npt-fetch exit`.
  - The pass rule is the file, never the exit status (255 is the normal end): exactly one line, matching <hostline>
    with RS's address, `^<RS> ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI[A-Za-z0-9+/]{43}$` (port 22 writes no brackets).
    With no such line, it retries every 30 s inside the 15 minutes, with row 2's stop text, as now.
  - Then 'run 2 #2' (ssh-keygen -lf on the line), the groups, his 8 characters and the pin under npt-rs, all
    unchanged. The fetch files are never read again and no other command uses them.
  - User npt always: without it, ssh would send his Windows user name.
  - ssh-keyscan leaves $Programs, run.signed (PF4) and the data.
- **R82 (every other connection):** Write-SshConfig's common lines gain `KexAlgorithms curve25519-sha256`, so rows 3
  to 24, scp and the jump to LG all use the one key exchange the live check proves. PF10 checks that it resolves
  (`kexalgorithms curve25519-sha256`). Lean: yes. It is one line, and it frees the later rows from the build's default
  list.
- **R83 (PF15, the live SSH read):** a new step, run before PF14, so that its verdict is in the SAMPLE's summary.txt.
  The order is PF1 to PF13, PF15, PF14; the screen prints PF15 just before PF14, and the README says so.
  - (a) R81's own function, with HostName github.com and the fetch files in the preflight folder. The fresh file must
    hold exactly `github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl`, and 'run
    2 #2' must print SHA256:+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU. That is GitHub's published Ed25519 key and
    fingerprint (docs.github.com, "GitHub's SSH key fingerprints", read 2026-12-11), the fingerprint recomputed here
    from the key.
  - (b) One connection through Write-SshConfig's own common lines (R82's included), with IdentityFile none in place of
    the run key so no key is offered to GitHub. It uses a Host block for github.com with HostKeyAlias github-check, a
    known_hosts holding GitHub's line under that alias, and StrictHostKeyChecking yes. It must end in "Permission
    denied (publickey)", which ssh prints only after the key exchange and the strict host-key check have passed.
  - One failure text, with <what>: "Your laptop's SSH could not read a real server's key (github.com): <what>. Create
    no machine; tell me."
  - Lean: both parts. Asked: is (b)'s pass rule (a line of ssh's error output) firm enough, or should (b) read `ssh
    -v`'s "Host 'github-check' is known and matches the ED25519 host key" instead?
- **R84 (README):**
  - Step 3: "PF1 to PF14" becomes PF1 to PF15, with PF15 printed just before PF14.
  - Step 7: a rule that is missing is added. fw-rs: Inbound, TCP, port 22, source your address. fw-lg: Inbound, ICMP,
    source your address. Step 14 may have had to delete a rule that Hetzner will not keep without a source.
  - Step 9: Hetzner may preselect Ubuntu 26.04; change it to 24.04 for both machines.
  - Step 14: if Hetzner will not save a rule without your address, delete that rule (step 7 adds it again).

### Open points for the ruling
1. **GitHub as the live server.** Its Ed25519 key has stood since GitHub published it. If it changes, PF15 fails with
   its text until the data is updated. A fault at GitHub, or a network that blocks port 22, fails PF15 too, and the
   run would hit the same block.
2. **Does the SAMPLE need PF15** (sample_needs)? Lean: no. A failed PF15 still lets PF14 make the SAMPLE, and preflight
   still ends "Preflight found 1 failure".
3. **The replay walk.** Row 2's replay world (replies['ssh-keyscan']) becomes the fetch's file. The walk count stays
   96, and the SAMPLE's expected lines should not change (same key line). The builder shows the replay.json diff.
4. **The cap.** The first attempt's cost counts toward R1's EUR 1.00, so his Advisor's next approvals paste names the
   cap again, with the spend read from Hetzner's console.
5. **The real-OpenSSH proof:** a test in the suite (it needs sshd wherever the tests run, and CI's runner may lack
   it), or one recorded run in the container at the head? Lean: a recorded run, plus the stand-in tests.
6. **PF15's reach.** It proves the key exchange, the key read and strict host-key checking on his ssh.exe. It cannot
   prove scp.exe, the jump to LG or a logged-in session, since GitHub admits no login: those first run on the run day,
   as before. He is told this plainly, so "any Windows OpenSSH bug" is not taken as covered.
7. **Row 2's stop.** Today a permanent fault was retried for 15 paid minutes and ended in a generic text. Should row 2
   save or print ssh's last lines on a stop? Should it stop sooner on a fault that is not a refused or timed-out
   connection (for example "no matching key exchange method", or "Bad configuration option")?
8. **The wrong image.** RS ran Ubuntu 26.04 today, and no row reads /etc/os-release (by grep of the data). Would any
   row stop a 26.04 machine early? If none would, should a row read VERSION_ID after the pin and stop on anything but
   24.04, or does the README line do?
9. **The "no machine" words.** The README's "touches no machine" and the fixed texts' "No machine was touched" will
   stand beside PF15's connection to github.com. Reword them ("no Hetzner machine"), or keep them?

### Files and symbols touched
- r1-run.ps1: `Invoke-Row2` and a new key-read function shared with PF15; `Write-SshConfig`'s common lines;
  `$Programs` (ssh-keyscan out); `Invoke-PreflightPF15` (new), `Invoke-PreflightSteps` (its dispatch) and
  `Get-PreflightNeeds`; the preflight embed (PF15's name and text, the order) and PF10's data; the replay world's
  `replies['ssh-keyscan']`.
- tools/gen-data.mjs (the rulings asserted, run.signed, the row 2 commands, PF15's data); data/commands.json,
  data/d1.json, data/replay.json and tests/rows.json, regenerated.
- tools/check-results.mjs: its step list (order less PF14) then ends at PF15; no rule change.
- The five test files (run-rows, preflight, commands, frame, coverage) and README.md.
- Not touched: spikes/netcode-proof (pinned at d17acc97), the cloud-init files and RS's or LG's sshd settings.

### The proof (set R1-FIX), to be ruled
- Stand-in tests (run-rows, preflight, commands, frame, coverage):
  - the fetch config's exact lines, a fresh file per attempt, a pass on exactly one hostline, a retry on no line, the
    15-minute stop, and the pin unchanged;
  - no 'ssh-keyscan' left in the script, the data or the programs the tests expect;
  - PF15's pass, and its fail cases: no line, two lines, another key, another fingerprint, and (b) without the denied
    line;
  - PF10 with kexalgorithms.
- Mutants that must bite: the KEX pin, HostKeyAlgorithms, accept-new turned to yes, the fresh-file delete, the User
  line, R82's line and PF15's key.
- gen-data asserts the new rulings byte for byte, and `--check` says same; the gate passes, the frozen copy is clean
  and the form check passes.
- The recorded real-OpenSSH run (point 5).

### What he does after READY
His new preflight (about 3 minutes, now with PF15 live), the SAMPLE into the chat, his Advisor's approvals paste at the
new commit (with what is left of the cap), then a run day: README steps 6 to 16.

## Ruling: R1's first attempt, row 2's key read and PF15 (2026-12-11)
The advisor agent's answer to the coordinator's ask "Ruling ask: R1's first attempt, row 2's key read and a live SSH
check (2026-12-11)", written by the advisor agent. His words: history.md, "Decision: Mustafa, 2026-12-11 14:30 UTC".
Read: r1-run.ps1 at 2eda5769 ($Programs :35-44, the run embed :97, the preflight embed :100, Write-SshConfig :938-946,
Invoke-Row2 :964-1000, Invoke-Row8 :1170-1177, PF8 :2671-2684, PF10 :2713-2746, the replay's stand-in :2915-2950,
New-ReplayClone :2855-2883, PF12 to PF14 :3082-3159, Get-PreflightNeeds and Invoke-PreflightSteps :3176-3231),
README.md, tools/check-results.mjs:180-190, tools/gen-data.mjs (section, bullet, laptopArgs, PF10_KEYS, PRE_DATA),
data/replay.json, rs.yaml:76-96, lg.yaml:59-72, R50 and R51; and his hand run of the method on his laptop (14:5x UTC,
relayed by the coordinator). It adds R81 to R86. R85 is a follow-on that his Advisor keeps or drops; R86 changes his
2a ("about 28 minutes of his time per run", history.md, 2026-12-08 09:38 UTC), so it is his pick. Each sits in its own
commit after R81 to R84's head. Where this ruling differs from an earlier one, it wins, and the builder records it
first in the precedence. Every bullet head in it is unique, so deepBullet finds each by its own head, those after a
fenced block included. Change type: logic and netcode; risk tier 1. After the build: one review pass
(security-auditor, netcode-architect), with fixes for Critical, High and a Medium that is a real defect; then the
advisor agent's look; then READY.

- **Verdict: approved with this ruling's changes.** The ask is the right fix at the right size. One High: R83 (b)'s pass
  rule reads a line of ssh's error output, which the script never captures (Invoke-Native leaves stderr unredirected by
  design, r1-run.ps1:7-8 and :201-203; PF8 exists because 5.1 turns redirected stderr into error records). So (b) as
  drafted cannot be built. R83 below reads that line from ssh's own log file instead, behind a proof gate, and rules
  its fallback now.
- **His hand run is the Windows proof of R81's method.** On Windows' own ssh.exe (OpenSSH_for_Windows_9.5p2), the
  ask's config with HostName github.com and Port 22 printed "Warning: Permanently added 'github.com' (ED25519) to the
  list of known hosts." and "npt@github.com: Permission denied (publickey).". ssh-keygen.exe -lf on the fresh file
  printed "256 SHA256:+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU github.com (ED25519)". So his build accepts every
  option in that config, runs curve25519-sha256, writes the plain line and sends User npt. It does not cover what
  differed from the script: his file had CRLF line ends and the alias gh-test, and its path form is not known. The
  script's LF bytes, its forward-slash quoted paths and the alias npt-fetch first run live at his next PF15.

- **R81 (row 2 reads RS's key with ssh.exe):** "Row 2 reads RS's key with Windows' own ssh.exe, never with
  ssh-keyscan.exe. Before each attempt it writes the fetch config from nothing, with RS's address as its HostName, and
  deletes the fetch known_hosts. It runs `ssh.exe -F <fetch-config> npt-fetch exit` and ignores its exit status (255 is
  its normal end). The attempt passes when the fetch known_hosts then holds exactly one line and that line holds
  <hostline>'s pattern with RS's address. Any other end is retried every 30 s inside the 15 minutes, ending in row 2's
  own text, as now. 'run 2 #2', the groups, his 8 characters and the pin under npt-rs are unchanged. Nothing else reads
  or uses the two fetch files."
  - **Its files:** `<clone>\.gate\npt-run-ssh\fetch-config` and `<clone>\.gate\npt-run-ssh\fetch-known_hosts`, as two
    new Get-RunPaths fields, `FetchConfig` and `FetchKnownHosts`. Row 2 makes `SshDir` before its first attempt (its
    `CreateDirectory` moves up from after the loop). rs-scan.pub stays as it is.
  - **The config's lines:** run.fetch.config in the JSON block below, byte for byte: the ask's proved block, with
    `Host npt-fetch`, `HostName <host>` and `Port 22`. Two places are filled. `<host>` takes RS's address (github.com in
    PF15). `<known_hosts>` takes the fetch known_hosts path in Write-SshConfig's form: a double quote, the path with
    each backslash turned into a slash, a double quote. Write-RunFile writes the file (LF, no byte-order mark).
  - **The call:** run.laptop's 'run 2 #1' becomes the JSON block's value, `<fetch-config>` being the config's full path.
    It is a laptop call, as row 1's curl is: `$Commands` gains no key for it, and it never goes through Invoke-Remote.
  - **The read:** the file as UTF-8, a CR LF read as an LF, empty lines dropped; exactly one line must be left.
    <hostline>'s pattern with RS's address is Test-RunValue's, as row 2 calls it today.
  - **Two shared functions, for row 2 and PF15:**
    - `Read-HostKeyLine -HostName -Config -KnownHosts` writes the config, deletes the known_hosts, makes the call, and
      returns the file's one line, or nothing.
    - `Get-HostKeyFingerprint -Line -File` writes the line to the file, runs 'run 2 #2' on it, and returns the 43
      characters after `256 SHA256:` (row 2's own match), or nothing when the exit status is not 0 or no line matches.
      Row 2 calls it with rs-scan.pub, and a nothing stops with row 2's text, as now.
  - **ssh-keyscan goes:** its line leaves `$Programs`; `ssh-keyscan.exe` leaves run.signed (PF4 and row 0 then check
    seven programs) and d1's signature list; PF4's command cell and rows.json's matching words lose it.
  - **Why each config line stays (each is a mutant below):**
    - KexAlgorithms and HostKeyAlgorithms pin the pair his ssh.exe ran.
    - accept-new writes the unknown key with no prompt and never trusts it: only his console check does.
    - HashKnownHosts no and CheckHostIP no give one plain line that the pattern can read.
    - UpdateHostKeys no keeps a server from adding keys.
    - User npt keeps his Windows user name off the wire.
    - The three auth lines and BatchMode offer nothing and ask nothing.
    - ConnectTimeout 10 also bounds the key exchange; RS's own `LoginGraceTime 20` (rs.yaml:86) ends a login that
      stalls after it.

- **R82 (every other connection):** "Write-SshConfig's common lines gain two lines after `StrictHostKeyChecking yes`:
  `KexAlgorithms curve25519-sha256`, then `HostKeyAlgorithms ssh-ed25519`. Rows 3 to 24, scp and the jump to LG then
  use the key exchange and the host-key type that PF15 proves live."
  - **npt-rs's block as Write-SshConfig then writes it,** byte for byte; npt-lg's is the same with its own HostName and
    HostKeyAlias, and `  ProxyJump npt-rs` after the HostKeyAlias line:

```text
Host npt-rs
  HostName <RS>
  HostKeyAlias npt-rs
  User npt
  IdentityFile <key>
  IdentitiesOnly yes
  ForwardAgent no
  UserKnownHostsFile <known_hosts>
  GlobalKnownHostsFile <known_hosts>
  StrictHostKeyChecking yes
  KexAlgorithms curve25519-sha256
  HostKeyAlgorithms ssh-ed25519
  BatchMode yes
  ConnectTimeout 10
  ServerAliveInterval 15
  ServerAliveCountMax 4
```

  - **PF10:** its pass cell gains, right after its " (R48).", these words, a leading space included: " R82:
    `kexalgorithms curve25519-sha256`, `hostkeyalgorithms ssh-ed25519` (R82)." gen-data reads the spans between the
    two marks and appends them to pf10.both in that order, after `serveralivecountmax`; PF10_KEYS' spans before
    " (R48)." stay as they are. The added entries are the JSON block's `pf10_added`.
  - **The second line is this ruling's addition, for a named fault.** Row 8 accepts LG's key with no npt-lg line known,
    so ssh.exe's default list picks LG's key type. Row 8 then needs an `npt-lg ssh-ed25519 ` line, and row 10 an
    ed25519 <hostline>. A build whose default list put another type first would stop row 8 with "LG cannot be reached
    through RS" on a paid machine: the same class of fault as the sntrup761 one. Today's list puts ed25519 first, so
    nothing changes on his laptop.

- **R83 (PF15, the live SSH read):** "PF15 runs after PF13 and before PF14, so the order is PF1 to PF13, PF15, PF14,
  and its verdict reaches the SAMPLE's summary.txt. It needs PF8: after a PF8 failure it prints 'Not run: PF15, because
  PF8 failed.' and counts as a failure. It writes only in this start's preflight folder, and leaves the laptop twice,
  to github.com port 22. (a) Read-HostKeyLine with github.com: the fresh file must hold exactly GitHub's published
  line, and Get-HostKeyFingerprint on it must give GitHub's published fingerprint. (b) One call through
  Write-SshConfig's own output with HostName github.com, GitHub's key pinned under npt-rs and StrictHostKeyChecking
  yes: ssh's log file must then hold 'npt@github.com: Permission denied (publickey).' Each failing part prints PF15's
  text once, (a)'s first."
  - **Its data:** preflight.order, preflight.steps.PF15 and preflight.pf15 in the JSON block below, byte for byte.
    GitHub's line and fingerprint are the ones docs.github.com publishes ("GitHub's SSH key fingerprints", read
    2026-12-11); the fingerprint was recomputed from the key, and his hand run printed it.
  - **(a), step by step** (file names from pf15.files, each in this start's preflight folder):
    1. Read-HostKeyLine with HostName `github.com`, config `fetch_config` and known_hosts `fetch_known_hosts`.
    2. Nothing comes back: what `a_line`.
    3. A line that is not `line` (compared with `-ceq`): what `a_key`.
    4. Else Get-HostKeyFingerprint with `scan`. A nothing, or 43 characters that are not `fingerprint` (`-ceq`): what
       `a_fingerprint`.
  - **(b), step by step** (file names from pf15.files, each in this start's preflight folder):
    1. Write-SshConfig, the real function with R82's lines, with Paths `ssh_config`, `known_hosts` and Key `key` (never
       made), RS `github.com`, and LG preflight.pf9's `<LG>` sample (its block goes unused).
    2. Write-RunFile writes `known_hosts` as the one line `pinned`; `log` is deleted if it is there.
    3. Invoke-Native runs `ssh` with `b_args`, `<config>` and `<log>` filled with the two full paths. `-E` makes ssh
       write its messages to the log instead of the screen. `-o PubkeyAuthentication=no` offers no key, so the missing
       IdentityFile is never named.
    4. The log is read as UTF-8 without the strict flag (a bad byte becomes a replacement character and never stops
       preflight), each line's trailing CR dropped. It must hold a line equal to `denied`; else what `b`. The log is
       never printed or copied.
    - Why that line is firm: ssh prints it only after the key exchange and the strict host-key check have passed. A key
      that is missing or wrong under npt-rs ends earlier, in "Host key verification failed.". His hand run showed the
      line's exact form on his build.
  - **In the script:**
    - Invoke-PreflightPF15 is new.
    - Get-PreflightNeeds returns @('PF8') for PF15.
    - Invoke-PreflightSteps dispatches PF15 and adds it to the steps that call Open-PreflightFolder.
    - PF12's stand-ins are gone when PF15 runs, so it uses the real wrapper, as PF13 does.
    - The comments that say PF1 to PF14 name PF15 (r1-run.ps1:5, :2511, :3297), and :2512-2513 name PF15's two
      connections beside PF13's DoH read.
  - **Not changed:** sample_needs (point 2); check-results.mjs's rule. Its step list is the order less PF14, so it now
    ends at PF15, and its PASS line says "PF1-PF15 passed".
  - **(b)'s gate and its fallback, ruled now:**
    - (b) stays only if both of these show it working:
      - the recorded real-OpenSSH run's items 6 and 7 (in the proof set below);
      - one hand paste of (b)'s call on his laptop before READY. The coordinator writes it: npt-rs's block above with
        HostName github.com, a missing IdentityFile and GitHub's pinned line, the call `ssh.exe -F <cfg> -E <log> -o
        PubkeyAuthentication=no npt-rs exit`, then the log shown. It must print nothing from ssh.exe, and the log must
        hold the denied line. Neither the paste nor his reply carries a path from his laptop.
    - If either fails, PF15 is (a) alone. These leave: pf15's `pinned`, `b_args`, `denied`, its four (b) file names and
      what `b`; (b)'s tests; and the README's "twice", read "once". Nothing else changes, and no new ruling is needed.

- **The data, byte for byte.** gen-data asserts these as whole embed values: run.fetch, run.laptop's 'run 2 #1',
  run.signed, preflight.order, preflight.steps.PF15 and preflight.pf15 (less (b)'s keys on the fallback).
  `pf10_added` is the last two entries of preflight.pf10.both. `replay` is no embed value: it names the key in
  replay.embed's keys and the reply field.

```json
{
  "run": {
    "fetch": {
      "config": [
        "Host npt-fetch",
        "  HostName <host>",
        "  Port 22",
        "  User npt",
        "  KexAlgorithms curve25519-sha256",
        "  HostKeyAlgorithms ssh-ed25519",
        "  StrictHostKeyChecking accept-new",
        "  UserKnownHostsFile <known_hosts>",
        "  GlobalKnownHostsFile <known_hosts>",
        "  HashKnownHosts no",
        "  UpdateHostKeys no",
        "  CheckHostIP no",
        "  BatchMode yes",
        "  PubkeyAuthentication no",
        "  PasswordAuthentication no",
        "  KbdInteractiveAuthentication no",
        "  ConnectTimeout 10",
        "  ConnectionAttempts 1"
      ],
      "ruling": "R81"
    },
    "laptop": {
      "run 2 #1": { "program": "ssh", "args": ["-F", "<fetch-config>", "npt-fetch", "exit"] }
    },
    "signed": ["node.exe", "ssh.exe", "scp.exe", "ssh-keygen.exe", "curl.exe", "whoami.exe", "PING.EXE"]
  },
  "preflight": {
    "order": ["PF1", "PF2", "PF3", "PF4", "PF5", "PF6", "PF7", "PF8", "PF9", "PF10", "PF11", "PF12", "PF13", "PF15", "PF14"],
    "steps": {
      "PF15": {
        "name": "the live SSH read",
        "text": "Your laptop's SSH failed a live check on a real server (github.com): <what>. Create no machine; tell me.",
        "placeholders": ["<what>"]
      }
    },
    "pf10_added": [
      { "key": "kexalgorithms", "values": ["curve25519-sha256"] },
      { "key": "hostkeyalgorithms", "values": ["ssh-ed25519"] }
    ],
    "pf15": {
      "host": "github.com",
      "line": "github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl",
      "fingerprint": "+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU",
      "pinned": "npt-rs ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl",
      "b_args": ["-F", "<config>", "-E", "<log>", "-o", "PubkeyAuthentication=no", "npt-rs", "exit"],
      "denied": "npt@github.com: Permission denied (publickey).",
      "files": {
        "fetch_config": "pf15-fetch-config",
        "fetch_known_hosts": "pf15-fetch-known_hosts",
        "scan": "pf15-scan.pub",
        "ssh_config": "pf15-ssh_config",
        "known_hosts": "pf15-known_hosts",
        "key": "pf15-no-key",
        "log": "pf15-ssh.log"
      },
      "what": {
        "a_line": "the key read left no single key line",
        "a_key": "the key it read is not GitHub's published key",
        "a_fingerprint": "the key's fingerprint is not GitHub's published one",
        "b": "the run's own SSH settings did not reach GitHub's login step"
      },
      "ruling": "R83"
    }
  },
  "replay": { "key": "npt-fetch exit", "field": "fetch" }
}
```

- **The replay (point 3):**
  - The stand-in's ssh key for the fetch is `npt-fetch exit` (its last two arguments), in place of `ssh-keyscan` in
    replay.embed's keys.
  - A reply may carry `fetch`, one line. The stand-in then writes that line from nothing (Write-RunFile, never -Append)
    to `$script:Paths.FetchKnownHosts`, after Read-HostKeyLine has deleted that file.
  - The base reply becomes status 255, no lines, and `fetch` holding the key line that pool entry 2 holds today.
  - New-ReplayClone reads the pair's key from the `fetch` line of the first `npt-fetch exit` reply that has one; a walk
    with none throws.
  - The walk count stays 96. RAW-SHA256SUMS, RS-LINES and SAMPLE-branches.txt stay as they are. The builder shows the
    replay.json diff: the key's name and that one pool entry.

- **R84 (his README):** the words below, each in its place, byte for byte. The README may wrap them at its width (a
  bullet's wrapped lines indented two spaces); the README test reads runs of white space as one space. rows.json's
  readme gains one entry per block (`r84_step3`, `r84_step3_pf15`, `r84_step7`, `r84_step9_ubuntu`, `r84_step11`,
  `r84_step14`), each with its step and the ruling R84, and the README test checks each one word for word. His minutes
  stay as they are (his 2a: 28 in all).
  - **Step 3:** its first bullet, the one that starts "It runs for about a minute and touches no machine.", is replaced
    by these two bullets. The walk count is the transcript's (data/replay.json's walks), asserted by the README test;
    "82" was stale.

```text
- It runs for about a minute and touches no Hetzner machine. Each check prints a line that starts with PF (PF1 to PF15, with PF15 printed just before PF14) and says passed or failed; PF7 also prints the PATH it set. Its 96 practice walks print one line each that starts with REPLAY, and the sample file's own lines start with SAMPLE.
- PF15 connects twice to github.com: it reads GitHub's public SSH key, sends no key of yours and logs in to nothing. SSH prints two lines of its own there, both expected: one that starts 'Warning: Permanently added' and one that ends 'Permission denied (publickey).' Wherever the screen says no machine was touched, it means no Hetzner machine.
```

  - **Step 7:** a bullet after the one that starts "In Hetzner, Firewalls: add it as the source":

```text
- If fw-rs has no TCP 22 rule, or fw-lg no ICMP rule (step 14 deletes a rule that Hetzner will not keep without a source), add it first: in fw-rs, Inbound, TCP, port 22, with your address as its source; in fw-lg, Inbound, ICMP, with your address as its source.
```

  - **Step 9:** a bullet before the one that starts "**LG first.**":

```text
- **Ubuntu 24.04 for both.** Hetzner may preselect Ubuntu 26.04 on its Ubuntu card. Open the card's version list and pick 24.04, for LG and again for RS, before each Create.
```

  - **Step 11:** a paragraph before "It prints RS's key fingerprint in groups of four and asks:":

```text
Just before the fingerprint, SSH prints two lines of its own, both expected: one that starts 'Warning: Permanently added' and one that ends 'Permission denied (publickey).' While RS is still starting, SSH may print other lines every 30 seconds, such as 'Connection refused' or 'Connection timed out'; the script keeps trying until it reads RS's key or 15 minutes have passed.
```

  - **Step 14:** a sentence after its "fw-lg's ICMP rule.":

```text
If Hetzner will not save a rule without your address, delete that rule instead; step 7 adds it again on the next run day.
```

  - **The map lines:** Step 3 adds `ruling R83` and `ruling R84`; steps 7, 9, 11 and 14 add `ruling R84`.
  - **Kept out of the README:** PF15's reach (point 6) and the cap (point 4) go to his Advisor.

- **R86 (preflight again on the run day: his pick, since it changes his 2a):** "On the run day, before he creates LG,
  he runs preflight again, and creates no machine unless its last line starts with 'Preflight passed'. This closes
  the gap between his preflight day and the run day: a Windows update to ssh.exe in between is caught before any paid
  machine. It adds about 1 minute to his time per run: 29 minutes in all, against his 2a's 28."
  - **His README, on keep:** step 9's first bullet, before R84's Ubuntu bullet, as rows.json's readme entry
    `r86_step9_preflight` (its step 9, the ruling R86):

```text
- **First, preflight again.** Run step 3's command once more (about 1 minute). Go on only if its last line starts with 'Preflight passed'; this time you need not send its file. If it ends any other way, create no machine, and do what step 4 says for that last line.
```

  - **His minutes, on keep:** step 9's title ends "(about 9 minutes)"; the run day's when-you-start heading ends "(about
    18 minutes)"; the intro says "about 18 minutes when you start" and "About 29 minutes of yours in all.". The coverage
    test's figures become 3, 18 and 8 (29 in all), and its list's step 9 entry becomes 9; Step 9's map line also adds
    `ruling R86`.
  - **On drop:** no README change; his figures stay 3, 17 and 8 (28); the gap stays, and point 6 tells him so.
  - **No script part either way.** Row 0 cannot do it: it runs after the machines exist.

- **R85 (the image check: a follow-on in its own commit after R81 to R84's head; his Advisor picks (a) keep or (b)
  drop):** "RS's and LG's Ubuntu version is read once each, by `. /etc/os-release; echo $VERSION_ID`: as 'run 3 #3' on
  RS, right after 'run 3 #1' passes, and as 'run 9 #7' on LG, last in row 9's loop. On RS, exit 0 with the one line
  `24.04` passes, exit 0 with any other one line stops with x3-image, and any other result stops with row 3's own text.
  On LG, exit 0 with the one line `24.04` joins row 9's pass rule; a miss is row 9's second case, with its block in
  lg-checks.txt."
  - **x3-image**, a new script text ("new": true, "ruling": "R85"): "RS does not run Ubuntu 24.04 (README step 9).
    Delete LG, then RS." LG's miss uses row 9's second text as it stands: it says LG is not the machine the plan built.
  - **Walks:** "3: RS runs another Ubuntu" (26.04: x3-image); "3: RS's version unread" (exit 255: row 3's text); "9: LG
    runs another Ubuntu" (26.04: row 9's second text, with `--- run 9 #7, exit 0` and `26.04` in lg-checks.txt). R50
    puts the first in the replay.
  - **The counts both ways:** without R85, the replay holds 96 walks and the SAMPLE's lines are today's. With it, the
    replay holds 97 walks, SAMPLE-branches.txt gains that walk's line, RAW-SHA256SUMS and RS-LINES stay, README step 3
    says 97, and PF9 checks the two new commands.
  - **Why it is offered:** no row reliably stops a 26.04 machine (point 8). A wrong image found only in facts.txt's
    kernel line costs a whole run under the cap. The README line is the required guard; R85 is a second one.
  - **Its proof:** the three walks, PF9 with the two commands, gen-data `--check` same, the gate. The advisor agent looks
    at its head before it replaces READY.

- **The open points:**
  1. **GitHub as the live server: yes.** Its Ed25519 key is published and has not changed since GitHub published it.
     If GitHub changes it, PF15 fails with `a_key` until a new commit updates the data. A fault at GitHub, or a network
     that blocks port 22, fails PF15 too, and the run day would meet the same block.
  2. **sample_needs: unchanged.** A failed PF15 still lets PF14 make the SAMPLE, and preflight ends "Preflight found
     <n> failure(s)". check-results then refuses that SAMPLE ("step(s) not passed in summary.txt: PF15 failed"), so no
     approvals paste can follow it.
  3. **The replay:** as ruled above.
  4. **The cap:** his words are "Cost cap: EUR 1.00 before VAT for R1, for everything I create in Hetzner for it." The
     first attempt was created for R1, so by his words it counts. A new commit needs a new approvals paste anyway, since
     his paste names 632868c8 and that file's SHA-256. His Advisor writes it with the spend so far, which he reads in
     Hetzner's console. This ruling sets no figure.
  5. **The real-OpenSSH proof:** a recorded run in the container at the head (the proof set), plus the stand-in tests;
     no sshd in the suite, since CI's runner may lack one. His hand run is the Windows proof of the method; his next
     PF15 is the Windows proof of the script's own bytes.
  6. **PF15's reach, in plain words for him:** "PF15 proves, on your laptop's own SSH: the key exchange and host-key
     type the run uses, reading a real server's key, writing it to a file, and the run's own SSH settings passing a
     strict key check. It cannot prove scp.exe, the jump to LG or a logged-in session, since GitHub lets no one log in:
     those first run on the run day, as before." Then, with R86 kept: "It runs again just before you create the
     machines (README step 9), so a Windows update between your preflight day and the run day is caught too." With R86
     dropped: "It runs on your preflight day only, so a Windows update between that day and the run day would first
     show on the run day." On (b)'s fallback, "and the run's own SSH settings passing a strict key check" leaves the
     first sentence. Row 0 repeats only the cheap checks, after the machines exist, so only R86 closes that gap.
  7. **Row 2's stop: no change.** ssh's own lines already reach his screen at every attempt (stderr is never captured),
     which is how today's fault was read. Sorting faults into permanent ones would need that output in the script
     (refused by P6 and PF8), or `-E`, which takes the lines off his screen; and it could stop early on the refused and
     reset connections that a starting RS gives. PF15 now catches the permanent class before any machine exists, and
     README step 11 says which lines are expected. The 15 minutes stay.
  8. **The wrong image:** no row reads /etc/os-release, and none reliably stops a 26.04 machine: rows 4, 6, 7 and 9
     check the build log, the user data, sshd -T's keys, the ruleset and LG's build, not the system's version. README
     step 9's line is the required guard, as he asked; R85 is offered as a second, his Advisor's pick.
  9. **"No machine": keep the fixed texts.** In this README "machine" means LG and RS, and R52's, R54's and R57's texts
     are true in that sense; rewording them would reopen those rulings and their tests. Step 3's new bullet says it in
     one line.

- **The symbols (r1-run.ps1):**
  - Added: Read-HostKeyLine, Get-HostKeyFingerprint, Invoke-PreflightPF15; Get-RunPaths' FetchConfig and
    FetchKnownHosts; the replay stand-in's reply field `fetch`. One shared helper for Write-SshConfig's path quoting is
    allowed, if Write-SshConfig's output stays byte for byte.
  - Changed: Invoke-Row2, Write-SshConfig (its common lines), Get-PreflightNeeds, Invoke-PreflightSteps, the replay's
    stand-in Invoke-Native, New-ReplayClone, the comments R83 names, and the generated block (run.embed's fetch, laptop
    and signed; preflight.embed's steps, order, pf10 and pf15; replay.embed).
  - Removed: `$Programs`' `ssh-keyscan` line.
  - R85 only: Invoke-Row3, Invoke-Row9, the commands 'run 3 #3' and 'run 9 #7', and run.script_texts' x3-image.
  - R86 only: README.md, rows.json's readme and the coverage test's figures; no script symbol.
  - Elsewhere: tools/gen-data.mjs; data/commands.json, data/d1.json, data/replay.json and tests/rows.json,
    regenerated; README.md; the five test files and check-results' tests. Not touched: spikes/netcode-proof (pinned at
    d17acc97), tools/check-results.mjs's rule, the cloud-init files, RS's and LG's sshd settings.

- **gen-data:**
  - It reads this section by its heading and asserts byte for byte: R81's, R82's and R83's quoted words, the JSON
    block, and R84's six README blocks (against README.md and rows.json's readme); with R85 or R86 built, their quoted
    words, and R86's block and figures.
  - It lists R81 to R84, and R85 or R86 when built, in ruling_u8_changes, as R80 is listed.
  - Row 2's command cell becomes "(local) `ssh.exe -F <fetch-config> npt-fetch exit`, retried, its known_hosts read
    (R81); `ssh-keygen.exe -lf` on the line". laptopArgs admits `ssh` for this call only.
  - PF15's row comes from this ruling, with no N id and no row tag (preEmbed refuses both). The order assert becomes
    the JSON block's order.
  - pathBound takes in every new file: `.gate\npt-run-ssh\fetch-config`, `.gate\npt-run-ssh\fetch-known_hosts`, and
    PF15's seven names under the preflight folder. L and m are computed and shown in the report (expected 142 and 76,
    since every new path is shorter); no number is asserted (R56).
  - `--check` says `same` for every output; the gate passes; the frozen copy is clean; the form check passes.

- **The proof (set R1-FIX):**
  - **Stand-in tests, run-rows:**
    1. The fetch config written equals run.fetch.config filled (RS, the quoted slash path), byte for byte, LF, no
       byte-order mark. The call's arguments are exactly `-F <FetchConfig> npt-fetch exit`, on `ssh`.
    2. A stale fetch-known_hosts holding RS's right line, planted before row 2, with replies that write nothing: row 2
       never passes on it, and stops at 15 minutes.
    3. A pass on exactly one right line, with exit 255 and with exit 0.
    4. A retry, then row 2's stop at 15 minutes, on each of: no file; an empty file; the right line twice; the right
       line and another; a line for another address; a hashed line (`|1|` at its start); an ecdsa line.
    5. The pin and the journal unchanged: known_hosts holds `npt-rs ssh-ed25519 <key>`; `done run 2 #1` holds the
       fingerprint; ssh-keygen runs on rs-scan.pub, which holds the line.
    6. Write-SshConfig's whole output for npt-rs and npt-lg, byte for byte, with R82's two lines in place.
    7. The walks "on time" and "2: a key after two tries" pass on the new reply; "2: no key in 15 minutes" stops as
       before.
    8. `ssh-keyscan` appears nowhere in r1-run.ps1, data/replay.json, data/d1.json or tests/rows.json, nor in
       data/commands.json outside the old-text fields of ruled-change records. `$Programs` holds 7 entries, and
       run.signed the JSON block's 7 names.
  - **Stand-in tests, preflight:**
    9. PF15 passes on fakes that write GitHub's line for (a), print its fingerprint, and write the denied line into
       `-E`'s file for (b). Nothing of PF15's lands outside the preflight folder (R51).
    10. PF15 fails, printing its text with the right <what>, on each of: (a) no file; two lines; another key; GitHub's
        key with one letter's case changed; ssh-keygen's exit 1; another fingerprint; (b) no log; a log without the
        denied line; a log holding only "git@github.com: Permission denied (publickey)."; and both parts failing (two
        texts, (a)'s first). A log with a bad UTF-8 byte and the denied line passes.
    11. After a PF8 failure: "Not run: PF15, because PF8 failed.", counted as a failure; PF14 still runs.
    12. PF15's verdict line comes between PF13's and PF14's; summary.txt holds "PF15: passed" before "PF14: this file".
    13. PF10 names `kexalgorithms` or `hostkeyalgorithms` when ssh -G resolves either one otherwise.
    14. (b)'s config is Write-SshConfig's own output with HostName github.com; its known_hosts holds `pinned`; the
        call's arguments are `b_args`, filled.
  - **check-results:** 15. A SAMPLE with "PF15: failed" fails with "step(s) not passed in summary.txt: PF15 failed";
    with "PF15: passed" it passes, and its line ends "PF1-PF15 passed".
  - **README test:** 16. R84's six blocks word for word; step 3's count equals the transcript's walks; the minutes
    3, 17 and 8 (28 in all), or with R86 kept its block and 3, 18 and 8 (29 in all).
  - **Mutants that must bite** (the test that catches each in brackets): the KexAlgorithms or the HostKeyAlgorithms
    line dropped from the fetch config (1, and gen-data); accept-new turned to yes (1); HashKnownHosts no or CheckHostIP
    no dropped (1); User npt dropped (1); the delete before each attempt dropped (2); "exactly one line" loosened to
    "a line" (4); the exit status required to be 0 (3); R82's lines dropped from Write-SshConfig (6, 13); PF15's key or
    fingerprint changed in the data (gen-data), or compared with `-eq` (10); (b)'s rule loosened to "Permission denied"
    anywhere in the log (10); PF15's need of PF8 dropped (11); PF15 run after PF14 (12).
  - **The recorded real-OpenSSH run** (the container, OpenSSH 9.6p1 client and server, at the head; its commands and
    outputs in the hand-back): the real functions loaded from r1-run.ps1 under pwsh, with only `$script:Programs`' ssh
    and ssh-keygen pointed at the container's own; an sshd on 127.0.0.1 port 22 (the template's port, unchanged; if
    port 22 is taken, stop and report) with an ed25519 host key:
    1. Read-HostKeyLine with 127.0.0.1 returns `127.0.0.1 ssh-ed25519 <key>`, its key equal to the server's ed25519
       public key; the line holds <hostline>'s pattern with 127.0.0.1; sshd's log shows a close before login and no
       session.
    2. Get-HostKeyFingerprint on it equals `ssh-keygen -lf` of the server's public key file.
    3. sshd stopped: nothing comes back.
    4. sshd offering only sntrup761x25519-sha512@openssh.com: nothing comes back.
    5. sshd with only an RSA host key: nothing comes back.
    6. (b)'s call through Write-SshConfig's output (HostName 127.0.0.1), the server's key pinned under npt-rs: the log
       holds `npt@127.0.0.1: Permission denied (publickey).` (a trailing CR dropped), and ssh writes nothing to its
       stderr.
    7. The same with another ed25519 key pinned: the log lacks that line and holds "Host key verification failed.";
       stderr is again empty.

- **For his Advisor, at READY:**
  - New words on his screen: PF15's text and its four <what> phrases (three on the fallback); with R85, x3-image.
  - New README words: R84's six blocks; with R86, its block and his minutes, 18 at the run day's start and 29 in all.
  - Pick R85: (a) keep its commit, or (b) drop it.
  - R86 is his decision, since it changes his 2a: (a) keep (preflight again on each run day, about 29 minutes per
    run), or (b) drop (28 minutes; the gap stays). The advisor agent's lean: (a), because his words ask that preflight
    catch a Windows OpenSSH fault before he ever creates paid machines again.
  - The reach statement of point 6, to tell him as it stands.
  - His approvals paste at the new commit: the cap in his own words, the first attempt included, and the spend so far,
    which he reads in Hetzner's console. No figure is set here.
- **For Mustafa:**
  1. Before READY: one hand paste of (b) when the coordinator sends it. Nothing from ssh.exe should show on the screen,
     and the log's one line is shown.
  2. After READY: his new preflight (PF15 live), and the SAMPLE into the chat.
  3. His Advisor's approvals paste at the new commit.
  4. His answer on R86, when his Advisor puts it to him.
  5. The run day: README steps 6 to 16, with step 9's new bullets first.
- **Not checked here:** the build itself, gen-data `--check` and the gate (no code exists yet); the JSON block's parse
  (checked by eye); `-E` on either OpenSSH (the gate above); Hetzner's wording for the Ubuntu card (his own words:
  "Ubuntu card", "dropdown").

## R1-FIX: the coordinator's notes and the builder's brief (2026-12-11)
- **The ruling above** is the advisor agent's, appended byte for byte from its notes (advisor-r1fix-ruling.md, from its
  line 34); its verdict: APPROVE WITH CONDITIONS, one High (R83 (b)'s stderr), fixed in the ruling.
- **R83 (b)'s semantics, seen here before the build** (OpenSSH 9.6p1, npt-rs's block with R82's lines, HostName
  127.0.0.1 and Port 2222, `-E <log> -o PubkeyAuthentication=no`): with the server's key pinned, ssh wrote nothing to
  its stderr and the log held exactly `npt@127.0.0.1: Permission denied (publickey).`; with another key pinned,
  nothing on stderr and the log held the "REMOTE HOST IDENTIFICATION HAS CHANGED" banner, ending "Host key
  verification failed.". That banner names the known_hosts path, which on his laptop holds his user name: the log is
  never printed or copied, as R83 rules.
- **What:** build the ruling's R81 to R84 into spikes/netcode-proof-run/ as set 1. Work only in the worktree the main
  session made for you, /home/user/Shamble-Frontlines/.gate/r1fix; never write the main folder. R85 and R86 are not
  built now: they may follow as their own sets, by message, after their picks.
- **The data:** commands.json, d1.json, replay.json, rows.json and r1-run.ps1's generated block regenerate from the plan
  through tools/gen-data.mjs, as the ruling's "gen-data" bullet says. Your addendum carries the precedence bullet in
  the generator's form, naming this ruling first. At the end, `gen-data.mjs --check` says `same` for all seven outputs.
- **R83 (b):** build it. Its gate is the recorded real-OpenSSH run (items 6 and 7) and his hand paste, which the main
  session runs and relays to you. If it tells you the paste failed, build the ruled fallback: PF15 is (a) alone.
- **Proof:**
  - the ruling's set R1-FIX: tests 1 to 16, new tests added and none removed; every listed mutant bites (each shown
    with the test that caught it);
  - the recorded real-OpenSSH run, in this container (OpenSSH 9.6p1 client and server are installed): sshd on
    127.0.0.1 port 22 as ruled (if port 22 is taken, stop and report), and every sshd you start stopped by its pid;
  - the test files pass with `node --test --test-concurrency=1` (counts before and after);
  - pwsh 7.7's parser finds no error in r1-run.ps1, and it stays ASCII, LF, no BOM;
  - `node tools/gate.mjs --no-smoke` passes;
  - `git diff --stat d17acc97da3af789dce9dca7742add5a6d30ae80 -- spikes/netcode-proof` and `git status --short --
    spikes/netcode-proof` print nothing;
  - R61's refusal holds over every new text.
- **Snapshot:** at the end, into your worktree's `.checkpoints/netcode-proof-test/r1fix-set1/`:
  - `r1fix-set1.sha256`: sha256sum lines, worktree-relative, for every changed or new file;
  - `r1fix-set1-report.md`: what was built; where each ruled string sits; the replay.json diff in short; the test
    counts; each mutant and its test; the real-OpenSSH run's commands and outputs; and the misses.
  - Then report back. Never commit.
- **Rules:**
  - Plain commands: no environment-variable prefix, no `$'...'` quoting, no git option before the subcommand; git and
    gh start their own command.
  - Absolute paths for every write and redirect; one written file per shell command; change a file with the Edit or
    Write tool, never with sed -i.
  - The guard refuses `git checkout` and `git restore`. A refused command means stop and report, never another route.
  - No web. Never write Mustafa's Windows user name anywhere.
  - Keep notes as you go in `r1fix-builder.md`, in your worktree's notes folder, so a fresh builder can continue after
    a cut.
  - Batch your readings in the report. A misfit blocks only when it changes a remote command, a stop rule or one of his
    steps.

## R1-FIX set 1: the builder's addendum (2026-12-11)
The builder of R1-FIX's set 1 (R81 to R84), in its worktree's copy of the plan (the brief's "Your addendum carries the
precedence bullet in the generator's form, naming this ruling first"). The ruled strings stay where the ruling wrote
them: the generator reads "Ruling: R1's first attempt, row 2's key read and PF15" in place, and from this section only
the two bullets below.
- **Which text wins:** "Ruling: R1's first attempt, row 2's key read and PF15", "Ruling: U8's two reviews", "Ruling:
  U5's readings", "Ruling: U5's five points", "Ruling: hand-back 3 set 1's two readings", "Ruling: R49's five
  minutes", "Ruling: U4b2's readings", "Ruling: the saved outputs and row 23", "Ruling: U4b1's points", "Ruling: U4a's
  four points", "Ruling: row 10 #2's stdin", "Ruling: x-unexpected", "Ruling: X14-19A" and "Ruling: U3m opens", then
  R8-R20, then R1-R7, then U1, then C1-C12.
- **The generator's precedence** comes from the bullet above from now on.

## Ruling ask: the review pass of R1-FIX (2026-12-11)
The coordinator's ask to the advisor agent. One review round on set 1 (632868c8..4d2442b1): the security-auditor
(r1fix-review-security.md) and the netcode-architect (r1fix-review-netcode.md). Set 2 (R86) is committed at
0ddc3587, taken as a default under his board rule.
- **The Medium, to rule (both reviewers: security S2 = netcode F1):** row 2's key read has no time limit once RS has
  sent its SSH greeting.
  - ConnectTimeout bounds only the TCP connection and the greeting exchange. The key exchange and the login are
    bounded only by ServerAliveInterval and ServerAliveCountMax: in OpenSSH 9.5p1 and 9.6p1, ssh.c sets the packet
    timeout from those two, and sshconnect.c passes ConnectTimeout only to kex_exchange_identification.
  - The netcode reviewer's probe on 9.6p1: against a listener that sends a greeting and then nothing, ssh was still
    waiting at 45 s. With ServerAliveInterval 15 and ServerAliveCountMax 4 added, ssh ended at 60 s with exit 255.
  - The old ssh-keyscan's `-T` (5 s) bounded the whole exchange, so R81 opened this gap: a stall would hold a paid
    machine past row 2's 15 minutes.
  - Both reviewers' fix: run.fetch.config gains `  ServerAliveInterval 15` and `  ServerAliveCountMax 4` (R48's pair).
    His (b) hand paste already ran both lines on his ssh.exe 9.5p2.
  - Asked:
    - the amendment's exact words (R87);
    - where the two lines sit (lean: after `  ConnectTimeout 10`, before `  ConnectionAttempts 1`);
    - the correction of R81's line "ConnectTimeout 10 also bounds the key exchange";
    - how gen-data treats the ask's proved block, which lacks the lines. Lean: gen-data asserts the ruling's JSON
      block, not the ask's block, and the ask stays as history.
  - Its proof: test 1 with the two lines, a mutant per line, and one more container item (8). Item 8 is a listener on
    127.0.0.1 that sends an SSH greeting and then nothing. Read-HostKeyLine returns nothing within about 75 s; with
    the lines removed, ssh is still waiting at 90 s, when the probe's own timeout ends it.
- **The Lows, for the ruling to place:**
  - **S1 (security):** someone on the network path could forge (b)'s pass line, since ssh logs text the server
    chooses at INFO, newlines kept. Nothing trusts PF15, and (a) cannot be forged. Lean: record it as a limit, and
    reword the ruling's "Why that line is firm" to "on an honest network".
  - **F2 (netcode):** the data's commit label names 36614238, which lacks the builder's addendum; `gen-data --check
    --plan` on 36614238's plan stops at the addendum's heading. Lean: regenerate at the commit that holds the final
    plan, after the last set, as 546ffece was; `--check --plan` on that commit's plan then says same.
  - **F3 (netcode):** GitHub's SSH server is not OpenSSH, so Windows ssh.exe first meets an OpenSSH server (9.6p1)
    at row 2. The laptop's replay (PF12) never walks row 2's retries; only run-rows does, under pwsh 7.7. Lean: one
    line added to point 6's reach statement: "GitHub's SSH server is not OpenSSH, so the first OpenSSH server your
    laptop's ssh.exe meets is RS itself, at row 2." No 97th walk now; R85's walk would make 97 if kept.
- **R85 (his Advisor's pick):** unanswered on the board. Lean: the builder builds R85 as its own set after the
  amendment's set, and the look rules on the head with it and on the head without it, as on 12-10.
- **The order after the ruling:**
  1. The builder's fix set (R87, set 3), then R85 (set 4) if it is built.
  2. Round 2 of the reviews, on what changed (the two lines and their tests).
  3. The regeneration at the final plan commit (only the commit labels move), then the tests again.
  4. The advisor agent's look.
  5. READY, with r1-run.ps1's new SHA-256.

## Ruling: R1-FIX's review pass (2026-12-11)
The advisor agent's answer to the coordinator's ask "Ruling ask: the review pass of R1-FIX (2026-12-11)", written by
the advisor agent. Read: the ask; r1fix-review-security.md's "Final findings" (S2 Medium, S1 Low);
r1fix-review-netcode.md's F1 (Medium), F2 and F3 (Low); in "Ruling: R1's first attempt, row 2's key read and PF15",
R81's bullet with its sub-bullets, R85, point 6, the proof set and the JSON block; the set 1 addendum's precedence;
tools/gen-data.mjs:60-137, :448-458, :945-1005, :1868-1874 and :2187-2196; tests/run-rows.test.mjs:1121 and
:2593-2610; README.md's step 11. It adds R87. It edits no earlier section: that ruling and the set 1 addendum stay byte
for byte, since gen-data asserts their words. Where this ruling differs from an earlier one, it wins, and the
builder's set 3 addendum names it first in "Which text wins". Change type: logic and netcode; risk tier 1.

- **Verdict: approved with this ruling's changes.** S2 (security) and F1 (netcode) are one real defect, probed on an
  OpenSSH 9.6p1 client, in the netcode and security, so its fix rides along in this fix pass as the review budget says.
  No Critical or High. Two parts of the ask are set right below: its order held a second review round, which the
  budget rules out ("Never a second round"); and its item 8 could pass on a closed port and could not bite the
  ServerAliveCountMax line.

- **R87 (row 2's key read gets a time limit):** "Row 2's fetch config, and PF15 (a)'s with it, gains two lines right
  after `ConnectTimeout 10` and before `ConnectionAttempts 1`: `ServerAliveInterval 15`, then `ServerAliveCountMax 4`,
  each indented two spaces as the config's other lines (R48's pair, as npt-rs's block holds them). Once the two sides
  have exchanged their greetings, ssh then gives up when the server has sent nothing for 60 s, and that attempt ends as
  any other failed attempt does: retried every 30 s inside row 2's 15 minutes, ending in row 2's own text. This
  replaces R81's line 'ConnectTimeout 10 also bounds the key exchange'. Nothing else in R81 changes."
  - **The config, byte for byte:** run.fetch in the JSON block below: R81's run.fetch.config with R87's two lines
    after `  ConnectTimeout 10`, and the ruling R87. The script writes it as R81 says (Write-RunFile, LF, no byte-order
    mark, `<host>` and `<known_hosts>` filled as now).
  - **Why the two lines stay (R81's last reason, corrected):** ConnectTimeout 10 bounds the TCP connection and the
    greeting exchange only, not the key exchange or the login. In OpenSSH 9.5p1 and 9.6p1, sshconnect.c gives it only
    to kex_exchange_identification, although ssh_config(5) says it covers the key exchange too; ssh.c sets the packet
    timeout from ServerAliveInterval times ServerAliveCountMax (here 60 s) between ssh_connect and ssh_login. RS's own
    `LoginGraceTime 20` (rs.yaml:86) still ends a login that a live RS lets stall. Without the two lines, a silent RS
    or a path that drops after the greeting holds Read-HostKeyLine with no end, and the paid machines with it. The old
    ssh-keyscan's `-T` (5 s) bounded the whole exchange, so R81 opened this gap, and R87 closes it.
  - **How sure:** the netcode reviewer's probe on a 9.6p1 client (still waiting at 45 s without the lines; exit 255 at
    60 s with them), and both reviewers' reading of upstream 9.5 and 9.6 source. Not probed on his ssh.exe 9.5p2
    (Microsoft's fork). His (b) hand paste already ran both lines in npt-rs's block on 9.5p2; his next PF15 (a) shows
    that 9.5p2 accepts them in the fetch config, not that the 60 s fires there.
  - **His screen:** a stall now ends in ssh's line "Connection to <RS> port 22 timed out", then the next attempt.
    README step 11 already gives 'Connection timed out' as an example of the lines SSH may print while RS starts, so
    the README does not change and R84's blocks stay as asserted.
  - **Not adopted:** `StdinNull yes` (the security reviewer's follow-up option). No run on his build has used it, and
    what it guards against is a hostile endpoint, which the limits below record.

- **The fetch data, byte for byte.** gen-data asserts it as the embed's whole run.fetch value. It is this section's one
  json block.

```json
{
  "run": {
    "fetch": {
      "config": [
        "Host npt-fetch",
        "  HostName <host>",
        "  Port 22",
        "  User npt",
        "  KexAlgorithms curve25519-sha256",
        "  HostKeyAlgorithms ssh-ed25519",
        "  StrictHostKeyChecking accept-new",
        "  UserKnownHostsFile <known_hosts>",
        "  GlobalKnownHostsFile <known_hosts>",
        "  HashKnownHosts no",
        "  UpdateHostKeys no",
        "  CheckHostIP no",
        "  BatchMode yes",
        "  PubkeyAuthentication no",
        "  PasswordAuthentication no",
        "  KbdInteractiveAuthentication no",
        "  ConnectTimeout 10",
        "  ServerAliveInterval 15",
        "  ServerAliveCountMax 4",
        "  ConnectionAttempts 1"
      ],
      "ruling": "R87"
    }
  }
}
```

- **Limits, recorded (S1 and R87's reach):** each holds on an honest network, and this ruling says so; none is fixed
  in this pull request.
  - S1 (security, Low): read with this ruling, R83's "Why that line is firm" holds on an honest network. ssh writes
    text the server chooses (its key exchange offer, a disconnect reason) to its log at INFO with newlines kept, so
    someone on the network path who relays (a) and forges (b)'s line in such text could make PF15 pass without the
    run's settings being proved. Nothing trusts PF15's pass: row 2's trust rests on his console check alone, and the
    key under npt-rs comes only from it. The security reviewer reads (a) as not forgeable; this ruling does not rule
    on that (see "Not checked here").
  - R87 bounds silence. A hostile endpoint that sends a byte inside every 60 s restarts ssh's wait each time (from
    recall of OpenSSH's packet read loop; not read or run in this review), so an attempt is bounded only on an honest
    network. Ctrl+C and a new start remain the way out; row 2 runs again.
  - S2's hostile case: an endpoint that grants the "none" login sends its error output raw to his console and receives
    his keystrokes through the inherited stdin. It cannot reach row 2's compare or obtain a credential.
  - These are security findings left open, so PR #40 stays needs-mustafa (advisor.md, step 4).

- **F3 (netcode, Low): point 6 gains one line.** After point 6's first sentence (its "those first run on the run day,
  as before.") and before its R86 sentence, the reach statement for his Advisor reads on: "GitHub's SSH server is not
  OpenSSH, so the first OpenSSH server your laptop's ssh.exe meets is RS itself, at row 2." F3's second gap goes to
  the hand-back's and the report's "not proved" list as one line: "Row 2's retries and its 15 minutes are walked by
  run-rows under PowerShell 7.7, not by the replay on his laptop's PowerShell 5.1 (as at 632868c8)." No 97th walk.

- **F2 (netcode, Low): the regeneration.** After the last set, the plan is committed with this ruling and the
  builder's addenda in their final form, and gen-data regenerates at that commit: every source.commit label names it
  (commands.json, d1.json, replay.json, rows.json, DROPPED.md, and the pin at tests/run-rows.test.mjs:1834 moves with
  them). `gen-data --check --plan <that commit's plan>` then says `same` for every output. r1-run.ps1 holds no commit
  id, so the regeneration leaves its bytes, and its SHA-256, unchanged.

- **gen-data, for R87:**
  - It reads this section by its heading and the set 3 addendum by its own. Every assert on "Ruling: R1's first
    attempt, row 2's key read and PF15" and on the set 1 addendum stays as it is, :955-957 and :979-991 included: R81's
    block still equals the ask's proved block.
  - It asserts R87's quoted words byte for byte, and reads from them, in order, the anchor `ConnectTimeout 10`, the
    following line `ConnectionAttempts 1` and the two lines.
  - This section's json block: its keys are exactly `run`; run's exactly `fetch`; fetch's exactly `config` and
    `ruling`; the ruling is "R87".
  - The chain, so the config still traces to the ask's proved block: R87's run.fetch.config deep-equals R81's
    run.fetch.config with `  ServerAliveInterval 15` and `  ServerAliveCountMax 4` inserted right after
    `  ConnectTimeout 10`, nothing else differing; and those two lines equal the two after `  ConnectTimeout 10` in
    R82's npt-rs block (R48's pair as Write-SshConfig writes it; run-rows:1121 holds the same pair).
  - The embed's run.fetch (RUN_DATA.fetch, :1869) is R87's block's run.fetch. R81's record (:2189) keeps R81's block's
    fetch, as history. R87's record joins ruling_u8_changes after the last R1-FIX record: its words, its anchor, its two
    lines and its fetch.
  - The precedence: the builder's set 3 addendum is a new section after this one, headed "R1-FIX set 3: the builder's
    addendum (2026-12-11)". It carries the set 1 addendum's two bullets in the same form, its "Which text wins" being
    "Ruling: R1-FIX's review pass" first, then set 1's list as it stands. gen-data asserts that list and takes its
    precedence from it from then on; a record for set 3's addendum joins after set 1's, which stays.

- **The proof (set 3):**
  - **Test 1 (run-rows, R1-FIX test 1):** its byte-for-byte compare follows the data. Its line list (:2607) gains
    `  ServerAliveInterval 15` and `  ServerAliveCountMax 4`, and it asserts their place: right after
    `  ConnectTimeout 10`, right before `  ConnectionAttempts 1`. RUN.fetch deep-equals R87's record's fetch (in place
    of R81's at :2605), and RUN.fetch.config less the two lines deep-equals R81's record's fetch.config.
  - **Mutants that must bite,** each made in r1-run.ps1's run embed: `  ServerAliveInterval 15` dropped (test 1,
    gen-data's `--check`, item 8's leg B); `  ServerAliveCountMax 4` dropped (test 1, gen-data's `--check`, item 8's
    leg C).
  - **Item 8 of the recorded real-OpenSSH run** (the container's OpenSSH 9.6p1 client, the real functions loaded as for
    items 1 to 7): after item 7, sshd is stopped and a listener takes 127.0.0.1 port 22, the fetch config's own port (if
    port 22 is taken, stop and report). On each connection it sends `SSH-2.0-nptstall` and CR LF, reads and discards
    what comes, never writes again and never closes. Read-HostKeyLine runs with HostName 127.0.0.1, timed from its call
    to its return:
    - Leg A, the head's script: it returns nothing, no earlier than 55 s and no later than 75 s after the call, and
      ssh's "timed out" line is in the record. Under 55 s would mean that something other than the 60 s ended it.
    - Leg B, the first mutant's script: ssh is still running at 90 s, when the probe's own limit ends it; its pid is
      shown alive, then stopped by that pid.
    - Leg C, the second mutant's script: it returns nothing no earlier than 40 s and in under 55 s
      (ServerAliveCountMax's default is 3, so 45 s); `ssh -G` on that config, in the record, shows
      `serveralivecountmax 3`. If it shows another value, the builder stops and reports, and does not move the window.
    - Then the listener is stopped by its pid. Nothing else is touched.
  - **Items 1 to 7 run again at set 3's head,** since the fetch config's bytes changed; again at the final head only if
    r1-run.ps1 changes after set 3.
  - **Every other test that reads run.fetch** (tests/preflight.test.mjs:1403 and :1470, tests/frame.test.mjs:198,
    gen-data's :1874) takes the new lines from the data and keeps its words; a count of ruling_u8_changes' records
    moves by one, named in the hand-back. Then the full tests, `--check` says `same`, the gate passes, the frozen copy
    is clean, the form check passes.
  - **No stand-in test can prove a time limit:** the stand-ins return at once. Item 8 is R87's only proof of behaviour;
    his next PF15 (a) is its only proof on his build, and that only of acceptance.

- **R85 while his Advisor's answer is pending: held, not built.** R85 changes Invoke-Row3, Invoke-Row9 and two remote
  commands on the paid machines, and the one review pass ran on set 1 before R85 existed: built now, nothing would
  review its code but the look, which is not a review pass. README step 9's line stays the required guard.
  - R85 gates neither R87 nor READY. READY names the final head without R85, with r1-run.ps1's SHA-256 there.
  - "Keep" in before set 3's regeneration: R85 is set 4, in its own commit after set 3, with the review that the
    decision entry below names, then the regeneration and the look below.
  - "Keep" after READY: the same set, its review, the regeneration and the look, then a new READY with a new SHA-256,
    so his Advisor's approvals paste comes again at that commit.
  - "Drop": nothing more; the replay stays at 96 walks and the SAMPLE's lines stay today's.

- **The order after this ruling** (the ask's five steps, less its round 2):
  1. The builder's set 3: R87 in gen-data and the data, test 1, the two mutants, the set 3 addendum, the container's
     items 1 to 8 at its head; the full tests, `--check`, the gate.
  2. R85 as set 4, only if "keep" is in by then, with the review its decision entry names.
  3. The final plan commit and the regeneration at it (F2); `--check --plan` on that commit's plan says `same`; the
     tests and the gate again.
  4. The advisor agent's look at the final head. No second review round: the review budget's words are "Never a second
     round", and a Medium's fix gets no reviewer's look (only a High's does); on 12-10, F1's fix went from its ruling
     to the look in the same way. The look covers this delta: R87's two lines and their place in the embed; gen-data's
     new asserts, with the old ones untouched; test 1; both mutants biting, with their output; item 8's three legs with
     their times, and items 1 to 7 again; point 6's line; the limits above in the hand-back; and F2's check, that
     r1-run.ps1's SHA-256 is the same before and after the regeneration commit.
  5. READY, with r1-run.ps1's SHA-256 at the final head.

- **Not checked here:** the advisor agent ran nothing: no ssh, no tests, no gen-data, no gate. ServerAliveCountMax's
  default of 3 is ssh_config(5)'s (leg C's `ssh -G` records it). The byte-trickle limit is from recall. R87 on his
  ssh.exe 9.5p2 beyond acceptance. Whether ssh's accept-new writes the host key before or after it checks the server's
  signature on the key exchange: that decides whether a peer holding only GitHub's public key could make (a) pass,
  since the script ignores ssh's exit status. Nothing trusts PF15's pass either way.

- **Decisions needed:**
  - **R85 (the image check):** should the run script also stop when RS or LG is not Ubuntu 24.04, as a second guard
    beside README step 9's line? Why it matters: a wrong image found only after the run costs a whole run under the
    cap, and no row reliably stops a 26.04 machine. Options: (a) keep: one more set, 97 replay walks, two more
    commands for PF9, and one review of R85's commit alone by the security-auditor and the netcode-architect. That
    review is the advisor agent's reading of the review budget (R85's first review, since the one pass ran before it
    existed), which his Advisor may read otherwise against "Never a second round"; (b) drop: README step 9's line
    stays the only guard. Recommendation: (a), on the merits: a read-only check that can save a whole paid run. Cost
    note: an answer after READY costs a second READY and a second approvals paste, so best before set 3 ends.
- **For Mustafa:**
  1. Through his Advisor: R85, keep or drop, best before set 3 ends.
  2. After READY: his new preflight (PF15 live, now with R87's two lines in the fetch config), and the SAMPLE into the
     chat. PF15 should pass as before.
  3. His Advisor's approvals paste at the new commit.
  4. The rest as the earlier ruling lists it.

## R1-FIX set 3: the builder's addendum (2026-12-11)
The builder of R1-FIX's set 3 (R87), in its worktree's copy of the plan, after "Ruling: R1-FIX's review pass". The ruled
strings stay where the ruling wrote them: the generator reads "Ruling: R1-FIX's review pass" in place, and from this
section only the two bullets below, in the set 1 addendum's form.
- **Which text wins:** "Ruling: R1-FIX's review pass", "Ruling: R1's first attempt, row 2's key read and PF15",
  "Ruling: U8's two reviews", "Ruling: U5's readings", "Ruling: U5's five points", "Ruling: hand-back 3 set 1's two
  readings", "Ruling: R49's five minutes", "Ruling: U4b2's readings", "Ruling: the saved outputs and row 23", "Ruling:
  U4b1's points", "Ruling: U4a's four points", "Ruling: row 10 #2's stdin", "Ruling: x-unexpected", "Ruling: X14-19A"
  and "Ruling: U3m opens", then R8-R20, then R1-R7, then U1, then C1-C12.
- **The generator's precedence** comes from the bullet above from now on.

## Ruling ask: R1-FIX2, row 11, the one-try calls and the rehearsal (2026-12-22)
The coordinator's ask to the advisor agent, after the review he asked for on 2026-12-22 (for-advisor.md's top section)
and his choice (a) "Fix the script, rehearse for free, do the first run, then re-plan the rest around the game's own
network code" (history.md, 2026-12-22 14:42 UTC). READY at 2b7b7a94 is withdrawn. Change type: logic and netcode; risk
tier 1, apart from point 7's workflow file (tier 2). The aim is the smallest change that lets one paid run finish.

- **1. Row 11 can never pass (High).** Its command fetches https://github.com with `curl -6`. github.com has no AAAA
  record (Cloudflare's and Google's DNS, 2026-12-22), so the answer is `000` and row 11 stops the run about 40 minutes
  into paid time. B13 called it "a fact, not a pass check"; revision 3 made it a stop. R1 itself uses IPv4 only.
  - **Who uses the fact:** no pass mark. plan.md:935 says "R1 records one IPv6 fetch from each VM" (INF2-7: whether the
    machine's own firewall rules break IPv6); PROMPT-R1.md:64 took it from there.
  - **Lean:** only the stop goes. The call stays and its answer is one line on his screen; nothing new goes into
    summary.txt, the checker or the SAMPLE. Row 11's stop text goes, and the walk "11: no IPv6" ends as the on-time
    walk does.
  - **To rule beside it:** with github.com the line always reads `000`, so it says nothing about LG. Either the host in
    the command becomes one with an AAAA record (`https://raw.githubusercontent.com`), or row 11 is dropped whole.
  - RS's own copy of the fetch (r1.sh:477, frozen) records `000` whatever RS can do: R1's report must say so.
  - **Row 11 as a class.** It passed every walk because its passing answer was typed in by hand. The ruling asks the
    builder for one table over rows 3 to 24: each walk's passing answer, and where it comes from: real output (which
    run, recorded where) or typed in. Rehearsal (a) in point 7 then covers every typed-in answer that a container can
    produce for real, and names those it cannot.
- **2. One dropped connection ends the day (Medium).** Rows 3 (three calls), 6 (two), 7, 8, 9 (six), 10 #1 and #2 and
  13 #1 try once. Exit 255 is what ssh gives when it cannot connect or log in, or loses the connection. He is away from
  row 4 on, so one Wi-Fi drop costs the run.
  - **Lean:** these calls go through one function that tries again only on exit 255: every 30 s, for at most 5 minutes
    from its first failure (row 21's own figures), then the row's own stop as today. Every other exit status is judged
    at once, as now.
  - **The sends he is away for** (12 #2, 14 #2, 15 #1, 16 #2, 18 #1, 19 #1 and #2) are not in this list and are not
    widened here. The ruling states what an exit 255 does today at each one, before and after the command reached RS,
    and marks each as fixed here or accepted.
  - **Why it is safe:** a new start of the script already sends every one of these again, 7 #1 and 10 #2 included. Rows
    4, 9 #1, 12 to 20's reads and 21's copies already retry. 10 #3 and every detached start stay as they are.
  - Row 8 needs care: a try that saved LG's key and then dropped leaves no new line for the next try to find. Its rule
    must count from before the first try.
  - Row 3's refused login is also 255. He is there then, and waits up to 5 minutes for its stop. Lean: row 3's first
    call gets 1 minute, the rest 5.
- **3. One slip at the two questions ends the day (Medium).** Row 1a stops on anything but a lower-case `y`; row 2 gives
  one try at 8 case-sensitive characters.
  - **Lean, row 1a:** `y` or `Y` goes on, `n` or `N` stops, anything else asks again.
  - **Lean, row 2:** three tries inside the same 15 minutes, with one line after a miss that says to look at the line
    that ends in (ED25519) again. The compare stays exact. Three tries at 46 bits give an attacker nothing.
- **4. Row 3's text names the wrong cause (Medium).** Every failed login reads "The machine at npt-rs's address is not
  RS". With R81's pin, a wrong machine fails the host-key check, also with 255.
  - **Lean:** when row 3's first call still ends in 255, a text of its own: the laptop could not log in to RS; the
    likely causes are the connection or a key other than npt-r1 chosen at Create; delete LG, then RS. An answer other
    than `rs` keeps today's text.
- **5. README steps 12 and 13 disagree on a dropped connection (Low, his steps).** Step 12 says start again; step 13
  says any other last line means delete now.
  - **Lean:** step 13 says first: if the window closed, or the last line is not a stop, do step 12's last point.
- **6. Preflight can test the jump and the copy up to the login, live, for free.** He was told on 2026-12-11 that it
  could not. PF15 gains two parts, by R81's own method: a fresh known_hosts that must then hold GitHub's published line.
  - **(c) the jump:** the fetch config plus a second host that has `ProxyJump npt-fetch`; one ssh call to that host. The
    line can only come from the inner ssh.exe, which the jump starts with the same -F.
  - **(d) the copy:** `scp.exe -F <fetch-config> npt-fetch:x <a file in this start's folder>`. The line can only come
    from the ssh.exe that scp.exe starts.
  - **Seen here** (OpenSSH 9.6p1, a local sshd that refuses every login): both end in exit 255 with the line written.
    With a missing ssh program (scp) or a jump host that cannot be reached, no line is written.
  - No text ssh prints is read, so nothing is captured from its stderr.
- **7. The rehearsal, for free.** What stays unproved on Windows is everything after a login: his key, output and exit
  codes, row 10's stdin through 5.1, the jump, the copy, and a detached start that must return at once.
  - **(a) here, now:** the reviewer's harness, made whole. It proved rows 3, 7, 8, 9, 10 and 21 so far. The real
    script's functions run in pwsh 7.7 against two real sshd processes, as RS and LG, with the real sshd settings,
    sudoers, wrappers, user data and ruleset from the frozen cloud-init files. Its rows are the ones point 1's table
    names. It also cuts the connection once at each retried call.
  - **(b) on Windows:** the same harness on GitHub's `windows-2025` machine, with Ubuntu 24.04 in WSL as RS and LG.
    - **Read on 2026-12-22:** the image lists WSL 1 and WSL 2; standard machines are free for public repositories.
    - **Not verified:** its README names neither Windows PowerShell 5.1 nor an OpenSSH version, and no Linux
      distribution is installed. The job's first step prints both versions and stops if 5.1 or ssh.exe is missing.
      Ubuntu comes from a download checked by its SHA-256, or a third-party action pinned to a full commit; the
      security-auditor reads it either way.
    - It needs one workflow file in `.github/`, so his own yes, asked on 2026-12-22. It runs only on this branch's
      pushes that change the run script or the harness, with `contents: read` and no secret. It leaves the repository
      again when the proof closes.
    - **A limit:** if it does not work within two hours of building, READY goes out without it and says so.
  - His laptop's ssh.exe may still differ from that machine's: the harness records both versions, and point 6 covers
    his own up to the login.
  - **Lean:** (a) before the review; (b) before READY if he says yes. If he says no, READY names what stays unproved.
- **Not in this fix,** each noted for the re-plan after R1: the netcode's own findings (the full snapshot that moves
  entities back in time, the press check that cannot fail, the missing guard against stacked snapshots), and the
  reviewer's Lows on the script (the 45-minute build bound, a space in the clone's path, a code page 65001 mark).
- **Asked:** a ruling on each point, with the exact words of every new text, the data blocks gen-data should assert, the
  tests and mutants, and what may be dropped from this list to keep it small.
- **The order after the ruling:** the builder's one set; the rehearsal (a); one review pass (security-auditor,
  netcode-architect), fixes only for Critical, High and a Medium that is a real defect; (b) if he says yes; the
  regeneration at the final plan commit; the advisor agent's look; READY with the new SHA-256; then his preflight, his
  approvals and the run day.

## Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal (2026-12-22)
The advisor agent's answer to "Ruling ask: R1-FIX2, row 11, the one-try calls and the rehearsal (2026-12-22)". His
choice (a) is in history.md, 2026-12-22 14:42 UTC. Read at d222e4e5: r1-run.ps1, README.md, npt-ctl, r1.sh,
gen-data.mjs, the tests, the reviewer's harness. "Ran" below means run by this agent; everything else is read. It adds
R88 to R94 and wins over every earlier ruling where they differ; the builder's addendum names it first in "Which text
wins". Change type: logic and netcode; risk tier 1. spikes/netcode-proof stays as it is at d17acc97.

- **Verdict (R1-FIX2): approved with this ruling's changes.** The ask is right in its aim and in most of its points.
  Four things in it are overruled:
  - Point 2 leaves out the sends that matter most. One dropped connection there can lose a paid run (R89's table), so
    nine of them join the retry.
  - Point 1 puts row 11's answer on his screen only. He is away then and sends only the results file, so it goes into
    summary.txt.
  - Point 4 gives the login text to row 3's first call only. Exit 255 means no login on any of the three, so all three
    get it.
  - Point 5 fixes step 13 only. Row 3 can now take a minute or more after step 11, so he needs a line that says he can
    go.
  - Added beyond the ask, both small: that line (R91), and a free check of row 10 #2's input line on his own laptop
    (R93 (e)).

- **R88 (row 11 records, never stops):** Row 11 makes its one call, once, and goes on whatever comes back, exit 255
  included. Its stop text leaves run.rows. The host becomes raw.githubusercontent.com, since github.com has no AAAA
  record and would read `000` for ever (the coordinator's DNS reading; this container could not confirm it, and nothing
  depends on it now).
  - **What it keeps:** one line in summary.txt through `$State.Named`: `IPv6 fetch from LG: ` and the code when the
    answer is one line of exactly three digits, else `no answer`. No other text from LG is ever written. Any code but
    `000` means IPv6 works (301 is likely). Ran: the frozen redact-check passes these line forms. check-results has no
    rule on such a line, so it does not change.
  - **For R1's report:** RS's own fetch (r1.sh:477, frozen) still asks github.com, so its `000` says nothing about RS.
    A start that skips LG's rows (R75) writes no line; the report then says "not read".
  - **The typed-in answers:** one file, `spikes/netcode-proof-run/rehearsal/answers.json`: for each reply key of the
    on-time walk (walks.mjs's `base()`) from row 3 on, `rehearsal` (a real run gave an answer that the script passed)
    or `typed` with a reason of a few words. One test fails when a key has no entry. No notes file in git beside it.

- **R89 (one lost connection):** `Invoke-RemoteRetry -State -Key -HostAlias [-Values] [-Options] [-InputText] [-Send]`
  makes every call named in run.retry's `calls`; it throws on a key that is not there. With -Send each try goes through
  Send-Remote (so each try has its own `sent` and `done` lines), else through Invoke-Remote.
  - **The rule:** any status but 255 returns at once and clears the budget. On 255 it waits 30 s and tries again, while
    the next try starts within the budget, counted from the first 255 since the last answered call. Then it returns
    the 255, and the row's own rule applies as today.
  - **The budget** is 300 s, and 60 s for row 3's first call. Its end is held in a new state field, `RetryEnd`, so rows
    6 and 9 on a dead line stop after about 5 minutes in all, not 5 minutes per call. A send that returns 255 clears it
    too, since the run may go on after it.
  - **Printed while it waits:** nothing by the script. ssh's own line shows each failure, as today.
  - **Row 8** keeps its code: its before-list is read once, before the function is called, so a try that saved LG's key
    and then dropped still counts as one new line.
  - **Is a repeat harmless?** Yes, by reading. `npt-ctl peers` rewrites the same set, file and reload. `loadkey` replaces
    one file in one move and refuses a cut or empty line. A new start already sends rows 3 to 10 and 13 #1 again (not
    once the server chain has started: R75). The ask's claim holds.
  - **The later sends, today and from now on:**

    | Send | 255 before RS ran it, today | 255 after RS ran it, today | Now |
    |---|---|---|---|
    | 10 #3 | x10, run lost | passes (10r says once) | retried: it adds the line only when absent |
    | 12 #2, 14 #2 | x12-cnr, x14-cnr, run lost | passes | retried: `set -C` refuses a second start |
    | 13 #2 | row 13's stop, run lost | passes | retried: it writes the same file again |
    | 14s #1, 20 #1, 20m #1, row 21 | retry already | retry already | unchanged |
    | 15 #1 | x15, run lost | passes | retried: a second `mkdir` fails and moves nothing |
    | 15b #1 | x15b, run lost | x15b, run lost | retried: the tar is made again |
    | 16 #2 | x16-call, run lost | passes | retried, with a guard in front: no second chain once a log exists |
    | 18 #1 | x18-call: the bites lost, the rest kept | passes | accepted, one try |
    | 19 #1 | x19-cnr, every result lost | passes | retried, with `set -C; ` put in front |
    | 19 #2 | x-unexpected, every result lost | passes | retried: `set -C` refuses a second start |

  - **Plainly:** nine of these sends could each lose a paid run on one dropped connection. Each window is a second or
    so, right after a good read, so the chance is small; 19 #1 comes after about three hours of paid work.
  - **Two commands gain a prefix** (the block's `command_prefix`), and neither ever refuses a first send:
    - 19 #1 gains `set -C; `: 19r says `none` only when run-collect.out is absent. Without it a second try would start a
      second collect over the first.
    - 16 #2 gains a test that server.chain.log is absent: 16r says `none` only when it is. Without it a chain that
      started and ended inside the retry's minutes would be started again (r1.sh removes `server.ended` first). A
      refused try exits 1, which is an answer; 16r then says `live`, `ended` or `cut`, and row 16 goes on.
  - **18 #1 stays one try:** its gate allows a start until D - 0:30, and bites still running at D - 0:20 mean that
    nothing is collected (x18-limit). A start 5 minutes late could so cost every result; without it only the bites go.
  - **"Never again" now reads:** one send is one or more tries, each but the last ended in 255. The decide table does
    not change. A budget that runs out ends as today, and a later start still never sends it again.
  - **Accepted:** 14 #2 or 16 #2 up to 5 minutes later than its fit gate (r1.sh's own `deadline_ok` still guards each
    block, and each row's limit counts from the last try); two tars at once on 15b #1, as 14s #1
    already allows. Long outages in rows 12, 14, 16 and 19 between sends are covered today: the marker reads retry
    until each row's own limit.

- **R90 (one slip at the two questions):**
  - **Row 1a:** the answer, trimmed: `y` or `Y` goes on; `n` or `N` stops with today's text; anything else prints
    run.lines `1a` and asks again, with no limit.
  - **Row 2:** three tries. After each answer the 15 minutes are checked first: past them, row 2's stop at once. A match
    (today's compare, unchanged) goes on. The first and the second miss print run.lines `2`; the third stops with row
    2's text. The miss line sends his eyes to the console on purpose: the script's own copy is on the same screen.

- **R91 (row 3 when it cannot log in):** any of row 3's three calls that still ends in 255 stops with a new
  run.script_texts entry, `x3-login`. Every other failure keeps today's text; x3-image and the clock texts do not
  change. When row 3 passes, run.lines `3` is printed once, at its end.
  - Why the text points at "the line just above": ssh writes its reason there, and only 'Permission denied (publickey)'
    means a wrong key. A failed host-key check falls under "anything else": the new start reads the key again and asks
    him to compare it again, so nothing is trusted.

- **R92 (his README):** the block's `readme` list, each `from` found once in README.md (ran) and replaced by its `to`,
  white space read as one space. The entry with no `from` is a new bullet, first in step 13. His minutes stay 3, 18
  and 8 (29).
  - The `to` words replace the ones that earlier rulings pinned: step 3's bullet is rows.json's `r84_step3_pf15`, and
    step 11's sentence ends `r70`'s paragraph. gen-data applies the replacement to both, then checks README.md as today.
    Nothing pins the sentences of steps 10, 12 and 13 today (ran: a search of the tests, rows.json, gen-data and the
    plan); one new test holds every change to the block. The map lines stay.
  - The README test counts two questions in the script, so each question stays written once, inside its loop.
  - Step 12 quotes run.lines `3` word for word, and the test compares the two.
  - Step 13's restart is backed by existing walks: "resume: 19 sent before, live then ended" and R75's restart with LG
    deleted both reach Done.
  - Step 3's walk count stays 97: one walk leaves the replay and one comes in (Tests).

- **R93 (preflight: the jump, the copy and the typed line):** three free checks on his own laptop.
  - **The config:** PF15 writes one more file, `pf15-jump-config`: run.fetch.config filled for github.com, then the
    block's `jump_lines`. Both hosts name PF15's fetch known_hosts. The second host's address is a documentation address
    (`<LG>` of PF9's samples), so a call that did not jump could never write GitHub's line.
  - **(c) the jump, (d) the copy:** before each, the fetch known_hosts is deleted. The arguments are the block's `c_args`
    and `d_args`. The exit status is not read (255 or 1 is normal). The part passes when that file then holds exactly
    one line and it is GitHub's published line (pf15.line, `-ceq`). Read-HostKeyLine's reading of the file becomes a
    small function that (a), (c) and (d) share. This rests on the coordinator's probe (OpenSSH 9.6p1, Linux). The
    documentation address and a space in the path were not in it: test 11's recorded run must show both.
  - **A failure** prints PF15's own text once per failing part, with `what`'s `c` or `d`. Both run whatever (a) and (b)
    gave. Nothing ssh prints is read.
  - **(e) row 10 #2's stdin,** in PF9: Invoke-Native sends one sample key line (`ssh-ed25519 ` and the last field of
    pf15.line) to node on its stdin. node must get exactly those bytes and one CR LF or LF. A window in code page 65001
    may put a byte-order mark in front (the reviewer's Low), and loadkey would then refuse the key in paid time. A
    failure prints PF9's text with `<command>` as the block's `stdin_name`.
  - **What this still does not prove on his laptop:** a login with his key, a command's output, the jump after a login,
    and scp writing a file. A space in the clone's path now shows here as a failed (c).

- **R94 (the rehearsal):**
  - **(a) here, before the review.** The reviewer's harness goes to `spikes/netcode-proof-run/rehearsal/`: one shell
    script (root, `unshare -m`), one PowerShell script and a stand-in r1.sh. It takes its work folder as an argument and
    makes its keys at run time. No key, no log and no address but loopback and documentation ones go into git. It is no
    `*.test.mjs` file and no part of CI or the gate. It stops each process it starts by its pid.
  - **What runs for real:** r1-run.ps1's own functions; two sshd with the frozen sshd settings; the frozen sudoers,
    wrappers, npt-ctl, user data and ruleset. The stand-in r1.sh writes small files in the frozen formats. Its `chain)`
    case is cut from the real r1.sh at run time, never retyped. The harness sets what rows 0 to 2 leave behind and a
    fresh boot time, and stands in for ping.exe.
  - **It passes when all of these do, each printed with its result:**
    1. One whole pass, rows 3 to 25 in the script's order, ends in Done, with a results file that check-results accepts.
    2. Row 11 with no IPv6 in the container writes `000` or `no answer`, and the run goes on.
    3. 12 #2, 14 #2, 16 #2, 18 #1 and 19 #1 each return within 10 s while the stand-in still runs, and each read says
       `live`, then `ended`.
    4. A second whole pass in which every call of run.retry is lost once before RS runs it, and a third in which each is
       lost once after RS ran it (an ssh stand-in that returns 255), both end in Done. After the third, each once-only
       start ran once. 19 #2 gets its own short check, after a stand-in collect that was cut.
    5. RS's sshd is stopped for 40 s at row 8: the real ssh gives 255, and row 8 passes on a later try.
    6. A key RS does not know ends in x3-login; another host key on RS also ends in x3-login; LG's sshd down for good
       ends in row 8's text.
  - **It cannot show,** and answers.json says so: Hetzner's own user data and boot times, the real blocks' results and
    lengths, row 17's ping.exe, and anything of Windows.
  - **(b) on Windows** needs Mustafa's own yes, because it adds a file in `.github/`. Nothing in (a), the review or the
    build waits for it. If he says yes, its shape is the ask's, with these limits:
    - The first step prints the versions of Windows PowerShell and ssh.exe and fails if 5.1 or ssh.exe is missing. The
      harness runs under powershell.exe, never pwsh.
    - Pushes of this branch only, and only when the run script, the rehearsal or the workflow file changes. `contents:
      read`, no secret, `persist-credentials: false`, a 60-minute job limit. Every action is pinned to a full commit
      and every download to a SHA-256 written in the file.
    - The repository is public, so the job's log is too: it prints no address but loopback and no key.
    - WSL's kernel on that machine is not verified. If nft does not work there, row 7's ruleset text is taken from (a)'s
      run, and the job says so.
    - The security-auditor reads the workflow file before it is pushed. Two hours of building at most; past them READY
      goes out without it. The file is deleted when the proof closes.
  - **If he says no, or it does not work,** READY names what stays unproved on Windows: a login with a key, output and
    exit codes over ssh, the jump and the copy after a login, and a detached start that returns at once.

- **The data block (R1-FIX2):** gen-data reads it from this section and asserts each string in its place.

```json
{
  "row11": {
    "command_from": "https://github.com", "command_to": "https://raw.githubusercontent.com",
    "stop_gone": "LG cannot reach the internet over IPv6. Delete LG, then RS.",
    "summary": "IPv6 fetch from LG: ", "code": "^[0-9]{3}$", "none": "no answer"
  },
  "retry": {
    "status": 255, "every_s": 30, "budget_s": 300, "first": {"key": "run 3 #1", "budget_s": 60},
    "calls": ["run 3 #1", "run 3 #3", "run 3 #2", "run 6 #1", "run 6 #2", "run 7 #1", "run 8 #1", "run 9 #2", "run 9 #3",
      "run 9 #4", "run 9 #5", "run 9 #6", "run 9 #7", "run 10 #1", "run 10 #2", "run 10 #3", "run 12 #2", "run 13 #1",
      "run 13 #2", "run 14 #2", "run 15 #1", "run 15b #1", "run 16 #2", "run 19 #1", "run 19 #2"],
    "ruling": "R89"
  },
  "command_prefix": {
    "run 16 #2": "[ ! -e /var/lib/npt/results/r1/chain/server.chain.log ] && ",
    "run 19 #1": "set -C; "
  },
  "script_texts": {
    "x3-login": "This laptop could not log in to RS. If the line just above says 'Permission denied (publickey)', RS was not created with the key npt-r1: delete LG, then RS. If it says anything else, check the laptop's internet and start the run again with README step 10's command."
  },
  "lines": {
    "1a": "Type y for yes or n for no.",
    "2": "That does not match. Look at RS's console again, not at this window: take the line that ends in (ED25519) and type the last 8 characters of its long code, capital and small letters as shown. Three tries in all.",
    "3": "RS answers. You can go now; be back by the times of README step 12."
  },
  "preflight": {
    "jump_config": "pf15-jump-config", "copy": "pf15-no-copy",
    "jump_lines": ["Host npt-fetch-lg", "  HostName <LG>", "  ProxyJump npt-fetch", "  User npt",
      "  StrictHostKeyChecking yes", "  UserKnownHostsFile <known_hosts>", "  GlobalKnownHostsFile <known_hosts>",
      "  BatchMode yes", "  PubkeyAuthentication no", "  PasswordAuthentication no", "  KbdInteractiveAuthentication no",
      "  ConnectTimeout 10"],
    "c_args": ["-F", "<jump-config>", "npt-fetch-lg", "exit"],
    "d_args": ["-F", "<jump-config>", "npt-fetch:x", "<copy>"],
    "what": {
      "c": "the jump through a first server did not reach GitHub (a space in the clone folder's path also causes this)",
      "d": "the file copy program did not reach GitHub"
    },
    "stdin_args": ["-e", "process.stdin.on('data',c=>process.stdout.write(c.toString('hex')))"],
    "stdin_name": "the input line of run 10 #2"
  },
  "readme": [
    {"step": "3",
      "from": "- PF15 connects twice to github.com: it reads GitHub's public SSH key, sends no key of yours and logs in to nothing. SSH prints two lines of its own there, both expected: one that starts 'Warning: Permanently added' and one that ends 'Permission denied (publickey).'",
      "to": "- PF15 connects four times to github.com: it reads GitHub's public SSH key, tries the jump and the file copy as far as the login, sends no key of yours and logs in to nothing. SSH prints several lines of its own there, all expected, such as 'Warning: Permanently added', 'Permission denied (publickey).' and 'Connection closed'."},
    {"step": "10",
      "from": "If npt-lg shows that address, type y and press Enter; if not, type n.",
      "to": "If npt-lg shows that address, type y and press Enter; if not, type n. After any other answer it asks again."},
    {"step": "11",
      "from": "If they differ from the script's last two groups, the script stops and trusts nothing.",
      "to": "Always type what the console shows, never what this window shows. If they differ from the script's last two groups, it asks again, three tries in all within the 15 minutes; then it stops and trusts nothing."},
    {"step": "12",
      "from": "- After step 11 you can go: nothing more needs you until you are back. Leave the window open.",
      "to": "- When the screen says 'RS answers. You can go now; be back by the times of README step 12.', you can go: nothing more needs you until you are back. The line comes a few seconds after step 11, or a minute or two later on a poor connection. Leave the window open."},
    {"step": "13", "place": "first bullet", "from": "",
      "to": "- **Look at the window first.** Before you delete anything, start the run again as in step 12's last point if the window closed or the laptop restarted before the end, or if the last line says that something on RS could not be read or that a copied file does not match: RS may still hold the results. Do this once, and only while step 12's times allow it."},
    {"step": "13",
      "from": "- Any other last line means the run stopped:",
      "to": "- Any other last line, after that check, means the run stopped:"}
  ]
}
```

- **Tests (R1-FIX2):** added or changed; the builder reports the counts before and after.
  1. Every key of run.retry's `calls`, one 255 and then its own answer, ends as on time does: called twice, 30 s waited,
     the same stdin and options on both tries, and for a send two `sent` and two `done` lines.
  2. 8 #1 always 255: 11 calls, then row 8's text. 3 #1 always 255: 3 calls, then x3-login. 9 #2 to #7 all 255: 16 calls
     in all, then row 9's second text.
  3. Exits 1 and 2 are never retried (rows 7 and 10). Two outages of 4 minutes, at rows 6 and 8, end in Done.
  4. 12 #2 at 255 until its budget ends, then 12r `live` and `ended`, then 13 #1 at 255 once: Done.
  5. Row 8: the first try saves LG's line and gives 255, the second gives 0: it passes.
  6. A source rule: no listed key is passed to Invoke-Remote or Send-Remote outside the function.
  7. In a real bash: 19 #1's second start leaves run-collect.out's bytes as they were; 16 #2 with a server.chain.log there
     (and `server.ended` there too) exits 1 and runs nothing; without one it reaches r1.sh as today.
  8. Row 1a: ` Y ` goes on, `N` stops, an empty line and `yes` ask again. Row 2: two misses and a match go on; three
     misses stop; an answer after the 15 minutes stops with no further question.
  9. Row 3: each call at 255 gives x3-login; `lg`, exit 1 and no boot time give today's text; line `3` once, at the end.
  10. Row 11: `301`, `000`, exit 28, exit 255, two lines and a line of text all go on, with the right summary line.
  11. PF9's (e): the plain line passes; a byte-order mark in front fails. PF15's (c) and (d): files, arguments, order, a
      delete before each, and each failing alone with its own words. One recorded run against a real local sshd here,
      as R83's was, with and without a space in the path.
  12. README: every `to` in its step, no `from` left, step 12's quote equal to run.lines `3`; answers.json complete.
- **Walks and tests that must change (R1-FIX2):**
  - "11: no IPv6" ends in Done and leaves the replay table; a new walk "3: no login" (3 #1 at 255) joins it: 97 stay.
  - "3: btime unread" and "3: RS's version unread" now end in x3-login.
  - "2: the last two groups differ", "2: a letter's case changed" and "2: only the last group typed" type their wrong
    answer three times. The first of them also types one empty answer at row 1a first and declares lines `1a` and `2`
    as printed, so both run on his 5.1. "on time" declares line `3`.
  - `RUN_ROW_IDS` and frame.test's row list lose "11". The two preflight mutants made from row 11's `'200'` line are made
    from row 9's `'lg'` line instead.
- **Mutants (R1-FIX2), each caught by a named test:** any non-zero exit retried; each failure starting a new budget; the
  budget not cleared by an answer; not cleared after a send; row 8's before-list read inside the loop; the stdin missing
  on the second try; either prefix missing (19 #1, 16 #2); row 11's stop back; raw text from row 11 in the summary; `yes` taken
  as yes; row 2 without its time check; a fourth try; row 3's old text on a 255; x3-login on `lg`; the known_hosts not
  deleted before (c), and before (d); (c) or (d) judged by its exit status.

- **The order (R1-FIX2):**
  1. The builder's one set, with the addendum's two precedence bullets, and rehearsal (a). Both before the review.
  2. One review pass, both at once, on the diff and on (a)'s printed result. netcode-architect: R89's table against
     r1.sh and npt-ctl, the once-only starts, the budgets. security-auditor: the retry of sends, R91's text, PF15's new
     calls, the rehearsal's folder, and the workflow file if there is one. Fixes: Critical, High, and a Medium that is a
     real defect. No second round.
  3. (b), only on his yes. Then the regeneration at the final plan commit, the gate and the tests.
  4. The advisor agent's look: `gen-data --check` says `same`; every string of the block is in its place; the 25 calls
     and nothing else go through the function; rehearsal (a)'s result is for that very script (it prints its SHA-256);
     answers.json names every typed answer; the frozen folder is unchanged; the mutants bit.
  5. READY with the new SHA-256, naming what stays unproved; then his preflight, his approvals and the run day.
- **Dropped to keep it small (R1-FIX2):** a retry for 18 #1 and for row 11; a screen line for row 11; a separate table in
  a notes file; README map lines; any change to the decide table; the 45-minute build bound.
- **What stays open for the paid run (R1-FIX2):**
  - The build's length on Hetzner has never been measured against the 45-minute bound (rows 4 and 9). A slow build stops
    the run about 45 minutes in.
  - A connection lost for more than 5 minutes exactly at a send, or during rows 6 to 10, still ends the run. One lost at
    18 #1 costs the bites.
  - The real r1.sh blocks and Hetzner's user data have never run through this script.
  - Without (b), everything after a login on Windows is first tried on paid machines.
- **What needs Mustafa (R1-FIX2):** the workflow file of R94 (b), already asked; and money: this ruling spends none, and
  a second paid try after a stop needs a new cap in his words. Nothing else here changes a rule, CI, the gate or a kit
  file. His steps change in small ways he should hear of: he waits for one line before he leaves (step 12), and he may
  start the run again before he deletes (step 13). Stop and ask him if the build turns out to need money, a rule, CI,
  gate or kit change, or a change in the frozen folder.

## R1-FIX2: the builder's brief (2026-12-22)
- **What:** build "Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal (2026-12-22)" (R88 to R93, and R94 (a))
  as one set, in the worktree the main session made: /home/user/Shamble-Frontlines/.gate/r1fix2. Never write the main
  folder. R94 (b), the Windows job, is not built now: it waits for Mustafa's yes.
- **Order inside the set:** the generator and the data first (`gen-data.mjs`, then its outputs), then r1-run.ps1's
  hand-written part, then the README, then the tests and walks, then the rehearsal. Save notes after each.
- **The addendum:** a new last section of the worktree's plan, "R1-FIX2: the builder's addendum (2026-12-22)", with the
  two precedence bullets in the generator's form ("Which text wins", naming this ruling first, then the set 3 or later
  addendum's list as it stands). No earlier section changes.
- **Proof:** the ruling's tests 1 to 12, its changed walks and its mutants, each mutant with the test that caught it;
  every `*.test.mjs` file passes with `node --test --test-concurrency=1` (counts before and after); `gen-data.mjs
  --check` says `same` for all seven outputs; pwsh's parser finds no error in r1-run.ps1, which stays ASCII, LF, no BOM;
  `node tools/gate.mjs --no-smoke` passes; the frozen folder is clean (`git diff --stat
  d17acc97da3af789dce9dca7742add5a6d30ae80 -- spikes/netcode-proof` and `git status --short -- spikes/netcode-proof`
  print nothing); rehearsal (a)'s six checks pass, with the script's SHA-256 in its printed result.
- **At the end,** in the worktree's `.checkpoints/netcode-proof-test/r1fix2/`: `r1fix2.sha256` (sha256sum lines,
  worktree-relative, for every changed or new file), `r1fix2-report.md` (what was built, where each ruled string sits,
  the counts, the mutants, the misses) and `rehearsal-result.txt` (rehearsal (a)'s printed result). Then report back.
  Never commit.
- **Rules:**
  - Plain commands: no environment-variable prefix, no `$'...'` quoting, no git option before the subcommand; git and
    gh start their own command. No `git checkout`, no `git restore`.
  - The full path of every file written in a shell command, never a variable or a wildcard in it; one written file per
    shell command. Change a file with the Edit or Write tool, never with sed -i.
  - A refused command means stop and report, never another route.
  - Every process started is stopped by its own pid. The rehearsal runs inside `unshare -m` and leaves the container's
    own files as they are.
  - No web. Never Mustafa's Windows user name or home address anywhere. No key, log or real address in git.
  - Keep notes in `r1fix2-builder.md` in the worktree's notes folder, so a fresh builder can go on after a cut.
  - A misfit blocks only when it changes a remote command, a stop rule or one of his steps; batch every other reading in
    the report.

## R1-FIX2: the brief's second part, two builders and four sets (2026-12-22)
After the advisor tool's read. Where it differs from the brief above, this part wins.
- **Two builders at once, on files that never overlap:**
  - **Builder A, the rehearsal,** in /home/user/Shamble-Frontlines/.gate/r1fix2-rehearsal: only
    `spikes/netcode-proof-run/rehearsal/` and its own notes.
  - **Builder B, the script,** in /home/user/Shamble-Frontlines/.gate/r1fix2: everything else. The test that
    answers.json is complete is B's; the file is A's.
- **Four sets, each handed back, integrated and pushed before its builder goes on:**
  1. **A1, the whole pass first:** rows 3 to 25 on the script as it is at this commit, with row 11's answer the only
     one put in by hand. Rows 12 to 20 and 22 to 25 have never run against anything real. Whatever it finds goes into one
     addition to the ruling before set B2 is built.
  2. **B1:** the generator, the data, r1-run.ps1 and the README.
  3. **B2:** the tests, the walks and the mutants.
  4. **A2:** rehearsal (a)'s checks 1 to 6 on B's script.
- **The stand-in r1.sh must not repeat row 11's fault** (an answer typed by the builder, then judged as real):
  - The real r1.sh runs wherever the container can run it, with its wrappers stood in for, as
    `spikes/netcode-proof/ops/tests/r1sh.test.mjs` already does; the fixtures of `tests/fixtures/trial-sequence` came from
    such a run.
  - Where it cannot, each output line comes from r1.sh's own printf or echo line, cut from the file at run time.
  - What is left is `typed` in answers.json, with its reason.
- **The addendum's precedence:** "Which text wins" names "Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal"
  first, then the list of "## R1-FIX set 3: the builder's addendum (2026-12-11)" as it stands.
- **Checked by the coordinator:** r1.sh, npt-ctl, npt-userdata and npt-lib.sh hold no `exit 255`, `exit -1` or
  `return 255`, so a 255 on a retried call is ssh's own.
- **For the review (security-auditor):** x3-login's text says to start again with no limit while both machines cost
  money. Should it say "once", as README step 13 does?

## R1-FIX2: the builder's addendum (2026-12-22)
The builder of R1-FIX2's set B1, in its worktree's copy of the plan, after "Ruling: R1-FIX2, row 11, the one-try calls
and the rehearsal (2026-12-22)" and its briefs. The ruled strings stay where the ruling wrote them: the generator reads
that ruling's data block in place, and from this section only the two bullets below, in the set 3 addendum's form.
- **Which text wins:** "Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal", "Ruling: R1-FIX's review pass",
  "Ruling: R1's first attempt, row 2's key read and PF15", "Ruling: U8's two reviews", "Ruling: U5's readings",
  "Ruling: U5's five points", "Ruling: hand-back 3 set 1's two readings", "Ruling: R49's five minutes", "Ruling:
  U4b2's readings", "Ruling: the saved outputs and row 23", "Ruling: U4b1's points", "Ruling: U4a's four points",
  "Ruling: row 10 #2's stdin", "Ruling: x-unexpected", "Ruling: X14-19A" and "Ruling: U3m opens", then R8-R20, then
  R1-R7, then U1, then C1-C12.
- **The generator's precedence** comes from the bullet above from now on.

## Ruling ask: R1-FIX2's review pass (2026-12-22)
The one review pass read 818d87ac (r1-run.ps1 5e9a0023…4d368e): netcode-architect and security-auditor. No Critical, no
High. Two Medium findings, each checked again in the code by the coordinator; both are real defects, so both are fixed.
Notes: for-advisor.md's entry of this review.
- **Finding 1, Medium (netcode): rows 13 and 15b start their five minutes before the send.** `$deadline` is set at
  r1-run.ps1:1546 (row 13, before the send at :1564) and :1807 (row 15b, before the sends at :1810 and :1823). Rows 10,
  12, 14 and 15 count from after the send, and reads.limits says so ("B": "this start's send"). Since R89 a send may use
  up all five minutes, so the read after it gets one try; one lost read then stops a healthy paid run (x13, x14-cnr). The
  reviewer ran three walks that stop today and end in Done with the fix. This overrules the coordinator's own reading of
  12-22 ("the code stays as it is"), which test 4's comment records.
  - **Proposed (R95):** `$deadline = (Get-RunClock).AddMinutes(5)` again right after each of the three sends. The limit
    set before the first read stays, for a start that finds the step already sent. Gates 14a and 16a still check the time.
- **Finding 2, Medium (security): row 23 passes when the privacy check never ran.** Invoke-Row23 (:2392) reads only the
  exit status. The frozen redact-check.mjs does nothing, with exit 0 and no output, when its folder is reached through a
  junction or a link (node resolves import.meta.url, not argv[1]). Row 22 reads the last line, but the short and early
  paths skip it. Preflight does not cover it: PF14 copies the walk's own State, whose Paths.Frozen is the replay's copy
  (:3001, :3323), so his `.gate\npt-run` copy is never run before the day. The reviewer showed it: with that folder a
  link, PF14 passed and rows 23 and 24 made an archive that held a planted address.
  - **Proposed (R96), two parts:** (a) row 23 passes only on exit 0 and a last line that matches
    `^redact-check: [1-9]\d* item\(s\) checked, 0 finding\(s\)$`, else its own text; (b) PF14's State gets a copy of the
    walk's Paths in which only `Frozen` is replaced by `$Pf.Paths.Frozen`, so the SAMPLE runs the run's own frozen copy.
    The reviewer's shorter form (`$st.Paths = $Pf.Paths`) also swaps the paths of the journal (:1410), the run folder
    (:1427) and the known_hosts delete (:2485); the ruling says whether the narrow form is enough. No text changes.
- **Lows, for a yes or no each** (his LEAN RULES: fixes only for Critical, High and real-defect Medium):
  - L1: x3-login says "start the run again" with no limit; README step 13 says once. README step 12's times bound the
    money. Pick: leave, unless the ruling touches that text anyway.
  - L2: answers.json marks `npt-lg sudo -n -l` as `rehearsal`, but the harness made that user, so there was no cloud-init
    rule to take away. Pick: fix (one line in rehearse.ps1's table), because the file says what was proved and is made
    again anyway.
  - L3: rehearse.sh's inner words `first-boot` and `inside`, run by hand as root on a real machine, would replace its SSH
    host keys and `systemctl`; without `unshare -m` it changes the host's mounts. Pick: fix with the reviewer's two guards
    (refuse without /opt/rehearsal/laptop.pub; refuse in PID 1's mount namespace), because the repository is public and
    the file is run again anyway.
  - L4: past T0 + 45, row 9's read of LG's build log gets one try, so a 5-minute outage at row 8 and one more lost read
    stop a healthy LG as "build failed". Before R89 that outage stopped the run already. Pick: leave, record it.
- **What the ruling must settle:**
  1. R95 and R96 as proposed, or changed.
  2. Each Low, yes or no.
  3. The tests and mutants: at least one test and one mutant for each of R95's three places and each part of R96, what
     moves in test 4, and whether any of the 97 replay walks changes. Two are asked for by name: R95's mutant is caught by
     the walk in which 13 #2 ran on RS while all 11 tries came back 255, then one lost read; and R96 (a) is tried on the
     smallest results folder a run can end with (a stop at row 4), which must count at least one item, so that `[1-9]\d*`
     never turns an early stop into no results file.
  4. What is run again on the new script: my pick is the whole test set, and the whole rehearsal (all ten cases, about 75
     minutes, free and unattended), because check 4 loses 13 #2 and 15b #1, the sends R95 changes, and four of the ten
     cases ran on da9903b1 only. The full-length pass now running on 5e9a0023 is not repeated. The reviewer's
     planted-address case becomes a test.
  5. The precedence bullet, so that this plan needs no later edit: the data is then made at this plan's final commit, and
     the script's SHA-256 moves once, not twice.
- **Still pending:** the full-length pass on 5e9a0023 (started 18:57 UTC). Its result is read before the builder starts,
  and a fault it finds goes into this same ruling. Until it ends, nothing in the worktree .gate/r1fix2-rehearsal's
  spikes/netcode-proof-run is edited: the pass still reads from it.

## Ruling: R1-FIX2's review pass (2026-12-22)
The advisor agent's answer to "Ruling ask: R1-FIX2's review pass (2026-12-22)". Read at 6006add8 (r1-run.ps1
5e9a0023). "Ran" means run by this agent on a scratch copy: the script's real functions in pwsh 7 on Linux, on the
tests' fake clock. It adds R95 to R97 and wins over every earlier ruling where they differ. Change type: logic and
netcode; risk tier 1. spikes/netcode-proof stays as it is at d17acc97.

- **Verdict (the review pass): approved with changes.** Both Mediums are real: each fault was seen on 5e9a0023, and
  each fix ends it (ran). What this ruling changes against the ask:
  - R95: in row 15b the first line moves instead of being doubled.
  - R96 (a): an unread results folder is an error no row handles, not row 23's own text. That text says "A finding in
    the results", which would be false when nothing was read.
  - L4 is fixed (R97), and is a Medium from here on: it has finding 1's shape, one lost read that stops a healthy run
    with a false text, and it needs no outage. The ask leaves it by the LEAN RULES of 28 November. SMALL-FIX of 7
    December (main's DECISIONS.md: his Advisor's words, his yes) asks for the same: "a real defect of at most 15 changed
    lines is fixed in the one fix pass, whatever its severity". R97 changes 11.
  - L3's two guards go in two places, because one of them would stop the harness itself.

- **R95 (rows 13 and 15b count from after the send):** the five minutes of the read start when the send is over, as in
  rows 10, 12, 14 and 15 and as reads.limits says ("this start's send").
  - **Row 13:** add this line right after `$null = Invoke-RemoteRetry ... 'run 13 #2' ... -Send` (:1564). The line at
    :1546 stays, for a start that finds the step already sent.
    ```powershell
      $deadline = (Get-RunClock).AddMinutes(5)
    ```
  - **Row 15b, first send:** move the line at :1807 to right after :1810 (`if ($c.Context -ceq 'A') { $sent = ... }`).
    It then counts from the send, or from now when there was none.
  - **Row 15b, second send:** add the same line right after `$sent = Invoke-RemoteRetry ... -Send` (:1823).
  - Nothing else in the two rows changes. Gates 14a and 16a still check the time.

- **R96 (nothing leaves unchecked):** row 23 passes only when the checker says that it checked at least one item, and
  PF14 runs the run's own frozen copy.
  - **(a) Row 23** (Invoke-Row23): the line at :2392 stays. Add right after it:
    ```powershell
      $ls = @($r.Lines)
      $last = ''
      if ($ls.Count -gt 0) { $last = [string]$ls[$ls.Count - 1] }
      if ($last -cnotmatch '^redact-check: [1-9]\d* item\(s\) checked, 0 finding\(s\)$') {
        throw 'redact-check exited 0 without its closing line: the results were not checked.'
      }
    ```
    He then sees x-unexpected's text ("Send no file from the run folder") and "Last step: 23", which README step 13
    already covers. Exit 1 keeps row 23's text. Row 22 stays as it is: an empty s14 folder has 0 items and may pass.
  - **(b) PF14** (Invoke-PreflightPF14): add right after `$st = $from.PSObject.Copy()` (:3323):
    ```powershell
      $st.Paths = $from.Paths.PSObject.Copy()
      $st.Paths.Frozen = $Pf.Paths.Frozen
    ```
    The narrow form is enough: of Paths, rows 22 to 24 read only `Frozen`. The journal, the run folder and the
    known_hosts file stay the replay's. PF14 and row 23 then give node the same path (both from Get-RunPaths), so a
    checker that would stay silent on the day fails PF14 first, with PF14's own text, free.

- **R97 (a lost read at the build's limit):** in rows 4 and 9, a read of the build log that is lost (exit 255) at or
  past T0 + 0:45 is tried again every 30 s, for 5 minutes at most. An answer that is not `build done` ends the wait at
  once, as today.
  - **Why:** the fault is wider than L4 says. No outage is needed. When RS's build is first seen at the last poll, one
    lost read of LG's log stops a healthy run with "LG's build failed"; one lost read at row 4's own last poll does the
    same with RS (ran). It is the fault R89 fixed everywhere else, and one place mends both rows.
  - **Wait-BuildDone** (:1171): add `$late = $null` before the loop, and put these in place of its last two lines (:1179
    and :1180):
    ```powershell
      $now = Get-RunClock
      if ($now -lt $Deadline) { Wait-RunUntil -Deadline $Deadline -Seconds $Every; continue }
      # R97: at the limit a lost read (255) is tried again every 30 s, for 5 minutes at most.
      if ($null -eq $late) { $late = $now.AddMinutes(5) }
      if ($r.Status -ne 255 -or $now.AddSeconds(30) -gt $late) {
        return [pscustomobject]@{ Done = $false; Lines = $r.Lines }
      }
      Wait-RunSeconds -Seconds 30
    ```
  - **The price:** a machine that is really gone at that moment stops the run 5 minutes later than today.

- **The comments above the functions:** one sentence each for row 13, row 15b, row 23, PF14 and Wait-BuildDone, with the
  ruling's id. No text he reads changes, in the script or in README.md.

- **The Lows:**
  - L1, no. Not a defect: a laptop whose internet needs two tries should get them, he is still at the screen at row 3,
    and step 12's times bound the money. This closes it as a security finding.
  - L2, yes. In rehearse.ps1's `$Ours`, after the ` id -nG$` line:
    ```powershell
      @(' sudo -n -l$', 'the user npt was made by the harness, so there was no cloud-init sudo rule to take away'),
    ```
    The new rehearsal writes answers.json again: 34 `rehearsal` and 31 typed, not 35 and 30.
  - L3, yes, in rehearse.sh. `first-boot` and `inside` run in the made machine's own first mount namespace, so the
    namespace guard may not cover them. Before the `case ${1:-} in` block:
    ```bash
      case ${1:-} in
        first-boot | inside)
          [ -e "$KIT/laptop.pub" ] || { echo "$1: only inside a machine that this script made" >&2; exit 2; } ;;
      esac
    ```
    On "this side", between the usage check and `W=$(mkdir ...)`:
    ```bash
      [ "$(readlink /proc/self/ns/mnt)" != "$(readlink /proc/1/ns/mnt)" ] \
        || { echo 'run it as: unshare -m bash rehearse.sh <work folder> ...' >&2; exit 2; }
    ```
  - L4, yes: R97, as a Medium.

- **Tests (the review pass),** on from test 12. Tests 13, 14 and 16 are walks in run-rows.test.mjs, run apart
  (`runWalkList`), so WALKS stays as it is; test 15 is in preflight.test.mjs.
  - **Test 4 changes:** its walk "13 #2 back after 5 minutes, then 13r lost" ends in Done with 3 calls of run 13r #1
    (today a stop with 2). Its title's last sentence and the comment about the coordinator's reading go; R95 replaces
    them. Its other three walks stay.
  - **13 (R95):** four walks. (a) 13 #2 ran on RS while all 11 tries came back 255, then one lost 13r: Done. (b) 15b #1
    back at try 11, then one lost 14r: Done. (c) from "resume: 15b sent before, moved": the second send back at try 11,
    then one lost 14r: Done. (d) 13 #2 back at try 11, then 13r lost for good: x13 after 12 calls of 13r
    (one before the send, 11 after it).
  - **14 (R96 (a)):** x-unexpected, "Last step: 23" and no results file for: exit 0 with no output; exit 0 with
    `redact-check: 0 item(s) checked, 0 finding(s)`; and the real checker behind a link (`.gate/npt-run` a link to the
    real folder) with a planted address. With a real folder that address gives row 23's own text. The smallest
    folders keep their results file: "4: not done by T0 + 45" (2 files at row 23) and "9: not done by T0 + 45" (1).
  - **15 (R96 (b)):** `.gate/npt-run` a link, the on-time walk only: PF12 passes, PF14 fails with its own text, and no
    SAMPLE is left. With a real folder PF14 passes, as its tests show today.
  - **16 (R97):** four walks with RS's build first seen at the poll at T0 + 45. LG's first read lost once: Done. RS's
    poll at T0 + 45 itself lost once: Done. LG's reads lost for good: row 9's first text after 11 reads. RS's poll
    there lost once, then answered without `build done`: row 4's text at that answer.
  - **Mutants:** R95's line gone in row 13 (13 a), in row 15b's first place (13 b), in its second (13 c); row 23's new
    test gone (14); `[1-9]\d*` made `\d+` (14); PF14's `Frozen` line gone (15); R97's `$late` lines gone, so that the
    first lost read stops (16); R97's `$r.Status -ne 255` gone (16).
  - **Ran by this agent:** the walks of tests 13, 14 and 16 end as written here, and every mutant named above is
    caught, PF14's by a small script of the reviewer's instead of test 15. The builder writes the tests and runs them.
  - **The replay:** none of its 97 walks changes, and no data they carry. Ran: all 322 walks of WALKS on 5e9a0023 and on
    the ruled script are equal in every field (the zip's own bytes aside). If one moves in the builder's run, that comes
    back to the advisor agent before the data is made.

- **Which text wins:** "Ruling: R1-FIX2's review pass", "Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal",
  "Ruling: R1-FIX's review pass", "Ruling: R1's first attempt, row 2's key read and PF15", "Ruling: U8's two reviews",
  "Ruling: U5's readings", "Ruling: U5's five points", "Ruling: hand-back 3 set 1's two readings", "Ruling: R49's five
  minutes", "Ruling: U4b2's readings", "Ruling: the saved outputs and row 23", "Ruling: U4b1's points", "Ruling: U4a's
  four points", "Ruling: row 10 #2's stdin", "Ruling: x-unexpected", "Ruling: X14-19A" and "Ruling: U3m opens", then
  R8-R20, then R1-R7, then U1, then C1-C12.
- **The generator's precedence** comes from the bullet above from now on.
- **How the generator reads it:** from this section, in place. No builder's addendum follows it.
  - gen-data.mjs gets one more section, headed as this one, and asserts the two bullets above as it does R1-FIX2's: this
    ruling's name, then R1-FIX2's list as it stands. commands.json's `precedence` comes from here. The addendum's own
    two bullets stay as written and stay asserted.
  - ruling_u8_changes gets four records after R93's: the precedence, R95, R96 and R97, each with its words read from its
    bullet here. The test that keeps drive paths out of those records (R61) takes in R95 to R97 too.
  - run-rows.test.mjs's two pins move: the precedence it starts with, and the plan's commit.
  - Cells stay as written, and R95 to R97 win over them: runs 4 and 9's limit "T0 + 0:45", run 23's "exit 0".
  - **No data block:** no embedded text and no data field changes. In the data files only the precedence, the four
    records, the section hashes and the commit move. The script's generated block stays byte for byte, so its SHA-256
    moves by the hand-written lines alone. Ran, on a copy of the plan with this section: the generator changed as above
    reads it, and `--check` says `same` seven times.

- **The order (the review pass):**
  1. Done: the full-length pass on 5e9a0023 ended clean (rows 3 to 25 passed in 49.0 minutes, r1.sh's own lengths,
     check-results PASS). It changes nothing here, and .gate/r1fix2-rehearsal may be edited again.
  2. This section is appended and committed: the plan's final commit. The data is made at it.
  3. One builder, one set: the script, the generator, the tests, the rehearsal's two files, then
     `gen-data --commit <that commit>`.
  4. The whole rehearsal on the final script, all ten cases (about 75 minutes, free): it loses 13 #2 and 15b #1, and it
     runs row 23's new check on the real checker every time. Then answers.json is committed.
  5. The advisor agent's look at the final head. No new review: SMALL-FIX. Then READY.
- **Run again (the review pass):** all test files (`node --test --test-concurrency=1`), the parser check (ASCII, LF, no
  byte-order mark), `gen-data --check` (`same` seven times), `node tools/gate.mjs --no-smoke`, the frozen folder clean
  against d17acc97, and step 4's rehearsal. The full-length pass is not run again: these changes touch no wait that a
  healthy run makes.
- **READY names:** the new SHA-256; the diff of r1-run.ps1 from 818d87ac, holding only the lines above and their
  comments; the test counts before and after; each mutant with the test that caught it; the ten cases'
  result with the SHA it ran on; the full-length result, and that it ran on 5e9a0023; answers.json's counts; the gate,
  `--check` and the frozen folder.

- **Not proved (the review pass):**
  - R95 and R97 on a real connection: walks only. The rehearsal loses each call once, and no read right after it.
  - R96 on Windows: a link was tried on Linux, not a junction or any other way the checker can stay silent there. PF14
    tries his own folder before the day.
  - L3's second guard refusing in the first mount namespace: read, not run. The rehearsal shows that it lets a right
    start through.
  - The build's real length against 45 minutes, S14's own length (its data is made by formula in the rehearsal), and
    everything after a login on Windows, as before.
- **What needs Mustafa (the review pass):** nothing new. No money, no step or text of his, no rule, CI, gate or kit
  file. His open question about the Windows workflow file stands as it is.
