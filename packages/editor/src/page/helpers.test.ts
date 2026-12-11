// The sketch's typed numbers (helpers.ts, `typedSketch`): x and z of its low corner and its width take a number of metres
// with a point or a comma before the decimals, as the inspector's do (inspector.ts, `metres`), each changing that number
// alone; a text that is no number gives the inspector's NOT_A_NUMBER; a width of 0 or under gives SKETCH_WIDTH, while x
// and z take any number, the sketch free to lie past the bounds.
import { expect, test } from "vitest";
import { SKETCH_WIDTH, typedSketch } from "./helpers.ts";
import { NOT_A_NUMBER } from "./inspector.ts";

test("x, z and width each take a number of metres, a point or a comma before the decimals, and change that number alone", () => {
  expect(typedSketch("x", "12,5")).toEqual({ ok: true, change: { x: 12.5 } });
  expect(typedSketch("z", " -3.25 ")).toEqual({ ok: true, change: { z: -3.25 } });
  expect(typedSketch("width", "40")).toEqual({ ok: true, change: { width: 40 } });
  expect(typedSketch("x", "-0")).toEqual({ ok: true, change: { x: 0 } });
  expect(typedSketch("z", "-500")).toEqual({ ok: true, change: { z: -500 } });
});

test("a text that is no number gives NOT_A_NUMBER, a width of 0 or under SKETCH_WIDTH", () => {
  for (const text of ["", "abc", "1e3", "2 m", "1.2.3"]) for (const field of ["x", "z", "width"] as const) expect(typedSketch(field, text)).toEqual({ ok: false, problem: NOT_A_NUMBER });
  for (const text of ["0", "-0", "-2", "0,000"]) expect(typedSketch("width", text)).toEqual({ ok: false, problem: SKETCH_WIDTH });
  expect(typedSketch("width", "0.001")).toEqual({ ok: true, change: { width: 0.001 } });
  // Digits that read as a number past the largest double: none, so the width stays finite (TE-E4B-7).
  expect(typedSketch("width", "9".repeat(400))).toEqual({ ok: false, problem: NOT_A_NUMBER });
});
