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

**Last pushed commit.** 5ee8db5 (card); this card's commit follows it.

**Done.**
- Guard check: the prompt came and Mustafa denied it. First report sent.
- Plan revision 1: the advisor agent's verdict APPROVE, 12 conditions (among them: no edit under `.github/` or
  `hosting/` before his answers; the diff file carries his option; a REPO_MAP row for the new test).
- Built outside git and checked: the step's text, now with a 3-minute limit and no git prompt; the Vitest test,
  9 of 9 pass, and 5 broken copies of the step each fail it; the script that copies his words into DECISIONS
  (paragraphs A and B under their own lead-in, apart from his answer; `--main` has no default).
- The drift check today: 401 files, 7 literals, none a Markdown file the step would skip.
- No step of `.claude/NIGHT_SHIFT.md` or `.claude/agents/advisor.md` reads a branch's push run: both read pull
  requests' checks or run the gate themselves (grep, 7 December). Goes in the pull request text.

**Decision CI-MAIN (his).** His point 6b has the skip "on a pull request and on main". Main's runs cancel each other
(toolchain.yml:23-25), so a docs-only merge within about 20 minutes of a code merge would leave that code with no
full run on main. (a) Skip on pull requests only; main always runs everything (my pick and the advisor agent's,
which departs from 6b's words). (b) Main too, with one concurrency group per main commit. (c) Main too, gap accepted.
Only his own words in this chat count; the line to him with the diff says plainly whether main skips, and why.

**Decision PREVIEW-FIX (his: `hosting/preview.mjs` is lane 2's deploy script).**
- Facts: drafts deploy today (`findPr`, hosting/preview.mjs:222-224, has no draft filter). A pull-request run that
  hands over no build turns preview's `check` red on main's head commit (241-248). Drafts at every first push: about
  780 uploads a month against today's about 120; whether those count toward Cloudflare's 500 builds is unverified.
  With a draft filter, marking a draft ready starts no toolchain run, so no preview until a push.
- (a) Lane 2 adds the draft filter and the quiet path first. (b) I add both here (about 60 lines; the quiet path
  keys only on the run's hand-over step having been skipped; a failed download alone stays red), on his go typed in
  this chat, never a board line; the ready gap by (b3), his Advisor re-runs the head's preview run after marking it
  ready (my pick). (c) Open drafts now and accept the red runs.

**Open question MEDIUM-REF.** No commit on main up to 1df65f7 carries the code MEDIUM-RULE; the entry gives his
words as he wrote them, with that note marked as not his words.

**Next.** His answers; then the diff of both workflow files beside this card and one line to Mustafa; the edits
in Accept edits or Manual mode with the guard asking him; the test into `packages/client/scripts/`, then the whole
client suite and the gate; push; E1 (runs for the head with event push: none); the draft (E2: the scope log reads
"not docs-only" and every step runs; E2 is the first proof that the test's git calls work in the cut-off step).

**Docs diet.** Plan research started: capacity per lane first (the old STATUS's 100 lines mapped to the seven
lanes); items keyed by line and token; unsure means it stays. Its final head must change only Markdown under
`docs/`, so that it can serve as E3.

Board add-on: active.
