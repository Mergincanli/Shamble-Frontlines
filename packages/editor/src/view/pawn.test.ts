// The test pawn's math (E4; pawn.ts): the pick inside its ring, on its edge and outside it, and at a far zoom by
// PAWN_PICK_PIXELS round its point; the carry moved by the drag from where it stood, snapped to the step or to the
// millimetre, held into the bounds, standing on a box's top and on a ramp's slope; the first point at the plan view's
// centre on whole millimetres, held in and standing on what is there; a point kept on another level, held into its
// bounds and stood on its tops; and the words, the carry's label and the sizes line from the real table.
import { readFileSync } from "node:fs";
import type { Shape } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import type { LevelView } from "../document/level.ts";
import { tableOf } from "../document/table.ts";
import { PAWN_PICK_PIXELS, type PawnDrag, pawnAt, pawnCarried, pawnFirst, pawnHeld, pawnLabel, pawnWords } from "./pawn.ts";

const TABLE = readFileSync(new URL("../../../../content/movement/soldier.json", import.meta.url), "utf8");

/** A level 20 m square, a step 0.55 m tall at x and z 2 to 4, and a ramp rising toward +x from x -6 to -2, 1 m tall. */
const STEP: Shape = { id: "step", type: "box", min: [2, 0, 2], max: [4, 0.55, 4] };
const LEVEL: LevelView = {
  id: "pawn",
  bounds: { min: [-10, 0, -10], max: [10, 20, 10] },
  spawns: [{ id: "spawn_1", at: [0, 0, 0], facing_deg: 0 }],
  shapes: [STEP, { id: "ramp", type: "ramp", rises_toward: "+x", min: [-6, 0, -2], max: [-2, 1, 2] }],
  regions: [],
};

const carry = (start: PawnDrag["start"], from: PawnDrag["from"], to: PawnDrag["to"]): PawnDrag => ({ kind: "pawn", start, from, to });

describe("the test pawn", () => {
  test("the pick: inside its ring, on its edge, outside it; at a far zoom, PAWN_PICK_PIXELS round its point", () => {
    const pawn = { at: [10, 0, 5], radius: 0.4 } as const;
    // At 50 pixels a metre its ring is 20 pixels round its point, at (500, 250) on the canvas.
    const near = { left: 0, top: 0, scale: 50 };
    expect([[500, 250], [520, 250], [514, 264], [500, 229.5], [520.5, 250], [515, 265]].map(([x = 0, y = 0]) => pawnAt(pawn, near, x, y))).toEqual([true, true, true, false, false, false]);
    // At half a pixel a metre its ring is a fifth of a pixel: a press finds it PAWN_PICK_PIXELS round its point, (5, 2.5).
    const far = { left: 0, top: 0, scale: 0.5 };
    expect([pawnAt(pawn, far, 5 + PAWN_PICK_PIXELS, 2.5), pawnAt(pawn, far, 5, 2.5 - PAWN_PICK_PIXELS), pawnAt(pawn, far, 5.1 + PAWN_PICK_PIXELS, 2.5)]).toEqual([true, true, false]);
  });

  test("the carry: moved by the drag from where it stood, snapped to the step or to the millimetre, held into the bounds, standing on a box's top and on a ramp's slope", () => {
    // 2.9 and 3.1 along x and z: at the 0.5 m step to 3 and 3, on the step's top; at the millimetre, 2.9 and 3.1, on it too.
    expect(pawnCarried(LEVEL, carry([0, 0, 0], [1.3, 1.3], [4.2, 4.4]), 0.5)).toEqual([3, 0.55, 3]);
    expect(pawnCarried(LEVEL, carry([0, 0, 0], [1.3, 1.3], [4.2, 4.4]), 0.001)).toEqual([2.9, 0.55, 3.1]);
    // From where it stood, not to the pointer: 1 m along x from 0.123 is 1.123, at the 0.5 m step 1.
    expect(pawnCarried(LEVEL, carry([0.123, 0, 0], [5, 5], [6, 5]), 0.5)).toEqual([1, 0, 0]);
    // Past two sides of the bounds: held at them; and past the other two (TE-E4-4).
    expect(pawnCarried(LEVEL, carry([9, 0, 9], [0, 0], [5, -30]), 0.5)).toEqual([10, 0, -10]);
    expect(pawnCarried(LEVEL, carry([-9, 0, 9], [0, 0], [-5, 30]), 0.5)).toEqual([-10, 0, 10]);
    // On the ramp, 3 m up its 4 m rise toward +x: three quarters of its metre.
    expect(pawnCarried(LEVEL, carry([0, 0, 0], [0, 0], [-3, 0]), 0.5)).toEqual([-3, 0.75, 0]);
  });

  test("the first point: the plan view's centre on whole millimetres, held into the bounds, standing on what is there", () => {
    expect(pawnFirst(LEVEL, { left: -5, top: -3, scale: 10 }, 100.0246, 60)).toEqual([0.001, 0, 0]);
    expect(pawnFirst(LEVEL, { left: 20, top: 0, scale: 10 }, 100, 100)).toEqual([10, 0, 5]);
    expect(pawnFirst(LEVEL, { left: -2, top: -2, scale: 10 }, 100, 100)).toEqual([3, 0.55, 3]);
  });

  test("a point kept on another level: held into its bounds and stood on its tops", () => {
    const smaller: LevelView = { ...LEVEL, bounds: { min: [-5, 0, -5], max: [5, 20, 5] }, shapes: [{ id: "block", type: "box", min: [4, 0, 2], max: [6, 2, 4] }] };
    expect(pawnHeld(smaller, 9, 3)).toEqual([5, 2, 3]);
    expect(pawnHeld(smaller, 3, 3)).toEqual([3, 0, 3]);
    expect(pawnHeld(LEVEL, 3, 3)).toEqual([3, 0.55, 3]);
  });

  test("the words: the carry's label, and the sizes line from the real table", () => {
    expect(pawnLabel([31, 0.55, -9])).toBe("Pawn at x 31.000 m, z -9.000 m, standing at 0.550 m");
    const table = tableOf(new Map([["movement/soldier.json", TABLE]]));
    if (!table.ok) throw new Error(table.problem);
    expect(pawnWords(table.value)).toBe("The test pawn: 0.8 m wide and 1.8 m tall, his gun at 1.36 m; he steps up 0.55 m and reaches 3.071 m (the movement table).");
  });
});
