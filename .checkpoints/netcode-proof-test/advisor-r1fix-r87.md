# Advisor agent: ruling on "Ruling ask: the review pass of R1-FIX (2026-12-11)" (draft notes)

## Status
- [x] read main's advisor.md; the ask (plan :5666-5708); security final findings (S1 Low, S2 Medium); netcode F1-F3
- [x] read R81's bullet and sub-bullets (plan :5182-5216), the JSON block (:5307-5331), the proof set (:5532-5586),
      point 6 (:5484-5491), R85 (:5450-5465), For his Advisor / For Mustafa (:5588-5604), the set-1 addendum (:5654-5664)
- [x] read gen-data.mjs :60-137 (readLines, lineOf, section, jsonBlock, bullet), :448-458 (deepBullet), :945-1005,
      :1868-1874, :2187-2196; tests by grep (run-rows :1121, :2593-2610; preflight :1403, :1470; frame :198);
      README.md step 11 (:180-184)
- [x] verdict and findings
- [x] the ruling section text (below the marker; append from this file, not from a message, so leading spaces hold)

## Verdict and findings (for the return)
- Verdict: APPROVE with the ruling's changes (R87). No Critical, no High.
- Medium, S2 = F1 (security, netcode): row 2's key read has no client time limit after the greeting. Real, probed on
  9.6p1. Fixed in this fix pass by R87 (a Medium real defect in the netcode and security rides along: review budget).
- Medium (the ask): its order's step 2, "Round 2 of the reviews", contradicts Mustafa's review budget ("Never a second
  round"; only a High's fix gets its finder's look). Set right: no round 2; the look covers the delta.
- Medium (the ask): item 8 as drafted could not hold as evidence. The fetch config fixes `Port 22`, so a listener on
  another port leaves Read-HostKeyLine meeting a closed port 22 and "returns nothing within 75 s" passes vacuously; no
  lower bound; and ServerAliveCountMax defaults to 3 (ssh_config(5)), so dropping that line still ends at 45 s: the
  drafted control leg proves only the Interval line. Set right: listener on port 22, a 55-75 s window, three legs.
  Caught at the plan stage, no evidence yet produced, hence Medium, not High.
- Low (the ask's gen-data lean): its premise was off, as the netcode reviewer said. Since the old ruling stays byte for
  byte, :991's assert holds untouched; what moves is the data's source (RUN_DATA.fetch :1869, the records, run-rows
  :2605) plus a new splice assert on R87's block. Ruled as "the ask's block plus R87's lines", through the chain.
- Low S1 (security): recorded as a limit, "on an honest network", in the new section. Left open = PR stays needs-mustafa.
- Low F2 (netcode): regeneration at the commit holding the final plan; r1-run.ps1's SHA-256 unchanged by it.
- Low F3 (netcode): point 6 gains the line; the replay gap goes to the "not proved" list; no 97th walk.
- Low (new, limit): R87 bounds silence, not a hostile byte-trickle (from recall of packet.c; not read or run).
- Low (new, limit): R87's 60 s not probed on his ssh.exe 9.5p2; PF15 (a) proves acceptance only.

## Not checked by me
- I ran nothing: no ssh, no tests, no gen-data, no gate. ServerAliveCountMax's default 3 is from ssh_config(5) as I know
  it (item 8 leg C records `ssh -G`). The trickle limit is from recall of OpenSSH's packet read loop. Whether
  accept-new writes before the signature check (decides whether (a) is forgeable): not ruled; S1's limit rests on
  "nothing trusts PF15's pass". R85's review is labelled as my reading of the budget, inside its decision entry.

===== THE RULING SECTION: APPEND FROM THE NEXT LINE TO THE END OF THIS FILE, AS IS =====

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
