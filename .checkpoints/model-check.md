# Handoff card: model-check (the picture track, lane 2)

**Goal.** The model checker, Part A of the look tools plan (EARLY-LOOK (a); PICTURE of 2026-12-05): one command
says of a GLB file PASS, WARN, FAIL or HELD, each finding named by its mark (`docs/research/asset-export-rules.md`
§5, the script halves) or its budget row (`docs/LOOK_V2.md` §8). No new library. No player sees it.

**Branch.** `claude/great-franklin-coeqon` (stands in for `cs/model-check`). The carry merged as #101 (main
ba4be1f0, 2026-12-06); main is taken in by the merge acbd0fd6 (its tree equals main's).
**Last pushed commit:** this card's own commit (see the log); before it, the merge acbd0fd6.

## Done
- The plan: approved by the advisor agent (11 conditions, all taken); engine-architect read the folder split
  (Part A needs no line in a file of lane 1); his Advisor's reply: build as planned, it tells him in one line, as
  a default for his veto. The plan and the reviewers' notes are in the session's ignored notes
  (`.gate/notes/look-tools/`), not in git.
- Board answers taken (the board add-on is active): a file with images or vertex colours is HELD, his call, and
  the output names the draft check that would refuse it (PM-0005-51, AX-R16).

## Next (in this order)
1. `packages/client/src/assets/glb.mjs` + `glb.d.mts` (the GLB reader; every offset checked before a read).
2. `model-check.mjs` + `.d.mts` (`checkModel(bytes, options)` gives `{ verdict, findings, numbers }`).
3. `budgets.json` + `budgets.test.mjs` (his numbers as data, tied by a test to the brief's §8 table).
4. `model-check-run.mjs` + types (the command's arguments and exit codes: 0 PASS or WARN, 1 FAIL, 2 unreadable or
   a wrong call, 3 HELD) and the thin `tools/model-check.mjs`.
5. `model-check.test.ts` with `glb-writer.mjs` + `.d.mts`: each planted defect of §5's marks 1 to 7 caught; hostile
   files end in a finding, never a throw or a hang; each budget row at N and N+1 of both thresholds.
6. STATUS (the carry's row archived, this change-set's row in its place), REPO_MAP and `tools/README.md` lines.
7. Gate, the one review pass (engine-architect, test-engineer, graphics-engineer), one fix pass, CI, the advisor
   agent's look at the final head, READY.

## What the STATUS row must carry
- What changes in Part 15: part of unit M's checks (the script halves of marks 1, 2, 4, 5, 6, 7, mark 3's `root`
  line, his budgets) is built before change-set 6 merges, by EARLY-LOOK (a). M keeps every loader half, mark 3's
  joints, marks 8, 9 and 10, the loader, the asset list and the proof on a real file.
- No pass mark of change-set 6 or M is called passed.
- Default for his veto: above the upper end of "aim for" warns, above "look out above" fails (the Art lead's lean).
- From the carry's close (Medium): the brief's header rule at `docs/LOOK_V2.md:26-27` would decide the two points
  of `:325-327` (the window's dotted edge; an enemy shown only inside the window) that `:349-356` and §19 keep
  open. The open lines win; the brief's next update says which line wins.
- From the carry's close (Low): of the brief's "other 14 summary lines", `:224`, `:226` and `:228` sit under the
  decided `:220` and are decided; the carry's row's first cell said "(not yet opened)" and is #101.

## After this change-set: the look test page (Part B)
Waits for lane 1's small pull request with the build lines (after the aim line merges). Its plan addition (a first
draft is in the ignored notes, with graphics-engineer's technique research) goes to the advisor agent and
engine-architect before its first edit. The page turns a stand-in built in code, named a stand-in; he opens it
from the development zip; the renders, the art-director's review and the Art lead's notes stand in before its merge.

## Open questions for Mustafa
- None from this change-set. On his list through his Advisor: OUTLINE-PEEK (does the peeking part of a half-hidden
  enemy keep its faction-colour outline), EDITOR-POINTER (the dated line in `docs/EDITOR_V2.md` §7), the five look
  values said nowhere (before change-set 6's plan), textures on models (beside PAINT-TEST).
