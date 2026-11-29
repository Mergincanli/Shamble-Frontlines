# Handoff card: workflow-diet
- **Goal:** cut the paperwork around the code, never a test (Mustafa's block of 2026-11-29, "FOR THE DIET BUILDER").
- **Branch:** `claude/amazing-volta-a05glj` (stands in for `cs/workflow-diet`) · base main dae6d107fdbe942567104bcf1c9a2cbc6b3a1e0f
- **Last pushed commit:** a07158db00fb894e6a7f885cd7a71ac0eea49eaf (commit 3), then this card's own commit
- **Updated:** 2026-11-29. This is the card's last version: the next commit (the closing one) takes it out of the tree.

## Done
- Commit 1, 9a7b71a76a449bf05cf91024268f94f552d9eb10 (moves only); commit 2, c897063faee829466f00df1b3ac63fdc832adb9f
  (the short docs); commit 3, a07158db00fb894e6a7f885cd7a71ac0eea49eaf (the rule files, written in one sitting of 10
  prompts on Mustafa's answers of 2026-11-29: `docs/DECISIONS.md`, DIET-ANSWERS).
## Next
- The closing commit (STATUS, DECISIONS and REPO_MAP lines; this card out), CI on it, the advisor agent's look at
  that final head; then Mustafa gets the head's full id. His Advisor opens the pull request.
## Open questions for Mustafa
- None. His later calls are in `docs/STATUS.md`, "Waiting on Mustafa" (OTHER-AGENTS, ROUTINE-MERGE, DEP-HOLD-NOTES).

## Pull request title
workflow-diet: cut the paperwork around the code (records to docs/archive/, short docs, the rule files to the new loop)

## Pull request summary (13 lines)
1. **DONE.** Risk tier 2 (rule files, the guard): it merges on Mustafa's go for the exact head. Base main dae6d10. No game, tool, CI or gate file changes.
2. **Why:** his block of 2026-11-29: "You cut paperwork and never a test." One plan, one review pass, one fix pass, no dated report, no docs pass; a builder chat never merges.
3. **Commit 1 (9a7b71a), moves only:** 58 files of `docs/reports/` and three records to `docs/archive/`: 61 exact renames, each blob id equal, nothing else (script). 11 reports stay, each named by code, a test, an ADR, research or a rule file; `FIRST_PROMPTS.md` stays (the guard names it).
4. **Commit 2 (c897063), the short docs:** STATUS at 74 lines (322 ids checked, none dropped; 6 not carried, each with its reason), a new DECISIONS and ROADMAP, REPO_MAP (its check passes), `docs/archive/README.md`.
5. **Commit 3 (a07158d), the rule files, +294 −639:** `CLAUDE.md` 150 lines (was 303); new `legacy/CLAUDE.md` (29 lines taken from the root file unchanged); the two skills; `CHECKPOINTS.md` 40 lines (was 259); 22 line changes in advisor.md, verifier.md and docs-keeper.md.
6. **The guard, one line:** the PR Advisor's merge allow-list refuses every path under `docs/archive/`; one test row (a rename out of the archive, in another letter case), which fails without the line.
7. **Evidence:** guard tests 1552 (1551 and the new row), settings 127, checkpoint 33; the gate passes; no file in force names a path that is gone (script: 0); 39 security rules compared with main's (34 same words, 5 changed, each by an item of his); all 107 parts of main's CLAUDE.md accounted for; every rule file byte for byte the text he approved (sha256).
8. **Review:** security-auditor once, at xhigh, on the prepared bytes: no Critical or High; its four Mediums fixed before his sitting. The advisor agent approved the plan (12 conditions, each met).
9. **CI on the final head and the advisor agent's look at it:** in the builder chat's close (they come after this card).
10. **Left open, each one line in STATUS:** OTHER-AGENTS (Medium, a security finding left open: 11 agent files still send notes to `.checkpoints/<task>/`), ADVISOR-MERGE, DEP-NOTES-FILE, PHASE0-STALE, STALE-CITES, DECISIONS-CITES.
11. **Not verified:** the gate's browser smoke check locally (CI's `smoke` job runs it); his audit message of 28 November (it never reached the chat; his answer 1(b): go on from the block alone); the routines' stored prompts.
12. **Decisions needed:** none.
13. **For Mustafa:** his go for the exact head; compare the routines' stored prompts with what `NIGHT_SHIFT.md` and `advisor.md` name (the list is in the builder chat's close).
