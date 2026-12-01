# rust-reviewer: design read for 4d ("Sights"), the simulation side

Worktree .gate/cs4b-2, branch cs/4c-soldier, head b78254c1. Plan read whole: .checkpoints/cs4c-soldier/plan-4d.md
(revision 6). A design read before building, not a review. Line numbers are today's code at b78254c1. The plan
changed on disk while I worked (revision 8: his "all as recommended", engine-architect's read, CAST-COPY open); the
Delta below is checked against revision 8 as it stood at 18:00 on 30 November.
The owner's answers relayed by the coordinator mid-task (30 Nov, 16:48 UTC, "all as recommended"): AIM-THROUGH (a);
4d is two pull requests, "sights" (plan steps 1 to 3) and "slopes and the end of Walk" (steps 4 and 5), recordings made
anew in each. Everything below is designed for that split.

Evidence I ran (a scratch copy of the workspace at `.gate/rr-4d/src`, target `.gate/rr-4d/target`; nothing written
into the tree): the slope rule as a prototype in `body.rs` with scenario tests (`crates/sim/src/rr_slope.rs` there;
outputs `.gate/rr-4d/slope-run-1.txt`, `slope-run-2.txt`, `slope-suite.txt`), and the walk recording's real positions
(`crates/devtools/tests/rr_positions.rs` there), and AIM-THROUGH (a)'s casts on the scene with the window and the
steep piece (`crates/sim/src/rr_shot.rs` there). Claims marked "run" or "measured" come from those; others say
"reasoned", "planned" or "expected".

## 1. The slope limit (plan step 5; PR "slopes")

Design:
- **The rule:** a ramp whose rise is above its run times the limit's tangent is *no footing*: never a top to stand on,
  land on or step onto, and a wall wherever its height at his centre is above his feet (a step of zero). Boxes,
  `step_up_m` and every ramp at or under the limit keep today's rules bit for bit.
- **Where** (body.rs; one predicate `too_steep(solid, rules)`, six uses): `is_wall` (:297) takes `TINY` as the step's
  reach for a steep ramp (both HEADROOM-FEET modes; mode (b) reasoned, not run); `set_back_on` (:624-628) sets him back
  down the face to where its height is his feet (lift 0, not `step_up`); `standing_height` (:828), `landing_crossed`
  (:900), `step_up_target` (:790) and `steepest_under_foot` (:846) skip it (`standing_height` gains `rules`; one
  caller, movement.rs:292). `at_slope_head`, `first_contact` and 2a to 2i: unchanged (a skip in `at_slope_head` was
  tried: 0.3 m and 0.6 m steep ramps with platforms stop him at the foot with or without it, run, so it is left out).
- **The slide, as a rule of the step:** on such a face he is in the air (never GROUNDED above the floor over a steep
  face, in every run). He falls by 2c's arc; each tick the wall pass sets his centre back down the face to where its
  height is his feet, so he comes down it as fast as he falls (1.5 m in 11 ticks), his speed across the map kept, his
  speed up the face removed. He ends at the foot, centre exactly on the low edge (x 57.0000 every tick, no jitter), or
  on any top under the face. He cannot walk up it (stopped at the low edge at walk and at sprint), cannot jump from it
  (not standing), can steer away (air control).
- **Seams:** at the foot he stands on the low edge with his body over the face's first 0.4 m, as on any ramp. At the
  head the platform holds him while his foot circle touches it; inching off drops him down the face; falling past its
  edge within his body circle and a step under its top, today's step-up from the air catches the platform (the ledge
  rule). At full walk he falls clear of the 1 m face (run; of any 56 deg face under about 5 m, reasoned). From beyond an exposed
  high end it is a wall 0.40 m out. His sandbox at be608cad has **no slope limit** (yard.ts:296-357 sets back on any
  ramp rising faster than a step a tick; movement.ts:199 snaps down any slope): nothing there slides.
- **The grade test, in whole millimetres of the document:** `rise_mm as f32 > run_mm as f32 * rules.slope_tan`, with
  `Solid` (collision.rs:87) gaining `rise_mm`, `run_mm`, filled in `build` (:300) as `((max - min) * 1000.0 + 0.5) as
  u32` on the document's doubles (an addition and a cast, no `round`). Measured: judged on f32 corners, 1,306 of 2,705
  ramps authored at exactly 45 deg in whole millimetres come out steep; by the formula, 0 of 31,787 (starts up to ±10 km).
- **The tangent, once in `Rules::take`:** `fmath::tangent_of(deg) = { let [s, c] = facing_of(deg); s / c }`. Not
  `sincos_of`: rules_scan.rs:118 gives it one caller, `facing_of`, whose 45 deg is pinned (fmath.rs:141, both
  0x3f3504f3), so 45 is exactly 1.0. Measured: f64 sin/cos at 45 deg is 0x3fefffffffffffff, below 1; an f64 test
  would make 45 steep. The Rules use libm's `exp` at load (share_per_tick) and f64 `sqrt` and `ceil` (instructions);
  `sincos` already reaches the players' file through `spawn_points` in the same `Sim::create` (sim-wasm
  lib.rs:104-114). No new routine or symbol: `maths-allowed.mjs` stays untouched (CI's build check proves it).
- **Margins, integers against exactly 1.0:** roof A 2,100 <= 2,200, roof B 1,700 <= 1,900, yard 1,000 <= 4,000 and
  1,500 <= 3,000: nothing rounds.
- **The steeper piece:** `yard_ramp_too_steep` [57, 0, 8] to [58, 1.5, 12] rising +x (1.5 over 1.0: 56.31 deg) and
  `yard_platform_too_steep` [58, 0, 8] to [61, 1.5, 12]; free, 6 m off `lane-walk`'s line (z 18). From `walk`'s end
  (60.002, 0, 18.030, measured): west to x ~55, north to z 10, east into the foot (stops at x 57.0: exact from there),
  a tap with 3 steps east (on the platform at x 57.865), then move (-25, 0) for 12 steps (down the face in 11 ticks).
  His Brave step, said as it is: he stops at its foot; he jumps onto its platform; stepping slowly off toward the
  slope he drops down its face; at full speed he jumps clear of it.

Symbols: `body::too_steep`; `Solid::{rise_mm, run_mm}`; `Rules::slope_tan`; `fmath::tangent_of`; field
`slope_limit_deg` (deg, closed 0 to 89); `standing_height(.., rules)`.
Tests: `tangent_of(45)` = 0x3f800000, 30 and 60 pinned; `rise_mm` of a 45 deg ramp with decimal corners (41.3 to
43.3) equals its run, roofs [2100, 2200] and [1700, 1900]; `too_steep` at 999 / 1000 / 1001 over 1000 and the 2,705-ramp
sweep (its plant: the f32-corner form, red on 1,306); the runs made assertions (run for +x under mode (a); the
other three directions and mode (b) planned): the stop exact at the foot at walk and sprint, a 0.3 m steep ramp's
platform still stopping him at the foot, never grounded over the face, x follows feet over grade while sliding, the
landing at the foot, a drop onto the face, 45 deg walked up onto its platform, the wall from beyond the high end; both
roofs walked up under 45; the each_field row. **Six of today's tests run ramps steeper than 45 on purpose** (the
300 % ramp and the ramp-head family: movement_yard.rs:763, :1240, :1612; movement_eased.rs blocks 9, 21, 9-sandbox,
against the prototype's digests): with the rule in they fail (run). They take a test-only `slope_tan: f32::INFINITY`,
so the set-back's measured cases stay proven, plus one test that his 45 refuses the 300 % ramp at its foot. With the
rule in and content unchanged, the three committed recordings replay to their committed hashes (run).
Count (simulation): code about 70 (body 20, collision 15, rules 8, fmath 6, content 6, scene 15), tests about 340.
Plan: 200 / 320.
Open: (i) the face is come down at the speed of a fall (24 m/s2), about 1.45 times a frictionless incline's at 56
deg; a slower slide is a new speed rule, later, his to ask for. (ii) A steep piece lower than a step (a kerb's bevel) is
a wall, not a step; no map has one. (iii) A steep roof would leave him on the house box's top at the eave (reasoned).

## 2. The sights rule (plan step 1; PR "sights")

Design:
- The button: `pub const BUTTON_AIM: usize = 6;` in world.rs beside :25-26 (the next free bit of `buttons`: the page's
  keys hold 0 to 5, packages/client/src/input/keyboard.ts:9-20; Shoot's plan names no bit for its fire button: 7 stays
  free for it), the const assert at :27 extended, re-exported from lib.rs:38-42.
- The intent: `Intent` (movement.rs:35-48) gains `aim: bool` (`NONE`: false). The fold (world.rs:360-364) sets
  `aim: player && held(BUTTON_AIM)`: a held button, no press count read.
- The flag: `pub const AIMING: u8 = 1 << 5;` in soldiers.rs after :26 ("he aims down the sights this tick").
- In `step_soldier_by`, all in 2a (movement.rs:156-158), and nowhere else:
  `set_flag(&mut row.flags, AIMING, intent.aim);`
  `let sprinting = stamina_tick(rules, row, intent.sprint && moving && !intent.aim);`
  `let speed = if intent.aim { rules.ads } else if sprinting { rules.sprint } else { rules.walk };`
  Every clause follows with no new state: aiming ends a sprint the same step (`wants` false clears SPRINTING, :113);
  stamina refills while aiming (the else branch, :102-110, the lock ending at its level as now); letting go with
  Shift held sprints that very step; in the air he may aim (the air shares, :159-164, ease toward `ads`), and 2b
  reads no aim, so Space still jumps. `Rules::ads` (rules.rs:36, :228) gets its first reader.
- State and hash: no new byte. The row's flags byte (hashed, world.rs:231) carries bit 5; the record's `buttons`
  (hashed, :406) carries bit 6. Recordings: `walk` gains aimed stretches (new hashes); `first-loop` and `lane-walk`
  never hold bit 6, so their per-tick hashes are expected to stay the same bytes (a cheap check when made anew).
- For netcode-architect, a break to name: the snapshot's `SOLDIER_FLAGS = 31` (protocol messages.rs:188) and the
  codec's refusal (codec.rs:354) would refuse his row while he aims; the wire gains `SOLDIER_AIMING = 32` and
  `SOLDIER_FLAGS = 63`, and the room's const tie (room lib.rs:44-60) lists `soldiers::AIMING`.

Symbols: `BUTTON_AIM`, `AIMING`, `Intent::aim`; three lines in 2a; one in the fold.
Tests: (1) aiming while moving, his speed across the map settles at `rules.ads` by bits, on the ground and in the air;
(2) aim + Shift + move from full: never SPRINTING, stamina rises by `refill` a tick; (3) sprinting, then aim: SPRINTING
off and the target `ads` on that very tick; (4) aim let go with Shift held: SPRINTING on that very tick; (5) locked and
aiming: the lock ends on the same tick as without aim; (6) a jump while aiming leaves with `take_off` and lands as
without; (7) AIMING set on exactly the ticks the button is held, and two worlds differing only in bit 6 differ in the
shared hash from that tick; (8) the hostile commands' button ranges reach bit 6.
Count (simulation): code about 15, tests about 170. Plan: 170 / 260 for the whole step (wire, block, endpoint and room
are netcode-architect's share).
Open: none on the simulation side (`ready`, "gun up", is no simulation field today).

## 3. Aim close (plan step 4; PR "slopes")

Design:
- One number, `Rules::aim_dead_zone: f32` (content field `aim_dead_zone_m`, 0.3, narrowed once).
- **"Keeps the aim" keeps the facing, not the row's aim:** the fold (world.rs:337-344) stays a plain copy; every real
  aim replaces `aim_cm`. The dead zone acts where an aim is used, the facing and the shot's direction (section 4),
  through one function. A **departure from plan step 4's words** ("leaves his facing and his aim as they were"), for
  three reasons: (1) plan section 4 and Shoot's approved step 2 (plan-shoot-1.md:50) have a shot take the aim carried
  in its own command, so a fold that drops a near aim would split the shot from its command; (2) the fold reads no
  position, and a hold there would measure where he stood before the step while 2i measures where he ends it; (3) his
  sandbox replaces its aim point every frame and applies the dead zone where it is used (main.ts:628-633 the facing,
  weapons.ts:304 the shot's yaw). One sandbox trait not kept: inside the dead zone its shot still pitches to the near
  point (weapons.ts:288-289: nearly straight down at his feet); here it leaves level along the kept facing.
- The facing rule gets one home, `aim::facing_toward(rules, centre: (f32, f32), facing: [f32; 2], aim: AimCm) ->
  [f32; 2]`: 2i (movement.rs:312-323) becomes one call, the page copies it. It keeps `facing` for "no aim yet", and
  when the distance on the ground from his centre after the step (`sqrt(dx^2 + dz^2)` in f32, as today) is
  `<= FACING_NEAR` or `< rules.aim_dead_zone`; else it turns to `(dx, dz) / distance`. "Closer than" keeps, so
  exactly 0.3 turns (the Export's note; his sandbox's two tests differ there: main.ts:633 keeps, weapons.ts:304 turns).
  Measured in f32: from the origin, an aim 30 cm away (and one at (18, 24) cm) gives 0x3e99999a, the dead zone's own
  bits, and turns; 29 cm (0x3e947ae1) keeps; 31 cm turns.
- PR "sights" builds `facing_toward` with today's keep (FACING_NEAR only), so the shot's direction and the page's copy
  start from one function; PR "slopes" adds the dead zone there and writes the vector again.
- For the recordings: `walk` already passes inside 0.3 m of its held aim on the 0.55 m step (0.301 m at tick 1026, 0.077
  m at 1034, measured), so this step changes `walk`'s hashes from about tick 1027; `lane-walk`'s aims stay 4 m or
  more ahead, `first-loop` holds no aim: their hashes do not move.

Symbols: `Rules::aim_dead_zone`, `aim::facing_toward` (2i calls it).
Tests: 29 / 30 / 31 cm from the origin by bits (keep, turn, turn); the row's `aim_cm` is the command's in all three;
walking past a held aim, the facing freezes inside 0.3 m and turns again beyond; a dead zone of 0 is today's rule bit
for bit; the each_field row; inside the dead zone the shot leaves level along the kept facing.
Count: code about 15, tests about 90. Plan: 40 / 90.
Open: that his "aim close" is this number stays the advisor agent's reading, for his Brave check.

## 4. The shot's start and the line's rule, AIM-THROUGH (a) (plan step 3; PR "sights")

Design (his pick, (a): level toward a floor spot, to the very point on a shape):
- **The start, one home:** `shot::shot_start(rules, feet) -> V3` = (x, y + `rules.gun_height`, z): the body's axis, as
  his sandbox's (weapons.ts:281, :299), not the tip.
- **Floor or shape, from the command as it is (no wire change):** `aim::on_floor(world, aim)` is `aim.y ==
  bounds_cm()[0][1]`, decided by page and server from the AimCm alone, never `AimFrom` (a command bit was weighed and
  dropped: the server could not check it). Every floor answer has that y (aim.rs:111); today a shape hit within 5 mm
  above the floor rounds to it too, a **departure from (a) as he worded it**: measured, a cursor 2 mm behind the cover
  wall's face gives (-400, 0, 345) and a level shot over the 1.0 m wall. **Recommended fix:** `aim_point` lifts a shape
  answer whose y is the floor's to floor + 1 cm (held to the box), so `on_floor` is exactly "the ray met no shape";
  measured, a hit at 1 cm gives (-400, 1, 345) and the shot hits the face. No committed ray meets a shape that low
  (expected from their aim points: recordings unchanged). The room refuses an aim outside the box (lib.rs:341).
- **The direction:** `shot::shot_direction(world, rules, start, facing, aim) -> Option<V3>`, unit, f32 in a fixed
  order. No aim yet, or an aim inside `facing_toward`'s keep (section 3; one shared helper): `(facing.x, 0, facing.z)`.
  Else with `a = aim / 100` (each part `f32::from(..) / 100.0`, as 2i): on the floor `(a.x - s.x, 0, a.z - s.z)`, on a
  shape `a - s`; then over its length (`sqrt` of `dot`, three divisions). `None` only for a zero or non-finite length.
- **Where it stops:** `shot::shot_stop(world, start, direction, reach_m) -> (f32, ShotStop)`, t in metres, the first of:
  `cast_ray(start, direction, reach)` (collision.rs:434: shapes only; ties to the lower index), the floor crossing
  `(floor_y - start.y) / direction.y` when `direction.y < 0` (as aim.rs:101-106), and the reach; at equal t shape
  before floor before reach; a reach not above 0 (or NaN) is 0; the map's sides are no stop (Shoot's to change); it runs
  on past the aim point, as the sandbox's (weapons.ts:297). `ShotStop = Shape(u32) | Floor | Reach`.
- **One path for both callers:** `shot::shot_path(world, rules, feet, facing, aim, reach_m) -> Option<ShotPath>` =
  the three above; the page draws it (reach: its draw length). Shoot calls start and direction, turns the direction by
  its spread, then `shot_stop` with the gun's range, using its own command's aim (plan-shoot-1.md:50). Home: a new
  `crates/sim/src/shot.rs` (Shoot's hitscan grows there); `on_floor` and `facing_toward` in aim.rs.
- **What (a) does that he will see** (measured; his rule, no defect): (1) a raised floor is a shape: on the 1.5 m
  platform aiming at its top 2 m ahead the line dives into it, so a window in a wall on a platform still dips; (2) from a roof, a cursor on the street gives a level shot at roof height, over
  soldiers below (until the cursor's ray meets bodies; `aim_point` casts the static world only); (3) the level line
  runs 1.36 m above the floor spot, so on screen above the cursor (estimate, not measured: about 0.11 of the screen's
  height at the resting camera; his sandbox's level mode aims where the cursor ray crosses gun height, main.ts:628-633);
  (4) it turns from level to sloped as the cursor crosses onto a shape's foot. (b) rejected: no aiming up or down at
  all. (c) rejected: his window picture stays (measured: the shot to the floor spot hits the sill at 0.24 m).
- **The window wall** (test scene; along x, because the scripted cursor ray `RAY_DOWN` (scripts.rs:158) has dx = 0 and
  comes from +z): `yard_window_left` [64, 0, 13] to [65.5, 2.5, 13.2], `yard_window_right` [66.5, 0, 13] to [68, 2.5,
  13.2], `yard_window_sill` [65.5, 0, 13] to [66.5, 0.9, 13.2], `yard_window_lintel` [65.5, 2.1, 13] to [66.5, 2.5,
  13.2] (starts above the ground). Hole 1.0 by 1.2 m, spanning both gun heights (1.36 and 1.91 on the 0.55 step);
  4.8 m off `lane-walk`'s line. Measured: the scripted cursor onto (66, 0, 12.2) passes the hole, a floor answer
  (6600, 0, 1220); the level shot passes from feet 0 and 0.55 at z 18.03 and any x from 65.6 to 66.4; 0.3 m nearer, the
  cursor lands on the sill's top (6600, 90, 1304), where the shot ends; onto the lintel's top (6600, 250, 1310) it hits
  the lintel's face at 2.48 m; level at x 64.6 hits the left pier. `walk`: a stand, then east along the lane (its last
  stretch ends at full speed west, so the count is set from the replayed x, within 65.6 to 66.4).

Symbols: `shot::{shot_start, shot_direction, shot_stop, shot_path, ShotPath, ShotStop}`, `aim::{on_floor,
facing_toward}`, `Rules::gun_height`, field `gun_height_m`, `RulesError::GunAboveHead` (a gun above his height could
start a shot inside a floating shape that headroom does not keep free of his head).
**The vector that holds the page's copy bit for bit** (aim_point, on_floor, facing_toward, shot_path, and the cast
under them; needed only under CAST-COPY (a): the simulation's share above stands whatever he answers, and under (b)
the Worker answers with the same `shot_path`): written by `crates/devtools/src/sights_cases.rs` (`made()`, `check()`),
committed as `crates/devtools/vectors/sights-cases.txt` (revision 8's name), compared natively by
`crates/devtools/tests/sights_cases.rs` (rewritten only with `SHAMBLE_WRITE_SIGHTS=1`), and in WebAssembly through a
test-only export `sights_cases(expected)` in
`crates/devtools/src/wasm.rs`, which the existing Node and browser rule runners call; the page's copy reads the same
file. It holds: (i) worlds as documents, so the copy's narrowing and its rank by id are tested too: the test scene
(named by its file's sha256) and a made map (the tie pair `a_right`/`b_left` listed against id order, a ramp toward each
side, a floating box, ids `p-1`, `p0`, `p_1`, `pa` that rank by bytes, a minus-zero corner; ids are ASCII by `is_id`,
json.rs:77, so JavaScript's code-unit order is byte order), each followed by its solids by bits; the two PATHS worlds
as solids (no loader takes the overflow ramp) and a world with no aim box; (ii) about 90 cursor rays, each branch of
`aim_point`: box top and face, ramp slope, side, floor and high face in four directions, floor, the tie, 399.5 / 400.5
m, the shortest direction and the float below it, NaN and infinities in each of the six numbers, one past RAY_REACH in
origin and direction, sky, level, from below and on the floor, half centimetres on both signs and the float under,
the hold on each face and a corner, a crossing past i32, the no-box world, the window's four casts; (iii) about 25
facings: no aim, at and over FACING_NEAR, far, negative coordinates (PR "slopes" adds 29 / 30 / 31 cm and (18, 24)
cm); (iv) about 70 shot paths: floor spot level from feet 0, 0.55, 1.5 and mid-ramp; shape point to the point (box top,
face, slope, steep face, up to a roof); no aim and near aim along the facing; stops on a box, a ramp, the floor, the
reach; a shape-against-floor tie and a two-shape tie; reach 0 and NaN; a shape hit at the floor's centimetre (lifted to 1 cm); the window cases;
(v) the three PATHS rays with their twins through `cast_ray` itself (world_proofs.rs:413); (vi) 1,000 seeded cursor
rays (world_proofs' six kinds) and 1,000 seeded shot paths on the test scene, inputs and answers by bits. A last line
counts each branch, and the native test refuses a branch counted 0. Its teeth, on the Rust side: four shadows (every
intermediate in f64; ties to the higher index; half-up rounding as `Math.round` does; in PR "slopes" a keep with `<=`)
each must differ from the file on at least one line, or the test names the missing case. Size about 250 KB. The copy
needs no tree: an answer is a property of the shapes (collision.rs:425-427), and world_proofs' `search` already holds
every tree answer to a search of every shape (world_proofs.rs:10-11).
Tests (beyond the vector): the window's casts above; the shot's start at 1.36 over the feet on the ground, a step, a
ramp; the direction in each branch; each stop and both ties; `on_floor` true for every floor answer of 1,000 cursor
rays and for the 5 mm band, false 1 cm up; the GunAboveHead refusal and its limit playing; the each_field row.
Count (simulation and devtools): code about 400 (shot.rs 70, aim.rs 30, rules and content 12, the scene's 4 boxes 30,
the vector's writer and checks 250, the export 10), tests about 370. Plan: 360 / 450 for the whole step, the page's
copy and draw included, so the step is larger than planned once the page's share (another agent's count) is added.
Open: none for (a) itself. Shoot inherits: a shot uses its own command's aim; its spread turns `shot_direction`'s
vector; whether a shot stops at the map's sides is Shoot's.

## 4b. Variant "the cursor marks where a target stands" (designed, not decided; the coordinator's question)

Design: on a TOP (the floor, a box's top, a ramp's slope) the shot heads for the point raised by the gun's height
(`a.y + rules.gun_height`); on a SIDE FACE for the point itself, as (a). Everything else in section 4 is unchanged.
- **From the AimCm alone, no wire change:** `aim::on_top(world, rules, aim) -> bool`: true when `aim.y` is the floor's
  centimetre, or when a shape whose footprint holds (x, z) (edges included) has its surface there (a box's top; a
  ramp's height by `height_at`'s operations, body.rs:90-108) within `0.005 * (1 + grade) + 0.0005` m of y. The bound
  is the rounding's: half a centimetre in y, plus grade times half a centimetre in x or z on a slope. Nearest existing
  code: `standing_height` (body.rs:828) walks the tops over a circle, but it tests overlap strictly, so a point (r = 0)
  never overlaps; `height_at` is the part to share (make it a `Solid` method in collision.rs used by both).
- **Where it answers "wrong":** (i) a face hit within 0.5 cm under a top edge rounds onto the top and reads TOP
  (measured: a face hit 3 mm under the cover wall's top and a top hit 3 mm in from its edge give the same AimCm,
  (-400, 100, 345), both TOP: whole centimetres cannot tell them apart); (ii) a top hit rounded 0.5 cm outside its
  footprint reads SIDE; (iii) the 5 mm floor band reads TOP (floor), as in (a), unless `aim_point`'s 1 cm lift is taken
  (with the 0.5 cm bound the lifted point reads SIDE, reasoned); (iv) a ramp's side face reads SIDE except within the band under
  its slope; (v) a floating shape's underside reads SIDE (a downward cursor ray never meets one); (vi) a too-steep
  ramp's face (PR "slopes"): by its form it is a top, by the variant's own premise ("a surface one can stand on") a side;
  run here as a side (`too_steep` joins `on_top`, so the class depends on the slope rule).
- **Cost over (a):** simulation about 35 code (`on_top`, the shared `height_at`, one line in `shot_direction`) and 90
  tests; about 35 more vector cases (box, ramp in four directions, floating box and floor tops; faces; both sides of the
  bound for a box, a 45 deg and a steep ramp; the edge band; the floor band with and without the lift; the steep face).
  The page's copy mirrors the point-in-footprint test, `height_at`'s operations in order, the bound and the floor test
  (about 40 TypeScript lines with tests), and scans the shapes once more each frame (no allocation).

Cases, measured in `.gate/rr-4d` (`rr_variant_cases`; feet given, reach 60 m; variant | (a)):
- Window, floor spot behind the hole, feet 0: level, passes the hole | the same.
- The same from feet 0.55 (as on the 0.55 m step): down toward 1.36 m over the spot, passes the hole (about 1.45 m at
  the wall), then ends on the floor 20 m behind (z -2.22) | level at 1.91 m, passes, to the reach.
- Window, cursor on the sill's top: rises into the lintel's face at 2.23 m | ends on the sill's top at the point.
- Window, cursor on the lintel's top: rises over the wall, 28.5 m up at 60 m | hits the lintel's face at 2.48 m.
- Window, cursor on a pier's face: SIDE, to the point, hits the pier | the same.
- On the 1.5 m platform, cursor on its own top 2 m ahead: level, to the reach | dives into the top at the cursor.
- Roof A's ridge (feet 4.7) to a street spot: down to 1.36 m over the spot, ends on the floor 2.1 m past it | level at
  6.06 m, over everyone.

What is worse for him than (a), plainly:
- A cursor on any raised top aims 1.36 m above it, so the line rises over it and flies on: on the 1.0 m cover wall's
  top the line passes over the wall and ends in house B's roof 8 m behind (4.13 m up); on the 0.55 m step's top it
  climbs 0.18 m a metre, 12 m high at 60 m; on the gentle ramp's slope it climbs to 9.9 m at 60 m. Under (a) each
  ends on the surface at the cursor.
- Through a window, a cursor on the sill sends the line into the lintel, and on the lintel over the wall.
- The top-edge band is unremovable in whole centimetres (case (i)); the floor band needs the same lift as (a).
- It aims at a standing chest; a crouched or prone target (not in the game yet) would make that height wrong.

## 5. Content (both PRs)

Design:
- **Fields and versions, each with its reader:** PR "sights" adds `gun_height_m` (m, closed 0.1 to 4.0) and takes the
  movement kind to version 3; PR "slopes" adds `aim_dead_zone_m` (m, closed 0 to 2) and `slope_limit_deg` (deg,
  closed 0 to 89) and takes it to version 4. One bump with all three in PR "sights" would carry two fields with no
  reader for a whole PR (camera.rs:4-5: "a field with no reader is no field"); two bumps cost only the mechanical ripple
  twice.
- **crates/content/src/movement.rs:** `VERSION` 2 -> 3 -> 4 (:18); `FIELDS: [Field; 28]` -> 29 -> 31 (:22-51); the
  struct (:56-86) and `read`'s destructuring (:97-157); `TEST_TEXT` (:163) gains each key and its version; the tests
  at :226-240 (versions: every other refused as a version) and :244-270 (each new field lands in its member).
- **Its schema and generated type:** schema.rs's words (:37-64; the hand-over table's "what" for each field) and the
  type and schema the content crate's export test writes (`packages/types/src/generated/content/Movement.ts`,
  `schema/movement.schema.json`), held current by that test.
- **`Rules::take`** (rules.rs:175-260): `gun_height` (narrowed once), `aim_dead_zone` (narrowed once), `slope_tan`
  (`tangent_of`), and `RulesError::GunAboveHead { gun_m, height_m }` with its message, refused when the gun is above
  his height (the limit itself plays). The test `numbers()` destructuring (:286-366) names the three; the each_field
  array (:374) becomes 29 then 31 entries, each new field reaching its own rule only.
- **Pins that move:** bundle.rs:494 (`step_up_m` stands on `TEST_TEXT`'s line 29: `gun_height_m` sorts before it, then
  `aim_dead_zone_m` and `slope_limit_deg` too, so line 30, then 32); content_proofs.rs:547's words on the newest
  version; `vectors/content-worlds.txt` (the test scene's tree; `SHAMBLE_WRITE_WORLD=1`) in both PRs, as the map
  changes in both (the window wall, then the steep piece); far_corner.rs moves the scene, no pin.
- **The Testlines tool's table** (`content/source/testlines-table.json`; a change needs his go at merge, SOURCE-GO (a),
  named in both PRs' summaries): `gun_height_m` and `aim_dead_zone_m` come from his Export's
  `constants.shot_geometry`, not from `values`, so a row can reach them only once the script reads a `constants.`
  place: today `exportValue` reads `values.<group>.<name>` and `measured.<name>` only (testlines.mjs:189-194). Need,
  stated for the page agent (packages/ is not mine): a `constants.<group>.<name>` place, which is also the mark "a
  constant of his Export, not a tunable value", so `--check` holds both to his Export bit for bit and a later Export
  that changes one shows in the check; the plan's "marked as `look_height_m` is" (a sandbox row with its value typed in
  the table) would retype a number his Export carries, against his point 8 ("No value is retyped by hand"). And a
  his-word row kind for `slope_limit_deg` (no Export place, no sandbox place: his value and his words, as
  `CAMERA_HIS_WORD` is for the camera), which `--check` accepts and names, and which refuses a later Export holding a
  slope number until he says which holds. `HEADER`'s version (testlines.mjs:48) follows the kind, tied by its test.
- **The recordings, made anew in each PR** (their frozen bundles hold version 2, which the typed read then refuses):
  each PR re-freezes all three `.content.json` and writes `.rec` (its header names the content's sha256), `.hashes`,
  `.vector.txt` and `manifest.txt` again. In both, `first-loop` and `lane-walk` are expected to come out with
  byte-identical `.hashes` and `.vector.txt` (to be checked, a test-worthy fact) (they meet no aim button, no dead zone, no steep piece, no new shape in their columns);
  only `walk` changes, by its new stretches and, in PR "slopes", by the dead zone from tick ~1027.
- **No migration:** the advisor agent's VERSION-RULE ruling (2026-11-28, movement.rs:223-225) refused version 1 without a
  migration because no such file exists outside the repository's history. The same holds for 2 and 3 (the only files
  are `soldier.json` and the frozen bundles, all rewritten in the same PR), but the ruling named 1 -> 2: a one-line
  "applies again" from the advisor agent is the cheap way to have it on record.

Symbols: listed above. Tests: the content crate's own (versions, members, ranges, finite bounds), the each_field row per
field, GunAboveHead refused and its limit playing, the export test's generated files, the recordings' byte-identity of
`first-loop` and `lane-walk` per PR.
Count: about 40 code and 60 tests in PR "sights", 45 and 70 in PR "slopes" (the plan folds these into steps 3 to 5).
Open: the VERSION-RULE "applies again" above; SOURCE-GO at both merges.

## Delta for the plan
One line each, against plan-4d.md revision 8 (on disk at 18:00, 30 November): where this read changes, sharpens or
contradicts it.
1. Risk 1 / step 5: roof A's 1.33 deg is no flip risk (4.5 % of the tangent); the real one is a ramp at exactly 45 judged
   on f32 corners (1,306 of 2,705 flip, run). Fix: whole millimetres of the document on `Solid` (0 of 31,787 flip, run).
2. Step 5, the tangent: `facing_of`'s sine over cosine in f32, not `sincos_of` (rules_scan.rs:118 allows one caller);
   the f64 route makes 45 steep (measured 1 - 2^-53). maths-allowed.mjs untouched, as the plan wants.
3. Step 5, "slides off" made a rule: in the air on the face, down it at the speed of a fall, standing at the foot; at
   full walk he falls clear of the 56 deg piece (run). His Brave step says that, not "slides down the slope".
4. Step 5, cost: six of today's tests run ramps over 45 on purpose and fail under the rule (run); they take a test-only
   no-limit rules. Six uses of one predicate in body.rs; `at_slope_head` needs no change (run both ways).
5. Step 5, the piece: [57, 0, 8] to [58, 1.5, 12] rising +x, its platform to x 61; 6 m off lane-walk's line; `walk`
   reaches it, stops exactly at its foot, jumps onto the platform and drops down the face (run).
6. Step 4 contradicts its own words: "keeps the aim" keeps the facing; the row's `aim_cm` is still replaced, because
   section 4 and Shoot's step 2 bind a shot to its own command's aim. Exactly 0.3 m turns ("closer than").
7. Step 4, a rule choice: inside the dead zone the shot leaves level along the kept facing; his sandbox still pitches
   it to the near point (weapons.ts:288-289), nearly straight down at his feet.
8. Step 4 is in PR "slopes", but `facing_toward` (the facing rule's one home, which the page copies) is built in PR
   "sights" with today's 2 cm keep; PR "slopes" adds the dead zone and rewrites the vector (engine-architect's point 3).
9. Step 1: `BUTTON_AIM = 6`, `AIMING` = bit 5, three lines in 2a and one in the fold; the snapshot's `SOLDIER_FLAGS =
   31` refuses bit 5 (protocol messages.rs:188): a must-change in netcode-architect's share.
10. Section 4, "whether his sandbox's shot leaves from the body's axis or from ahead": the axis (weapons.ts:281, :299).
11. Step 3, the shot is three functions (start, direction, stop) and their sum, so Shoot's spread fits between and
    both sides share every step; stops are a shape, the floor, or a reach passed in; the map's sides are none.
12. Step 3 under (a): floor or shape from the AimCm alone (engine-architect's point 2 agrees); today a shape hit within
    5 mm of the floor reads as floor, a departure from his words (measured: a level shot over the cover wall);
    recommended: `aim_point` lifts such a hit to 1 cm, so "floor" means exactly "the ray met no shape".
13. Step 3, for his Brave list under (a): a raised floor (platform, step, roof) still dives the line; from a roof a
    street spot gives a level shot; the level line runs 1.36 m above the floor spot, so above the cursor on screen.
14. Step 3, the window: along x (the scripted ray has dx = 0), [64 to 68] x [13 to 13.2], hole x 65.5 to 66.5, y 0.9
    to 2.1, the lintel floating; the casts in section 4 are measured.
15. Step 3 and CAST-COPY: the simulation's share (shot functions, `on_floor`, `facing_toward`, the gun's height, the
    window) does not wait for his answer; only `sights-cases.txt` and the page's copy do.
16. Step 3, the vector `sights-cases.txt`: worlds as documents, branch counts refused at 0, four Rust shadows as its
    teeth, about 250 KB; the copy needs no tree (engine-architect's point 1 agrees).
17. Step 3 / risk 7: the gun's height and the dead zone are his Export's `constants`, which the Testlines script cannot
    read (testlines.mjs:189-194): it needs a `constants.` place, not a typed row "marked as look_height_m is".
18. Step 5 / risk 7: the slope limit needs a his-word row kind in the movement table's tool, as the camera has one.
19. Risk 4: two version bumps (3 in "sights", 4 in "slopes"), recordings re-frozen in each; first-loop and lane-walk
    are expected to keep byte-identical hashes in both; the advisor agent to say VERSION-RULE applies again.
20. New: `RulesError::GunAboveHead` (a gun above his height could start a shot inside a floating shape).
21. Counts, simulation's share against the plan's whole step: step 1, 15 / 170 against 170 / 260 (the rest is the
    wire's); step 3, about 400 / 370 Rust (the vector's writer 250 of it) against 360 / 450 with the page, so on top of
    engine-architect's page share (440 / 580) "sights" grows past revision 8's 9,600 estimate; step 4, 15 / 90 against
    40 / 90; step 5, 70 / 340 against 200 / 320.
22. Section 4b (the variant "the cursor marks where a target stands", for the coordinator to put to him): TOP or SIDE
    is decided from the AimCm alone by a surface test with a rounding bound (no wire change); it costs about 35 / 90
    plus 35 vector cases and a mirrored query on the page; it is level on a platform's own top and aims down from a roof,
    and it sends the line over any raised top the cursor is on (low cover, a step, the sill, the lintel).
