// The keys' move: the page's twin of the endpoint's `clamp_move` against the list both tests read, and the move at
// every turn of the camera (the advisor agent's P7, 29 November). Plain JavaScript, so that it reads the list with
// Node's own module: the page's packages have no Node types.
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { BUTTON_NAMES } from "./keyboard.ts";
import { clampMove, MOVE_REACH, moveWord } from "./move.ts";

/** A packed move's two parts, each a signed byte. */
const parts = (word) => [(word << 24) >> 24, (word << 16) >> 24];
/** The keys' bits, by name. */
const bit = Object.fromEntries(BUTTON_NAMES.map((name, at) => [name, 1 << at]));
/** The shortest squared length the simulation takes for a full-length move (`sim::world::FULL_MOVE_SQ`). */
const FULL_MOVE_SQ = 2 * 89 * 89;

test("the reach and the full-length band are the simulation's own, and W, A, S and D are the keyboard's first four bits", () => {
  const world = readFileSync(new URL("../../../../crates/sim/src/world.rs", import.meta.url), "utf8");
  expect(Number(/^pub const MOVE_REACH: i32 = (\d+);$/m.exec(world)?.[1])).toBe(MOVE_REACH);
  expect(/^pub const FULL_MOVE_SQ: i32 = 2 \* 89 \* 89;$/m.test(world)).toBe(true);
  expect([bit.W, bit.A, bit.S, bit.D]).toEqual([1, 2, 4, 8]);
});

// One list for both: crates/client-endpoint/src/clamp_move_cases.txt, which post.rs's test reads too. A change to
// either clamp fails its own test on the same lines.
test("the page's clamp is the endpoint's, pair for pair on the shared list", () => {
  const lines = readFileSync(new URL("../../../../crates/client-endpoint/src/clamp_move_cases.txt", import.meta.url), "utf8").split("\n").filter((line) => line !== "" && !line.startsWith("#"));
  expect(lines.length).toBeGreaterThanOrEqual(200);
  let changed = 0;
  for (const line of lines) {
    const match = /^(-?\d+) (-?\d+) -> (-?\d+) (-?\d+)$/.exec(line);
    expect(match, line).not.toBeNull();
    const [x, y, wantX, wantY] = match.slice(1).map(Number);
    expect(parts(clampMove(x, y)), line).toEqual([wantX, wantY]);
    if (x !== wantX || y !== wantY) changed += 1;
  }
  expect(changed).toBeGreaterThanOrEqual(40);
  // The keyboard's eight directions come back as they are; a diagonal rounded up comes back as the longest inside.
  expect(parts(clampMove(127, 0))).toEqual([127, 0]);
  expect(parts(clampMove(-89, 89))).toEqual([-89, 89]);
  expect(parts(clampMove(90, -90))).toEqual([89, -89]);
  expect(parts(clampMove(-128, 0))).toEqual([-127, 0]);
});

test("every pair of signed bytes comes back within the reach, unchanged when it was within it, and never longer or turned round", () => {
  for (let x = -128; x <= 127; x += 1) {
    for (let y = -128; y <= 127; y += 1) {
      const [heldX, heldY] = parts(clampMove(x, y));
      if (heldX * heldX + heldY * heldY > MOVE_REACH * MOVE_REACH) throw new Error(`(${x}, ${y}) came back as (${heldX}, ${heldY}), past the reach`);
      const within = x * x + y * y <= MOVE_REACH * MOVE_REACH;
      const kept = within ? heldX === x && heldY === y : Math.abs(heldX) <= Math.abs(x) && Math.abs(heldY) <= Math.abs(y) && heldX * x >= 0 && heldY * y >= 0;
      if (!kept) throw new Error(`(${x}, ${y}) came back as (${heldX}, ${heldY})`);
      // What it changes is still a full-length move to the simulation.
      if (!within && heldX * heldX + heldY * heldY < FULL_MOVE_SQ) throw new Error(`(${x}, ${y}) came back short: (${heldX}, ${heldY})`);
    }
  }
  // Numbers that are none are no move, and the clamp ends.
  expect(clampMove(Number.NaN, Number.NaN)).toBe(0);
  expect(parts(clampMove(300, 0))).toEqual([44, 0]);
});

test("at no turn W is (0, -127), away from the camera, and each of the eight directions is its own", () => {
  const at = (...keys) => parts(moveWord(keys.reduce((held, key) => held | bit[key], 0), 0));
  expect(at("W")).toEqual([0, -127]);
  expect(at("S")).toEqual([0, 127]);
  expect(at("D")).toEqual([127, 0]);
  expect(at("A")).toEqual([-127, 0]);
  expect(at("W", "D")).toEqual([89, -89]);
  expect(at("W", "A")).toEqual([-89, -89]);
  expect(at("S", "D")).toEqual([89, 89]);
  expect(at("S", "A")).toEqual([-89, 89]);
  // No key, two that cancel, and keys that are not the four: no move. Three keys: the two that cancel leave the third.
  expect([at(), at("W", "S"), at("A", "D"), at("W", "A", "S", "D"), at("Space", "Shift")]).toEqual([[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]]);
  expect(at("W", "A", "D")).toEqual([0, -127]);
  expect(at("W", "Shift", "Space")).toEqual([0, -127]);
  // A quarter turn of the camera: it looks toward -x, so W is -x.
  expect(parts(moveWord(bit.W, Math.PI / 2))).toEqual([-127, 0]);
  expect(parts(moveWord(bit.D, Math.PI / 2))).toEqual([0, -127]);
  // A turn that is no number is no move.
  expect([moveWord(bit.W, Number.NaN), moveWord(bit.W, Number.POSITIVE_INFINITY)]).toEqual([0, 0]);
});

// The advisor agent's P7, condition 3 (his DIAG-SPEED (b): walking diagonally is exactly full speed): at every
// quarter degree of the camera's turn, each of the eight directions is within the wire's reach and in the band the
// simulation takes for full length, and points where the keys ask, to within what whole numbers allow: rounding and
// the clamp's one step turn a direction by at most half a degree (0.503 on this grid, at W+D under a turn of 175).
test("all eight directions at every quarter degree of the camera's turn: within the reach, of full length, and the right way", () => {
  const directions = [["W"], ["W", "D"], ["D"], ["S", "D"], ["S"], ["S", "A"], ["A"], ["W", "A"]];
  let shortest = Infinity;
  let longest = 0;
  for (let step = 0; step < 4 * 360; step += 1) {
    const yaw = ((step / 4) * Math.PI) / 180;
    directions.forEach((keys, eighth) => {
      const [x, y] = parts(moveWord(keys.reduce((held, key) => held | bit[key], 0), yaw));
      const lengthSq = x * x + y * y;
      shortest = Math.min(shortest, lengthSq);
      longest = Math.max(longest, lengthSq);
      // The way asked: W is away from the camera (toward -z at no turn, swinging toward -x), each next one an eighth on.
      const asked = yaw - (eighth * Math.PI) / 4;
      const off = Math.atan2(x, y) - Math.atan2(-Math.sin(asked), -Math.cos(asked));
      const turned = Math.abs(Math.atan2(Math.sin(off), Math.cos(off)));
      if (turned > 0.0088) throw new Error(`${keys.join("+")} at ${step / 4} degrees points ${turned} radians off: (${x}, ${y})`);
    });
  }
  expect(longest).toBeLessThanOrEqual(MOVE_REACH * MOVE_REACH);
  expect(shortest).toBeGreaterThanOrEqual(FULL_MOVE_SQ);
  // His own camera's turn, 64 degrees: W there. The nearest whole pair, (-114, -56), is 3 past the reach squared, so
  // its longer part steps one toward 0.
  expect(parts(moveWord(bit.W, (64 * Math.PI) / 180))).toEqual([-113, -56]);
  expect(114 * 114 + 56 * 56 - MOVE_REACH * MOVE_REACH).toBe(3);
});
