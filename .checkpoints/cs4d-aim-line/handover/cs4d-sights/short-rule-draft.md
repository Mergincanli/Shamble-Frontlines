# "Stops short": the exact rule, a draft for rust-reviewer's short read (plan input; builder V7, 2026-12-05)
_Outside git. For the aim line's point 5 re-check: the advisor agent's H3 and condition 3 (`advisor-plan-aim-r4.md`,
sections A and E) ask that the exact rule be written into the delta before step c, naming its symbols, with no
tolerance beyond 32-bit slack where the aim point lies on its face; a short read by rust-reviewer may come first.
The rule is the simulation's (`shot.rs`, step c, first-rated), mirrored by the page's copy (step f) and held by the
vector (step e). Code read at main 08cd1ca8: `crates/sim/src/collision.rs` (`RayHit` :96-99, `enter_box` :171-206,
`enter_ramp` :209-266, `cast_ray` :434-472), `crates/sim/src/aim.rs` (`whole_cm` :46-58, `aim_point` :76-130),
`crates/sim/src/movement.rs:325-335` (the aim's metres: `f32::from(cm) / 100.0`), `content/maps/test-scene.json`._

## Terms (as the plan has them: `plan-4d.md` revision 11, section 4, "The window" and step 3)
- A: the aim point the command carries, whole centimetres (`AimCm`); in metres each part is `f32::from(cm) / 100.0`.
- Floor aim: `aim::on_floor(A)`, A's y equal to the box's lower y. The aimed point P is then level at the gun's height
  over that spot, P = (A.x, S.y, A.z) (his AIM-THROUGH (a)). Any other aim: P = A, a point on a shape.
- S = `shot_start` (the body's axis at the gun's height); D = P - S, not normalised, so the shot is at P when t = 1.
- `shot_stop`: the first of a shape (`cast_ray(S, D, reach / |D|)`), the floor, or the reach passed in; the map's
  sides are no stop. The floor never stops a shot before P (P's y is at or above the floor's, and S's is above it).
- Keep cases (no aim yet, `FACING_NEAR`, from (b) the 0.3 m keep): the shot leaves along the kept facing and no aimed
  point lies on its path.

## The rule: `shot::stops_short` is true exactly when
1. a shape stopped the shot before P: the stop is a shape (never the floor, never the reach) with t < 1; and
2. the aim is a floor aim (P is in the air, on no face), or A does not lie on the face the cast met
   (`face_holds(solid, face, A)` false); and
3. it is no keep case (never short there).
At t >= 1 (the shot passes P or meets a face exactly at P) it is not short. A stop by the reach is never short: red
means a collision; the fade past the gun's range is Shoot's.

## `face_holds(solid, face, A)`: A lies on the face, held only to the rounding of a point on that face
- A box face, on axis i, its low or high side, at c (`solid.min[i]` or `solid.max[i]`): |A_i - c| <= HALF_CM + slack,
  HALF_CM = 0.005 m: a point on the face, rounded by `whole_cm` (nearest centimetre, a half away from zero), lands
  within half a centimetre of it across the face. Measured perpendicular to the face, so it does not grow at a
  grazing angle (along a ray at 5 degrees, 0.5 cm across is 5.74 cm along). On a face at whole centimetres (every box
  face of today's test scene) A's part across the face is the face's own centimetre, so there the bound is met by
  32-bit slack alone; a parallel face of another shape lies a whole centimetre or more away and never holds.
- A slope face: |above(A)| <= HALF_CM * (length + height) + slack, `above` being `enter_ramp`'s own expression with
  A for the origin: (A_y - min_y) * length - along(A) * height. A move of up to half a centimetre on each axis changes
  it by at most HALF_CM * (length + height); across the slope that is at most 0.71 cm (0.5 x sqrt 2), the bound the
  advisor agent gave for ramps (its L4: not 0.87).
- The inside report (the shot starts inside the shape, t = 0): never holds, so a shot from inside a shape is short.
- Why not a distance along the ray: it fails both ways (H3): a ramp's or a mm-grid face's aim point lies off its face
  by up to 0.71 cm, which a grazing ray turns into many centimetres along it; and an allowance large enough for that
  hides a real lip nearer than it (a body just behind a ledge's lip, his case for Shoot).
- What it cannot tell, said plainly: on a mm-grid map, a face of another shape within half a centimetre of A's own
  face and parallel to it holds too, so a lip less than 5 mm proud of the aimed face reads as not short. On whole-
  centimetre maps (today's, and the level tool's grid if it stays on centimetres) that cannot happen.

## The symbols (step c in Rust, step f in the copy, step e the vector)
- `collision.rs`: `RayHit` gains `face: Face`, `enum Face { Inside, Side { axis: u8, high: bool }, Slope }`.
  `enter_box` reports the axis whose near value set `enter` (its strict `near > enter` keeps the lowest axis of a
  tie, so an edge reports one face, the same in both implementations) and the side (`high` when the direction on that
  axis is negative), or `Inside` when `enter` stays 0; `enter_ramp` reports `Slope` when the slope's crossing raised
  `enter`, else the box's face. A tie between shapes still goes to the lower index, and its face is reported. The
  shape and t stay bit for bit: nothing hashed reads the face.
- `shot.rs`: `face_holds`, `stops_short`; `ShotPath` gains `aim_m` (P), `stop_m` (where the shot stops: S + D * t,
  or the reach's end) and `short` (the yes or no). Step g reads these three and does no arithmetic of its own.
- The copy: `castRay` returns the face; `faceHolds`, `stopsShort`, `ShotPath`'s three fields; the same operations in
  the same order in 32 bits (subtraction, multiplication, absolute value, comparison: no new maths routine).
- `HALF_CM` and the slack bound: constants of `shot.rs`, by bits in the vector's header.

## The vector's cases, each named (condition 3)
A box face head-on; a box top at a grazing angle under 5 degrees; a ramp face at a grazing angle; a box face between
whole centimetres (a made map); the aimed shape's other face (`yard_platform_steep`'s 1.5 m top from the floor: the
shot meets its side, short); the 5 mm lift; a seam with a tie to the other shape (`yard_ramp_gentle`'s top edge
against `yard_platform_gentle` at x 45; the window's pieces at z 13 and 13.2 once step d adds them); no aim,
`FACING_NEAR` and the 0.3 m keep (never short); an aimed point beyond the line's reach (a stop by the reach, never
short); the window's three named casts (no red through the hole); and for his Brave list, each confirmed by a named
cast first: a floor aim beyond `yard_thin_wall` (2.5 m: short), beyond `street_cover_wall` (1.0 m: the level shot
passes over, not short).

## Questions for the read
1. Is the rule right both ways on today's shapes and on a mm-grid made map? A case where it says short wrongly, or
   misses a real short?
2. The slack: what bound covers the 32-bit error of A's metres (one division), the corner's narrowing from the
   document's f64, and the cursor's hit point before `whole_cm` (up to 400 m away), for a box face and for the slope
   expression? Or should a box face compare in whole centimetres instead, and how, without the face's own centimetre
   (the solid holds f32 corners only)?
3. Can the face report and `face_holds` be written in the copy's 32-bit order with no new maths routine?
4. Does adding `face` to `RayHit` change any answer that is hashed (`aim_point`, the movement's casts, the static
   world's proof), and which tests construct `RayHit` literals (lines to count)?
5. The 5 mm lift and the box hold of `aim_point`: does either put A where `face_holds` misjudges?
