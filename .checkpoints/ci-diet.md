# Card: ci-diet (then docs-diet)

**Goal.** Mustafa's two clean-ups of 7 December, one after the other.
1. cs/ci-diet: `push` runs only for main in `.github/workflows/toolchain.yml` and `gate.yml`; a docs-only change
   skips toolchain's long work inside the job, failing closed; his answer of 7 December recorded in
   `docs/DECISIONS.md` by script; one dated line with his CI-DIET words in the build plan's CI row.
2. cs/docs-diet: STATUS at most 6,000 bytes, one status file per lane under `docs/status/`, REPO_MAP under
   25,000 bytes, DECISIONS' entries of 29 November to 2 December moved whole to `docs/archive/`.

**Branch.** `claude/wizardly-allen-r3jknt` (the only branch this session may push), standing in for `cs/ci-diet`,
then `cs/docs-diet`. From main `1df65f7e`; main taken in at be080c2 (#108), 0bad0715 (#109) and cbb0cf89 (#110).

**Last pushed commit.** cbb0cf89 (the main-in of 411d6007); this card's commit follows it.

**Where the work is.** The worktree `.gate/ci-diet-main-in`, detached at the branch's head, pushing with
`git push origin HEAD:claude/wizardly-allen-r3jknt`. The branch changes `.github/`, so the main folder takes no plain
merge of main (CLAUDE.md, Never; the guard asks him): it stays at 6563820a until the CI diet merges.

**The exact text, beside this card** (his go names them): `.checkpoints/ci-diet-github.diff`, `ci-diet-hosting.diff`
and `ci-diet-test.diff`. All three leave the tree before READY.

**His go (typed in this chat, 7 December, 18:58 Amsterdam).** The three diffs beside this card at 50379c5, the
hosting script, CI-MAIN (a): the skip on pull requests only, main running everything on every push, and READY-GAP
(a): his Advisor marks the draft ready before the builder's last push, with (b), a re-run of that head's `toolchain`
run, when it was marked ready after the last push. Quoted whole, by script, in the CI-DIET entry. PREVIEW-FIX (b)
inside this change-set; MEDIUM-REF (a).

**Done.** Part 1, 5a331e45: the hosting files and runbook, DECISIONS (+25), the plan line, STATUS line 12, three map
rows; its push runs, on the old workflow, green (toolchain 47887635562, gate 47887635408). Part 2, 6563820a: the
workflow edits in Manual mode, each a guard prompt he allowed (six, as my second edit stopped three steps short);
every hunk of the diff beside the card at its line, that diff reverses cleanly from the tree, toolchain 43 added and
2 removed, gate 1 added; the docs-only test back (9 of 9; red without the step) with its map row. Client suite 413 of
413, hosting 193 of 193, map check 287 entries for 116 paths, DECISIONS verify OK, gate PASS. Main-in cbb0cf89:
DECISIONS both sides whole, by script (the five entries of his 14:13 answer above main's two of his 12:28 message);
every other file merged on its own (equal patch ids both ways). On the merged tree: verify OK, docs-only test 9 of 9
(no new code of #110 names a skipped file), map check OK, gate PASS.

**E1** (a push to a branch with no pull request starts no run): none for 6563820a or cbb0cf89 at 19:34 UTC; the
branch's newest runs are part 1's push runs of 18:11 UTC. Before: c9d6175's 47850084855 and 47850084787, and part 1's.

**Size.** 449 changed lines, as planned: toolchain.yml 45, gate.yml 1, the hosting files and runbook 147, the
docs-only test 220, DECISIONS 25, the build plan 2, STATUS 2, REPO_MAP 7. Stop line 480 (CI-SIZE (a)).

**Next.** His Advisor opens the draft pull request (E2: code runs everything, the step prints "not docs-only"; its
preview run uses main's old script); review by security-auditor and infra-engineer with paragraphs A and B; one fix
pass; the advisor agent's look at the final head; the card and the three diffs leave; READY. After the merge: E3 on
the docs diet's head (toolchain green without the long work; preview.yml ends quietly), E4 on main's push runs.
Other lanes keep push runs until they take the new main in (a run reads the pushed commit's workflow).

**Docs diet (planning; its own card once the CI diet merges).** Plan revision 1: the advisor agent's APPROVE with 13
conditions, written in. Caps: STATUS 6,000 bytes, lane files 10,000, lane 1 15,000 and kit 25,000 (LANE-FIT (a)),
docs/status/drafts.md 10,000 (DRAFTS-HOME (a)); stop line 2,600 (DOCS-SIZE (a)), counted at every push. Ledgers at
9f03a931: carry 393, notid 323, drop 205 rows; 375 items carried; the no-id rows (ledger D) written, not yet merged.
Build from the main that holds this change; re-measure there and stop if a cap breaks.

**Open questions for Mustafa.** None. On the pull request's card his Advisor asks him about making toolchain a
required check (a repository setting, his paste 6g).

Board add-on: active.
