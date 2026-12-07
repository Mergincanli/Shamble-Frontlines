<!-- The advisor agent's ruling on step h's plan change, its final message word for word (7 December 2026, about 06:55 UTC; agent a824c50f55911a384, run at extra high effort on design-note.md). Saved by the builder; not committed. -->

**Step h: ruling on the plan change (the heap test and the fix to the copy)**

I worked from main's `advisor.md`; the caller checked it equal to this branch's today. Head 3d64875f. I edited nothing in the tree or under `.gate/mut/`; my scratch files are under `/tmp/claude-0/s/816022815228/scratchpad/`. The advisor tool timed out, so this ruling is mine alone.

**Verdict: APPROVE h, with conditions 1 to 16.**
- Point 3's number ("idle plus less than 8 bytes a call at 20,000") is REVISE. Condition 5 replaces it.
- The pass mark itself stays: "the update's window within the idle control's band" (`engine-architect-read-4d.md:309`). This agrees with his Advisor's board word.
- Nothing goes to Mustafa.
- A change that departs from a condition comes back to me before its commit.

---

**What I re-ran myself (all three hosts read from Node 22.23.5 and Chromium 158.0.8127.88)**

Plain Node, `node .gate/mut/heap-fn-probe.mjs` (bytes a call for "update, aiming"):
- Tree: 766.8, 770.9, 773.9. The note's 706 comes from `heap-probe-node.mjs`, which I did not re-run.
- Tier 2b: 26.7 to 29.4.
- Tier 3: 37.6 to 40.7, made of `shotPath` 21.5 and `aimPoint` 16.2. Tier 3's "update, not aiming" reads 15.9 to 17.8 (from `aimPoint`), worse than the tree's 0 to 5.

Vitest, the builder's probe run with `--no-cache --no-fsModuleCache --configLoader runner`, so nothing was written (the results cache kept its 06:36:30 timestamp before and after):

| Code | Window | Update | Idle | Planted |
|---|---|---|---|---|
| Tree | 20,000 calls | 332.6 to 336.8 (note: 355) | 0.05 to 0.06 | 602 to 608 |
| Tier 3 | 20,000 calls | 2.53 to 2.56, all one unnamed `(none)` entry | 0.04 to 0.07 | 272 to 274 |
| Tier 3 | 80,000 calls | 0.63 to 0.66 | 0.01 to 0.02 | 272 |
| Tier 2b | 20,000 calls | 7.52 to 7.76 | 0.03 to 0.05 | 278 |
| Tier 2b | 80,000 calls | 5.63 to 5.76 (`firstMet` 2.5, `sub` 1.3, `mul` 1.3, `div` 0.6) | 0.01 | 278 |

- Tier 3's constant is about 50 KB a window (2.53 × 20,000 is about 50.6 KB; 0.64 × 80,000 is about 51 KB). It is per window, not per call.
- Tier 2b's cost is per call: about 5 bytes on every call, whatever the window length.

Chromium (`chrome-probe/run.cjs` on the bundles already built):
- Tree: 259.66 to 260.72 aiming, 36.22 to 37.13 not aiming; planted 448 to 461; idle 0.10 to 0.24.
- Tier 3: 0.10 to 0.14 aiming, 0.13 to 0.16 not aiming, with one not-aiming window at 11.30; planted 190.

Plain Node with V8's inliner off (`node --no-turbo-inlining`), tier 3:
- "Update, aiming" reads 117.4 to 118.1: `aimPoint` 32, `sub` 32, `mul` 32 (all from `wholeCm`'s helper calls), and `shotPath` 21.7.

My bisect of `shotPath` (scratchpad copies, my own probe `shot-probe.mjs`, one kind of frame held per run):
- On tier 3: frames stopped by the reach read 16.4; frames stopped by a shape 32.0 to 32.8; frames that stop short 32.2 to 32.6.
- Changing only `const limit = asked <= RAY_REACH ? asked : RAY_REACH;` (to `Math.min`, for the bisect only) reads 0.0 to 0.2.
- Making `zone` a constant changes nothing (16.0 to 16.7, 32.0 to 32.4).
- The same tier-3 files loaded from my scratchpad read `aimPoint` 0.0, against 16.1 to 16.2 from `.gate/mut/variant3`. So `wholeCm`'s 16 bytes flip on the module's path alone.

Bit equality:
- The client's `src/` tests with tier 3 served in memory: only the two `line.test.ts` `floorUnder` tests fail, on the old signature.
- My filter also picked up `.gate/base-c/…/content-map.test.mjs`, whose failure is that old copy's ([8, 27, 6] against [8, 23, 6]), not tier 3's.
- The vector (`cast.test.mjs`), `f32.test`, `line-scene` and the rows tests pass.

The two V8 numbers the note cites hold in this Node: `--min-inlining-frequency=0.15`, and a cumulative inlining budget of 920.

**Not reproduced:** tier 1's numbers (no scratch copy of tier 1 exists), tier 2's Chromium 40 / 36, `blendRow`'s 36 bytes on its own, the inlining trace, and "133 bytes of bytecode".

---

**The six points**

**1. Scope: tier 3, with `wholeCm` fixed, and one more cause (condition 1).**
- The measurement decides this, not taste. Tier 2b allocates about 5 bytes on every call under vitest (the table above), so it cannot pass a faithful reading of the pass mark (condition 5).
- Reopening step f's code is acceptable for three reasons:
  - f's own header claim is false today (`cast.ts:21`).
  - The vector holds the arithmetic to the bit; I ran it with tier 3 and it passes.
  - The helpers' guarantee "one operation, one narrowing by construction" is replaced by condition 12's bites.
- The proposed rule is right as the standing rule for the files the heap test holds, but not as worded. As worded it is false for the code:
  - Tier 3's internal `turn(zone, ax, ay, az)` and the exported entry points (`castRay`, `enterBox`, `enterRamp`, `facingToward`, `shotPath`, `wholeCm`) are still handed floats.
  - It says nothing about merges, and the `shotPath` residue is a merge.
  - Condition 3 gives the wording. It stays a rule for `cast.ts`, `line.ts` and `wholeCmOf`, not for the whole client: a general rule kept "for later" would be REVISE.

**2. `blendRow`: in this change-set (condition 9).**
- It is on the line's own call path (`line.ts:114` calls `ownPose`), and every row of the picture runs it.
- In the game's host it breaks the file's own claim (`rows.ts:3-4`, "nothing is allocated per frame").
- I read the variant's form as equivalent:
  - A broken facing in the newer block already left the row undrawn through the final check at `rows.ts:233`.
  - A broken facing in the older block is read only when `same && share < 1`, where it made the turn NaN, so the early return stays inside that branch.
- `rows.test.ts:141-143` pins the newer block's case only.

**3. The heap test's design: windows yes; the number is a loosening (condition 5).**
- "Idle plus less than 8 bytes a call at 20,000" passes tier 2b (7.52 to 7.76 against idle 0.03 to 0.05, so under 8.05), and tier 2b allocates 5.63 to 5.76 bytes a call at 80,000. So the number is not a faithful reading of "within the idle control's band".
- The idle's band is about 0.01 to 0.07 bytes a call. The 8 was chosen to swallow a per-window constant that the idle control does not show.
- The faithful reading cancels that constant instead of absorbing it (condition 5).
- One window per kind of frame, the warm-up first, and the asserts that each frame occurred: approved and tightened (conditions 6 and 7).

**4. Chromium: scratch-probe evidence plus a STATUS line, and a notice to his Advisor (condition 11).**
- This is not a question that blocks h, and there is no new page here.
- No evidence is cut: the approved plan never had a committed browser check for the casts, and the Node test is the check of record (`plan-4d.md:231-235`).

**5. Mustafa: nothing for h.**
- Nothing a player sees changes: the drawn numbers are the same to the bit, except Low L1.
- No rule, content row or decision of his changes.
- The pass mark stays, and its measure is a technical choice inside the approved plan.
- The pull request stays needs-mustafa for the reasons in my ruling on g (DECISIONS, the `content/source/` row, a visible change).

**6. Reviewers: the planned three stand.**
- rust-reviewer, netcode-architect and engine-architect each hold a domain the pull request needs.
- perf-auditor would make four, and the cap is three.
- engine-architect wrote the heap test's method, so its brief names h: the test, the reworked copy, the header rule and `blendRow`.
- My own look at the close re-runs the probes.

**Risk tier and change type**
- Risk tier 1: `packages/client/src/cast/*`, `soldier/rows.ts`, tests, and the STATUS and REPO_MAP lines. No gate, CI or kit file.
- Change type: performance (allocation on a hot path) plus a change to the code the vector holds (logic, the same to the bit) plus tests.

**Model split**
- h now edits f's first-rated `cast.ts` and g's first-rated `floorUnder`, so h is re-rated first.
- The card says this chat already runs the first rating's model (`.checkpoints/cs4d-aim-line.md:4-5`). No word to Mustafa is needed.
- Record the re-rating in the card, and count h's lines in the first-rated stretch of the close's measure per model.

---

**Conditions**

1. **The fix.** Build tier 3 as the note proposes, plus:
   - (a) `wholeCmOf` with its own steps written out at their place (no call of `add`, `sub` or `mul` inside it); `wholeCm(metres)` stays as the two-line entry that narrows first.
   - (b) `shotPath`'s merge at the `limit` line removed, keeping every bit. For example through `bound`, as `firstMet` already does for `RAY_REACH`; `Math.min` was only for the bisect. Likewise any other float merged with a whole-number constant, NaN or an un-narrowed argument that any host shows boxed.
   - (c) `turn` takes no float (its callers narrow `zone` into scratch), or the header names it as an exception.
   - The arithmetic and its order do not change.
2. **Measure before the commit.** Make a scratch row for the build exactly as it will be committed. Read it in plain Node, in plain Node with `--no-turbo-inlining`, under vitest and in Chromium, at least 3 runs each. Every update window (aiming and not) must lie within condition 5's band in every host.
   - A residue is located to a line and removed, or it comes back to me with its cause.
   - "Plain Node is not the host" is not a reason.
3. **The headers.** Correct the headers of `cast.ts`, `f32.ts` and `line.ts`, and keep `rows.ts:3-4` true. Each says:
   - Internal functions take and return no float; floats pass between them through typed arrays made once.
   - The exported entry points, named, take plain numbers by their signatures, narrow them on entry and pass them on through scratch.
   - No float local is merged with a whole-number constant, NaN or an un-narrowed argument.
   - Each f32 step is written at its place.
   - What holds this, and where: `line-heap.test.mjs` under vitest; the Chromium and plain-Node readings live in the pull request summary.
   - No sentence may say the result is independent of the optimiser. "Adds nothing" is a claim about the warm page.
4. **The fence.** `fence.test.mjs` pins the exact import line from `f32.ts` in both `cast.ts` and `line.ts`, so that a helper call cannot come back unseen. Plant the change, and it fails alone.
5. **The pass mark (the plan's), measured so a per-window constant cancels.**
   - After the warm-up, read each window at N = 20,000 and at 4N = 80,000 calls.
   - Per-call figure = (bytes in the 4N window − bytes in the N window) / 3N.
   - Pass: every update window's figure is less than the idle's figure plus 1 byte a call. One heap number is 12 to 16 bytes, so this fails anything that boxes on 1 call in 16 or more.
   - Read each pair 3 times and judge on the median.
   - Print each window's two totals and its figure. On a failure, print the breakdown by function name, for diagnosis only, never for the mark.
   - If you choose another sound estimator (other N, minimum instead of median), it comes back to me with its reason.
6. **The controls.**
   - The idle control runs through the same harness and the same call shape as the update windows.
   - Planted A (the plan's): the mixed update plus one `new Uint8Array(64)` a call, kept alive. It must fail by at least 100 times the band.
   - Planted B (new, at the size of the fault found): the mixed update plus one computed number a call, stored where V8 must box it. It must fail too.
   - Assert that both fail, on every run.
7. **The windows.**
   - Warm up on the mixed set: at least 60,000 calls, not sampled.
   - Then one steady window for each kind of frame. Assert, by counting call by call, that the kind holds on every call of its window, not just once:
     - the mixed circle
     - short at the thin wall (the dot, the red, the mark)
     - a point on a ramp
     - the floor beyond the window, with the upright mark
     - a wall's top, with no mark
     - a shot stopped by its reach
     - a shot stopped by the floor, or a line in the test saying why the scene cannot give one
     - the kept facing (an aim inside the 0.3 m close aim)
     - a ray that aims at nothing (the held aim)
     - he is down
     - not aiming
   - Move the ray within each kind where the scene allows.
8. **No flake.**
   - Before the commit, run the test 10 times locally under vitest. Report zero failures, each kind's spread and the test's run time.
   - Its failure message says that a Node or V8 upgrade can move it.
   - A later flake gets the test fixed, never the tolerance, and comes back to me.
9. **`blendRow`.**
   - Use `.gate/mut/variant3/soldier/rows.ts`'s form, or an equivalent.
   - `rows.test.ts` adds two cases for a broken facing in the older block: a share below 1 (no soldier drawn), and a share of 1 (drawn at the newer turn).
   - Its evidence is the Chromium probe only: no Node reading sees it (0 before and after).
10. **Bites against the committed test, run in memory as g's were.** Report each reading as read:
    - (a) the limit un-narrowed
    - (b) `over` returning its answer again
    - (c) one helper call back on the ramp's path
    - (d) `#segment` with six numbers
    - (e) `wholeCm`'s float argument back
    - (f) `shotPath`'s merge back
    - (g) `blendRow`'s merged `turnOf` back (expected: not seen in Node)

    If any of (a) to (f) passes the test, it comes back to me before the commit. Re-point g's 40 bites and state their count.
11. **Chromium.**
    - Run the scratch probe, bundled as the page is, before (3d64875f) and after (the final head), with 3 browser launches each. Put the numbers and the method in the summary.
    - One STATUS line: no committed check holds the line's allocation in Chromium. The Node heap test is the check of record. `allocation.spec.ts` sums by name and cannot see it (`plan-4d.md:231-233`). A committed browser check belongs to a later change-set, placed by his Advisor, because the page list is another lane's file.
    - Post a notice of this ruling to his Advisor; it does not block h.
    - j's CI allocation reading before and after stays.
12. **The notation is held.**
    - In memory, remove one `Math.fround` at a time, at five steps in different functions: `boxSpan`, `over` or `rampSpan`, `aimPoint`, `turn`, `shotPath`. The vector must catch each one.
    - A removal it misses is a gap in the vector: report it to me.
13. **The same to the bit.**
    - These pass: the vector, `f32.test`, `line.test` (with `floorUnder`'s cases ported to f32 inputs that keep each case's meaning; today's inputs such as 1.36 and 9.9 at `line.test.ts:103-118` are not f32 values), `line-scene`, and the rows tests.
    - Render counts unchanged.
    - Fix Low L1, or qualify the claim.
14. **STATUS and REPO_MAP, in h's own commit.**
    - Correct `REPO_MAP.md:161`'s "nothing allocates in a call", and add `wholeCmOf`.
    - STATUS gets: the finding and the fix with before and after numbers; condition 11's line; and the vitest per-window constant of about 50 KB if it is still unnamed (try to name it from the profile node's script, line and column).
15. **Count and rating.**
    - Post the count at h's close: 5,489 plus h. Ask his Advisor before anything passes 8,400.
    - h is rated first in the card (see "Model split").
16. **The close.**
    - The one review pass as in point 6.
    - The art-director question stays as in my ruling on g.

---

**Findings**

- **High (the plan): the proposed pass mark lets through allocation on every call.** At 20,000 calls it passes tier 2b (7.52 to 7.76 against idle 0.03 to 0.05), which allocates 5.63 to 5.76 bytes a call at 80,000. Built as proposed, the evidence would not hold. Fixed by conditions 5 and 6.
- **High (f and g as built, found by the builder): committed text says nothing allocates, and it is false on the warm page in every host.**
  - Where: `cast.ts:21`, `f32.ts:6`, `line.ts:13-14` and `REPO_MAP.md:161`.
  - My readings: 767 to 774 in plain Node (per-function probe), 333 to 337 under vitest, and 260 aiming / 37 not aiming in Chromium.
  - Fixed in h by conditions 1, 3 and 14.
- **Medium: the note's list of causes is incomplete, and its recommended build is unmeasured.**
  - Tier 3 still boxes in `shotPath`, at the `limit` line in `variant3/cast/cast.ts`. That is cause 1's kind (a float merged with a whole-number constant), not an inlining effect: it reads the same with inlining off.
  - "Plain Node is neither the test's host nor the game's" does not dispose of it: the same code shape is boxed or not depending on how each version of V8 represents the value.
  - The table has no row for tier 3 plus `wholeCmOf`. "Then nothing depends on what an optimiser inlines" is not shown.
  - Fixed by conditions 1(b) and 2.
- **Medium: the proposed header rule is worded falser than the code** (`turn`'s `zone`; the entry points; no merge clause). Condition 3.
- **Medium: `blendRow` breaks `rows.ts:3-4`'s claim in Chromium, and the older block's broken-facing cases are unpinned.** Condition 9.
- **Low L1:** tier 3's `#cross` writes the far end on its zero axis as `c + DOT_M * 0`, so a coordinate of -0 becomes +0 there. The original wrote `sx` and `sz` unchanged at both ends (`line.ts:163-164`). It draws the same, but "the same to the bit" fails at -0.
- **Low:** tier 3's `#segment(from, to, colour, keep = 0)`, which writes `points[at+1]` beforehand for the upright mark, is a hidden contract. A scratch base point (x, floor, z) is plainer.
- **Low:** say which probe gives which number: 706 is `heap-probe-node.mjs`'s; the per-function probe reads 767 to 774. Vitest's 355 against my 333 means you should report ranges over at least 3 runs.
- **Low:** the vitest constant of about 50 KB a window, `(none)`, is unattributed. Condition 5 makes it harmless.

---

**Evidence expected at h's close**
1. Condition 2's readings for the final build, before and after, in all four hosts.
2. The committed test's output: each window's two totals and figure, the idle control and both planted controls; 10 local runs; CI green on the head with the test's numbers in its log.
3. The bites from conditions 4, 10 and 12, and g's 40 bites with their count.
4. The full local check:
   - the vector, `f32.test`, `line.test`, `line-scene`, `rows.test`
   - the client suite and the type checks
   - both page builds and the gate
   - CI's `gate`, `smoke` and `toolchain` green on the exact commit
5. Render counts unchanged.
6. The new header texts quoted in the summary.
7. The STATUS and REPO_MAP lines.
8. The count.
9. The Chromium before and after.

**Not checked by me:** tier 1's numbers; `blendRow` on its own in Chromium; the trace and bytecode-size claims; whether the new test's run time suits CI. Condition 8 asks for it.

**Scratch files I wrote (outside the tree):** `/tmp/claude-0/s/816022815228/scratchpad/shot-probe.mjs`, `/tmp/claude-0/s/816022815228/scratchpad/mk.mjs`, and the copies `/tmp/claude-0/s/816022815228/scratchpad/v3a` to `/tmp/claude-0/s/816022815228/scratchpad/v3d`.

**Decisions needed:** none.

**For Mustafa:** nothing.
