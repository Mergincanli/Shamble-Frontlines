# Card: level-tool (lane 3, the level tool: E1 to E4 of docs/EDITOR_V2.md section 8)

## Goal
Build Mustafa's level tool, version 1, as section 8 cuts it: E1 (the level document, in Node), E2 (the page and the
first box, with VERDICT-DOOR), E3 (play from here, on PLAY-TAB as he kept it on 5 December), E4 (the test pawn, the
gym, the underlay, radial copies). One change-set at a time, plan first. His start block of 5 December (lane 3) is the
instruction. The board add-on is active.

## Branch
claude/bold-hawking-l4oysb (the session's branch; stands in for cs/editor-e1), from main 67a3669b (#95). Main 8e860d6b
(#96) taken in by a merge in the worktree .gate/e1-take (f0ab1f2), never rebased; pushed from there as
`git push origin e1-take:claude/bold-hawking-l4oysb`. The main folder's checkout stays at d03fefa and pushes nothing.

## Last pushed commit
1e28c10 (E1's close lines in STATUS), pushed with this card and the commit after it, which takes the card and
.checkpoints/level-tool/dependency-check.md out of the tree: that commit is E1's final head.

## Done
- E1's plan: REVISE on revision 1, APPROVE on revision 2 with 3 conditions, each met; amendments 1 to 4 in its section
  16 (.gate/notes/level-tool/plan-e1.md, outside git). Steps 1 to 7 pushed, CI's gate, smoke and toolchain green on each.
- The one review pass at 53575f8: three APPROVE, no Critical or High, so no fix pass; its Mediums and Lows by id in
  E1's STATUS row (1e28c10).

## Next
- CI green on the final head; the advisor agent's look at it (plan section 16, the closures, SA-E1-L1's weight,
  EA-E1-F2's bearing on #88's M3, the merge class); then READY on the board. Then E2's plan, from the new main.

## Open questions (with his Advisor; none for Mustafa)
- None open. Answered: TOOL-DOOR (a), VERDICT-DOOR (a, built by lane 3 in E2's plan), RATING (a, second),
  MAP-V2-TIES (a), STATUS-ROOM (a, done in step 7; the PR text names the move).

## PR text (paste-ready, 13 lines)
# editor-e1: DONE (2026-12-06, branch claude/bold-hawking-l4oysb; head: the commit after this card's, which takes the card out of the tree, its full id in the READY line)
- **What changed and why:** step E1 of `docs/EDITOR_V2.md` §8, the level tool's document, in Node: nothing a player sees, hears or feels, and no page changes. A level is the game's own map file, read by the page's own reading through one narrow door in lane 1's files, added on his Advisor's TOOL-DOOR (a): `packages/client/src/app/map-door.ts` and one exports line, `"./map"`, in `packages/client/package.json` (the client's exports test in `packages/editor/src/play/play.test.ts` now counts four entries). A level changes only by commands (add, remove, change, bounds, batch), each judged first and all or nothing, undone and redone through 1,000 steps with a saved mark, and saves in the game's own form; the tool's one rules file is tied by a test to the Rust constants (MAP-V2-TIES (a)). New: `packages/editor/src/document/` (rules, level, commands, history, random-run and play-copy, each with its test, and door.test.ts) and `packages/e2e/tests/editor/verdict.spec.ts`.
- **Docs:** DECISIONS gains his answers of 4 and 5 December by script, word for word, each with its question (ROADS-ROOM, VERSION-1, HELPERS-WHEN, LANE3, PLAY-TAB); EDITOR_V2 gets his item 7's two lines (the map file's and the bundle's limits; version 1 built now) and two claims narrowed to what E1 proves; STATUS by his Advisor's STATUS-ROOM (a): the editor plan's row (#88) rewritten as merged, then moved by script, byte for byte, to the archive's "In flight", and E1's row in its place with every open id and the "To carry" list, each carrier named; REPO_MAP's three new rows and the client's `./map` entry.
- **Plan and approval:** the advisor agent sent revision 1 back (REVISE, 12 changes) and approved revision 2 on 3 conditions, each met: main taken in by a merge in a worktree, never in the main folder (f0ab1f2); section 0's rule names his answer of 4 December as a source (017fd50); STATUS keeps every carrier, every open id and #88's merge (53575f8). Four amendments during the build, dated in the plan's §16: the door's test lives in the tool's package; a command's value is read through the page's own reading into a fresh copy; every lookup by id is one scan, its medians printed in CI; a change record carries the entry as it is now beside what it was, the history hands the level out read only, a step that does not fit its level throws, and three new fixed sentences. Its look at the final head, with the calls below, is the READY line's condition.
- **Evidence:** the gate PASS at each step (locally without its smoke check, `--no-smoke`); CI's gate, smoke and toolchain jobs green on each of the six pushes CI ran, 017fd50 to 53575f8 (runs 47601660224 and 47601660227 on the last). In CI on d03fefa: the editor's 94 tests pass; run A, 1,000 commands from the test scene in 82.9 ms, reaches every cap, has each of the nine forbidden tries refused in its own rule's words with the level unchanged, and undoes to the opened text byte for byte; the verdict spec has all 1,000 of run A's levels, as play copies of the built bundle, taken by the players' own WebAssembly in 7.0 s, and an off-grid level refused in the loader's own words; the Chromium run takes 63 tests in 9.0 of its 16 minutes; at 512 shapes a change takes 0.029 ms and a bounds change 0.416 ms (medians). Locally, 15 deliberately broken copies of the code (mutation checks) were each caught by the tests, in a harness outside git.
- **Review** (engine-architect, test-engineer, security-auditor, each at extra-high effort, on the diff at 53575f8): each APPROVE, no Critical or High, so no fix pass. Three Mediums, each a line in STATUS for E2's plan: the history is the level's one writer by convention only (EA-E1-F1); two older lines of EDITOR_V2 (:174, :186-187) still say round and many-sided shapes wait on a collision change alone (EA-E1-F2); a bounds change at 512 shapes is held to the plan's 1 ms against CI medians of 0.202 to 0.441 ms (TE-E1-M1). Security's one finding, left open, keeps this pull request needs-mustafa: a batch is undone on a refusal but not on a throw, and a command's kind is checked by TypeScript alone (SA-E1-L1, a Low, fixed before E2 builds a command from data). Lows EA-E1-F3 to -F9, TE-E1-L1 to -L4 and TE-E1-ID go to E2's plan. Put to the advisor agent at its look: SA-E1-L1's weight, whether EA-E1-F2 keeps #88's M3 open, the closures the finders judged, and the merge class.
- **Defaults for his veto** (how the tool works in his hands): the fixed sentences of open and of each rule (NO_ENTRY, NO_PLACE and EMPTY_BATCH among them); undo to 1,000 steps; open's 1 MiB limit; repeated ids refused at open; a minus zero turned to 0; a text not in the game's form opens, and the result says saving rewrites it; the saved mark kept per step, so undo back to the save counts as saved, while a change put back by hand with a new command still counts as unsaved.
- **Size:** 2,786 counted lines (added under `packages/` against main 8e860d6b: 1,087 of code, 1,699 of tests), 2.3 times §8's 1,200, under the plan's about 3,200 and its stop line of 4,000. First box about 10 to 12 December (the plan's estimate).
- **Risks and not verified:** no local type check or vitest run (the session's settings deny them; CI ran both); no Brave check (nothing on a page changes); the collision tree's depth is the one loader refusal the tool's rules do not hold, open until the tool shows the game's own sentence for a level, by VERDICT-DOOR, which lane 3 builds in E2 (his Advisor's answer); the 1 ms bound at 512 shapes (TE-E1-M1) may fail on a slow runner.
## Decisions needed
none
## For Mustafa
1. His go for the exact head named in the READY line, after his Advisor's look (needs-mustafa: his decisions recorded in DECISIONS, and the open security finding SA-E1-L1). No Brave check: nothing a player sees changes.
