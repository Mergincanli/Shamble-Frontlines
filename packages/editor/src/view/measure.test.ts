// The measure levels (measure.ts): each opens through the page's own way to a level (openHistory) as it is written, in
// the game's canonical form, so nothing rewrites it; each holds its mix exactly, counted by the 3D view's own solids
// (scene3d.ts, solidOf); every shape stands alone in its 3 m cell, 2 m square, its top one of eight heights, and every
// entry lies inside the bounds and breaks no rule of its own. The level at the caps holds each list's cap; the one of
// 2,048 shapes breaks the shapes' cap alone, yet opens, and a T on its one +x ramp is done on it and undone: that T
// takes the +z batch from 1,024 shapes, a full batch by the slot table's rule (slots.ts), to 1,025, which doubles it
// (the advisor agent's C1-AMEND (b)). The leak level's five batches are each full at 64. The routes name the levels.
import { describe, expect, test } from "vitest";
import { openHistory } from "../document/history.ts";
import { boundsProblem, MAX_REGIONS, MAX_SHAPES, MAX_SPAWNS, regionProblem, shapeProblem, spawnProblem } from "../document/rules.ts";
import { MEASURE, MEASURE_ROUTES, type Mix, measureLevel, measureText } from "./measure.ts";
import { turnQuarter } from "./plan-math.ts";
import { SOLIDS, type Solid, solidOf } from "./scene3d.ts";
import { slotsFor } from "./slots.ts";

const LEVELS = Object.entries(MEASURE) as [keyof typeof MEASURE, Mix][];

/** How many shapes of each solid a level holds, by the 3D view's own sorting. */
function mixOf(shapes: readonly Parameters<typeof solidOf>[0][]): Record<Solid, number> {
  const counts = Object.fromEntries(SOLIDS.map((solid) => [solid, 0])) as Record<Solid, number>;
  for (const shape of shapes) counts[solidOf(shape)] += 1;
  return counts;
}

describe("the measure levels", () => {
  for (const [name, mix] of LEVELS) {
    test(`the ${name} level opens as it is written, holding its mix exactly`, () => {
      const opened = openHistory(measureText(mix));
      if (!opened.ok) throw new Error(opened.problem);
      expect(opened.rewritten).toBe(false);
      expect(opened.history.level).toEqual(measureLevel(mix));
      expect(mixOf(opened.history.level.shapes)).toEqual(mix);
    });
  }

  test("the mixes: the caps' 512, the 2,048 of exactly 1,024 +z ramps, one +x ramp and 1,023 boxes, the leak's 64 of each", () => {
    const total = (mix: Mix): number => SOLIDS.reduce((sum, solid) => sum + mix[solid], 0);
    expect([total(MEASURE.caps), total(MEASURE.over), total(MEASURE.leak)]).toEqual([MAX_SHAPES, 2_048, 320]);
    expect(MEASURE.over).toEqual({ box: 1_023, "+x": 1, "-x": 0, "+z": 1_024, "-z": 0 });
    expect(Object.values(MEASURE.leak)).toEqual([64, 64, 64, 64, 64]);
  });

  for (const [name, mix] of LEVELS) {
    test(`the ${name} level: each shape alone in its 3 m cell, 2 m square, one of eight heights; every entry inside and breaking no rule`, () => {
      const level = measureLevel(mix);
      expect(boundsProblem(level.bounds)).toBeNull();
      const cells = new Set<string>();
      for (const shape of level.shapes) {
        const [x, z] = [shape.min[0], shape.min[2]];
        expect([x % 3, z % 3, shape.min[1]]).toEqual([0, 0, 0]);
        expect([shape.max[0] - x, shape.max[2] - z]).toEqual([2, 2]);
        expect([1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5]).toContain(shape.max[1]);
        cells.add(`${x},${z}`);
        expect(shapeProblem(shape, level.bounds)).toBeNull();
      }
      expect(cells.size).toBe(level.shapes.length);
      for (const spawn of level.spawns) expect(spawnProblem(spawn, level.bounds)).toBeNull();
      for (const region of level.regions) expect(regionProblem(region, level.bounds)).toBeNull();
      expect([level.spawns.length, level.regions.length]).toEqual([MAX_SPAWNS, MAX_REGIONS]);
      // The patches tile the ground, the last one's far corner on the bounds' own.
      expect(level.regions.at(-1)?.max).toEqual([level.bounds.max[0], level.bounds.max[2]]);
    });
  }

  test("the 2,048 level breaks the shapes' cap alone and opens; a T on its +x ramp is done and undone, taking the +z batch from full to doubled", () => {
    const opened = openHistory(measureText(MEASURE.over));
    if (!opened.ok) throw new Error(opened.problem);
    const { history } = opened;
    expect(history.level.shapes.length).toBeGreaterThan(MAX_SHAPES);
    const ramp = history.level.shapes.find(({ id }) => id === "ramp_px_0");
    if (ramp?.type !== "ramp") throw new Error("the 2,048 level has no ramp ramp_px_0");
    // The ramp the leak check and the growth check turn: shape 1,023, its footprint and top as the browser case aims at it.
    expect([history.level.shapes.indexOf(ramp), ramp.rises_toward, ramp.min, ramp.max]).toEqual([1_023, "+x", [189, 0, 45], [191, 4.5, 47]]);
    expect([slotsFor(mixOf(history.level.shapes)["+z"]), slotsFor(1_025)]).toEqual([1_024, 2_048]);
    const ran = history.run({ kind: "change", list: "shapes", id: ramp.id, value: { ...ramp, rises_toward: turnQuarter(ramp.rises_toward) } });
    if (!ran.ok) throw new Error(ran.problem);
    expect(mixOf(history.level.shapes)["+z"]).toBe(1_025);
    expect(history.undo()).not.toBeNull();
    expect(mixOf(history.level.shapes)).toEqual(MEASURE.over);
  });

  test("the leak level's five batches are each full: one more shape of a side doubles its batch", () => {
    for (const solid of SOLIDS) expect([slotsFor(MEASURE.leak[solid]), slotsFor(MEASURE.leak[solid] + 1)]).toEqual([64, 128]);
  });

  test("the routes: #measure opens the caps' level, #measure-2048 the 2,048", () => {
    expect([...MEASURE_ROUTES]).toEqual([
      ["#measure", MEASURE.caps],
      ["#measure-2048", MEASURE.over],
    ]);
  });
});
