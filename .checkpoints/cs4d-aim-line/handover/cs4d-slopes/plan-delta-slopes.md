# The plan's delta for 4d's third pull request, "slopes and the end of Walk" (builder V7; revision 3 of 2026-12-05, about 23:05 UTC)

Plans only, no code. His Advisor's instruction of about 18:32 UTC, in my words: while step c of the aim line waits
for Fable, draft slopes' delta now; it names the lines moved to slopes from the aim line, its size against his 3,300
with the 350 he asked to hear about (SLOPES-350), and which of his two ways eased follows (EASED-FOLLOWS); the advisor
agent reviews it; then stop until his switch; if the aim line's build later changes what slopes needs, revise it then.
**Against:** the approved plan, revision 11 (`git show 94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier/plan-4d.md`,
"plan" below, by line); today's files at 3c8194e4 (main 67a3669b); rust-reviewer's read beside this file
(`rust-reviewer-read-slopes.md`, "the read", with its scratch runs under `runs/`, `proto/`, `tables/`, `ws-*/`).
**Revision 2** writes in the advisor agent's verdict on revision 1, APPROVE on 9 conditions (`advisor-plan-slopes.md`
beside this file), each marked C1 to C9 where it lands (section 12 lists them). Nothing here is built before the aim
line merges (one change-set at a time). Before s0 the delta is checked again against the aim line's merged head, with
condition 5's read (section 8). That re-check confirms the conditions; there is no new review round.
**Revision 3** takes in his SLOPES-350 answer, (b), relayed by his Advisor at 22:56 UTC (his choice at 22:53 UTC; no
words of his to quote): EASED (a) moves behind Shoot's first half, and s5 leaves this pull request. His Advisor's
instruction: the answer enters `docs/DECISIONS.md` by script in my next commit that writes DECISIONS, marked as relayed
(C9), with STATUS's SLOPES-350 line (`docs/STATUS.md:33`) turned to answered and STATUS:76's line on EASED (a) given its
new home, its form (ii) and its size as measured (C7).

## 1. Settled by him since the plan
- **Slopes themselves:** his walk results, item 4, and his SLOPE-WHERE (b) and SLOPE-SCENE (a) (plan line 27, copied
  by script from his saved messages): one tunable number, 45 degrees to start; a steeper surface cannot be stood on and
  the soldier slides off it; steps and ledges keep `step_up_m`; both house roofs stay walkable; one piece clearly
  steeper than the limit, in the yard. Unchanged.
- **AIM-CLOSE-WHERE (b)** (`docs/DECISIONS.md:24`): the close aim (plan step 4) is built in the aim line, not here.
  The movement table goes to version 4 there and to 5 here, the recordings frozen again in each.
- **SLOPES-350** (`docs/DECISIONS.md:132`; his words: "The 350 lines your plan's newest revision adds to the slopes
  step: put that to me when the slopes step comes, not now."): answered (b), relayed by his Advisor (revision 3;
  section 4).
- **EASED-FOLLOWS** (`docs/DECISIONS.md:26`): "When a later movement change (slopes) touches what movement_eased.rs
  pins, its plan says how eased follows: run the prototype again from main's history (b78254c1, as the file's header
  says), or drop eased on my word." Beside it, the same message's item 2 (SIZE-84, `docs/DECISIONS.md:25`): "Keep the
  headroom mode and movement_eased.rs." Section 5.
- **AIM-FIT (b)** (his Advisor's reply of 5 December, 15:18 UTC, in my words): two Lows of the sights moved from the
  aim line into slopes; section 2.
- **The models:** MODEL-FLAG, his 8B (until Sunday) and SUNDAY-MODELS: slopes' commits are rated in section 6.

## 2. What slopes holds now
**Out:** plan step 4, aim close (30 / 120 designed), to the aim line (AIM-CLOSE-WHERE (b); the aim line's step c2).
**In from the aim line** (AIM-FIT (b); `.gate/notes/cs4d-sights/plan-delta-aim.md:149-155`, `:506-511`, `:528-531`):
1. **The lower end of `pull_share_per_step`** (`crates/content/src/movement.rs:42`, today `Range::above(0.0, 1.0)`;
   `docs/STATUS.md:73` holds the question, `:21` names the move), with the table's version 5: `Range::closed(0.000001,
   1.0)`, the lower end counted in. Why (C6): the step's pull (`crates/sim/src/movement.rs:281`) is `x - x * s` in
   f32. A share under 2^-25 (2.98e-8) never shrinks any pull; one over 2^-24 (5.96e-8) shrinks every normal pull;
   between the two it depends on the pull (0.3 m: 4.97e-8; STATUS:73 measured 4.9e-8 never and 5.1e-8 does). 1e-6 is
   about 17 times 2^-24, so every share the table accepts shrinks every normal pull (the advisor agent: none of 274,000
   normal pulls from 2^-126 to 2^11 failed at 1e-6), and his 0.5 is untouched. Tests (C6): the content accepts 1e-6
   and refuses the next double below it; a pull of mantissa 1 + 2^-23 shrinks at 1e-6. `rules.rs:228` stays as it is
   (P5): `NarrowedToZero("pull_share")` stays reachable from tables built in Rust, and its tests at `:591-593` still
   bite. About 5 / 15.
2. **`crates/content/src/camera.rs:10-12` and `:46-48`**, comments only, in the sights close's wording
   (`advisor-close.md:22`), and the same words in the test comment at `:729-730`: 8 / 0. In s0, not the close (C3: so
   that the verifier reads the final code; section 6).
**Kept from the plan:** step 5, the slope limit with its content (plan line 46; section 6, points 7 to 12); the
recordings anew with a house roof and the steeper piece; the three items carried in at 4c-2's close (plan lines
80-93): the ridge, PM-0004-35's counter, EASED (a) (his SLOPES-350 (b), relayed: behind Shoot's first half); step 9,
the end of Walk (section 7).
**What the read changes in step 5** (its section 5):
- **A seventh site, a real defect of the six-site form** (P3): a too-steep top must be refused in seven places, not six:
  `is_wall`'s walkable test (`crates/sim/src/body.rs:297`), `set_back_on`'s share (`:625`), `step_up_target` (`:791`),
  `standing_height` (`:831`), `steepest_under_foot` (`:847`), `landing_crossed` (`:902`), and `at_slope_head`
  (`:263-282`, the ramp test at `:268`). Without the seventh, a box at the head of a steep ramp shorter than 0.4 m is
  waved through as a slope's head: he ends 0.2 or 0.1 m inside the box (`runs/b/probe.txt`); with it he stops at the
  box face (`runs/b/probe-f.txt`). Its probe becomes a test (0.2 and 0.3 m runs at all three speeds end at the box's
  face, x 59.6); the end of Walk plants the seventh site's removal. The prototype carried the same six sites, so its
  agreement could not show this; its new run (section 5) carries all seven.
- **Where he stops at the foot** (P4, ruled; C5). Measured today in every form: his centre stops on the face's low edge
  (`is_wall` reads `height_near` at his centre, so `first_contact`, `body.rs:448`, and `wall_pass`, `:726`, pass the
  foot until his centre crosses it; `set_back_on` with a lift of 0 puts his centre back on the edge; his sides are
  stopped at his circle). His circle at the foot is built only if a short read (rust-reviewer, in scratch, before s1
  and before the prototype's new run) shows all of: every point-8 behaviour holds; the slow step-off ends standing at
  the foot, with no push back toward the platform; the walk-off at full speed lands beyond the foot; no jitter at rest
  at the foot over at least 60 ticks; approaches straight on, at a slant and at the corners; the seventh site's probe
  unchanged; the three recordings at their hashes; about 30 designed lines or fewer, with the prototype's own form of
  it. Otherwise the measured stop is built. The read's result goes to the advisor agent with the re-check before s0.
  Whichever form is built is a default for his veto (BOARD-LOOP's point 3), named in the summary and in step 1 of his
  Brave list; s0 records no P4 answer. The prototype's new run carries the form as built.
- **Rise and run in whole millimetres** by rounding the document's doubles, `(v * 1000.0).round()`, not `on_grid`
  (test worlds feed f32 corners: `crates/sim/src/movement_yard.rs:82-90`); `Solid` (`crates/sim/src/collision.rs:86-91`)
  gains two `i32` fields, its literals at `:300` and `:1362`. The rounding is a new caller of `C::round`: s1 adds it to
  that routine's "why" in `packages/client/scripts/maths-allowed.mjs:40-41`, in one line; the list of routines stays as
  it is (plan point 7) (C8).
- **The tangent and its range** (C2): the tangent comes from `facing_of` (exactly 1.0 at 45 degrees,
  `crates/sim/src/fmath.rs:141`). `slope_limit_deg` takes `Range::closed(10.0, 89.0)` in "deg", as the camera's
  `angle_override_deg` (`crates/content/src/camera.rs:39-41`): 90 lies outside, so every rule in play stays finite and
  the tangent joins `not_finite` (`rules.rs:315-340`). Point 10's "no limit" comes from a test-only constructor, never
  from the content: it sets the tangent to +infinity, 90 degrees' tangent (`fmath.rs:123`). Tests: both ends from both
  sides (10 and 89 accepted, the next double below 10 and the next above 89 refused); a table built in Rust at 90
  degrees refused by name, `NotFinite("slope_limit_tan")`.
- **Point 10 narrows** (P1): of the six tests that run a ramp steeper than 45 degrees, the yard's three
  (`movement_yard.rs:764`, `:1241`, `:1614`) run under the test-only rules with no limit, every assertion kept, each
  doc saying why; eased's three (`crates/sim/src/movement_eased.rs:1504`, `:1519`, `:1545`) follow his way 1 instead
  (section 5). The three recordings replay to their committed hashes under the rule (the test scene's ramps are 43.67,
  43.67, 41.82, 41.82, 14.04 and 26.57 degrees, `content/maps/test-scene.json`).

## 3. The symbols (C1): every one added; none is removed and none renamed
| File | Added | Form |
|---|---|---|
| `crates/sim/src/collision.rs` | `Solid::rise_mm`, `Solid::run_mm` (s1) | `i32`: a ramp's rise, and its run along the rising axis, in whole millimetres of the map's document; 0 and 0 for a box; set in `StaticWorld::build`; the literals at `:300` and `:1362` gain them |
| `crates/sim/src/collision.rs` | `whole_mm` (s1, private) | `fn whole_mm(metres: f64) -> i32`: `(metres * 1000.0).round()`, the new `C::round` caller |
| `crates/sim/src/collision.rs` | `Solid::exposed_high_end` (s2) | `bool`: a ramp's high end meets no top at its own height; false for a box; made once in `StaticWorld::build`; the same two literals gain it |
| `crates/sim/src/collision.rs` | `exposed_at_high_end` (s2, private) | `fn exposed_at_high_end(solid: &Solid, solids: &[Solid]) -> bool`, called once per ramp at build |
| `crates/sim/src/body.rs` | `too_steep` (s1, private) | `fn too_steep(solid: &Solid, rules: &Rules) -> bool`: a ramp whose `rise_mm` is above `run_mm` times `rules.slope_limit_tan` (exactly 45 degrees is not too steep); false for a box; read at the seven sites |
| `crates/sim/src/body.rs` | `QueryCounts::unhandled` (s4) | `u32` with its doc. Incremented in one place, `Near::ask` (`:191-203`), beside `queries` and `candidates`: by the query's indices that name no shape of the world (what `Near::shapes`' `filter_map` drops, `:233-238`), 0 by construction today. Not counted: `StaticWorld::candidates`' drop past `MAX_SHAPES` (`collision.rs:359-364`; `build` refuses more shapes, `:271`); `cast_ray`'s (`collision.rs:453-455`): it has no path for a count, its caller `aim.rs:94` holds none, and the aim line mirrors that cast (re-checked at s0). `first_contact` takes no counts |
| `crates/sim/src/rules.rs` | `Rules::slope_limit_tan` (s1) | `f32`: sine over cosine of `facing_of(m.slope_limit_deg)`, set in `take`; in `not_finite`'s destructure and list (`:317-335`) and in the tests' named-field lists at `:389` and `:426`; not in the narrowing list at `:302-305` (10 degrees gives 0.176, far above the least f32) |
| `crates/sim/src/rules.rs` | `Rules::with_no_slope_limit` (s1) | `#[cfg(test)] #[must_use] pub fn with_no_slope_limit(self) -> Self`, the tangent +infinity, beside `with_headroom_feet` (`:342-350`); read by the yard's three steep tests only |
| `crates/content/src/movement.rs` | `Movement::slope_limit_deg` and its `Field` (s1) | `f64`; `Field { name: "slope_limit_deg", unit: "deg", range: Range::closed(10.0, 89.0) }`; its line in `schema.rs`; the kind's version 5; the generated types made again (`packages/types/src/generated/content/Movement.ts`, `schema/movement.schema.json`) |
| `content/source/` | the his-word row for `slope_limit_deg` in the Testlines tool's table (s1) | as the camera's (plan point 12); SOURCE-GO |
| Tests (new functions, named here) | s1: `a_ramp_over_the_limit_is_refused_at_its_foot`, `the_limit_holds_both_sides_of_45_in_millimetres`, `a_box_at_a_steep_ramp_s_head_is_a_wall`, `a_too_steep_face_is_slid_down_to_its_foot`, `a_least_pull_shrinks_at_the_lower_end` (the yard's tests); `a_table_at_90_degrees_is_refused_by_name` (`rules.rs`); `the_slope_limit_s_range_holds_both_ends`, `the_pull_share_s_lower_end_is_counted_in` (`crates/content`). s2: `a_sprint_over_a_ridge_goes_over`. s4: `the_unhandled_count_stays_0_on_every_face` | |
**No new symbol:** no new `RulesError` variant (a tangent that is no finite number is refused as
`NotFinite("slope_limit_tan")`); `walk`'s new stretches are entries of `WALK_ROUTE` (`crates/devtools/src/scripts.rs:360`)
named by `.named(..)`; the counter's carriers take the fourth value in place: `counts_text`
(`crates/devtools/src/replay.rs:229-234`, which `wasm.rs:75-82` and the manifest line, `files.rs:61-62` and `:94-96`,
print), `COUNTS_AT_LEAST` to `[u32; 4]` (`crates/devtools/tests/recordings.rs:30-34`), the literal at
`world.rs:1471-1475`, and the compares at `packages/e2e/tests/rules/query-counts.spec.ts:61`, `:68` and
`packages/sim-worker/boundary/replay.test.mjs:158`.
**P4's form:** the measured stop adds no symbol. His circle at the foot, if condition 5's read holds it, is a condition
on `too_steep` in `first_contact`'s hand-off (`body.rs:451-463`), with no new name; a name the read's form needs goes to
the advisor agent with the read's result before s0 and joins this table then.
**Changed, signatures kept:** `is_wall`, `set_back_on`, `step_up_target`, `standing_height`, `steepest_under_foot`,
`landing_crossed`, `at_slope_head` (each reads `too_steep`); `first_contact` (s2: the ridge flag at its `beyond_high`
test); `StaticWorld::build`; `Near::ask` (s4); `Rules::take` and `Rules::not_finite`.

## 4. The size, summed again (designed lines, code / tests; the read's numbers are estimates unless "measured"); SLOPES-350
| Part | Plan, revision 11 | Revision 2 |
|---|---|---|
| Step 5, the slope limit (simulation and content), the seventh site and C2's range tests included | 115 / 410 | 60 / 280 |
| C2's test-only constructor, `with_no_slope_limit` | not in it | 4 / 0 |
| Step 5's his-word row in the Testlines tool (the page side; not in the read) | 25 / 30 (starred) | 25 / 30 (starred) |
| The recordings anew (`scripts.rs`, `walk_reaches.rs`; the freeze's files are not counted) | 60 / 100 (starred) | 45 / 140 |
| The ridge (the flag made once at build; the roof pin at `movement_yard.rs:592`; one sprint-over test; its 3 table lines are in the generated row) | 15 / 20 | 25 / 27 |
| PM-0004-35's counter | 30 / 60 (starred) | 15 / 30 |
| EASED (a), the prototype route's harness (its tables below) | 0 / 90 (starred) | 0 / 50 |
| Eased's header with the whole patch, the commits and the run's switches (C4) | not in it | 15 / 0 |
| In from the aim line: the pull share's lower end with C6's two tests; `camera.rs`'s comments | not in it | 5 / 15; 8 / 0 |
| The new `C::round` caller in `maths-allowed.mjs`'s "why" (C8) | not in it | 1 / 0 |
| Step 4, aim close: out, to the aim line | 30 / 120 | 0 |
| **Hand-written, designed** | **1,105 with step 4** | **775** |
| Generated: eased's pins taken again (way 1; with the ridge's 3) | not in it | 96 (measured) |
| Generated: the content kind's types, version 5 (C8) | not in it | about 10 (estimate: the sights' version 3, ea189c7c, added 1 line to `Movement.ts` and 9 to `movement.schema.json` for one field) |
| Generated: EASED (a)'s from-rest tables beside today's (form (ii)) | in the 90 | 411 (measured, made without the limit) to about 455 (estimate: B21's 132 more cases with the limit, 3 to a line, 44 lines) |
| P4's circle at the foot, only if condition 5's read holds it | not in it | at most 30 (its cap), not in the sums below |

**The count** (C8): `count-4c.mjs`'s method, the added lines under `crates/` and `packages/` against main at the aim
line's merge (data under `vectors/` and the recordings' frozen files left out), generated types and tables included.
**The sum, two ways (P6).** With 3.3 on the hand-written lines and the generated lines as measured: 775 x 3.3 = 2,557.5,
plus 517 to 561, **about 3,075 to 3,120 counted: about 180 to 225 under his 3,300** (with the circle, about 3,175 to
3,220: 80 to 125 under). With 3.3 on every line: (775 + 517 to 561) x 3.3, **about 4,265 to 4,410: about 965 to 1,110
over.** At the sights' measured 2.35 (4,091 counted against 1,740 designed, `plan-delta-aim.md:76-77`) on the
hand-written lines: about 2,340 to 2,380. The ratio by his Advisor's AIM-FIT rule is the larger of 3.3 and the
measured one: 3.3. The stop line binds on the real count at each green boundary, not on either projection (P6).
Revision 1 read 760 and about 3,015 to 3,060; revision 2 adds C4's header (+5), C6's tests (+5), C2's constructor (+4),
C8's `C::round` line (+1) and the generated types (+10). The plan's 350 over came from its 1,105 (3,647 at 3.3); step 4
has left, and the read moved five items: step 5 and the counter down, the ridge and the recordings up, EASED (a) from
90 to about 460 to 505 lines with its tables.
**Without EASED (a):** 725 hand-written and 106 generated: about 2,500 counted by the first way, about 2,740 by the
second (with the circle, 2,600 and 2,840): under his 3,300 every way.
**His answer: (b)** (relayed by his Advisor, 22:56 UTC). Slopes is planned without EASED (a): about 2,500 counted by
the first way and 2,740 by the second (2,600 and 2,840 if condition 5's read gives the circle at the foot).
**SLOPES-350, as put to him** (through his Advisor, as BOARD-LOOP asks; kept as asked): slopes reads about 3,075 to 3,220 counted lines
with all three carried items (under his 3,300 only if the generated tables count as measured; about 4,265 to 4,510 if
every line is scaled), or about 2,500 to 2,840 with EASED (a), the re-measure from rest, moved behind Shoot's first
half (under it every way). Options: (a) keep 3,300 and build all three, the stop line binding the build (at 3,300
counted lines stop and ask), as AIM-FIT (b) did; (b) move EASED (a) behind Shoot's first half; (c) raise the line.
**Recommended: (b).** EASED (a) is the item that grew, from 0 / 90 to about 460 to 505 lines; the advisor agent's own
ruling 3 judged what it adds as small (its words, not his: "A from-rest table adds the speed's first few ticks before
each obstacle, which the three case speeds already bracket."); no test that exists today is cut. Under (b) the end of
Walk's verifier runs without EASED (a), a change to the advisor agent's placement of 2 December (STATUS:76) that it
accepts on ruling 3's grounds.
**The two branches** (C7; his answer takes (b)). Under (b): STATUS:76's line on EASED (a) gives its new home (behind Shoot's first half,
beside BUILT-LAST's small change-set), its form (ii) and its size as measured. Under (a) or (c): s5 builds form (ii),
the prototype's from-rest tables beside today's full-speed pins, from the run with the limit and the ridge on; those
tables are measured before s5 and the size projected again at s4's boundary. Replacing the full-speed pins (it deletes
pins that exist) and form (i), the yard's own rows from rest (unsized, and it moves the yard numbers that ruling 3's
condition 1 keeps on the prototype's drive), are not allowed.

## 5. EASED-FOLLOWS: his way 1, the prototype run again
**What step 5 touches in eased** (the read's section 3): three ramps steeper than 45 degrees (`movement_eased.rs:308`
and `:1191`, 71.57 degrees; `:360`, 71.57 and 63.43; none at exactly 45). Four tables change (`B21_EASED`, 151 to 291
printed cases; `B21_PUSHED`; `B9_EASED`; `B9_SANDBOX`), each with its header's sha256 line; three tests (`:1504`,
`:1519`, `:1545`). No change to B12, B20, B21W, B21X, B6, B6_PUSHED, B5 (B5's rows 85 to 87 move with the ridge).
**His two ways:**
1. **Run the prototype again from main's history** (b78254c1 holds `.checkpoints/cs4c-soldier/rr22/proto22.rs.txt` and
   `run22.sh`): rust-reviewer gives its prototype the slope rule at its own sites, from this plan's words and not from
   the game's code (about 10 lines, outside `crates/`), runs its groups, and eased's four tables are taken again from
   the prototype's own traces, never from the game's output, as `movement_eased.rs:1-23` says. Measured in the read:
   the prototype reproduces all 11 of today's headers; with the rule, only b9 and b21 change (the other groups are the
   control); 93 added and 47 deleted on `movement_eased.rs` (96 / 50 with the ridge); the game with the rule passes all
   9 eased tests against those tables (`runs/b/out.txt`), the seventh site changing none of them (`ws-f`). The advisor
   agent reproduced the tables' numstat and the scratch sources' blobs.
2. **Drop eased, on his word:** `movement_eased.rs` (1,551 lines, 9 tests), `crates/sim/src/lib.rs:25` and its REPO_MAP
   row go, with the only tick-for-tick check of the movement against an independent implementation (11 tables, the
   walk route, the sandbox headroom mode, the two push traces).
**Recommended and planned: way 1.** His SIZE-84 says to keep `movement_eased.rs`; way 2 cuts a test (his words of
2026-11-29: "You cut paperwork and never a test."); way 1 needs nothing from him. Not offered: eased's steep cases
under test-only rules with no limit (point 10 applied to eased): neither of his two ways; every eased pin would stay
(the read measured it), and eased would pin no too-steep case while the game runs the limit.
**Where the new run is kept (P2, C4):** no notes folder enters git (his rule of 29 November). The header of
`movement_eased.rs` names the commits by id: b78254c1 for `proto22.rs.txt` and `run22.sh`, and ba3e7bdf^ for
`eased-tables-c5.py` and `eased-digests-c5.py`. It replaces today's sentence that `git log --
.checkpoints/cs4c-soldier/rr22/proto22.rs.txt` names the commit (on main that prints nothing; only `--full-history`
finds it). It carries the whole patch as run: the seven sites, P4's form as built and the `SLOPE_LIMIT` switch
(`RIDGE_FIX` is a switch in proto22 already); and the run's switches: run22.sh's `b5` and `bg5`, with `SLOPE_LIMIT=1`
and `RIDGE_FIX=1`. So the tables can be made again from main's history and the file alone.

## 6. The order of the commits, each rated (each green: the gate, the local checks, CI)
| # | Commit or step | Rating | Why |
|---|---|---|---|
| s0 | Docs first: STATUS's row for slopes under "In flight"; his SLOPES-350 answer only if no earlier commit has entered it (his Advisor: my next commit that writes DECISIONS takes it, likely the aim line's g), by script, marked as relayed and never quoted as his (C9), with STATUS:33 answered and STATUS:76's EASED (a) line moved (C7); no P4 answer (C5); `camera.rs`'s comments (C3) | second | docs and comments |
| s1 | The rule and its content in one commit (VERSION-RULE, plan point 11): the symbols of section 3 marked s1; `too_steep` at the seven sites; the slide (plan point 8; the stop by P4's read); point 10 on the yard's three; s1's tests; the table's version 5 with `slope_limit_deg` (his typed word, marked so) and the pull share's lower end; the his-word row (SOURCE-GO); the generated types; the `C::round` line; all three recordings frozen again; eased's four tables and header from the prototype's new run (section 5), made before this commit | first | the movement and its rules |
| s2 | The ridge (plan line 86): at a sprint over a roof's ridge he goes over, as his sandbox does (his MOVE-RULES (a)); B5's rows 85 to 87 from the same prototype run with the ridge; in `the_yard_s_steps_ledges_ramps_roofs_thin_wall_and_edges` (`movement_yard.rs:419`) the roof pin at `:592` for its three roof-A 13.27 m/s cases (highest 4.447 m, the prototype's drive a agreeing) and the pins after it that the read did not reach (C8): `:601` (69 + 18 passes), `:622` (the thin wall: none of 10,000 starts past its mid-plane), `:639` (the two walk-offs: he falls only once his foot circle has left the edge), each from the same drive-a run with `RIDGE_FIX=1` (they meet no ramp; that is measured, not assumed) | first | the movement |
| s3 | The test scene's steeper piece (plan point 9: a ramp [57, 0, 8] to [58, 1.5, 12], 56.31 degrees, a platform to x 61; no overlap with today's 23 shapes or the aim line's planned window, the read's section 7) and `walk` anew with a roof and the piece (about 8 named stretches); `walk_reaches.rs` reads them; the four runs, PM-0004-19 and -21 again | first | the replay and its hashes |
| s4 | PM-0004-35's counter (plan line 87; section 3's `QueryCounts::unhandled`): 0 over the recordings; its bite, in the plant run, `Near::ask` planted to count every candidate as unhandled (the recordings' and the browsers' compares must fail) | first | the movement's queries |
| s5 | Out: EASED (a) moves behind Shoot's first half (his SLOPES-350 (b), relayed; C7's branch (b)) | none | not built here |
| review | One review pass on the final diff (section 11), then its one fix pass | first (the fixes) | the movement |
| s6 | The end of Walk (section 7) on that head (C3): the plant run, then the verifier once | first | the tests' bite on the movement |
| s7 | The close's lines: STATUS, REPO_MAP; the card out of the tree | second | paperwork |
s1 to s6 are first: Fable 5.2 builds them (his 1 December block: "Its first rating means: Fable 5.2 builds."), in one
stretch; s0 and s7 sit at the ends, so no second-rated commit falls between two first-rated ones. That takes two model
switches, after s0 and before s7, both his. The count runs at each green boundary from s1 on; at 3,300 counted lines
the build stops and asks his Advisor.

## 7. The end of Walk (plan step 9), after the review pass and its fix pass (C3)
One plant run over every test of 4c-2 and 4d that has no plant: 4c-2's card at 94055a8 (`.checkpoints/cs4c-soldier.md:59`:
"steps 1 to 3's tests (this card at 0f8ec67f) and every one since"), the sights' tests, the aim line's, slopes' (the
seventh site's removal among them); PM-0004-21's three planted divergences on `walk`; the far corner's skin plant;
PM-0004-35's bite; the page's browser tests' planted defects, designed in 4c-2's step 7 and never run
(`docs/STATUS.md:68`). Any test the fix pass changed gets its plant in the same run. A test found with no bite is fixed
in a first-rated commit and planted again in the same run. Each plant is reverted and none is committed. **The browser
plants' runner** (C8): locally, in Chromium (`--project=chromium` on the built page, `/opt/pw-browsers/chromium`), never
on CI; a plant that only Firefox could show is said as not run, since this session pushes to its one branch. Then the
verifier once on that head, without EASED (a) (his SLOPES-350 (b); the advisor agent accepted that on ruling 3's
grounds), then s7 and the close (CLAUDE.md, the loop, point 4).

## 8. What the aim line's build may change here, and the risks
- **A re-check before s0,** against the aim line's merged head, to the advisor agent with condition 5's read and any
  change: the movement table's version and fields (4 there), the window wall's place (its step d) against the piece,
  the recordings frozen in its c2 and `walk`'s route past the wall (not written yet, so not checked against the piece),
  `cast_ray` against the aim line's mirror of it (C1), and eased (the aim line plans no movement rule; if its build
  moves an eased pin, eased follows there first).
- Plan risk 1: a ramp at exactly 45 degrees flips in 32-bit corners; tested in whole millimetres, both sides of 45.
- Plan risk 4: the table gains a field; every recording's content is frozen again in the same commit.
- Plan risk 7: the table under `content/source/` changes: his go at merge (SOURCE-GO), named in the summary.
- The prototype's new run is made by rust-reviewer before s1; if its rule and the game's disagree, the cause is traced
  before any pin (ruling 3's condition 2 at `advisor-c5-2.md`), and a difference that is not a known ulp source goes to
  the advisor agent.
- Process (the advisor agent's Medium): the read put `cd`, `sed` and `grep` in front of git, read-only, the worktree
  clean. Every brief to an agent from here repeats in its first lines: "git and gh always start their own command, with
  no other program in front of them."

## 9. His Brave list (slopes and the end of Walk; each step first confirmed by a named test)
1. The steeper piece in the yard: walk into it from below: he stops at its foot (this step names which form was built:
   his centre at the foot, or his circle at the foot; P4). 2. Step slowly off the platform above it: he drops down the
face, at the speed of a fall, to stand at its foot. 3. Walk off that platform at full speed: he passes over the face in
the air and lands beyond its foot. 4. Try to walk up it or jump from it: he cannot. 5. Both house roofs: walk up and
down each (roof A is 43.67 degrees, under the limit). 6. Sprint over a roof's ridge: he goes over, as in his sandbox,
with no hold before it. (Revision 1's step 7, "walk the yard as before", is dropped (C8): he has checked it; his
1 December item 12: "Brave lists: only what is new and needs my eyes, nothing I have checked"; the recordings' hashes
prove it.)

## 10. The advisor agent's rulings on revision 1's points
- **P1, APPROVE:** point 10 on the yard's three tests only; eased's three follow way 1 (more than its 30 November ruling).
- **P2, APPROVE on C4:** the patch in eased's header is no notes folder.
- **P3, APPROVE:** the seventh site in s1, its probe a test, its removal planted at the end of Walk.
- **P4, ruled:** my pick (his circle at the foot) only if condition 5's read holds it, else the measured stop; a default
  for his veto, not a question to him.
- **P5, APPROVE:** 0.000001, `rules.rs:228` untouched; the 2^-24 wording fixed (C6).
- **P6, APPROVE:** 3.3 on hand-written designed lines, generated lines as measured; the stop line binds on the real count.
- **P7, APPROVE recommending (b).**

## 11. Reviewers at the close, and his go
rust-reviewer, netcode-architect (the table's version, the recordings) and engine-architect (the content kind's page
side, the tool's row), as the plan's section 6 names; one review pass, one fix pass; no security-auditor (the advisor
agent). Risk tier 1, needs-mustafa. His go for the exact head, after his Brave check, for three reasons: a change he
sees; a change under `content/source/` (SOURCE-GO); his DECISIONS entries, a decision of his set (C8; his words: "a
decision of mine set or changed").

## 12. The advisor agent's nine conditions, and where each landed
| # | Condition | Where |
|---|---|---|
| C1 | Every symbol named, none removed (Medium) | section 3; the `cast_ray` re-check in section 8 |
| C2 | The limit's range and "no limit" against `not_finite` (Medium) | section 2, the tangent; section 3 |
| C3 | The end of Walk after the review pass and its fix pass (Medium) | sections 6 and 7; `camera.rs`'s comments in s0 |
| C4 | Eased's header: commits by id, the sentence replaced, the whole patch and the switches | section 5; section 4's row |
| C5 | P4's read before s1 and the prototype's new run | section 2; section 8; section 9's step 1 |
| C6 | The pull share's wording and two tests | section 2, item 1; section 3 |
| C7 | SLOPES-350's two branches | section 4 |
| C8 | The Lows: 455 labelled; Brave step 7 dropped; his DECISIONS entries as a reason for his go; the count's base and the generated types; the browser plants' runner; the `C::round` caller; s2's pins after `:592` | sections 4, 9, 11, 4, 7, 2, 6 |
| C9 | SLOPES-350's entry quotes only his own saved words; a relayed answer marked relayed | section 6, s0 |
