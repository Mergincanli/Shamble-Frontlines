# Card: change-set 4d, second pull request, "the aim line" (lane 1: Builder V8, the seat taken over from Builder V7)
_Overwritten, never appended. Written 2026-12-07 about 06:45 UTC (07:45 Amsterdam), in step h, before any edit of it._
## State: a1 to g built and pushed. g = 3d64875f (CI all green). h: a plan change, at the advisor agent
His seat-in block of 6 December (`his-words/mustafa-2026-12-06-for-builder-v8.md`) is his go for c. This chat runs the
first rating's model (c, d, c2, e, f, g, then the rest); a1, a2, b: the second rating's at max. The board add-on is active.
## Goal: 4d's second of three pull requests (his SIGHTS-CUT (a)): his aim line from the gun's tip while he aims,
cast each frame by a TypeScript copy of the simulation's cast held bit for bit by a committed vector; his figure
turned by the page; `shot.rs`; the window wall; the close aim, 0.3 m; the upright mark; red where short. Stop: 8,400.
## Branch: `claude/brave-cray-s4ba3l` (V8's worktree `.gate/cs4d-aim-line`, local branch `v8-cs4d-aim-line`)
It starts at c1e67fda, Builder V7's SEAT-OUT commit. Push by hand, `git push origin <full sha>:claude/brave-cray-
s4ba3l`, after `secret-scan.mjs`; never forced, never an amend, and not while a needed `toolchain` run is going (a
new push cancels it; a run takes 20 to 25 minutes). Main ba4be1f0 is in (at 455954f2: the count's base).
**Main has moved to 9aecb8bc (#104 reworked `build-checks.mjs` and its test, where g takes the `aim-line` marker out;
#102 is docs only): not taken in. I take it in once, by a merge in this worktree, just before the READY head, and tell
his Advisor then. DECISIONS, STATUS and REPO_MAP conflict (both sides add lines): every word of both sides stays,
DECISIONS in the file's own order; #104's run list stays whole, and I say if the two build-check files conflict.**
## Done (`.gate/notes/X`: the worktree's notes, outside git; in git last at c1e67fda's `handover/` folder)
- The delta: `cs4d-sights/plan-delta-aim.md`, revision 8 (APPROVE: `advisor-recheck.md`). a1 fc1d5df0, a2 cc36684b,
  b 81031af2, c a69c3d06, d bbe70daa (lane 3's own 36 lines carried unchanged), c2 bc6dc481 (one row under
  `content/source/`: his go at the merge), e 40c6f910 and 5f89a34b, f 29db0a40 (the page's copy,
  `packages/client/src/cast/`), g 3d64875f (the line on the page; `step-g/advisor-ruling-g.md`, conditions 1 to 14;
  its evidence, defaults for his veto and DECISIONS lines are in that commit's card and in STATUS).
- **Count (count-4c.mjs against ba4be1f0; lane 3's 36 lines apart): g 5,489 (5,525 with them). I post both numbers
  at each close and ask before any step passes 8,400.**
- **Not yet held by a test, for j's browser specs: that the picture draws his figure at the page's turn between
  ticks (`three-picture.ts`'s call of `turnOwn`), and that `boot.ts` hands the line the replay's state.**
## Step h: what its first reading found (nothing in the tree is changed yet; `step-h/design-note.md` has every number)
- The plan's pass mark for the Node heap test ("the update's window within the idle control's band") **fails on f
  and g as built**: warm, `AimLine.update` reads about 706 bytes a call in plain Node, 355 under vitest, 260 in
  Chromium (37 when not aiming); idle 0.05. All heap numbers, no object. g's "allocation flat (275)" is the browser
  spec's sum of `frame` and `follow`, which never counted the casts: corrected on the board.
- Causes, each shown by the change that removes it: `enterBox`'s `leave = limit` (a float merged with an untyped
  argument is boxed); floats handed to or returned by functions the optimiser does not inline; a call on a path
  taken less than about one time in seven is never inlined, so `sub(a, b)` there boxes; and, Chromium only, 4c's
  `blendRow` (`turnOf`'s merged `atan2` or no-number).
- The fix measured in scratch copies (plain Node / vitest / Chromium aiming): the limit narrowed 245 / 230 / 192;
  floats through scratch arrays 28 / 8 / 40; with `blendRow` 28 / 8 / 4; with the f32 helpers written out as
  `Math.fround(a op b)` in `cast.ts` and `line.ts` 40 / 2.5 / 0.12. The client's suite with that last variant served
  in memory: 369 of 371 (the two are `line.test.ts`'s direct calls of `floorUnder` with its old arguments).
- My proposal (the note): no function of the copy or of the line is handed a float or returns one; exported
  signatures that `check.ts` uses stay; `wholeCm` reads from a typed array too; the test holds one steady window for
  each kind of frame, an idle and a planted control, the mark at idle plus less than 8 bytes a call.
- His Advisor's word for h, in mine: the pass mark stays and the cast copy changes. **The advisor agent's recorded
  ruling is asked and not in yet (to be saved as `step-h/advisor-ruling-h.md`); no edit before it.**
- The probes (scratch, outside git): `.gate/mut/heap-probe-node.mjs`, `heap-fn-probe.mjs`, `heap-probe.test.mjs` with
  `heap-probe.config.mjs`, `chrome-probe/`, `variant/`, `variant3/`, `inline-f32.mjs`, `vitest.variant.config.mjs`.
## Slips of this stretch, told to Mustafa: a scratch `sed -i` whose pattern the guard could not read stopped the chat
on its ask from 01:30 to about 06:10 UTC; one later scratch command was refused. From now on files are written only
with the Edit and Write tools, one write a command, and no `cd` inside a longer command.
## Open (mine, to his Advisor): nothing. To send before the close: whether art-director's look counts against the
three reviewers; h's new count once ruled.
## Next: h by the ruling (the fix, then the heap test; g's 40 bites re-pointed; the headers corrected); j (the
browser specs: the vector through `check.ts` in both browsers; the line only while aiming; the two wiring checks; CI's
allocation reading); k; main in once; before and after renders for art-director (not aiming, the floor beyond the
window, the thin wall when short, a box top); one review pass (rust-reviewer, netcode-architect, engine-architect);
the advisor agent's look; the card out; the READY line, which names `content/source/testlines-table.json` and its
`aim_dead_zone_m` row (his go on the exact head). After the merge: ALLOC-FLAKE's small pull request; slopes; Shoot.
## HAND-OVER: pushed: a1, a2, b, main in (ba4be1f0), c, d, c2, e, f, g, this card. Not pushed: notes and scratch only.
Waits on Mustafa: nothing. Before a seat move, `.gate/notes/` and h's probes go into `handover/` beside this card. His
rules: 15 lines to him; git and gh start their own command; a file is written by its full path or with the file tools.
