# Handoff card: look-carry (the picture track's first change-set)

- **Goal:** the carry. `docs/LOOK_V2.md` brought up to date from `docs/art/LOOK_RECORD.md` and
  `docs/art/UNIT_STYLE_SHEET.md`, his quotes copied by script with their dates; `docs/DECISIONS.md` gains LOOK-LINES,
  his EXPORT-NEW rule (5 December) and PICTURE; STATUS and REPO_MAP lines; one line of the rendering draft. Docs only.
- **Who:** the picture track (lane 2's look work; on the board: picture-builder; the board add-on is active). Started
  by his block of 6 December 2026, pasted 15:48 Amsterdam.
- **Branch:** `claude/great-franklin-coeqon` (stands in for `cs/look-carry`), from main
  e5d8d321d0ceeda7abebe8b297d15ea51acd5b5f (#100).
- **Last pushed commit:** this card's own, which also ends the fix pass; before it c60ad054 (build), e55a973c
  (STATUS row), 88568932 (fix pass).

## Done
- Plan: the advisor agent's APPROVE with 20 conditions (three High), all met (`.gate/notes/look-carry/plan.md`).
- Built by script from main's files and his start block; the scripts, templates and the check are in the ignored
  notes (`.gate/notes/look-carry/tools/`: `make-spec.mjs`, `fill.mjs`, `insert-decisions.mjs`, `apply-lines.mjs`,
  `check.mjs <root> --self-check`).
- The one review pass and its one fix pass (88568932): see the pull request text below.

## Next
1. This card leaves the tree in the next commit (by hand, so CI runs); CI green on that head; the advisor agent's
   look at it; READY on the board.
2. Then one plan for the model checker and the look test page (EARLY-LOOK (a)); the checker first.

## Open questions for Mustafa (through his Advisor; none blocks the carry)
- **OUTLINE-PEEK, on his list:** does the peeking part of a half-hidden enemy keep the faction-colour outline, now
  that his note of 3 December says no enemy outlines? (a) yes, outlines through buildings for allies only; (b) no
  outline on an enemy at all. Lean (a). Due before change-set 6's plan. Open in the brief (§13, §19).
- **EDITOR-POINTER, on his list:** Part 15's dated pointer in `docs/EDITOR_V2.md` §7 needs his word; not in the carry.
- **LOOK-GAPS, to his Advisor:** said nowhere, his to say before change-set 6's plan: is the window's 2 m its radius
  or its width, and which things does it open; the buildings' start width; the scale of "lightness 30"; where the
  comic words' distance is measured from; whether the sheet's never-change lines bind the soldier.

## Pull request text
# look-carry: DONE (2026-12-06, `claude/great-franklin-coeqon`; the head is the commit that takes this card out, named in the READY line)
- **What changed and why:** docs only. `docs/LOOK_V2.md` (80 lines to 456) now carries his look record and the unit style sheet (by adoption, version 1.1 pinned), on his words of 2026-12-02 and his LOOK-LINES answer of 2026-12-05. §1 to §9 keep their numbers; six lines change in place (the six differences he confirmed) and say what stood before; §10 to §19 are new; §19 lists his open calls, and none is filled in.
- `docs/DECISIONS.md` gains LOOK-LINES (with his walk's look notes of 3 December), the look half of his EXPORT-NEW rule and PICTURE, each with its question. `docs/adr/0003-rendering.md:1297` loses "no plain tubes or cylinders" (his words of 2026-11-17 give that to the carry). STATUS: the carry's row; lane 2's merged #89 row moved byte for byte to the archive (his Advisor's STATUS-ROOM-PIC (a)). REPO_MAP: one row.
- **It needs his go for the exact head** (his words of 2026-12-02; risk tier 1, a decision doc). His go makes the brief's 40 summary lines tagged `[DECIDED]` his decisions: they are the Art lead's summaries of what he said, copied by script, in §2, §4, §5, §8 and §10 to §16 (the paint line of §12 for dots and dirt only). The other 14 summary lines are confirmed only as what he said, and their tags stand. The brief's header says the same.
- **Plan and approval:** the advisor agent approved the plan with 20 conditions (three High: his line-width words of 2026-11-17 whole, each quote under its own speaker and date, this statement of what his go confirms); all met. Its look at the final head: in the READY line.
- **Evidence:** every quote and summary is copied by script. An independent check (`.gate/notes/look-carry/tools/check.mjs <root> --self-check`, in the ignored notes) finds each of 85 quotes byte for byte in its source (DECISIONS 16, LOOK_V2 69), no line of main's changed but the planned ones, and the budget table and camera numbers equal to their sources; its three self-checks (one changed character in a quote, in a quote block, in a copied summary) each fail as they must. Gate PASS without smoke locally; CI's gate, smoke and toolchain on the head.
- **Review:** one pass. art-director: REVISE, two High, both fixed in the one fix pass (painted hatching stood as decided beside the open PAINT-TEST: §12 now sets the three dated lines side by side and how hatching is made is his pick on the page; his Advisor's reading of the outline widths stood without its speaker: now a `[DEFAULT]` under his Advisor's name); its one look at those two fixes: both fixed, no new Critical or High. graphics-engineer: APPROVE; it worked the camera arithmetic out on its own and agrees to the printed digit.
- **Mediums left, one line each in the STATUS row:** §8 does not point the model checker at the draft check that refuses a file with images or vertex colours (PM-0005-51): the checker's plan takes it up; LOOK-GAPS (above); the decision drafts' overtaken lines stay for their next revision.
- **Defaults for his veto:** his Advisor's LINES-SWITCH (a) in §12: change-set 6 builds both outline widths switchable and he judges them in Brave.
- **Not verified:** his board and the Art project's sheets are not in git and were not read; the record's summaries were held against the record, not against his chats; smoke did not run locally; nothing was rendered (docs only).
## Decisions needed
- OUTLINE-PEEK and EDITOR-POINTER, both above and on his list; LOOK-GAPS goes to his Advisor. None blocks this merge.
## For Mustafa
1. His go for the exact head of this pull request (it also confirms the 40 `[DECIDED]` summary lines as his decisions).
