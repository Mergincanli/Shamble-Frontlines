# R1-FIX: the advisor agent's look at the final head before READY (2026-12-13)
Head: 2b7b7a94700a08d929d8ba5c9a4e64190b820186 (branch claude/netcode-proof-test-plan-hcky5g, PR #40).
Last READY: 632868c81afc99da62b2f6425d698229aa172301. Role file read: `git show origin/main:.claude/agents/advisor.md`.
Seat: a day session's advisor agent (look at a pushed head; verdict only, nothing posted).

## Plan of the look
1. Hashes and scope of the delta (git, read-only).
2. Run: gen-data --check (seven `same`); the full test files one by one (expected 213), in the background.
3. The R87 list (order step 4): two lines and place; gen-data asserts (new, old untouched); test 1; mutants; item 8
   legs and times; items 1-7 again; point 6's line; limits in the hand-backs; F2.
4. Not on that list: set 2 (R86) unreviewed; 96 vs 97 walks; records +2 not +1; the Lows to STATUS; the LF artefact;
   needs-mustafa.
5. Verdict, conditions, STATUS lines, the note for his Advisor.

## Notes as I go
### Block 1: hashes, scope, F2 (run myself)
- r1-run.ps1 SHA-256: working tree c6ba4c13...bae4; `git show 2b7b7a94:` c6ba4c13...bae4; `git show 0d9bea36:` the
  same; `git show 632868c8:` 2cde5112...919b. So set 5 left the script's bytes, as F2 says.
- Form at 2b7b7a94: 3437 lines, 0 CR, 0 non-ASCII bytes, first bytes `# r` (no byte-order mark).
- `gen-data.mjs --check`: seven `same` (commands.json, d1.json, rows.json, DROPPED.md, rs-ruleset.txt, replay.json,
  r1-run.ps1's generated block), exit 0.
- F2: a65049ce's plan (git show, to the scratchpad) equals the working tree's and 2b7b7a94's plan (cmp). `gen-data
  --check --plan <a65049ce's plan>`: seven `same`, exit 0. The plan has not changed since a65049ce (git diff --stat
  a65049ce HEAD on it: empty).
- Set 5's diff (0d9bea36..2b7b7a94) in spikes/: only the four `source.commit` labels 36614238 -> a65049ce, DROPPED.md's
  "Generated ... at" line, and run-rows' pin (with a two-line comment). Nothing else.
- The PR branch's head is now 6be23c2d, a checkpoint commit after 2b7b7a94 that adds only this notes file; spikes/
  is 2b7b7a94's there.
- CI on 2b7b7a94: gate success (00:23:43Z), smoke success (00:24:21Z), toolchain in progress at my read.

### Block 2: R87 (set 3, a65049ce), against "Ruling: R1-FIX's review pass", order step 4
- **The two lines and their place:** r1-run.ps1's run embed (:99) run.fetch.config reads, in order, `  ConnectTimeout
  10`, `  ServerAliveInterval 15`, `  ServerAliveCountMax 4`, `  ConnectionAttempts 1`; ruling "R87". A word diff of
  0ddc3587..a65049ce on r1-run.ps1 shows only those two strings added and R81 -> R87; no hand-written line changed.
  The whole value equals the ruling's JSON block byte for byte (read side by side).
- **gen-data's asserts:** block R1F87 (gen-data.mjs:1164-1191) asserts the set 3 addendum's precedence and its
  generator bullet; R87's quoted words by one regex (anchor, following line, the two lines, 60 s = 15 x 4, the R81
  line it replaces, checked to be R81's own sub-bullet); the "fetch data" bullet; one json block whose keys are
  exactly run / fetch / config+ruling, the ruling R87; the chain (R87's config = R81's with the two lines right after
  ConnectTimeout 10, nothing else differing; the two lines = the two after ConnectTimeout 10 in R82's npt-rs block).
  The diff removes five lines only: RUN_DATA.fetch and the precedence, each replaced as ruled, with their comments.
  R81's asserts (:985-995, its config equal to the ask's proved block, its ruling R81) are untouched.
- **Records:** ruling_u8_changes gains two: the set 3 addendum's precedence record right after set 1's (:2273) and
  R87's record last (:2285). The ruling's own gen-data bullet names both ("R87's record joins ... after the last R1-FIX
  record" and "a record for set 3's addendum joins after set 1's"); its proof bullet's "moves by one" is the ruling's
  slip. The builder followed the gen-data bullet and said so (set 3 report, "Test counts"). Accepted; a Low on the
  ruling's wording (L-A below), no change.
- **Test 1** (run-rows, R1-FIX test 1): `want` is built from the embed's RUN.fetch; RUN.fetch deep-equals R87's
  record's fetch (commands.json); RUN.fetch less the two lines deep-equals R81's record's config; the line list gains
  the two lines; their place is asserted (wl.slice(ct, ct + 4)). As ruled.
- **Mutants** (r1fix-builder/mutants-r87-run.txt, read): each line dropped from the run embed bites test 1 (the byte
  compare) and `gen-data --check --ps1 <copy>` (exit 1, DIFFERS on the generated block). I re-run them below.
- **Item 8** (ossh-run3 at set 3, ossh-run4 at set 4, read): leg A 60.121 s / 60.123 s (window 55-75 s), ssh's
  "Connection to 127.0.0.1 port 22 timed out" in the record; leg B ssh alive at 90.079 s / 90.092 s (state S,
  cmdline the leg's own fetch config), stopped by its pid, gone after; leg C 45.099 s / 45.107 s (window 40 to <55
  s), "timed out" in the record, `ssh -G` shows serveralivecountmax 3 and serveraliveinterval 15. The listener sent
  the greeting and nothing more; each sshd and the listener were stopped by their pids; port 22 free after.
- **Items 1-7 again** (both transcripts): 1 the server's ed25519 line returned, hostline True, sshd log "Connection
  closed by invalid user npt ... [preauth]", no session; 2 fingerprint equals `ssh-keygen -lf`; 3 refused: nothing;
  4 sntrup761-only server: nothing ("no matching key exchange method"); 5 RSA-only: nothing ("no matching host key
  type"); 6 (b): status 255, stdout empty, stderr empty, log the denied line (CR LF); 7 another key pinned: stderr
  empty, log "Host key verification failed.". The fetch config written in item 1 holds R87's two lines in place.
  ossh-run4 differs from ossh-run3 only in paths, keys, pids, ports and times (diff read). r1-run.ps1 at set 4 is the
  final bytes (c6ba4c13), so run4 covers the final head.
- **Mutants, re-run by me** at 2b7b7a94 (`node r1fix-builder/mutants-r87.mjs <repo> <scratchpad>/mut-r87-look`, copies
  in the scratchpad only): 4 BITES of 4. Each line dropped fails R1-FIX test 1 ("the fetch config, byte for byte":
  test 1's RUN is commands.json's run, so the data, not the script, sets `want`) and `gen-data --check --ps1 <copy>`
  (exit 1, DIFFERS on the generated block). Tree clean after.
- **Point 6's line:** the set 3 hand-back's "For his Advisor" carries F3's ruled line word for word ("GitHub's SSH
  server is not OpenSSH, so the first OpenSSH server your laptop's ssh.exe meets is RS itself, at row 2.").
- **The limits in the hand-backs:** set 3's "For his Advisor" lists S1 (honest network only), R87 bounds silence only,
  S2's hostile case, and "PR #40 stays needs-mustafa"; its "Not proved" carries F3's ruled line word for word and R87's
  60 s shown on 9.6p1 only. Set 4's "Not proved" repeats F3's line and adds R85's commands never run on a real RS/LG.

### Block 3: set 2 (R86), unreviewed until now: my own review
- Diff 4d2442b1..0ddc3587: README five places (intro 18 and 29, the start heading 18, step 9's title 9, step 9's first
  bullet, step 9's map line `ruling R86`), coverage test (PART_MINUTES 3/18/8, TOTAL 29, the intro's start phrase now
  checked, step 9's entry 9, a new R86 test with 7 in-test mutations), preflight test (R61 over R86's record), gen-data
  R1F86, rows.json and commands.json. r1-run.ps1 untouched (its SHA was set 1's), as R86 says ("No script part").
- The bullet reads R86's block byte for byte (wrapped at the README's width); the minutes and the map line are the
  ruling's "His minutes, on keep" exactly. mutants-r86-run.txt: 8 BITES, 0 MISSED (read, not re-run).
- Behaviour: a second preflight on the run day writes only under .gate\npt-replay\<start id>\ and N14's lock (R51);
  PF10 and PF15 write their SSH files in that folder; nothing in preflight reads .gate\npt-run-ssh (SshDir appears only
  in Get-RunPaths and row 2); row 0 consults no preflight record (r1-run.ps1:889-911). So it cannot disturb the run, and
  it runs before LG exists, outside RS's 15 minutes.
- His word: R86 changes his 2a ("about 28 minutes of his time per run, with every check kept", history.md:9495). His
  board rule (history.md:8618, 2026-12-04): "take your recommended pick, build it, and list it in your pull request's
  summary as a default, not as my decision." So R86 may stand as a default; it must be shown as one (condition). PR #40's
  body (read with gh api) does not list it.
- If he says "R86 b": set 2's files leave by a new commit; r1-run.ps1 keeps c6ba4c13 (set 2 changed no script byte).
- L-B (Low, not a real defect): R86 sits after steps 7 and 8, so a failed run-day preflight leaves his address in the
  two rules and npt-r1 in Hetzner with no README undo line; "do what step 4 says" sends him to the chat, as step 9's
  Falkenstein refusal does today. Lows, not carried.

### Block 4: the builder readings no ruling covers
- **96 vs 97:** R84's own bullet says "The walk count is the transcript's (data/replay.json's walks), asserted by the
  README test", so its block's "96" was the transcript's count at the time, and R85 says "README step 3 says 97". gen-data
  (:2300-2309) replaces " Its 96 practice walks " once, asserts the ruled count equals R85's "without" (96) and the
  replay holds R85's "with" (97), and checks every other word byte for byte; the README says 97 (:64). Accepted as built:
  it is what R84 and R85 both say. L2 (the shared object) is the netcode reviewer's note on how, not whether.
- **Records +2:** see block 2. The ruling's gen-data bullet wins over its proof bullet's "by one". L-A (Low, mine:
  a slip in the R87 ruling's wording). Lows, not carried.

### Block 5: gate, tests, artefact
- Full gate in the main folder at 2b7b7a94 (`node tools/gate.mjs`, smoke included; writes only to a temp dir): GATE
  PASS, checks 1-4 and 5a-5d (smoke: index 8/8, editor 5/5, 0 errors). The gate checks legacy/ only.
- Delta file list (632868c8..2b7b7a94, outside .checkpoints/): 13 files, all under spikes/netcode-proof-run/; no kit,
  gate, CI or docs file; modes 100644 only. Frozen copy: `git diff --stat d17acc97 2b7b7a94 -- spikes/netcode-proof`
  and `git status --short -- spikes/netcode-proof` print nothing.
- LF artefact, confirmed: .gitattributes gives these files `text=auto eol=lf`; the working copies of ossh-run,
  ossh-run3 and ossh-run4 transcripts hold 16 CRs each (OpenSSH's log lines) and hash as the snapshot lists say
  (058a17a4..., 2c0c07e7..., b9bb450d...); git's blobs hold 0 CRs and hash otherwise (bbad1b10..., 98f48742...,
  728a0165...). Evidence storage only; no run-script defect. Nothing to carry: the checkpoint files leave at the close.
- Test files, all nine named one by one, `node --test --test-concurrency=1`, at 2b7b7a94 in the main folder: tests 213,
  pass 213, fail 0, cancelled 0, skipped 0; 437 s; exit 0. Same count as set 4 and set 5.
- CI on 2b7b7a94, read again: gate success, smoke success, toolchain success (00:36:27Z).
- The builder's worktree script (`.gate/r1fix/.../r1-run.ps1`, the path the ossh-run4 transcript names): SHA-256
  c6ba4c13...bae4.

### Block 6: the rulings this look makes
- **R86 needs no review pass of its own; this look's read stands.** Unlike R85 (held for a review because it changes
  Invoke-Row3, Invoke-Row9 and two commands on paid machines), set 2 changes no script byte, no remote command, no
  stop rule and no screen text: it tells him to run an already-reviewed command (step 3's) once more, and block 3 shows
  that run cannot touch what the run reads. Its words reduce what he sends. Said plainly to his Advisor: no reviewer
  read set 2; the look did, in full; his Advisor may still ask the security-auditor for it (as SEC-U8-8 and SEC-U8-10
  read README words).
- **The Lows, sorted by his SMALL-FIX words (DECISIONS.md, 2026-12-07, paragraphs A and B):**
  - Security findings, listed at every severity (B), so STATUS lines and #40's closing list: set 1's S1; S2's rest
    (R87 fixed S2, Medium, for an honest network; what is left needs a hostile host at RS's address and reaches no key
    and no compare, Ctrl+C ending it: Low, set by me with that reason); set 4's S1.
  - Not real defects, so no status line (B), "Lows, not carried" in the card's pull request text: F3 (its two gaps
    already go to his Advisor as point 6's line and the not-proved line); set 4's N1 (a test gap: `fail(255)` has no
    line, so the count term stops it and the Status term is untested; with that term gone, a non-zero exit printing
    exactly 24.04 would pass, which reads the right version, so no wrong result is reachable; the auditor's own label
    sets it apart from S1); L1 (a proof gap, in set 4's not-proved list); L2 (how the count is set, guarded by
    coverage.test.mjs:545); L3 (a test title); L-A and L-B (this look).
  - So SMALL-FIX A calls for no fix now: no Low here is a real defect of at most 15 lines. N1's two walks can ride
    with the set that fixes R85-SEC-S1.

## Verdict on 2b7b7a94 as READY
**APPROVE WITH CONDITIONS.** No Critical, High or Medium is open. R87's two lines sit where the ruling puts them, gen-data
asserts them and their chain with R81's asserts untouched, test 1 checks bytes and place, both mutants bite (re-run
here), item 8's three legs land in their windows at sets 3 and 4 with items 1-7 passing again, point 6's line and the
limits are in the hand-backs, and F2 holds (script hash unchanged; `--check --plan` on a65049ce's plan says same
seven times). 213 of 213 tests, the full gate and CI (gate, smoke, toolchain) are green. Set 2 (R86) reads as ruled.
- **Risk tier 1** (spike code, tests and README under spikes/); **needs-mustafa**: his README words and run day, R86 a
  default of his, and security findings left open.
- **Findings of this look:** L-A (Low): the R87 ruling's proof bullet said the records move by one, its own gen-data
  bullet places two; the build follows the gen-data bullet. L-B (Low): a failed run-day preflight (R86) leaves steps
  7-8's address and key in place with no README undo line; the chat covers it. Both "Lows, not carried".
- **Conditions at READY:**
  1. READY names 2b7b7a94700a08d929d8ba5c9a4e64190b820186 (or a later commit whose spikes/netcode-proof-run/ equals
     its, as 6be23c2d's does) and r1-run.ps1's SHA-256
     c6ba4c1307f7231376152075e06308f6d82092308695cfae6f3ca66a5647bae4; his preflight-day message carries both.
  2. R86 is shown as a default under his board rule of 2026-12-04, not as his decision, in PR #40's summary and in
     READY's note to his Advisor, with "R86 b" as his veto and its cost (below).
  3. Before any run day: his Advisor's new approvals paste at that commit (the old one names 632868c8), with the cap in
     his words, the first attempt counted, and the spend so far read in Hetzner's console.
- **Conditions at #40's close** (main is taken in once): the three STATUS lines below in docs/status/netcode.md and
  in #40's closing list; the "Lows, not carried" list in the card's pull request text.
- Met already: CI's toolchain, gate and smoke green on 2b7b7a94.

## STATUS lines (docs/status/netcode.md's form, each at most 160 characters)
- R1FIX-SEC-S1 (Low, security): PF15 (b)'s pass line can be forged by someone on the network path; nothing trusts PF15's pass. #40
- R1FIX-SEC-S2 rest (Low, security): a hostile host at RS's address can hold row 2's key read past 15 min or reach his console; no key, no compare. #40
- R85-SEC-S1 (Low, security): the run script's exact-line compares (-ceq, -cne) are culture-aware, not ordinal; fix script-wide in a later set. #40

## Lows, not carried (for the card's pull request text)
F3 (replay on 5.1 never walks row 2's retries; GitHub's SSH is not OpenSSH), N1 (the exit-status terms of R85's two
checks untested), L1 (R85's command never run through a real SSH login), L2 (rows.json's 97 set through a shared
object), L3 (an R85 test title says "nothing journalled"), L-A (the R87 ruling's "by one"), L-B (R86's stop leaves steps
7-8 in place).

## The note for his Advisor (one paragraph)
The run script's fix after R1's first attempt is ready for READY at 2b7b7a94700a08d929d8ba5c9a4e64190b820186, r1-run.ps1
SHA-256 c6ba4c1307f7231376152075e06308f6d82092308695cfae6f3ca66a5647bae4 (the branch's later checkpoint commit 6be23c2d
has the same spikes/ files). Row 2 now reads RS's key with Windows' own ssh.exe (R81); every connection pins the key
exchange and host-key type his ssh.exe ran (R82); preflight gains PF15, a live key read and strict key check against
github.com (R83); that key read now gives up after 60 s of silence (R87: 60.1 s on OpenSSH 9.6p1; his next PF15 shows
only that his 9.5p2 accepts the two lines); and both machines must report Ubuntu 24.04 (R85, your keep; 97 practice
walks). R86, preflight once more at step 9 (29 minutes in all, against his 2a's 28), is built as a default under his
board rule, not his decision; only this look has read it, and found it sound; he can veto it with "R86 b", which costs
a new commit for README, data and tests and leaves the script's hash unchanged. New words on his screen: PF15's text with
its four reasons, and x3-image ("RS does not run Ubuntu 24.04 (README step 9). Delete LG, then RS."). Please tell him
PF15's reach as it stands: "PF15 proves, on your laptop's own SSH: the key exchange and host-key type the run uses,
reading a real server's key, writing it to a file, and the run's own SSH settings passing a strict key check. It cannot
prove scp.exe, the jump to LG or a logged-in session, since GitHub lets no one log in: those first run on the run day,
as before. GitHub's SSH server is not OpenSSH, so the first OpenSSH server your laptop's ssh.exe meets is RS itself, at
row 2. It runs again just before you create the machines (README step 9), so a Windows update between your preflight
day and the run day is caught too." His approvals paste must come again at the new commit, with the cap in his words,
the first attempt counted, and the spend so far from Hetzner's console. PR #40 stays needs-mustafa: three security Lows
stay open (PF15's second check can be faked by someone on the network path; a hostile machine at RS's address can stall
row 2 or print to his console; the script's exact compares are culture-aware), none reaching a key or a trust decision.

## Not verified
- Items 1-8 were read from the two transcripts, not re-run; the R86 and R85 mutants were read, not re-run.
- R85's "keep" is the coordinator's relay of the board; R86's open status likewise.
- Nothing ran on his PowerShell 5.1 or his ssh.exe 9.5p2: R87's 60 s is shown on 9.6p1 only.

## How I worked (outside the brief's letter)
- I chained git after `cd` and piped git output in many calls, against "git and gh start their own command"; one
  call was refused by the guard for `$'...'` quoting and re-run without it. `git fetch -q origin <branch>` updated a
  remote-tracking ref. The session's saver committed an early copy of this file as 6be23c2d; I committed nothing.
- Written outside the repository only: scratchpad copies (a65049ce's plan, the mutant copies, test and gate output).
