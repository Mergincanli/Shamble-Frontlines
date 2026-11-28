# The advisor agent on C5, second rulings (block 20's open points), 2026-11-28

## Plan
1. Read advisor-c5.md (my first rulings), rust-reviewer-read.md "## Block 20" (from "Corrections after the advisor
   tool's review" and "Block 20's answers, as corrected"), the card's "Decisions taken" (Mustafa's 12:10) and its
   states of 20:52 to 20:59.
2. Read the work in progress: crates/sim/src/body.rs (sweep, wall pass, set_back_on), movement.rs, movement_yard.rs,
   collision.rs's test 21, world.rs tests, step_alloc.rs.
3. Read his sandbox at be608cad (yard.ts around :301, :353) for ONE-PASS; behaviour and line numbers only.
4. Rule 1 to 6, a notes line after each.
5. Decisions needed / For Mustafa.

## Notes
- Read (plan steps 1 to 3, done): advisor-c5.md; rust-reviewer-read.md:1373-1464 (block 20, from its notes through
  "as corrected"); the card :190-217 ("Decisions taken") and its states of 20:44 to 21:06 (:269-340); the answers file
  (.checkpoints/cs4-walk/mustafa-2026-11-28-answers.md:24, :27, :31); the question file :221-236 (DEPART-4C), :256-275
  (FALL-STEP); pm-wording-4c2.md:19 (PM-0004-35's draft); engine-architect-read.md:632-639 (GROUND); docs/DECISIONS.md:3159
  ("No pass mark ... is dropped or loosened", his decision of 2026-11-14). Code: the clean body.rs
  (c5-wip/body.rs, sha256 3fad9a10..., equal to the live file when read; first_contact :428-481, sweep_circle :500-583,
  set_back_on :593-631, push_out_of :638-671, wall_pass :685-746, landing_crossed :865-884); movement.rs from
  c5-wip.patch (extracted to the scratchpad; equal to the live file then): step :150-326, push_pass_by :347-440;
  movement_yard.rs :1-60, :255-411; collision.rs test 21 :1426-1620. His sandbox at be608cad: src/yard.ts:296-357,
  src/movement.ts:117-210, src/push.ts:60-114 (behaviour and line numbers only; none of his lines below).
  rust-reviewer's scratch: .gate/rr20/proto20.rs:257-330 (walls_k), :380-400 (the eased drive), :644, :786;
  out-c5-b6.txt, out-c5rep-b6.txt, out-epushc-b6.txt, oracle-10s-0.txt.
- Spot-checks reproduced from block 20's own outputs (read, not re-run): oracle-10s-0.txt: exact half 71,425 / 61,095 /
  46,790 compared (179,310), 0 hit-against-miss, perpendicular at most 1.193e-7 / 1.321e-7 / 1.411e-7 m, along at most
  2.719e-7 (beam); the library's |A| at most 7.025e-4 (box) and its own contact query at our time |B| at most 6.994e-4
  (box), 6.633e-4 (ramp), 4.385e-4 (beam); 12 flips, listed at :93-97, :122-125, :149-151. out-c5-b6.txt:603 and
  out-c5rep-b6.txt:603: "tally B landings: 240 runs, 224 pass". The corner push case: out-c5-b6.txt:548/:550 (and the same
  lines of out-c5rep-b6.txt) 4.6363 under the sweep alone, 4.5161 with the wall pass after it; the brief's 5.198 / 5.340
  are out-epushc-b6.txt:548/:550 (eased with the corner fix, not the most C5-like form). Across the 16 push cases of
  out-c5-b6.txt the sweep alone and the sweep with the wall pass differ in that one line only; out-c5-b6.txt and
  out-c5rep-b6.txt differ in no line.

## Ruling 1. The set-back's guard: APPROVE WITH CONDITIONS (it supersedes ruling 2's "and over its slope")
- **Basis.** His sandbox's wall rule: a ramp that is a wall for him, with his centre across its width, sets him back
  along the slope only when he is further up than the step reaches, and otherwise leaves him; it never falls through to
  the push-out (be608cad:src/yard.ts:318-334, the push-out at :336-350). Outside the width the ramp is pushed out of
  like any block. That is the form every measured run of blocks 10, 12, 13 and 19 ran (the guard off,
  rr-body-proto-7.rs:198-222); with my words' guard on, b5's two roofs and b12's test 8 are not gained (18 runs, B20-2b),
  and C5's own yard tests showed the same before the fix (the card's 20:52 state). The clean body.rs builds the sandbox's
  form (set_back_on :603-631: `None` only outside the width).
- **Conditions:**
  1. Ruling 2 item 1 now reads: "a ramp that is a wall for him, with his centre within its width, sets him back if he is
     further up its slope than the step reaches, else leaves him where he is; it is never pushed out of from within its
     width; outside its width its sides are pushed out of like any wall." 11.3's "and over the slope" and block 19's 2e
     sentence are superseded in the report, as rust-reviewer's correction already says.
  2. Recorded departure (Low): his sandbox counts a centre exactly on a side line as within the width (yard.ts:324);
     C5 does not (body.rs:603). R3 met it 0 times in every measured group. In the report's departures list.
  3. Plants: M5 (the guard put back; red on rows 6 and 8) and M6 (row 10's new plant, the sweep's ramp rule removed) are
     in plants-4c2.py:372 and :376; both must be red again on the final tree (see "Every ruling" below).
- Notes: [C5-2-1] ruling 1 written: approve; the sandbox settles it; side-line difference recorded; M5 and M6 stand.

## Ruling 2. TEST21-FORM: APPROVE WITH CONDITIONS, option (b) amended; decided here (it keeps his words)
- **Why it is mine.** His words (answers :24): "The collision library stays the check on our own sweeps for every shape
  the game uses, the ramp included, before the movement step counts as done." They set no tolerance. The 1e-5 and the
  strict library hit-against-miss are rust-reviewer's row 21 and the main session's draft of PM-0004-35
  (pm-wording-4c2.md:19, "hit times within 1e-5, and a miss against a miss"), which he has not read yet. His rule of
  2026-11-14 (docs/DECISIONS.md:3159: no pass mark dropped or loosened without his word) is kept: PM-0004-35's old row
  asks nothing of a sweep check (the library's sweeps were the sweeps), and the new row, amended below, asks more than
  the old. The test of "keeps his words" is whether the library still fails the test for every shape and for both of
  our outcomes. Under (b) as the brief words it ("its misses counted and reported"), a wrong hit of ours where the 3D
  cylinder touches nothing would pass through the library unchallenged; condition 2 (iii) closes that. With it, the
  library still catches, on every shape, a wrong hit, a wrong miss, and a contact or face more than 1 mm off.
- **Why not (a).** As written, test 21 passes on its one seed only and fails off it through the library alone (B20-4b,
  B20-4c; spot-checked above): evidence that does not hold (High). It cannot be committed as the check.
- **The cause** (my ruling 5 (ii) asked for it before any tolerance above 1e-5): the library's f32 GJK, its "last chance"
  exit (gjk.rs:754, :760-774; its tolerance eps_tol at :141), its iteration cap (:850-851) and its past-the-end drop
  (shape_cast_support_map_support_map.rs:32), as rust-reviewer's correction cites them; not our sweep (ours lies within
  1.41e-7 m of the exact touch), not grazing. So the library's half is checked at the library's own scale.
- **Conditions:**
  1. **The exact half:** our sweep (`contact_share`) against the exact first contact worked in f64 from the f32 inputs,
     in test code that calls nothing of body.rs (its own clamp and grown footprint; the least gap by ternary search, valid
     because the distance from a point moving on a line to a convex footprint is convex along the line; the first root
     by bisection). Hit against miss strict; the contact within 3e-7 m perpendicular. The case generator asserts every
     coordinate under 8 m (the tolerance is about 0.63 of the f32 spacing there and is claimed nowhere above). Plant: the
     footprint moved 5e-7 m on x, red on every shape (measured 5.5e-7 to 6.1e-7 m).
  2. **The library half, on every case of the same stream:** (i) the library hits and ours does not: our path's least
     gap (the exact half's) at most 1 mm, else fail; (ii) both hit: |A| (our exact distance at the library's time, less
     the radius) at most 1 mm, and the same face or edge by a rule the test states (its measured worst reported), else
     fail; (iii) **ours hits, whatever the library's cast says: the library's own contact or distance query, with his
     cylinder placed at our contact, finds the touch within 1 mm** (|B|, measured at most 6.994e-4 over the ten seeds),
     else fail, so every hit of ours is confirmed through the library, the four its cast misses included; (iv) the
     cast's misses on our hits are counted and printed by kind (at the move's end; elsewhere), not a failure once (iii)
     holds. The 1 mm rules were proposed, not run: (ii) and (iii) and the face rule are run on the ten seeds before they
     are pinned (margins on the measured worst: 1.42 times for |A|, about 11 for the gaps). The |B| column
     (oracle-10s-0.txt) covers pairs where both hit only, at most 6.994e-4 (margin 1.43); the four flips where ours hits
     and the cast misses (oracle-10s-0.txt:93-95, :122) print no |B|, and they are the cases (iii) exists for, so they are
     named in that run and their |B| reported.
  2a. **Which cases each half compares.** The exact half: every case where our wall test (`is_wall` at the start, at his
     feet) makes the shape a wall, less ramp starts within its width short of its high end (the set-back's, never the
     sweep's); ramp starts beyond its high end within its width stay in. The library half: the same stream, less test 21's
     left-out classes, each counted, judged from the library's contact for (i) and (ii) and from our contact for (iii):
     a face that is not vertical (tops, bottoms, a ramp's slope: the arc's), a face whose height at the contact point is
     within the step from his feet (a step for us, or the 2.5D form's ramp side, which ours treats as a wall over its whole
     length), feet exactly at a shape's top or bottom. Without that last set, (iii) would fail by design on a ramp's side
     near its low end.
  3. **Size:** the committed test runs ten seeds x 30,000 cases a shape, both halves; never one seed again. The measured
     run reported 1.29 s (oracle-10s-0.txt; its build profile not checked). If the debug test takes more than 60 s, it
     comes back to me with its time; it is never thinned.
  4. **Plants for the library half by itself, above its 1 mm:** our sweep's footprint grown by 2 mm, red through (ii)
     and (iii) on every shape, the exact half's verdict reported apart; and PM-0004-35's draft bite (a ramp's side planted
     at its high end's height) run again, the report saying which half catches it.
  5. **Words:** pm-wording-4c2.md:19 rewritten to the two halves before the report (ours against the exact geometry
     within 3e-7 m perpendicular, no hit against a miss; the library against ours within 1 mm, every hit of ours
     confirmed by the library's own query, its misses counted). The report shows row 21's 1e-5 beside the 3e-7 m and the
     1 mm, with the cause above, in his item 12 a side-by-side. Nothing for the question file: he reads it there.
  6. **Where it lands:** in C5's commit, replacing test 21's 2 mm and its strict library hit-against-miss. Step 1 does
     not count as done until both halves are green on the ten seeds.
  7. Finding (Low): rust-reviewer's corrected split of the 12 flips ("7 library hits ..., 4 ours at t >= 0.9998 ..., 1
     real contact at t 0.6776") is 8 / 3 / 1 in oracle-10s-0.txt (:93-97, :122-125, :149-151); the total 12 holds.
     Corrected in the report.
- Notes: [C5-2-2] ruling 2 written: (b) amended, mine; the library confirms every hit of ours; ten seeds; plants on
  both halves; PM-0004-35's draft rewritten.

(Rulings 4, 5 and 6 come before 3: they fix the tick's form, and ruling 3's expected numbers depend on it.)

## Ruling 4. ONE-PASS: APPROVE WITH CONDITIONS, option (b), decided here
- **Basis.** His sandbox repeats its wall pass, at most three passes, and stops after a pass in which nothing ran
  (be608cad:src/yard.ts:301, :351-353); then the edge (:355-356). MOVE-RULES (a) took the sandbox's rules as the
  starting rules. The repeat costs nothing measured (0 runs differ in b5, b6, b9, b12, un-eased or eased, B20-6 and its
  correction) and removes the one measured tick inside a wall (b20's wall-first map: 0.10 m standing, 0.31 m walking).
- **Why "again only when his centre changed" agrees with the measured rule.** The sandbox and proto20 (walls_k,
  proto20.rs:257-330) repeat whenever a push-out ran, even one that moved nothing. A pass that changes no bit of his
  centre leaves every shape's judgement as it was, so a further pass can only recompute the same push-outs from the same
  spot and remove the speed into them again. proto20 ran 7,063 / 4,281 / 76 / 36 such second passes (b5, b6, b9, b12)
  and none changed a bit. The passes C5's form skips are among those (a move implies a push-out ran, so C5 never runs a
  pass the measured rule would not), so on every measured run the two forms agree; in general they may differ only by
  the ulps of a radial push-out recomputed from its own result and by speed removed twice. It is also closer to his
  sandbox's speed rule, which takes the speed once from the pass's net move (movement.ts:147-157, R2), so a zero move
  removes nothing. Recorded as the sandbox's repeat with that stop rule.
- **Conditions:**
  1. At most three passes over the candidates in rising index. A further pass runs only when the pass before changed his
     centre by bits: his centre at that pass's start against its end (a set-back or push-out that left the same bits is
     no change). Each pass starts at the lowest index of the current candidate list, the re-query rule unchanged
     within a pass. The bounds come once, after the last pass. The third pass's result stands even if it moved him.
  2. Row 41 gains the wall-first case (b20's third map: the wall at index 0, the wide block at index 1, start (2.8, -0.1)),
     standing and walking +z at 6.3, ticks 0 to 8. The expected bits come from rust-reviewer's repeat run in C5's exit
     form (the grown face), not from C5. By symmetry with ruling 2's row 41 I expect tick 0 at x -0.4 (becccccd), z -0.2
     (be4ccccd), but that is a prediction, not the pin. Plant: one pass, red on that case (0.10 m and 0.31 m inside on
     tick 0).
  3. The cap is pinned: a made case where the third pass still moves him (a fed start in a slot narrower than his
     diameter between two walls). Its end is pinned and the step returns. Listed with the known edges (only a fed row or
     a spawn reaches it). Low.
  4. Row 24's totality case and the every-shape control (tree against `Near::every`, bits equal each tick) still hold
     with the repeat.
  5. The push's wall pass (ruling 6) is the same function, repeat included.
- Notes: [C5-2-4] ruling 4 written: (b), mine; the stop on an unchanged centre argued from 0 changed bits in 11,456
  second passes; the wall-first case pinned from the prototype's run; the cap pinned.

## Ruling 5. FLOOR-CROSS: APPROVE WITH CONDITIONS, option (a), the form C5 holds now; decided here
- **Facts.** His sandbox has no landing crossing at all. On a falling tick it judges walls and the step-up from the
  end-of-tick feet (movement.ts:125-131, then :146 and :164), which may lie below the ground. So on b6 run 409 (off the
  3.05 m ledge beside the 0.55 m step) his sandbox's rule, by reading (not run), makes the step a wall, pushes him out
  of it and stands him on the ground: the shapes-only outcome. "Landing as on any walkable top" is engine-architect's GROUND ruling
  (engine-architect-read.md:634), not his words and not map.rs's doc (map.rs:3-4 says only "stands on it, and a fall ends
  on it"). The crossing itself is ours, a fix for a top crossed inside one tick (G9, the landing fix). The ground needs no
  such fix: standing always catches it (its limit is at least the start feet plus 0.1 mm, movement.rs:283-289 in the
  patch).
- **Why (a).** It is the form every measured run of blocks 5 to 19 ran, and his sandbox's outcome where the two
  differ. Counting the floor would change an outcome his sandbox gives (run 409, and b9's seven pull runs' paths), only
  for symmetry with our own fix, and it would add a departure from his sandbox to record and put to him. Under (a) the
  ground is still landed on and stood on (GROUND's "a fall ends on it" holds); only the landing tick's wall test there
  is judged from his end feet, as in his sandbox. No stated number moves either way (B20-3a). In the eased C5-like runs
  I diffed out-c5-b*.txt (floor counted) against out-c5nofloor-b*.txt (shapes only): b5 0 lines, b12 0, b20 0; b6 2 (the
  land-outcome histogram, ledge 3.05 to 0.00: 34 against 35 runs, to 0.55: 3 against 2); b9 7 (the pull runs' end feet,
  0.00 against 0.55 / 0.54 / 0.34 / 0.22, 0 ticks inside either way). Row 17's tally is 224 of 240 in both
  (out-c5nofloor-b6.txt:603).
- **I overrule both recommenders here.** rust-reviewer (block 20, answer 3) and the main session recommended (b). What
  would reverse me: a measured case where the shapes-only form leaves him inside a shape or puts him through a top; the
  walk-route measure below showing the cycle reachable only by the landing route under (a); or engine-architect showing
  that GROUND's ruling was meant to decide the landing tick's wall test. And his word, of course.
- **Finding (Low):** rust-reviewer-read.md:1454 lists "the floor counted" as already in the live body.rs 3fad9a10. That
  file (c5-wip/body.rs, the same sha256) counts the shapes' tops only (landing_crossed :860-884; the step calls it at
  movement.rs:215-222 with nothing for the floor). Its answer 3 ("body.rs's form (floor counted) stands") rests on that
  misreading. Its measurements of both forms are unaffected.
- **The 11-tick oscillation does not decide it.** Under (a), eased, at block 9's 0.2 m deep step before a 3 m wall, he
  steps on, falls off and steps on again every 11 ticks under a held wish. Whether a plain walk reaches the same cycle
  under either form is unmeasured. His sandbox's step-up and foot rules are the same, so it probably cycles there too
  (not run).
- **Conditions:**
  1. No code change. body.rs's doc of `landing_crossed` (:860-863) already says it. The report's departures list says:
     "the landing crossing counts the shapes' tops only; the ground is left to standing (the measured form, and his
     sandbox's outcome)", with GROUND's wording beside it.
  2. engine-architect (owner of GROUND) reads that line in C5's review round. An objection comes back to me before C5's
     head is approved.
  3. rust-reviewer measures the walk route on block 9's pull layout, eased, from rest and from full speed, walking at the
     step from the ground, under both forms. If a walk reaches the cycle under both, it is a layout observation for
     game-designer (a step shallower than his foot's reach, in front of a wall), a STATUS follow-up, and a known edge
     pinned as it is in the eased runs. If only the landing route under (a) reaches it, it comes back to me before any
     eased pin of that layout.
- Notes: [C5-2-5] ruling 5 written: (a), mine; the sandbox's outcome and the measured form; GROUND's words placed as
  engine-architect's; the walk route to the cycle measured before an eased pin.

## Ruling 6. The push's wall pass: APPROVE WITH CONDITIONS, the sweep and then the wall pass; decided here
- **Basis.** His sandbox ends every push in the walk's own wall rule (be608cad:src/push.ts:111-112: the walls, the
  ramp's set-back and the edge). C5's walk wall rule is the sweep and then the wall pass. The sweep alone leaves a ramp
  within its width, short of its high end, to the set-back (first_contact, body.rs:440-451). So a push up a steep ramp's
  slope from within its width (the yard's 300 % ramp) gets no set-back that tick. No block 6 F case meets a ramp, so no
  run measures it, but the code shows it. Measured cost: un-eased nothing (16 of 16 printed). Eased, in the most C5-like
  form, one case moves: the corner, end distance 4.6363 to 4.5161 (out-c5-b6.txt:548/:550; the brief's 5.198 / 5.340
  are from out-epushc-b6.txt). Slot orders 15 of 16 in every form, 0 ticks inside in every form with the corner fix.
- **Conditions:**
  1. The push's move: the sweep (no speed slide) from where he stands, then `wall_pass` at his feet, repeat (ruling 4)
     and bounds included. The candidates come from the push's own box, re-asked within his radius plus the margin after a
     push-out. Counted in `QueryCounts`.
  2. The push changes no velocity (my ruling 5 (i) condition 1). `wall_pass` writes the speed, so the push gives it a
     scratch speed and drops it. Assert: every row's velocity bits are equal before and after `push_pass`, in row 20's
     cases. Plant: the scratch speed written back, red.
  3. A made case on the 300 % ramp: two soldiers, one pushed up its slope from within its width. With the wall pass,
     his centre is never further up after the push than the set-back allows from his feet. Plant: the wall pass after
     the push removed, red on that case.
  4. Row 20's numbers, its ends included, on both drives, come from the final-form run (ruling 3, condition 2), which
     covers row 20 on the prototype's drive too: the repeat inside the push's wall pass has run on neither drive
     (proto20.rs:259 repeats the walk's pass only). No push number is pinned before it, un-eased included. What holds
     meanwhile: Sweep2W equals Sweep2 in 16 of 16 printed un-eased with one pass, and row 20's slot orders and "never
     inside" stay asserted as built.
  5. 11.1 item 3's "our one sweep" becomes "our sweep and the walk's wall pass, the speed untouched", named in the
     report's departures with his sandbox's rule as the basis.
- Notes: [C5-2-6] ruling 6 written: sweep then wall pass with a scratch speed; the ramp hole read in first_contact; a
  made ramp case and two plants.

## Ruling 3. EASED-NUMBERS: APPROVE WITH CONDITIONS, option (b) strengthened; (a)'s re-measure from rest is a follow-up
- **Why not (b) as worded.** "Outcomes only" leaves the best evidence unused. rust-reviewer's prototype already runs
  every case eased in a C5-like form (.gate/rr20/out-c5*.txt). Those are an independent implementation's numbers for the
  game's own tick. The eased runs should meet them, not only stay out of walls.
- **Why not (a) now.** Rows 6 to 21's stated numbers were measured on the prototype's drive, and the yard tests meet them
  on that drive (the card's 20:52 state). Row 19 and the made-table test pin the easing from rest. The eased runs below
  pin the game's tick on the same cases. A from-rest table adds the speed's first few ticks before each obstacle,
  which the three case speeds already bracket.
- **Conditions:**
  1. The yard tests keep the prototype's drive and every stated number. Their doc and the report call it "the
     prototype's drive: the speed set to the wish times the case's speed at each tick's start", never the game's tick.
  2. **Eased runs of the same cases (rows 6 to 20), as proto20's eased runs start them** (proto20.rs:390-395: the speed
     set once, on tick 0, to the wish times the case's speed, then the step's own easing every tick). Each case pins every
     number the final-form prototype run prints for it, to its printed digits, beside the outcomes (no tick inside, the
     tops gained or refused). **The final form is one rust-reviewer run not yet made:** eased, his table's `Rules` bits,
     the corner fix in both sweeps, the grown-face exit, the crossing on shapes only (ruling 5), the repeat in both the
     walk's and the push's wall pass (ruling 4; proto20's REPEAT3 covers the walk's only, :259), the push through the
     sweep and the wall pass (ruling 6). Its outputs are saved under `.checkpoints/cs4c-soldier/` (`.gate/` is
     gitignored) and cited by file and line. A C5 number that differs from it is traced before any pin; it comes to me
     unless the cause is a known ulp source.
  3. **Row 17's rule, restated for both drives:** a bounce is an upward speed after the landing tick without a jump, or
     a rise of his feet not made by a step-up or a ramp under his foot. A glide after landing (down or up a ramp, onto a
     step by a step-up, or off an edge into a walk-off fall) is no bounce. The eased landings then pass 240 of 240. The
     old rule's count is asserted too, so the restatement shows what it changed: 224 of 240 in out-c5-b6.txt:603, or
     whatever the final-form run prints (out-c5nofloor-b6.txt:603, the shapes-only form, also prints 224). Plant: a
     landing that keeps its upward speed, red on both drives.
  4. Block 9's pull layout under ruling 5 (a) is a known edge until ruling 5's condition 3 is measured. The yard's
     flicker counter counts only a landing back at the height the fall began (movement_yard.rs:387-391), so the cycle
     (falls from 0.55 m to the ground) reads 0 there; pin its steps, its unjumped falls and its end feet as they are
     (out-c5nofloor-b9.txt:11-18 prints end feet 0.55 / 0.54 / 0.34 / 0.22 at x 64.8, 0 ticks inside), not "no
     flicker".
  5. **Order:** the un-eased walk pins need not wait. No eased number and no push number on either drive is pinned
     before the final-form run (condition 2; ruling 6, condition 4). C5's commit may carry the un-eased pins and the eased outcome pins. Step 1 does not count as done,
     and C5's head goes to no review, before the eased number pins are in.
  6. (a)'s re-measure from rest, every row: a STATUS follow-up, named for step 6's walk recording. It does not block
     C5's commit.
- Notes: [C5-2-3] ruling 3 written: the prototype's drive kept as measured; eased runs pin the final-form prototype's
  printed numbers; row 17's rule restated with the old count kept; one final-form run blocks the eased and push pins.

## Every ruling: the plants and the predictions
- The 49 plants now running (started 21:10) run against the form before these rulings. Rulings 2, 4 and 6 change code
  and add plants: ruling 2's 5e-7 m and 2 mm plants and the ramp-side bite; ruling 4's one pass; ruling 6's scratch speed
  written back and wall pass removed; ruling 3's kept upward speed. After the changes, the whole plant set runs again on
  the final tree, every plant red and every file put back.
- Before that run, write down what each change should move: the recordings (`first-loop.hashes`, `.vector.txt`,
  `manifest.txt`; I expect no change from the repeat or the push's wall pass, since the recording holds one soldier and
  no wall-first layout), world.rs's known answers (expected unchanged), and row 20 and row 41's ends. Then run, and
  explain any difference before a pin moves.

## Finding: a planted line in a saved copy (Medium)
- `.checkpoints/cs4c-soldier/c5-wip/movement.rs` was rewritten at 20:10 UTC (21:10 Amsterdam) with plant M20's line at
  :391 (`* if i == 0 { 0.6 } else { 0.4 }`; 16,096 bytes), and again at 20:13:13 UTC, clean (16,069 bytes, equal to
  c5-wip.patch's movement.rs and to the live file then). Something copies the live files into c5-wip/ while the plant
  runner has a line planted. A save or commit during the run could put a planted line into the notes, and a restore
  after a usage limit would bring it back as the build.
- Fix: no copy into c5-wip/ while the runner runs, or the runner puts every file back before each copy. After the run,
  check every c5-wip file and c5-wip.patch by sha256 against the clean state before any save, commit or restore.
  c5-wip.patch is dated 20:03 UTC, before the run, so it is clean.

## Not checked
- No Rust built or run, and the gate not run: C5 is work in progress under a running plant run, with no head to judge.
- Block 20's numbers beyond the spot-checks above (read from its output files, not re-run). rust-reviewer's
  oracle code (oracle_measures.rs.txt) not read.
- His sandbox not run. "It probably cycles there too" (ruling 5) is a reading, not a run. The push's ramp hole
  (ruling 6) is read from first_contact, not run.
- Whether the push cases of b6 use a ramp: read from the case names in out-c5-b6.txt only.
- Debug-build time of the ten-seed test 21 (ruling 2, condition 3).

## Process
- One slip: my first git call used `git -C <worktree> status`; the hook refused it and nothing ran. Every other git call
  stood alone with git first, no cd. I wrote only this file and three scratch files in the session's scratchpad
  (movement-from-patch.rs, s2.txt, s2w.txt).

## Decisions needed (for Mustafa; none new from this round, both from my first rulings, open and non-blocking)
- **DIAG-SPEED:** should a keyboard diagonal walk at exactly his full speed, as in his sandbox? Why it matters: the move
  arrives as whole numbers up to 127, so the diagonal (89, 89) is 0.9911 long and he walks it 0.9 % slower than
  straight. His sandbox walks both at exactly full speed. Options: (a) leave it; (b) in step 2, a move at least as long
  as the keyboard's diagonal counts as full length; (c) the page sends something else (not possible: (90, 90) is longer
  than 127 and the room refuses it). Recommendation: (b) in step 2. Until he answers, nothing is built for it.
- **STAMINA-TICK:** should the sprint last exactly his slider's time, or one tick longer as his sandbox's sums give?
  Why it matters: the game counts stamina in whole units, so 7 s of sprint is exactly 210 ticks and the return at 30 %
  exactly 45. His sandbox, worked out at 30 steps a second (not run), reaches them on ticks 211 and 46, 33 ms later.
  Options: (a) exactly the slider's times; (b) copy the extra tick. Recommendation: (a). Built as (a) until he answers.

## For Mustafa
1. Answer DIAG-SPEED (the question file). Nothing is built for it until you do.
2. Confirm or overrule STAMINA-TICK (the question file). It stays as built (exactly the slider's times) until then.
3. Nothing else from this round. The test-21 change (ruling 2) reaches you in the soldier's report, in the PM-0004-35
   side-by-side your item 12 a asked for.

## Return
- 1 Set-back guard: APPROVE WITH CONDITIONS; supersedes "and over its slope" (the sandbox's form, yard.ts:318-334); side
  lines recorded (Low); M5 and M6 red again on the final tree.
- 2 TEST21-FORM: APPROVE WITH CONDITIONS, (b) amended, mine (keeps his words); exact half at 3e-7 m (no code from
  body.rs, under 8 m, 5e-7 m plant); library half at 1 mm with every hit of ours confirmed by the library's own query
  (the clause (b) lacked), the four cast-miss flips measured for it first; each half's case selection stated; ten seeds;
  2 mm plant; PM-0004-35's draft rewritten; lands in C5's commit; step 1 not done until both halves are green.
- 3 EASED-NUMBERS: APPROVE WITH CONDITIONS, (b) strengthened; eased runs pin the final-form prototype's printed numbers
  (one rust-reviewer run, outputs under .checkpoints/); row 17 restated, old count kept (224); un-eased walk pins go
  on; eased pins and every push pin (both drives) wait for that run; the pull layout pinned by steps, unjumped falls and
  end feet; (a) from rest a follow-up for step 6; not blocking C5's commit, blocking step 1's "done".
- 4 ONE-PASS: APPROVE WITH CONDITIONS, (b), mine; three passes at most, again only on a changed centre; wall-first case
  pinned from the prototype's repeat run; one-pass plant; the cap pinned.
- 5 FLOOR-CROSS: APPROVE WITH CONDITIONS, (a), mine, overruling both recommenders (the sandbox's outcome by reading,
  the measured form, no code change; what would reverse it is written); engine-architect reads the departure line; the
  walk route to the 11-tick cycle measured before an eased pin; rust-reviewer's "floor counted in 3fad9a10" is a
  misreading (Low).
- 6 The push's wall pass: APPROVE WITH CONDITIONS, sweep then wall pass (his sandbox's push ends in the walk's wall rule;
  the sweep alone skips a ramp's set-back); scratch speed with a bits assert; a made 300 % ramp case; two plants.
- What blocks what: the final-form prototype run blocks every eased pin and every push pin; both halves of test 21
  green on the ten seeds block step 1's "done"; nothing blocks the un-eased walk pins or C5's commit.
- Finding (Medium): c5-wip/movement.rs held plant M20 at 20:10 UTC; no copies during the plant run; check by sha256 after.
DONE
