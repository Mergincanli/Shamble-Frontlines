# Card: ci-diet (then docs-diet)

**Goal.** cs/ci-diet, Mustafa's CI-DIET of 7 December: `push` runs only for main in toolchain.yml and gate.yml; a
docs-only pull request into main skips toolchain's long work inside the job, failing closed; his answer recorded in
DECISIONS by script; the build plan's dated line. Then cs/docs-diet, with its own card.

**Branch.** `claude/wizardly-allen-r3jknt`, standing in for both; from main `1df65f7e`, main taken in at be080c2
(#108), 0bad0715 (#109), cbb0cf89 (#110) and ea46d22e (#112). Draft pull request #111. The work is in the worktree
`.gate/ci-diet-main-in`; the main folder stays at 6563820a until the merge (MERGE-FORM (a): a merge commit, then
`git merge --ff-only origin/main` there).

**Last pushed commit.** This card's commit: its pull request text is final. The next commit takes the card and the
fix diff out of the tree, with no marker; that head is the one for READY. Before: ea46d22e (main in; toolchain run
47942249244), fd95a556 (the workflow fix), fe50a965 (its test, `[skip ci]`), b2b33e6a (E2).

**His go.** For the three diffs at 50379c5 (7 December, 18:58 Amsterdam), quoted whole in the CI-DIET entry: six
workflow edits in Manual mode, the final text equal to that diff. For the fix diff (`.checkpoints/ci-diet-github-fix.diff`
at fe50a965), typed in this chat on 7 December, 23:08 UTC: "yea sure go for it"; one Edit, equal to the draft.
Whether each edit showed him the guard prompt is his to say.

**Next.** The card leaves; CI on that head; the advisor agent's look at it; READY on the board. After the merge: E3
and E4; the main folder takes main; the docs diet.

**Open questions for Mustafa.** On the pull request's card his Advisor asks him about making toolchain a required
check (6g), and where GATE-RETARGET goes (point 8).

**PR text** (final)
1. CI runs on a push only for main (toolchain.yml, gate.yml); `pull_request` unchanged; cache off, the network cut,
   both cargo test runs, the browsers and every pin byte for byte (the whole diff at 50379c5, his go).
2. A pull request into main whose files are all Markdown under `docs/` (`docs/LOOK_V2.md` aside: a test reads it)
   skips toolchain's long work inside the job; the check still reports; any doubt runs everything.
3. hosting/preview.mjs: find-pr ends quietly for a draft or a skipped hand-over (PREVIEW-FIX (b)); the runbook. It
   acts once merged: the preview workflow runs main's copy, so #111's draft heads still got a preview (run 47912984967).
4. His answer of 7 December in DECISIONS by script (DOCS-DIET, SMALL-FIX, BENCH-FREEZE, CI-DIET, AUDIT-BUGS); the
   build plan's dated line; STATUS lines 12 and 49; the REPO_MAP rows.
5. Evidence: E1, no run on 6563820a or cbb0cf89 (each pushed alone, no marker). E2 on #111: b2b33e6a's toolchain run
   47907385554 logged "not docs-only, ...: every step runs", then built and tested green; ea46d22e's 47942249244 and
   the final head's run (ids at READY). E3 (a docs-only pull request) and E4 (main's push run) only after the merge.
6. Tests: the docs-only test 12 of 12 (the step's own text in bash; red without the step, red without the base
   check), the hosting tests 193 of 193, the client suite 416 of 416, the map check, the gate PASS.
7. Reviews: security-auditor, S1 High (the skip never read the base: a docs-only pull request into another branch,
   moved to main, kept a green toolchain on untested code) and S2 Medium (the names find-pr reads were checked only
   when hosting/ changed), both fixed in the one pass under SMALL-FIX, S1 on his go; its one look at S1's fix:
   CLOSED, no new defect. infra-engineer: APPROVE.
8. Found at that look, outside the fix, not rated, there before #111: GATE-RETARGET. The gate's check 3 compares a
   pull request with its base branch, so a stacked pull request moved to main keeps a gate passed against its old
   base; the branch push runs that compared a new branch with main stop with this change. In STATUS's security line,
   with the skip's two stated limits (a docs path built at run time; a link named `docs/*.md`).
9. Not verified: a toolchain re-run after a base change should keep the old base (GitHub's re-run docs); to check
   after the merge with a stacked docs pull request.
10. Previews: about 190 to 232 deploys a month after, 215 to 262 before (infra-engineer's count), under 500.
11. After the merge other lanes keep push runs until they take main in; a pull request with a merge conflict runs
    nothing (GitHub docs), so take main in before a code push.

**Lows, not carried.** gate.yml lines 1-3 still say "every push" (his go covered the exact diff). find-pr could also
require the build step skipped before it reads a skipped hand-over as docs-only. The docs-only test sets the base
itself, so it does not pin the workflow's `BASE` line (deleting it fails safe; changing it needs his go).

Board add-on: active.
