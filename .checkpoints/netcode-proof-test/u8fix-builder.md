# U8 fix pass, builder notes (set 1)

Worktree: /home/user/Shamble-Frontlines/.gate/u8-fix (detached at 82bf2fe433ca9f996b03eaa91326a87bf7cf3836). Never commit.
Spec: the plan's "Ruling: U8's two reviews" (:4670, R62-R79) and "U8's fix pass: the builder's brief" (:4824).

## Start checks (2026-12-09)
- HEAD 82bf2fe433ca9f996b03eaa91326a87bf7cf3836: ok
- plan (main folder) sha256 24e71ea8...d976: ok; worktree copy identical (cmp)
- r1-run.ps1 sha256 9a5c8c8d...d79e: ok

## Scope
- 1a: Q1 (R62-R65) -> snapshot u8fix-set1a/, message main, go on.
- 1b: Q2 (R66, R67, file sets, checker acceptance) -> snapshot u8fix-set1b/, message main, STOP.

## Progress log
- (start) notes created.
- (orientation done) Read: ruling :4670-4823, brief :4824-4860, NET-U8-1/-10, r1-run.ps1 rows 4/6/7/9 (:1032-1189),
  rows 20-25 (:1893-2240), Invoke-RunMode (:3082), replay walks (:2577-2890), gen-data (sections :143, RULED tables,
  stopTexts :729, replay table :1633), run-rows walks (base :146), check-results.mjs.
- Plan 1a: addendum section at plan end (precedence bullet, generator form); gen-data reads "Ruling: U8's two reviews"
  + addendum; RULED7 cells rows 6/9 command (R62); script ConvertFrom-UserDataLine (R63/R64) used by rows 6, 9;
  replies base64 of frozen bytes (R65); tests: real Invoke-Native under OutputEncoding 437 with stand-in ssh+sudo;
  U2 harness root statuses (ok / fail non-zero / empty) with pipefail mutation.
- Plan 1b: R67 stop cells; Stop-RunStep -Early (rows 4,6,7,9); Complete-EarlyStop (journal, known_hosts, own text,
  rows 23+24, results line; 23/24 stop -> its text); Row 24 RAW/RS-LINES empty when Early; replay `last` results ref.
- Preliminary reading: frozen redact-check --vms on frozen rs.yaml + lg.yaml: 0 findings; no R61 drive-path hit.
- 1a built (not yet snapshotted): addendum appended to the worktree plan; gen-data reads S.rulingU8 + S.u8fix (U8 block,
  RULED7: rows 6/9 command = R62, pass cells + R63/R64; run.userdata.heading; ruling_u8_changes; precedence U8);
  gen-data --commit 82bf2fe4 (advisor's pick; run-rows pin updated). Script: ConvertFrom-UserDataLine,
  Get-UserDataLines, rows 6 and 9. Tests: run-rows replies base64 (yamlB64), walks 6: not base64 / raw text / empty /
  unread, 9: not UTF-8; replay +2 walks (84); R65 transcript test; real Invoke-Native 437 test; commands.test R62
  statuses in U2 root. run-rows 44/44, commands 11/11.
- SLIP caught by the 437 test: a `[R62]` tag written as a code span in the command cell became run 6 #2 / run 9 #6
  (walks key replies by command text, so they passed). Fixed; generator now asserts both unchanged (R64).
- Guard refusal: one command with $'\r' (ANSI-C quoting) refused; redone without it. A hand probe of a stand-in
  named sudo was denied by the permission system: not retried; debugged inside the test instead.
- 1a SNAPSHOT DONE: .checkpoints/netcode-proof-test/u8fix-set1a/ (12 files, real copies, same tree) +
  u8fix-set1a.sha256 (sha256 ebfd7bde6c640b3986d54187c4b3b015dcc85080c1486cfd6a17043176f455c6) + report.
  Tests 157/157 (all 9 files, 294 s); gen-data --check 7 same; gate --no-smoke PASS (node_modules linked from main's
  tools, link removed); frozen diff/status empty; mutants: HEAD bite (head-bite.mjs) + 5 (mut.mjs set 1a), all bite.
  frame.test.mjs run.embed key list gained userdata. Guard: cp with $f variable refused -> spelled out each path.
- NEXT: message main (1a), then 1b (R66, R67, file sets, checker tests, replay `last` ref, readings).
- 1a message sent to main (SendMessage).
- 1b built: gen-data U8Q2 (R66 words/rows/results line, file set, R67 x5, Q2 (b)/(d) words), RULED8 stop cells
  (row 9 whole, no "Both end"), run.early, ruling_u8_changes +; replay table rEarly + 2 walks (86) + results ref.
  Script: New-RunState Early, Invoke-RunMode early check, Complete-EarlyStop, Row 24 RAW/RS-LINES empty when Early,
  Test-ReplayLine + Get-ReplayTextId 'the results line'. Tests: stopped() routes rows 4/6/7/9 to earlyStopped();
  5 per-stop tests + earlier-start test + other-ends test + data test + row 7 reading test; container() rawOk fixed
  for an empty RAW-SHA256SUMS (it read the pair folder: EISDIR, which made each test rerun all walks: the "hang").
  run-rows 53/53. Mutants set 1b: 6, all bite.
- NEXT: full suite, gen-data check, gate, frozen checks, snapshot 1b, report (readings), SubagentHandback (STOP).

## Where I stopped (2026-12-09, usage at 95%, on the coordinator's word)
- **1a:** done and snapshotted: .checkpoints/netcode-proof-test/u8fix-set1a/ (u8fix-set1a.sha256 has SHA-256
  ebfd7bde6c640b3986d54187c4b3b015dcc85080c1486cfd6a17043176f455c6); the message was sent to main.
- **1b, done (built, not yet snapshotted):**
  - R66's early path in the script: Complete-EarlyStop; Invoke-RunMode checks run.early.rows; New-RunState has Early;
    row 24 writes RAW-SHA256SUMS and RS-LINES empty when Early; the replay matches a `results` last line
    (Test-ReplayLine, Get-ReplayTextId).
  - R67's five stop texts, as RULED8 in gen-data (row 9's cell whole, with no "Both end"); run.early (rows, results
    line, file set); ruling_u8_changes entries; the replay table's rEarly ends, plus 2 walks: 86 now.
  - Tests in run-rows: stopped() hands rows 4, 6, 7 and 9 to earlyStopped(). Added:
    - an R66/R67 data test;
    - 5 per-stop checker tests (EARLY_STOPS);
    - the earlier-start test;
    - R66's other ends (row 23 stop, x-unexpected, rows 5 and 8 make no file);
    - the row 7 reading test.
    The container() helper's rawOk now skips an empty RAW-SHA256SUMS.
  - Count updates: preflight.test.mjs 84 to 86; run-rows 86; frame.test.mjs's run.embed keys gained `early`.
  - Results so far:
    - run-rows alone: 53 of 53 pass;
    - 6 mutants (mut.mjs set 1b): all bite;
    - gen-data --check: seven `same`;
    - gate --no-smoke: GATE PASS (node_modules link made, then removed);
    - pwsh parse: 0 errors; ASCII, LF, no BOM;
    - frozen diff and status: empty.
  - The full 9-file suite for 1b was started into the scratchpad's all-1b.tap. It stood at 49 results when I stopped
    and may not have finished: rerun it on resume, and expect about 166 tests (157 plus 9 new).
- **Files changed in the worktree for 1b** (on top of 1a's 12; the plan copy is unchanged since 1a):
  - spikes/netcode-proof-run/tools/gen-data.mjs
  - spikes/netcode-proof-run/r1-run.ps1
  - spikes/netcode-proof-run/data/commands.json
  - spikes/netcode-proof-run/data/replay.json
  - spikes/netcode-proof-run/tests/run-rows.test.mjs
  - spikes/netcode-proof-run/tests/preflight.test.mjs
  - spikes/netcode-proof-run/tests/frame.test.mjs
  - plus the notes runner .checkpoints/netcode-proof-test/u8fix-builder/mut.mjs (set "1b" added)
- **Readings gathered for 1b's report:**
  - (a) **The frozen yaml files are not flagged.** The frozen redact-check finds 0 findings on rs.yaml and lg.yaml.
    Walks "6: head differs" and "9: not lg" save the frozen text, pass row 23 and get the checker's PASS. So R67's
    "send the results file" holds there.
  - (b) **Row 7's rs-peers.txt** holds only LG's address and the output chain's 127.0.0.53, 169.254.169.254 and
    fe80::a9fe:a9fe. It holds no SSH peer's address: allowusers is `npt`, and acme_v4 is filled only by npt-cert, a
    verb the run never sends. With --vms it passes, so row 23 does not refuse every time (the reading test).
  - (c) **README step 13** says "type that last line"; after an early stop that line is the results line, and the
    stop text is the line above it (Q2 (d) ruled no new words). The stop can still be told from the file set.
  - (d) **A row 23 stop after an early stop** prints the row's "then send the results file", then row 23's "No results
    file was made", as R66 orders.
  - (e) **RS-LINES' forcing** has no biting mutant: it is empty naturally before row 14.
  - (f) **The checker needed no code change** in 1b. Its new tests guard set 3's R71.
- **Next step (on resume):**
  1. Rerun the 9 test files.
  2. Snapshot 1b as u8fix-set1b/: real copies of every changed file (1a's 12 at their 1b content), plus
     u8fix-set1b.sha256 and u8fix-set1b-report.md, with the readings above.
  3. Send the 1b message to main (10 lines; the final report via SubagentHandback), then STOP: sets 2 and 3 wait for
     main.
- (after the stop block) The 1b full suite started before the stop finished: 166 tests, 166 passed, 0 failed, exit 0
  (scratchpad all-1b.tap). On resume a rerun is still wise before the snapshot, as the stop block says. The main
  folder's copy of these notes was not touched again; it lacks only this line.
- (resume) worktree matches the notes; rerunning the 9 files.
- (resume) 9 files rerun: 166/166 (257 s); gen-data --check 7 same; frozen diff/status empty.
- 1b SNAPSHOT DONE: .checkpoints/netcode-proof-test/u8fix-set1b/ (12 files at 1b content, 7 changed since 1a) +
  u8fix-set1b.sha256 (sha256 578a8b2503e2a6fec20fd486a20b9f6e9e57c8f9869601ee7229f6afb60f2ba3) +
  u8fix-set1b-report.md (readings 1-5). Message to main = the SubagentHandback. STOPPED: sets 2 and 3 wait for main.

# U8 fix pass, builder notes (set 2)

## Scope (this builder's prompt, 2026-12-09)
- Worktree only: /home/user/Shamble-Frontlines/.gate/u8-fix. Never write the main folder; never commit.
- Spec: the plan's "U8's fix pass: the builder's brief (2026-12-09)", "Ruling: U8's two reviews (2026-12-09)" (:4670,
  R62-R79, strings bind byte for byte), the earlier builder's addendum at the plan's end; these notes (set 1);
  reviews u8-security.md and u8-netcode.md (main folder's .checkpoints/netcode-proof-test/).
- Plan append-only: my addendum goes after set 1's addendum, including row 2's "24 bits" -> 46 (R70's last bullet).
  Never edit an old line; if the generator forces one, stop and report line numbers.
- Three snapshots, hardest first, straight on, stop after the third:
  - 2a: Q5 (R72-R74), row 21's names and copies. Proof: R74 walks (spread failures > 5 min finish; one file failing
    5 min stops with row 21's text; D reached part-way stops; mutant without R74's reset bites). Five planted names
    (`..`, backslash, colon, absolute name, IPv4 part) never reach scp's args or a local path; each named by its line
    number in summary.txt; the archive after them passes tools/check-results.mjs. R72's pattern over every name the
    frozen r1.sh and npt-s14 write under collect/ and s14/ (file:line), not only the ruling's list. Replay fixture with
    the real layout: 22 files on-time walk, one walk with a split judge read and an S14 re-run. Reading (not a fix):
    Windows device names (NUL, CON) and trailing-dot names vs R72.
  - 2b: Q6 (R75, R76) and Q7 (R77); row 17; R76's sentence in README step 12. Q6: list every state field rows 8-11
    and 13 set; for each, what each later reader does on a restart that skipped them (summary's LG build line
    included). Test (R75's last bullet): restart in context C, every LG call failing, reaches Done.
  - 2c: Q3 (R68-R70): R68's prompt, R69's compare, R70's README step 11; the plan's bit count in my addendum.
- Each snapshot u8fix-set2a/, -2b/, -2c/ in .checkpoints/netcode-proof-test/: real copies of every file changed since
  82bf2fe; its .sha256 (worktree-relative sha256sum lines); its report (every ruled string's place; readings).
- After each: message main (<=10 lines): folder + .sha256's own SHA-256; files changed; test counts; gen-data --check
  (seven same); gate; frozen-copy checks; readings. After 2c's message STOP (set 3 waits for main).
- Checks per snapshot: 9 test files pass (`node --test --test-concurrency=1 --test-reporter=tap`, 166 now; new tests
  added, none removed); every new check has a biting mutation; pwsh 7.7 parses r1-run.ps1, ASCII/LF/no BOM;
  `node tools/gate.mjs --no-smoke` passes; `git diff --stat d17acc97 -- spikes/netcode-proof` and
  `git status --short -- spikes/netcode-proof` print nothing; R61's refusal holds over every new text.
- Rules: plain commands (no env prefix, no $'...', git no option before subcommand); absolute paths for writes and
  redirects; guard refuses git checkout/restore -> a refused command = stop and report; no web; notes current after
  each sub-step; a reading blocks only if it changes a remote command, a stop rule or one of his steps.

## Start checks
- sha256sum -c u8fix-set1b/u8fix-set1b.sha256: all 12 OK.

## Progress log
- (orientation) read: ruling Q3-Q7 (:4727-4801), brief (:4824), set 1 addendum, reviews SEC-U8-1/-3/-4, NET-U8-2/-4 and
  the row 21 question; script rows 2, 8-13, 16-17, 20-25, Copy-Checked, journal, replay stand-in; gen-data RULED
  tables, PICK/PICK2, RUN_DATA, REPLAY_TABLE, pathBound; tests world/base/walks/harness; coverage README prompts test.
  Advisor consulted (its points: addendum heading prefix, R56 pin, journal grammar for `done run 17b`, planted-name
  isolation, -Folder removal, R74 reverses the one-budget walk, R75's two variants, 2c's prompt literal and walks).
- 2a built (not yet tested): gen-data U8Q5 block (R72-R74, Q5 (c)/(d)/(f) asserted), RULED9 (row 21 command: R73 in
  place of "each selected file and `s14/` by `scp -r`"; pass: R72 appended), run.names, run.copies (from/ends_by/
  remote), ruling_u8_changes +8, R73 asserts (run 21 #1/#2 unchanged); pathBound from row 20 lines R72 admits.
  Script: Copy-FromRs no -Folder/-r; Copy-Checked resets the budget on success, bound min(budget, D); Test-RsName;
  row 21 checks every RsSums line first (named by number, taken out), one scp per line via run.copies.remote; replay
  stand-in's tree branch removed. Tests: RSF real layout (18 RS files: 22 copies), RSF_SPLIT (53), per-file scp
  replies, rsFiles per file; walks updated (20 no s14, 21 differs/scp fails, 22 planted, R49 twice); "R49: one
  budget..." renamed "R74: a later copy fails for 5 minutes after a success" (end +480 now); new walks R72 planted,
  53 copies, R74 spread, R74 D part-way; new tests: frozen-name enumeration, Test-RsName real, planted, R73, R74.
  Replay table: renamed + 4 new walks (90).
- Guard refusal: `cd <dir> && sed -i ... <relative file>` refused (writes need absolute paths: my own rule); redone
  with the Edit tool. One Edit lost a trailing space on "// ---- running them " (walks.mjs CUT): fixed.
- R56 CONFLICT (a reading that may block): with Q5 (f)'s real layout the replay writes
  results\collect\verdicts-ds-selftest.json, so L goes 133 -> 142 (below .gate\ 127 -> 136) and PF3's m (max clone
  path) 85 -> 76. tests/preflight.test.mjs:879 pins `b.below - 5 === b.plan_figure` (R56's 128, the plan :4381ff,
  gen-data U5R.r56.replay) by equality: it will fail. Not an old-line edit; R56's rule ("computed from the data") holds,
  its stated 128 no longer does. To raise with main in the 2a message.
- R56 message sent to main (SendMessage); preflight.test.mjs:879 now pins 128 + 9 (gap named), pending the ruling. Guard: a redirect to a $f-named file refused: each path spelled out from now on.
- (2a) addendum section appended to the worktree plan (heading '## U8 fix pass, set 2: the builder's addendum'); coordinator: keep building, R56 ruling text to come, never the main folder's plan.
- (2a) R56 ruled (a), Low (coordinator's message): its text appended verbatim as a bullet of the set 2 addendum. Next: gen-data reads it (u8fix2 section) and asserts the formula; drop the pinned 128 (gen-data :673's 128 and preflight.test :879's); a mutation on the formula. Also: run.copies.remote removed from run.embed (frame test bans /var/lib/npt in the embed; commands.test flags it as an untagged remote command): the script keeps its literal 'npt-rs:/var/lib/npt/results/r1/' prefix, R73's form stays in ruling_u8_changes.
- (2a) R56 ruling applied: gen-data reads the set 2 addendum's bullet (S.u8fix2, R56B: words, formula [259, 1, 40]),
  the old [1, 40, 259, 128] assert lost its 128, pathBound asserts m = 259 - 1 - 40 - L, plan_figure dropped from
  pf3_length; ruling_u8_changes lists it; preflight.test.mjs's R56 test asserts the formula from the measured L.
  run.copies.remote dropped from the embed (script literal kept; run-rows test holds it equal to R73's remote).
  frame.test.mjs key list + names. Full suite: 171 tests, 169 pass, 2 fail (preflight: "86 of 86" pin; the R60 test's
  mutant leaned on CopyBudget staying set after a retry, which R74 now resets): both fixed and pass (pattern rerun).
- (2a) mutants running: .checkpoints/netcode-proof-test/u8fix-builder/mut2.mjs set 2a (13; mirror ones under
  .gate/mut-root, its spikes/netcode-proof a symlink, unlinked before removal). Output: scratchpad mut2a.txt.
- NEXT for 2a: mutants' results; full suite rerun; gen-data --check; pwsh parse/ASCII/LF/BOM; gate --no-smoke
  (node_modules link from main's tools, then removed); frozen diff/status; R61 over new texts; snapshot u8fix-set2a/
  (files changed since 82bf2fe: 12 + README? no, 2a has no README change) + .sha256 + report; message main.
- (2a) mutants: 13 of 13 bite (scratchpad mut2a.txt). R73 test renamed (its source form is R73's, not run.copies').
- (2a) final: suite 171/171 (298 s, scratchpad all-2a-2.tap); gen-data --check 7 same; pwsh 7.7.0 parse 0; ASCII/LF/no BOM; gate --no-smoke PASS (link made then removed); frozen diff/status empty; R61 clean over new texts (README's System32 paths are its own rule's, not an archive's). Usage reset resumed (coordinator). Snapshotting 2a.
- (2a) SNAPSHOT DONE: u8fix-set2a/ (12 files) + u8fix-set2a.sha256 (sha256 027fe970ac1ec06dc9a8dba12314d5849b71f412e7322057a45108560a568d78) + report. Nit for 2b: RSF comment cites r1.sh:806 for judge.txt (is :805). NEXT: message main (2a), then 2b.
- (2b) built: gen-data U8Q67 (R75, R76, Q6's test, R77, the English bullet), RULED10 (row 17's pass cell: R77), run.lg_skip, run.journal_done, run.ping, rows.json readme.r76, ruling_u8_changes +6; script: Invoke-RunSteps skips rows 8-11 and 13 on 'sent run 16 #2' with R75's line; Read-ChainStatus reads the journal for done run 17 #1 / run 17b (State.LgFreeRead); Invoke-Row17 R77 + done run 17 #1 (exit n); journal reader accepts done run 17b with no detail; README step 12 + R76 sentence; tests: on-time journal and ping file, EARLIER_PING, 4 walks (R75 x2, R77 Turkish, R77 none), R75 test, R77 test (real Invoke-Row17 over 6 outputs), frame R75 journal test, coverage R76 test; RSF comment :806 -> :805 (2a nit).
- (2b) suite 175/175 (296 s, scratchpad all-2b-1.tap). Running mutants set 2b (13).
- (2b) mutants 13/13 bite (scratchpad mut2b.txt). 2b addendum bullet appended (the generator reads the set 2 section, so its hash moved): regenerated; final suite next.
- (2b) final suite 175/175 (292 s, all-2b-2.tap); gen-data 7 same; gate PASS; parse 0; ASCII/LF/no BOM (408,228 bytes); frozen empty; R61 clean (raw strings; JSON-escaped \"Packets:\" in commands.json is R61's known JSON false positive, no archive holds it). Snapshotting 2b (14 files).
- (2b) SNAPSHOT DONE: u8fix-set2b/ (14 files) + u8fix-set2b.sha256 (sha256 ddc2895ac9b9e0652e215a992d3e2a9a6d8cdc78124b46643680b2f5eafb2cc7) + report. NEXT: message main (2b), then 2c (R68-R70, the bit count).
- (2c) built: gen-data U8Q3 (R68, R69, R70, bit count), RULED11 (row 2's pass cell), readme.r70, ruling_u8_changes +5; script row 2's prompt (R68 literal) and compare (R69); README step 11 (R70); tests: base typed LAST8, walk renamed '2: the last two groups differ', 3 new walks (spaces, case, last group only), R68/R69 test, coverage prompts + R70 test; replay 96; addendum 2c bullets (incl. the bit count) appended, data regenerated.
- (2c) suite 177/177 (325 s, all-2c-1.tap). Running mutants set 2c (5).
- (2c) mutants: 5 of set 2c bite; the prompt mutant first read coverage's real script (coverage reads BASE/r1-run.ps1, not NPT_PS1): rerun as set 2c-r68 (a walk mutant and a mirror mutant), both bite. Final checks: gen-data 7 same; gate PASS; parse 0; 408,745 bytes ASCII/LF/no BOM; frozen empty; R61 clean (Q7's JSON-escape aside). Snapshotting 2c.
- (2c) SNAPSHOT DONE: u8fix-set2c/ (14 files) + u8fix-set2c.sha256 (sha256 6b7bf00db352c677b43f7a5cf7d217cb125a55f1d5b477ebe7f787806885bbb3) + report.
- STOPPED after 2c (as asked): the 2c message is the SubagentHandback. Set 3 waits for main. Worktree state = snapshot
  2c; nothing committed; .gate/ inside the worktree empty; tools/node_modules link removed.
- For set 3's builder: the generator reads the set 2 addendum section ("## U8 fix pass, set 2: the builder's
  addendum", its R56 bullet): appending to it moves the source hashes, so regenerate (--commit 82bf2fe4...) before the
  suite. A new heading must not start with either addendum heading's text (lineOf asserts one line per prefix).
  The replay holds 96 walks: four more before w<nn> gains a digit (L +1, m -1 by R56's formula). Reports are not in
  the .sha256 files; readings added to 2b's (8) and 2c's (4, 5) reports after their snapshots.

# U8 fix pass, builder notes (set 3a)

## Scope (this builder's prompt, 2026-12-10)
- Set 3a only: the results checker spikes/netcode-proof-run/tools/check-results.mjs, Q4 = SEC-U8-2 (R71). Set 3b (the
  README) is not mine. Snapshot u8fix-set3a/, message main (<=10 lines), then STOP.
- Spec: plan :4670 "Ruling: U8's two reviews (2026-12-09)": "### Q4 = SEC-U8-2" R71 (four guards in order, caps, each
  refusal's fixed text, byte for byte); "### Q2 = NET-U8-10" R66's four early file sets (still pass); "### How the
  fixes meet". Finding + recipe: main folder u8-security.md:101-131, :384-500. Set 2's note for set 3 (above).
- Worktree only: /home/user/Shamble-Frontlines/.gate/u8-fix. Never the main folder; never commit. Addendum (if any)
  appended to the worktree plan copy only; a new heading must not start with either addendum heading's text.
- Proof: test archives built the way the existing checker tests build theirs (no tool CI may lack); one test per R71
  case with its fixed text: link entry (refused BEFORE any unpack, asserts nothing unpacked; spawn PATH with
  /usr/bin first, set in the spawn options, never an env prefix); > 2,000 entries; unpacked total > 256 MB from
  declared sizes; non-regular file after unpack; bad SHA256SUMS line; SHA256SUMS naming a missing file (absolute
  container path, /etc/hostname, /dev/zero); archive file not listed; program > 60 s (stand-in, never skipped).
  One PowerShell 5.1-form archive (FAT host, no Unix attrs; from Write-ResultsArchive in r1-run.ps1) passes both
  modes. Everything passing today still passes (sample, results, R66's four early sets, RS-LINES, empty RAW-SHA256SUMS
  and RS-LINES, an earlier start's files). Reading: an entry whose declared size lies. Each new guard: a biting
  mutation. Names printed only after R61's drive-path and \Users\ refusal passed.
- Iterate on the checker's own test file; all nine test files once at the snapshot (177 today; new added, none removed).
- Snapshot: real copies of files changed since 82bf2fe, .sha256 (worktree-relative), report. Checks: gen-data --check
  7 same; gate --no-smoke PASS; git diff --stat d17acc97 -- spikes/netcode-proof and git status --short -- that path
  print nothing.
- Rules: plain commands; absolute paths for writes/redirects, no variable in a written file's name; guard refuses git
  checkout/restore (refused = stop and report); no web; notes current after each step.

## Start checks
- sha256sum -c u8fix-set2c/u8fix-set2c.sha256: all 14 OK.

## Progress log
- (orientation) read: plan R71/R66/How the fixes meet; u8-security.md SEC-U8-2 + recipe; check-results.mjs; its tests
  (preflight.test.mjs set 3 section: N21/R55/R61; run-rows.test.mjs: container(), EARLY_STOPS, earlier start). No
  dedicated checker test file exists: R71's tests go in preflight.test.mjs's set 3 section (nine files stay nine).
  run-rows.test.mjs's head is gen-data's walk source (walks.mjs): not touched.
- Experiments (scratchpad s3a/exp1-4.mjs): zip -y link lists `lrwxrwxrwx`; a FAT-host entry with link bits 0644 lists
  `lrw-r--r--` (caught by `l`); a VMS-host entry with link bits lists `RWED,RWED,RWED  vms` and BOTH unzips restore it
  as a link (inside target): (a) misses it, (b) catches it -> (b)'s test case. Declared size lie: Debian unzip 6.0
  writes the full inflated content, exit 0, whatever the CD/local size says (reading). The script's own archive under
  pwsh 7.7: madeBy 0x0314, ext (0100644<<16); .NET Framework (PS 5.1): madeBy 0x0014, ext 0 -> patch for the 5.1 form.
  zipinfo -l trailer: "<n> file(s), <x> bytes uncompressed, <y> bytes compressed:  <r>%"; empty zip: status 1.
- Advisor consulted (points): (1) check-results.mjs:49 echoes a bad entry name before R61: fix (entry named by number
  when the name trips R61's patterns), test it, record in a set 3a addendum (worktree plan), name it to main as the one
  non-ruled text; (2) exp5: VMS/Unix/FAT link `collect` then `collect/x`: unzip 6.0 makes the link, then
  "checkdir error ... exists but is not directory", exit 2, nothing written outside (both unzips) -> a reading, not a
  stop; (3) PATH proof: a VMS-host outside-link control gives (b)'s text under plain, another verdict under the
  wrapper; (4) "nothing unpacked": TMPDIR in the child's env set to a folder that does not exist (mkdtemp would throw);
  (5) parse minimal: first char of entry lines, count and bytes from the trailer, never the ratio; (6) bind R71 via
  gen-data (one ruling_u8_changes entry; only commands.json may differ after regen at 82bf2fe4, else stop); (7) CLI
  spawns resolve the checker from the test file's own folder (mirror mutants). Verdict prefix kept; timeout text only
  on ETIMEDOUT; 60 s case real with a longer test timeout; size cap by CD sizes, sum of entries each under the cap,
  exact-cap and 2,000 boundaries; order mutants ((c) after sha256sum, lstat->stat, name before R61).
- (3a) gen-data: U8Q4 block (after RULED11) parses R71 (order, `unzip -Z`, 8 texts, caps 2000/268435456, spawn
  60000/16777216, line form, names bullet, tests bullet; asserts 256 MB = 268,435,456, 60 s = 60000, 16 MiB) and adds
  one ruling_u8_changes entry (ruling "R71"). Regenerated --commit 82bf2fe4...: vs set 2c only commands.json moved
  (r1-run.ps1, replay.json, rows.json, d1.json, DROPPED.md unchanged). NEXT: the checker.
- (3a) checker built: R71 constant (texts/caps/spawn), run() the one spawnSync (timeout, maxBuffer, killSignal
  SIGKILL; late only on ETIMEDOUT); (a) `unzip -Z -l` after the -Z1 name checks (first char `l`, trailer count/bytes,
  "cannot be listed (unzip -Z -l)" if the trailer or line count does not hold); (b) lstat walk, R61 over regular files,
  then (b)'s refusal; (c) line form, not held, not listed, then the old exact-list check, all before sha256sum -c; name
  echo fix (entry <n>, whose name holds a Windows drive path or \Users\ (R61)).
- (3a) tests appended to preflight.test.mjs (set 3a section): binds, link (+VMS control), 2000/2001, 256 MB (+exact),
  (b) VMS inside link (+R61 first), (c) line x6, not held (o-real/o-guess/o-none/o-zero + folder), not listed (+R61
  first), (d) 60 s stand-in, maxBuffer 2/17 MiB, names rule, reading (lying size), PS 5.1 form (verdicts() ps51Checks).
  10 fast ones pass (scratchpad s3a/t1.tap). Exact cap reading: stored entries declaring more than they hold -> PASS.
  NEXT: run (d) tests, the PS 5.1 test, then mutants.
- (3a) (d) tests pass (60.1 s; maxBuffer 2/17 MiB); PS 5.1 test + set 3 checker tests pass (s3a/t3.tap, 54 s).
  Addendum appended to the worktree plan: "## U8 fix pass, set 3a: the checker's addendum (2026-12-10)" (R71 bound; two
  non-ruled texts: the names-rule entry text and "the archive cannot be listed (unzip -Z -l)"; killSignal SIGKILL;
  verdict form kept). gen-data --check: 7 same after it (no section read changed).
- (3a) mutants: u8fix-builder/mut3a.mjs, 21 of 21 bite (scratchpad s3a/mut3a.txt). NEXT: full suite (background,
  scratchpad s3a/all-3a.tap), gate, frozen checks, snapshot u8fix-set3a/, report, message main, STOP.
- (3a) full suite running (background; scratchpad s3a/all-3a.tap, ends with "exit <n>"); report drafted in
  u8fix-set3a/u8fix-set3a-report.md (TBD: test counts, 60 s figure, checks). After the suite: gate (link
  tools/node_modules from main's tools, then remove), frozen checks, copy 15 files, .sha256, fill the report, message.
- (3a) full suite: 190 tests, 190 pass, 0 fail, 381 s (scratchpad s3a/all-3a.tap; 177 + 13 new, none removed); 60 s
  case answered in 60.1 s. Frozen diff/status: both empty. NEXT: gate, snapshot, message.
- (3a) gate --no-smoke PASS (link made, then removed); gen-data --check 7 same; frozen empty.
- (3a) SNAPSHOT DONE: u8fix-set3a/ (15 files: 2c's 14 + check-results.mjs; 5 changed vs 2c, 10 same) +
  u8fix-set3a.sha256 (sha256 d254e7b14860b38fb494cd6fc477079e434130cdcdf511492f01e92f08cb50c7) + report.
  NEXT: message main (SubagentHandback, <=10 lines), STOP. Set 3b (README) is not mine.
- (3a) advisor (final check): the link test's control asserted PASS under the default unzip, which needs this
  container's wrapper -> now decided by behaviour (unpack with the default unzip, lstat: file -> PASS, link -> (b)'s
  text). u8fix-builder/run-plain.mjs runs the R71 tests with /usr/bin first on the test process's PATH: 13/13 pass
  (scratchpad s3a/plain-3a.txt). Mutants 1, 2, 8, 19 rerun: all bite (s3a/mut3a-r.txt). exp5 kept as
  u8fix-builder/exp5-link-write-through.mjs. NEXT: nine files again (s3a/all-3a-2.tap), recopy preflight.test.mjs,
  rewrite .sha256, fix report, message (name all four non-ruled choices + reading 1 in SEC-U8-2's terms).
- (3a) final: nine files 190/190 (360 s, s3a/all-3a-2.tap) on the final bytes; preflight.test.mjs recopied; .sha256
  rewritten (15 OK, from the worktree root and from the snapshot folder); gen-data 7 same; gate PASS (link made and
  removed); frozen empty; worktree .gate/ empty. SNAPSHOT FINAL: u8fix-set3a.sha256 sha256
  0436a45ec5af357a0662b964834df30274fad122530d4f6792ee437ea6c06663. Report updated (four non-ruled choices, reading 1
  in SEC-U8-2's terms, line numbers). Message = SubagentHandback. STOPPED after it; set 3b is not mine.
