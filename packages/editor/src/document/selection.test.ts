// The selection (selection.ts): an entry found in its own list alone, so an id the other list holds is no selection;
// a selection kept while its entry stands, dropped once it is gone.
import type { Shape, Spawn } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import type { LevelView } from "./level.ts";
import { held, shapeOf, spawnOf } from "./selection.ts";

const box: Shape = { id: "box_1", type: "box", min: [0, 0, 0], max: [2, 3, 2] };
const spawn: Spawn = { id: "spawn_1", at: [5, 0, 5], facing_deg: 0 };
// A spawn and a shape that share an id: each list is its own.
const twin: Spawn = { id: "box_1", at: [1, 0, 1], facing_deg: 90 };
const level: LevelView = { id: "test", bounds: { min: [-10, 0, -10], max: [10, 20, 10] }, spawns: [spawn, twin], shapes: [box], regions: [] };

describe("a selection names its list, and is found there alone", () => {
  test("a shape's selection finds the shape, a spawn's the spawn, and neither finds the other's entry", () => {
    expect(shapeOf(level, { list: "shapes", id: "box_1" })).toBe(box);
    expect(spawnOf(level, { list: "spawns", id: "spawn_1" })).toBe(spawn);
    expect(spawnOf(level, { list: "spawns", id: "box_1" })).toBe(twin);
    expect(shapeOf(level, { list: "spawns", id: "box_1" })).toBeUndefined();
    expect(spawnOf(level, { list: "shapes", id: "box_1" })).toBeUndefined();
    expect(shapeOf(level, { list: "shapes", id: "spawn_1" })).toBeUndefined();
    expect(shapeOf(level, null)).toBeUndefined();
    expect(spawnOf(level, null)).toBeUndefined();
  });

  test("held keeps a selection whose entry stands and drops one whose entry is gone", () => {
    const shape = { list: "shapes", id: "box_1" } as const;
    const point = { list: "spawns", id: "spawn_1" } as const;
    expect(held(level, shape)).toBe(shape);
    expect(held(level, point)).toBe(point);
    const without: LevelView = { ...level, spawns: [twin], shapes: [] };
    expect(held(without, shape)).toBeNull();
    expect(held(without, point)).toBeNull();
    expect(held(without, { list: "spawns", id: "box_1" })).toEqual({ list: "spawns", id: "box_1" });
    expect(held(level, null)).toBeNull();
  });
});
