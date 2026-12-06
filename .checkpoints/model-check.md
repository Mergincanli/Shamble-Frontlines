# Handoff card: model-check (the picture track, lane 2)

**Goal.** The model checker, Part A of the look tools plan (EARLY-LOOK (a); PICTURE of 2026-12-05): one command
says of a GLB file PASS, WARN, FAIL or HELD, each finding named by its mark (`docs/research/asset-export-rules.md`
§5, the script halves) or its budget row (`docs/LOOK_V2.md` §8). No new library. No player sees it.

**Branch.** `claude/great-franklin-coeqon` (stands in for `cs/model-check`). The carry merged as #101 (main
ba4be1f0, 2026-12-06); main is taken in by the merge acbd0fd6 (its tree equals main's).
**Last pushed commit:** the branch's head (see the log). The reviewed head is ad382f01; the fix pass follows it.

## Done
- The plan: approved by the advisor agent (11 conditions, all taken); engine-architect read the folder split; his
  Advisor's reply: build as planned, it tells him in one line, as a default for his veto. The plan and the
  reviewers' notes are in the session's ignored notes (`.gate/notes/look-tools/`), not in git.
- Built, in `packages/client/src/assets/`: `glb.mjs`, `model-check.mjs`, `model-check-run.mjs`, `budgets.json`,
  their `.d.mts` types, the tests' writer `glb-writer.mjs`, three test files (60 tests), and the thin
  `tools/model-check.mjs`. STATUS's row, the repo map's rows and the tools README's row are in.
- CI at ad382f01: gate, smoke and toolchain green; all 60 pass under the real Vitest (396 in the client); the
  page's production script is unchanged in size (856499 bytes).
- The one review pass, on ad382f01: engine-architect APPROVE, graphics-engineer APPROVE, test-engineer REVISE for
  two High, both evidence claims of STATUS's row: (H1) the list of defects not caught was called "not a script's",
  untrue for mark 3's three; (H2) "every number at its edge" did not hold for three numbers.
- The one fix pass (tests and wording only; the checker's code is byte for byte the reviewed code): the list is
  `LEFT_TO_M` with the true reason of each row; each number is tested just inside and just past its edge; the
  test reviewer's tests for checks no test pinned came in. Of its 172 planted code breaks, run on a copy, 155 now
  turn a test red (137 before). Eight Mediums are one line each in STATUS's row; Lows caused no push.
- What ran where: this repository's settings refuse `npx`, `npm test` and `npm run` in a session, so locally the
  tests ran under plain Node through a scratch harness (60 of 60) and the types through the installed
  TypeScript's own API with CI's options (0 problems). CI's toolchain job is the authority for both.
- Board answers taken (the board add-on is active): a file with images or vertex colours is HELD, his call, and
  the output names the draft check that would refuse it (PM-0005-51, AX-R16).

## The size (his Advisor's CHECKER-SIZE (a): the stop line is 1,900; counted at every push)
1,741 counted lines (968 code, types and data; 773 tests and their writer) against about 900 planned. The plan's
stop line of 1,350 was passed before my first count; I stopped at 1,570 and asked. Before 1,900: stop and ask.

## Next (in this order)
1. The test reviewer's one look at the fix of its two Highs (asked; its result goes into STATUS's row).
2. The PR text into this card; the card out of the tree; CI green on that exact commit; the advisor agent's look
   at the final head; then the READY line.

## For change-set M's plan (from the review pass; the lines are in STATUS's row)
- Two rule questions: one more line for mark 7 so that "+Y Up" off is caught on any gun; whether a mesh may hang
  under a joint (today mark 6 always fails it).
- Code Mediums left as lines: a missing `budgets.json` exits 1, not 2; a socket's own scale or mirror is not
  checked; a `null` transform reads as none; a crafted file of very many weight accessors runs for minutes.
- M brings: every loader half, mark 3's joints (two skins need no list), marks 8, 9 and 10, the asset list.

## After this change-set: the look test page (Part B)
Waits for lane 1's small pull request with the build lines (after the aim line merges). Its plan addition (a first
draft is in the ignored notes) goes to the advisor agent and engine-architect before its first edit.

## Open questions for Mustafa
- None from this change-set. On his list (his Advisor): OUTLINE-PEEK, EDITOR-POINTER, five look values, textures.
