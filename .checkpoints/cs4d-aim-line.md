# Card: change-set 4d, second pull request, "the aim line" (lane 1: Builder V8, the seat taken over from Builder V7)
_Overwritten, never appended. Written 2026-12-07 about 00:25 UTC (01:25 Amsterdam), at step g's start._
## State: a1 to f pushed (f = 29db0a40, CI all green); g is approved and being built, not in the tree yet
His seat-in block of 6 December (`his-words/mustafa-2026-12-06-for-builder-v8.md`) is his go for c. This chat runs the
first rating's model (c, d, c2, e, f, then the rest); a1, a2, b: the second rating's at max. The board add-on is active.
## Goal: 4d's second of three pull requests (his SIGHTS-CUT (a)): his aim line from the gun's tip while he aims,
cast each frame by a TypeScript copy of the simulation's cast held bit for bit by a committed vector; his figure
turned by the page; `shot.rs`; the window wall; the close aim, 0.3 m; the upright mark; red where short. Stop: 8,400.
## Branch: `claude/brave-cray-s4ba3l` (V8's worktree `.gate/cs4d-aim-line`, local branch `v8-cs4d-aim-line`)
It starts at c1e67fda, Builder V7's SEAT-OUT commit. Push by hand, `git push origin <full sha>:claude/brave-cray-
s4ba3l`, after `secret-scan.mjs`; never forced, never an amend, and not while a needed `toolchain` run is going (a
new push cancels it; a run takes 20 to 25 minutes). Main ba4be1f0 is in (at 455954f2: the count's base).
**Main has moved to a4ff577c (#103; new files and docs lines, none of mine): not taken in. I take it in once, by a
merge in this worktree, just before the READY head, and tell his Advisor then. STATUS, REPO_MAP and the archive
conflict where both sides add lines: keep both sides whole.**
## Done (`.gate/notes/X`: the worktree's notes, outside git; in git last at c1e67fda's `handover/` folder)
- The delta: `cs4d-sights/plan-delta-aim.md`, revision 8 (APPROVE: `advisor-recheck.md`). a1 fc1d5df0, a2 cc36684b,
  b 81031af2, c a69c3d06, d bbe70daa (the window wall; lane 3's own 36 lines carried unchanged, WINDOW-PINS (a)),
  c2 bc6dc481 (the close aim as content; one row under `content/source/`: his go at the merge), e 40c6f910 and
  5f89a34b (the vector, 2,197 cases, and the native model of the page's copy), f 29db0a40 (the page's copy,
  `packages/client/src/cast/`: `f32.ts`, `world.ts`, `cast.ts`, `check.ts` for tests only; 15 tests). Slopes' delta:
  revision 3, APPROVE on 9. e's two Lows ride to the close's review (`step-f/advisor-ruling-f.md`). The allocation
  spec's pace guard (`allocation.spec.ts:62`) fails in this container with and without my changes; CI passes it.
  ALLOC-FLAKE (`:166`, once in lane 3's CI) is a line in STATUS: a small pull request after this one.
- **Count (count-4c.mjs against ba4be1f0; lane 3's 36 lines apart, his Advisor's COUNT-36 (a)): f 4,649 (4,685 with
  them). g read again: 650 to 800 counted lines (my earlier 330 to 480 were designed lines); h, j, k at 3.3 about
  1,320: the whole near 6,750, under 8,400. I post both numbers at each close and ask before any step passes it.**
## Step g, as the advisor agent ruled (APPROVE, conditions 1 to 14: `step-g/advisor-ruling-g.md`; note `design-note.md`)
- The floor under the line's end is the page's own reading of the map (`floorUnder` in `cast/line.ts`, display only,
  its two start values named constants, unit tests; rated first): no change to `shot.rs`, `ShotPath` or the vector.
  This amends the earlier sentence that such a point joins the path first; his Advisor is told.
- Defaults for his veto (the pull request's summary lists them): the line ends at the aimed point when the shot
  reaches it, else where it stops; the mark stands under the plain line's end; the draw length is the aim's reach
  until Shoot; the mark is one plain segment; the line, the dot and the mark are drawn over the scene (no depth
  test, drawn last: a second exception to point 9, engine-architect checks it); the red, dot and marks are stand-ins.
- `line.ts` alone may import `../soldier/rows.ts` and `../soldier/stand-in.ts`, by name; the fence pins those two
  files' own imports and that no file of the copy imports `line.ts`. `rows.ts` gains his id, his row's facing, his
  held aim in whole centimetres (a round trip of every centimetre) and the turn's override as a tested helper.
- No own turn and no line while the development replay runs (a `live` flag in `AimLine.update`) or without a world.
- Tests on the real test scene confirm his Brave steps 2, 3, 4 and 8 before they go on his list.
- `render-counts.json` is measured again; pinned before measuring: one draw call, one line, one geometry fewer.
- DECISIONS by script in g's commit: his UPRIGHT-MARK line whole (`his-words/mustafa-2026-12-04-after-the-84-
  answer.md:14`) and his SLOPES-350 sentence of 6 December (`mustafa-2026-12-06-for-builder-v8.md:20`, cut to that
  one sentence), (b) in my words; STATUS's SLOPES-350 line answered and EASED (a)'s new home (slopes' C7, C9).
## Open (mine, to his Advisor): AIM-MARKER: g takes the development line out of `boot.ts`, so `"aim-line"` leaves
`build-checks.mjs` (:221, :206) and `build-checks.test.mjs` (:256), files other lanes touch: asked first, as his item 8
says. It gates the commit that takes the line out. If it is still open when the rest is green, g splits: g1 (the
line's module and tests, `rows.ts`, the fence, `picture.ts`, `three-picture.ts`, `content.ts`, the docs lines;
`boot.ts` keeps the development line) is pushed; g2 (the wiring, the line and marker out, the render counts,
REPO_MAP:137, four stale comments) waits. Answered: UPRIGHT-REPLY (the mark's rule; built in my words, nothing of
the reply in any file) and COUNT-36. To send before the close: whether art-director's look counts against the three.
## Next: g; h (the heap test); j (the browser rule spec reuses `check.ts`; the line only while aiming); k; main in
once; before and after renders for art-director (not aiming, the floor beyond the window, the thin wall when short,
a box top); one review pass (rust-reviewer, netcode-architect, engine-architect); the advisor agent's look; the card
out; the READY line, which names `content/source/testlines-table.json` and its `aim_dead_zone_m` row (his go on the
exact head). After the merge: ALLOC-FLAKE's small pull request; the look test page's when directed; slopes; Shoot.
## HAND-OVER: pushed: a1, a2, b, main in (ba4be1f0), c, d, c2, e, f, this card. Not pushed: notes only (g's draft of
`line.ts` is `step-g/draft/line.ts`, written before the ruling: add the `live` flag, the centimetre reader and the
draw length's own name). Waits on Mustafa: nothing. Before a seat move, `.gate/notes/` goes into `handover/` beside
this card. His rules: 15 lines to him; git and gh start their own command.
