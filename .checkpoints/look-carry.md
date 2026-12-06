# Handoff card: look-carry (the picture track's first change-set)

- **Goal:** the carry. `docs/LOOK_V2.md` brought up to date from `docs/art/LOOK_RECORD.md` and
  `docs/art/UNIT_STYLE_SHEET.md`, his quotes copied by script with their dates; `docs/DECISIONS.md` gains LOOK-LINES
  and his EXPORT-NEW rule (5 December), each with its question; STATUS and REPO_MAP lines. Docs only. One pull
  request; it needs Mustafa's go for its exact head (his words of 2 December in the record's header).
- **Who:** the picture track (lane 2's look work; on the board: picture-builder; the board add-on is active). Started
  by his block of 6 December 2026, pasted 15:48 Amsterdam (14:48:59 UTC).
- **Branch:** `claude/great-franklin-coeqon` (stands in for `cs/look-carry`), from main
  e5d8d321d0ceeda7abebe8b297d15ea51acd5b5f (#100).
- **Last pushed commit:** this card's own commit (the first push of the branch).

## Done
- The guard check of his block, item 2: the guard asked, he denied. First report sent in the chat.
- Read: CLAUDE.md, the handover, LOOK_V2, LOOK_RECORD, UNIT_STYLE_SHEET, DECISIONS (BOARD-LOOP, ROOF, ROOF-BEHIND,
  LEVEL-A6, LEVEL-A6-HIDE, LEVEL-C3-PAYS, CARRY-WHO), his EARLY-LOOK conditions (the archive, 2026-11-25), Part 15,
  STATUS ("To carry", "Next" 3), `content/camera/follow.json`, `.claude/agents/advisor.md` (risk tiers).
- His start block cut from the session's transcript by script into the ignored notes
  (`.gate/notes/look-carry/his-words/mustafa-2026-12-06-picture-start.md`, 14,870 bytes, sha256 e2d032e6…6d6a;
  the board add-on is not in it). Every quote of 5 and 6 December is copied from that file.
- The camera's numbers checked against the code (`packages/client/src/camera/follow.ts:201-215`): at rest the look
  point is 4.5 m ahead (`look_ahead_min_m`), so the view is atan(23.3 / 39.2) = 30.7° below level; the soldier is
  seen at atan(23.3 / 34.7) = 33.9°; about 113 px a metre and a 1.80 m soldier about 169 px tall at 1080p.
- The gate on the untouched tree: checks 1 to 4 and 5b to 5d PASS; 5a (smoke) cannot start here (the gate's pinned
  Playwright asks for a Chromium build this container lacks), so local runs use `--no-smoke` and CI's `smoke` holds it.

## Found while reading (for the plan)
- LOOK_V2's section numbers are cited across the decision drafts (ADR 0001, 0002, 0003 with its table of every
  LOOK_V2 item, 0005): §1 to §9 keep their numbers and meaning; new sections come after §9.
- STATUS is at its 100 lines; the carry's "In flight" row needs a line (asked on the board).
- Part 15 gave the carry two more things that the handover does not: "the carry's own lines in the rendering draft"
  and, "with your word", a dated pointer in `docs/EDITOR_V2.md` §7. Neither is in this pull request: the drafts are
  not edited, the lines of ADR 0003 the carry overtakes are named in STATUS for the drafts' next revision, and the
  pointer waits for his word.
- #89 (lane 2, Builder V5) merged on 2026-12-04 as 242de2af; its STATUS row still says open (Builder V5's line).

## Next
1. The plan of the carry (short), then the advisor agent's review of it. No edit before its APPROVE.
2. Build: LOOK_V2 by script-copied quotes; DECISIONS; STATUS and REPO_MAP lines; the quote check as evidence.
3. The gate, one review pass (art-director, with the advisor agent's look at the final head), CI green, READY on
   the board with "needs his go for the exact head".
4. Then one plan for the model checker and the look test page (EARLY-LOOK (a)); the checker first.

## Open questions for Mustafa
- None from this chat. His calls stay open and marked as his in the brief (LOOK_RECORD §11, every Proposal, the
  Art lead's list in the handover): nothing of them is filled in.
