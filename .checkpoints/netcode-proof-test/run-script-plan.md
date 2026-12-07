# The R1 run script: plan (NETCODE-SIMPLIFY (b))

Status: inventory done (2026-12-07), the input to the plan; read-only research, nothing here is decided, and the plan
itself (its picks, the script's steps in order, the re-timed day) is not written yet. The binding decision is
Mustafa's NETCODE-SIMPLIFY (b), word for word in `history.md` at "## Decision: Mustafa, 2026-12-07 19:41 UTC" (:9453).

Sources: the frozen run copy at d17acc97da3af789dce9dca7742add5a6d30ae80 (read with `git show <commit>:<path>`;
paths below are relative to `spikes/netcode-proof/`, cited `<file>:<line>` at that commit), and this branch's
`.checkpoints/netcode-proof-test/` files (cited by name and line).

Note on a path: the run plan lives at `ops/runs/R1.md`, not `ops/R1.md`.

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
