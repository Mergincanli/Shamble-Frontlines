# R1-FIX set 4 (R85, the image check): netcode-architect review (2026-12-12)
Diff: a65049ce..0d9bea36 on claude/netcode-proof-test-plan-hcky5g. One review (lean rules); the security-auditor in
parallel. The main folder's HEAD is d1752102 (a notes-only checkpoint after 0d9bea36: `git diff --stat 0d9bea36 HEAD --
spikes/netcode-proof-run` is empty), so file:line below is the spike at 0d9bea36.

## Status
- [x] read R85's bullet (run-script-plan.md:5450-5467) and the builder's report
- [x] r1-run.ps1 diff: row 3 and row 9 (Q1)
- [x] the command on Ubuntu images (Q2)
- [x] the 97th walk and counts: gen-data, replay, SAMPLE, check-results (Q3)
- [x] other points (Q4)
- [x] verdict

## VERDICT: APPROVE (no Critical, High or Medium; three Lows as optional follow-ups)

## Findings, ranked
### L1 (Low): the R85 command has not run through a real sshd login
- The proof is `sh -c` and `bash -c` run directly on this container (os-release-check-record.txt:1-11). That is what
  sshd does with the login shell, but no item sends the command over ssh. ossh-run4 covers R81/R87's items 1-8 only
  (grep for os-release/VERSION_ID in ossh-run4-transcript.txt: 0 hits).
- The risk is small: 'run 3 #1' already needs exactly one line `rs` through the same login (bash, rs.yaml:19 and
  lg.yaml:17), and it runs just before 'run 3 #3' (r1-run.ps1:1055-1056). Shell noise would stop row 3 there first.
  The builder's "Not proved" says so too (report :115-117).
- Fix (optional follow-up): a container item that logs into a scratch sshd as a bash user with a scratch key and sends
  `$Commands['run 3 #3']` the way Invoke-Remote does; expect exit 0 and the one line `24.04`.

### L2 (Low): the README count is set by changing a shared object in build()
- gen-data.mjs:2307 assigns `R1F.r84.readme.r84_step3.words` inside build(). rows.json gets the new words only because
  rowsJson.readme spreads `...R1F.r84.readme` at load time (gen-data.mjs:1736), a shallow spread that shares the
  r84_step3 object.
- It works: --check prints `same` for all seven outputs (run here), and coverage.test.mjs:545 fails if rows.json's count
  ever differs from the transcript. But the result depends on that sharing and on the order things run.
- Fix (optional follow-up): in build(), set `rowsJson.readme.r84_step3` itself, next to the assert.

### L3 (Low, wording): "nothing journalled" is wider than what is tested
- The R85 test's title says "nothing journalled" (tests/run-rows.test.mjs:2717). The x3-image stop does write lines:
  - row 2 wrote `start` and `done run 2 #1` before it (r1-run.ps1:1041-1042);
  - Complete-RunStop writes `stop run 3 row stop` (:2546).
- Only the T0 line (`done run 3 #2`) is missing, and that is all the test asserts (:2736). The builder's report (reading
  3) says it precisely.
- Fix (optional follow-up): change the title to "no T0 journalled".

## Answers
### Q1: placement and restarts: correct
- **Order in row 3:**
  - 'run 3 #1' and its check (r1-run.ps1:1055-1056).
  - Then 'run 3 #3' (:1060).
  - Then its two stops: count/exit at :1061 (row 3's text); value at :1062 (x3-image).
  - Then 'run 3 #2' (btime, :1063).
  - Then the T0 journal line (:1079).
  - So an x3-image stop never reads btime and never writes `done run 3 #2`. F is unchanged: it is measured right
    after 'run 3 #2' returns (:1063-1064), and the extra call comes before it.
- **Order in row 9:** 'run 9 #7' is last in the loop (:1267). It joins the pass rule last (:1275). On a miss, R64's
  save walks `$out` in order (:1279-1285), so lg-checks.txt holds `--- run 9 #7, exit <n>` last. Row 9 is in run.early,
  so the miss takes Complete-EarlyStop's results path (:3387, :2510-2530).
- **A first start:** Invoke-RunSteps runs rows 0 to 13 in order (:2437-2457). Row 2 ends by writing `start` and
  `done run 2 #1` (:1041-1042). An x3-image stop then goes through Complete-RunStop (:2537-2561):
  - it writes the `stop run 3 row stop` line, as every row 3 stop does. So the pair's journal holds `start`,
    `done run 2 #1` and that stop line; only the T0 line `done run 3 #2` is absent (L3);
  - it deletes the run's known_hosts (R43);
  - it prints the text and contacts no machine.
- **A restart:** row 3 runs again on every start. It is not in lg_skip, and the loop at :2437 has no journal skip for
  it. Both new commands only read (cat-like), so re-running them changes nothing.
  - An x3-image stop never fixes T0, so a pair whose first start stopped there has no `done run 3 #2` to compare.
  - On a restart after `sent run 16 #2`, R75 skips row 9 (:2441-2448). The earlier start must have passed row 9,
    'run 9 #7' included, to reach row 16.
- **A 26.04 RS:**
  - LG and RS both exist by then (README step 9, :142-148: LG first, then RS).
  - The stop comes at the second remote call after row 2's confirmation (cat, then the version read). Nothing is
    written on either machine. The time cost is a few seconds beyond row 2, and the text says to delete LG, then RS.
  - If 26.04's build broke the npt login or /etc/npt/role, 'run 3 #1' stops first with row 3's own text: the same row,
    the same cost, only other words.
- **Nothing half-done:** nothing is written remotely. lg-checks.txt is saved before row 9's stop (Save-RunOutput,
  :1285). Row 3's stop has no results path (row 3 is not in run.early), which is right for a wrong machine.
- **Tests:**
  - The run-rows R85 test (tests/run-rows.test.mjs:2717-2753) checks:
    - the call order (3 #1, 3 #3, 3 #2) and each version read happening once;
    - row 9's loop order with 9 #7 last;
    - neither stop reading btime or journalling T0;
    - lg-checks.txt ending with `--- run 9 #7, exit 0`, then `26.04`;
    - two lines from RS giving row 3's text, an empty line giving x3-image, and LG with exit 255 giving row 9's second
      text.
  - The 26 journal-planting walks reach row 3 on the base reply (24.04), so restarts pass through the new read.

### Q2: the command on real Ubuntu cloud images: firm
- **Which shell:** sshd runs `<login shell> -c '<command>'`. npt's login shell is /bin/bash on both machines (rs.yaml:19,
  lg.yaml:17), so on the paid machines the command runs under bash. Under both bash and sh (dash), on this container
  (Ubuntu 24.04.5), it gives exit 0 and stdout "24.04\n" (os-release-check-record.txt:1-11).
- **Point releases:** the container is at point release .5 and VERSION_ID is still "24.04" (record :1). The point
  release lives in VERSION and PRETTY_NAME, so a newer 24.04.x image still passes.
- **The quoting:** os-release(5) (freedesktop, fetched 2026-12-12) says:
  - quotes are optional for values without special characters;
  - the file "can be sourced from Bourne shell scripts";
  - VERSION_ID holds no spaces (0-9, a-z, A-Z, ".", "-", "~", "^", "+", "_").
  So the shell strips Ubuntu's double quotes, and the unquoted `echo $VERSION_ID` cannot split into more than one
  word.
- **The file itself:** /etc/os-release "should be a relative symlink to /usr/lib/os-release" (same page); `.` follows
  the symlink.
- **No upgrade during the build:** package_upgrade is false on both (rs.yaml:10, lg.yaml:9), so base-files does not
  change during the build. Within the 24.04 series VERSION_ID would not move anyway.
- **The exit status:** it is echo's.
  - With os-release missing (impossible on Ubuntu, where base-files is Essential), bash's `.` returns 1 and goes on,
    printing one empty line with exit 0: x3-image. Dash would exit 2: row 3's text.
  - Both stop. The empty-line case is tested (run-rows :2746-2750). The bash-against-dash behaviour of `.` on a
    missing file is from memory, not checked; neither case can happen on Ubuntu, and both end in a stop.
- **The exact-line rule:**
  - It needs exit 0, a count of exactly 1 and a case-sensitive `-cne` against run.image.version (r1-run.ps1:1061-1062,
    :1275).
  - Windows' line split drops the LF, and Linux's echo writes no CR, so nothing else comes back in the line.
  - Login noise would have failed 'run 3 #1' first (L1).
- **The Windows side:**
  - The command sits in a single-quoted PowerShell string (:56, :68), so PowerShell never expands `$VERSION_ID`.
  - `$` already appears in other remote commands (run 10r #1 and others, :87-93).
  - gen-data asserts the command has no double quote and no backslash (N30, in the R1F85 block).
  - PF9 hands every embedded command to node through 5.1's native passing. The new preflight test shows that both
    commands pass, and that each is named when it is edited.

### Q3: the 97th walk and the counts: consistent, nothing weakened
- **The replay, decoded old against new (scratch script, read-only, on `git show` copies):**
  - 96 to 97 walks: one added, "3: RS runs another Ubuntu", at index 9 (10th); none removed; the old order kept.
  - Keys go from 98 to 100 and the pool from 146 to 148. The base world gains exactly the two version keys, each
    replying `{status 0, ["24.04"]}`. No other base reply changed, and the base's other fields are the same.
  - 94 old walks decode the same.
  - The two R75 walks (every LG call fails) differ only by an added `npt-lg <version cmd>` reply of 255. They never
    reach it, because R75 skips row 9.
  - The new walk replies `26.04` on the RS key and expects code 1, row 3, the last line x3-image.
- **The SAMPLE:**
  - sample.raw, sample.rs_lines and sample.lists are unchanged (the same decode). sample.branches is 97.
  - SAMPLE-branches.txt does more than "gain a line": every line's "/96" becomes "/97", and the lines after the 9th move
    down one place. check-results builds the whole expected list from replay.walks (check-results.mjs:180-184), with no
    fixed count, and that file is untouched by the diff.
  - preflight.test.mjs:779 asserts "97 of 97 branches as expected", and :826 asserts NAMES.length 97.
  - A SAMPLE made at an older commit fails on purpose, and a new commit needs a new preflight anyway.
- **R84's count, taken from the transcript:**
  - Load time skips only r84_step3 in the README check (gen-data.mjs:1044-1048). It asserts that the ruled block names
    its count once.
  - build() replaces only ` Its 96 practice walks ` with the transcript's count (:2304-2309). It asserts:
    - that the ruled count occurs exactly once;
    - that it equals R85's "without" (96);
    - every other word byte for byte against README.md (r84Misses).
  - build() runs in both --check and write mode (:2644, :2669).
  - This is R84's own rule: R84's head (parsed at gen-data.mjs:1023) says "The walk count is the transcript's
    (data/replay.json's walks), asserted by the README test". The "96" was the transcript's count when R84 was ruled.
  - The only "Its 96 practice walks" left in any output is R85's own explanation record (commands.json
    ruling_u8_changes[52].readme_step3). README.md, rows.json and r1-run.ps1 have none.
- **R80's count, moved:**
  - Before: walks.length == R80's 96.
  - Now (gen-data.mjs:2297-2300): R80's 96 == R85's "without"; walks == R85's "with" (97); R85's walk is present; and
    with == without + 1 (the R1F85 block).
  - run-rows :2369-2370 matches: R80's count + 1, and R85's walk present once.
  - Neither the old check nor the new one would catch one walk swapped for another at the same count, so nothing is
    weaker. My decode shows no swap.
- **--check, run here (read-only mode, gen-data.mjs:2639-2666):** `same` for all six data outputs and for r1-run.ps1's
  generated block.
- **Mutants (mutants-r85-run.txt):** 7 BITES, 0 MISSED, over 5 mutants. Read the script: each anchor is asserted to
  occur once, and gen-data's mutant runs on a copy against the worktree plan.

### Q4: other netcode points: none blocking
- **Extra time:** one more full ssh handshake per start at row 3, and one through the jump at row 9 (no
  ControlMaster), a few seconds each. No bound is that tight:
  - row 2's deadline is checked before row 3;
  - row 9's T0 + 45 applies only to Wait-BuildDone (:1259);
  - F is measured after 'run 3 #2'.
- **A stall** in either call is bounded by the run config's ServerAlive pair (R48, set 1's review).
- **One more chance of a transient 255** in row 3, which prints row 3's "Delete LG, then RS" text, also on restarts
  late in a run. This is the same class as 'run 3 #1' and 'run 3 #2' today, and R85 rules it. No change.
- **LG on another Ubuntu is found only after LG's build** (row 9, up to T0 + 45). The ruling chose row 9. Hetzner bills
  by the started hour (from memory, not checked), so an earlier find (row 8) would not cost less. No change.
- **Where the new lines run under PowerShell 5.1:** so far they have run only under pwsh 7.7 (run-rows). Their first 5.1
  run is his next preflight's PF12 replay, which costs nothing and comes before any machine exists. On 5.1 it walks:
  - the pass branches of row 3's compare (:1061-1062) and row 9's `$ver` term (:1275): every walk past row 9 ("on
    time" and the others) gets the base reply 24.04;
  - the x3-image stop (:1062): the 97th walk;
  - row 9's miss path with run 9 #7's block in lg-checks.txt: "9: not lg" and "9: user data not UTF-8"
    (REPLAY_TABLE), where the block is `exit 0` with 24.04.
- **What 5.1 never walks:** row 3's unread stop (:1061 true) and `$ver` alone failing row 9. These are run-rows walks,
  not replay walks. This is the same gap as row 2's retries (set 1's F3), and the code is plain comparisons that
  behave the same in 5.1.

## Checked again by me (read-only)
- **r1-run.ps1's hash:** SHA-256 at 0d9bea36 (via `git show`) and in the working tree is
  c6ba4c1307f7231376152075e06308f6d82092308695cfae6f3ca66a5647bae4, the report's (:11).
- **gen-data --check:** `same` for all seven.
- **ossh-run4 item 8, spot-checked against the transcript:**
  - leg A: ELAPSED 60.123, "timed out" (:105-107);
  - leg B: ssh pid 12767 alive at 90.092 s, then gone (:112-114);
  - leg C: ELAPSED 45.107, with `ssh -G` showing `serveralivecountmax 3` (:119-121, :174).
  - This is only confirmatory for R85: the diff has no hunk in run.fetch, so R85 leaves the fetch config as set 3 made
    it.
- **CI on 0d9bea36 (gh api check-runs):** gate success, smoke success, toolchain still in progress when I read it.

## Not checked by me
- **The spike's test suite:** I did not rerun it. The builder reports 213/213. CI does not run it either: no hit for
  spikes, `--test` or netcode-proof-run in .github or tools/gate.mjs.
- **A real Hetzner image:** not read. The 24.04 evidence is the container's 24.04.5 plus os-release(5).
- **Two points from memory, not checked:** Hetzner's billing by the started hour, and bash and dash on a missing file.
