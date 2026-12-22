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
