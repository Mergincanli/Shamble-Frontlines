# Handoff card: editor-v2-plan (lane 3, the level tool; the plan only, no code)

- **Goal:** one docs pull request, plan first (Mustafa's block "FOR THE LEVEL TOOL PLANNER", 2 December, item 4):
  `docs/DECISIONS.md` (one entry per decision of his walk of 2 December, and ROOF, copied by script), `docs/EDITOR_V2.md`
  brought to his decisions (new §0) with the first build's plan (new §8), one row in `docs/STATUS.md`, and
  `docs/REPO_MAP.md`'s EDITOR_V2 row. Fence: those four files. No code, no package, build, CI, rule, gate or `content/` file.
- **Branch:** `claude/optimistic-sagan-jjuyt0` (stands in for `cs/editor-v2-plan`). Main at start: f3ffcc73.
- **Last pushed commit:** this card's commit (before it: 90bd8d8, the first card, whose trailer names a model against
  his item 7; kept, no history rewritten; no later trailer names one).

## Done
- The guard test (his item 1): it asked him, he answered no: loaded.
- His walk record: he named his doc "Shamble sparring notes" as the whole summary. Its section "2 Dec · Walk (level
  design)" was read at revision 25 and extracted by script from this session's transcript into
  `.gate/notes/editor-v2-plan/sources/` (git-ignored; `SHA256SUMS` there: his block 40f10c4a…, his pointer d4849b9d…,
  the record's xml 612a1dfb…, its text 50583150…). The record holds his decisions in his Advisor's wording, with the
  walk brief's codes A1-A10, B1-B9, C1-C13, no question texts, none of his own words.
- The plan, `.gate/notes/editor-v2-plan/plan.md` (git-ignored): revision 1, a pre-review read, revision 2; the advisor
  agent's REVISE on revision 2 (`advisor-plan-r2.md`, saved by script: nine conditions, twelve notes); revision 3 applies
  them; **the advisor agent's look at revision 3: APPROVE** (`advisor-plan-r3-look.md`), its three conditions on the
  message and its Low notes applied (the date's arithmetic: first box about 8 to 12 December if lane 1's build pull
  request goes before 4d, about 11 to 16 if after).
- His one message sent (2 December, after the approval): RECORD-WORDS, PLAY-ROUTE, L1-ORDER, CARRY-WHO.
- His ROOF message (2 December, 20:00 UTC, "One more decision of the walk, to record in DECISIONS with the others"):
  extracted by script (`sources/his-roof-2026-12-02.txt`, sha256 886c99ea…); its ROOF text equals the block's, byte for
  byte (879 bytes, `compare_roof.py`); ROOF is copied from it now, each span also found once in the block. The LEVEL
  entries' draft still carries revision 2's marking: rewritten to the approved form once RECORD-WORDS is answered.
- The copy machinery (scratchpad: `extract_sources.py`, `walk_entries.py`): the entries built whole from the sources,
  each span found once; the check rebuilds and compares. A draft of §8 in the scratchpad.

## Next
1. Wait for his answers: RECORD-WORDS (pick (b): his Advisor pastes the brief's questions), PLAY-ROUTE (pick (a): the
   tool's own page starts the game, L2 from lane 1), L1-ORDER (pick (b): after 4d), CARRY-WHO (pick (a)). A paste of the
   brief's questions is copied by script from this session's transcript, as the block and the record were.
2. On his answers: the entries by script, §0 and §8, the STATUS row, REPO_MAP's row; the check, repo-map-check, the gate;
   one review pass (engine-architect, test-engineer, game-designer); the fix pass if any; the advisor agent's look at the
   head; the card out of the tree; the draft pull request (his Advisor opens it if this chat cannot).

## Open questions for Mustafa
- RECORD-WORDS, PLAY-ROUTE, L1-ORDER, CARRY-WHO (above).
- For him: a builder chat for lane 3 when he wants E1 built (this chat writes no code).
