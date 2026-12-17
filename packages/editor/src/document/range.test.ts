// The shooting range (E5; range.ts), held against the build's own movement table (content/movement/soldier.json, read by
// the tool's own pick, as gym.test.ts reads it, never typed here): it opens as a level in the game's own form and saves
// to its own bytes; each entry within the tool's rules and caps; every rise of the stairs under the table's snap-down
// and under its step-up with the allowance, the treads meeting each other and the platform's top; the low cover under
// the gun's height and the tall cover over the body's; the window's opening empty, from under the gun's height to over
// his eye height; every solid on the floor but the shelves and the window's top, the shelves side by side; each target
// standing on a top with his body's circle clear of every taller shape; the spawns' order; the lanes' distances. And the
// review's gaps closed (E5's fix pass): the guide wall and the parapet; the walls behind the raised targets, to body height
// and where the camera's line past each body meets them; a target behind each cover and the window; the shelves apart in
// plan; the window's target seen over its wall and shot through its opening; the lanes in grass.
import { readFileSync } from "node:fs";
import type { Movement, Shape, Spawn } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import { openHistory } from "./history.ts";
import { type LevelView, saveLevel } from "./level.ts";
import { firstSpawn, surfaceAt } from "./play-copy.ts";
import { RANGE_ID, RANGE_START, RANGE_STAIRS, RANGE_TARGETS, RANGE_WINDOW, RANGE_WORDS, rangeText } from "./range.ts";
import { boundsProblem, MAX_REGIONS, MAX_SHAPES, MAX_SPAWNS, regionProblem, shapeProblem, spawnProblem } from "./rules.ts";
import { tableOf } from "./table.ts";

const TABLE = readFileSync(new URL("../../../../content/movement/soldier.json", import.meta.url), "utf8");

/** His eye height, 1.65 m: his walk results of 29 November, item 6, as EDITOR_V2.md section 8 cites them (no table holds it). */
const EYE_HEIGHT_M = 1.65;

/** The real table, by the tool's own pick and the game's own reading, or a failed test. */
function realTable(): Movement {
  const read = tableOf(new Map([["movement/soldier.json", TABLE]]));
  if (!read.ok) throw new Error(read.problem);
  return read.value;
}

/** The range as the page opens it, or a failed test. */
function opened(): LevelView {
  const history = openHistory(rangeText());
  if (!history.ok) throw new Error(history.problem);
  expect(history.rewritten).toBe(false);
  return history.history.level;
}

const shapeOf = (level: LevelView, id: string): Shape => {
  const found = level.shapes.find((shape) => shape.id === id);
  if (found === undefined) throw new Error(`no shape ${id}`);
  return found;
};

/** Whether two boxes share a volume (touching faces share none). */
const overlap = (a: Shape, b: Shape): boolean => [0, 1, 2].every((axis) => (a.min[axis] ?? 0) < (b.max[axis] ?? 0) && (b.min[axis] ?? 0) < (a.max[axis] ?? 0));

/** How far a point on x, z lies from a shape's footprint (0 inside it). */
const reachOf = (shape: Shape, x: number, z: number): number => Math.hypot(Math.max(shape.min[0] - x, 0, x - shape.max[0]), Math.max(shape.min[2] - z, 0, z - shape.max[2]));

/** The treads, the lowest first. */
const treadsOf = (level: LevelView): Shape[] => Array.from({ length: RANGE_STAIRS.rises }, (_, index) => shapeOf(level, `range_stairs_${String(index + 1).padStart(2, "0")}`));

describe("the shooting range", () => {
  test("opens as a level in the game's own form, saves to its own bytes, and keeps within the tool's rules and caps", () => {
    const level = opened();
    expect(level.id).toBe(RANGE_ID);
    expect(saveLevel(level)).toBe(rangeText());
    expect(boundsProblem(level.bounds)).toBeNull();
    for (const spawn of level.spawns) expect(spawnProblem(spawn, level.bounds), spawn.id).toBeNull();
    for (const shape of level.shapes) expect(shapeProblem(shape, level.bounds), shape.id).toBeNull();
    for (const region of level.regions) expect(regionProblem(region, level.bounds), region.id).toBeNull();
    expect([level.spawns.length, level.shapes.length, level.regions.length]).toEqual([14, 42, 3]);
    expect(level.spawns.length).toBeLessThanOrEqual(MAX_SPAWNS);
    expect(level.shapes.length).toBeLessThanOrEqual(MAX_SHAPES);
    expect(level.regions.length).toBeLessThanOrEqual(MAX_REGIONS);
    for (const list of [level.spawns, level.shapes, level.regions]) expect(new Set(list.map(({ id }) => id)).size).toBe(list.length);
  });

  test("the stairs: each rise under the table's snap-down and under its step-up with the allowance; the treads meet each other and the platform's top", () => {
    const [table, level] = [realTable(), opened()];
    const treads = treadsOf(level);
    const platform = shapeOf(level, "range_high_platform");
    let below = level.bounds.min[1];
    for (const [index, tread] of treads.entries()) {
      const rise = tread.max[1] - below;
      expect(rise, tread.id).toBeLessThan(table.snap_down_m);
      expect(rise, tread.id).toBeLessThanOrEqual(table.step_up_m + table.step_allowance_m);
      expect(rise, tread.id).toBeCloseTo(RANGE_STAIRS.riseMm / 1000, 9);
      below = tread.max[1];
      // Each tread meets the next up the stairs, along -x, over the same width.
      const next = treads[index + 1] ?? platform;
      expect(next.max[0], tread.id).toBe(tread.min[0]);
      expect([tread.min[2], tread.max[2]]).toEqual([RANGE_STAIRS.fromZ, RANGE_STAIRS.toZ]);
    }
    expect(treads.at(-1)?.max[1]).toBe(platform.max[1]);
    expect(platform.max[1]).toBe(4);
    // The wall along the stairs' -z side stands over the highest tread.
    const guide = shapeOf(level, "range_stairs_guide");
    expect(guide.max[2]).toBe(RANGE_STAIRS.fromZ);
    expect(guide.max[1]).toBeGreaterThan(platform.max[1]);
  });

  test("the cover walls under the gun and over the body; the window's opening empty, from under the gun's height to over his eyes", () => {
    const [table, level] = [realTable(), opened()];
    for (const id of ["range_cover_start_low", "range_cover_mid_low"]) expect(shapeOf(level, id).max[1], id).toBeLessThan(table.gun_height_m);
    for (const id of ["range_cover_start_tall", "range_cover_mid_tall"]) expect(shapeOf(level, id).max[1], id).toBeGreaterThan(table.body_height_m);
    expect(RANGE_WINDOW.sill).toBeLessThan(table.gun_height_m);
    expect(RANGE_WINDOW.top).toBeGreaterThan(EYE_HEIGHT_M);
    expect(shapeOf(level, "range_window_sill").max[1]).toBe(RANGE_WINDOW.sill);
    expect(shapeOf(level, "range_window_top").min[1]).toBe(RANGE_WINDOW.top);
    const wall = shapeOf(level, "range_window_left");
    const opening: Shape = { id: "opening", type: "box", min: [wall.min[0], RANGE_WINDOW.sill, RANGE_WINDOW.fromZ], max: [wall.max[0], RANGE_WINDOW.top, RANGE_WINDOW.toZ] };
    expect(level.shapes.filter((shape) => overlap(shape, opening)).map(({ id }) => id)).toEqual([]);
    expect(RANGE_WINDOW.toZ - RANGE_WINDOW.fromZ).toBeCloseTo(1.2, 9);
  });

  test("every solid stands on the floor but the four shelves and the window's top, and the shelves lie side by side", () => {
    const level = opened();
    const floating = ["range_ledge_1m", "range_ledge_2m", "range_ledge_3m", "range_ledge_4_5m", "range_window_top"];
    for (const shape of level.shapes) expect(shape.min[1] === level.bounds.min[1], shape.id).toBe(!floating.includes(shape.id));
    const shelves = floating.slice(0, 4).map((id) => shapeOf(level, id));
    for (const [index, shelf] of shelves.entries()) {
      expect(shelf.max[1] - shelf.min[1], shelf.id).toBeCloseTo(0.3, 9);
      for (const other of shelves.slice(index + 1)) expect(overlap(shelf, other), `${shelf.id} ${other.id}`).toBe(false);
      for (const other of level.shapes) if (other !== shelf) expect(overlap(shelf, other), `${shelf.id} ${other.id}`).toBe(false);
    }
    expect(shelves.map((shelf) => shelf.max[1])).toEqual([1, 2, 3, 4.5]);
  });

  test("his start and each target stand on a top, his body's circle clear of every taller shape, headroom over it, its height the surface under it", () => {
    const [table, level] = [realTable(), opened()];
    const radius = table.body_radius_m;
    for (const target of [RANGE_START, ...RANGE_TARGETS]) {
      const [x, y, z] = target.at;
      expect(y, target.id).toBe(surfaceAt(level, x, z));
      // The top he stands on: the floor, or a shape whose top is his height and whose footprint holds his point.
      if (y !== level.bounds.min[1]) expect(level.shapes.some((shape) => shape.max[1] === y && reachOf(shape, x, z) === 0), target.id).toBe(true);
      for (const shape of level.shapes) {
        const inHisSpan = shape.max[1] > y && shape.min[1] < y + table.body_height_m;
        if (inHisSpan) expect(reachOf(shape, x, z), `${target.id} against ${shape.id}`).toBeGreaterThan(radius);
      }
    }
  });

  test("his start first by the game's byte order, the high ground's target next, every target after; the lane targets 10, 20, 30 and 45 m out", () => {
    const level = opened();
    // Every id is ASCII, so comparing its code units compares its bytes, as soldiers.rs ranks them.
    for (const { id } of level.spawns) expect(/^[\x20-\x7e]+$/.test(id), id).toBe(true);
    const byBytes = [...level.spawns].sort((a: Spawn, b: Spawn) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    expect(byBytes.map(({ id }) => id)).toEqual([RANGE_START.id, ...RANGE_TARGETS.map(({ id }) => id)]);
    expect(byBytes[0]).toEqual({ id: "range_00_start", at: [14, 0, 0], facing_deg: 270 });
    expect(byBytes[1]?.id).toBe("target_01_high_open");
    // Every target holds a dummy in a match with the map's targets: each id begins `target_`, his start's does not.
    expect([RANGE_TARGETS.every(({ id }) => id.startsWith("target_")), RANGE_START.id.startsWith("target_")]).toEqual([true, false]);
    expect(byBytes[1]?.at[1]).toBe(4);
    const [sx, , sz] = RANGE_START.at;
    const lanes = RANGE_TARGETS.filter(({ id }) => id.includes("_lane_")).map(({ at: [x, , z] }) => Math.hypot(x - sx, z - sz));
    expect(lanes).toEqual([10, 20, 30, 45]);
  });

  test("the guide wall runs the stairs' whole length on their -z side, and the parapet stands 1 m over the platform's top (TE-E5-4)", () => {
    const level = opened();
    const guide = shapeOf(level, "range_stairs_guide");
    const [lowest, highest] = [treadsOf(level)[0], treadsOf(level).at(-1)];
    if (lowest === undefined || highest === undefined) throw new Error("no treads");
    expect(guide.max[2]).toBe(RANGE_STAIRS.fromZ);
    expect(guide.max[0]).toBeGreaterThanOrEqual(lowest.max[0]);
    expect(guide.min[0]).toBeLessThanOrEqual(highest.max[0]);
    expect(shapeOf(level, "range_high_parapet").max[1] - shapeOf(level, "range_high_platform").max[1]).toBeCloseTo(1, 9);
  });

  test("a wall to body height right behind each high-ground and shelf target, and the camera's line past each side of its body meets it (condition 7; TE-E5-1)", () => {
    const [table, level] = [realTable(), opened()];
    const [body, radius] = [table.body_height_m, table.body_radius_m];
    const camera = JSON.parse(readFileSync(new URL("../../../../content/camera/follow.json", import.meta.url), "utf8")) as { turn_deg: number };
    // The default camera's forward on the ground (move.ts: W is away from the camera): (-sin, -cos) of its turn.
    const yaw = (camera.turn_deg * Math.PI) / 180;
    const [fx, fz] = [-Math.sin(yaw), -Math.cos(yaw)];
    const raised = RANGE_TARGETS.filter(({ at }) => at[1] > level.bounds.min[1]);
    expect(raised.map(({ id }) => id)).toEqual(["target_01_high_open", "target_02_high_parapet", "target_03_ledge_1m", "target_04_ledge_2m", "target_05_ledge_3m", "target_06_ledge_4_5m"]);
    for (const target of raised) {
      const [x, y, z] = target.at;
      // Behind along -x, within 2 m, across his whole circle and up to his head.
      const behind = level.shapes.filter((shape) => shape.max[0] <= x - radius && x - shape.max[0] <= 2 && shape.min[2] <= z - radius && shape.max[2] >= z + radius && shape.min[1] <= y && shape.max[1] >= y + body);
      expect(behind.map(({ id }) => id), target.id).not.toEqual([]);
      // Along the camera's forward from his middle and from each side of his circle, in 1 cm steps up to 3 m: the first
      // box taller than his feet stands to his head, at least 0.25 m inside its ends across.
      for (const side of [-1, 0, 1]) {
        const [ox, oz] = [x - side * radius * fz, z + side * radius * fx];
        let met: { shape: Shape; inside: number } | null = null;
        for (let step = 1; step <= 300 && met === null; step += 1) {
          const [px, pz] = [ox + (fx * step) / 100, oz + (fz * step) / 100];
          const shape = level.shapes.find((each) => px >= each.min[0] && px <= each.max[0] && pz >= each.min[2] && pz <= each.max[2] && each.max[1] > y + 0.01);
          if (shape !== undefined) met = { shape, inside: Math.min(pz - shape.min[2], shape.max[2] - pz) };
        }
        expect(met !== null && met.shape.min[1] <= y && met.shape.max[1] >= y + body, `${target.id}, side ${side}`).toBe(true);
        expect(met?.inside ?? 0, `${target.id}, side ${side}`).toBeGreaterThan(0.25);
      }
    }
  });

  test("a target behind each mid-field cover wall and behind the window, from his start; the four shelves apart in plan (TE-E5-2, TE-E5-3)", () => {
    const level = opened();
    const targetOf = (id: string): Spawn => {
      const found = RANGE_TARGETS.find((spawn) => spawn.id === id);
      if (found === undefined) throw new Error(`no target ${id}`);
      return found;
    };
    const behind = (spawnId: string, wallId: string, fromZ: number, toZ: number): void => {
      const [x, , z] = targetOf(spawnId).at;
      const wall = shapeOf(level, wallId);
      expect([x < wall.min[0], z >= fromZ && z <= toZ, RANGE_START.at[0] > wall.max[0]], `${spawnId} behind ${wallId}`).toEqual([true, true, true]);
    };
    const [low, tall] = [shapeOf(level, "range_cover_mid_low"), shapeOf(level, "range_cover_mid_tall")];
    behind("target_11_cover_low", "range_cover_mid_low", low.min[2], low.max[2]);
    behind("target_12_cover_tall", "range_cover_mid_tall", tall.min[2], tall.max[2]);
    behind("target_13_window", "range_window_left", RANGE_WINDOW.fromZ, RANGE_WINDOW.toZ);
    const shelves = ["range_ledge_1m", "range_ledge_2m", "range_ledge_3m", "range_ledge_4_5m"].map((id) => shapeOf(level, id));
    for (const [index, shelf] of shelves.entries()) {
      for (const other of shelves.slice(index + 1)) {
        const apart = shelf.max[0] <= other.min[0] || other.max[0] <= shelf.min[0] || shelf.max[2] <= other.min[2] || other.max[2] <= shelf.min[2];
        expect(apart, `${shelf.id} ${other.id}`).toBe(true);
      }
    }
  });

  test("the window's target stands where the default camera sees him over the wall, and a shot at gun height through the opening reaches his middle (AD-E5-2)", () => {
    const [table, level] = [realTable(), opened()];
    const wall = shapeOf(level, "range_window_left");
    const target = RANGE_TARGETS.find(({ id }) => id === "target_13_window");
    if (target === undefined) throw new Error("no window target");
    const [tx, ty] = target.at;
    // A 3 m wall hides about 4.5 m of floor behind it from the default camera, measured across the wall (the
    // art-director's review of E5): at 6 m and more his whole body shows over it.
    expect(wall.min[0] - tx).toBeGreaterThanOrEqual(6);
    // From 4 m and 6 m in front of the wall, his gun's height to the target's middle crosses both faces in the opening.
    const middle = ty + table.body_height_m / 2;
    for (const out of [4, 6]) {
      const gun: readonly [number, number] = [wall.max[0] + out, table.gun_height_m];
      for (const face of [wall.max[0], wall.min[0]]) {
        const height = gun[1] + ((middle - gun[1]) * (gun[0] - face)) / (gun[0] - tx);
        expect(height > RANGE_WINDOW.sill && height < RANGE_WINDOW.top, `from ${out} m out, at x ${face}: ${height}`).toBe(true);
      }
    }
  });

  test("the lanes are grass, which the game draws well off the bare ground, where street is near unseen (AD-E5-1); his start is the tool's own first spawn", () => {
    const level = opened();
    expect(level.regions.map(({ id, kind }) => `${id} ${kind}`)).toEqual(["range_lane_a grass", "range_lane_b grass", "range_lane_c grass"]);
    expect(firstSpawn(level)?.id).toBe(RANGE_START.id);
  });

  test("the status line names the parts the level holds", () => {
    expect(RANGE_WORDS).toBe(
      "The shooting range is open: lanes with targets at 10, 20, 30 and 45 m, high ground 4 m up by stairs, shelves at 1, 2, 3 and 4.5 m, cover walls and a window.",
    );
    expect(opened().spawns).toHaveLength(14);
  });
});
