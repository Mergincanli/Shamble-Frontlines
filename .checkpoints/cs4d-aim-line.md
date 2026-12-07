# Card: change-set 4d, second pull request, "the aim line" (lane 1: Builder V8, the seat taken over from Builder V7)
_Overwritten, never appended. Written 2026-12-07 about 10:00 UTC (11:00 Amsterdam), in step h: part 2 saved, not closed._
## State: a1 to g pushed (g = 3d64875f, CI all green). h part 1 = f8793314 (CI all green: gate, smoke, toolchain).
**h part 2 is saved as work in progress, not h's close: at 2526eeaf (CI all green; the heap test read by whole
totals) and in this card's commit (the heap test by the ruled reading, below). Neither is the READY head.** STATUS's
lines come at the close. His seat-in block of 6 December (`his-words/mustafa-2026-12-06-for-builder-v8.md`) is his go
for c. This chat runs the first rating's model (c to g, then the rest); a1, a2, b: the second rating's at max. **h is
re-rated first by the advisor agent: its lines count in the first-rated stretch.** Board add-on active.
## Goal: 4d's second of three pull requests (his SIGHTS-CUT (a)): his aim line from the gun's tip while he aims,
cast each frame by a TypeScript copy of the simulation's cast held bit for bit by a committed vector; his figure
turned by the page; `shot.rs`; the window wall; the close aim, 0.3 m; the upright mark; red where short. Stop: 8,400.
## Branch: `claude/brave-cray-s4ba3l` (V8's worktree `.gate/cs4d-aim-line`, local branch `v8-cs4d-aim-line`)
It starts at c1e67fda (V7's SEAT-OUT). Push by hand, `git push origin <full sha>:claude/brave-cray-s4ba3l`, after
`secret-scan.mjs`; never forced or amended, never while a needed `toolchain` run goes (a new push cancels it; 20 to
25 minutes). Main ba4be1f0 is in (at 455954f2: the count's base).
**Main has moved to 0a76213b (#102 docs; #104 reworked `build-checks.mjs` and its test, where g takes the `aim-line`
marker out; #105 lane 2's bridge): not taken in. I take it in once, by a merge here, just before the READY head, and
tell his Advisor. DECISIONS, STATUS, REPO_MAP conflict: every word of both sides stays; #104's run list stays whole.**
## Done (`.gate/notes/X`: the worktree's notes, outside git; in git last at c1e67fda's `handover/` folder)
- The delta: `cs4d-sights/plan-delta-aim.md`, revision 8 (APPROVE: `advisor-recheck.md`). a1 fc1d5df0, a2 cc36684b,
  b 81031af2, c a69c3d06, d bbe70daa (lane 3's own 36 lines carried), c2 bc6dc481 (one row under `content/source/`:
  his go at the merge), e 40c6f910 and 5f89a34b, f 29db0a40 (the page's copy, `packages/client/src/cast/`), g 3d64875f
  (the line on the page; `step-g/advisor-ruling-g.md`; its evidence and his defaults: that commit's card, STATUS).
- **Count (count-4c.mjs against ba4be1f0; lane 3's 36 lines apart): g 5,489 (5,525 with them); this commit 6,029
  (6,065): h so far 540, not the 50 first thought. I post both numbers at each close and ask before 8,400.**
- **Not yet held by a test, for j's browser specs: that the picture draws his figure at the page's turn between
  ticks (`three-picture.ts`'s call of `turnOwn`), and that `boot.ts` hands the line the replay's state.**
## Step h (the advisor agent's four rulings, word for word, under `cs4d-sights/step-h/`: `advisor-ruling-h.md`, 16
conditions; `-h-band.md`, B1 to B7; `-h-c.md`, C1 to C6; `-h-flake.md`, E1 to E10; all APPROVE)
- The finding (`design-note.md`): f and g as built leave 180 to 890 bytes of boxed numbers per aiming frame once warm.
- **Part 1, pushed at f8793314:** `cast.ts` (each f32 step at its place, floats between its functions through scratch
  arrays), `f32.ts` (`wholeCmOf`), `line.ts`, `rows.ts`, the fence's pin on f32.ts, the facing case `odd-angle` (24
  facings, 2,198 cases). CI's toolchain (green) is its proof: the whole local check was not run on it.
- Bites (`step-h/bites-after-c.txt`): one `Math.fround` out at a time: 10 of 19 fail the vector; 6 of the rest are
  places the committed worlds cannot see (cast.ts:141, :200, :255, :269, :350, :420): C2's STATUS line, closed by
  slopes. C3's proof (`old-new-proof.txt`): g's copy against the new one by bits, 0 differences in 4,177,878 answers.
- **The heap test (`packages/client/src/cast/line-heap.test.mjs`, `line-heap.loops.mjs`): plain Node, inlining off,
  as a child; windows of 20,000 calls, 9 read per loop; a loop passes when its median is within the idle loop's
  median plus or minus the idle's own range; two planted loops must fall outside. Read by whole totals, 1 run of the
  fix in 121 failed (`heap-fix-100.log`, run 81: the idle's range 240 bytes, five loops just below it, every byte
  the profiler's own). Not tuned, the band never widened. Ruled (E1 to E4): a window reads the bytes at or below the
  loops script's `run`; the rest is printed, in no mark; a stray byte under a page file fails; planted A: 64 a call.**
- **What stays true: the fix was read 121 times by the old count, and run 81 showed 5 of its loops with no byte under
  `run` before the count was chosen. The two files were frozen and hashed before the fix was read by the new count
  (sha256 of this commit's two files: loops 84af2b37…ca1ac7a08, test 20720aec…9d5bd6e9; whole: `band-method-2.md`).**
- **By the new count, in the ruled order (`heap2-bites.txt`): controls alone, 3 runs (idle 0 in all 27 windows; about
  once in 20 runs one idle window holds a one-off of 840 bytes); g fails in all 11 kinds; bites (a) to (g) each fail;
  then the fix: 0 bytes under its calls in all 99 windows (`heap2-fix-first.log`). E7's 360 runs: not yet run.**
- Other hosts, the fix (`other-hosts.md`, `chrome-readings.md`): plain Node and the test runner at the idle; Chromium
  at the idle in 138 of 144 windows (6 launches), the other 6 pinned. No committed browser check: a later pull request.
## Slips, told to Mustafa at 09:26 UTC: two `cd` in a longer command; the container restart; h's fix unpushed an hour.
## Next, in h: E7's 360 runs of this commit's test, alone, one after another (one failure: stop, ask his Advisor; a
subject loop with bytes under `run` in 3 windows of a run: back to the advisor agent); STATUS's lines (the flake, what
stays true, the hashes, the one-off, Chromium, C2's six places); whole check, gate; count; push; h's close on the
board (ask there: is art-director one of the three reviewers). Then j (browser specs), k, main in once, renders for
art-director, one review pass (rust-reviewer, netcode-architect, engine-architect), the advisor agent's look, the
card out, the READY line (it names `content/source/testlines-table.json` and its `aim_dead_zone_m` row). After the
merge: a small pull request (the browser's allocation check, ALLOC-FLAKE); slopes; Shoot.
## HAND-OVER: pushed: a1 to h part 1, h part 2 as work in progress (twice), this card. **Not pushed: notes, scratch.**
Waits on Mustafa: nothing. Before a seat move: the tree pushed, and `.gate/notes/` into `handover/` beside this card.
