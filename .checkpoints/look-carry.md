# Handoff card: look-carry (the picture track's first change-set)

- **Goal:** the carry. `docs/LOOK_V2.md` brought up to date from `docs/art/LOOK_RECORD.md` and
  `docs/art/UNIT_STYLE_SHEET.md`, his quotes copied by script with their dates; `docs/DECISIONS.md` gains LOOK-LINES,
  his EXPORT-NEW rule (5 December) and PICTURE, each with its question; STATUS and REPO_MAP lines; one line of the
  rendering draft. Docs only. One pull request; it needs Mustafa's go for its exact head (his words of 2 December).
- **Who:** the picture track (lane 2's look work; on the board: picture-builder; the board add-on is active). Started
  by his block of 6 December 2026, pasted 15:48 Amsterdam (14:48:59 UTC).
- **Branch:** `claude/great-franklin-coeqon` (stands in for `cs/look-carry`), from main
  e5d8d321d0ceeda7abebe8b297d15ea51acd5b5f (#100).
- **Last pushed commit:** this card's own commit; the build is c60ad0545ef1721e521ce5bf55c76ffd9ec2307a.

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

## Built (c60ad054): six docs files, all by script from main's files and his start block
- `docs/LOOK_V2.md` (80 lines to 422): only main's lines 16, 18, 19, 30, 41 and 53 changed; §1 to §9 keep their
  numbers; §10 to §19 new. 54 lines are marked "summary" (40 of them tagged `[DECIDED]`).
- `docs/DECISIONS.md`: LOOK-LINES, EXPORT-NEW (the rule's look half), PICTURE, at lines 4 to 11.
- `docs/adr/0003-rendering.md:1297`, `docs/REPO_MAP.md:198`, STATUS (line 3, my row), the archive (the #89 row).
- Evidence: `node .gate/notes/look-carry/tools/check.mjs <root> --self-check` PASSES: 80 quotes found byte for byte,
  the budget table and the camera numbers equal their sources, and three copies with one changed character fail.
  Gate PASS without smoke; the repository map check passes. To build again: `make-spec.mjs`, `fill.mjs`,
  `insert-decisions.mjs`, `apply-lines.mjs` in the same folder (the templates are beside them).

## Next
1. One review pass on c60ad054: art-director (speakers, nothing open written as decided) and graphics-engineer
   (the camera arithmetic, the budgets, the overtaken draft lines). One fix pass for Critical and High.
2. The card leaves the tree, CI green, the advisor agent's look at the final head, READY on the board: it needs
   his go for the exact head, and his go also confirms the lines marked "summary" as his decisions.
3. Then one plan for the model checker and the look test page (EARLY-LOOK (a)); the checker first.

## Open questions for Mustafa (all three went through his Advisor; none blocks the carry)
- **LINES-SWITCH: answered by his Advisor, (a), no question to him.** His words of 2026-11-17 stand until he drops
  them: change-set 6 builds both outline widths switchable and he judges them in Brave. The brief says so (§12).
- **OUTLINE-PEEK: on his list, open in the brief (§13, §19).** Does the part of a half-hidden enemy that peeks
  out keep the faction-colour outline (the record's line of 13 November), now that his walk's note of 3 December
  says no enemy outlines? (a) yes, and outlines through buildings are for allies only; (b) no outline on an
  enemy at all. Lean: (a). Due before the plan of change-set 6.
- **EDITOR-POINTER: on his list.** Part 15's dated pointer in `docs/EDITOR_V2.md` §7 needs his word; it stays out
  of the carry and rides a later docs pull request on his yes.
