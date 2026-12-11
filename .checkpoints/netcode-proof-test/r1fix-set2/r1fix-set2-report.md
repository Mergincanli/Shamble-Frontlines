# R1-FIX set 2 (R86): the builder's hand-back (2026-12-11)

The builder of R1-FIX's set 2, in the worktree `.gate/r1fix`, on top of set 1 (committed by the main session as
4d2442b1; the worktree's set 1 files matched set 1's snapshot, 19 of 19, at the start). Nothing is committed. Built
from the ruling's bullet "**R86 (preflight again on the run day: his pick, since it changes his 2a):**" as the main
session's message lists it. Mustafa has not answered R86; it is built all the same, and the main session decides
whether set 2 goes into READY. R85 is not built. No script part (R86: "No script part either way").

## What was built
- **README.md:** step 9's first bullet is R86's block (`r86_step9_preflight`), right before R84's Ubuntu bullet
  (:143-145); step 9's title ends "(about 9 minutes)" (:142); the run day's when-you-start heading ends "(about 18
  minutes)" (:109); the intro says "about 18 minutes when you start" (:6) and "About 29 minutes of yours in all." (:8);
  step 9's map line adds `ruling R86` (:267). Nothing else in the README changed (`diff` against set 1: these five
  places only).
- **tools/gen-data.mjs:** block `R1F86` reads R86 in place and asserts its quoted words (with 29 = his 2a's 28 + about
  1 minute), its one-line block, its "His minutes, on keep" bullet (step 9's title, the start heading, the intro's two
  phrases, the coverage figures 3, 18 and 8 with 29 in all, step 9's entry 9, the map id; their sums and agreements
  checked), "On drop" and "No script part either way"; `r86Misses` checks all of it against README.md (read for the
  assert only). rows.json's readme gains `r86_step9_preflight` (step 9, ruling R86, its words, first bullet, before
  "**Ubuntu 24.04 for both.**") and `r86_minutes` (title, heading, intro, parts, total, step entry, map id, ruling R86);
  commands.json's ruling_u8_changes lists R86 (its words, minute, totals, block, minutes words and figures).
- **Regenerated** (same `--commit 366142389317e054090aaa136be2479d05ec3579`): only data/commands.json and
  tests/rows.json change; r1-run.ps1 (its generated block too), replay.json, d1.json, DROPPED.md and rs-ruleset.txt are
  byte for byte set 1's.
- **tests/coverage.test.mjs:** PART_MINUTES 3, 18 and 8 with TOTAL_MINUTES 29 (a comment names his 2a's 28 and R86);
  the minutes check also requires the intro's "about 18 minutes when you start"; the minutes list's step 9 entry is 9
  (in the minutes test and in test 16); the map's known ids admit `ruling R86` (from rows.json); a new test for R86
  (its bullet at its place, the figures, the map line, R86 in ruling_u8_changes, and seven in-test mutations each a
  miss, the four minute ones a miss of the minutes check too).
- **tests/preflight.test.mjs:** the R61 test's body also covers R86's record and rows.json's `r86_*` entries (its title
  is unchanged).

## Proof (set 1's list)
- **Test files** (`node --test --test-concurrency=1` in tests/): 211 tests, 211 pass, 0 fail (set 1: 210). By title:
  one added (the R86 test); two renamed, not removed, because their titles state his minutes: "README: his minutes,
  summed by part, are 2a's 28 (3 ..., 17 ...)" now reads "are R86's 29 (his 2a's 28 and R86's minute: 3 ..., 18 ...)",
  and R1-FIX test 16's "his minutes stay 3, 17 and 8 (28 in all)" now reads "his minutes 3, 18 and 8 (29 in all, R86
  kept: set 2)".
- **Gate:** `node tools/gate.mjs --no-smoke`: GATE PASS.
- **gen-data --check:** `same` for all seven outputs.
- **Frozen checks:** `git diff --stat d17acc97da3af789dce9dca7742add5a6d30ae80 -- spikes/netcode-proof` and `git status
  --short -- spikes/netcode-proof`: both print nothing.
- **Form check** (as set 1 reads it): pwsh 7.7 finds 0 parse errors in r1-run.ps1 (unchanged from set 1); 0 CR, 0
  non-ASCII bytes, no byte-order mark; tests/ascii.test.mjs and tests/ps51-rules.test.mjs pass in the 211.
- **The plan:** byte for byte set 1's (the addendum unchanged at the end; `cmp -n 573441` against 36614238: same).
- **R61 over the new texts:** the R61 test, now over R86's record and entries too, passes.
- **README mutants, one per new word block** (r1fix-builder/mutants-r86.mjs: each mutant on a copy of the two spike
  folders, the README test file run there; output r1fix-builder/mutants-r86-run.txt): 8 BITES, 0 MISSED.

| README mutant | Caught by |
|---|---|
| R86's bullet: a word changed | the R86 test |
| R86's bullet: gone | the R86 test |
| R86's bullet: moved after R84's Ubuntu bullet | the R86 test and R1-FIX test 16 (R84's Ubuntu bullet is then not before "**LG first.**") |
| step 9's title back to about 8 minutes | the minutes test, test 16, the R86 test |
| the start heading back to about 17 minutes | the minutes test, test 16, the R86 test |
| the intro back to "about 17 minutes when you start" | the minutes test, test 16, the R86 test |
| the intro back to "About 28 minutes of yours in all." | the minutes test, test 16, the R86 test |
| step 9's map line without `ruling R86` | the R86 test |

gen-data refuses each of these READMEs too (`r86Misses` runs at every generation; not recorded as a mutant run).

## Readings and misses
None changes a remote command, a stop rule or one of his steps' commands.
1. **Two test titles renamed** (above): their titles carried his 2a figures, which R86 changes. The test bodies keep
   every assertion, with R86's figures.
2. **The minutes check gained one check** the ruling's list implies (the intro's "about 18 minutes when you start"):
   before, only the total and the headings were checked, so the intro's start figure could drift.
3. **The R61 test's title** still names R81 to R84; its body now covers R86 too (kept, so as not to rename a third
   test).
4. **Point 6's reach words for his Advisor** (with R86 kept: "It runs again just before you create the machines
   (README step 9), ...") are not README words and are not built anywhere; they are his Advisor's to pass on.
5. **Not built:** R85 (by a separate message, after the review pass). If Mustafa drops R86, set 2 is simply left out:
   set 1's files are its base, byte for byte.
6. **Refused or outside the rules' letter:** nothing was refused this set. Notes were edited with the Edit tool; one
   `cp` copied the mutant output into the notes folder; mutants-r86.mjs writes its copies in the scratchpad and removes
   each after its run.
7. **The snapshot list** (r1fix-set2.sha256) covers every file that differs from set 1 (its six changed files, the two
   new mutant files and this report), worktree-relative; the growing notes file r1fix-builder.md is left out, as in
   set 1.
