# Step c, as Builder V8 reads the approved delta (working notes, outside git; 2026-12-06)

Sources: `plan-delta-aim.md` section 5 row c, section 8 point 2 (the rule, the contract, the symbols, the cases);
`plan-4d.md` section 6 delta 2, points 2 and 3; `rust-reviewer-read-4d.md:148-229`; `rust-reviewer-short-rule.md`;
`rr-scratch/shortcheck/src/main.rs:66-181` (`above`, `holds_seen`, `holds_in` = the rule, run against the real cast).
Base re-check at main ba4be1f0 (point 5): since 67a3669b only `crates/sim/src/loop_rules/` (the rules lane),
`packages/client/package.json` (two exports), `app/map-door.ts`, `app/verdict.ts`, the editor's package and specs
changed. Nothing in aim, shot, map, collision, content/, boot.ts, picture.ts, the stand-in or the build checks: every
line the delta cites stands. No change comes back to the advisor agent.

## What c builds (no keep of 0.3 m, no version change)
- `rules.rs`: `Rules::gun_height: f32` (`m.gun_height_m as f32`), in `not_finite`'s pattern and list; the comment
  at :219-221 follows (its reader is `shot::shot_start`).
- `aim.rs`: `on_floor(world, aim) -> bool` (`aim.y` is the box's lower y; false on a world with no box);
  `facing_toward(centre, facing, aim) -> [f32; 2]` with `FACING_NEAR` only, rule 2i (`movement.rs:324-335`) becomes
  one call, same arithmetic in the same order; a shared private helper says keep or turn, so `shot_direction` asks
  the same question; the 5 mm lift in `aim_point`: a `Hit` whose held y is the floor's centimetre becomes floor + 1 cm
  (held to the box), so `on_floor` is exactly "the ray met no shape".
- `shot.rs` (new, `pub mod shot` in lib.rs): `HOLD` 0.0055 (bits 0x3bb43958), `ShotStop { Shape(u32), Floor, Reach }`,
  `ShotPath { start, direction, t, stop, aim_m, stop_m, short }`, `shot_start`, `shot_direction`, `shot_stop`,
  `shot_path`, `on_shape`, `stops_short`.

## The contract (section 8, point 2, "The contract")
- S = `shot_start(rules, feet)` = (x, y + gun_height, z).
- Keep (no aim yet; ground distance from his centre to the aim <= FACING_NEAR): D = (facing.x, 0, facing.z), a unit
  vector, so t is metres; never short; `aim_m` = `stop_m`.
- Floor aim (`on_floor`): P = (a.x, S.y, a.z), the level point over the spot; D = P - S = (dx, 0, dz).
- Shape aim: P = a (each part `f32::from(..) / 100.0`); D = P - S.
- D is not normalised: the shot is at P exactly at t = 1.0. The reach is metres: limit in t = reach_m / |D|
  (`length_sq().sqrt()`, as `aim_point` does); a reach not above 0, or NaN, is 0.
- Stop: the first of `cast_ray(S, D, limit)`, the floor's crossing `(floor_y - S.y) / D.y` when `D.y < 0`, and the
  limit; at equal t a shape before the floor before the reach. The map's sides are no stop. It runs on past P.
- `stop_m` = S + D * t. `short` = `stops_short`: no keep, the stop is a shape X with t < 1, and (a floor aim or
  `!on_shape(X, S, P)`). `on_shape` = (i) and (ii) of section 8, point 2; no division, no square root.
- None: a length of D that is 0 or not finite.

## What the delta does not say, numbered, each with my proposal (for the advisor agent's ruling before code)
The vector of step e freezes these, and the page's copy of step f repeats them, so they are ruled before c is written.
- **G1. `aim_m` in a keep case.** No aimed point exists there. Proposal: `aim_m` = `stop_m` and `short` = false, so
  `ShotPath` stays three plain values for step g (no option to branch on, no arithmetic in g).
- **G2. A reach the cast cannot look along.** `cast_ray` holds its limit to `RAY_REACH` in t without saying so. The
  limit in t is `reach_m / |D|`. Proposal: `shot_stop` holds its own limit the same way, written out (a limit that is
  not `<= RAY_REACH`, an endless reach included, is `RAY_REACH`; a reach that is NaN or not above 0 is 0), so the
  reach's stop and `stop_m` lie exactly where the cast stopped looking. With the keep, a real aim has |D| > 0.02 m,
  so a reach up to about 20 km is never held; only a caller's own direction (Shoot's, later) could meet it.
  The other way: refuse (no path), as `aim_point` refuses a direction too short for its 400 m.
- **G3. The lift when floor + 1 cm lies above the box.** Only a map built in code can have a box under 1 cm high.
  Proposal: lift only when the box's lower y is below its upper y in centimetres; otherwise the hit keeps the
  floor's centimetre and reads as floor (said in the doc comment, and in a test).
- **G4. A world with no box.** No aim is held there (`holds_cm` is false for every aim, so a row's aim stays "no aim
  yet" and the shot is a keep case). Proposal: `on_floor` is false there; `shot_path` with a real aim passed in by a
  test goes to the point (a shape aim); the floor stop still reads `floor_y()`.
- **G5. Where `FACING_NEAR` lives.** Today `movement.rs:27`, read only by 2i. Proposal: it moves to `aim.rs` beside
  `facing_toward`, its one reader (no other file names it; grep), with its doc comment.
- **G6. `facing_toward`'s signature in c.** The read's form takes `rules` for the 0.3 m keep, which c does not
  build. Proposal: c writes `facing_toward(centre, facing, aim)`; c2 adds `rules` with the keep (a parameter with no
  reader is no parameter).
- **G7. Where `above` lives.** The rule reads `enter_ramp`'s own expression (`collision.rs:233`) for a point.
  Proposal: a private function in `shot.rs` with the same expression in the same order; the cast's code is not
  touched (nothing hashed is edited); a test ties its sign to the cast's own answer on the scene's ramps.
- **G8. The floor as a stop, and ties.** As the read has it: the floor's crossing counts when `D.y < 0` and it lies
  within the limit; at equal t a shape before the floor before the reach. A floor stop and a reach stop are never
  short (the rule names a shape with t < 1). One addition: the crossing also needs `S.y > floor_y()`, as
  `aim_point`'s own floor branch does (`aim.rs:103`, written so that a NaN fails it): a start at or under the floor
  (no soldier's; a test's) would give a t of 0 or below.
- **G9. A direction of length 0 or not finite** (a facing of (0, 0) in a keep case; a start that is no number): no
  path (`None`), as the read has it.
- **G10. `ShotPath`'s fields** (the vector of step e prints them by bits; the delta names three): `start` (S),
  `direction` (D, unnormalised), `t` (in multiples of D), `stop` (`ShotStop`), `aim_m` (P), `stop_m` (S + D * t, each
  part `s + d * t`, no fused step), `short`. `shot_stop(world, start, direction, reach_m) -> Option<(f32, ShotStop)>`
  (`None` for G9's direction), so Shoot can turn the direction and call it; `shot_path` = the four together.
- **G12. A start or a direction the cast would not look along** (a number beyond `RAY_REACH`, or none at all:
  `cast_ray` gives no hit for it, `collision.rs:437-443`). Proposal: `shot_stop` gives no stop (`None`) for it, as
  `aim_point` does (`aim.rs:78-84`, the same six-number test written so that a NaN fails it), instead of a floor or
  reach stop behind shapes the cast never looked for. With G9 the refusals are: one of the six numbers beyond
  `RAY_REACH` or no number, or a direction of length 0. No soldier's start or aim can be such a number (the bounds
  lie within the aim's reach); a test's or a later caller's can.
- **G11. Which y the lift reads.** The y after the hold to the box (`held(1)`), not the rounded y before it: a hit
  under the box's floor, which only a made map has, is lifted too, so `on_floor` stays "the ray met no shape" there.

## Tests (each clause; the named cases with their answers; a differing answer goes to the advisor agent before e)
Shapes are looked up by id, never by number: step d's four window boxes change the ranks.
- rust-reviewer's four (`cases-final.txt`): ramp edge feet (43.29, 0, 0) aim (4329, 64, 1002): not short; seam feet
  (40, 0, 12) aim (4501, 150, 1200): short; ridge feet (-3.0423558, 0, -15.639034) aim (-412, 430, -549): short;
  the millimetre lip (a made map): short, t 0.6000048.
- Condition 1's two: the graze on roof A's plane, feet (34.36142, 0.56000006, -8.737112), aim (-1200, 370, -684): not
  short; the lifted aim at the gentle ramp's foot, feet (35.773487, 0, 9.974558), P (41.17, 0.01, 4.0): short.
- The grazing box top at 0.25 degrees: t = 1.0 (0x3f800000), not short. The other face from feet (47, 0, 16): shape
  17, t 0.5, short.
- Green on today's recordings (`make_recordings -- --check`): the one-call 2i and the lift move no hash.
