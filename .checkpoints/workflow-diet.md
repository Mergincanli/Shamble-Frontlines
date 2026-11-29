# Handoff card: workflow-diet
- **Goal:** cut the paperwork around the code, never a test (Mustafa's block of 2026-11-29, "FOR THE DIET BUILDER").
- **Branch:** `claude/amazing-volta-a05glj` (stands in for `cs/workflow-diet`) · base main dae6d107fdbe942567104bcf1c9a2cbc6b3a1e0f
- **Last pushed commit:** c897063faee829466f00df1b3ac63fdc832adb9f (commit 2), then this card's own commit
- **Updated:** 2026-11-29

## Done
- Guard check: the second `git merge --ff-only HEAD~1` was denied by Mustafa (the proof he asked for).
- Baseline on main: guard tests 1551, settings tests 127, checkpoint tests 33, all passing.
- The plan (60 lines): the advisor agent's verdict is APPROVE with 12 conditions (2026-11-29).
- Commit 1, 9a7b71a76a449bf05cf91024268f94f552d9eb10: moves only. Proof: 61 exact renames (58 to
  `docs/archive/reports/`, three docs), every blob id equal, nothing else; 11 reports stay in `docs/reports/`.
- Commit 2, c897063: STATUS at 74 lines (322 ids checked, none dropped, 6 not carried with reasons), a new DECISIONS
  and ROADMAP, REPO_MAP (repo-map-check passes: 239 entries, 110 required paths), `docs/archive/README.md`.
- The gate passes after each commit (checks 1-4, 5b-5d; smoke 5a runs in CI: this container lacks its browser build).
- Commit 3's texts are prepared under `.gate/workflow-diet/` (NOT in git; a lost container loses them, and the
  build scripts beside them): CLAUDE.md 150 lines, legacy/CLAUDE.md 37, CHECKPOINTS.md 39, the two skills, 22 line
  changes in advisor.md (15), verifier.md (2), docs-keeper.md (5), the guard's one line and one test row. It would
  add 289 lines and remove 639. Guard trial on copies: 1552 pass; without the new line the new row fails.
- Tables ready: 37 kept rules (33 same words, 4 changed with reasons); 107 units of main's CLAUDE.md accounted
  (48 carried, 59 changed or dropped, each with its reason).
- security-auditor reviewed the prepared texts at xhigh, before the sitting: PASS WITH NOTES, no Critical or High;
  its four Mediums (M1 his go binds to the merging chat, M2 DEP-HOLD's clause restored, M3 open security findings
  named in the summary, M4 notes under `.gate/notes/<task>/`) and Lows L1 to L5 are in the prepared texts (the one
  fix pass). Commit 3 would now add 294 lines and remove 639. CI is green on commit 2 (gate, smoke, toolchain).

## Next
1. Ask Mustafa for ONE sitting (he switches to Accept edits first): 10 prompts, 8 copies of prepared files and 2
   edits of one line each. Then `node .gate/workflow-diet/sitting.mjs --check`, the three kit tests, the gate,
   commit 3, push.
2. Add to STATUS in the closing commit: security-auditor's Lows L6 and L7 and its note that his Advisor's merges
   run outside the guard's merge check (only main's wall binds them; `toolchain` is not a required check).
3. The advisor agent on the final head (a general agent reading main's advisor.md); a closing commit takes this card
   out and adds `legacy/CLAUDE.md` to REPO_MAP's `legacy/` row; the gone-path proof must then pass.
4. Give Mustafa the final head's full id, a title and a summary of at most 15 lines; his Advisor opens the PR.

## Open questions for Mustafa (asked with the commit-3 sitting)
- AUDIT-MISSING: his audit message of 28 November is not in this chat (nothing came under either block).
- ROUTINE-MERGE: his item 11 says who merges; what does the PR Advisor routine still merge?
- DEP-HOLD-NOTES: may the dependency hold keep its one release file `.checkpoints/<task>/dependency-check.md` in git?
- OTHER-AGENTS: the 11 untouched agent files still say notes under `.checkpoints/<task>/` and `effort: high`.
- NIGHT-SAVER: the night shift's saver stints (NIGHT_SHIFT.md step 6) are its wake-up clock; keep as the one exception?
- ADVISOR-EFFORT: advisor.md's `effort: high` to `xhigh` (the advisor agent's own condition).
- STATUS-LINES: open ids grouped on shared lines, none dropped (his "one line each" and "100 lines" together).
