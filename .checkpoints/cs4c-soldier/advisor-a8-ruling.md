# The advisor agent on row A8 (2026-12-02, about 02:10 Amsterdam): its report, copied by script from the subagent transcript

**Verdict: I approve route (C), as a plan revision of step 7 with the conditions below. I do not approve (A) or (B), and nothing goes to Mustafa now.**

The walking test did its job: it found real per-frame garbage in the page's hand-off code. The fix belongs in the code. The limit stays where it is, and no test leaves the change-set.

## Why not (B) or (A)
- **(B) is the per-frame limit moving.** A second per-frame bound above 322 + 8 a buffer moves that limit, whichever test carries it. It has already been ruled out four times:
  - my own condition at `.checkpoints/cs4c-soldier/handover/agent-handbacks.md:724` ("never a second raise");
  - the card, `.checkpoints/cs4c-soldier.md:19-20`;
  - `for-builder-v7.md:180-183` and `plan-4d.md:296`;
  - his saved words of 1 December, `handover/his-words/mustafa-2026-12-01-zip4-check-and-seat-move.md:259`: "The limits that must not move: the per-frame allocation limit, CI's browser time, my typed numbers that no Export may replace."
  - Doing it without him would be High ("a rule loosened beyond his words").
- **(A) takes the proof out of 4c-2 because it fails a limit.**
  - engine-architect's hand-off claim rests on this proof (`engine-architect-read.md:450`, `:819-820`).
  - Two saved lines of his argue against it: "Never cut or thin a test to fit a limit." (`mustafa-2026-12-01-builder-v7-start.md:30`, said of CI's browser limit) and his lean rules item 8 (every test and mark of 4c unchanged, `mustafa-2026-11-29-lean-rules.md:22`).
  - So yes, (A) would need his word. I don't ask it, because (C) is cheap.
- **"Only until `frame` is optimised" is true of everything this spec measures** (`allocation.spec.ts:10-15`). Its limits are set on unoptimised code by design.
- **(C) is mine to decide.** It is a technical choice. The posted input is unchanged, so the simulation and its hashes are untouched. The key timing is a page-side readout only (`worker-link.ts:476-478`, then `boot.ts:214-216`).

## The cause, checked against the code and your log
- `#changedAt` starts as a small integer (0, `keyboard.ts:31`). It becomes a real number at the first key event (`keyboard.ts:101`).
- `frame` then reads `keys.changedAt` and `this.#keyChange` every frame (`worker-link.ts:500`). In unoptimised code each read of a real-number field makes a heap number.
- I recomputed your log's averages per case (my script: `/tmp/claude-0/-home-user-Shamble-Frontlines/44cdd3b5-415c-5ce9-86f1-d2111034f31b/scratchpad/agg.mjs`). They match your figures:

| Case | Bytes a frame under `get changedAt` | `frame`'s own bytes a frame |
|---|---|---|
| Idle, mouse only | 0 | 233 |
| After a tap before the window (the `before` cases) | 11.1 to 18.2 | 253 to 264 |

- Per block it is 662 to 740 in every case: walking adds nothing there.

## Conditions
1. **Record the revision.** Write it in at most 5 lines in step 7's entry of the sheet, naming this ruling. It amends my own A8 row in one point: the key tap of condition 4. No second plan review is needed if you follow these conditions. Any departure comes back to me.
2. **Symbols. Change no other page code.**
   - `KeyboardInput` (`keyboard.ts`): add `#changes = 0` and `get changes()`. `#settle` adds one to it where it sets `#changedAt` (lines 100-101).
   - `KeySource` (`worker-link.ts:48-53`): add `readonly changes: number`, a whole-number count of key changes.
   - `WorkerLink`: `#keyChange` (line 98) becomes `#keyChanges = 0`.
   - `frame` (lines 500-504) checks `keys.changes !== this.#keyChanges` first, then `Number.isNaN(this.#keyAt)`. It reads `keys.changedAt` only inside the branch that takes the change.
   - The tests' stand-in `keys(held, changedAt)` (`worker-link.test.ts:19`) gains the count.
   - No new function named `frame` or `follow`. The posted message stays as it is.
3. **Node tests on the real code.**
   - a. `keyboard.test.ts`: assert `changes` beside `changedAt` in the existing cases. A repeat and a clear with nothing held count nothing.
   - b. The key-timing test (`worker-link.test.ts:428-447`) keeps every expectation. The replay test (486-499) still holds.
   - c. New: over frames with no key change, `changedAt` is never read. Use a stand-in that counts its getter's reads; the count must be 0.
   - d. New, run on both heads (the base is fafdb33's code, in a scratch run that is never committed): after `tick(3, 1030)`, a `frame` that still shows the change at 1012, then a tick of the newer post. Both heads must give the same result. This is the path that a time compare and a count compare both take; see finding F3.
   - e. New, on both heads: two changes with the same time stamp, with a frame between them. Today the second is never timed; with the count it is timed late. Name this one behaviour change in a sentence in the commit message.
4. **The spec.** Use the drafted text (`.checkpoints/cs4c-soldier/a8-allocation-walking.txt`) plus one key tap before `HeapProfiler.startSampling`: down 300 ms, up, wait 300 ms, as your `before` cases did.
   - The tap keeps the page's first key event out of the window. That event is a once-per-page cost, not a per-frame one.
   - The comment names that one-off and its size: 1.7 to 1.9 KB (averages in-8 19,673 vs before-8 17,967; in-32 18,679 vs 16,815). It also names the cause found and the fix. Use the measured size of about 12 bytes per heap number, not the comment's 16.
   - The window still walks: W and S in turn, 8 presses, the mouse moving, at the spec's own viewport.
   - Every limit and floor stays: per frame under 322 + 8 a buffer and over 25; per block under 766 and over 430; the rate under 100,000; the last block under 420.
5. **Measurements.** All in the same container, on one clean development build of the fixed head, three runs each:
   - a. The committed idle spec.
   - b. Your probe's "tap, then no key" case, printing `frame`'s own bytes and `get changedAt`'s. **This is the sharp proof.** It must read at the idle level of (a), not about 40 above it, with `get changedAt` at 0.
   - c. The walking spec. Every run must be under its limit with at least 30 bytes of room (today's idle runs here have 63 to 103).
   - d. A scratch copy of the walking spec at a viewport that slows the container to 31 to 39 frames in the window, the runner's slow end. Every run must be under its limit; report the room.
   - **Stop rule:** stop and push nothing if (b) still shows the steady cost, if any run in (c) or (d) is over its limit, or if any run in (c) has under 30 bytes of room. Bring me the readings. From me it goes to Mustafa, because moving the per-frame limit is his decision. Never a raise.
6. **Commits.**
   - The fix goes first, in its own commit, with the tests of condition 3 and the gate.
   - Then A8 in its own commit: the spec, STATUS and REPO_MAP. Its message gives:
     - (a) to (d) above, on that same head;
     - the unfixed walking readings: 385, 385, 380 without the tap, and 319, 328, 325 for before-8 with the tap;
     - what the card planned: CI's T2-16 pace and switches, and Firefox's query counts.
   - Run the gate after each commit. CI's walking reading goes into the card. A CI reading over the limit follows the standing one-re-run rule, then comes to me, never a raise.
   - I look at the pushed head as usual.
7. **STATUS (83 lines today, at most 100).**
   - One line for F1, found and fixed.
   - One line for F2.
   - One line for F3, only if test 3d confirms it on the base.
   - REPO_MAP lines 133 (`keyboard.ts`) and 140 (`allocation.spec.ts`), where their wording no longer holds.
8. **Review and Brave.** No extra review now. The change is in 4c-2's final diff, which netcode-architect and engine-architect read in the close's one pass. Nothing a player sees, hears or feels, so no Brave item.
9. **The notice to him.** I found no written rule that puts the notice before the edit. I searched `reread-sheet.md`, `for-builder-v7.md`, `plan-4d.md` and his saved words. The nearest pattern is `reread-sheet.md:711`: "he is told in one clause and can overrule". Tell him in one clause in your next message; it asks nothing. If you hold a rule that says "first", follow it, but don't wait for an answer.

## Your three questions
1. **Ruling:** (C), with the conditions above.
2. **ESCALATE:** nothing now. It becomes his only if condition 5's stop rule fires.
3. **Severities:** the runner's idle margin is **Medium** (F2). The per-block margin is **Low** (F4).

## Findings, ranked
- **F1, Medium, fixed by (C).** After the page's first key event, `frame` makes about 12 to 25 bytes of heap numbers a frame. That is the steady +40, with sampling noise. The first key event also adds a one-off of 1.7 to 1.9 KB.
- **F2, Medium: the runner's per-frame room shrinks when the runner is slow.** I pulled the allocation line from 13 CI toolchain runs on this change-set's two branches, heads 265c532 to fafdb33.
  - Bytes a frame: 249 to 342. Room: 44.3 to 106.2.
  - At 31 to 39 frames the room is 44.3 to 68.7. At 54 to 62 frames it is 61.4 to 106.2. The lowest is cc10f52: 342 against 386.3 at 31 frames.
  - Net of 8 a buffer, the bytes climb as frames fall: r = -0.70, about 1.2 bytes per frame fewer. The limit's form does not model a slow runner, and the noise there is about 20 to 25.
  - None of these runs went red on this test. The one red run, 5643bec, was a unit-test failure.
  - Record it in one STATUS line. The limit does not move. 4d's plant run or change-set 5's method looks at the form again. Condition 5d guards the push.
- **F3, Medium, found by reading; test 3d confirms it.** The key timing takes a change late.
  - Sometimes one tick both ends a timing and takes up a second change, for example a tap shorter than a tick. The next frame then takes that change with its old time but a newer post.
  - In the test's own numbers, 1012 is timed to the next tick (for example 1063 - 1012 = 51 ms), not to tick 1030 (18 ms).
  - This inflates PM-0002-13's key-to-tick reading, which is printed, not judged (the mark is a 95th percentile under 50 ms).
  - Do not fix it in A8; (C) keeps today's behaviour. Add a STATUS line beside 3B-KEY-POST if confirmed.
- **F4, Low.** Per block, the container reads 662 to 740 against 766. The runner reads 646 to 726 (room 40 to 120), with no trend against frames. Walking adds nothing. No action.
- **F5, Low, found by reading, Chromium only.** Once D's wrapped press count is 64 to 255, `keys.word(0)` is too big for a small integer (31 bits), so each frame stores a heap number of about 12 bytes, optimised code included. A8 never sees it, since W and S are bytes 0 and 2. It is for change-set 5's measurement (3B-ALLOC-METHOD). No action.
- **F6, Low.** The spec's comment says each number is 16 bytes on the heap; the profile charges about 12 here. Fix it only in the new comment.

## What I checked myself
- **Code read:**
  - `allocation.spec.ts`, whole;
  - the drafted text, whole;
  - `keyboard.ts`, whole;
  - `worker-link.ts` lines 47-53, 89-109 and 455-526;
  - `boot.ts` lines 265-322 (only `WorkerLink.frame` carries the name `frame` in `packages/client/src`);
  - `worker-link.test.ts` lines 1-40 and 420-504.
- **Your probe:** recomputed from `.gate/notes/cs4c-soldier/a8-probe.log`; it matches.
- **CI:** read 13 toolchain logs with `gh run view --log`. Table script: `/tmp/claude-0/-home-user-Shamble-Frontlines/44cdd3b5-415c-5ce9-86f1-d2111034f31b/scratchpad/runner.mjs`.
- **His saved words:** `sha256sum -c` on `handover/SHA256SUMS` passes for the four files I quote. That proves the copies are unchanged since they were saved, nothing more. The bar on (B) stands on my own earlier ruling anyway.

## Not checked
- I ran no browser. Every byte figure from the container is your probe, recomputed from its log, not measured again.
- F3 and F5 are by reading only.
- Whether (C) removes the steady cost is not measured yet; condition 5b decides it.
- I wrote no notes: I have no Write tool, and your rule bars writing them through the shell.

**Decisions needed:** none.

**For Mustafa:** nothing now. After the fix commit, you tell him in one clause that the walking test found a small per-frame allocation in the page's key check, it is fixed in the code, no limit moved and no test was cut.
