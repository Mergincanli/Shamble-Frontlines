# R1-FIX set 4 (R85, the image check): the builder's hand-back (2026-12-12)

The builder of R1-FIX's set 4, in the worktree `.gate/r1fix`, on top of set 3 (set 3's list 12 of 12 OK at the start;
the plan 595298 bytes). His Advisor picked R85 "keep" on the board. Built from the R85 bullet of "## Ruling: R1's
first attempt, row 2's key read and PF15 (2026-12-11)" and the coordinator's four settled traps. Nothing is committed.
No plan addendum: the generator reads R85 where that ruling wrote it, a section the precedence already names; the plan
is byte for byte set 3's.

## What was built
- **r1-run.ps1** (SHA-256 set 3 `cc158bf3ce117eeae782f55edc00142508d2e47b22b00db2f1f319e3cbbf4352`, set 4
  `c6ba4c1307f7231376152075e06308f6d82092308695cfae6f3ca66a5647bae4`):
  - Invoke-Row3 (:1057-1062): right after 'run 3 #1' passes, 'run 3 #3' on npt-rs; exit 0 with the one line of
    run.image's version (24.04) passes; exit 0 with any other one line stops with x3-image; any other result stops with
    row 3's own text. It runs before btime is read, so nothing is journalled at that stop.
  - Invoke-Row9 (:1266-1268 and the pass rule): 'run 9 #7' last in the loop; its one line of 24.04 with exit 0 joins
    the pass rule; a miss is row 9's second case, and its block `--- run 9 #7, exit <n>` with its lines is saved last in
    lg-checks.txt with the others (R64's save, unchanged).
  - The generated block: `$Commands` gains 'run 3 #3' (:56) and 'run 9 #7' (:68), each `. /etc/os-release; echo
    $VERSION_ID`; run.embed gains script_texts' x3-image and `image` (`{"version":"24.04","rs":"run 3 #3","lg":"run 9
    #7","ruling":"R85"}`); replay.embed gains the 97th walk.
- **tools/gen-data.mjs:** block `R1F85` (:1200) asserts R85's quoted words byte for byte and reads from them its
  command, its keys and their places, 24.04, x3-image's id and text ("RS does not run Ubuntu 24.04 (README step 9).
  Delete LG, then RS.", new, R85), LG's miss words, lg-checks.txt, its three walks, 26.04, exit 255, LG's block, its
  counts (96 without, 97 with), why and its proof, and its symbols bullet. Table `RULED13` appends R85's command to rows
  3 and 9's command cells (their third and eighth code spans; PICK takes them as 'run 3 #3' on RS and 'run 9 #7' on LG)
  and R85's words to both pass cells. run.script_texts gains x3-image; run.image the version; REPLAY_TABLE the walk "3:
  RS runs another Ubuntu" (R50, ending in x3-image), after row 3's other walks. ruling_u8_changes gains R85's record and
  RULED13's four (52 -> 57 records).
- **The 97 (trap 1):** R84's ruled step 3 block says "Its 96 practice walks"; R85 says "README step 3 says 97". R85's
  number is used and neither ruled section is edited. gen-data's R84 check now takes the count from the transcript: in
  build(), once the replay is made, rows.json's `r84_step3` is R84's ruled block with " Its 96 practice walks " replaced
  by " Its 97 practice walks " (the transcript's count; the ruled count asserted to occur once and to equal R85's
  "without" count), every other word byte for byte, and README.md is checked against it. R80's "The walk count stays
  96" is asserted as R85's count without R85; the replay is asserted to hold R85's count with it (97) and R85's walk.
- **README.md:** step 3 says "Its 97 practice walks" (:64). No other README word changes.
- **The data, regenerated** (same `--commit 366142389317e054090aaa136be2479d05ec3579`): commands.json, replay.json,
  rows.json (only `r84_step3`'s count) and the .ps1's block; d1.json, DROPPED.md and rs-ruleset.txt are set 3's.
- **The replay.json diff, in short:** 97 walks; the new walk is 10th, after row 3's; the base world gains the two
  version keys, each replying exit 0 with `24.04` (put last in run-rows' base, but key interning in the embed shifts the
  walk-only keys' and replies' indices by two); decoded, 94 of the 96 old walks are equal and the two R75 walks (every
  LG call failing) also fail LG's version read, which they never reach; sample.branches 97; sample.raw and rs_lines
  unchanged; texts 62 (x3-image).
- **Tests:**
  - run-rows: base replies for 'run 3 #3' and 'run 9 #7' (24.04); walks "3: RS runs another Ubuntu" (26.04),
    "3: RS's version unread" (exit 255), "9: LG runs another Ubuntu" (26.04); a new R85 test (data, call order, the
    three walks' ends, lg-checks.txt's last block, and three more answers run apart: two lines from RS, an empty line
    from RS, LG unread with exit 255); the replay test's count 97 (title renamed); the R80 data test's walk count
    R80's 96 plus R85's one.
  - preflight: a new test that PF9 checks the two new commands (both pass as they are; each named when it holds a
    double quote, or when node receives it changed); "97 of 97 branches", `\d+/97` and `${NAMES.length}` where 96
    was written; two titles renamed (PF12's and R56's L: "96" to "97").
  - frame: run.embed's keys gain `image`.

## Proof
- **Test files** (`node --test --test-concurrency=1` in tests/): 213 tests, 213 pass, 0 fail (set 3: 211). By title,
  2 added (the two R85 tests) and 3 renamed, none removed:
  - "the replay walk (PF12, U5): ... each of its 96 walks ..." now "... each of its 97 walks (R85's among them) ...";
  - "PF12: every walk of the transcript (96, R50's items) ..." now "(97, R50's items and R85's walk)";
  - "R56's L, measured: ... (PF1 to PF14, the 96 walks and the SAMPLE) ..." now "the 97 walks".
- **Gate:** `node tools/gate.mjs --no-smoke`: GATE PASS.
- **gen-data --check:** `same` for all seven outputs.
- **Frozen:** `git diff --stat d17acc97da3af789dce9dca7742add5a6d30ae80 -- spikes/netcode-proof` and `git status --short --
  spikes/netcode-proof` print nothing.
- **Form:** pwsh 7.7 parses r1-run.ps1 with 0 errors; 0 CR, 0 non-ASCII bytes, no byte-order mark; ascii and
  ps51-rules tests pass in the 213.
- **One mutant per new check (trap 3)** (r1fix-builder/mutants-r85.mjs; output r1fix-builder/mutants-r85-run.txt: 7
  BITES, 0 MISSED):

| Mutant | Caught by |
|---|---|
| RS's version check dropped (the x3-image stop) | the run-rows R85 test: "3: RS runs another Ubuntu" no longer stops ("a row's own stop (exit code 1)") |
| LG's check dropped from row 9's pass rule | the run-rows R85 test: "9: LG runs another Ubuntu" no longer stops |
| x3-image's text changed in the run embed | the run-rows R85 test ("its text"), and gen-data `--check --ps1 <copy>` (exit 1, the generated block differs) |
| the 97th walk dropped from the script's replay embed | preflight's PF12 test (expected 97, actual 96), and gen-data `--check --ps1 <copy>` |
| the 97th walk dropped from gen-data's REPLAY_TABLE (a copy) | gen-data: "R50: the replay reaches RS does not run Ubuntu 24.04 (README step 9). Delete LG, then RS." |

- **The command on this container, Ubuntu 24.04 (trap 4)** (r1fix-builder/os-release-check.mjs; record
  r1fix-builder/os-release-check-record.txt):
  - `sh -c '. /etc/os-release; echo $VERSION_ID'`: exit 0, stdout `"24.04\n"`, stderr empty.
  - `bash -c '. /etc/os-release; echo $VERSION_ID'`: exit 0, stdout `"24.04\n"`, stderr empty.
  - A 26.04-style stand-in (this system's os-release with VERSION_ID "26.04", VERSION, codenames and PRETTY_NAME set
    to 26.04's) in a scratch folder, bind-mounted over /etc/os-release in a private mount namespace of its own
    (`unshare -m --propagation private`), the exact command under `sh -c` and `bash -c`: exit 0, stdout `"26.04\n"`
    each. The same with only the path pointed at the stand-in: `"26.04\n"`, exit 0 each. /etc/os-release afterwards:
    byte for byte unchanged.
- **The real-OpenSSH run at set 4's head (trap 2)** (ossh-run3.mjs on the head's r1-run.ps1; the R87 mutants remade
  from this head, mutants-r87.mjs, both biting test 1 and gen-data's `--check` again; transcript
  r1fix-builder/ossh-run4-transcript.txt): items 1 to 7 PASS as at set 3 (the server's scratch key read and
  fingerprinted, the three empty ends, (b)'s denied line with stderr empty, the wrong pin's "Host key verification
  failed."); item 8 PASS: leg A returned nothing at 60.123 s with ssh's "timed out" line (window 55 to 75 s); leg B's
  ssh (pid 12767) alive at 90.092 s, stopped by that pid, Read-HostKeyLine then returned nothing; leg C returned nothing
  at 45.107 s (window 40 to under 55 s) with `ssh -G` showing `serveralivecountmax 3`. sshd pids 12525,
  12622 and 12655 and the listener pid 12678 each stopped by SIGTERM to its pid; port 22 free; no process of the run is
  left.

## Readings
1. **The clash (trap 1)**, resolved as above: R85's 97, the ruled sections untouched, R84's step 3 words with the
   transcript's count, every other word byte for byte.
2. **Two other count asserts moved with R85:** gen-data's R80 assert (96, now asserted as R85's "without") and run-rows'
   R80 data test (R80's 96 plus R85's one).
3. **The x3-image test's "nothing journalled":** the version read sits between the role check and btime, so a stop
   there writes no `done run 3 #2` line; R85 does not say so, the order makes it so.
4. **Two answers R85 names by rule, shown:** exit 0 with two lines stops with row 3's own text; exit 0 with one empty
   line stops with x3-image ("any other one line").
5. **lg-checks.txt:** run 9 #7's block is last, after run 9 #6's, as the loop's order is; R85's walk checks `--- run 9 #7,
   exit 0` with `26.04` under it, as ruled.
6. Nothing was refused this set. Notes edited with the Edit tool; evidence files written by `cp`/`sed` with absolute
   paths, one file per command; the drivers write their scratch files in the scratchpad; `unshare` ran only inside the
   os-release check, in a namespace of its own.
7. **The snapshot list** (r1fix-set4.sha256) covers every file that differs from set 3 (README.md, r1-run.ps1,
   commands.json, replay.json, rows.json, gen-data.mjs, frame, preflight and run-rows tests), the new evidence files
   (mutants-r85.mjs, mutants-r85-run.txt, os-release-check.mjs, os-release-check-record.txt, ossh-run4-transcript.txt)
   and this report; the plan is unchanged from set 3 and so not listed; the notes file r1fix-builder.md is left out.

## Not proved
- The two new commands on a real Hetzner RS or LG: their first run on a paid machine is the run day (this container is
  Ubuntu 24.04, as the record shows).
- Row 2's retries and its 15 minutes are walked by run-rows under PowerShell 7.7, not by the replay on his laptop's
  PowerShell 5.1 (as at 632868c8). (Set 3's line, still true.)
