# rust-reviewer, block 22: the new final-form run, the stall fix measured, b21w's sandbox port (brief, 2026-11-28, 22:29 Amsterdam)

Your notes: `/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rust-reviewer-read.md`, a new "## Block 22"
(plan first, a notes line after each finding, answers, corrections if any). Builds, scratch and **traces** under
`/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr22/` (traces are large: keep them there, with their sha256 written into
the notes folder); **the run's outputs (text), the source as run and the run script** under
`/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rr22/`. Edit no source; commit nothing. One git per
shell call, git first, no `cd`, no `-C`. C5 is 568678847655e94bc7f0d543545b0fe64ac4d7fa; the main session's work on it is
`c5-2-wip.patch` (read C5's code only as `git show 56867884:<path>` plus that patch; plant runs edit the live files at
times). Read the advisor agent's third ruling whole first: `advisor-c5-3.md` (rulings 1, 2, 3 and 8 are this block's).

1. **The new final-form run (ruling 3, condition 1): the only source of the eased pins, the push pins and the made
   cases' bits from now on.** Block 21's final form (proto21 / proto21b as run for out-fa / out-fb) plus, **added one
   at a time, each with its own diff of every printed line against the run before it, every moved line with its
   cause**:
   (a) **C5's wish cap**: a wish longer than 1 rescaled to 1 before use, as `capped` does
       (`git show 56867884:crates/sim/src/movement.rs`, :71-79), on both drives (B21's one-ulp thin-wall run 9,606:
       its z 0x40f37c97 in your trace, 0x40f37c98 in C5's; it should agree after this);
   (b) **PULL_KEEP** (ruling 2, conditions 1 and 2): his sandbox's exact condition
       (be608cad:src/movement.ts:163-176: the step-up sets the pull only when its own `need > 0`; otherwise a running
       pull is left as it is, then dropped when his speed points against it, :178-182), toward or over alike; with a
       counter of step-ups that kept a running pull, split over-only and toward, printed per group;
   (c) **the corner-stall fix** (ruling 8, condition 1): in the slide, a pass that starts where the pass before ended
       and meets, at t = 0, a contact on the same shape with the same normal (by bits) as the one the pass before slid
       on does not count it: that shape is passed over for that pass, the move goes on. In every sweep that slides: the
       walk's, the push's and the pull's.
   Every group (b5, b6, b9, b12, b20, b21, b21w), both drives (a: the speed set to the wish times the case's speed each
   tick; b: eased from full speed). **Trace markers:** in each group, after each printed line, a trace line
   `P <group> <the printed line's number in its output file>`, so that a printed case is the S and T lines since the
   marker before it; the S lines without the counter (or keep it; say which). Save every output and the source as run.
2. **The stall fix measured (ruling 8, condition 2):** rr21_corner_stall's case (the box x -2..0, z -2..0, 2.5 m high;
   start (x0, 1.0), feet 0, walking -z, 40 ticks; x0 = 0.0025 to 0.4 in 2.5 mm steps, 160 offsets) in the prototype's
   full tick, his table and the test bundle, the three speeds, both drives: 0 held; for each run the unmoved ticks after
   its first contact, and the worst (the yard row's bar is set from it); 0 ticks inside. Then the slot mouth walk again
   (B21-2b': from (0.35, 1.0), (0.3, 1.0), (0.2, 1.0) at 6.3 and 13.27, both drives): where each ends, ticks inside.
   Any moved outcome in any group (a top gained or refused, a tally, a slot order) is named for the advisor agent.
3. **b21w with every departure switch off (ruling 1, condition 2 (i)):** the prototype's port of his sandbox (every
   switch that departs from his sandbox off: name them), both crossing forms, both drives: does a plain walk from the
   ground reach the cycle; and which easing that run uses, and where it differs from his sandbox's easing
   (be608cad:src/movement.ts, read only, behaviour and line numbers).
4. **For the yard's eased pins (ruling 3, conditions 2 and 3):** for every printed line of the new run (both drives),
   which of its numbers the T lines (x, z, feet bits per tick) cannot show (the push's pushes, turned, kept-going,
   capped, stalled; set-backs; steps, unjumped falls, flickers; step-ups that kept a pull; any speed): a list per group
   with the line numbers, so the yard pins those from the printed lines and the rest by per-case digests.

Return a short summary per item with its numbers and files, what moved and why, what was not run; then "Decisions
needed" (self-contained) and "For Mustafa".
