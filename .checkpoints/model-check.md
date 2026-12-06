# Handoff card: model-check (the picture track, lane 2)

**Goal.** The model checker, Part A of the look tools plan (EARLY-LOOK (a); PICTURE of 2026-12-05): one command
says of a GLB file PASS, WARN, FAIL or HELD, each finding named by its mark (`docs/research/asset-export-rules.md`
§5, the script halves) or its budget row (`docs/LOOK_V2.md` §8). No new library. No player sees it.

**Branch.** `claude/great-franklin-coeqon` (stands in for `cs/model-check`). The carry merged as #101 (main
ba4be1f0, 2026-12-06); main is taken in by the merge acbd0fd6 (its tree equals main's).
**Last pushed commit:** the branch's head (see the log); the checker's first push is b7594b84; the rows next.

## Done
- The plan: approved by the advisor agent (11 conditions, all taken); engine-architect read the folder split; his
  Advisor's reply: build as planned, it tells him in one line, as a default for his veto. The plan and the
  reviewers' notes are in the session's ignored notes (`.gate/notes/look-tools/`), not in git.
- Written, in `packages/client/src/assets/`: `glb.mjs` (the GLB reader), `model-check.mjs` (`checkModel`),
  `model-check-run.mjs` (the command's logic), `budgets.json` (his ten rows), their `.d.mts` types, the tests'
  writer `glb-writer.mjs` and `model-check.test.ts` (45 tests: 28 planted defects of §5's marks 1 to 7 caught by
  the check named beside each, 5 named as not a script's; every number at its edge; cut and hostile files end in
  a finding, never a throw or a hang; the command's exit codes and lines); and the thin `tools/model-check.mjs`.
- What ran where: this repository's settings refuse `npx`, `npm test` and `npm run` in a session, so locally the
  test file ran under plain Node through a scratch harness (`node .gate/model-check-harness.mjs`, a stand-in for
  the few parts of Vitest it uses): 45 of 45 pass. The types: the installed TypeScript's own API with CI's
  options, 0 problems, and a planted type error is reported. CI's toolchain job is the authority for both.
- Board answers taken (the board add-on is active): a file with images or vertex colours is HELD, his call, and
  the output names the draft check that would refuse it (PM-0005-51, AX-R16).

## The size (a question is with his Advisor: CHECKER-SIZE)
The plan said about 900 counted lines and a stop line of 1,350. This push holds 1,570 (968 code, types and data;
602 tests and their writer). I counted late: the code was written before the first count. Still to come by the
plan: two test files, about 170 lines (`budgets.test.mjs`: his table in the brief against `budgets.json`;
`model-check-command.test.mjs`: each real row at N and N+1, and the command file run on a written file). I write
no further counted line until the answer; the rows for STATUS and REPO_MAP and the evidence runs go on.

## Next (in this order)
1. On the answer: the two test files; `node tools/model-check.mjs` run on a written file, its output in the PR text.
2. STATUS's row finished (it is in, with the carry's row archived; REPO_MAP and `tools/README.md` rows are in).
3. Gate, the one review pass (engine-architect, test-engineer, graphics-engineer), one fix pass, CI, the card out
   of the tree, the advisor agent's look at the final head, READY.
Points for the reviewers: `IDENTITY = 1e-6` is the checker's own tolerance; a node without a name fails mark 2; an
empty `extensionsRequired` list fails mark 1; "+Y Up off" is caught only with the test box named; an unapplied
scale shows twice (the node's scale, and the mesh's own bounds).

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
draft is in the ignored notes) goes to the advisor agent and engine-architect before its first edit.

## Open questions for Mustafa
- None from this change-set. On his list (his Advisor): OUTLINE-PEEK, EDITOR-POINTER, five look values, textures.
