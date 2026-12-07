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

**Last pushed commit.** This card's own commit (the first push of the branch).

**Done.**
- Guard check in the start folder (`git merge --ff-only HEAD~1`): the prompt came and Mustafa denied it.
- Read: CLAUDE.md, REPO_MAP and STATUS whole, DECISIONS (BOARD-LOOP, WORKFLOW-DIET, DIET-ANSWERS), the four
  workflows, the map check, docs-keeper.
- First report sent.

**Next.**
- The CI-diet plan, then the advisor agent's review of it (from main's `.claude/agents/advisor.md`).
- Before any edit under `.github/`: the exact diff of both files pushed beside this card, then the edit in Accept
  edits or Manual mode, where the guard asks Mustafa.

**Open questions for Mustafa.** None yet.

Board add-on: active.
