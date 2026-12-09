# Card: Shoot's first half, "the SMG at dummies"; its first pull request, "the gun fires" (lane 1: Builder V10, seated in on 9 December 2026)
_Overwritten, never appended. Written 2026-12-09 14:45 UTC (15:45 Amsterdam): revision 9 is approved on conditions; its two reads run; no code._
## Goal
His GUN-FIRST (a) of 9 December 2026 (recorded in `docs/DECISIONS.md` by script in step 0): after the aim line, lane 1
builds all of Shoot's first half in three pull requests, then slopes and the end of Walk, then the small change-set
behind Shoot's first half (BUILT-LAST (b), EASED (a)). The stand-in sound moves into the first pull request. Stop
lines, in counted lines of code and tests: "the gun fires" 9,350 (his); "the dummy and the hit" 6,600 (his); "the
walkers and the punch" 2,400 (his Advisor's, size only); slopes 3,300 (his).
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/<slug>`; draft #115 follows it). Work copy:
the worktree `.gate/shoot-1` (local branch `v10-shoot-1`, pushed by name). The start folder stays at main 11c1077f.
## Last pushed commit before this card: 1a0fa0bad646416fda4b2a47e981964d23da7f3d (on the merge of main, b5e49130).
## State
- **Main is in this branch** (4265005ad1db851842d1418dec96d3456d220a03: the aim line, #114, and #113). The tree is
  main's plus the cards. His item 6g is met. No rule, agent, gate or CI file changed on main since this seat started.
- **Revision 9 of the plan** (a delta on revision 8, outside git: `.gate/notes/shoot-1/plan-shoot-1-r9.md`; reviewed at
  sha256 4229816e…066e, now with the conditions taken in 806db2fc0bd4a9756cfc55153df434dd45662f5a9e05702e94b069c66ae4f597): **the advisor agent's APPROVE on eleven
  conditions** (`.gate/notes/shoot-1/advisor-plan-r9.md`, sha256 c3445a1256dfb9f7493be204508b6c892782b67732067d6565f3625275d9f719).
  Risk tier 1, class needs-mustafa. Released: the fix of the plan's text, the two reads, his one line on the two
  marks, step 0. **Not released: any code**; it waits for one delta back to the agent (the reads' answers, the sums,
  the symbol list, the corrected Brave list, step 0's commit).
- **Its one High (condition 1), the plan's text, fixed before the reads' prompts went out:** the page's line ends at the
  aimed point when the shot reaches it (`packages/client/src/cast/line.ts:183-186`), the shot runs on past it
  (`crates/sim/src/shot.rs:111-112`). The tie is restated (same start and direction by bits; the line is the shot's
  path up to the aimed point), with one test for each of four cases, and Brave steps 5 and 9 corrected.
- **The other conditions, in short:** NC-6 (the aim line's security line, STATUS line 88) closes in the second pull
  request, on a check that does not depend on the shot's start, which netcode-architect's read places now; step 0's
  list (GUN-FIRST; a pointer line for SLOPE-WHERE (b); AMMO-HALF and the five lines; Shoot's seven "as revision 8
  gives it"; SHOOT-CUT with the stop lines and whose each is; EXPORT-NEW's half copied from main's DECISIONS line 51;
  STATUS line 30's order); the defaults for his veto (no crosshair in the first pull request only, the hard end, the
  sound, the darker grey, the tracer and the flash, the map's sides stopping nothing); four risks (ALLOC-FLAKE's
  limit is not raised; lane 2 is told where the sound lives; no digest of `movement_eased.rs` moves; the heap test
  stays green with the two new kinds of frame).
- **The sums before the reads** (bottom-up, then at 3.3 times): "the gun fires" 2,515 and 8,300 of 9,350; "the dummy
  and the hit" 2,040 and 6,732 of 6,600 (7,062 with the darker aim line moved in): over, so its plan names what moves
  out, before its first line; "the walkers and the punch" 554 and 1,828 of 2,400. After the reads all three are
  summed again from the reads' own counts. Over 9,350: stop before a line of code, his item 6c.
- **The agents' model and effort:** the first rating's model at extra high effort on every call (the agent's
  condition 10; his item 1 of 9 December and CLAUDE.md's sentence). Item 7 of his message of 8 December is read
  whole from Builder V9's hand-over before step 1, once V9 names its commit.
## Done
The guard check (asked, denied by him); the first report; the status thread; revision 9 and its review; main merged
in; the work copy proven (the gate passes; `cargo test` and the Rust half of CI's toolchain lines pass by hand; the
pinned wasm-bindgen is in place). The reads of his item 3 are listed on the card at 1a0fa0ba.
## Next, in order
1. The look test page's build lines first, small and on its own: card `.checkpoints/look-build.md`.
2. Beside it: fix revision 9's text (condition 1); the two reads (netcode-architect, rust-reviewer) with the
   agent's added questions; the sums again; the delta to the advisor agent. His one line on the two marks.
3. Step 0 (DECISIONS by script, STATUS line 30), then step 1; the gate after every step.
4. After "the gun fires" is READY: the browser check of the line's allocation (ALLOC-BROWSER; at once if ALLOC-FLAKE
   fails twice more). After Shoot's first half and before slopes: the map file's room for roads (ROADS-ROOM (a)).
## Open questions (to his Advisor; none for Mustafa)
- EXPORT-ROWS (the agent's condition 4): he answered in this chat on 9 December that the newer Export changed no gun
  numbers, so the gun's rows come from the saved Export. Left: the `pushing` rows, checked before the third plan.
## Slips (this seat's own, none refused)
Before the first card: chained git reads, two scratch files in one command, one board read with a changed page size. Today: the card before gave its time as UTC and meant Amsterdam.
## HAND-OVER
In git: the two cards. **The board add-on is active** (nothing of it in git or the notes). Notes outside git:
`.gate/notes/shoot-1/` (`sources.md`, both plans, the agent's rulings, the read briefs, his saved words); at a seat
move packed as Builder V8 did.
