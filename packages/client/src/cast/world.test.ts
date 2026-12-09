import type { MapDocument, Shape } from "@shamble/types";
import { expect, test } from "vitest";
import { FORM_BOX, RAMP_MINUS_X, RAMP_MINUS_Z, RAMP_PLUS_X, RAMP_PLUS_Z, SHAPES_MOST, buildCastWorld, castWorldOf } from "./world.ts";

// The copy's static world (world.ts) on documents built in code: what the committed text cannot hold, because no
// file the loader takes can (a minus zero, an id out of order by more than the file's own, each refusal). The
// worlds of the text itself, built from their documents and compared by bits, are cast.test.mjs's.

const box = (id: string, min: [number, number, number], max: [number, number, number]): Shape => ({ id, type: "box", min, max });

function map(shapes: Shape[], min: [number, number, number] = [-32, 0, -24], max: [number, number, number] = [80, 30, 24]): MapDocument {
  return { id: "made", bounds: { min, max }, spawns: [], shapes, regions: [] };
}

test("the shapes stand in the rank of their ids by bytes, whatever the document's order", () => {
  // Capitals before small letters, and "c10" before "c9": the order of the bytes, never of the numbers.
  const ids = ["b", "c9", "a", "B", "c10"];
  const world = buildCastWorld(map(ids.map((id, place) => box(id, [place, 0, 0], [place + 0.5, 1, 1]))));
  expect(world?.count).toBe(5);
  // "B" (place 3), "a" (2), "b" (0), "c10" (4), "c9" (1).
  expect(world?.ids).toEqual(["B", "a", "b", "c10", "c9"]);
  expect(Array.from(world?.min ?? []).filter((_, at) => at % 3 === 0)).toEqual([3, 2, 0, 4, 1]);
  expect(Array.from(world?.max ?? []).filter((_, at) => at % 3 === 0)).toEqual([3.5, 2.5, 0.5, 4.5, 1.5]);
});

test("a corner is narrowed once to f32, and a zero loses its sign", () => {
  const world = buildCastWorld(map([box("a", [-0, -0, -0], [0.1, 0.3, 1])], [-32, -0, -24]));
  expect(Array.from(world?.min ?? [], (corner) => Object.is(corner, 0))).toEqual([true, true, true]);
  expect(Array.from(world?.max ?? []).slice(0, 2)).toEqual([Math.fround(0.1), Math.fround(0.3)]);
  expect(Object.is(world?.floor, 0)).toBe(true);
  // A height that narrows to zero is no thickness, as in the simulation: the corner is compared as f32.
  expect(buildCastWorld(map([box("a", [0, 0, 0], [1, 1e-50, 1])]))).toBeNull();
});

test("each form has its number", () => {
  const ramp = (id: string, rises_toward: "+x" | "-x" | "+z" | "-z"): Shape => ({ id, type: "ramp", rises_toward, min: [0, 0, 0], max: [1, 1, 1] });
  const world = buildCastWorld(map([box("a", [0, 0, 0], [1, 1, 1]), ramp("b", "+x"), ramp("c", "-x"), ramp("d", "+z"), ramp("e", "-z")]));
  expect(Array.from(world?.form ?? [])).toEqual([FORM_BOX, RAMP_PLUS_X, RAMP_MINUS_X, RAMP_PLUS_Z, RAMP_MINUS_Z]);
});

test("the aim's box is the bounds in whole centimetres, by the loader's own rule, and the floor their lower y", () => {
  // 0.55 x 100 is 55.00000000000001 in doubles: the rule rounds and divides back, and takes 55.
  const world = buildCastWorld(map([], [-32, 0.55, -24], [80, 30, 24.01]));
  expect(world?.hasBox).toBe(true);
  expect(Array.from(world?.box ?? [])).toEqual([-3200, 55, -2400, 8000, 3000, 2401]);
  expect(world?.floor).toBe(Math.fround(0.55));
  expect(world?.count).toBe(0);
  // The reach's own ends are inside it.
  expect(Array.from(buildCastWorld(map([], [-327.67, 0, -327.67], [327.67, 655.35, 327.67]))?.box ?? [])).toEqual([-32767, 0, -32767, 32767, 65535, 32767]);
});

test("where the simulation refuses a map, or only a document built in code can reach, there is no world", () => {
  const whole = box("a", [0, 0, 0], [1, 1, 1]);
  expect(buildCastWorld(map([whole]))).not.toBeNull();
  // More shapes than a static world holds; the most is taken.
  const many = (count: number): Shape[] => Array.from({ length: count }, (_, place) => box(`s${place}`, [0, 0, 0], [1, 1, 1]));
  expect(buildCastWorld(map(many(SHAPES_MOST)))?.count).toBe(SHAPES_MOST);
  expect(buildCastWorld(map(many(SHAPES_MOST + 1)))).toBeNull();
  // A corner that is no finite f32, of a shape or of the bounds: no number, an endless one, a double beyond f32.
  for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, 1e39]) {
    expect(buildCastWorld(map([box("a", [0, 0, 0], [1, bad, 1])])), `a shape's ${bad}`).toBeNull();
    expect(buildCastWorld(map([whole], [-32, 0, -24], [80, bad, 24])), `the bounds' ${bad}`).toBeNull();
  }
  // No thickness on an axis, of a shape or of the bounds.
  expect(buildCastWorld(map([box("a", [0, 0, 0], [1, 0, 1])]))).toBeNull();
  expect(buildCastWorld(map([box("a", [0, 0, 2], [1, 1, 1])]))).toBeNull();
  expect(buildCastWorld(map([whole], [-32, 0, -24], [-32, 30, 24]))).toBeNull();
  // Bounds between two centimetres: the game's loader takes none, and the copy mirrors no rounding for them.
  expect(buildCastWorld(map([whole], [-32, 0, -24], [80.005, 30, 24]))).toBeNull();
  expect(buildCastWorld(map([whole], [-32, 0.001, -24]))).toBeNull();
  // Bounds beyond the aim's reach, each way: the simulation keeps the part inside it, the copy gives no world.
  expect(buildCastWorld(map([whole], [-327.68, 0, -24]))).toBeNull();
  expect(buildCastWorld(map([whole], [-32, 0, -24], [327.68, 30, 24]))).toBeNull();
  expect(buildCastWorld(map([whole], [-32, -0.01, -24]))).toBeNull();
  expect(buildCastWorld(map([whole], [-32, 0, -24], [80, 655.36, 24]))).toBeNull();
  expect(buildCastWorld(map([whole], [-32, 0, -327.68]))).toBeNull();
  // An id that is not ASCII: its rank by code units need not be its rank by bytes.
  expect(buildCastWorld(map([whole, box("é", [2, 0, 0], [3, 1, 1])]))).toBeNull();
});

test("a world made empty holds its shapes' arrays and its box, or none", () => {
  const world = castWorldOf(2, 0.1, [-1, 0, -2, 3, 4, 5]);
  expect([world.count, world.min.length, world.max.length, world.form.length]).toEqual([2, 6, 6, 2]);
  expect(world.ids).toEqual(["", ""]);
  expect(world.floor).toBe(Math.fround(0.1));
  expect([world.hasBox, Array.from(world.box)]).toEqual([true, [-1, 0, -2, 3, 4, 5]]);
  expect(castWorldOf(0, 0, null).hasBox).toBe(false);
});
