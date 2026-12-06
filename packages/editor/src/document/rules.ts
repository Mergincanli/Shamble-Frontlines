// The rules the level tool keeps as it edits (EDITOR_V2.md section 8, E1): the game's loader's own map rules, copied
// as a convenience, so that an edit that would break one is refused before it is made. The game's own start stays the
// judge: the collision tree's depth (`crates/sim/src/collision.rs:38-42`) is the one refusal these rules do not hold.
// This is the tool's one file of copied map rules (his Advisor's MAP-V2-TIES (a)): the pull request that changes an
// item below changes this file too, and `rules.test.ts` ties each item to its source, so that pull request's own CI
// stays red until it does. Mirrored, from crates/content/src/:
// - map.rs: MAX_SPAWNS, MIN_SPAWNS, MAX_SHAPES, MAX_REGIONS, AIM_REACH_CM, AIM_HEIGHT_MAX_CM, BOUNDS_GRID, CORNER_GRID,
//   FACING's range, `on_grid`, and `check`'s rules: each corner on its grid, at least 1 cm thick, inside the bounds (a
//   region on the ground's x and z), the bounds inside the aim's reach, at least one spawn, an id once in its list;
// - json.rs: MAX_NAME_BYTES and `is_id`; bundle.rs: MAX_FILE_BYTES.
// And the reading of a command's value: the page's own readMap (through the door) on a map of that one entry, so its
// key sets are readMap's (`packages/client/src/app/content.ts:275-321`); the copy it builds is settled and frozen.
import { type Bounds, LOCAL_MAP, MAP_FORMAT, MAP_VERSION, type MapDocument, readMap, type Region, type Shape, type Spawn } from "@shamble/client/map";

/** The most entries each list may hold, and the fewest spawns (map.rs). */
export const MAX_SPAWNS = 16;
export const MIN_SPAWNS = 1;
export const MAX_SHAPES = 512;
export const MAX_REGIONS = 64;
/** The aim's reach on x and z, either way, and its height above y 0, in centimetres (map.rs). */
export const AIM_REACH_CM = 32_767;
export const AIM_HEIGHT_MAX_CM = 65_535;
/** The two grids, their steps a metre and the least thickness in those steps, 1 cm on both (map.rs). */
export const CORNER_PER_METRE = 1_000;
export const THINNEST_MM = 10;
export const BOUNDS_PER_METRE = 100;
export const THINNEST_CM = 1;
/** A spawn faces from 0 up to, not including, 360 degrees (map.rs, FACING). */
export const FACING_FROM_DEG = 0;
export const FACING_UP_TO_DEG = 360;
/** The longest id (json.rs, MAX_NAME_BYTES), and the most bytes a map file's text may have (bundle.rs, MAX_FILE_BYTES). */
export const MAX_ID_BYTES = 64;
export const MAX_LEVEL_BYTES = 1_048_576;

/** A level's lists, in the file's order. */
export type ListName = "spawns" | "shapes" | "regions";

// Each refusal is one fixed sentence in the tool's words; none names a value or an id.
export const BAD_ID = `An id is 1 to ${MAX_ID_BYTES} lower-case letters, digits, - and _, starts with a letter or a digit, and is no name Windows keeps for a device (con, prn, aux, nul, com0 to com9, lpt0 to lpt9).`;
export const ID_TAKEN = "Another entry of this list has that id already: an id stands once in its list.";
export const OFF_GRID = "Every corner of a shape or a region, and every spawn's point, lies on whole millimetres.";
export const BOUNDS_OFF_GRID = "The level's bounds lie on whole centimetres.";
export const TOO_THIN = `A shape, a region and the level's bounds are each at least ${THINNEST_CM} cm thick on every axis they have.`;
export const OUTSIDE = "A spawn and a shape lie inside the level's bounds.";
export const OUTSIDE_GROUND = "A region lies on the level's ground: inside the bounds on x and z.";
export const BEYOND_AIM = `The level's bounds lie inside the aim's reach: x and z within ${AIM_REACH_CM / 100} m either way, y from 0 up to ${AIM_HEIGHT_MAX_CM / 100} m.`;
export const BAD_FACING = `A spawn faces from ${FACING_FROM_DEG} up to, not including, ${FACING_UP_TO_DEG} degrees.`;
export const LAST_SPAWN = `A level keeps at least ${MIN_SPAWNS} spawn, so its last one stays.`;
export const PUSHED_OUT = "The new bounds would leave outside something that lies inside them now.";
export const NOT_BOUNDS = "Those are not bounds as a level holds them.";
export const TOO_MANY: Readonly<Record<ListName, string>> = {
  spawns: `A level holds at most ${MAX_SPAWNS} spawns.`,
  shapes: `A level holds at most ${MAX_SHAPES} shapes.`,
  regions: `A level holds at most ${MAX_REGIONS} regions.`,
};
export const NOT_AN_ENTRY: Readonly<Record<ListName, string>> = {
  spawns: "That is not a spawn as a level holds one.",
  shapes: "That is not a box or a ramp as a level holds one.",
  regions: "That is not a region as a level holds one.",
};

const ID_GRAMMAR = /^[a-z0-9][a-z0-9_-]*$/;
const DEVICE_NAME = /^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])$/;

/** Whether `id` is an id (json.rs, `is_id`): its grammar, at most 64 bytes (the grammar is ASCII), no device's name. */
export function isId(id: string): boolean {
  return ID_GRAMMAR.test(id) && id.length <= MAX_ID_BYTES && !DEVICE_NAME.test(id);
}

/**
 * A coordinate's count of steps on a grid of `perMetre` steps a metre, or null when it lies between two steps (map.rs,
 * `on_grid`): the count, rounded with a half away from zero as Rust's `round` takes it, must give the same double back.
 */
export function onGrid(value: number, perMetre: number): number | null {
  const scaled = value * perMetre;
  const steps = Math.sign(scaled) * Math.round(Math.abs(scaled));
  return steps / perMetre === value ? steps : null;
}

/** Whole millimetres or centimetres as metres: the loader's own division, so on its grid by construction; never -0. */
export const metresOfMillimetres = (millimetres: number): number => (millimetres === 0 ? 0 : millimetres / CORNER_PER_METRE);
export const metresOfCentimetres = (centimetres: number): number => (centimetres === 0 ? 0 : centimetres / BOUNDS_PER_METRE);

/** Numbers turned from a minus zero to 0 (one position; the game's writer refuses -0), then frozen. */
function settleNumbers(numbers: number[]): void {
  for (let at = 0; at < numbers.length; at += 1) if (numbers[at] === 0) numbers[at] = 0;
  Object.freeze(numbers);
}

/**
 * A level the page's readMap built, made safe to hold: every minus zero turned to 0 and each entry and the bounds
 * frozen, so that nothing holding one can change it in place. The lists and the level itself stay the commands' to
 * change. Returns the same level.
 */
export function settle(level: MapDocument): MapDocument {
  settleNumbers(level.bounds.min);
  settleNumbers(level.bounds.max);
  Object.freeze(level.bounds);
  for (const spawn of level.spawns) {
    settleNumbers(spawn.at);
    if (spawn.facing_deg === 0) spawn.facing_deg = 0;
    Object.freeze(spawn);
  }
  for (const entry of [...level.shapes, ...level.regions]) {
    settleNumbers(entry.min);
    settleNumbers(entry.max);
    Object.freeze(entry);
  }
  return level;
}

/** Bounds of the right shape for a map of one entry: readMap judges shape, never a rule, so they hold any entry. */
const ANY_BOUNDS = { min: [0, 0, 0], max: [0, 0, 0] };

/** The page's own readMap on a map of `value` alone in `list` (or of no entry, on `bounds`): a settled copy, or null. */
function readAlone(bounds: unknown, list: ListName | null, value: unknown): MapDocument | null {
  const lists: Record<ListName, unknown[]> = { spawns: [], shapes: [], regions: [] };
  if (list !== null) lists[list].push(value);
  const read = readMap({ format: MAP_FORMAT, version: MAP_VERSION, id: LOCAL_MAP, bounds, spawns: lists.spawns, shapes: lists.shapes, regions: lists.regions });
  return read.ok ? settle(read.value) : null;
}

/** A command's value as a fresh, frozen copy, read as the page reads a map's entry, or null when it is not one. */
export const readSpawn = (value: unknown): Spawn | null => readAlone(ANY_BOUNDS, "spawns", value)?.spawns[0] ?? null;
export const readShape = (value: unknown): Shape | null => readAlone(ANY_BOUNDS, "shapes", value)?.shapes[0] ?? null;
export const readRegion = (value: unknown): Region | null => readAlone(ANY_BOUNDS, "regions", value)?.regions[0] ?? null;
export const readBounds = (value: unknown): Bounds | null => readAlone(value, null, null)?.bounds ?? null;

/** Whether each axis of `point` lies from `low` to `high`, both edges inside (map.rs, `check_inside`). */
function within(point: readonly number[], low: readonly number[], high: readonly number[]): boolean {
  return point.every((value, axis) => value >= (low[axis] ?? Number.NaN) && value <= (high[axis] ?? Number.NaN));
}

/** Why a box on a grid breaks a rule on one of its axes, or null (map.rs, `check_box`). */
function boxProblem(min: readonly number[], max: readonly number[], perMetre: number, thinnest: number, offGrid: string): string | null {
  for (let axis = 0; axis < min.length; axis += 1) {
    const low = onGrid(min[axis] ?? Number.NaN, perMetre);
    const high = onGrid(max[axis] ?? Number.NaN, perMetre);
    if (low === null || high === null) return offGrid;
    if (high - low < thinnest) return TOO_THIN;
  }
  return null;
}

/** Whether an entry lies inside the bounds: a spawn's point and a shape's corners on all three axes, a region's on x and z. */
export const spawnInside = (spawn: Spawn, bounds: Bounds): boolean => within(spawn.at, bounds.min, bounds.max);
export const shapeInside = (shape: Shape, bounds: Bounds): boolean => within(shape.min, bounds.min, bounds.max) && within(shape.max, bounds.min, bounds.max);
export function regionInside(region: Region, bounds: Bounds): boolean {
  const [minX, , minZ] = bounds.min;
  const [maxX, , maxZ] = bounds.max;
  return within(region.min, [minX, minZ], [maxX, maxZ]) && within(region.max, [minX, minZ], [maxX, maxZ]);
}

/** Why the bounds break a rule, or null: on whole centimetres, at least 1 cm thick, inside the aim's reach. */
export function boundsProblem(bounds: Bounds): string | null {
  const box = boxProblem(bounds.min, bounds.max, BOUNDS_PER_METRE, THINNEST_CM, BOUNDS_OFF_GRID);
  if (box !== null) return box;
  // In whole centimetres, as the loader counts the reach: the bounds are on that grid by the rule before.
  const cm = (value: number): number => onGrid(value, BOUNDS_PER_METRE) ?? Number.NaN;
  const [minX, minY, minZ] = bounds.min;
  const [maxX, maxY, maxZ] = bounds.max;
  const x = cm(minX) >= -AIM_REACH_CM && cm(maxX) <= AIM_REACH_CM;
  const z = cm(minZ) >= -AIM_REACH_CM && cm(maxZ) <= AIM_REACH_CM;
  return x && z && cm(minY) >= 0 && cm(maxY) <= AIM_HEIGHT_MAX_CM ? null : BEYOND_AIM;
}

/** Why a spawn breaks a rule, or null: its id, its point on whole millimetres and inside the bounds, its facing. */
export function spawnProblem(spawn: Spawn, bounds: Bounds): string | null {
  if (!isId(spawn.id)) return BAD_ID;
  if (spawn.at.some((value) => onGrid(value, CORNER_PER_METRE) === null)) return OFF_GRID;
  if (!spawnInside(spawn, bounds)) return OUTSIDE;
  return spawn.facing_deg >= FACING_FROM_DEG && spawn.facing_deg < FACING_UP_TO_DEG ? null : BAD_FACING;
}

/** Why a box or a ramp breaks a rule, or null: its id, its corners on whole millimetres, 1 cm thick, inside the bounds. */
export function shapeProblem(shape: Shape, bounds: Bounds): string | null {
  if (!isId(shape.id)) return BAD_ID;
  return boxProblem(shape.min, shape.max, CORNER_PER_METRE, THINNEST_MM, OFF_GRID) ?? (shapeInside(shape, bounds) ? null : OUTSIDE);
}

/** Why a region breaks a rule, or null: its id, its corners on whole millimetres, 1 cm thick, on the ground. */
export function regionProblem(region: Region, bounds: Bounds): string | null {
  if (!isId(region.id)) return BAD_ID;
  return boxProblem(region.min, region.max, CORNER_PER_METRE, THINNEST_MM, OFF_GRID) ?? (regionInside(region, bounds) ? null : OUTSIDE_GROUND);
}
