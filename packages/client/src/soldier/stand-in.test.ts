import { expect, test } from "vitest";
import { DOWN, NONE, POSE, UP } from "./rows.ts";
import { DRAWN_HEIGHT_M, GUN_BAR, GUN_TIP, gunTip } from "./stand-in.ts";

/** A pose as `rows.ts` writes it. */
const pose = (x: number, y: number, z: number, turn: number, state: number): Float32Array => Float32Array.of(x, y, z, turn, state);
const tipOf = (at: Float32Array, heightM: number): number[] | null => {
  const out = new Float32Array(3);
  return gunTip(at, heightM, out) ? [...out].map((part) => Number(part.toFixed(5))) : null;
};

test("the gun bar's tip is the middle of its far end: at his right, at his shots' height, the way he faces", () => {
  expect(POSE).toBe(5);
  // The bar's middle, (1.32 + 1.4) / 2, is one 64-bit rounding below 1.36 (its tie in 32 bits: stand-in-ties.test.mjs).
  expect(GUN_TIP.map((part) => Number(part.toFixed(5)))).toEqual([0.16, 1.36, 0.92]);
  expect(GUN_BAR[5]).toBe(GUN_TIP[2]);
  // Unturned he faces +z; a quarter turn faces +x, and his right is then toward -z; a half turn faces -z.
  expect(tipOf(pose(0, 0, 0, 0, UP), DRAWN_HEIGHT_M)).toEqual([0.16, 1.36, 0.92]);
  expect(tipOf(pose(0, 0, 0, Math.PI / 2, UP), DRAWN_HEIGHT_M)).toEqual([0.92, 1.36, -0.16]);
  expect(tipOf(pose(0, 0, 0, Math.PI, UP), DRAWN_HEIGHT_M)).toEqual([-0.16, 1.36, -0.92]);
  // From his feet, wherever he stands, and scaled with his height.
  expect(tipOf(pose(-20, 2.6, -0.9, 0, UP), DRAWN_HEIGHT_M)).toEqual([-19.84, 3.96, 0.02]);
  expect(tipOf(pose(10, 1, 5, 0, UP), 2 * DRAWN_HEIGHT_M)).toEqual([10.32, 3.72, 6.84]);
});

test("no tip, and nothing written, for a soldier who is down or a row with no soldier: the aim line is not drawn", () => {
  const out = new Float32Array(3).fill(7);
  expect(gunTip(pose(1, 2, 3, 0.5, DOWN), DRAWN_HEIGHT_M, out)).toBe(false);
  expect(gunTip(pose(1, 2, 3, 0.5, NONE), DRAWN_HEIGHT_M, out)).toBe(false);
  expect(gunTip(new Float32Array(POSE), DRAWN_HEIGHT_M, out)).toBe(false);
  expect([...out]).toEqual([7, 7, 7]);
});
