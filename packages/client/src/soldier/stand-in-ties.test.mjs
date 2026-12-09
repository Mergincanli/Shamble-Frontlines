// The stand-in's gun bar held to the game's own movement table (change-set 4d's aim line, step b; the advisor agent's
// ruling 8 on its plan): for a soldier of the table's own height, the bar's tip as the app reads it (`gunTip`) is drawn
// at the height his shots start from, the table's `gun_height_m`. Both numbers are read from the table, never typed
// here. Plain JavaScript, so that it reads the table with Node's own module: the page's packages have no Node types.
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { POSE, UP } from "./rows.ts";
import { gunTip } from "./stand-in.ts";

const table = JSON.parse(readFileSync(new URL("../../../../content/movement/soldier.json", import.meta.url), "utf8"));

// The tolerance is one 32-bit rounding, and why: the tip is written into a Float32Array, the precision the picture
// draws it at and the line starts from, and there the tip and the table's height are one number. In 64 bits they are
// not: the bar's middle, (1.32 + 1.4) / 2, is one step below 1.36. The one pair of ends whose middle is exact in 64
// bits, 1.35 and 1.37, would thin the bar from 8 cm to 2 cm, a change to the figure, and was not taken.
test("the gun bar's tip is drawn at the height his shots start from, in the 32 bits it is drawn at", () => {
  const body = table.body_height_m;
  const gun = table.gun_height_m;
  expect([typeof body, typeof gun]).toEqual(["number", "number"]);
  expect(Number.isFinite(body) && body > 0 && Number.isFinite(gun) && gun > 0).toBe(true);
  // His feet at the origin, unturned, on his feet: the tip's height is the gun's height above his feet.
  const pose = new Float32Array(POSE);
  pose[4] = UP;
  const tip = new Float32Array(3);
  expect(gunTip(pose, body, tip)).toBe(true);
  expect(tip[1]).toBe(Math.fround(gun));
});
