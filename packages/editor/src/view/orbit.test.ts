// The 3D view's camera (orbit.ts): it starts where the client's empty scene's camera stands; a left drag turns the level
// with the mouse and stays above the horizon; a middle drag keeps the ground point it took under the mouse; the wheel
// zooms between its limits; framing puts the bounds' whole footprint in the view, wide or tall. Points are put on the
// screen by a pinhole projection written here, from the camera's place and its point alone.
import { describe, expect, test } from "vitest";
import { FARTHEST, HIGHEST_PITCH, LOWEST_PITCH, NEAREST, Orbit, ZOOM_PER_PIXEL } from "./orbit.ts";

const FOV = 50;
const HIGH = 600;
type Vector = readonly [number, number, number];
const sub = (a: Vector, b: Vector): Vector => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vector, b: Vector): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vector, b: Vector): Vector => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vector): Vector => {
  const length = Math.hypot(...a);
  return [a[0] / length, a[1] / length, a[2] / length];
};

/** Where a world point lands on the view, in pixels right of and below its middle. */
function onScreen(orbit: Orbit, point: Vector): [number, number] {
  const eye = orbit.position();
  const forward = unit(sub(orbit.target, eye));
  const right = unit(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const to = sub(point, eye);
  const scale = HIGH / 2 / Math.tan((FOV * Math.PI) / 360) / dot(to, forward);
  return [dot(to, right) * scale, -dot(to, up) * scale];
}

describe("the 3D view's camera", () => {
  test("it starts where the client's empty scene's camera stands, looking at the origin", () => {
    const orbit = new Orbit();
    orbit.position().forEach((value, axis) => expect(value).toBeCloseTo([0, 14, 16][axis] ?? Number.NaN, 9));
    expect(orbit.target).toEqual([0, 0, 0]);
  });

  test("a left drag turns the level with the mouse, its distance kept, never under the horizon nor straight down", () => {
    const orbit = new Orbit();
    // A point on the near side of the view's point, in the middle of the screen, moves right: the level turns as the mouse goes.
    const point: Vector = [0, 0, 5];
    expect(onScreen(orbit, point)[0]).toBeCloseTo(0, 9);
    orbit.orbit(40, 0);
    expect(onScreen(orbit, point)[0]).toBeGreaterThan(10);
    expect(Math.hypot(...sub(orbit.position(), orbit.target))).toBeCloseTo(orbit.distance, 9);
    orbit.orbit(0, 100_000);
    expect(orbit.pitch).toBe(HIGHEST_PITCH);
    orbit.orbit(0, -100_000);
    expect(orbit.pitch).toBe(LOWEST_PITCH);
    expect(orbit.position()[1]).toBeGreaterThan(0);
  });

  test("a middle drag keeps the ground point it took under the mouse, at any turn", () => {
    for (const yaw of [0, 1, 2.5, -2]) {
      const orbit = new Orbit();
      orbit.yaw = yaw;
      const taken: Vector = [...orbit.target];
      orbit.pan(7, 0, HIGH, FOV);
      const [x, y] = onScreen(orbit, taken);
      expect(x).toBeCloseTo(7, 6);
      expect(y).toBeCloseTo(0, 6);
      expect(orbit.target[1]).toBe(0);
      const below: Vector = [...orbit.target];
      orbit.pan(0, 2, HIGH, FOV);
      // Down the screen the ground is foreshortened: the step holds near the point, to a hundredth of a pixel.
      const [, down] = onScreen(orbit, below);
      expect(Math.abs(down - 2)).toBeLessThan(0.01);
    }
  });

  test("the wheel zooms out going down and in going up, between its limits", () => {
    const orbit = new Orbit();
    const start = orbit.distance;
    orbit.zoom(100);
    expect(orbit.distance).toBeCloseTo(start * Math.exp(100 * ZOOM_PER_PIXEL), 9);
    orbit.zoom(-1e7);
    expect(orbit.distance).toBe(NEAREST);
    orbit.zoom(1e7);
    expect(orbit.distance).toBe(FARTHEST);
  });

  test("framing puts the bounds' whole footprint in the view, at the middle of their floor, in a wide and a tall view", () => {
    const levels = [
      { min: [-30, 0, -30], max: [30, 20, 30] },
      { min: [-327.67, 2, -327.67], max: [327.67, 30, 327.67] },
      { min: [10, 0, -5], max: [130, 8, 5] },
    ] as const;
    for (const bounds of levels) {
      for (const aspect of [16 / 9, 0.5]) {
        const orbit = new Orbit();
        orbit.orbit(123, 45);
        orbit.turnHome();
        orbit.frame(bounds, aspect, FOV);
        expect(orbit.target).toEqual([(bounds.min[0] + bounds.max[0]) / 2, bounds.min[1], (bounds.min[2] + bounds.max[2]) / 2]);
        expect(orbit.distance).toBeLessThan(FARTHEST);
        for (const [x, z] of [[bounds.min[0], bounds.min[2]], [bounds.max[0], bounds.min[2]], [bounds.min[0], bounds.max[2]], [bounds.max[0], bounds.max[2]]] as const) {
          const [across, down] = onScreen(orbit, [x, bounds.min[1], z]);
          expect(Math.abs(across)).toBeLessThan((HIGH * aspect) / 2);
          expect(Math.abs(down)).toBeLessThan(HIGH / 2);
        }
      }
    }
  });
});
