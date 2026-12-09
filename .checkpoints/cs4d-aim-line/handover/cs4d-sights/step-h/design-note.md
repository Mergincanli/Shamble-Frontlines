# Step h, the Node heap test: a plan change for the advisor agent's ruling

Builder V8, 7 December 2026. Branch `claude/brave-cray-s4ba3l`, head `3d64875f` (step g, CI green: gate, smoke,
toolchain). Nothing in the tree is changed for h yet: every reading below comes from scratch probes and scratch
copies under `.gate/mut/` (outside git).

## What the plan says

- h's row (`plan-delta-aim.md:200`): "The Node heap test (an idle and a planted 64-byte control)", second-rated, a
  test, about 50 lines, code 0.
- The check of record for the casts (`plan-4d.md:231-236`): the allocation spec sums `frame` and `follow` by name, the
  casts are called beside them, so "the check of record for the casts is a Node heap test (the whole window of a loop
  calling the sights' update, against an idle control and a planted 64-byte control that must fail)".
- Its method and pass mark (`engine-architect-read-4d.md:301-310`): `node:inspector`, `HeapProfiler.startSampling`
  at interval 64 with collected objects counted, the whole window's total; "Pass: the update's window within the idle
  control's band." And what the casts must do: buffers made once, results written into them, "returns are numbers or
  booleans", no closure, array literal, spread or destructuring per frame; "adds nothing" is a claim about the warm
  page.
- The code's own words: `cast.ts:21` "nothing here allocates", `f32.ts:6` "Nothing here allocates", `line.ts:13-14`
  "`update` allocates nothing".

## What the first reading found (the code as built, f and g, at 3d64875f)

The same loop in three hosts: the page's own soldier at (26, 0, 7) on the test scene, 256 cursor rays straight down
on a circle of 5.2 m round him (so the frames mix: the floor with the upright mark, wall tops, the short shot at the
thin wall, 3.04 segments a call on average), the aim held; warmed 60,000 calls, then windows of 20,000 calls. Bytes a
call, the whole window's total over its calls:

| host | idle | update, aiming | update, not aiming | planted (update + one `Uint8Array(64)`) |
|---|---|---|---|---|
| plain Node 22.23.5 (its own type stripping, real modules) | 0.05 | 706 | 0 to 5 | 977 |
| vitest 5.1 in that Node (the host the test will live in) | 0.05 | 355 | not read | 626 |
| Chromium 158, the modules bundled and minified as the page's build does | 0.1 | 260 | 37 | 450 |

So the approved pass mark fails on the code as built, in every host. No object, array or closure is made: every byte
is a heap number (16 bytes in Node, 12 in Chromium). The causes, each shown by a change that removes it:

1. **A float local merged with a value the optimiser cannot type stays a boxed number.** `enterBox` begins
   `let leave = limit;` with `limit` a plain argument, so each `leave = far` in its loop made a heap number, in the
   box test that runs for all 27 shapes twice a frame. Narrowing it at entry (`Math.fround(limit)`, the file's own
   rule for a plain argument, `cast.ts:17-20`) alone: plain Node 706 to 245, vitest 355 to 230, Chromium 260 to 192.
2. **A float handed to a function, or returned by one, is a heap number wherever the call is not inlined**, and the
   three hosts inline differently (the same code reads 245, 230 and 192). Sites: `castRay`'s and `enterBox`'s and
   `enterRamp`'s `limit`, `over`'s three numbers and its answer, `lengthOf`, `turn`'s zone and centre, `wholeCm`'s
   metres, and in `line.ts` `floorUnder`'s point and answer and `#segment`'s six numbers (seven call sites of 133
   bytes of bytecode each pass the optimiser's budget, so some are never inlined).
3. **A call on a path taken less than about one time in seven is never inlined, however small** (V8's
   `min_inlining_frequency`, 0.15; the trace: `--trace-turbo-inlining` shows `sub`, `mul`, `div` and `over` not
   inlined in `enterRamp` after its box test). So `sub(a, b)` on a rare branch boxes two arguments and one answer each
   time it does run. That is situational: what was rare while the code warmed up (a ray entering a ramp's box, a
   short shot) stays un-inlined when the player later holds his aim there, every frame.
4. **Chromium only: `blendRow` (4c's merged code, `soldier/rows.ts:208-239`, which the line's `ownPose` calls and the
   picture's `blendRows` calls for every row) makes 3 heap numbers a call**, 36 bytes: `turnOf` gives
   `cond ? Math.atan2(x, z) : Number.NaN`, and Chromium's optimiser keeps that merged value boxed. Checking the
   facing's two numbers first and returning early, then taking `Math.atan2` plainly, reads 0.1 (same rows drawn or
   not drawn as before: a facing that is no number already left the row undrawn).

## The fix, measured in scratch copies (`.gate/mut/variant`, `.gate/mut/variant3`)

| tier | what changes | plain Node | vitest | Chromium (aiming / not) |
|---|---|---|---|---|
| 0 | as built | 706 | 355 | 260 / 37 |
| 1 | `enterBox` narrows its limit (1 line) | 245 | 230 | 192 / 37 |
| 2 | tier 1, and floats pass between the cast's functions and the line's through scratch arrays (below) | 28 | 7.7 | 40 / 36 |
| 2b | tier 2, and `blendRow` checks the facing before its turn | 28 | 7.7 | 4.0 / 0.1 |
| 3 | tier 2b, and in `cast.ts` and `line.ts` each f32 step is written at its place as `Math.fround(a op b)` instead of a call of `add`, `sub`, `mul`, `div`, `sqrt` | 38 to 41 | 2.5, or 16 to 18 | 0.12 / 0.10 |

Tier 3's results are the tree's to the bit where a test can say so today: the client's suite run with the scratch
tier-3 modules served in memory in place of `cast.ts`, `f32.ts`, `line.ts` and `rows.ts` (no source file written;
`.gate/mut/vitest.variant.config.mjs`) passes 369 of 371, the sights vector, the scene's cases and the rows' tests
among them; the two that fail are `line.test.ts`'s direct calls of `floorUnder` with its old arguments.

Tier 3's residues, all attributed: under vitest a constant of about 50 KB a window from an unnamed function (2.5
bytes a call at 20,000 calls, 0.6 at 80,000: per window, not per call; absent in plain Node); `wholeCm`'s float
argument, 16 bytes a call whenever the host does not inline it (it flips with nothing more than the test callback
having a name); in plain Node alone 22 bytes in `shotPath` that neither vitest nor Chromium shows (plain Node is
neither the test's host nor the game's).

## What I propose to build (recommended: tier 3, with `wholeCm` fixed too)

The rule for the two hot files, replacing "returns are numbers or booleans": **no function of the copy or of the
line is handed a float or returns one; a float goes between functions through a typed array made once, and each
arithmetic step is narrowed at its place.** Then nothing depends on what an optimiser inlines.

- `cast/cast.ts`: scratch `bound` (a span's or a cast's limit) and `slope` (`over`'s answer). `boxSpan`, `rampSpan`
  and `firstMet` are `enterBox`, `enterRamp` and `castRay` with the limit read from `bound[0]`; the three exported
  names keep their signatures (check.ts and the vector call them) and become two lines each: store the limit, call
  the inner one. `over(world, index, from, start)` reads its point from a typed array and writes `slope[0]`.
  `turn(zone, ax, ay, az)` reads his centre from `way[0..1]` and narrows the zone itself. `lengthOf` goes: its one
  line is written at its two places. `aimPoint` and `shotPath` store the limit and call `firstMet`. Each call of
  `add`, `sub`, `mul`, `div`, `sqrt` becomes the expression the helper holds (36 lines change; a script makes the
  change, the diff is read line by line).
- `cast/f32.ts`: `wholeCmOf(from, at)` holds `wholeCm`'s body and reads the metres from a typed array;
  `wholeCm(metres)` stores into a one-number scratch and calls it (so it narrows a plain argument first, the file's
  rule; `f32.test.mjs`'s cases are f32 values or exact halves already). `add` to `sqrt` stay, held by
  `f32.test.mjs` to the reference's digests, as the statement of what one narrowed step is.
- `cast/line.ts`: `floorUnder(world, point, out)` reads the point from a typed array and writes the floor into
  `out[0]`. `#segment(from, to, colour)` takes two points as typed arrays; `#cross(centre, x, z, colour)` draws the
  dot's and the mark's strokes from a centre and two small whole numbers. The numbers drawn are the same to the bit.
- `soldier/rows.ts`: `blendRow` reads the facing's numbers, returns early when either is no number, then takes
  `Math.atan2` (cause 4). 4c's code, about 8 lines; `rows.test.ts` holds what is drawn.
- Headers of `cast.ts`, `f32.ts`, `line.ts` corrected to what is measured and to the rule above.

Not changed: the arithmetic and its order (the vector holds it bit for bit), every exported signature that
`check.ts` or the vector uses, `floorUnder`'s rule.

## The heap test (`packages/client/src/cast/line-heap.test.mjs`, vitest, Node's inspector)

- Sampling at interval 64 with objects collected by both collectors counted; a window is one synchronous loop, its
  reading the profile's whole total over its calls (never a sum by name).
- Warm-up on the mixed set first (three windows' worth), unsampled. Then one window for each **kind of frame held
  steady**, so a path cannot hide in an average and a path that was rare during the warm-up is then taken on every
  call: the mixed circle; the short shot at the thin wall (seven segments); a point on a ramp (the first house's
  roof); the floor beyond the window with the upright mark; a wall's top with no mark; not aiming. Each window
  asserts the frames it means to hold really occurred (segment counts, the red, the mark), so no early return can
  pass blind.
- Controls: idle (the loop calling a function that does nothing) and planted (the mixed update plus one
  `new Uint8Array(64)` a call, kept alive in a variable).
- **Pass mark, the plan's own:** every update window reads within the idle band, which I propose to fix as "idle
  plus less than 8 bytes a call" at 20,000 calls a window: half of one heap number a call, above the measured 2.5 of
  the per-window constant, below any allocation that happens once a call (16). The planted control must fail that
  same mark by a wide margin (it reads about 270 over).
- Bites: the planted control is the standing one. For the record at this step, run in memory as g's were: undo each
  cause in turn (the limit un-narrowed; one float argument back; one helper call back on the ramp's path; one
  `#segment` with numbers) and see the test fail.

## Evidence I will produce

The sights vector (`cast.test.mjs`), the fence, the client suite, the type checks, both page builds, the whole local
check and the gate; g's 40 bites re-pointed at the new text, their count stated; the heap test's readings in vitest;
the Chromium probe's before and after (scratch, not committed: bundled as the page is, same three loops); render
counts unchanged (no draw changes).

## Risks

- f's code is first-rated and reviewed at its step; this reopens it. The vector, the unit tests and the bites hold
  its results; the change is plumbing and notation, not arithmetic.
- The helper calls leaving `cast.ts` lose "one operation, one narrowing" by construction; the vector and reading
  hold it instead. The fence can pin that `cast.ts` imports only `wholeCmOf` from `f32.ts`.
- The test reads V8's behaviour: a Node upgrade may move it. That is the test doing its work; its message says so.
- Chromium has no committed check: no page lets a test call the update in a loop, and a new page touches the build's
  page list (another lane's file, his Advisor first). The sum by name of `allocation.spec.ts` cannot see it.

## Count

h was 50 lines of tests. Now, as an estimate against the base (lines changed inside f's and g's own additions count
once): the heap test about 120, `cast.ts` about +30, `line.ts` about +15, `f32.ts` about +10, `rows.ts` about +6,
tests that call `floorUnder` about +5, the fence about +8: near 200. Whole: 5,489 + 200, then j and k, about 6,950,
under the stop line of 8,400.

## Asked of the advisor agent

1. The scope: tier 3 with `wholeCm` (recommended), or stop at 2b (smaller diff, but causes 2 and 3 stay wherever a
   helper call sits on a rare path, and the test's reading would hang on what each host inlines).
2. `blendRow` in this change-set (recommended: 8 lines, the line's own call path, behaviour unchanged) or a STATUS
   line for later. No committed test would hold its allocation either way (Node reads 0 before and after).
3. The pass mark's number (idle + 8 bytes a call at 20,000 calls) and the per-kind windows.
4. Chromium: the scratch probe's before and after as evidence in the summary and a STATUS line that no committed
   check holds it (recommended), or a question to his Advisor for a committed browser check now.
5. Whether this needs anything from Mustafa (my reading: no; no look, feel, rule or content row changes; the numbers
   drawn are the same to the bit).
6. Reviewers at the close: the planned three stand (rust-reviewer, netcode-architect, engine-architect); whether
   perf-auditor should take one seat for this step's subject.
