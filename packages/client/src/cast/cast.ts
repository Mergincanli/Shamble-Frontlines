import { wholeCmOf } from "./f32.ts";
import type { CastWorld } from "./world.ts";
import { FORM_BOX, RAMP_MINUS_X, RAMP_PLUS_X, RAMP_PLUS_Z } from "./world.ts";

// The page's copy of the simulation's cast, aim and shot (change-set 4d, the aim line). Presentation, never
// authority: the page draws his aim line with it every frame, and the simulation alone decides what a shot hits.
// It is the simulation's arithmetic written again, step for step, in the order the simulation takes it
// (crates/sim/src/collision.rs: `enter_box`, `enter_ramp`, `StaticWorld::cast_ray`; aim.rs: `aim_point`,
// `on_floor`, `turn`, `facing_toward`; shot.rs: `shot_path`, `on_shape`), each single operation narrowed to f32
// (f32.ts). There is no tree: every shape is asked in index order and the first of the nearest is kept, which is
// what the simulation's walk answers whatever its tree's layout. The committed text
// crates/devtools/vectors/sights-cases.txt holds the two to each other bit for bit (check.ts, cast.test.mjs); the
// design was proven before this file by the model in crates/devtools/tests/sights_cases.rs.
//
// A ray is six f32 numbers in a `Float32Array`: where it starts, x, y, z, then its direction, which is no unit
// vector; a distance `t` counts in multiples of the direction. What the simulation takes as f32 vectors (a ray,
// his feet, his facing, his centre) arrives in a `Float32Array`, so it is f32 before the copy reads it. An aim is
// three whole centimetres, as a command carries it. Answers go into typed arrays the caller made once, and no
// function keeps a value from one call to the next.
//
// How a number travels here, so that the page, once warm, makes no new object in a call. The engine puts a float
// on the heap as a new number when it hands it to a function, or takes it back from one, that it has not built
// into the caller, and when one variable holds it beside a value whose kind the engine does not know there. So:
// - The functions inside this file take and return no float. Floats pass between them through the typed arrays
//   made once below.
// - The exported functions that take a plain number by their signature are `castRay` (a limit), `facingToward`
//   (the close aim's distance) and `shotPath` (the gun's height, the close aim's distance, the reach). Each
//   narrows it to f32 on entry and passes it on through that scratch, so a caller may hand in the content's own
//   doubles: the simulation's rules hold the same numbers narrowed the same way.
// - No float variable is merged with a value whose kind the engine does not know there: an argument not yet
//   narrowed, a constant of a module (`RAY_REACH`), a NaN that one branch gives. A number written at its place, as
//   in `let enter = 0`, is none of these, and neither is the `??` beside a typed array's read, 0 or NaN, which is
//   there for the type checker: a read within the array's length is always a number, so that branch is never
//   taken.
// - Each f32 step is written at its place, `Math.fround(a - b)`, one operation to a narrowing; no helper of
//   f32.ts is called for it (fence.test.mjs holds this file's import from there to `wholeCmOf` alone).
// What holds it: line-heap.test.mjs reads the heap around the aim line's update, which runs `aimPoint`,
// `facingToward` and `shotPath`, one kind of frame at a time, in Node with the engine's inlining off. The readings
// in Chromium and in Node as it ships stand in the pull request's summary; no committed check reads them
// (docs/STATUS.md). This is what was measured on the warm page, and no claim about what an engine may do.

/** How far along a ray a shape counts as aimed at, in metres (aim.rs, `AIM_REACH_M`). */
export const AIM_REACH_M = 400;
/** The cast's reach: no number of a ray lies beyond it, and no cast runs farther in t (collision.rs, `RAY_REACH`). */
export const RAY_REACH = 1_048_576;
/** An aim this close to him across the map, or closer, leaves his facing as it is (aim.rs, `FACING_NEAR`). */
export const FACING_NEAR = Math.fround(0.02);
/** How far off a shape's face a point still counts as on it, in metres (shot.rs, `HOLD`). */
export const HOLD = Math.fround(0.0055);
/** "No aim yet" is the aim (`NO_AIM_X`, 0, 0), in centimetres (aim.rs, `AimCm::NONE`). */
export const NO_AIM_X = -32_768;

/** What `aimPoint` answers: no aim, an aim on a shape, or one on the floor. */
export const AIM_NONE = 0;
export const AIM_HIT = 1;
export const AIM_GROUND = 2;

/** What a shot aims at (`ShotPath.facts[FACT_CASE]`): along the facing he keeps, a spot on the floor, or a point on a shape. */
export const CASE_KEEP = 0;
export const CASE_FLOOR = 1;
export const CASE_SHAPE = 2;
/** What stops a shot (`ShotPath.facts[FACT_STOP]`): its reach, the floor, or a shape. */
export const STOP_REACH = 0;
export const STOP_FLOOR = 1;
export const STOP_SHAPE = 2;

/** The places of `ShotPath.facts`: the aim's case, the stop, the stopping shape's index (-1 for none), 1 when short. */
export const FACT_CASE = 0;
export const FACT_STOP = 1;
export const FACT_SHAPE = 2;
export const FACT_SHORT = 3;

/** A shot's path as `shotPath` writes it (shot.rs, `ShotPath`): every field a typed array, made once by `shotPathOf`. */
export interface ShotPath {
  /** Where the shot starts, x, y, z in metres: on his body's axis, at the gun's height above his feet. */
  readonly start: Float32Array;
  /** Its direction: no unit vector. */
  readonly direction: Float32Array;
  /** The point the shot aims at; the stop itself where he keeps his facing. */
  readonly aim: Float32Array;
  /** Where the shot stops. */
  readonly stop: Float32Array;
  /** One number: how far the shot goes, in multiples of `direction`. */
  readonly t: Float32Array;
  /** Four whole numbers, at `FACT_CASE`, `FACT_STOP`, `FACT_SHAPE` and `FACT_SHORT`. */
  readonly facts: Int32Array;
}

/** A shot's path to write into: the one place its arrays are made. */
export function shotPathOf(): ShotPath {
  return {
    start: new Float32Array(3),
    direction: new Float32Array(3),
    aim: new Float32Array(3),
    stop: new Float32Array(3),
    t: new Float32Array(1),
    facts: new Int32Array(4),
  };
}

// The module's own scratch, each written and read inside one call: a box's enter and leave; a cast's limit (in t);
// `over`'s answer; a cast's t; the shot's ray; for `turn`, his centre across the map (x, z) and the close aim's
// distance going in, the way to the aim (x, z) and its distance coming out; a shot's start and aimed point for
// `onShape`; an aimed point in metres for `wholeCmOf`.
const span = new Float32Array(2);
const bound = new Float32Array(1);
const slope = new Float32Array(1);
const met = new Float32Array(1);
const shot = new Float32Array(6);
const way = new Float32Array(3);
const seen = new Float32Array(6);
const spot = new Float32Array(3);

/** Whether each of a ray's six numbers lies within the cast's reach; a number that is none does not. */
function within(ray: Float32Array): boolean {
  for (let k = 0; k < 6; k += 1) {
    const part = ray[k] ?? Number.NaN;
    if (!(part >= -RAY_REACH && part <= RAY_REACH)) return false;
  }
  return true;
}

/**
 * Where `ray` enters the box whose corners start at `at` in `min` and `max`, between t = 0 and the limit in
 * `bound[0]`: `out[0]` is where it enters and `out[1]` where it leaves; `false`, with nothing written, when it
 * misses the box there. A direction of zero on an axis is a plain question (is the origin between the two faces,
 * the faces included). A ray that only touches a face or an edge meets the box.
 */
function enterBox(min: Float32Array, max: Float32Array, at: number, ray: Float32Array, out: Float32Array): boolean {
  let enter = 0;
  let leave = bound[0] ?? 0;
  for (let k = 0; k < 3; k += 1) {
    const origin = ray[k] ?? 0;
    const run = ray[3 + k] ?? 0;
    const low = min[at + k] ?? 0;
    const high = max[at + k] ?? 0;
    if (run === 0) {
      if (origin < low || origin > high) return false;
    } else {
      const first = Math.fround(Math.fround(low - origin) / run);
      const second = Math.fround(Math.fround(high - origin) / run);
      const near = first > second ? second : first;
      const far = first > second ? first : second;
      if (near > enter) enter = near;
      if (far < leave) leave = far;
      if (enter > leave) return false;
    }
  }
  out[0] = enter;
  out[1] = leave;
  return true;
}

/** The axis a ramp of this form rises along: 0 for x, 2 for z. */
function riseAxis(form: number): number {
  return form === RAMP_PLUS_X || form === RAMP_MINUS_X ? 0 : 2;
}

/** Whether a ramp of this form rises toward its axis's high side. */
function risesUp(form: number): boolean {
  return form === RAMP_PLUS_X || form === RAMP_PLUS_Z;
}

/**
 * Into `slope[0]`: how far the point at `from[start]` (x, y, z) is above ramp `index`'s slope, as the simulation
 * measures it: its height over the ramp's bottom times the ramp's length, less its way along the rise times the
 * ramp's height. Above 0 is over the slope; no division.
 */
function over(world: CastWorld, index: number, from: Float32Array, start: number): void {
  const at = 3 * index;
  const form = world.form[index] ?? FORM_BOX;
  const axis = riseAxis(form);
  const low = world.min[at + axis] ?? 0;
  const high = world.max[at + axis] ?? 0;
  const bottom = world.min[at + 1] ?? 0;
  const place = from[start + axis] ?? 0;
  const along = risesUp(form) ? Math.fround(place - low) : Math.fround(high - place);
  const lifted = Math.fround(Math.fround((from[start + 1] ?? 0) - bottom) * Math.fround(high - low));
  const risen = Math.fround(along * Math.fround((world.max[at + 1] ?? 0) - bottom));
  slope[0] = Math.fround(lifted - risen);
}

/**
 * Where `ray` enters ramp `index` of `world`, as `enterBox` answers for a box, the limit in `bound[0]` too: its
 * box first, then the half of it under the slope. A ramp whose numbers leave f32's finite range meets nothing.
 */
function enterRamp(world: CastWorld, index: number, ray: Float32Array, out: Float32Array): boolean {
  const at = 3 * index;
  if (!enterBox(world.min, world.max, at, ray, out)) return false;
  const form = world.form[index] ?? FORM_BOX;
  const axis = riseAxis(form);
  const length = Math.fround((world.max[at + axis] ?? 0) - (world.min[at + axis] ?? 0));
  const height = Math.fround((world.max[at + 1] ?? 0) - (world.min[at + 1] ?? 0));
  over(world, index, ray, 0);
  const above = slope[0] ?? 0;
  const run = ray[3 + axis] ?? 0;
  const rate = Math.fround(Math.fround((ray[4] ?? 0) * length) - Math.fround((risesUp(form) ? run : -run) * height));
  if (!Number.isFinite(above) || !Number.isFinite(rate)) return false;
  if (rate === 0) return !(above > 0);
  const crossing = Math.fround(above / (-rate));
  let enter = out[0] ?? 0;
  let leave = out[1] ?? 0;
  if (rate < 0) {
    if (crossing > enter) enter = crossing;
  } else if (crossing < leave) leave = crossing;
  if (enter > leave) return false;
  out[0] = enter;
  out[1] = leave;
  return true;
}

/**
 * The first shape `ray` meets in `world` within `limit` (in t): its index, with `out[0]` how far along the ray; -1,
 * with nothing written, when it meets none. No hit for a ray with a number beyond the cast's reach or no direction,
 * or a limit that is below 0 or no number; a limit beyond the reach is cut to it. Of two shapes at one distance
 * the lower index is kept.
 */
export function castRay(world: CastWorld, ray: Float32Array, limit: number, out: Float32Array): number {
  bound[0] = limit;
  return firstMet(world, ray, out);
}

/** `castRay` with the limit in `bound[0]`. */
function firstMet(world: CastWorld, ray: Float32Array, out: Float32Array): number {
  const most = bound[0] ?? 0;
  if (!within(ray) || Number.isNaN(most) || most < 0) return -1;
  if (ray[3] === 0 && ray[4] === 0 && ray[5] === 0) return -1;
  if (most > RAY_REACH) bound[0] = RAY_REACH;
  let best = -1;
  let nearest = 0;
  for (let index = 0; index < world.count; index += 1) {
    const meets = world.form[index] === FORM_BOX ? enterBox(world.min, world.max, 3 * index, ray, span) : enterRamp(world, index, ray, span);
    if (!meets) continue;
    const t = span[0] ?? 0;
    if (best < 0 || t < nearest) {
      best = index;
      nearest = t;
    }
  }
  if (best >= 0) out[0] = nearest;
  return best;
}

/**
 * The aim of a cursor's `ray` in `world`, in whole centimetres into `out` (x, y, z): `AIM_HIT` for the first shape
 * within the aim's reach, `AIM_GROUND` for the floor where the ray comes down through it, `AIM_NONE` with nothing
 * written otherwise. The point is held to the map's box, and a point on a shape at the floor's own height is
 * lifted one centimetre, so that it never reads as a spot on the floor.
 */
export function aimPoint(world: CastWorld, ray: Float32Array, out: Int32Array): number {
  if (!world.hasBox) return AIM_NONE;
  const dx = ray[3] ?? 0;
  const dy = ray[4] ?? 0;
  const dz = ray[5] ?? 0;
  const reach = Math.fround(AIM_REACH_M / Math.fround(Math.sqrt(Math.fround(Math.fround(Math.fround(dx * dx) + Math.fround(dy * dy)) + Math.fround(dz * dz)))));
  if (!within(ray) || !(reach <= RAY_REACH)) return AIM_NONE;
  const low = world.box[1] ?? 0;
  let from = AIM_HIT;
  let y: number;
  let t: number;
  bound[0] = reach;
  if (firstMet(world, ray, met) >= 0) {
    t = met[0] ?? 0;
    spot[1] = Math.fround((ray[1] ?? 0) + Math.fround((ray[4] ?? 0) * t));
    y = wholeCmOf(spot, 1);
  } else {
    if (!((ray[4] ?? 0) < 0 && (ray[1] ?? 0) > world.floor)) return AIM_NONE;
    from = AIM_GROUND;
    t = Math.fround(Math.fround(world.floor - (ray[1] ?? 0)) / (ray[4] ?? 0));
    y = low;
  }
  spot[0] = Math.fround((ray[0] ?? 0) + Math.fround((ray[3] ?? 0) * t));
  spot[2] = Math.fround((ray[2] ?? 0) + Math.fround((ray[5] ?? 0) * t));
  let x = wholeCmOf(spot, 0);
  let z = wholeCmOf(spot, 2);
  if (Number.isNaN(x) || Number.isNaN(y) || Number.isNaN(z)) return AIM_NONE;
  // Held to the box, which lies within the aim's reach: the three then fit the 16 bits a command carries.
  x = Math.min(Math.max(x, world.box[0] ?? 0), world.box[3] ?? 0);
  y = Math.min(Math.max(y, low), world.box[4] ?? 0);
  z = Math.min(Math.max(z, world.box[2] ?? 0), world.box[5] ?? 0);
  out[0] = x;
  out[1] = from === AIM_HIT && y === low && low < (world.box[4] ?? 0) ? y + 1 : y;
  out[2] = z;
  return from;
}

/** Whether an aim, in whole centimetres, is a spot on the floor: inside the map's box, at its lowest height. */
export function onFloor(world: CastWorld, x: number, y: number, z: number): boolean {
  const box = world.box;
  if (!world.hasBox || y !== box[1]) return false;
  return x >= (box[0] ?? 0) && x <= (box[3] ?? 0) && y <= (box[4] ?? 0) && z >= (box[2] ?? 0) && z <= (box[5] ?? 0);
}

/**
 * Whether an aim (in whole centimetres) turns him. `way` holds his centre across the map (x, z) and the close
 * aim's distance, each in f32 metres; when the aim turns him, `way` gets the way to it across the map (x, z) and
 * its distance instead. He keeps his facing, and `way` is left as it was, with no aim yet, an aim within
 * `FACING_NEAR`, one nearer than the close aim (an aim at exactly that distance turns him), or a distance that
 * is no number.
 */
function turn(ax: number, ay: number, az: number): boolean {
  if (ax === NO_AIM_X && ay === 0 && az === 0) return false;
  const dx = Math.fround(Math.fround(ax / 100) - (way[0] ?? Number.NaN));
  const dz = Math.fround(Math.fround(az / 100) - (way[1] ?? Number.NaN));
  const distance = Math.fround(Math.sqrt(Math.fround(Math.fround(dx * dx) + Math.fround(dz * dz))));
  if (!(distance > FACING_NEAR && distance >= (way[2] ?? Number.NaN))) return false;
  way[0] = dx;
  way[1] = dz;
  way[2] = distance;
  return true;
}

/**
 * The facing an aim gives him (the simulation's rule 2i): `true`, with the unit vector across the map (x, z) in
 * `out`, when the aim turns him; `false`, with nothing written, when he keeps the facing he has. `zone` is the
 * close aim's distance in metres, `centre` where he stands across the map (x, z), (`ax`, `ay`, `az`) the aim in
 * centimetres.
 */
export function facingToward(zone: number, centre: Float32Array, ax: number, ay: number, az: number, out: Float32Array): boolean {
  way[0] = centre[0] ?? Number.NaN;
  way[1] = centre[1] ?? Number.NaN;
  way[2] = zone;
  if (!turn(ax, ay, az)) return false;
  out[0] = Math.fround((way[0] ?? 0) / (way[2] ?? 0));
  out[1] = Math.fround((way[1] ?? 0) / (way[2] ?? 0));
  return true;
}

/**
 * Whether the point `seen[3..6]`, as seen from `seen[0..3]`, lies on a face of shape `index` that the start can
 * see (shot.rs, `on_shape`): within `HOLD` of the shape, and for a ramp not over its slope; then on a low side the
 * start is below or beside, a high side it is beyond, or the slope when the start is above it.
 */
function onShape(world: CastWorld, index: number): boolean {
  const at = 3 * index;
  const form = world.form[index] ?? FORM_BOX;
  const ramp = form !== FORM_BOX;
  for (let k = 0; k < 3; k += 1) {
    const point = seen[3 + k] ?? 0;
    if (!(Math.fround((world.min[at + k] ?? 0) - HOLD) <= point && point <= Math.fround((world.max[at + k] ?? 0) + HOLD))) return false;
  }
  const axis = riseAxis(form);
  const up = risesUp(form);
  let above = 0;
  let most = 0;
  if (ramp) {
    over(world, index, seen, 3);
    above = slope[0] ?? 0;
    const length = Math.fround((world.max[at + axis] ?? 0) - (world.min[at + axis] ?? 0));
    most = Math.fround(HOLD * Math.fround(length + Math.fround((world.max[at + 1] ?? 0) - (world.min[at + 1] ?? 0))));
    if (above > most || Number.isNaN(above)) return false;
  }
  for (let k = 0; k < 3; k += 1) {
    const start = seen[k] ?? 0;
    const point = seen[3 + k] ?? 0;
    const low = world.min[at + k] ?? 0;
    const high = world.max[at + k] ?? 0;
    // A ramp has no low side where its slope comes down to the ground, and no top or high side under its slope.
    const lowFace = !(ramp && k === axis && up);
    const highFace = !(ramp && (k === 1 || (k === axis && !up)));
    if (lowFace && start < low && Math.abs(Math.fround(point - low)) <= HOLD) return true;
    if (highFace && start > high && Math.abs(Math.fround(point - high)) <= HOLD) return true;
  }
  if (!ramp) return false;
  over(world, index, seen, 0);
  return (slope[0] ?? 0) > 0 && Math.abs(above) <= most;
}

/**
 * His shot's path (shot.rs, `shot_path`) into `out`; `false`, with nothing written, when there is no shot (a
 * number beyond the cast's reach, or no direction). `gunHeight` and `zone` are the movement table's
 * `gun_height_m` and `aim_dead_zone_m`; `feet` is where he stands (x, y, z), `facing` the unit vector he faces
 * across the map (x, z), (`ax`, `ay`, `az`) the aim he holds in centimetres, `reach` the shot's reach in metres.
 * From the gun's height above his feet the shot goes to the aim that turns him: level, to the point over a spot on
 * the floor, or to the point on a shape; with an aim that does not turn him, level along his facing. It stops at
 * the first of its reach, the floor and a shape, a shape before the floor at one distance. It is short when a
 * shape stops it before the aimed point and that point is not on a face of that shape the start can see.
 */
export function shotPath(
  world: CastWorld,
  gunHeight: number,
  zone: number,
  feet: Float32Array,
  facing: Float32Array,
  ax: number,
  ay: number,
  az: number,
  reach: number,
  out: ShotPath,
): boolean {
  const sx = feet[0] ?? 0;
  const sy = Math.fround((feet[1] ?? 0) + Math.fround(gunHeight));
  const sz = feet[2] ?? 0;
  way[0] = sx;
  way[1] = sz;
  way[2] = zone;
  const aimed = turn(ax, ay, az);
  const floorAim = aimed && onFloor(world, ax, ay, az);
  const px = aimed ? Math.fround(ax / 100) : 0;
  const py = floorAim ? sy : Math.fround(ay / 100);
  const pz = aimed ? Math.fround(az / 100) : 0;
  shot[0] = sx;
  shot[1] = sy;
  shot[2] = sz;
  shot[3] = aimed ? Math.fround(px - sx) : (facing[0] ?? 0);
  shot[4] = aimed ? Math.fround(py - sy) : 0;
  shot[5] = aimed ? Math.fround(pz - sz) : (facing[1] ?? 0);
  const dx = shot[3] ?? 0;
  const dy = shot[4] ?? 0;
  const dz = shot[5] ?? 0;
  const length = Math.fround(Math.sqrt(Math.fround(Math.fround(Math.fround(dx * dx) + Math.fround(dy * dy)) + Math.fround(dz * dz))));
  if (!within(shot) || !(length > 0)) return false;
  const far = Math.fround(reach);
  // The cast's limit, cut to its reach, goes through `bound`: beside `RAY_REACH` in one variable it would be boxed.
  bound[0] = Math.fround((far > 0 ? far : 0) / length);
  if (!((bound[0] ?? 0) <= RAY_REACH)) bound[0] = RAY_REACH;
  let t = bound[0] ?? 0;
  let stop = STOP_REACH;
  if (dy < 0 && sy > world.floor) {
    const crossing = Math.fround(Math.fround(world.floor - sy) / dy);
    if (crossing <= t) {
      t = crossing;
      stop = STOP_FLOOR;
    }
  }
  const shape = firstMet(world, shot, met);
  if (shape >= 0 && (met[0] ?? 0) <= t) {
    t = met[0] ?? 0;
    stop = STOP_SHAPE;
  }
  let short = false;
  if (aimed && stop === STOP_SHAPE && t < 1) {
    seen[0] = sx;
    seen[1] = sy;
    seen[2] = sz;
    seen[3] = px;
    seen[4] = py;
    seen[5] = pz;
    short = floorAim || !onShape(world, shape);
  }
  out.start[0] = sx;
  out.start[1] = sy;
  out.start[2] = sz;
  out.direction[0] = dx;
  out.direction[1] = dy;
  out.direction[2] = dz;
  out.t[0] = t;
  out.stop[0] = Math.fround(sx + Math.fround(dx * t));
  out.stop[1] = Math.fround(sy + Math.fround(dy * t));
  out.stop[2] = Math.fround(sz + Math.fround(dz * t));
  out.aim[0] = aimed ? px : (out.stop[0] ?? 0);
  out.aim[1] = aimed ? py : (out.stop[1] ?? 0);
  out.aim[2] = aimed ? pz : (out.stop[2] ?? 0);
  out.facts[FACT_CASE] = !aimed ? CASE_KEEP : floorAim ? CASE_FLOOR : CASE_SHAPE;
  out.facts[FACT_STOP] = stop;
  out.facts[FACT_SHAPE] = stop === STOP_SHAPE ? shape : -1;
  out.facts[FACT_SHORT] = short ? 1 : 0;
  return true;
}
