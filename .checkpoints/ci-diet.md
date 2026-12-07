# Card: ci-diet (then docs-diet)

**Goal.** Mustafa's two clean-ups of 7 December, one after the other.
1. cs/ci-diet: `push` runs only for main in `.github/workflows/toolchain.yml` and `gate.yml`; a docs-only change
   skips toolchain's long work inside the job, failing closed; his answer of 7 December recorded in
   `docs/DECISIONS.md` by script (DOCS-DIET, SMALL-FIX, BENCH-FREEZE, CI-DIET, AUDIT-BUGS); one dated line with his
   CI-DIET words in the build plan's CI row.
2. cs/docs-diet: STATUS at most 6,000 bytes, one status file per lane under `docs/status/`, REPO_MAP under
   25,000 bytes, DECISIONS' entries of 29 November to 2 December moved whole to `docs/archive/`.

**Branch.** `claude/wizardly-allen-r3jknt` (the only branch this session may push), standing in for `cs/ci-diet`,
then `cs/docs-diet`. Started from main `1df65f7e`; main `3601476d` (8b-2, #108) merged in as be080c2.

**Last pushed commit.** 4e8438c (card); this card's commit follows be080c2.

**Done.**
- Guard check: the prompt came and Mustafa denied it. First report sent.
- Plan revision 1: the advisor agent's verdict APPROVE, 12 conditions (among them: no edit under `.github/` or
  `hosting/` before the answers; the diff file carries the option taken; a REPO_MAP row for the new test).
- Built outside git and checked: the step's text, with a 3-minute limit and no git prompt; the Vitest test, 9 of 9
  pass, and 5 broken copies of the step each fail it; the script that copies his words into DECISIONS (A and B
  under their own lead-in; `--main` has no default; the MEDIUM-RULE note from facts checked in git).
- The drift check: 401 files, 7 literals, none a Markdown file the step would skip.
- No step of `.claude/NIGHT_SHIFT.md` or `.claude/agents/advisor.md` reads a branch's push run (grep, 7 December).
- GitHub's jobs list of main's toolchain run 47817503286 names the step "Hand the tested build to the preview
  workflow (pull requests from this repository only)", completed and skipped on a push.

**Choices taken (his Advisor's; never his word for what only he approves).**
- CI-MAIN (a): the skip is for pull requests only; main runs everything on every push. His point 6b had the skip
  "on a pull request and on main": the line to him with the diff says so plainly, and why (main's runs cancel each
  other, toolchain.yml:23-25, so a skip there could leave a code merge with no full run).
- PREVIEW-FIX (b), inside this change-set: a draft filter and a quiet path in `hosting/preview.mjs`. A plan
  addendum goes to the advisor agent first; lane 2 is told the files and lines before the push; his go in this
  chat before any `hosting/` edit; past 430 changed lines, ask first. Stop line: 430.
- MEDIUM-REF (a): his words as given; the note: no commit on main up to 3601476d carries the code; the rule is
  `CLAUDE.md`'s step 5 (lines 56 to 59), whose Medium sentence came with a07158d (29 November).

**Next.** The preview addendum and its review; the diffs (both workflow files, the two hosting files) beside this
card; one line to Mustafa (main never skips, and the hosting change); the edits in Accept edits or Manual mode with
the guard asking him; the test into `packages/client/scripts/`, the whole client suite, the hosting tests and the
gate; push; E1 (runs for the head with event push: none); the draft (E2: the scope log reads "not docs-only" and
every step runs; the first proof that the test's git calls work in the cut-off step).

**Docs diet.** Capacity first. Lines of the old STATUS mapped to the seven lanes; counted over-inclusively, lane 1
holds up to about 290 distinct ids and the kit file about 190: neither fits 10,000 bytes at one line each unless
most are closed. A "cannot fit" goes in the plan as a question. Unsure means it stays. Its final head must change
only Markdown under `docs/`, so that it can serve as E3.

Board add-on: active.
