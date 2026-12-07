# Card: ci-diet (then docs-diet)

**Goal.** Mustafa's two clean-ups of 7 December, one after the other.
1. cs/ci-diet: `push` runs only for main in `.github/workflows/toolchain.yml` and `gate.yml`; a docs-only change
   skips toolchain's long work inside the job, failing closed; his answer of 7 December recorded in
   `docs/DECISIONS.md` by script (DOCS-DIET, SMALL-FIX, BENCH-FREEZE, CI-DIET, AUDIT-BUGS); one dated line with his
   CI-DIET words in the build plan's CI row.
2. cs/docs-diet: STATUS at most 6,000 bytes, one status file per lane under `docs/status/`, REPO_MAP under
   25,000 bytes, DECISIONS' entries of 29 November to 2 December moved whole to `docs/archive/`.

**Branch.** `claude/wizardly-allen-r3jknt`: this cloud session may push only there, so it stands in for
`cs/ci-diet`, then `cs/docs-diet`. Started from main `1df65f7ef9271e5b8ff6f2420c588c821256ee40`.

**Last pushed commit.** 35bbc00 (the card at the start); this card's commit follows it.

**Done.**
- Guard check (`git merge --ff-only HEAD~1`): the prompt came and Mustafa denied it. First report sent.
- CI-diet research: the docs readers (only `docs/LOOK_V2.md`, budgets.test.mjs:10, and `docs/legacy-tuning.json`,
  legacy-extract.mjs:26 and testlines.mjs:35); the preview chain; run and deploy counts; Cloudflare's limits page.
- Plan revision 1 written (kept outside git); the advisor agent's review of it is running.

**The plan in short (revision 1).** The skip: a new step `scope` after the checkout writes `docs_only=true` only for
a pull request whose merge commit changes Markdown files under `docs/` alone (not `docs/LOOK_V2.md`); any doubt
runs every step (no token, `--no-renames`, names printed escaped). Each later step gets
`if: steps.scope.outputs.docs_only != 'true'`. A committed Vitest test runs the step's real text in local git
repos and checks that no code names a docs path the step would skip. Size about 285 changed lines, stop line 430.

**Findings for 6d (previews).**
- Drafts get preview deploys today: `findPr` (`hosting/preview.mjs:222-223`) has no draft filter.
- A pull-request run that hands over no build turns preview's `check` job red (`hosting/preview.mjs:246-248`), on
  main's head commit, draft or ready: not quiet.
- Deploys a month: about 120 today (28 records, 1 to 7 December); about 780 once drafts open at first push and
  deploy (182 successful branch push runs, 1 to 7 December). Cloudflare's limits page does not say whether Wrangler
  direct uploads count toward "Builds per month | 500": unverified.

**Next.**
- The advisor agent's verdict; the plan's three questions to his Advisor (below).
- The exact diff of both workflow files pushed beside this card (`.checkpoints/ci-diet-github.diff`), then one line
  to Mustafa: he switches this chat to Accept edits or Manual mode, and the guard asks him for each edit.

**Open questions (to his Advisor first).**
- CI-MAIN: skip on pull requests only, main always runs everything (my pick), or also skip on main (a code merge
  whose main run a docs-only merge cancels would then go untested on main), with or without uncancellable main runs.
- PREVIEW-FIX: the draft filter and a quiet path in `hosting/preview.mjs`, in this pull request with his go for the
  exact text (my pick) or in lane 2's next one before drafts open at first push.
- MEDIUM-REF: no record carries the code MEDIUM-RULE (his Medium rule of 28 November); where do his words live?

Board add-on: active.
