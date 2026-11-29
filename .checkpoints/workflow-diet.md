# Handoff card: workflow-diet
- **Goal:** cut the paperwork around the code, never a test (Mustafa's block of 2026-11-29, "FOR THE DIET BUILDER").
- **Branch:** `claude/amazing-volta-a05glj` (stands in for `cs/workflow-diet`) · base main dae6d107fdbe942567104bcf1c9a2cbc6b3a1e0f
- **Last pushed commit:** this card's own commit (no work commit yet)
- **Updated:** 2026-11-29

## Done
- Guard check: the second `git merge --ff-only HEAD~1` was denied by Mustafa (the proof he asked for).
- Baseline on main: guard tests 1551, settings tests 127, checkpoint tests 33, all passing.
- The plan (60 lines; `.gate/workflow-diet/plan.md`, not in git): the advisor agent's verdict is APPROVE with 12
  conditions (2026-11-29). The ones that change the work: the STATUS proof takes its ids from the whole of today's
  STATUS and the archive's two live sections; a script lists every rule line of today's CLAUDE.md with where it went
  or which item of his dropped it; advisor.md's "a day session merges" lines and the content/source/ trigger change
  under his item 6f; every cited `CHECKPOINTS.md §N` still resolves or is repointed; security-auditor runs at xhigh;
  no edit inside a quote of his; the guard test row uses a mixed-case path (expected count 1552).

## Next
1. Commit 1 (moves only: 58 files to `docs/archive/reports/`, 11 reports stay, three docs to `docs/archive/`), with
   the move proof (`.gate/workflow-diet/move-proof.mjs`).
2. Commit 2 (the short docs), then the texts of commit 3 under `.gate/workflow-diet/new/` and ONE sitting with Mustafa.
3. security-auditor on commit 3; the advisor agent on the final head; this card leaves the tree; the full head id,
   a title and a summary of at most 15 lines go to Mustafa (his Advisor opens the pull request).

## Open questions for Mustafa (asked with the commit-3 sitting)
- AUDIT-MISSING: his audit message of 28 November is not in this chat (nothing came under either block).
- ROUTINE-MERGE: his item 11 says who merges; what does the PR Advisor routine still merge?
- DEP-HOLD-NOTES: may the dependency hold keep its one release file `.checkpoints/<task>/dependency-check.md` in git?
- OTHER-AGENTS: the 11 untouched agent files still say notes under `.checkpoints/<task>/` and `effort: high`.
- STATUS reading: open ids grouped on shared lines, none dropped (his "one line each" and "100 lines" together).
