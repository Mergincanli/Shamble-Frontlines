# The judge's follow-ups from the two merge reviews: plan (one small change-set)
2026-12-01, Netcode Builder 2. For the advisor agent's review; no judge or marks edit before its APPROVE.
Base: the netcode branch's head fb89b68c (my branch fast-forwarded to it; my one-way delay work is in it at cb600ede).
Paths are under `spikes/netcode-proof/`.

## 1. Goal and sources
- **Mustafa's block of 2026-12-01** (pasted into this chat; the netcode chat's "message 4",
  `.checkpoints/netcode-proof-test/msg-2026-12-01.md:86-93`): "Four Lows for your lane as forward fixes" (L1 to L4,
  `review-nb2-c10.md`), four more from the review of my fix pass (T-6 to T-9, `review-um4-nb2b-test.md:211-240`), and
  the timing: "nothing of it lands on claude/netcode-proof-test-plan-hcky5g before R1's run on Thu 3 Dec ... Build and
  review on your own branch; the netcode lane takes it in after R1, as before."
- **One more finding of the same review, not in his block:** M1 (Medium, `review-nb2-c10.md:91-107`). The netcode
  chat wrote a block about it for this chat on 27 November (`msg-2026-11-27.md:88-91`), which never reached it. It is
  a defect in my own code in my lane (a reason text; no verdict changes), so I plan it here and say so to Mustafa.
- **Change type:** logic (a reason text in the judge) and tests. Risk tier 1. Fence: `crates/judge/`, `marks/`, my notes.
  marks.json is not touched.

## 2. What changes
- **M1, `crates/judge/src/figures.rs:718-726` (`coverage`'s reason):** the arm `Some(end) if b <= *end` says "the stop,
  not a leave" without asking `at_stop`, so a session that left properly but whose first resolved tick came late is
  told its end is at the stop. Fix as the review words it: the arm becomes `Some(end) if at_stop(end)`, and the first
  arm gains `|| left`, so a failure on the start alone (`c > a` with a proper leave) carries no tail note. The verdict
  (INVALID) does not change. Test: the review's trace (admit 5, room hashes 5 to 10, client resolves 7 to 9,
  `session_end` 10, the room's last tick record 12): INVALID, the exact reason, no "the stop" in it.
- **L1, test only:** a hole inside an EARLIER session while a later one exists (the `rejoined` run with the hole at
  tick 3): "slot 0, tick 3: the room logged a hash and no client log resolves it".
- **L2, test only:** the stop is the room log's last tick record in ANY phase: one case whose last two room tick
  records are phase `after`, with the `session_end` at the last measured tick: still a leave, its tail allowed.
- **L3:** the typo "ticks 11 was" in a test comment. **L4:** `marks/README.md:88` re-wrapped at 120 (no word changes).
- **T-6:** the stale comment at `tests/engine.rs:5218` ("the model adds no delay there") reworded to the code's reason.
- **T-7, test only:** a `max` row in the one-way test mark with its bound in force asserted to the letter, so a plant
  that drops only `Stat::Max` fails a test.
- **T-9, test only:** a base of 39,500,000 (twice the written 19,750,000): the lower end reads `>= 0 (...)` and is
  judged, not a gap.
- **T-8 (the plants' output was not kept):** the plant runner becomes a notes script
  (`.checkpoints/netcode-judge/plant.py`: one defect at a time, the judge's tests, the failing tests' names, the file
  restored), and this change-set's plant run, with the one-way rule's thirteen re-run, is kept as
  `.checkpoints/netcode-judge/plants-followups.txt`.
- **Symbols:** no new function; two match arms in `coverage`. No public API change.

## 3. Tests and evidence
- **Planted defects, each failing a named test and taken back (output kept, T-8):** M1's arm as it was; the lookup
  taking the slot's last session (L1); the stop taken over measured ticks only (L2); `Stat::Max` dropped (T-7);
  `net <= 0` for `net < 0` (T-9); and the one-way rule's thirteen again.
- **Checks on the final head, in this container:** `cargo test -p npt-judge --locked --no-fail-fast`, clippy with
  warnings as errors, `cargo fmt --check`, `--check-marks`, `node spikes/netcode-proof/check.mjs` whole; GitHub's gate,
  smoke and toolchain on the final code commit (pushed without a skip marker).
- **Review:** one reviewer's read, the **test-engineer** at xhigh (the change is tests but for two match arms): it
  runs the tests and the plants itself. Then the advisor agent's read of the head.
- **Size:** about 100 added lines. My own stop: 160. At the stop I cut and tell Mustafa in three lines.

## 4. Rulings asked of the advisor
1. M1 in this change-set though his block names only the eight Lows: right (my lean), or does it need his word first?
2. M1's optional half (`|| left` on the first arm: no tail note when only the start failed): take it (my lean) or leave
   the tail note "(its session_end is at tick N)" on that path?
3. One reviewer (test-engineer), as for the one-way change: right for a change of this size?
4. Anything of the two reviews that I should also take here, or explicitly leave: the reviewer's L5 of the one-way
   read (the label of the part "L2 P0 (the real path, recorded)", a marks.json part name: his), and the two open
   edges of the tail rule (for the L2 writer's brief): I leave all three.
