# The advisor agent on C5, third brief: what block 21 and the second ruling's build turned up (2026-11-28, 22:05 Amsterdam)

You are the project's advisor agent (main's `.claude/agents/advisor.md`). Change-set 4c-2, step 1, commit C5 (the
movement, committed at 568678847655e94bc7f0d543545b0fe64ac4d7fa, CI green), worktree
`/home/user/Shamble-Frontlines/.gate/cs4b-2`, branch `claude/ecstatic-wozniak-5cbdzs`. Your rulings so far:
`advisor-c5.md` (first) and `advisor-c5-2.md` (second: read it whole first; this brief answers to it). Mustafa is away
until Sunday 29 November 12:00; his message of 12:10 (the card's "Decisions taken") says the advisor agent decides what
it may decide. His MOVE-RULES (a): his sandbox's rules are the game's starting rules, each his to change after he has
played.

The second ruling's code is built on C5, uncommitted, saved as `c5-2-wip.patch` (against C5's head; the live files equal
it): the wall pass's repeat (body.rs `wall_pass`, `WALL_PASSES` 3), the push swept and then wall-passed with a scratch
speed (movement.rs), test 21 in two halves (collision.rs's tests), the yard's push test asserting no speed changes.
rust-reviewer's block 21 (`rust-reviewer-read.md`, "## Block 21", notes B21-0 to B21-4a so far; outputs in
`rr21/`, its traces in `.gate/rr21/`, not kept) is still running its last item (test 21's seeds). Read his sandbox only
at be608cad from this repository's object store (`git show be608cad:src/...`, one git per shell call, git first), for
behaviour and line numbers only.

Rule on each; APPROVE / APPROVE WITH CONDITIONS / ESCALATE (with the question for Mustafa in plain words):

1. **FLOOR-CROSS, your ruling 5's reversing branch.** Condition 3: "If only the landing route under (a) reaches it, it
   comes back to me before any eased pin of that layout." Measured (B21-3a, B21-3b; `rr21/out-fa-b21w.txt`,
   `out-fb-b21w.txt`): block 9's pull layout (a 0.55 m step 0.2 m deep, x 65 to 65.2, before a 3 m wall, x 65.2 to 66),
   walked +x from the ground at 15 distances and three speeds, 150 ticks. Shapes only (your (a)): un-eased 0 of 45 runs
   cycle; eased from rest 34 of 45; eased from full speed 28 of 45. Floor counted ((b)): 0 of 45 in every drive (each
   run that steps on steps once and falls once, then stands at the step's foot, x 64.8, feet 0). Every cycle has period
   11 ticks through an unjumped fall and its landing tick (put out to 64.6 on the landing tick, the step a wall from feet
   below the floor, then a step-up again); 0 ticks inside in every run of both forms. So a plain eased walk reaches the
   cycle, under (a) only. Rule: (a) kept with the cycle a known edge (pinned as it is), (b), or ESCALATE. If (b), say
   what must be re-measured (b6's landing histogram moved 34/35 and 3/2 under it; b9's seven pull runs' end feet).

2. **PULL-KEEP (new; nothing found ruled).** C5's step-up sets the running pull to its own (movement.rs, the step-up:
   `pull = (fixed[0], fixed[1])`), so a step-up whose own pull is none (from over the top, `pull_toward` at distance 0)
   clears a pull still running. His sandbox sets the pull only when its own is positive (be608cad:src/movement.ts:171-176:
   `if (need > 0) { s.pullX = ...; s.pullZ = ...; }`), so a running pull is kept. 11.1 is silent. rust-reviewer named
   it (block 20, its "2f step-up" item (iii), rust-reviewer-read.md:1421: "his sandbox keeps the old one"); I find no
   ruling on it in advisor-c5.md, advisor-c5-2.md or the card. It is what plant M11 ("toward" without "or already over
   it") turned up (B21-4a (i)): with the prototype's switch M11_PULL (the over-only step-up keeps a running pull), the
   outputs equal M11's in b5 and b12, both drives (b6 and b9 not stated): test 8 at 6.3, highest standing 3.5044 / 3.5044
   / 3.5006 under C5's rule and 3.5113 under his (0.5, 1.0, 1.5 m out); the roofs' seams float 0.1897 / 0.1969 -> 0.1766
   and 0.2315 / 0.2382 -> 0.2304. Options: (a) C5's form, recorded as a departure; (b) his sandbox's form (a step-up
   with no pull of its own leaves a running pull as it is). My recommendation: (b), by MOVE-RULES (a). Under (b): which
   final-form numbers become the pins (a final-form run with M11_PULL on, every group), and M11's case (i) no longer
   bites, so its catcher is case (ii) only (item 6).

3. **The eased pins' form (your ruling 3, condition 2: "Each case pins every number the final-form prototype run prints
   for it, to its printed digits").** First the check you asked for ("A C5 number that differs from it is traced before
   any pin"): I replayed the prototype's groups in C5, eased as its drive (b) starts them (the speed set to the wish
   times the case's speed before tick 0), and diffed C5's per-tick trace (x, z, feet bits at each tick's end, the
   prototype's "T" lines) against the prototype's (`.gate/rr21/trace-fb-b*.txt`): **b12 299 lines, 0 differ; b9 5,177,
   0 differ; b5 23,814, 1 differs**: thin-wall run 9,606 of 10,000 (one tick), z 0x40f37c98 against 0x40f37c97. Cause:
   C5 caps a wish longer than 1 (movement.rs:71, `capped`); the harness feeds wishes normalized in f32, and 2,679 of the
   10,000 have f32 length² over 1 (this one 1.0000002); the prototype has no cap; in this one run the rescale moves the
   eased speed, and the end z, by one ulp. In the game a wish comes from whole numbers over 127 (`wish_of`), so the cap
   acts on the keyboard's diagonal, not on such a wish. b6 (332-line driver, 1,233 runs over four wall rules
   interleaved, the push's 16 cases among them) is not replayed yet. The probes are kept in
   `c5-trace-probes.rs.txt` (removed from the source). The printed outputs: drive (a) and drive (b) differ in 78 lines
   (b5 34, b6 26, b9 10, b12 8), and b6 prints 625 lines eased against 593. Options: (a) the printed lines themselves:
   the yard prints each group's lines in the prototype's form and compares them with committed copies of the
   final-form outputs, every printed number to its digits (it ports the prototype's tallies and statistics; my estimate
   500 to 800 lines of test code, the copies about 800 lines of text); (b) per-tick trace equality: the yard replays
   each group's runs eased and compares every tick's x, z and feet bits with the prototype's trace (as files or as one
   digest per group), plus every printed counter the trace cannot show (the push's pushes, turned, kept-going, capped,
   stalled; the set-backs; steps, unjumped falls, flickers) pinned from the printed lines (estimate 300 to 450 lines);
   (c) the yard's drive (a) pins as built plus the eased outcome pins and a few eased numbers (row 17's two tallies, the
   made cases). Per-tick equality is stronger than the printed digits on positions; it is not "every printed number"
   without the counters, so (b) as worded includes them. My recommendation: (b). Rule the form, and how to treat the
   one ulp (the case pinned with C5's bits and the cause in its doc, or the harness's wish fed through `wish_of`'s
   whole numbers, or the run left out and counted). The count: 10,855 written lines after C5 (two-thirds line about
   12,470; the stop line 18,700); steps 2 to 7 still to come.

4. **Test 21's three changes since your ruling 2, each against its condition** (collision.rs's two tests; the card's
   21:52 state; `plants-4c2-test21.txt`):
   - every case is judged before a half fails, and the failure names each rule broken on each shape with its count and
     first case (so a plant shows every check it trips);
   - **(i) two-sided:** where parry3d's cast hits and ours misses, the path's least gap within 1 mm of zero either side.
     As ruled ("at most 1 mm"), a wrong miss of ours on a real contact (least gap below zero) passed (i); now plants O2
     and O3 (the corner missed) turn the library half red too, not only the exact half;
   - **(ii) gains |C|:** parry3d's contact against ours, measured perpendicular (the two times' gap along the move times
     the incidence's cosine at our contact), at most 1 mm. As ruled, |A| reads parry3d against the exact geometry, so a
     defect of ours reached (ii) only through the face rule, and your condition 4's "grown by 2 mm, red through (ii)"
     could not hold; with |C| it does (O5: (ii) |C| and (iii) red on every shape);
   - **(iii) on either query: looser than what I had built** (the distance query alone), within your words ("the
     library's own contact or distance query ... finds the touch within 1 mm"). Cause, found by the 5e-7 m plant: at a
     face touch 4.8e-7 m away (the beam's +x face; start (6.578334, 0.37101048) by (-0.30227834, -0.114941105), feet
     0.7070203) parry3d's distance query answered 1.387e-3 m, its contact query 2.1e-6 m, and the distance query itself
     1.7e-5 m one f32 step farther out (a probe, since removed). On the clean tree the distance query alone was needed 7
     / 9 / 11 times (corner touches the contact query misses) and the contact query alone 0 times; both counts printed.
   Clean (ten provisional seeds): exact half widest 1.31e-7 / 1.24e-7 / 1.11e-7 m; library half |A| and |C| at most
   6.78e-4 / 4.61e-4 / 5.00e-4 m, |B| (the nearer query) at most 4.87e-4 / 2.62e-4 / 2.50e-4 m, (i) 2 cases a shape,
   **0 cast misses**: the cases (iii) exists for have not run on these seeds. Plants: O1 (a ramp's side at its high end's
   height) caught by the library half alone (ramp (ii) |A| x2, |C| x2, (iii) x58) and by two yard tests; O2, O3 by both
   halves; O4 (moved 5e-7 m) by the exact half on every shape, the library half green; O5 (grown 2 mm) by the library
   half through (ii) |C| and (iii) on every shape, the exact half red too; OC1 held; every file put back. Still to come
   before the fix commit: rust-reviewer's seed list, the clean tree and O1 to O5 again on it, (iv) non-zero with each
   cast miss confirmed and its |B| reported. Rule on the three changes (and on whether the seeds' run comes back to you).

5. **The 300 % ramp push case (your ruling 6, condition 3: "two soldiers, one pushed up its slope from within its
   width").** Measured (B21-2c is not yet in the notes; `rr21/out-fa-b21.txt`, the b21C lines): with one pusher (two
   soldiers) the sweep alone never takes him past the set-back's spot in 1,260 runs x 30 ticks, so the plant "the wall
   pass after the push removed" cannot turn a two-soldier case red; with two pushers (three soldiers) the sweep alone
   takes him past it on 86 ticks where the ramp is a wall for him (worst 0.0039 m along), the sweep and the wall pass on
   0. The unscoped measure ("further up than the set-back allows from his feet") counts 52 ticks under the final rule
   too, all where the ramp is no wall for him. Proposed: the made case is three soldiers (the traced b21C2 case: P and
   two pushers on his spot at (60.1, 13.0) on the slope, standing, ticks 0 to 3; P at tick 0 x 0x42712222, the limit,
   with the wall pass; 0x42712626 with the sweep alone), its assertion scoped to ticks where the ramp is a wall for him;
   recorded in the report as a departure from "two soldiers". Rule.

6. **Plant M11 bites, so the yard gains its catcher** (B21-4a): (ii) b21D, a 300 % (and a 200 %) ramp whose top a level
   box continues (the slope head), walked up from (58, 13) at 9.576 and 13.27: with the clause, tick 10 (300 %, 9.576)
   ends on the box at feet 3.0 (0x40400000), without it on the slope at 2.75 (0x40300040); (i) test 8's raised ramp,
   which depends on item 2. I will pin b21D's runs by bits from `rr21/out-fa-b21.txt` (drive (a)); its eased runs by
   item 3's form. Nothing to rule unless you see a reason; it is for your record.

7. **For your record, no ruling needed:** ONE-PASS's made cases are pinned from rust-reviewer's run, not from C5 (your
   ruling 4, conditions 2 and 3): the wall-first case (b21A) and the cap (b21B) by bits, ticks 0 to 8, both drives
   (`rr21/out-fa-b21.txt`, `out-fb-b21.txt`: the positions equal in both drives; only the eased walk into the slot has
   other speeds), with the one-pass plant and a four-pass plant.

Write your answer to `/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/advisor-c5-3.md` (plan
first, a notes line after each ruling). Edit nothing else, commit nothing. Return one line per ruling with its verdict
and conditions, then "Decisions needed" and "For Mustafa".
