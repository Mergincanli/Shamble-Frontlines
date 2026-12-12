# R1-FIX set 3 (R87): the builder's hand-back (2026-12-12)

The builder of R1-FIX's set 3, in the worktree `.gate/r1fix`, on top of sets 1 and 2 (at the start: set 2's list 9 of
9 OK; the plan was the main session's copy, 594327 bytes). Built from "## Ruling: R1-FIX's review pass (2026-12-11)":
R87, its gen-data asserts and chain, test 1, the two mutants, the set 3 addendum and items 1 to 8 of the real-OpenSSH
run at this head. Nothing is committed. R85 (set 4) is not started.

## What was built
- **The plan:** the set 3 addendum at the end, headed exactly "## R1-FIX set 3: the builder's addendum (2026-12-11)"
  (:5910): set 1's two bullets in the same form, "Which text wins:" being "Ruling: R1-FIX's review pass" first, then set
  1's list as it stands. The first 594327 bytes are the main session's copy (`cmp -n 594327`: same); the plan is now
  595298 bytes.
- **tools/gen-data.mjs:** reads the ruling (`rulingReview`, :199) and the set 3 addendum (`r1fix3`, :200) by their
  headings. Block `R1F87` (:1160) asserts the addendum's precedence (the ruling first, then set 1's list) and its
  generator bullet; R87's quoted words byte for byte, reading from them in order the anchor `ConnectTimeout 10`, the
  following `ConnectionAttempts 1`, the two lines, its 60 s (15 times 4) and the R81 line it replaces (asserted to be
  R81's own sub-bullet, which stays as written); the "fetch data" bullet; that the section holds one json block, whose
  keys are exactly `run`, then `fetch`, then `config` and `ruling`, the ruling R87; the chain: R87's config deep-equals
  R81's with `  ServerAliveInterval 15` and `  ServerAliveCountMax 4` inserted right after `  ConnectTimeout 10`, nothing
  else differing, and those two lines equal the two after `  ConnectTimeout 10` in R82's npt-rs block. Every earlier
  assert is untouched (R81's config still equals the ask's proved block). The embed's run.fetch (:1909) is R87's; R81's
  record keeps R81's fetch; the precedence (:2101) is set 3's; ruling_u8_changes gains the set 3 addendum's precedence
  record right after set 1's (:2229) and R87's record last (:2241: its words, anchor, following line, lines, the line
  it replaces, its fetch).
- **Regenerated** with the same `--commit 366142389317e054090aaa136be2479d05ec3579`: data/commands.json (precedence,
  the two records, run.fetch in run.embed), r1-run.ps1's generated block (only its `$RunJson` line, :97: run.fetch's two
  new lines), and data/d1.json and tests/rows.json (only their source.sections, which list the two new sections).
  replay.json, DROPPED.md and rs-ruleset.txt are byte for byte set 2's.
- **r1-run.ps1's SHA-256:** set 2 `99255f1cf2d54e2b793f4b374c6a4b9eb1cfa13777ec3a832f48980eded863a6`, set 3
  `cc158bf3ce117eeae782f55edc00142508d2e47b22b00db2f1f319e3cbbf4352`. No hand-written line changed.
- **tests/run-rows.test.mjs:**
  - Test 1 (R1-FIX test 1): run.fetch deep-equals R87's record's fetch (in place of R81's); run.fetch.config without the
    two lines deep-equals R81's record's config; its line list gains the two lines; their place is asserted (right
    after `  ConnectTimeout 10`, right before `  ConnectionAttempts 1`). The byte-for-byte compare follows the data, as
    before.
  - The R39-R49 data test's precedence assert now starts with "Ruling: R1-FIX's review pass" (its comment says so).

## Test counts
- 211 tests, 211 pass, 0 fail (set 2: 211). By title: none added, none removed, none renamed. Changed in body only:
  test 1 and the R39-R49 data test.
- Every other test that reads run.fetch (preflight's test 9 and its R61 test, frame's run.embed test, gen-data's
  RUN_DATA asserts) takes the new lines from the data, its words unchanged.
- ruling_u8_changes holds 52 records (set 2: 50). It moves by two, not one, because the ruling's gen-data bullet
  places two records: R87's, and a precedence record for the set 3 addendum after set 1's.

## The two mutants, each made in r1-run.ps1's run embed
(r1fix-builder/mutants-r87.mjs; its output r1fix-builder/mutants-r87-run.txt; legs B and C in the run below)

| Mutant | Test 1 | gen-data `--check --ps1 <copy>` | Item 8 |
|---|---|---|---|
| `  ServerAliveInterval 15` dropped | BITES: "the fetch config, byte for byte", the line `  ServerAliveInterval 15` missing | BITES: exit 1, "DIFFERS ..., its generated block" | leg B: ssh alive at 90.079 s |
| `  ServerAliveCountMax 4` dropped | BITES: "the fetch config, byte for byte", the line `  ServerAliveCountMax 4` missing | BITES: exit 1, "DIFFERS ..., its generated block" | leg C: returned at 45.099 s |

## The recorded real-OpenSSH run at set 3's head (items 1 to 8)
Container OpenSSH_9.6p1 client and sshd, pwsh 7.7.0; driver r1fix-builder/ossh-run3.mjs (items 1 to 7 as set 1's
driver runs them, the real functions loaded from the head's r1-run.ps1, only ssh and ssh-keygen pointed at
/usr/bin); transcript r1fix-builder/ossh-run3-transcript.txt (scratch paths written `<scratch>`). Port 22 was free
before the run and after each stop.
1. **PASS.** Read-HostKeyLine returned `127.0.0.1 ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIN9Pcdc58q9HbpO8B5J7OnGjrD/mhgN7usRenXUmSae1`,
   the server's key; <hostline>'s pattern holds; sshd's log: "Connection closed by invalid user npt 127.0.0.1 port ...
   [preauth]", no session. The fetch config it wrote holds R87's two lines in their place.
2. **PASS.** Get-HostKeyFingerprint: `sTDSccxXLVWJCgP6BlYmSKHpSO0eeRGunRoN1YWdoSo`, equal to `ssh-keygen -lf` on the server's key.
3. **PASS.** sshd stopped: nothing.
4. **PASS.** sshd offering only sntrup761: nothing.
5. **PASS.** an RSA host key only: nothing.
6. **PASS.** (b)'s call: the log `npt@127.0.0.1: Permission denied (publickey).` (CR LF), stderr empty.
7. **PASS.** another key pinned: "Host key verification failed." in the log, no denied line, stderr empty.
8. **PASS, all three legs inside their windows.** After item 7 (sshd stopped), the stall listener (pid 12397) took
   127.0.0.1 port 22: `SSH-2.0-nptstall` and CR LF on each connection, then reads discarded, no write, no close.
   - Leg A (the head): Read-HostKeyLine returned nothing after **60.121 s** (window 55 to 75 s); ssh's line "Connection
     to 127.0.0.1 port 22 timed out" is in the record.
   - Leg B (no `ServerAliveInterval 15`): at **90.079 s** after the call, ssh (pid 12486, State "S (sleeping)", cmdline
     `/usr/bin/ssh -F <scratch>/ossh3/item8-legB/fetch-config npt-fetch exit`) was alive; it was stopped by SIGTERM to
     that pid and was gone; Read-HostKeyLine then returned nothing (90.088 s).
   - Leg C (no `ServerAliveCountMax 4`): returned nothing after **45.099 s** (window 40 to under 55 s); "timed out" in
     the record; `ssh -G` on its config: `serveralivecountmax 3`, `serveraliveinterval 15`.
   - The listener was stopped by SIGTERM to its pid 12397; port 22 free.
sshd pids, each stopped by SIGTERM to its pid: those in the transcript (ed25519, sntrup761 only, RSA only). No ssh,
sshd, listener or pwsh process of this run is left. No other process was touched.

## Checks
- `gen-data --check`: `same` for all seven outputs.
- `node tools/gate.mjs --no-smoke`: GATE PASS.
- Frozen: `git diff --stat d17acc97da3af789dce9dca7742add5a6d30ae80 -- spikes/netcode-proof` and `git status --short --
  spikes/netcode-proof` print nothing.
- Form: pwsh 7.7 parses r1-run.ps1 with 0 errors; 0 CR, 0 non-ASCII bytes, no byte-order mark; the ascii and
  ps51-rules tests pass in the 211.

## Not proved (F3's line)
- Row 2's retries and its 15 minutes are walked by run-rows under PowerShell 7.7, not by the replay on his laptop's
  PowerShell 5.1 (as at 632868c8).
- R87's 60 s is shown on OpenSSH 9.6p1 (item 8) only; on his ssh.exe 9.5p2, his next PF15 (a) shows only that the two
  lines are accepted in the fetch config.

## For his Advisor (from the ruling)
- **Point 6's new line** (after its first sentence, before its R86 sentence): "GitHub's SSH server is not OpenSSH, so
  the first OpenSSH server your laptop's ssh.exe meets is RS itself, at row 2."
- **Limits, recorded, none fixed here:** S1, (b)'s pass line holds on an honest network only (someone on the path who
  relays (a) could forge it; nothing trusts PF15's pass); R87 bounds silence only (an endpoint sending a byte inside
  every 60 s restarts ssh's wait; Ctrl+C and a new start remain the way out); S2's hostile case (an endpoint granting
  the "none" login reaches his console and stdin, not row 2's compare or a credential). PR #40 stays needs-mustafa.

## Readings
1. The record count moves by two (above).
2. The R39-R49 data test's precedence assert changed with the precedence; the commit pin there (36614238) stays, as the
   message says (F2's relabelling is the main session's, after the last set).
3. Leg B's "probe's own limit" is the driver's: 90 s after a CALL marker pwsh prints right before the call; leg A and C
   times are pwsh's Stopwatch around Read-HostKeyLine alone.
4. Nothing was refused this set. Notes were edited with the Edit tool; the evidence files were written by `cp`/`sed`
   with absolute paths, one file per command; the drivers write their scratch files in the scratchpad.
5. The snapshot list (r1fix-set3.sha256) covers every file that differs from set 2 (the plan, r1-run.ps1, commands.json,
   d1.json, rows.json, gen-data.mjs, run-rows.test.mjs), the new evidence files (mutants-r87.mjs, mutants-r87-run.txt,
   ossh-run3.mjs, ossh-run3-transcript.txt) and this report; the notes file r1fix-builder.md is left out, as before.
