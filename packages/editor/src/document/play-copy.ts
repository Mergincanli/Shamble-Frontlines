// The level's play copy (EDITOR_V2.md section 8, E1; E3's Play hands it to the game's start): the game's own content
// bundle, the one the tool's page is built with, with the level put in as the map a local match is played on. The
// bundle is read by the page's own readBundle and written back by the game's own canonical writer, both through the
// tool's doors, its files in path order and every other file as it came, byte for byte; what the copy holds is the
// game's loader's to judge, in the players' own WebAssembly (packages/e2e/tests/editor/verdict.spec.ts). The level is
// saved under the local map's id, so the copy plays it whatever id it has in the tool. And E3's "Play from here"
// (LEVEL-A10, his own right-click menu): the level with its first spawn, by the game's order, moved to the point he
// picked and stood on the top there, its id and facing kept; no new id and no new entry, so it holds at 16 spawns and
// with any ids (plan-e3 section 2, "The spawn rule").
import { canonicalOf } from "@shamble/client/canonical-text";
import { BUNDLE_FORMAT, BUNDLE_VERSION, LOCAL_MAP, type Outcome, readBundle, type Shape, type Spawn } from "@shamble/client/map";
import { type LevelView, saveLevel } from "./level.ts";
import { CORNER_PER_METRE, metresOfMillimetres } from "./rules.ts";

/** Where a bundle holds the map a local match is played on. */
export const PLAY_PATH = `maps/${LOCAL_MAP}.json`;

/** Why "Play from here" takes no point: one fixed sentence, naming no value (rules.ts's way). */
export const NOT_HERE = "Play from here needs a point inside the level's bounds.";

/**
 * The spawn a match starts at: the one whose id is least by code unit, which for the id rule's ASCII ids (rules.ts,
 * `isId`) is the game's order by byte (soldiers.rs, `spawn_points`: "street_10" before "street_2"), never the list's
 * own order. Null for a level with no spawn, which only an opened level can be (the rules keep one, MIN_SPAWNS).
 */
export function firstSpawn(level: LevelView): Spawn | null {
  let first: Spawn | null = null;
  for (const spawn of level.spawns) if (first === null || spawn.id < first.id) first = spawn;
  return first;
}

/**
 * A shape's height at x, z held into its footprint, as the game reads it (body.rs, `height_at`): a box's top; on a
 * ramp, its slope's height along its rise. A ramp of no length along its rise, which the game's loader refuses
 * (map.rs: a thin shape) and only an opened level holds, gives its top, so the copy holds a number and the loader's
 * sentence names the ramp.
 */
function heightAt(shape: Shape, x: number, z: number): number {
  if (shape.type === "box") return shape.max[1];
  const axis = shape.rises_toward === "+x" || shape.rises_toward === "-x" ? 0 : 2;
  const along = Math.min(shape.max[axis], Math.max(shape.min[axis], axis === 0 ? x : z));
  const length = shape.max[axis] - shape.min[axis];
  if (!(length > 0)) return shape.max[1];
  const share = shape.rises_toward === "+x" || shape.rises_toward === "+z" ? (along - shape.min[axis]) / length : (shape.max[axis] - along) / length;
  return shape.min[1] + (shape.max[1] - shape.min[1]) * share;
}

/**
 * The top a soldier stands on at x, z: the highest height there of the shapes whose footprint holds the point, edges
 * included (map.rs's `check_inside`), each as the game reads it; with none, the bounds' floor, the game's ground
 * (body.rs, `Near`'s floor). So he never starts inside a box. Rounded up to the millimetre, so his feet are never below
 * it, with a thousandth of a millimetre of give, so float noise over an exact millimetre adds none; never past the
 * shape's own top, which lies on the millimetres. A higher face his circle reaches nearby is the game's to settle on
 * its first tick, as for any spawn (body.rs, `standing_height`).
 */
export function surfaceAt(level: LevelView, x: number, z: number): number {
  let top = level.bounds.min[1];
  for (const shape of level.shapes) {
    if (x >= shape.min[0] && x <= shape.max[0] && z >= shape.min[2] && z <= shape.max[2]) top = Math.max(top, heightAt(shape, x, z));
  }
  return metresOfMillimetres(Math.ceil(top * CORNER_PER_METRE - 1e-3));
}

/**
 * "Play from here" at x, z: the point held to the millimetre; outside the bounds on x or z, refused with NOT_HERE;
 * else the level with its first spawn standing at the point on `surfaceAt`, nothing else touched, and the level handed
 * in never written. A level with no spawn goes as it is, for the game's start to say why it will not play.
 */
export function playFrom(level: LevelView, x: number, z: number): Outcome<LevelView> {
  const [px, pz] = [metresOfMillimetres(Math.round(x * CORNER_PER_METRE)), metresOfMillimetres(Math.round(z * CORNER_PER_METRE))];
  const { min, max } = level.bounds;
  if (!(px >= min[0] && px <= max[0] && pz >= min[2] && pz <= max[2])) return { ok: false, problem: NOT_HERE };
  const first = firstSpawn(level);
  if (first === null) return { ok: true, value: level };
  const at: Spawn["at"] = [px, surfaceAt(level, px, pz), pz];
  Object.freeze(at);
  const moved = Object.freeze({ ...first, at });
  return { ok: true, value: { ...level, spawns: level.spawns.map((spawn) => (spawn === first ? moved : spawn)) } };
}

/**
 * The play copy of `level` in the bundle `built`: its files as the page's readBundle reads them, the level saved under
 * LOCAL_MAP at PLAY_PATH (in place of the map there, or added), the paths in order by code unit, which is the loader's
 * order by byte for the paths it takes (a kind's folder and an id: ASCII). A bundle that does not read is said in
 * readBundle's own words, and nothing is made.
 */
export function playCopy(built: Uint8Array, level: LevelView): Outcome<string> {
  const read = readBundle(built);
  if (!read.ok) return read;
  const files = new Map(read.value);
  files.set(PLAY_PATH, saveLevel({ ...level, id: LOCAL_MAP }));
  const inOrder = [...files].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return { ok: true, value: canonicalOf({ files: inOrder.map(([path, text]) => ({ path, text })), format: BUNDLE_FORMAT, version: BUNDLE_VERSION }) };
}
