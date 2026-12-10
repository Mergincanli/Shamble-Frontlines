# Handoff card: the kit change-set (MODEL-MAP plus the second block's kit items)
- Goal: Mustafa's MODEL-MAP of 10 December, word for word, under "Models and effort" in CLAUDE.md; "No other model"
  and the Never line on weaker models point to the map; the helper agent files the map needs; plus the kit items of his
  second block (not received yet). One change-set, plan first, advisor agent review before any edit.
- Branch: claude/practical-faraday-cjbt9t (this cloud session's stand-in for cs/<slug>), from main 900750cf.
- Last pushed commit: this card's commit (the first push of the branch).
- Risk tier 2 (CLAUDE.md, .claude/agents/): security-auditor reviews; his go for the exact head; a builder never merges.
- The board add-on is active.

## Done
- Orientation: CLAUDE.md lines 99-105 (Models and effort) and 141-142 (Never), the 13 agent files (all model: opus),
  REPO_MAP rows 12-25, DECISIONS format, CHECKPOINTS, advisor.md plan review and risk tier 2 checklist.
- Claude Code's sub-agent docs (read 10 December): the file's model field takes an alias or a full model ID; the Agent
  call's model parameter overrides it and takes an alias only; tools omitted means every tool.

## Draft plan, block 1 (not yet reviewed; block 2 merges in before the advisor agent sees it)
1. CLAUDE.md "Models and effort": heading gains 2026-12-10; his 29 November quote and his Advisor's guardrail stay;
   add "MODEL-MAP (Mustafa, 2026-12-10), his words:" and his block whole, word for word (points 1 to 6 and the two
   closing lines). The sentence "Agent files say model: opus" names the helper's pinned model as the exception.
   "No other model." becomes a pointer to the map. Never line: "use a weaker model to save tokens" becomes "give work
   to a model other than MODEL-MAP gives it, or a weaker one to save tokens". No rule gets looser.
2. New .claude/agents/helper.md (map point 4): model claude-sonnet-5-5 (full ID), effort high, tools Read, Grep, Glob
   only (no shell, no Edit, no Write). Jobs: search and explore the code; summarise a CI log the caller saved under
   .gate/notes/<task>/; draft STATUS, status-file and REPO_MAP lines and pull request text in its reply. Never code,
   tests, rule files, research or review findings, or a line that quotes him. The caller writes the files and reads at
   the source any number or log line a decision hangs on. Callers pass no model for it (the parameter would override).
3. The board watcher (map point 5): open, see K3 below.
4. docs/REPO_MAP.md: a row for each new agent file; the .claude/agents/ row says "reviewer, process agent or helper".
5. docs/DECISIONS.md: one entry, 2026-12-10 · MODEL-MAP, his first line quoted, what it changes, pointer to CLAUDE.md.
- Evidence: gate PASS; the kit tests with the same counts as main (routine-guard, settings, checkpoint); repo-map-check;
  a byte compare of his quoted block in CLAUDE.md and DECISIONS; the helper launched once on a real search, its
  transcript showing model claude-sonnet-5-5 and its three tools; a before/after table of every changed rule sentence.
- Commits and the pull request text name no model.

## His words in this chat, 10 December (typed), not yet placed
- "K3: (b). An open security finding still asks my go, at every severity."

## Next
- Receive the second block; merge its kit items into this plan; the advisor agent reviews the one plan.

## Open questions
- K3: I hold no text that names K3 (the second block has not reached this chat). My own question to him was
  BOARD-WATCHER: (a) no board-watcher agent file in the repository, the watcher set up outside it (my pick), since the
  board stays out of the repository and a file without named tools would give Haiku every tool; (b) a file anyway.
  Whether "K3: (b)" answers BOARD-WATCHER, and what "(b)" then builds, is asked of his Advisor.
