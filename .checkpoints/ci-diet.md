# Card: ci-diet (then docs-diet)

**Goal.** Mustafa's two clean-ups of 7 December, one after the other.
1. cs/ci-diet: `push` runs only for main in `.github/workflows/toolchain.yml` and `gate.yml`; a docs-only change
   skips toolchain's long work inside the job, failing closed; his answer of 7 December recorded in
   `docs/DECISIONS.md` by script (DOCS-DIET, SMALL-FIX, BENCH-FREEZE, CI-DIET, AUDIT-BUGS); one dated line with his
   CI-DIET words in the build plan's CI row.
2. cs/docs-diet: STATUS at most 6,000 bytes, one status file per lane under `docs/status/`, REPO_MAP under
   25,000 bytes, DECISIONS' entries of 29 November to 2 December moved whole to `docs/archive/`.

**Branch.** `claude/wizardly-allen-r3jknt` (the only branch this session may push), standing in for `cs/ci-diet`,
then `cs/docs-diet`. Started from main `1df65f7ef9271e5b8ff6f2420c588c821256ee40`.

**Last pushed commit.** cb0a9cd (card); this card's commit follows it.

**Done.**
- Guard check: the prompt came and Mustafa denied it. First report sent.
- Plan revision 1: the advisor agent's verdict APPROVE, 12 conditions. Among them: no edit under `.github/` or
  `hosting/` before his answers to CI-MAIN and PREVIEW-FIX; the diff file carries his option; the drift check scans
  `crates/`, `packages/`, `content/` and `tools/model-check.mjs`; a REPO_MAP row for the new test.
- Built outside git and checked: the step's text (both workflow copies parse); the Vitest test, 9 cases pass, and 5
  broken copies of the step each fail it; the script that copies his words into DECISIONS from the transcript.
- The drift check today: 401 files, 7 literals (4 `docs/legacy-tuning.json`, not Markdown; `docs/LOOK_V2.md`, which
  the step runs everything for; 2 `docs` in `testlines.test.mjs`, temporary folders, the one listed mention).

**Decision CI-MAIN (his).** Should main's own pushes also skip on a docs-only change? Main's runs cancel each other
(toolchain.yml:23-25), so a docs-only merge within about 20 minutes of a code merge would leave that code with no
full run on main. (a) Skip on pull requests only; main always runs everything (my pick and the advisor agent's).
(b) Main too, with one concurrency group per main commit so no main run is cancelled (one more changed line).
(c) Main too, gap accepted (0 of 26 main runs were cancelled in December: rare, but real).

**Decision PREVIEW-FIX (his: `hosting/preview.mjs` is lane 2's deploy script).**
- Facts: drafts deploy today (`findPr`, hosting/preview.mjs:222-224, has no draft filter). A pull-request run that
  hands over no build turns preview's `check` red on main's head commit (241-248), draft or ready; the docs diet's
  final head will be the first. Drafts at every first push: about 780 uploads a month (182 successful branch push
  runs, 1 to 7 December) against today's about 120; whether Wrangler uploads count toward Cloudflare's 500 builds
  is unverified. With a draft filter, marking a draft ready starts no toolchain run, so no preview until a push.
- (a) Lane 2 adds the draft filter and the quiet path in its next pull request; drafts open only after it merges.
- (b) I add both here, he approves the exact text (about 60 lines; the quiet path keys only on the run's hand-over
  step having been skipped, read through the jobs API; a failed download alone stays red). The ready gap: (b1)
  `ready_for_review` added to toolchain's pull-request trigger (one line, against his 6a, one more run per pull
  request); (b2) his Advisor marks the draft ready before the builder's last push; (b3) his Advisor re-runs the
  head's preview run after marking it ready (no file change; the build is kept 7 days). My pick: (b) with (b3).
- (c) Open drafts now and accept the red runs and about 780 uploads a month.

**Open question MEDIUM-REF.** His paste names "my Medium rule of 28 November (MEDIUM-RULE (a))"; no commit on main
up to 1df65f7 carries that code. The entry gives his words as he wrote them, with that note in my words.

**Next.** His answers (asked through his Advisor); then the diff of both workflow files beside this card, one line
to Mustafa, the edits in Accept edits or Manual mode with the guard asking him; the rest; push (E1); the draft (E2).

Board add-on: active.
