# Handoff card: look-carry (the picture track's first change-set)

- **Goal:** the carry. `docs/LOOK_V2.md` brought up to date from `docs/art/LOOK_RECORD.md` and
  `docs/art/UNIT_STYLE_SHEET.md`, his quotes copied by script with their dates; `docs/DECISIONS.md` gains LOOK-LINES,
  his EXPORT-NEW rule (5 December) and PICTURE, each with its question; STATUS and REPO_MAP lines; one line of the
  rendering draft. Docs only. One pull request; it needs Mustafa's go for its exact head (his words of 2 December).
- **Who:** the picture track (lane 2's look work; on the board: picture-builder; the board add-on is active). Started
  by his block of 6 December 2026, pasted 15:48 Amsterdam (14:48:59 UTC).
- **Branch:** `claude/great-franklin-coeqon` (stands in for `cs/look-carry`), from main
  e5d8d321d0ceeda7abebe8b297d15ea51acd5b5f (#100).
- **Last pushed commit:** this card's own commit (the card's second push); before it 05bb8547.

## Done
- The guard check, the first report, the reading list (see 05bb8547's card).
- His start block cut by script from the session's transcript into the ignored notes
  (`.gate/notes/look-carry/his-words/mustafa-2026-12-06-picture-start.md`, 14,870 bytes, sha256 e2d032e6…6d6a).
- The plan (`.gate/notes/look-carry/plan.md`, ignored): the advisor agent's verdict of 6 December, 15:10 UTC is
  **APPROVE with 20 conditions** (three High, all written into the plan's revision 2). In short:
  - his line-width words of 2026-11-17 ("make both switchable at change-set 6 so I judge them in Brave") stand in
    §12 beside LOOK-LINES, neither dropped nor settled;
  - each quote keeps the speaker and date its source gives it (his Advisor's, the Art lead's and a builder chat's
    wordings are named as theirs); the Art lead's own values and readings are never tagged `[DECIDED]`;
  - the READY line and the pull request summary say that his go also confirms every line marked "summary" (the
    Art lead's summaries of what he said) as his decision, with their count;
  - every quote has a source on main: his look notes of 3 December and LOOK-LINES' words go into DECISIONS;
  - a fifth file: `docs/adr/0003-rendering.md:1297` loses the words "no plain tubes or cylinders" (his words of
    2026-11-17 in the archive, `:3526`, give that removal to the carry); every other draft line stays deferred;
  - the unit style sheet is carried by adoption, pinned at version 1.1; budgets are his starting numbers only.
- STATUS room: lane 2's merged #89 row moves by script, byte for byte, to the top of the archive's "In flight"
  table (his Advisor's answer); lane 2's other lines stay Builder V5's.
- Scratch tools in the ignored notes (`.gate/notes/look-carry/tools/`): the fill script and the camera arithmetic.

## Next
1. Build: the spans file, the templates (LOOK_V2, DECISIONS), the check script with its self-check; then the five
   files; the gate (`--no-smoke` here; CI's `smoke` holds 5a) and the repository map check.
2. One review pass: art-director (speakers, nothing open written as decided) and graphics-engineer (the camera
   arithmetic, the budgets, the overtaken draft lines). One fix pass for Critical and High.
3. The card leaves the tree, CI green, the advisor agent's look at the final head, READY on the board with
   "needs his go for the exact head".
4. Then one plan for the model checker and the look test page (EARLY-LOOK (a)); the checker first.

## Open questions for Mustafa (asked through his Advisor; none blocks the build; the brief leaves each open)
- **LINES-SWITCH.** On 17 November he asked for both outline widths (the brief's and the Art sheet's, units
  thicker than buildings) switchable at change-set 6, to judge them in Brave. On 5 December he confirmed "units
  outlined thicker than buildings". Does change-set 6 still build both switchable? (a) yes, he judges in Brave;
  (b) no, units thicker from the start widths, tuned later. Lean: (a), one switch keeps his judgement.
- **OUTLINE-PEEK.** The record's line of 13 November shows the part of a half-hidden enemy that peeks out "as
  the whole costume with the faction-colour outline". His note of 3 December says "No enemy outlines, confirmed".
  (a) the peeking part keeps that outline, and outlines through buildings are for allies only; (b) no outline on
  an enemy at all. Lean: (a), his note speaks of an enemy hiding behind a building.
- **EDITOR-POINTER.** Part 15 gave the carry, "with your word", a dated pointer in `docs/EDITOR_V2.md` §7. The
  handover does not name it and his word is not given. (a) it waits for his word, outside this pull request;
  (b) his Advisor asks him and it rides in a later pull request of lane 3 or lane 2. Lean: (a).
