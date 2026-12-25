import type { MapDocument } from "@shamble/types";

// The static world as the page's copy of the cast holds it (change-set 4d, the aim line): the map's solid shapes
// as the simulation's `StaticWorld::build` holds them (crates/sim/src/collision.rs), with no tree. Each corner is
// narrowed once to f32, a zero without its sign; the shapes stand in the rank of their ids, which is the index a
// cast answers with; the floor is the bounds' lower y; the box an aim must lie in is the bounds in whole
// centimetres. Built once when the content arrives, in typed arrays a cast only reads.
//
// The copy fails closed. Where the simulation refuses a map, and also where only a document built in code can
// reach (bounds off the centimetre grid or beyond the aim's reach, an id that is not ASCII), `buildCastWorld` gives
// no world, and the page then draws no line: the game's loader takes none of those, so no arithmetic is copied
// for them. The tree's depth is not asked: there is no tree here, and a map the simulation refuses for it never
// starts a match.

/** The most shapes a static world holds (crates/sim/src/collision.rs, `MAX_SHAPES`). */
export const SHAPES_MOST = 512;
/** The aim's reach across the map, in centimetres either way from the origin (crates/content/src/map.rs). */
export const AIM_REACH_CM = 32_767;
/** The highest an aim lies above the origin's level, in centimetres (crates/content/src/map.rs). */
export const AIM_HEIGHT_MAX_CM = 65_535;

/** What fills a shape's box: all of it, or a ramp that rises toward one of the four sides. */
export const FORM_BOX = 0;
export const RAMP_PLUS_X = 1;
export const RAMP_MINUS_X = 2;
export const RAMP_PLUS_Z = 3;
export const RAMP_MINUS_Z = 4;

/** A static world for the cast. Nothing in it changes once it is filled. */
export interface CastWorld {
  /** How many shapes it holds. */
  readonly count: number;
  /** Each shape's id, in the shapes' rank: the id of the index a cast answers with. */
  readonly ids: string[];
  /** Each shape's lowest corner, x, y, z: three numbers a shape, in the shapes' rank by id. */
  readonly min: Float32Array;
  /** Each shape's highest corner, laid out as `min`. */
  readonly max: Float32Array;
  /** Each shape's form: `FORM_BOX` or one of the four ramps. */
  readonly form: Uint8Array;
  /** The ground: the bounds' lower y, as f32. */
  readonly floor: number;
  /** The box an aim lies in, in whole centimetres: its lower corner, then its upper one. Read only with `hasBox`. */
  readonly box: Int32Array;
  /** Whether there is such a box. A world `buildCastWorld` gives always has one. */
  readonly hasBox: boolean;
}

/**
 * A world of `count` shapes whose ids, corners and forms are still to be filled: the one place its arrays are
 * made. `box` is the six centimetres of the aim's box, or null for none. `buildCastWorld` fills one from a map;
 * beside it only tests do, for a world no map file can hold (cast/fence.test.mjs keeps the page's code out).
 */
export function castWorldOf(count: number, floor: number, box: readonly number[] | null): CastWorld {
  return {
    count,
    ids: new Array<string>(count).fill(""),
    min: new Float32Array(3 * count),
    max: new Float32Array(3 * count),
    form: new Uint8Array(count),
    floor: Math.fround(floor),
    box: Int32Array.from(box ?? [0, 0, 0, 0, 0, 0]),
    hasBox: box !== null,
  };
}

/** A corner as the simulation holds it: narrowed once, and a zero without its sign (`collision.rs`, `narrow`). */
function narrow(value: number): number {
  const narrowed = Math.fround(value);
  return narrowed === 0 ? 0 : narrowed;
}

/**
 * A face of the bounds in whole centimetres by the loader's own rule (crates/content/src/map.rs, `on_grid`: the
 * count of centimetres, rounded a half away from zero, must give the same double back when divided again), or NaN
 * when the face lies between two centimetres.
 */
function faceCm(value: number): number {
  const scaled = value * 100;
  const steps = Math.sign(scaled) * Math.round(Math.abs(scaled));
  return steps / 100 === value ? steps + 0 : Number.NaN;
}

/** The static world of a map as the simulation builds it, or null where the copy gives none (this file's header). */
export function buildCastWorld(map: MapDocument): CastWorld | null {
  const count = map.shapes.length;
  if (count > SHAPES_MOST) return null;
  const box: number[] = [];
  for (let axis = 0; axis < 3; axis += 1) {
    const low = narrow(map.bounds.min[axis] ?? Number.NaN);
    const high = narrow(map.bounds.max[axis] ?? Number.NaN);
    if (!Number.isFinite(low) || !Number.isFinite(high) || low >= high) return null;
    const least = axis === 1 ? 0 : -AIM_REACH_CM;
    const most = axis === 1 ? AIM_HEIGHT_MAX_CM : AIM_REACH_CM;
    const lowCm = faceCm(map.bounds.min[axis] ?? Number.NaN);
    const highCm = faceCm(map.bounds.max[axis] ?? Number.NaN);
    if (!(lowCm >= least && highCm <= most)) return null;
    box[axis] = lowCm;
    box[3 + axis] = highCm;
  }
  // The rank by id: by code units, which is the simulation's rank by bytes for the ASCII ids the loader takes.
  const order = map.shapes.map((_, place) => place);
  for (const shape of map.shapes) if (!/^[\x00-\x7f]*$/.test(shape.id)) return null;
  order.sort((a, b) => {
    const first = map.shapes[a]?.id ?? "";
    const second = map.shapes[b]?.id ?? "";
    return first < second ? -1 : first > second ? 1 : 0;
  });
  const world = castWorldOf(count, narrow(map.bounds.min[1]), box);
  for (let index = 0; index < count; index += 1) {
    const shape = map.shapes[order[index] ?? 0];
    if (shape === undefined) return null;
    world.ids[index] = shape.id;
    for (let axis = 0; axis < 3; axis += 1) {
      const low = narrow(shape.min[axis] ?? Number.NaN);
      const high = narrow(shape.max[axis] ?? Number.NaN);
      if (!Number.isFinite(low) || !Number.isFinite(high) || low >= high) return null;
      world.min[3 * index + axis] = low;
      world.max[3 * index + axis] = high;
    }
    if (shape.type === "box") world.form[index] = FORM_BOX;
    else if (shape.rises_toward === "+x") world.form[index] = RAMP_PLUS_X;
    else if (shape.rises_toward === "-x") world.form[index] = RAMP_MINUS_X;
    else if (shape.rises_toward === "+z") world.form[index] = RAMP_PLUS_Z;
    else world.form[index] = RAMP_MINUS_Z;
  }
  return world;
}
