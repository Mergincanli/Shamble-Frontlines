// The plan view's math (plan-math.ts): the transform both ways, a zoom that keeps the point under the cursor and its
// reach, a pan, a level framed whole and centred; positions snapped in whole millimetres at each preset, at typed steps
// and at the millimetre, so a snapped corner keeps the document's grid rule, and sums kept on that grid; the step a drag
// takes by the snap and Alt (`stepFor`'s four cells); the pick of the
// highest shape under a point, the later in the list on a tie; the eight handles found at their points, the nearest
// winning, those of a footprint small on the screen just outside it, so a press inside it takes none (art-director's
// AD-E2-2), and a handle's sides in the world, where its resize starts; and T's quarter turn. E3b: the spawn a press
// takes, the nearest within its reach as a circle, on a tie Play's first, then the later in the list; and its turn
// handle at the arrow's tip.
import type { Shape, Spawn } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import { CORNER_PER_METRE, onGrid } from "../document/rules.ts";
import { SNAP_STEPS } from "../page/snap.ts";
import {
  ARROW_LENGTH,
  arrowTip,
  exact,
  frame,
  HANDLE_REACH,
  HANDLE_SIDE,
  HANDLES,
  handleAt,
  handlePoint,
  MAX_SCALE,
  MIN_SCALE,
  NO_SNAP_STEP,
  OUTSIDE,
  onArrowTip,
  panBy,
  pick,
  SPAWN_REACH,
  shown,
  sideOf,
  sidePoint,
  smallOnScreen,
  snap,
  spawnAt,
  stepFor,
  toScreen,
  toWorld,
  turnQuarter,
  zoomAbout,
} from "./plan-math.ts";

const VIEW = { left: -30, top: -20, scale: 8 };

const box = (id: string, min: [number, number, number], max: [number, number, number]): Shape => ({ id, min, max, type: "box" });

describe("the transform, a zoom about the cursor, a pan and a level framed", () => {
  test("a world point to the canvas and back, +z down the screen", () => {
    expect(toScreen(VIEW, -30, -20)).toEqual([0, 0]);
    expect(toScreen(VIEW, 0, 0)).toEqual([240, 160]);
    expect(toScreen(VIEW, 0, 5)).toEqual([240, 200]);
    expect(toWorld(VIEW, 240, 200)).toEqual([0, 5]);
    for (const [x, z] of [[1.25, -7.5], [-29.999, 12.001], [0, 0]] as const) {
      const [sx, sy] = toScreen(VIEW, x, z);
      const [backX, backZ] = toWorld(VIEW, sx, sy);
      expect(backX).toBeCloseTo(x, 9);
      expect(backZ).toBeCloseTo(z, 9);
    }
  });

  test("a zoom keeps the world point under the cursor, and the scale stays within its reach", () => {
    for (const factor of [1.16, 1 / 1.16, 3, 0.2]) {
      const before = toWorld(VIEW, 123, 77);
      const zoomed = zoomAbout(VIEW, 123, 77, factor);
      expect(zoomed.scale).toBeCloseTo(VIEW.scale * factor, 9);
      const after = toWorld(zoomed, 123, 77);
      expect(after[0]).toBeCloseTo(before[0], 9);
      expect(after[1]).toBeCloseTo(before[1], 9);
    }
    expect(zoomAbout(VIEW, 0, 0, 1e6).scale).toBe(MAX_SCALE);
    expect(zoomAbout(VIEW, 0, 0, 1e-6).scale).toBe(MIN_SCALE);
    // At the reach, the point under the cursor still stays.
    const far = zoomAbout(VIEW, 50, 60, 1e6);
    expect(toWorld(far, 50, 60)[0]).toBeCloseTo(toWorld(VIEW, 50, 60)[0], 9);
  });

  test("a pan moves the world with the pointer", () => {
    const panned = panBy(VIEW, 16, -8);
    expect(panned).toEqual({ left: -32, top: -19, scale: 8 });
    expect(toScreen(panned, 0, 0)).toEqual([256, 152]);
  });

  test("a level framed whole, centred, a margin clear on its tighter side; a flat or huge one within the reach", () => {
    const view = frame({ min: [-30, 0, -30], max: [30, 20, 30] }, 648, 448);
    // 400 pixels for 60 metres: the height is the tighter side.
    expect(view.scale).toBeCloseTo(400 / 60, 9);
    const [left, top] = toScreen(view, -30, -30);
    const [right, bottom] = toScreen(view, 30, 30);
    expect(top).toBeCloseTo(24, 9);
    expect(bottom).toBeCloseTo(448 - 24, 9);
    expect((left + right) / 2).toBeCloseTo(324, 9);
    expect(frame({ min: [5, 0, 5], max: [5, 1, 5] }, 400, 300).scale).toBe(MAX_SCALE);
    expect(frame({ min: [-327.67, 0, -327.67], max: [327.67, 1, 327.67] }, 300, 200).scale).toBe(MIN_SCALE);
  });
});

describe("snapping in whole millimetres, and sums kept on the grid", () => {
  test("each step of the bar snaps to its nearest multiple, a half upward; Alt's millimetre snaps to the millimetre", () => {
    expect(snap(1.24, 0.5)).toBe(1);
    expect(snap(1.26, 0.5)).toBe(1.5);
    expect(snap(-0.26, 0.5)).toBe(-0.5);
    expect(snap(0.25, 0.5)).toBe(0.5);
    expect(snap(-0.25, 0.5)).toBe(0);
    expect(snap(2.9, 2)).toBe(2);
    expect(snap(3.1, 2)).toBe(4);
    expect(snap(0.123, 0.05)).toBe(0.1);
    expect(snap(0.126, 0.05)).toBe(0.15);
    expect(snap(-4.0004, 0.001)).toBe(-4);
    expect(snap(1.23456, 0.001)).toBe(1.235);
    // A step under a millimetre is a millimetre.
    expect(snap(1.23456, 0.0001)).toBe(1.235);
  });

  test("the snap step with the snap on and no Alt, or off with Alt held; else the millimetre", () => {
    expect(NO_SNAP_STEP).toBe(0.001);
    for (const step of [0.5, 0.013, 10]) {
      expect([stepFor(true, false, step), stepFor(true, true, step)], `on at ${step}`).toEqual([step, 0.001]);
      expect([stepFor(false, false, step), stepFor(false, true, step)], `off at ${step}`).toEqual([0.001, step]);
    }
  });

  test("whatever is snapped lies on the document's grid, at every step, typed ones too, and never as -0", () => {
    for (const step of [...SNAP_STEPS, 0.001, 0.003, 0.013, 0.3, 7.5, 10]) {
      for (let at = -500; at <= 500; at += 1) {
        const value = at * 0.0731 + 0.00037;
        const snapped = snap(value, step);
        expect(onGrid(snapped, CORNER_PER_METRE), `${value} at ${step}`).not.toBeNull();
        expect(Math.abs(snapped - value)).toBeLessThanOrEqual(step / 2 + 1e-9);
        expect(Object.is(snapped, -0)).toBe(false);
      }
    }
    expect(Object.is(snap(-0.1, 0.5), -0)).toBe(false);
  });

  test("sums of numbers on the grid stay on it; off it, they are plain sums; a number shown never reads -0", () => {
    expect(0.1 + 0.2).not.toBe(0.3);
    expect(exact(0.1, 0.2, 0)).toBe(0.3);
    expect(exact(-2.3, 8.1, 0.6)).toBe(5.2);
    expect(exact(0.0001, 1, 0)).toBe(1.0001);
    expect(shown(-0)).toBe("0");
    expect(shown(2.5)).toBe("2.5");
  });
});

describe("the pick, the handles and the quarter turn", () => {
  const low = box("low", [-4, 0, -4], [4, 3, 2]);
  const high = box("high", [0, 0, 0], [2, 5, 2]);
  const twin = box("twin", [-1, 0, -1], [1, 5, 1]);

  test("the highest top under the point wins, the later in the list on a tie, edges inside; none outside", () => {
    expect(pick([low, high], 1, 1)?.id).toBe("high");
    expect(pick([high, low], 1, 1)?.id).toBe("high");
    expect(pick([low, high], -3, -3)?.id).toBe("low");
    expect(pick([high, twin], 0.5, 0.5)?.id).toBe("twin");
    expect(pick([twin, high], 0.5, 0.5)?.id).toBe("high");
    expect(pick([low], 4, 2)?.id).toBe("low");
    expect(pick([low], 4.001, 0)).toBeNull();
    expect(pick([], 0, 0)).toBeNull();
  });

  test("each handle is found at its point and within its reach, the nearest winning; none beyond the reach", () => {
    const view = { left: -10, top: -10, scale: 10 };
    for (const [handle, across, down] of HANDLES) {
      const [x, y] = handlePoint(low, view, across, down);
      expect(handleAt(low, view, x, y)).toBe(handle);
      expect(handleAt(low, view, x + 5, y - 6)).toBe(handle);
      expect(handleAt(low, view, x + 7, y)).not.toBe(handle);
    }
    expect(handlePoint(low, view, 0, 0)).toEqual([60, 60]);
    expect(handlePoint(low, view, 1, 0.5)).toEqual([140, 90]);
    // The middle of the footprint is no handle.
    expect(handleAt(low, view, 100, 90)).toBeNull();
    // On a footprint small on the screen, the handle nearest the pointer wins.
    const small = box("small", [0, 0, 0], [0.4, 1, 0.4]);
    const [nwX, nwY] = handlePoint(small, view, 0, 0);
    expect(handleAt(small, view, nwX - 1, nwY - 1)).toBe("nw");
    const [seX, seY] = handlePoint(small, view, 1, 1);
    expect(handleAt(small, view, seX + 1, seY + 1)).toBe("se");
  });

  test("a footprint small on the screen has its handles just outside it: a press inside it takes none, one on a handle takes it", () => {
    const view = { left: -10, top: -10, scale: 10 };
    // 0.8 m by 0.8 m at 10 pixels a metre: 8 by 8 pixels, under the rule's three handle sides.
    const crate = box("crate", [0, 0, 0], [0.8, 1, 0.8]);
    expect(smallOnScreen(crate, view)).toBe(true);
    const [left, top] = toScreen(view, 0, 0);
    const [right, bottom] = toScreen(view, 0.8, 0.8);
    // Every point of the footprint, its sides included, on a half-pixel grid: no handle, so a press there moves it.
    for (let sx = left; sx <= right; sx += 0.5) for (let sy = top; sy <= bottom; sy += 0.5) expect(handleAt(crate, view, sx, sy)).toBeNull();
    for (const [handle, across, down] of HANDLES) {
      // Each handle stands OUTSIDE pixels beyond the side or sides it is on, and is taken anywhere on its drawn square.
      const [hx, hy] = handlePoint(crate, view, across, down);
      const [onX, onY] = toScreen(view, ...sidePoint(crate, across, down));
      expect(hx - onX).toBeCloseTo((across - 0.5) * 2 * OUTSIDE, 9);
      expect(hy - onY).toBeCloseTo((down - 0.5) * 2 * OUTSIDE, 9);
      expect(handleAt(crate, view, hx, hy)).toBe(handle);
      expect(handleAt(crate, view, hx + HANDLE_SIDE / 2, hy - HANDLE_SIDE / 2)).toBe(handle);
      expect(handleAt(crate, view, hx - HANDLE_SIDE / 2, hy + HANDLE_SIDE / 2)).toBe(handle);
    }
    // A press 2 pixels outside a corner takes that corner.
    expect(handleAt(crate, view, left - 2, top - 2)).toBe("nw");
    expect(handleAt(crate, view, right + 2, bottom + 2)).toBe("se");
  });

  test("the rule's edge: a footprint 20 pixels across has its handles outside, one 25 by 25 on its sides, taken from inside", () => {
    const view = { left: 0, top: 0, scale: 10 };
    const narrow = box("narrow", [0, 0, 0], [2, 1, 8]);
    const square = box("square", [0, 0, 0], [2.5, 1, 2.5]);
    expect(smallOnScreen(narrow, view)).toBe(true);
    expect(smallOnScreen(square, view)).toBe(false);
    expect(handlePoint(square, view, 0, 0)).toEqual([0, 0]);
    expect(handlePoint(narrow, view, 0, 0)).toEqual([-OUTSIDE, -OUTSIDE]);
    // The large footprint's corner is taken from inside it, within its reach of 6 pixels.
    expect(handleAt(square, view, 5, 5)).toBe("nw");
    expect(handleAt(square, view, 7, 7)).toBeNull();
    // The small one: its side and its middle take no handle; its west handle's reach ends half a pixel short of the side.
    expect(handleAt(narrow, view, 0, 40)).toBeNull();
    expect(handleAt(narrow, view, 10, 40)).toBeNull();
    expect(handleAt(narrow, view, -0.6, 40)).toBe("w");
    expect(handleAt(narrow, view, -0.4, 40)).toBeNull();
  });

  test("beside a small selected shape its neighbour stays the pointer's: the test scene's two steps 2 m apart at its smallest framing", () => {
    // yard_step_055 (content/maps/test-scene.json) at 4.07 pixels a metre, the test scene framed at 1280 by 720.
    const view = { left: 0, top: 0, scale: 4.07 };
    const step = box("yard_step_055", [30, 0, -10], [32, 0.55, -8]);
    // yard_step_056 lies from x 34 to 36: every point of it past its first pixel takes no handle of yard_step_055.
    for (let x = 34.25; x <= 36; x += 0.25) for (let z = -10; z <= -8; z += 0.25) expect(handleAt(step, view, ...toScreen(view, x, z))).toBeNull();
  });

  test("a handle's sides in the world, where its resize starts: the footprint's corner, or the middle of its side", () => {
    expect(sideOf(low, "nw")).toEqual([-4, -4]);
    expect(sideOf(low, "e")).toEqual([4, -1]);
    expect(sideOf(low, "s")).toEqual([0, 2]);
    expect(sideOf(low, "se")).toEqual([4, 2]);
  });

  test("T turns a ramp a quarter clockwise as seen from above, back to where it began after four", () => {
    expect(turnQuarter("+x")).toBe("+z");
    expect(turnQuarter("+z")).toBe("-x");
    expect(turnQuarter("-x")).toBe("-z");
    expect(turnQuarter("-z")).toBe("+x");
    expect(turnQuarter(turnQuarter(turnQuarter(turnQuarter("-z"))))).toBe("-z");
  });
});

describe("a spawn's pick and its turn handle (E3b)", () => {
  const spawn = (id: string, x: number, z: number, facing = 0): Spawn => ({ id, at: [x, 0, z], facing_deg: facing });
  const [x, y] = toScreen(VIEW, 0, 0);

  test("the spawn within SPAWN_REACH of its point by straight-line distance, a circle; none past it", () => {
    const one = spawn("spawn_1", 0, 0);
    expect([spawnAt([one], null, VIEW, x + SPAWN_REACH, y), spawnAt([one], null, VIEW, x + SPAWN_REACH + 0.01, y)]).toEqual([one, null]);
    // On the diagonal: 6.93 px away is taken, 7.07 px is not, though both lie inside a square of the reach.
    expect([spawnAt([one], null, VIEW, x + 4.9, y + 4.9), spawnAt([one], null, VIEW, x + 5, y + 5)]).toEqual([one, null]);
  });

  test("of two the nearer; on a tie Play's first, then the later in the list", () => {
    // 8 px a metre: b lies 4 px to a's right.
    const [a, b] = [spawn("a", 0, 0), spawn("b", 0.5, 0)];
    expect([spawnAt([a, b], null, VIEW, x + 1, y), spawnAt([a, b], null, VIEW, x + 3, y)]).toEqual([a, b]);
    expect([spawnAt([a, b], null, VIEW, x + 2, y), spawnAt([b, a], null, VIEW, x + 2, y), spawnAt([a, b], a, VIEW, x + 2, y)]).toEqual([b, a, a]);
  });

  test("the arrow's tip ARROW_LENGTH px along the facing, down the screen at 0, to its right at 90; its handle within HANDLE_REACH", () => {
    expect(arrowTip(spawn("s", 0, 0), VIEW)).toEqual([x, y + ARROW_LENGTH]);
    const [tipX, tipY] = arrowTip(spawn("s", 0, 0, 90), VIEW);
    expect([tipX - x, tipY - y].map((value) => Math.round(value * 1e9) / 1e9 + 0)).toEqual([ARROW_LENGTH, 0]);
    expect(onArrowTip(spawn("s", 0, 0), VIEW, x + HANDLE_REACH, y + ARROW_LENGTH - HANDLE_REACH)).toBe(true);
    expect(onArrowTip(spawn("s", 0, 0), VIEW, x + HANDLE_REACH + 0.01, y + ARROW_LENGTH)).toBe(false);
  });
});
