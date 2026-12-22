# R1-FIX2, builder B (the script), set B1: notes as I go (2026-12-22)

Worktree .gate/r1fix2, detached at 16d5c7a0dc48f8c5048d6928257b95112ed40ca2, clean at the start.

## Plan (set B1)
1. The plan's new last section "## R1-FIX2: the builder's addendum (2026-12-22)": the two precedence bullets.
2. tools/gen-data.mjs: read the ruling's block, assert each string in its place; new data (run.row11, run.retry,
   run.lines 1a, 2, 3, run.script_texts x3-login, pf15's jump and copy, pf9's typed line), the cells of rows 1a, 2, 3,
   11, 16, 19, PF9 and PF15, rows.json's R92 entries, ruling_u8_changes' new records, precedence, RUN_ROW_IDS, the
   replay table.
3. tests/run-rows.test.mjs's walks that the replay is built from (the ruling's "Walks and tests that must change");
   frame.test's row list loses 11.
4. r1-run.ps1's hand-written part: Invoke-RemoteRetry and the 25 calls (R89), rows 1a and 2 (R90), row 3 (R91), row 11
   (R88), PF9 (e) and PF15 (c), (d) (R93).
5. README.md (R92). Then regenerate; --check says same seven times.
6. Direct checks in pwsh; the final checks; b1.sha256; b1-report.md; the hand-back.

## Log
- Baseline (before any change): the whole test set started 15:28 UTC, output in the scratchpad (b1-baseline.tap).
- Baseline done, 15:37 UTC: tests 213, pass 213, fail 0 (568 s).
- 15:44 The plan's addendum is in (numstat 12 added, 0 deleted). gen-data.mjs reads the ruling's block (FIX2B, FIX2,
  RULED14); README.md has R92's six changes; the five walks and "3: no login" are in run-rows.test.mjs; frame.test's row
  list lost 11. Every assert of the generator passes; the outputs are not regenerated yet.
- Checked by reading: 16r and 16 #2's guard both read server.chain.log as npt, plainly; no walk of a retried call
  answers 255 except the ruling's own and the two R75 walks, whose LG rows are skipped; `--commit` is recorded only.
- 15:44 r1-run.ps1: all 25 calls go through Invoke-RemoteRetry, row 11 records (R88), PF9 (e) and PF15 (c), (d) are in.
  gen-data --check: `same` seven times; the parser: 0 errors; ascii and ps51-rules: 13 of 13. The full run started
  15:44 (scratchpad b1-full1.tap).
- Direct checks, whole walks through the real script in pwsh 7.7 (scratchpad b1-direct.mjs, b1-direct2.mjs, their
  stand-ins run-rows.test's own):
  - 8 #1 always 255: 11 calls, 300 s of waits, row 8's text. 3 #1 always 255: 3 calls, 60 s, x3-login. 3 #3 always 255:
    11 calls, x3-login. 9 #2 to #7 always 255: #2 11 calls and the five others 1 each (16), row 9's second text.
  - 3 #1 at exit 1 and 9 #2 at exit 2: 1 call each, their own texts.
  - 12 #2 always 255 (11 sends, 22 journal lines), 12r then live and ended, 13 #1 at 255 once: Done; 13 #1 had its own
    budget.
  - Two outages of 4 minutes (6 #1 and 8 #1, 8 times 255 each): Done. 8 #1 saves LG's key, drops, then answers: Done.
  - Every retried call lost once in one walk (24; 19 #2 in a walk of its own): Done; 10 #2's stdin the same each time.
  - 16 #2 lost after RS ran it (255, then the guard's exit 1), 16r live: Done.
  - Row 11: 200, 301, `000` with exit 28 go into summary.txt as they are; 255, two lines, other text, four digits and an
    empty line read `no answer`; 1 call each; every walk goes on to Done.
  - Row 1a: empty, `x`, ` Y `: goes on; `?`, ` N `: stops. Row 2: two misses then right: Done; three misses: stops; a
    miss after the 15 minutes: stops at once, no miss line. run.lines 3 is printed once, right after row 3's journal line.
- PF9 (e) and PF15 (c), (d) (scratchpad b1-pf.mjs, b1-pf.out):
  - (e) with this container's node: passes; CR LF passes; a byte-order mark, two line ends, none, a changed byte, no
    answer and exit 1 each print PF9's text with "the input line of run 10 #2".
  - (c), (d) on fakes: no file, two lines and a key with another case fail the part alone; (a), (c), (d) together print
    three texts, (a)'s first; the fetch known_hosts is gone before each of the two calls.
  - (c), (d) with OpenSSH 9.6p1 against a sshd on 127.0.0.1 that lets nobody in (the host and its line swapped in, the
    second host still 198.51.100.20): both pass; in a folder with a space (c) fails and (d) passes; with the ProxyJump
    line taken out (c) fails.
- 15:47 gate.mjs --no-smoke: GATE PASS (the worktree has no tools/node_modules: a link to the main folder's, same lock
  file, was made for the run and removed after it). The frozen-folder checks print nothing.
- 15:53 The full run: tests 213, pass 193, fail 20 (515 s; scratchpad b1-full1.tap). Each failure read: all are places
  that pin what this set changes, or stand-ins that do not know the new calls (the list is in b1-report.md).
- 16:00 A scratch copy of preflight.test.mjs whose fake ssh, scp and node know R93's calls: 45 of 50 pass; the five left
  are the mutants of rows 1a and 11 (3) and R83's tests 9 and 10. gen-data --check again: `same` seven times.
- 16:02 r1fix2/b1-report.md is written. Next: b1.sha256, then the hand-back. Set B2 comes by message.
- 16:06 The direct checks' drivers and output are in r1fix2/ (b1-*.mjs, b1-*-out.txt). One walk more: 13 #1 always 255
  makes 11 calls and stops with row 13's text; no retried call follows. b1.sha256 is written after this line; set B1
  ends here.

# Set B2 (started by the coordinator's message; B1 is pushed at 7f38b952)
Plan: (1) move what the 20 failing tests pin, from the ruling or the data; the base walk's row 11 answers 301; (2) the
ruling's tests 1 to 12 by number, test 12 proved on a sample; (3) the mutants, each in a copy of the script, with the
test that catches it; (4) b2-report.md, b2.sha256, the final checks, the whole set.
- 17:43 back after the usage limit's cut. The shell now starts in A's worktree (r1fix2-rehearsal), so each command enters
  mine first; git gets a command of its own, without a folder change.
- 17:58 step (1) done: the 20 tests' pins moved (run-rows, frame, preflight), the base walk's row 11 answers 301, the
  data regenerated: r1-run.ps1 is now 5e9a0023...4d368e (only replay.embed changed), --check `same` seven times.
- (The step (1) line above was written at 17:49, not 17:58.)
- 17:55 the whole preflight.test.mjs: 50 of 50. Step (2) done: tests 1 to 10 in run-rows.test.mjs, 11 in
  preflight.test.mjs, 12 in coverage.test.mjs; test 12's answers.json half fails until A's file is in the tree
  (b2-answers-proof.mjs: the draft misses three keys, the ones R88 and R89 changed; with those renamed it passes; with
  one key out, or no file, it fails).
- 17:58 step (3): b2-mutants.mjs makes the ruling's 19 mutants (23 forms) and 9 of mine, each in a copy of the script;
  first run 31 of 32 caught, one not made (its place was found twice), and 16 #2's prefix caught by a helper's assertion,
  not by the guard's own: both mended, all run again (b2-mutants-out.txt).
- 18:00 all the mutants again: 32 of 32 caught, each on an assertion of its named test (b2-mutants-out.txt).
- 18:01 the whole set started (scratchpad b2-full.tap). gen-data --check: `same` seven times. The frozen folder in this
  worktree against its tree at d17acc97, by blob: 464 files, none differs, none too many. gate.mjs --no-smoke: GATE PASS
  (the temporary tools/node_modules link again, removed after it). b2-report.md is written but for the counts.
- 18:09 the whole set: 227 tests, 226 pass, 1 fails: test 12's answers.json, which waits for A's file (495 s). --check
  after it: `same` seven times; the frozen folder again: nothing differs. b2-report.md is complete. b2.sha256 is written
  after this line; set B2 ends here, unless the last read changes something.
