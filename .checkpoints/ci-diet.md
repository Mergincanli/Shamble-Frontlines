# Card: ci-diet (then docs-diet)

**Goal.** cs/ci-diet, Mustafa's CI-DIET of 7 December: `push` runs only for main in toolchain.yml and gate.yml; a
docs-only pull request skips toolchain's long work inside the job, failing closed; his answer recorded in DECISIONS
by script; the build plan's dated line. Then cs/docs-diet, with its own card.

**Branch.** `claude/wizardly-allen-r3jknt`, standing in for both; from main `1df65f7e`, main taken in at be080c2
(#108), 0bad0715 (#109), cbb0cf89 (#110) and the commit after this card's (#112). Draft pull request #111. The work
is in the worktree `.gate/ci-diet-main-in`, pushing with `git push origin HEAD:claude/wizardly-allen-r3jknt`; the
main folder stays at 6563820a until the merge (MERGE-FORM (a): a merge commit, then `git merge --ff-only origin/main`).

**Last pushed commit.** The merge of main 6bf2b80c (#112, lane 3's snap step; REPO_MAP and STATUS merged clean)
on top of this card's commit, which holds the workflow edit; CI runs on #111 at that merge. Before: fe50a965 (the
fix's test and docs lines, `[skip ci]`: the base test is red alone), b2b33e6a (E2, toolchain run 47907385554). The
three diffs left at 3acd9773 (DIFFS-OUT (a)); history keeps them at 50379c5.

**His go** (typed in this chat, 7 December, 18:58 Amsterdam) for the three diffs at 50379c5 is quoted whole in the
CI-DIET entry. The workflow edits: six, in Manual mode (four announced; my second edit stopped three steps short),
the final text equal to that diff (it reverses cleanly). Whether each showed him the guard prompt is his to say.
His go for the fix diff below, typed in this chat on 7 December, 23:08 UTC: "yea sure go for it". One Edit; the
file then equals the draft (21,376 bytes, sha256 3bbdc4cf...7c6be6); the diff reverses cleanly (5 added, 2 removed).

**The one fix pass (SMALL-FIX).** security-auditor, S1, High: the skip never read the pull request's base, so a
docs-only pull request into another branch, then retargeted to main, would keep a green toolchain on untested code.
The fix skips only into main: 7 changed lines of toolchain.yml, the exact text beside this card
(`.checkpoints/ci-diet-github-fix.diff`, his go above); the docs-only test red without it (1 of 12), green with it
(12 of 12). S2, Medium: the names find-pr reads were checked only when hosting/ changes; the fix puts the same check
in the docs-only test, which toolchain runs on every code pull request. infra-engineer: APPROVE. Size 491 changed
lines against main; the line is 520 (SIZE-FIX (a)).

**Next.** CI on #111 at the merge; security-auditor's one look at S1's fix; the card leaves (CI runs on that head);
the advisor agent's look at it; READY.

**Open questions for Mustafa.** On the pull request's card his Advisor asks him about making toolchain a required
check (6g).

**PR text** (a draft; final at READY)
1. CI runs on a push only for main (toolchain.yml, gate.yml); `pull_request` unchanged; cache off, the network cut,
   both cargo test runs, the browsers and every pin byte for byte (the whole diff at 50379c5, his go).
2. A pull request into main whose files are all Markdown under `docs/` (`docs/LOOK_V2.md` aside: a test reads it)
   skips toolchain's long work inside the job; the check still reports; any doubt runs everything.
3. hosting/preview.mjs: find-pr ends quietly for a draft or a skipped hand-over (PREVIEW-FIX (b)); the runbook.
4. His answer of 7 December in DECISIONS by script (DOCS-DIET, SMALL-FIX, BENCH-FREEZE, CI-DIET, AUDIT-BUGS); the
   build plan's dated line; STATUS line 12; the REPO_MAP rows.
5. Evidence: E1, no run on 6563820a or cbb0cf89 (each pushed alone, no marker); E2 on #111, b2b33e6a's toolchain
   run 47907385554 logged "not docs-only, ...: every step runs" and built and tested green (the final head's at
   READY); E3 (a docs-only pull request) and E4 (main's push run) only after the merge, on the docs diet and on main.
6. Tests: the docs-only test 12 of 12 (the step's own text in bash; red without the step, red without the base
   check), the hosting tests 193 of 193, the client suite 416 of 416, the map check, the gate PASS.
7. Reviews: security-auditor, S1 High and S2 Medium, both fixed in the one pass; infra-engineer APPROVE.
8. Previews: about 190 to 232 deploys a month after, 215 to 262 before (infra-engineer's count), under 500.
9. After the merge other lanes keep push runs until they take main in; a pull request with a merge conflict runs
   nothing (GitHub docs), so take main in before a code push.

**Lows, not carried.** gate.yml lines 1-3 still say "every push" (his go covered the exact diff). Hardening: find-pr
could also require the build step skipped before it reads a skipped hand-over as docs-only. The security-auditor's
two notes on the skip's limits (paths built at run time; a link named `docs/*.md`) are carried into the kit file by
the docs diet, as security items stay listed at every severity.

Board add-on: active.
