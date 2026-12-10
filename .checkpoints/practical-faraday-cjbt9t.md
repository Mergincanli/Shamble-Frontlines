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
3. The board watcher (map point 5): parked by his BOARD-FILE below. No board-watcher file goes into the repository;
   map point 5 stays in CLAUDE.md word for word, as he gave it.
4. docs/REPO_MAP.md: a row for each new agent file; the .claude/agents/ row says "reviewer, process agent or helper".
5. docs/DECISIONS.md: one entry, 2026-12-10 · MODEL-MAP, his first line quoted, what it changes, pointer to CLAUDE.md;
   one line in it for BOARD-FILE (the board watcher parked, no file in the repository).
- Evidence: gate PASS; the kit tests with the same counts as main (routine-guard, settings, checkpoint); repo-map-check;
  a byte compare of his quoted block in CLAUDE.md and DECISIONS; the helper launched once on a real search, its
  transcript showing model claude-sonnet-5-5 and its three tools; a before/after table of every changed rule sentence.
- Commits and the pull request text name no model.

## His words in this chat, 10 December (typed), not yet placed
- "K3: (b). An open security finding still asks my go, at every severity." (typed twice; K3 (b) replaced below)
- "BOARD-FILE: the board rule wins. The board watcher is parked, so no board watcher file goes into the repository.
  This replaces my K3 (b). The MODEL-MAP words stay as I gave them. Check-ins resume for you: while you build or wait
  on a board answer, check the board every hour. When you wait on me, keep no trigger."
- The second kit block comes from his Advisor, now on the university account.

## Next
- Receive the second block; merge its kit items into this plan; the advisor agent reviews the one plan.

## Open questions
- K3 and BOARD-FILE: closed by his BOARD-FILE words above.
- The second block with more kit items has not reached this chat; his Advisor sends it. Hourly check-ins until then.
