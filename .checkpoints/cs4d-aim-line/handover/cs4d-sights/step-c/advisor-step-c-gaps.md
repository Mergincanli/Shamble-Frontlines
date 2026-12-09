# Advisor agent: ruling on step c's open points G1 to G12 (2026-12-06)

Asked by Builder V8 for a recorded ruling before any code of step c. Worked from main's `.claude/agents/advisor.md`.
Read at worktree head cea28cc. That is 455954f2 plus the card only: `git diff --stat 455954f cea28cc` names only
`.checkpoints/cs4d-aim-line.md`. Since 67a3669b, `git diff --stat` over `crates/sim`, `crates/client-endpoint`,
`crates/devtools` and `content` names only `crates/sim/src/loop_rules/` (6 files): aim, collision, movement, rules,
vec and the recordings' code are as the delta read them.
Read: `step-c/design.md` whole (G12 included); `plan-delta-aim.md:1-230`, `:230-565`; `rust-reviewer-read-4d.md:100-249`;
`rust-reviewer-short-rule.md`; `rr-scratch/shortcheck/src/main.rs:1-300`, `:530-625`; `rr-scratch/cases-final.txt`;
`crates/sim/src/aim.rs` whole; `collision.rs:1-473`; `movement.rs:1-40`, `:290-341`; `rules.rs:25-583`;
`vec.rs:27-41`; `tests/rules_scan.rs:1-80`; `client-endpoint/src/endpoint.rs:255-294`; `room/src/lib.rs:338-344`;
`world.rs:330-347`; `content/src/map.rs:13`, `:38-54`, `:322`; `content/src/movement.rs:53`, `:260`;
`content/movement/soldier.json:9`; `docs/DECISIONS.md` (the AIM-THROUGH and AIM-REFERENCE entries); greps as cited.

## Verdicts
| Point | Verdict | One line |
|---|---|---|
| G1 | CHANGE (one addition) | Keep `aim_m = stop_m` and `short = false`; also give `ShotPath` the case it took (keep, floor aim, shape aim) |
| G2 | ACCEPT | Hold the limit as the cast does; written with comparisons, in the order below |
| G3 | ACCEPT | This is the read's own "held to the box"; a loaded map always has room |
| G4 | CHANGE (narrow) | `on_floor` = `holds_cm(aim)` and y is the box's lower y: false for "no aim yet" too |
| G5 | ACCEPT | With REPO_MAP:50 following |
| G6 | ACCEPT | Keep 2i's `>` comparison in the shared helper |
| G7 | ACCEPT | Tie the value of `above` to the cast, not only its sign |
| G8 | ACCEPT | S.y > floor is the read's own text; inclusive comparisons as the prototype |
| G9 | ACCEPT, narrowed | The refusal is the computed length (`length_sq().sqrt()`) equal to 0 |
| G10 | ACCEPT | With G1's field; one place refuses; `shot_direction` is the plain D |
| G11 | ACCEPT | `on_floor` is then exactly `AimFrom::Ground` |
| G12 | ACCEPT | Closes every silent refusal of the cast, together with G2 and G9 |

No point goes BACK. None changes a step, a test, a pass mark, the order or the look. None sets or changes a decision of
Mustafa's. Each one is a detail inside the approved delta (section 8, point 2) and the read. rust-reviewer sees them at
the close's one review pass (delta `:157-161`). Condition on all: c's commit message names G1 to G12 with these rulings.
The symbol diff then names what the delta's list lacks: `ShotPath`'s case field and its enum (G1), and `FACING_NEAR`
moving to `aim.rs` (G5).

## The rulings, with evidence

**G1. CHANGE: an addition; the proposal's values stand.**
- In a keep case `aim_m = stop_m` and `short = false`, as proposed.
- Add one field to `ShotPath`: the case the path took. It is an enum of three (keep, floor aim, shape aim); the builder
  names it. The vector prints it and the copy mirrors it.
- Why:
  1. `stops_short`'s own inputs are exactly "no keep case" and "a floor aim" (delta `:375-376`), so shot_path works the
     case out anyway.
  2. With `aim_m = stop_m`, step g cannot tell a keep from an aimed path that stops at its point. A box face head-on
     stops at t = 1.0 exactly, with |stop - P| 0.0000 (`cases-final.txt:6`). And g may do no arithmetic of its own
     (delta `:199`, `:396-397`).
  3. The upright mark is g's and cannot be moved (delta `:179-183`, `:494-498`). "When it shows" is still to be read from
     his sandbox (`:181-183`, `:263-268`), and it will turn at least on a floor aim against the rest.
  4. The vector's last line counts each branch and refuses a branch counted 0 (`rust-reviewer-read-4d.md:215-216`). This
     field is what that count reads.
- This is no generic field "for later": the rule and the vector's count read it in this pull request.
- Not ruled here: whether the UPRIGHT-MARK reply needs a point `ShotPath` lacks (for example the aimed floor spot's own
  height, if the mark runs down to it). If it does, that field joins `ShotPath` and the vector in a first-rated step
  before g. It is never computed in g (row g's condition, delta `:199`). At e's boundary the builder checks whether the
  reply is in.

**G2. ACCEPT: hold the limit, not refuse.**
- The cast documents the same hold: `collision.rs:31-35`, `:431-432`, `:444`.
- A limit held before the cast never meets the cast's own clamp. So the reach's stop and `stop_m` lie where the cast
  stopped looking, and the floor's crossing is compared against that same held limit.
- Refusing would make an endless reach (a natural "draw until it stops") give no path.
- Write it with comparisons, never `f32::min` or `clamp` (both banned: `rules_scan.rs:36-39` against `:56-65`), in this
  order:
  1. A reach that is not above 0 gives limit 0. Write it so that a NaN takes this branch.
  2. Otherwise q = `reach_m / |D|`, and a q that is not `<= RAY_REACH` gives `RAY_REACH`.
- The design's figure checks: 1,048,576 x 0.02 m = 20,971.52 m. From c2 on, with the 0.3 m keep, it is about 314 km.

**G3. ACCEPT.**
- It is the read's own "(held to the box)" (`rust-reviewer-read-4d.md:157-158`): holding floor + 1 cm to the box gives
  the floor's centimetre when the box is one centimetre thick.
- A loaded map always has room: bounds lie on the 1 cm grid with a thinnest of one step (`content/src/map.rs:44-54`,
  `:322`).
- Integer comparisons; the doc comment and a made-map test as proposed.

**G4. CHANGE (narrow).**
- `on_floor(world, aim)` = `world.holds_cm(aim) && i32::from(aim.y) == low[1]`.
- It keeps the proposal's false on a world with no box (`holds_cm` is false there, `collision.rs:383-388`).
- It is also false for "no aim yet". The read's form `aim.y == bounds_cm()[0][1]` (`rust-reviewer-read-4d.md:153-154`)
  would call that aim floor on every map whose floor is at 0 cm, the test scene included: `AimCm::NONE` has y 0
  (`aim.rs:20-24`).
- It is the room's own acceptance test: an aim other than "no aim yet" outside the box is refused (`room/src/lib.rs:340-344`,
  verified). So `on_floor` is true only for an aim a match can hold.
- No path changes: `shot_path` decides the keep ("no aim yet" first) before it asks.
- The rest of G4 stands: a test's real aim on a world with no box is a shape aim, and the floor stop reads `floor_y()`.
- The simulation's fold itself takes any aim other than "no aim yet" (`world.rs:343-345`). So "the row's aim stays no aim
  yet" rests on the room.

**G5. ACCEPT.**
- `movement.rs` already imports `aim` (`movement.rs:7`), and `aim.rs` imports nothing of movement. With the constant
  beside its one reader, no import runs the other way.
- Grep at cea28cc: the code names it only at `movement.rs:27` and `:332`.
- `docs/REPO_MAP.md:50` lists it among `movement.rs`'s tolerances ("`REST`, `MARGIN`, `FACING_NEAR`, `ONE_SPOT`"). That
  row and `aim.rs`'s row follow (REPO_MAP lines ride in the change-set's own commits, CLAUDE.md step 6).
- It stays `pub`.

**G6. ACCEPT.**
- c2 comes before e and f (delta `:193-197`), so the signature grows before anything freezes it. The same holds for
  `shot_direction`: no `rules` in c, and c2 adds it to both.
- The shared keep-or-turn helper keeps 2i's comparison: it turns on `distance > FACING_NEAR` (`movement.rs:332`), so a
  distance that is NaN keeps, as today.
- The arithmetic stays in `movement.rs:326-331`'s order: the narrowing over 100.0, dx and dz, the sum of squares, the root.

**G7. ACCEPT, with a stronger tie than the sign.**
- The prototype duplicates `above` the same way (`main.rs:76-82`).
- `above` reads `collision.rs:218-233`'s mapping and order. The slope's hold is HOLD x (length + height), as in
  `main.rs:81`, `:132`.
- The test ties the value, not only the sign. For points P inside a scene ramp's box, with no other shape below them:
  - `cast_ray(P, (0, -1, 0), limit)` meets that ramp at t = `above(P) / length`, by bits, when `above(P) > 0`;
  - and at 0 when `above(P) <= 0`.
- Why that holds, from `collision.rs:216-260` (worked from the code, not run): P inside the box gives an entry of 0. A
  straight-down ray has a rate of exactly -length on either rise, since the term along the rise is a zero of either
  sign. So the crossing is `above / length`.
- A transcription slip in `above` then shows as a differing bit, not only as a differing sign.

**G8. ACCEPT.**
- The added `S.y > floor_y()` is already the read's: it cites `aim.rs:101-106` (`rust-reviewer-read-4d.md:166-167`), and
  `aim.rs:103` holds `origin.y > floor`.
- Comparisons are inclusive, as the prototype's `hit.t <= tfloor` (`main.rs:292`):
  - a shape at a t no greater than the floor's wins;
  - the floor counts at a t no greater than the limit, and wins over the reach there.
- On a loaded map a floor stop before P cannot occur. After the lift every shape aim lies at least 1 cm above the floor's
  centimetre (G11), so the crossing comes after t = 1. Floor aims and keeps have D.y = +0, so they have no crossing.
- So "floor and reach are never short" changes no case. And no soldier's start is at or under the floor: the gun's height
  is at least 0.1 m by its range (`content/src/movement.rs:53`).

**G9. ACCEPT, narrowed by G12.**
- The one length refusal is the computed length, `length_sq().sqrt()` (`vec.rs:39-41`), equal to 0. It is the number the
  limit divides by.
- A direction whose squared length underflows to 0 is refused too, where the cast's own test is `direction == [0.0; 3]`
  (`collision.rs:441`). The copy repeats the computed-length test, never the cast's.
- After G12 a length that is not finite cannot arise: every part is within 2^20, so the sum of squares is at most 3 x 2^40.
- The parenthesis "a start that is no number" did not follow from G9 alone (finding L1). G12 closes it.

**G10. ACCEPT, with G1's field.**
- `shot_stop -> Option<(f32, ShotStop)>` follows from G9 and G12 (the read's form had no option,
  `rust-reviewer-read-4d.md:165`): one place refuses.
- Conditions:
  1. `shot_direction` returns the plain D (it divides nothing), named in c's commit.
  2. D, `aim_m` and G1's case come from one computation in `shot_path`, so the printed D is P - S by bits.
  3. `stop_m` is `start + direction.scale(t)`: V3's own operations (`vec.rs:27-29`), the form of `aim.rs:95`. That is two
     roundings a part, never `mul_add` (`rules_scan.rs:41-50`).

**G11. ACCEPT.**
- It makes `on_floor(aim)` true exactly for `AimFrom::Ground` on every world whose box is more than one centimetre thick
  (G3 is the one exception).
- Loaded maps keep every shape inside the bounds (`content/src/map.rs:13`), so it changes nothing there.

**G12. ACCEPT.**
- The same six-number test as `aim.rs:81-84`, applied to S and D, written so that a NaN fails it.
- With G2 and G9 it closes all four silent refusals of the cast (`collision.rs:441`: a number past the reach, a limit that
  is NaN, a limit below 0, a zero direction) and its clamp (`:444`).
- After the three, a cast that gives nothing means only "no shape within the limit". So a floor or reach stop never lies
  behind shapes the cast never looked for (the reason of `aim.rs:78-79`).
- The refusals, whole:
  1. one of the six numbers outside plus or minus `RAY_REACH`, or no number;
  2. a computed length of D of 0.
- A reach that is NaN or not above 0 is no refusal: its limit is 0 (G2; the read `:167-168`).

## Question 1: the contract
The reading departs nowhere from section 8, point 2, or from the read where the delta did not override it.

**The reach stays in metres. That reading is right.**
- The cast's limit counts in t, in multiples of the direction (`collision.rs:31-35`, `:93-94`, `:432`, `:444`).
- The delta's contract overrides only the unit direction and t in metres (delta `:386-388`). The parameter stays
  `reach_m`, and its callers pass metres: the page's draw length, and Shoot's gun range (`rust-reviewer-read-4d.md:165`,
  `:170-172`).
- `stop_m` is "S + D * t, or the reach's end" (delta `:396`).
- `aim_point` makes the same conversion (`aim.rs:85-89`, explained at `:62-65`), and so does the prototype
  (`main.rs:289`, `:552-553`).
- So the limit in t is `reach_m / |D|`.

**Two pins:**
1. In a keep case D is the facing, unit only to rounding (`movement.rs:333`). The limit is still computed as
   `reach_m / |D|`, never taken as `reach_m`: the vector freezes those bits.
2. A floor aim's D.y is S.y - S.y = +0 exactly, so the floor's crossing is never taken for it.

The departures from the read's text (`shot_stop` returning an option, the six-number refusal, the held limit, `on_floor`'s
`holds_cm`) are ruled above, as G10, G12, G2 and G4.

## Question 2: hashed values and recordings
The builder's reading holds: only the lift and the one-call rule 2i can move a hash.

**What is hashed:**
- The row's aim, `soldier.aim_cm.{x,y,z}` (`world.rs:258-260`).
- The facing (`world.rs:852`).

**How the lift reaches the hash:** the replay's input call takes the recorded ray (`devtools/src/replay.rs:105-109`). The
endpoint's `cast_aim` turns it into an aim through `aim_point` (`client-endpoint/src/endpoint.rs:273-284`). That aim is
folded into the row (`world.rs:343-345`) and hashed.

**`Rules::gun_height` is not hashed.** No rule enters the state hash (grep of `state_hash.rs`), and the recordings replay
their frozen bundles (delta `:66-68`). But it turns one plain test red until that test follows:
- the `gun_height_m` row at `rules.rs:484` (`&[]` becomes `&["gun_height"]`);
- `numbers()` (`:366-446`, which the compiler forces to name the field);
- the doc comment at `:448-450` ("29 fields", "reaches none").

**Tests outside the recordings that assert an aim from a ray (by my reading, not run):**
- `devtools/src/replay.rs:541-566`;
- `sim-wasm/src/lib.rs:355-412`;
- `sim-wasm/src/local_match.rs:523-560`;
- `devtools/tests/walk_reaches.rs:435`;
- `aim.rs`'s own tests.

If one of them moves under the lift, the same rule applies: stop and bring the cause before the commit.

**Nothing else can move:**
- `shot.rs` and `on_floor` have no caller in the tick.
- `world_proofs` digests `cast_ray` (left untouched by G7) and does not call `aim_point` (grep).

The stop rule stands as the builder wrote it: if a hash line or a vector file moves, stop and bring its cause first.

## Question 3: the test list
**The six named cases match their sources:** `cases-final.txt:1`, `:2`, `:7`, `:8` (rust-reviewer's four); `:3` and `:4`
(the other face and the graze); delta `:430-438` (condition 1's two).

**Missing (finding M1).** Row c asks for "tests on each clause" (delta `:193`). The list names cases but no clause, and it
drops the read's own list (`rust-reviewer-read-4d.md:221-223`). Add:
1. **The read's list, as it applies to c:**
   - `shot_start` by bits, at feet on the ground, on the 0.55 m step and mid-ramp;
   - the direction in each branch: no aim, an aim 2 cm off (keeps), 3 cm off (turns), a floor aim, a shape aim. The
     2 cm case keeps only where dx is exactly `0.02_f32` (for example a centre at the origin): reasoned, not run;
   - each stop (shape, floor, reach) and both ties: a shape at the floor's t gives Shape; a floor crossing at the limit
     gives Floor;
   - the `gun_height_m` row, `numbers()` and `not_finite` naming `gun_height`.
2. **`on_floor`:**
   - true exactly for `AimFrom::Ground` over seeded cursor rays;
   - false for "no aim yet" (G4);
   - true at the floor's centimetre and false 1 cm up;
   - a shape hit that rounds to the floor's centimetre is lifted and reads false.

   The read's "true for the 5 mm band" is superseded by the lift: say so in the test.
3. **2i as one call:** `facing_toward` equals the old inline arithmetic (`movement.rs:325-335`, copied into the test) by
   bits, over a grid of centres and aims that includes the 2 cm edge. Beside it, the recordings green.
4. **`on_shape`, clause by clause, called directly:**
   - (i): each axis's two bounds, at HOLD and just past it; the ramp's `above(P)` bound.
   - (ii): a box face on each side of each axis, seen and unseen; the slope with `above(S)` above 0 and at or below 0;
     a box face between whole centimetres on a made map.
   - (ii), the two faces the wedge does not have. Worked by hand, not run: take a ramp rising toward +x, from
     [0, 0, 0] to [4, 1, 2]:
     - Box top: S (8, 1.5, 1), P (3.99, 1, 1) gives false. As a box with the same corners it gives true.
     - Low end: S (-1, -0.3, 1), P (0.003, 0.006, 1) gives false. As a box it gives true.
5. **Named cases of delta `:399-402` that c can confirm on today's scene:**
   - a box face head-on: feet (20, 0, 7), aim (3000, 120, 700), t 1.0, not short (`cases-final.txt:6`, `main.rs:585`);
   - "no aim yet" and the 2 cm keep, never short;
   - an aimed point beyond the reach: a Reach stop with t < 1, not short;
   - the lift's own case: the cover wall, (-400, 0, 345) becomes (-400, 1, 345), and the shot meets the face
     (`rust-reviewer-read-4d.md:156-159`).
6. **One test per accepted G:**
   - G2: an endless reach gives t = `RAY_REACH`; a reach that is NaN, 0 or -1 gives t 0.
   - G3: a box one centimetre thick gives no lift.
   - G8: a start at the floor, going down, gives no floor stop.
   - G9 and G12: a start that is NaN in a keep case gives `None`; so do a start one float past `RAY_REACH`, a facing of
     (0, 0) in a keep case, and a direction whose squared length underflows to 0.
   - G11: a shape hit under the floor, on a made map, is lifted.
   - G1: in a keep, `aim_m == stop_m`, `short` is false and the case field is the keep.
7. **The rules the tests use:** the named answers were made with S.y = feet.y + `1.36_f32`, bits 0x3fae147b
   (`main.rs:12`, `:549`). The f64 1.36 narrowed gives the same bits (checked in python).

   So the tests take the movement table from `content/movement/soldier.json` (gun 1.36, `:9`), never the content crate's
   test table (gun 0.9, `content/src/movement.rs:260`). Otherwise every t moves.
8. **Wording:**
   - "shape 17" becomes `yard_platform_steep`, looked up by id, as the list's own first line says.
   - The two prototype cases get their feet and aim: the graze, feet (79, 0, 3.2), aim (-400, 100, 320) (`main.rs:583`);
     the other face, feet (47, 0, 16), aim (4700, 150, 1200) (`main.rs:582`).

## Findings on the reading (one scale)
- **M1, Medium:** the test list misses the clause tests and the read's own list (question 3). No test is built yet, so
  the fix is that list.
- **L1, Low:** G9's "a start that is no number gives no path" did not follow from G9's own test. In a keep case 2i's `>`
  keeps on a NaN distance (`movement.rs:332`), so D is the finite facing and G9 alone gave a path. Closed by G12.
- **L2, Low:** with the read's form, `on_floor` called "no aim yet" floor on a map whose floor is at 0 cm. Closed by G4.
- **L3, Low:** "shape 17" by number, and the two unnamed feet and aims (question 3, item 8).
- **L4, Low:** G5's "no other file names it" holds for code only: `docs/REPO_MAP.md:50` names it (G5).

## What I did not verify
- Nothing was run against code of c. None was in the committed tree (cea28cc). The uncommitted edits seen at the
  end (last section) were neither read nor run: not the recordings check, the gate, or any test above.
- I did not re-run the prototype or the sweep. I read their numbers from `cases-final.txt` and the delta.
- Worked from the code but not run: G7's tie, and the two wedge-face examples. They are small f32 cases the tests will
  settle; one that differs comes back before e.
- From reading only: whether any existing ray-driven test meets a shape within 5 mm of the floor. The gate will show it.
- The TypeScript copy (step f), and the UPRIGHT-MARK reply (not in).

## Decisions needed
None.

## For Mustafa
Nothing.

## Seen at the end of this ruling: step c's code is already in the worktree
Partway through this ruling, `git status --short` in the worktree was empty. That check came after my reads of
`aim.rs`, `collision.rs`, `movement.rs` and `rules.rs`, and after a crates-wide grep for `AimCm` that listed no
`shot.rs`. The files I read after it (DECISIONS, `content/src/map.rs`, `vec.rs`, `room/src/lib.rs`) are not among
the edited ones. So every line cited above is cea28cc's committed code.

At the end, the worktree held uncommitted edits:
- `aim.rs` +51 lines changed;
- `lib.rs` +1;
- `movement.rs` 17 lines changed;
- `rules.rs` 18 lines changed;
- a new, untracked `shot.rs` of 666 lines.

So code of step c was written while this ruling, asked for "before any code of c is written", was still open. I
cannot tell which session or agent wrote it. I did not review those edits. Before c's commit, they follow G1 to G12 as ruled here, G1's field and G4's `holds_cm` most of all.
