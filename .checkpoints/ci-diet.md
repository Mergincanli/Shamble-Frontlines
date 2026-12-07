# Card: ci-diet (then docs-diet)

**Goal.** Mustafa's two clean-ups of 7 December, one after the other.
1. cs/ci-diet: `push` runs only for main in `.github/workflows/toolchain.yml` and `gate.yml`; a docs-only change
   skips toolchain's long work inside the job, failing closed; his answer of 7 December recorded in
   `docs/DECISIONS.md` by script; one dated line with his CI-DIET words in the build plan's CI row.
2. cs/docs-diet: STATUS at most 6,000 bytes, one status file per lane under `docs/status/`, REPO_MAP under
   25,000 bytes, DECISIONS' entries of 29 November to 2 December moved whole to `docs/archive/`.

**Branch.** `claude/wizardly-allen-r3jknt` (the only branch this session may push), standing in for `cs/ci-diet`,
then `cs/docs-diet`. Started from main `1df65f7e`; main `3601476d` (8b-2, #108) merged in as be080c2.

**Last pushed commit.** c9d6175 (card, after the merge be080c2); this card's commit follows it.

**The exact text for his go, beside this card** (each applies cleanly to be080c2: `git apply --check`):
- `.checkpoints/ci-diet-github.diff`: toolchain.yml (45 changed lines) and gate.yml (1). Left as they are, though
  they go stale: gate.yml's comment lines 1-3 ("on every push and pull request"; "pushes against the previous tip of
  the branch (or main for a new branch)").
- `.checkpoints/ci-diet-hosting.diff`: `hosting/preview.mjs` (35), `hosting/preview.test.mjs` (108) and
  `docs/runbooks/previews.md` (4). A draft gets no preview; a toolchain run that skipped its hand-over step ends the
  preview run quietly; every doubt hands over as before, so a failed download still turns the check red.

**Done.** Plan revision 1: the advisor agent's APPROVE, 12 conditions. Its addendum for the preview fix: APPROVE
with 6 conditions, written in (the two weak test plants fixed and each now caught; the runbook lines; E2 and E3
restated; READY-GAP put to him). Preview tests 193 of 193, red first 191 of 193. The docs-only test 9 of 9, and 5
broken copies of the step each fail it. The DECISIONS script ready (`--main` has no default). No step of
`.claude/NIGHT_SHIFT.md` or `.claude/agents/advisor.md` reads a branch's push run.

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

**Open question CI-SIZE.** CI-DIET counts about 446 changed lines: toolchain.yml 45, gate.yml 1, the hosting files
and runbook 147, the docs-only test about 220, DECISIONS about 24, the build plan 2, STATUS 2, REPO_MAP 5. Past the
stop line 430. (a) Raise the line to 480 and keep the preview fix here (my pick, and the advisor agent's); (b) the
preview fix as its own pull request, merged before the docs diet's head.

**Next.** His go typed in this chat (naming the hosting script, CI-MAIN (a) and READY-GAP), then the edits in
Accept edits or Manual mode with the guard asking him; the test into `packages/client/scripts/`; DECISIONS, the plan
line, STATUS and REPO_MAP; the whole client suite, the hosting tests and the gate; push; E1 (runs for the head with
event push: none); the draft (E2: the scope log reads "not docs-only" and every step runs; the preview run there
still uses main's old script, so a draft deploys once more).

**Docs diet.** Capacity first: lane 1 holds up to about 290 distinct ids and the kit file about 190 (counted
over-inclusively); neither fits 10,000 bytes at one line each unless most are closed. Unsure means it stays. Its
final head changes only Markdown under `docs/`, so that it can serve as E3.

Board add-on: active.
