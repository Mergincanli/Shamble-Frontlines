// The shooting range (E5; range.ts), held against the build's own movement table (content/movement/soldier.json, read by
// the tool's own pick, as gym.test.ts reads it, never typed here): it opens as a level in the game's own form and saves
// to its own bytes; each entry within the tool's rules and caps; every rise of the stairs under the table's snap-down
// and under its step-up with the allowance, the treads meeting each other and the platform's top; the low cover under
// the gun's height and the tall cover over the body's; the window's opening empty, from under the gun's height to over
// his eye height; every solid on the floor but the shelves and the window's top, the shelves side by side; each target
// standing on a top with his body's circle clear of every taller shape; the spawns' order; the lanes' distances.
import { readFileSync } from "node:fs";
import type { Movement, Shape, Spawn } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import { openHistory } from "./history.ts";
import { type LevelView, saveLevel } from "./level.ts";
import { surfaceAt } from "./play-copy.ts";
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
    expect(byBytes[1]?.id).toBe("range_01_high_open");
    expect(byBytes[1]?.at[1]).toBe(4);
    const [sx, , sz] = RANGE_START.at;
    const lanes = RANGE_TARGETS.filter(({ id }) => id.includes("_lane_")).map(({ at: [x, , z] }) => Math.hypot(x - sx, z - sz));
    expect(lanes).toEqual([10, 20, 30, 45]);
  });

  test("the status line names the parts the level holds", () => {
    expect(RANGE_WORDS).toBe(
      "The shooting range is open: three lanes, targets at 10, 20, 30 and 45 m; high ground 4 m up by stairs; shelves at 1, 2, 3 and 4.5 m; cover walls of 1 m and 2.2 m; a window from 1 m to 2 m up. Its 14 spawns are his start and 13 targets.",
    );
    expect(opened().spawns).toHaveLength(14);
  });
});
