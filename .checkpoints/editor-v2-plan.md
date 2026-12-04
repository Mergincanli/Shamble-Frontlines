# Handoff card: editor-v2-plan (lane 3, the level tool; the plan's docs pull request)

- **Goal:** one docs pull request, plan first (Mustafa's block "FOR THE LEVEL TOOL PLANNER", 2 December, item 4):
  `docs/DECISIONS.md` (his walk of 2 December, ROOF and ROOF-BEHIND, his answers of 2 and 3 December), `docs/EDITOR_V2.md`
  (§0, §8, dated pointers), one row in `docs/STATUS.md`, `docs/REPO_MAP.md`'s EDITOR_V2 row. Fence: those four files.
- **Branch:** `claude/optimistic-sagan-jjuyt0` (stands in for `cs/editor-v2-plan`). Base: main f3ffcc73; main is now
  70c3791 (#86 merged); `git merge-tree` with it: no conflict.
- **Last pushed commit:** this card's commit; before it fa6d387 (all of DECISIONS, EDITOR_V2's ROADS-ROOM and
  VERSION-1, STATUS's waiting cell). The first card's commit 90bd8d8 names a model in its trailer, against his item 7:
  kept (no history rewritten); none after it does. His Advisor's note: squash at the merge; then the squash message
  must leave that trailer out (GitHub's default lists every commit's message).

## Done
- The plan (`.gate/notes/editor-v2-plan/plan.md`): approved (revision 3, `advisor-plan-r3-look.md`); both 3 December
  additions inside it (`advisor-scope-3dec.md`), its five conditions applied.
- Sources by script into `.gate/notes/editor-v2-plan/sources/` (`SHA256SUMS`): his block, pointer, ROOF, evening
  answers, 3 December answers, ROOF-behind message, the walk record (revision 25), its add-on (revision 28), his walk
  brief (his upload of 4 December, sha256 8057d585…, a byte-identical copy).
- Written and pushed: EDITOR_V2 §0 and §8 with the pointers (dee093a, 65ef4da, bab721f, fa6d387); STATUS row and
  REPO_MAP row; DECISIONS' 101 lines (fa6d387), each walk entry with its brief item whole beneath it.
- Evidence: `walk_entries.py check` on DECISIONS and EDITOR_V2: 0 missing; `plant_check.py decisions` and `editor`: each
  fails on one planted change (exit 1); `repo-map-check.mjs`: OK; the gate `--no-smoke`: PASS (5a: CI's smoke job).
- The brief changed one reading: LEVEL-B5-ROADS's "from the start" now follows the brief's lean on B5 (room in the map
  file from the start); ROADS-ROOM and VERSION-1 listed for him in EDITOR_V2 §0 (iv) and (v), nothing blocked.
- #86 merged (70c3791): ROOF-BEHIND says the look record is on main (the text equals the pin 7d6b441c…).

## Next
1. The close's one review pass (running): engine-architect, test-engineer, game-designer (`effort: xhigh`; notes
   `.gate/notes/editor-v2-plan/review-*.md`). Then one fix pass for Critical and High; Mediums as STATUS lines only if
   the fence allows (else in the pull request's text); no second round.
2. The advisor agent's look at the final head; the card out of the tree in the last commit (that commit runs CI);
   the draft pull request (his Advisor opens it if this chat cannot); CI green on the exact head; the summary of 10 to
   15 lines; his go for the exact head (decision docs). At the close, read #86's state once more: merged, done.

## Open questions for Mustafa
- None blocking. Listed in EDITOR_V2 §0 for him: HELPERS-WHEN, ROADS-ROOM, VERSION-1, and the October lines.
