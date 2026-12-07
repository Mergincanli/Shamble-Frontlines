# Card: ci-diet (then docs-diet)

**Goal.** Mustafa's two clean-ups of 7 December, one after the other.
1. cs/ci-diet: `push` runs only for main in `.github/workflows/toolchain.yml` and `gate.yml`; a docs-only change
   skips toolchain's long work inside the job, failing closed; his answer of 7 December recorded in
   `docs/DECISIONS.md` by script; one dated line with his CI-DIET words in the build plan's CI row.
2. cs/docs-diet: STATUS at most 6,000 bytes, one status file per lane under `docs/status/`, REPO_MAP under
   25,000 bytes, DECISIONS' entries of 29 November to 2 December moved whole to `docs/archive/`.

**Branch.** `claude/wizardly-allen-r3jknt` (the only branch this session may push), standing in for `cs/ci-diet`,
then `cs/docs-diet`. Started from main `1df65f7e`; main `3601476d` (8b-2, #108) merged in as be080c2.

**Last pushed commit.** a822867 (card); this card's commit follows it.

**The exact text, beside this card** (each applies cleanly to be080c2: `git apply --check`). For his go:
- `.checkpoints/ci-diet-github.diff`: toolchain.yml (45 changed lines) and gate.yml (1). Left as they are, though
  they go stale: gate.yml's comment lines 1-3 ("on every push and pull request"; "pushes against the previous tip of
  the branch (or main for a new branch)").
- `.checkpoints/ci-diet-hosting.diff`: `hosting/preview.mjs` (35), `hosting/preview.test.mjs` (108) and
  `docs/runbooks/previews.md` (4). A draft gets no preview; a toolchain run that skipped its hand-over step ends the
  preview run quietly; every doubt hands over as before, so a failed download still turns the check red.
- And `.checkpoints/ci-diet-test.diff`: the docs-only test, new at `packages/client/scripts/docs-only-skip.test.mjs`
  (220 lines). It is committed with the workflow edit, never before: without the step it fails.

**Done.** Plan revision 1: the advisor agent's APPROVE, 12 conditions; its preview addendum: APPROVE, 6 conditions,
written in. Preview tests 193 of 193 (red first 191). The docs-only test 9 of 9; 5 broken copies of the step each
fail it. The DECISIONS script ready (`--main` has no default). No routine step reads a branch's push run.

**Choices taken (his Advisor's; never his word for what only he approves).**
- CI-MAIN (a): the skip is for pull requests only; main runs everything on every push. His 6b had the skip "on a
  pull request and on main"; main's runs cancel each other (toolchain.yml:23-25), so a skip there could leave a code
  merge with no full run. Not recorded as his until he says so.
- PREVIEW-FIX (b), inside this change-set. Lane 2 is told the files and lines before the push. Stop line 430.
- MEDIUM-REF (a): his words as given, with a note that is not his words.

**Decision READY-GAP (his).** A draft marked ready starts no toolchain run, so its last head gets no preview.
(a) His Advisor marks the pull request ready before the builder's last push, so that push's run deploys (my pick);
(b) after marking it ready, re-run its `toolchain` run (the runbook's recipe; one full run); (c) add
`ready_for_review` to toolchain's pull-request trigger (one line, against his 6a). Recommended: (a), and (b) when
it was marked ready after the last push.

**Size.** CI-DIET counts about 446 changed lines: toolchain.yml 45, gate.yml 1, the hosting files and runbook 147,
the docs-only test 220, DECISIONS about 24, the build plan 2, STATUS 2, REPO_MAP 5. Stop line 480 (his Advisor's
CI-SIZE (a), the preview fix inside); ask before passing it. CUTOVER (a) is in the docs diet's plan.

**Next.** His go typed in this chat (naming the hosting script, CI-MAIN (a) and READY-GAP), then the edits in
Accept edits or Manual mode, the guard asking him; the test, DECISIONS, the plan line, STATUS and REPO_MAP; the
client suite, the hosting tests and the gate; push; E1 on that code commit, no skip marker (no push runs; before:
c9d6175's push runs 47850084855 and 47850084787, green); the draft (E2: "not docs-only", every step runs; its preview
run uses main's old script). After the merge a push run reads the pushed commit's workflow (GitHub docs, Workflows,
"Workflow triggers"), so other lanes keep push runs until they take the new main in: told to his Advisor.

**Docs diet (planning; its own card once the CI diet merges).** Real counts at 3601476d, old lines 5-100 but line 3
and rows 17-24: 921 ledger rows (1,073 tokenizer rows, 125 added), each once; 373 open items kept: lane 1 109,
kit 191, lane 2 21, rules 10, lane 3 6, netcode 5, picture 2, STATUS 8, and 21 for the decision drafts (old line 50).
Lane 1 and kit cannot fit 10,000 bytes at one line each (measured 11,929 and 19,837 before a header): LANE-FIT and
DRAFTS-HOME to his Advisor. Security and guard drops re-read at their lines; SEC-L2-1 closed (67a3669b, #95). The
compact map drafted: 18,334 bytes, 161 rows; an offline copy of the map check passes. Its head: docs only (E3).

Board add-on: active.
