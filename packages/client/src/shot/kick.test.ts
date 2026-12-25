import * as THREE from "three/webgpu";
import { expect, test } from "vitest";
import { rayThrough } from "../render/ray.ts";
import { type KickFeel, ViewKick, widenProjection } from "./kick.ts";

/** feel.json's own numbers (effects.test.ts holds them to the file). */
const FEEL: KickFeel = { kick_per_unit_deg: 0.68, kick_most_deg: 7, kick_fall_deg_per_s: 15, kick_at_lens_deg: 52, jolt_back_m: 0.06, jolt_time_s: 0.08 };
/** The widening in degrees at the feel's own lens. */
const degrees = (kick: ViewKick): number => kick.widen * FEEL.kick_at_lens_deg;

test("a shot widens the view by his gun's kick, shots add up to the most, and it comes back at its own pace", () => {
  const kick = new ViewKick(FEEL);
  kick.strengths[0] = 2;
  kick.advance(1000, 0, 0);
  expect(kick.widen).toBe(0);
  kick.advance(1010, 1, 0);
  expect(degrees(kick)).toBeCloseTo(1.36, 9);
  // 20 ms on, 0.3 degrees have come back and the next shot adds its own; two shots in one frame add twice.
  kick.advance(1030, 1, 0);
  expect(degrees(kick)).toBeCloseTo(1.36 - 0.3 + 1.36, 9);
  kick.advance(1030, 2, 0);
  expect(degrees(kick)).toBeCloseTo(2.42 + 2.72, 9);
  kick.advance(1030, 40, 0);
  expect(degrees(kick)).toBeCloseTo(7, 9);
  // From the most it is back in 7 / 15 s, and stops at the lens.
  kick.advance(1030 + 400, 0, 0);
  expect(degrees(kick)).toBeCloseTo(1, 9);
  kick.advance(1030 + 470, 0, 0);
  expect(kick.widen).toBe(0);
  // A clock that stands or runs back brings nothing back and adds nothing.
  kick.advance(1500, 1, 0);
  kick.advance(1500, 0, 0);
  kick.advance(1400, 0, 0);
  expect(degrees(kick)).toBeCloseTo(1.36, 9);
});

test("a gun with a kick of 0, his SMG's, never widens the view, and its drawn gun jolts all the same", () => {
  const kick = new ViewKick(FEEL);
  expect(kick.strengths).toEqual([0, 0]);
  let jolts = 0;
  for (let frame = 0; frame < 300; frame += 1) {
    kick.advance(frame * 16.7, frame % 5 === 0 ? 1 : 0, 0);
    expect(kick.widen).toBe(0);
    jolts += kick.jolt[0] === Math.fround(0.06) ? 1 : 0;
  }
  expect(jolts).toBe(60);
});

test("each shot kicks by the gun it left, whichever is in his hand, and the drawn gun jolts for both", () => {
  const kick = new ViewKick(FEEL);
  kick.strengths[1] = 2;
  kick.advance(1000, 3, 0);
  expect([kick.widen, kick.jolt[0]]).toEqual([0, Math.fround(0.06)]);
  kick.advance(1200, 0, 1);
  expect(degrees(kick)).toBeCloseTo(1.36, 9);
  expect(kick.jolt[0]).toBe(Math.fround(0.06));
  // The last shot of the one and the first of the other in one frame: each by its own number.
  kick.strengths[0] = 1;
  kick.advance(1200, 1, 1);
  expect(degrees(kick)).toBeCloseTo(1.36 + 0.68 + 1.36, 9);
});

test("the drawn gun is back at once on a shot and forward again over the jolt's time, whatever the pace of the frames", () => {
  const kick = new ViewKick(FEEL);
  kick.strengths[0] = 5;
  kick.advance(0, 0, 0);
  expect(kick.jolt[0]).toBe(0);
  const seen: number[] = [];
  for (const [timeMs, shots] of [[100, 1], [120, 0], [140, 0], [179, 0], [180, 0], [400, 0]] as const) {
    kick.advance(timeMs, shots, 0);
    seen.push(Number((kick.jolt[0] ?? Number.NaN).toFixed(4)));
  }
  expect(seen).toEqual([0.06, 0.045, 0.03, 0.0008, 0, 0]);
  // A shot while it is on its way sets it back again; it is one array for the life of the page.
  const { jolt } = kick;
  kick.advance(500, 1, 0);
  kick.advance(540, 1, 0);
  expect(jolt[0]).toBe(Math.fround(0.06));
  expect(kick.jolt).toBe(jolt);
});

test("the widened drawing keeps the cursor's spot where it is on the screen, and the lens after it is the one before", () => {
  const camera = new THREE.PerspectiveCamera(13, 1920 / 1080, 0.1, 500);
  camera.position.set(3, 42, 50);
  camera.lookAt(3, 0, -4);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const rest = [...camera.projectionMatrix.elements];
  const ray = new Float32Array(6);
  const on = new THREE.Vector3();
  for (const [atX, atY] of [[0, 0], [0.7, -0.4], [-1, 1]] as const) {
    expect(rayThrough(camera, atX, atY, ray)).toBe(true);
    /** A point the cursor's ray meets: its place on the screen, as the camera's matrices stand. */
    const place = (far: number): [number, number] => {
      on.set((ray[0] ?? 0) + far * (ray[3] ?? 0), (ray[1] ?? 0) + far * (ray[4] ?? 0), (ray[2] ?? 0) + far * (ray[5] ?? 0));
      on.applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);
      return [on.x, on.y];
    };
    // The most a kick widens: 7 of 52, so 13 degrees are drawn at 14.75.
    widenProjection(camera.projectionMatrix.elements, 7 / 52, atX, atY);
    expect((Math.atan(1 / camera.projectionMatrix.elements[5]) * 360) / Math.PI).toBeCloseTo(14.75, 9);
    // Both ways by one share: nothing is stretched.
    expect(camera.projectionMatrix.elements[5] / camera.projectionMatrix.elements[0]).toBeCloseTo(1920 / 1080, 9);
    for (const far of [20, 65, 200]) {
      expect(place(far)[0]).toBeCloseTo(atX, 4);
      expect(place(far)[1]).toBeCloseTo(atY, 4);
    }
    // What the picture does after the drawing: the camera's own lens again, number for number, and so the same ray.
    camera.updateProjectionMatrix();
    expect([...camera.projectionMatrix.elements]).toEqual(rest);
    const after = new Float32Array(6);
    rayThrough(camera, atX, atY, after);
    expect([...after]).toEqual([...ray]);
  }
});
