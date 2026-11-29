---
name: changeset
description: 'Run one SHAMBLE FRONTLINES change-set end to end: branch, plan, approval, implement, hard tests and gate, one review, commit, a concise pull request summary. Use when Mustafa starts a task with /changeset.'
argument-hint: '<goal in one sentence>'
disable-model-invocation: true
---
# Change-set: $ARGUMENTS

Follow the loop in CLAUDE.md exactly. Do not skip or merge steps.

1. **Branch.** Create `cs/<short-slug>` from `origin/main` (`git fetch origin main`, then
   `git switch -c cs/<short-slug> origin/main`, or a worktree: CLAUDE.md, Never). If the working tree is dirty, stop and
   ask. Start the handoff card `.checkpoints/<short-slug>.md` and push it at every finished step
   (`.claude/CHECKPOINTS.md`).
2. **Plan (advisor approval), then STOP.** Short: the goal and the player-facing reason, what is out of scope; the files
   touched and the exact symbols to add, change or remove; the risks and how you'll contain them; the evidence you'll
   produce; the reviewers (at most three); what Mustafa must check in Brave (if anything visual). The `advisor` agent
   approves it before any edit: APPROVE, REVISE or ESCALATE.
3. **Implement** the smallest correct change in the main session. Keep edits reviewable; no drive-by refactors. An edit
   to a rule, CI or gate file asks Mustafa first.
4. **Hard tests and gate.** Run /gate after every step, and the tests of what you changed (CLAUDE.md step 4: the
   evidence by change type; the core tests run in CI on every pull request). Plants and the verifier only at the
   milestones CLAUDE.md names, not at a routine close.
5. **One review, for Critical and High.** On the final diff, the reviewers of what the change touches, at most three,
   in parallel. Every agent labels each finding on CLAUDE.md's severity scale; the caller passes the effort
   `CLAUDE.md` "Models and effort" asks. One fix pass, for Critical and High. In the Rust core, the netcode and
   security a Medium that is a real defect rides along in that pass. The fix of a High gets one look by the reviewer
   who found it, on that fix only. Everywhere else a Medium is one line in STATUS. A Low or a wording finding causes no
   push and no new review. Never a second round.
6. **Commit and a concise pull request summary.** Commit on the branch: what changed, why, and the evidence. Then: CI
   green on the exact commit, the advisor agent's look at the final head, and /advisor-report (10 to 15 lines). The
   card leaves the tree in the last commit. No dated report and no docs pass. A builder chat never merges (CLAUDE.md,
   "Who merges"). Visual work waits for Mustafa's Brave check before merge or further tuning.
