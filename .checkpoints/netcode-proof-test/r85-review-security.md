# R1-FIX set 4 (R85, the image check): security-auditor review (2026-12-12)

Diff: a65049ce86c710d84a026130dddd6c87c2ff571a..0d9bea3656d4a56632b44a8abc02f1ae3ac252e4 (branch
claude/netcode-proof-test-plan-hcky5g). Ruling: run-script-plan.md:5450-5467 (R85). One review, this commit only.

## Plan
1. Q1: the remote command and its parsing (Invoke-Row3, Invoke-Row9, Invoke-Remote, Invoke-Native); reach of RS/LG
   text to his screen, summary.txt, the results archive; the exact-line compare; lg-checks.txt's path.
2. Q2: placement (before btime, nothing journalled for the read) and what a stop there leaves.
3. Q3: PF9 and 5.1 argument passing of the two new commands.
4. Q4: anything else (README, gen-data, tests, evidence).

## Notes (as I go)
- Pinned: HEAD d1752102 is a [skip ci] checkpoint commit after 0d9bea36; `git diff --stat 0d9bea36 --
  spikes/netcode-proof-run spikes/netcode-proof/ops/cloud-init` and `git status --short -- spikes/netcode-proof-run`
  print nothing. `git show 0d9bea36:spikes/netcode-proof-run/r1-run.ps1 | sha256sum` = c6ba4c1307f7...a5647bae4 =
  the working tree's = the report's set 4 SHA-256 = r1fix-set4.sha256:2. Every file:line below is 0d9bea36's.
- Read: ruling :5450-5467; r1-run.ps1 diff (87 lines: Commands :56/:68, Invoke-Row3 :1052-1094, Invoke-Row9
  :1257-1288, embedded JSON :99/:103); Invoke-Native :209-227, Invoke-Remote :231-245, Stop-RunStep :541-547,
  Get-RowText :560-575, Format-RemoteCommand :605-619, Save-RunOutput :771-776, Lock-RunStart :844-852, Invoke-Row2
  :1013-1043, Invoke-Row5 :1134-1147, Complete-EarlyStop :2510-2530, Complete-RunStop :2537-2561, Invoke-RunMode
  :3375-3402. Strict mode on (:16), EAP Stop (:17).
- Embedded run data (:99): image = {"version":"24.04","rs":"run 3 #3","lg":"run 9 #7","ruling":"R85"};
  x3-image text = "RS does not run Ubuntu 24.04 (README step 9). Delete LG, then RS." (fixed, no placeholder);
  row 3's text "The machine at npt-rs's address is not RS. Delete LG, then RS." (fixed).
- Q1 notes:
  - Reach of 'run 3 #3': $v.Lines (r1-run.ps1:1060) are only counted and compared (:1061-1062); never passed to
    Write-RunLine, Save-RunOutput, the journal or summary. Stop texts are fixed (no placeholder, no remote text).
    Row 3 is not an early row (run.early.rows 4, 6, 7, 9 at :99), so Complete-RunStop (:2537-2561) runs: no results
    folder write, no archive. Only path to his screen: the remote's stderr, raw through ssh (Invoke-Native :206-208,
    P6) - pre-existing for every Invoke-Remote, not new in kind.
  - Reach of 'run 9 #7': on any row 9 miss, its block `--- run 9 #7, exit <n>` + lines as received go last into
    lg-checks.txt (:1276-1285) in State.Results; row 9 is early (:3387) -> Complete-EarlyStop (:2510-2530) -> rows 23
    (Write-Summary :2284-2299 + redact-check over the whole results folder with vms.txt, :2314-2319) and 24 (archive).
    summary.txt never holds the version (Write-Summary reads LgBuild, Bringup, TrialLines, Named only). Same class as
    run 9 #2..#6's blocks (R64): no new kind of reach; content LG-controlled; redaction runs on it as on R64's other
    blocks (redact-check.mjs itself not re-read here). check-results only checks the file's name
    (check-results.mjs:40, :160-175).
  - Pass wrongly: a hostile RS/LG prints `24.04` and passes - by design, the check is a mistake guard (README step 9 is
    the required guard, ruling :5464-5465); RS is the machine whose key he confirmed at row 2. Command reads
    VERSION_ID only (not ID): a non-Ubuntu image with VERSION_ID=24.04 would pass; none on Hetzner's list by recall
    (not checked). Unquoted $VERSION_ID: word splitting on the remote (" 24.04 " -> "24.04"); remote-only, no laptop
    reach. Broken RS with no os-release: npt's shell is /bin/bash (rs.yaml:19, lg.yaml:17) -> bash `.` fails,
    continues, echo prints "" -> x3-image (fail-closed); under dash it would exit 2 -> row 3's text (fail-closed).
  - Exact-line compare: -cne/-ceq are culture-sensitive (InvariantCulture CompareInfo), not ordinal. Measured here,
    pwsh 7.7.0 (ICU): "24.04"+U+0000, +U+00AD, +U+200B, +U+200D each -ceq "24.04" = True, ordinal = False. 5.1 (.NET
    Framework, NLS): by recall also ignores zero-weight characters (NUL at least); not run, pwsh 7.7 is the only
    measurement. Reach: only a remote that can emit arbitrary bytes, which can already print 24.04. Script-wide
    pattern (role 'rs', 'lg', 'npt', :1056, :1269-1270). -> Low S1 (follow-up).
- Q2 notes: the read sits at :1060-1062, after role (:1055-1056), before btime (:1063). A stop there -> Complete-RunStop:
  journal `stop run 3 row stop` (:2546), run known_hosts deleted (R43, :2549), fixed text, exit 1. No `done run 3 #2`
  (no T0, no F) is written; the read itself is not journalled (a pure read, like 'run 3 #1').
  - What stays: the pair's journal (keyed by RS's host key field, :1038) keeps `start` and `done run 2 #1 host key
    confirmed SHA256:<fp>` (:1041-1042). That line is used only for its time, by row 5's 15-minute check (:1139-1146);
    no start skips the confirmation: every start runs Invoke-Row2 in full, reads RS's key again and asks him for the
    eight characters (:1019-1034), then writes known_hosts from nothing (:1036). A new RS has a new key, so a new
    journal. The run's ssh config file stays (pre-existing; holds only validated addresses). So the run's known_hosts
    is deleted at the stop and nothing is reused without his confirmation. Identical to what the role stop at :1056
    already leaves: not new.
  - The start lock: a FileStream with FileShare.None held in $script:RunLock (:847); run mode never disposes it, so it
    is released when the powershell process ends (the README's `powershell ... -File` start); the same at every stop.
  - A later start re-reads and stops again (no first T0 to lean on). The text tells him to delete LG then RS (README
    step 13's order). Test asserts no btime call and no T0 line (run-rows.test.mjs:2733-2737). Clean.
  - R75 skip: a start after `sent run 16 #2` skips row 9 (:2442-2448), so LG's version is read only on the starts
    that run row 9 - fine (an earlier start passed it on the same commit).
- Q3 notes: PF9 loops over every $script:Commands key (:2748), so both new keys are in by construction; N30 refusal
  (:2750) and gen-data's R1F85 assert (gen-data.mjs:1206: no `"`, no `\`, ASCII). `$`, `;`, `.` and spaces are already
  in the table ('run 10r #1' :87, 'run 3 #2' :55), so no new character class for 5.1's quoting. Ran on 5.1: his
  preflight of 2026-12-11 at 632868c8 passed PF1-PF14, "the argument passing" (PF9) among them, over that commit's
  table, 'run 10r #1' included (for-advisor.md:321-327). Splatting a variable avoids 5.1's literal `-x.y` token split.
  The new preflight test (preflight.test.mjs:1490-1507) runs under pwsh 7.7 on Linux (argv passed without Windows
  quoting): proves the loop and naming, not 5.1's quoting. The two new commands themselves meet 5.1 at his next
  preflight, before any machine: README step 5 (:103-107) "at the commit your preflight ran" and step 9 "First,
  preflight again" (:143). PF9 echoes through node, not ssh.exe; both parse their command line by the MSVC runtime's
  rules (by recall), the same for text with no `"` or `\`. Clean.
- Q4 notes: README diff is the count only (:64, 96 -> 97). x3-image cites README step 9, which says "Ubuntu 24.04 for
  both" (README:146-148). He acts on a run stop by a generic rule, not a list of exact texts: "its last line says what
  happened: do what it says, type it into the chat" (README:202-203) and "Any other last line means the run stopped"
  (:223); row 3 runs right after step 11, while he is there; x3-image itself says "Delete LG, then RS." No README gap.
  Diff scan: no user path, no secret (only sshd test configs' PasswordAuthentication no). os-release-check.mjs
  bind-mounts only inside `unshare -m --propagation private`; record shows /etc/os-release unchanged. gen-data adds
  asserts only (no exec, no new I/O). Clean.
- Test note (not security; for the test-engineer or netcode-architect): the unread walks reply `fail(255)` with no
  lines (run-rows.test.mjs:81, :289, :2747), so the count term stops them; a mutant that drops `$v.Status -ne 0`
  (:1061) or `$ver.Status -eq 0` (:1275) would survive. Low.
- Pre-existing, not new (R85 adds two calls of the same class): remote stderr raw to his console; stdout collected
  without a size bound; no per-call wall-clock bound against a live remote that never ends a command; stdin
  inherited by ssh (set 1's StdinNull follow-up).
- No memory file written: the brief allows only this notes file.

## Final findings
- **S1, Low (follow-up):** the "exact line" compares are culture-sensitive, not ordinal. Evidence: r1-run.ps1:1062
  (`-cne`) and :1275 (`-ceq`) against run.image.version; PowerShell's string -ceq uses the invariant culture's
  CompareInfo; measured in pwsh 7.7.0 here: "24.04" followed by U+0000, U+00AD, U+200B or U+200D each -ceq "24.04" is
  True (ordinal False); 5.1 by recall alike, not run. Reach: none beyond what a remote already has (it can print 24.04
  itself); a real 26.04 machine prints "26.04" and stops. Same pattern script-wide (:1056, :1269-1270). Fix: compare
  with `[string]::Equals($a, $b, [System.StringComparison]::Ordinal)`, script-wide, in a later set.
- **N1, Low (test, passed on):** no walk gives a non-zero exit with the one line 24.04, so the Status terms at :1061
  and :1275 are untested. Fix: one walk each, `fail(1, ["24.04"])`.
- **Limits recorded, no finding:** a hostile RS or LG passes by printing 24.04 (the check guards against a wrong pick in
  the console, not a hostile machine; README step 9 stays the required guard); the command reads VERSION_ID, not ID.
- **Q1-Q4:** clean otherwise (notes above). Pre-existing items listed above are not new in this commit.
- **Verdict:** no Critical, High or Medium. Security passes R85's commit; S1 and N1 go to follow-ups.
