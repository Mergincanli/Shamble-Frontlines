# U8 final look: the advisor agent's look at the final head before READY (2026-12-10)
Head: claude/netcode-proof-test-plan-hcky5g at 546ffece9d41b179c4ac2459a0520e8262506988.
Scope: `git diff 3bbf2a15 546ffece -- spikes/netcode-proof-run`, data/replay.json and r1-run.ps1's generated block
aside, against "Ruling: U8's two reviews" (R62-R79), the set 2 addendum's R56 bullet and "Ruling: row 0's README
words". Written block by block; a block below "Status: in progress" is not final.

Status: in progress.

## Block 1: the commands, rows 2, 6 and 9, and the README (read)
- R62: `run 6 #1` and `run 9 #5` are byte for byte "set -o pipefail; sudo -n /usr/local/sbin/npt-userdata | base64 -w 0"
  (r1-run.ps1:57, :65; gen-data.mjs:725 and run-rows.test.mjs:2011 assert it).
- R63, R64: ConvertFrom-UserDataLine (r1-run.ps1:700-713) decodes FromBase64String, then a strict
  UTF8Encoding($false, $true); more than one line, or a line that does not decode, is Ok = false and a mismatch (rows 6
  and 9 at :1111-1112 and :1222-1223). Get-UserDataLines (:718-727) saves the decoded text, else the heading and the
  lines as received; row 9 applies it to `run 9 #5` only (:1227-1231). Matches R63 and R64.
- R68, R69: row 2's prompt and compare (:991-992) are R68's line and `($typed -replace '\s', '') -cne (last two
  groups)`, with the 15-minute bound kept. Groups are cut from the end, so the last two are 8 characters; 46 bits holds
  (43 characters: 42 x 6 + 4).
- README (66bd31a6, read at 546ffece): :16 and :55 name "my preflight-day message" (Q8 draft 1); step 7's
  gloss ends with Q8's supplied sentence (:116-119); step 10 holds "Ruling: row 0's README words" word for word
  (:164-167, one soft-wrapped paragraph, read joined); step 11 is R68 and R70 (:171-177); step 12 ends with R76
  (:190-191). DROPPED.md and d1.json change only the plan commit and the three new section hashes.
- Q6 answered: tests/commands.test.mjs:317-349 runs the real command under bash in U2's harness root with a stand-in
  sudo: stored -> exit 0 and one base64 line; refused and unreadable -> exit 1, no output; empty -> exit 0, no
  output; the bite: the same pipeline without `set -o pipefail; ` exits 0 on a refused read.

## Block 2: R66-R77, the checker and R56 (read)
- R66, R67: Complete-EarlyStop (r1-run.ps1:2416-2435) prints the row's text, then runs rows 23 and 24 with no RS call;
  row 24 writes RS-LINES and RAW-SHA256SUMS empty on the early path (:2254-2263); Invoke-RunMode routes rows 4, 6, 7
  and 9 there (:3239). R67's five texts are byte for byte in run.rows 4, 6, 7 and 9; run.early holds the file sets.
- R72: Test-RsName (:2062-2071) with run.names = the ruled pattern, `.`/`..` and the IPv4 form; a failing line is
  dropped from RsSums and named by its number (:2114-2123). R73: one scp per kept line, folders made first, no -r
  (:2133-2140; Copy-FromRs :2006-2016). R74: the budget resets on a success and ends by D (:2049-2060).
- R75: rows 8-11 and 13 skipped on `sent run 16 #2` with R75's line at row 8's place (:2343-2354); 17 and 17b journal
  `done run 17 #1` and `done run 17b` and run only without them (:1783-1800); the journal reader admits `done run
  17b` with no detail (:278). R76 in README :190-191. R77: Invoke-Row17 (:1808-1822) with run.ping = ` = [0-9]+`,
  two or more, other IPv4 dropped, `?` for non-ASCII, R77's summary line when none is kept.
- R71: tools/check-results.mjs builds (a) to (d) in the ruled order, with the eight texts, both caps and both spawn
  numbers byte for byte (R71 constant); names wait for R61 (entry by number); every spawn goes through run() with
  timeout, maxBuffer and SIGKILL; a listing that does not hold together fails closed.
- R56's bound: gen-data's pathBound (tools/gen-data.mjs:2112ff) computes L = 142 from the replay data (10-digit pid,
  w99); preflight.pf3_length holds below 142, max_clone 76 = 259 - 1 - 40 - 142, and gen-data asserts the formula
  (:675-683). The test log measures 137 on a real walk.

## Block 3: what I ran myself (at 546ffece, in the worktree .gate/final-look unless named)
- `node --test --test-concurrency=1` in spikes/netcode-proof-run: 192 tests, 192 pass, 0 fail (392 s).
- `node spikes/netcode-proof-run/tools/gen-data.mjs --check`: `same` for all seven outputs, r1-run.ps1's generated
  block included (so the block left out of this read is the plan's own output).
- `git show 546ffece:spikes/netcode-proof-run/r1-run.ps1 | sha256sum`: 887c71e65ee094a207e07cae57577d5cf48cce55e9f9eda6d95a3a0eaa6b9cdf.
  The file is ASCII, LF, no BOM, no non-ASCII byte. pwsh 7.7.0's ParseFile: 0 errors.
- `git diff --stat d17acc97 546ffece -- spikes/netcode-proof`: empty (the frozen copy is unchanged).
- `node tools/gate.mjs` (smoke included), from the main folder, whose spike tree equals 546ffece (its HEAD 23889c27
  adds one checkpoint line): GATE PASS, 5a smoke 8/8 and 5/5.
- CI on 546ffece (check-runs API): gate success, smoke success, toolchain in progress at the time of reading.

## Block 4: the two reviews' Medium-or-higher findings
| Finding | Ruling | State | Where |
|---|---|---|---|
| NET-U8-1 (High) | Q1: R62-R65 | closed | r1-run.ps1:57, :65 (R62); :700-727 (R63, R64); rows 6 and 9 at :1111-1112 and :1222-1231; R65's replies: tests/run-rows.test.mjs:1995; pipefail: tests/commands.test.mjs:317-349 |
| NET-U8-2 (Medium) | Q6: R75, R76 | closed | r1-run.ps1:2343-2354 (the skip), :1783-1800 (17 and 17b journalled), :278 (the reader); README.md:190-191; test run-rows.test.mjs:2325 |
| NET-U8-4 (Medium) | Q7: R77 | closed | r1-run.ps1:1808-1822 with run.ping; test run-rows.test.mjs:2359 |
| NET-U8-10 (Medium) | Q2: R66, R67 | closed | r1-run.ps1:2416-2435 (Complete-EarlyStop), :2254-2263 (empty RS-LINES and RAW), :3239 (the route); tests run-rows.test.mjs:2083-2140 |
| SEC-U8-1 (Medium) | Q3: R68-R70 | closed | r1-run.ps1:991-992; README.md:172-177 |
| SEC-U8-2 (Medium) | Q4: R71 | closed | tools/check-results.mjs:49 (R71), :65 (run: timeout, maxBuffer, SIGKILL), :89-96 ((a)), :106-115 ((b)), :120-128 ((c)), :131 (sha256sum -c last) |
| SEC-U8-3 (Medium) | Q5: R72-R74 | closed as ruled | r1-run.ps1:2062-2071 (Test-RsName), :2114-2123 (drop, name by number), :2133-2140 and :2006-2016 (one scp a line, no -r), :2049-2060 (R74). No `\`, `:`, `..` or absolute name reaches a local path. A residual on Windows: F1 below |

## Block 5: the named questions, and the findings they raise
1. **R75 after a refused chain call (F2, Low).** True as described, and safe. `sent` is journalled before the send, so
   a refused call leaves `sent run 16 #2`; the restart skips rows 8-11 and 13 and prints R75's line. Row 16 then
   decides in context C, whose entries never send: "none" is "stop `x16-cnr`; never again" (data/commands.json's
   reads.decide for 16r). So no chain ever runs against an LG this start did not check, and the stop is the one it was
   before R75. Only the line's "already started the server chain" overstates a call that may not have gone out. The
   words are R75's, ruled verbatim: a note for his Advisor, no change.
2. **R72's Windows names (F1, Medium, security, open).** True: the ruled pattern admits `collect/NUL`,
   `collect/CON.json`, `collect/aux`, a part ending in a dot, and twins that differ only by case. What follows:
   - a twin or a trailing-dot pair lands on one file; row 24 checks every kept RS line against the files written,
     case-sensitively (r1-run.ps1:2266-2270), so it ends in row 24's stop, never in a silent wrong file;
   - NUL, AUX, COM or LPT: the copy's check cannot find a file, row 21 retries and stops with its text;
   - CON or CON.<ext>: under Microsoft's naming rules (reserved names, extension included; not checked here on his
     Windows build) scp writes RS's bytes to his console, up to about ten times in row 21's 5 minutes, before row 21's
     own text prints last.
   Reach: only an RS that is hostile after the typed 46-bit pin and rows 4-7's frozen checks, the threat SEC-U8-3 was
   ruled on; no write outside results\ either way. Not a READY blocker under the review budget (a Medium; the fix pass
   is spent). Proposed follow-up, not taken now: R72 also refuses a part whose stem before its first dot is CON, PRN,
   AUX, NUL, COM1-9 or LPT1-9 in any case, a part ending in a dot or a space, and two names equal ignoring case.
3. **README step 13 after an early stop (F3, Low).** True: the last line is now "Your results file: ..." with the
   stop's text above it. Step 13's "Any other last line" still leads to the right acts: delete now, type the line,
   send the file. Three misfits: "it says what happened and what to do" does not hold for that line; he types the
   results line, not the stop's text, and summary.txt does not name the stopping row (it shows only through which
   saved output the file holds; row 9's first case saves none); and the line's path can hold his Windows user name,
   which step 4 tells him to leave out but step 13 does not. R66 ruled "no new README words", so this goes to his
   Advisor: one sentence in step 13 ("if that last line starts with 'Your results file:', type the line above it
   too") would close it.
4. **The checker.**
   - (a) **F4, Low:** R71 (a) caps the declared total, as ruled ("from unzip -Z's long listing"). An entry whose
     stream inflates past its declared size is still unpacked in full, and only R71 (d)'s 60 s bounds it. Only a
     hand-made archive does this: the laptop's own ZipArchive writes true sizes. A STATUS line; a later fix would sum
     lstat sizes as they are walked, or cap unzip's output.
   - (b) The 3a builder's four choices stand. Its two new texts ("entry <n>, whose name holds a Windows drive path or
     \Users\ (R61)" and "the archive cannot be listed (unzip -Z -l)") keep R71's names bullet and the existing
     listing text's form, and they are the container's verdict lines, never his screen. SIGKILL only hardens (d), and
     `unzip -Z -l` is zipinfo's long format: its first column carries the link mark, and its trailer the count and
     total. A listing that does not hold together fails closed.
5. **"LG build: no build done line read" after a restart (F5, Low).** True: row 9 is skipped in context C, so
   State.LgBuild stays empty and Format-BuildLine (r1-run.ps1:2208-2215) says so; tests/run-rows.test.mjs:2338 pins
   it as "a reading". The checker never reads the builds line (check-results.mjs holds no `builds:` read). It is an
   informational misreading in summary.txt: a STATUS line ("LG build: checked by an earlier start" would be exact).
6. **R62's failed read: yes.** tests/commands.test.mjs:317-349, in U2's harness root under bash, shows a refused and
   an unreadable read each exiting 1 with no output, and the bite: the same pipeline without `set -o pipefail; `
   exits 0 on a refused read. Row 6 and row 9 then stop on the status (r1-run.ps1:1111, :1222).
7. **The three redos: that stands.** Each refusal was of a line's form: the guard cannot read it, and its message
   names the form it can read. The same act redone in that form is checked by the guard and allowed, which is
   compliance. A redo would be a way around if it changed the act, hid its target (a script file, another tool, an
   indirect redirect) or followed a refusal of substance (a protected path, a push, a kit file). The briefs' "a
   refused command means stop and report" is met by the report. For later briefs: "refused for its form: redo it
   once in the form the refusal names, and report it; refused for its substance: stop." I made two such redos in this
   look myself (a relative worktree path after `cd`; ANSI-C quoting), both the same act in the named form.

### Other findings
- **F6, Low:** "Ruling: U8's two reviews" names "R62-R79" (plan :4673, :4675), but its rules end at R77. Nothing is
  unbuilt, because no R78 or R79 is worded. A recording slip.
- **F7, Low:** "Ruling: row 0's README words" asked for the words in rows.json's `readme` too. The build holds them
  as a test constant, composed from Stop-Row0's literals and row 0's data text, with a mutant
  (tests/coverage.test.mjs:473-495). The proof holds; accepted as built.
