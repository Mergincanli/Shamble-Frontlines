# Handoff card: editor-v2-plan (lane 3, the level tool; the plan's docs pull request)

- **Goal:** one docs pull request, plan first (Mustafa's block "FOR THE LEVEL TOOL PLANNER", 2 December, item 4):
  `docs/DECISIONS.md` (his walk of 2 December, ROOF, his answers), `docs/EDITOR_V2.md` (§0, §8, dated pointers), one
  row in `docs/STATUS.md`, `docs/REPO_MAP.md`'s EDITOR_V2 row. Fence: those four files. No code.
- **Branch:** `claude/optimistic-sagan-jjuyt0` (stands in for `cs/editor-v2-plan`). Main at start: f3ffcc73.
- **Last pushed commit:** this card's commit; before it bab721f (EDITOR_V2's two fixes), 65ef4da (his 3 December
  answers in EDITOR_V2 and STATUS) and dee093a (EDITOR_V2, STATUS, REPO_MAP). The first card's commit
  90bd8d8 names a model in its trailer, against his item 7: kept (no history rewritten); none after it does.

## Done
- The guard test: loaded. His walk record ("Shamble sparring notes", "2 Dec · Walk (level design)", revision 25) and
  his messages extracted by script into `.gate/notes/editor-v2-plan/sources/` (git-ignored; `SHA256SUMS` there).
- The plan (`.gate/notes/editor-v2-plan/plan.md`): revision 3, the advisor agent's APPROVE (`advisor-plan-r3-look.md`),
  his answers of the evening written in on top.
- His answers (2 December, evening, sha256 eb596ac1…): RECORD-WORDS (b); PLAY-ROUTE (a); L1-ORDER, a third way (lane
  1's two small pull requests for the tool right after "Sights", before "The aim line"); CARRY-WHO (a), the Rules
  Builder also carrying LEVEL-C12 into VISION_V2 §3; a ROOF sentence ("The 15 percent is of the storey..."); who builds
  the tool's first code: his, at his go on this pull request ("Expect it to be you").
- EDITOR_V2 §0 and §8, the dated pointers, the STATUS row (the carriers named), REPO_MAP's row: committed (dee093a).
  The check (`walk_entries.py check`): every quoted line of EDITOR_V2 stands once, matching its source; the plant run
  (`plant_check.py editor`): one changed character fails it (exit 1). `repo-map-check.mjs`: OK. The gate `--no-smoke`:
  PASS; 5a not run here (the toolkit's pinned Playwright wants a Chromium build this container lacks; CI's smoke runs).
- His message of 3 December (sha256 f7bb20ba…): his answers to the five points the walk left open, with his own words.
  "This replaces the add-on of 2 Dec evening" read as the list his Advisor added under the walk record's 2 December
  section (revision 26: "Smaller points from the brief that the walk didn't answer"; the doc read at revision 28 by
  script, `sources/record-rev28-since25.*`), not his evening answers, which stand. Entries drafted (LEVEL-A6-HIDE,
  -B1-THREE, -B5-ROADS, -C3-PAYS, -A5-YES, -B7-YES, -IDEAS-3DEC, -OPEN-3DEC; the questions from the add-on, his words
  from his message, each line of his message whole beneath its entry); EDITOR_V2 and STATUS updated (65ef4da).
- His message "ONE MORE DECISIONS ENTRY, BESIDE ROOF" (3 December, 19:27 UTC, sha256 6e7cf93d…): his card tap of 20:00
  Amsterdam in his Art lead's thread, "Never: always the 2 m window", settling ROOF's open half; entry ROOF-BEHIND
  drafted by script beside ROOF; it cites `docs/art/LOOK_RECORD.md` section 4 and section 11 item 1, read on
  `cs/art-look-record` (pull request #86, not on main). His words: if the advisor agent says this falls outside the
  approved plan, stop and tell him in one line. **The advisor agent's scope check: both 3 December additions INSIDE**
  (`advisor-scope-3dec.md`), five conditions applied: ROOF-BEHIND pinned to #86's head 7d6b441c… and saying it stands
  beside ROOF on his word; every new line under the copy and check scripts; EDITOR_V2 §0 naming every quote source and
  the roads' "from the start" marked as lane 3's reading (bab721f); LANE-3 in its place by time.
  **#86 merged** (3 December, 21:11:08 UTC, squashed as 70c3791 on main; he told this chat): main's
  `docs/art/LOOK_RECORD.md` is byte for byte the text at the pin 7d6b441c…, so ROOF-BEHIND now says the record is on main
  (both commits named). Main moved f3ffcc7 → 70c3791 (REPO_MAP +1 line, `docs/art/`); `git merge-tree` of this branch
  with main: no conflict, so main is not taken in.
- DECISIONS' entries drafted by script (`walk_entries.py draft`): ROOF with his evening sentence, CARRY-WHO, L1-ORDER,
  PLAY-ROUTE, RECORD-WORDS, the 26 LEVEL entries (each "his decision, in his Advisor's wording"), LEVEL-OPEN,
  LEVEL-IDEAS, LANE-3. Not in DECISIONS yet: each LEVEL question waits on his walk brief.

## Next
1. His walk brief: it did not arrive with his evening message (1,521 bytes, ends at item 7; asked for again). When it
   comes: extract it by script to `sources/his-walk-brief-2026-12-02.txt`, write its question reader in
   `walk_entries.py`, `final`, insert the entries at the top of DECISIONS, `check` both files, plant on DECISIONS.
2. The one review pass on the final diff (engine-architect, test-engineer, game-designer, `effort: xhigh`), the fix pass
   for Critical and High, the advisor agent's look at the final head, the card out of the tree, the draft pull request
   (his Advisor opens it if this chat cannot), CI green on the exact head, a summary of 10 to 15 lines.

## Open questions for Mustafa
- The walk brief (his RECORD-WORDS (b)): paste it as its own message.
