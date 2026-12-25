import * as THREE from "three/webgpu";
import { expect, test } from "vitest";
import feel from "../shot/feel.json";
import { DOWN, NONE, POSE, ROWS, UP } from "../soldier/rows.ts";
import { BAR_BACK, BAR_LEFT, type BarFeel, buildHealthBars, type HealthBars } from "./health-bars.ts";

// The health bars (health-bars.ts), read back from the buffer the renderer draws: over whom one stands, where and how
// long, its colours, that it lies flat to the screen, and what it costs. How it looks and what hides it: the renders.

const FEEL: BarFeel = feel;
/** A dummy's full health in points (movement/soldier.json), and a frame's health where every row has it whole. */
const FULL = 100;
const whole = (): Uint32Array => new Uint32Array(ROWS).fill(FULL * 100);
const HEIGHT = 1.8;

/** The follow camera's place over (x, z), looking down at him, a little turned. */
function camera(x = 0, z = 0): THREE.PerspectiveCamera {
  const eye = new THREE.PerspectiveCamera(13, 16 / 9, 0.1, 500);
  eye.position.set(x + 8, 24.5, z + 33);
  eye.lookAt(x, 1.2, z);
  eye.updateMatrixWorld();
  return eye;
}
/** Poses with these rows: [row, x, y, z, state]. */
function poses(rows: readonly (readonly [number, number, number, number, number])[]): Float32Array {
  const all = new Float32Array(ROWS * POSE);
  for (const [row, x, y, z, state] of rows) all.set([x, y, z, 0.7, state], row * POSE);
  return all;
}
/** The corners of the quads that are drawn, quad by quad, each corner in the camera's own axes: right, up, toward it. */
function quads(bars: HealthBars, eye: THREE.Camera): THREE.Vector3[][] {
  if (!bars.mesh.visible) return [];
  const { geometry } = bars.mesh;
  const position = geometry.getAttribute("position");
  return Array.from({ length: geometry.drawRange.count / 6 }, (_, quad) =>
    [0, 1, 2, 3].map((corner) => new THREE.Vector3().fromBufferAttribute(position, quad * 4 + corner).applyMatrix4(eye.matrixWorldInverse)),
  );
}
const span = (quad: THREE.Vector3[] = [], axis: "x" | "y" | "z"): [number, number] => [Math.min(...quad.map((corner) => corner[axis])), Math.max(...quad.map((corner) => corner[axis]))];

test("a bar stands over each other soldier who is hurt and on his feet, and over nobody else", () => {
  const bars = buildHealthBars(FEEL, HEIGHT, FULL);
  const eye = camera();
  const all = poses([[0, 0, 0, 0, UP], [3, 4, 0, 0, UP], [5, 6, 0, 0, UP], [6, 8, 0, 0, DOWN], [47, 2, 0.5, -3, UP], [9, 0, 0, 0, NONE]]);
  const health = whole();
  // Nobody is hurt: nothing is drawn.
  bars.place(all, health, 0, eye);
  expect(quads(bars, eye)).toHaveLength(0);
  // He is hurt himself (0), one who is down (6) and one who is not there (9) are too: still none. Then two others are.
  health.set([5_000], 0);
  health.set([0], 6);
  health.set([5_000], 9);
  bars.place(all, health, 0, eye);
  expect(bars.mesh.visible).toBe(false);
  health.set([9_999], 3);
  health.set([2_500], 47);
  bars.place(all, health, 0, eye);
  const drawn = quads(bars, eye);
  expect(drawn).toHaveLength(4);
  for (const [bar, [x, y, z]] of [[4, 0, 0], [2, 0.5, -3]].entries()) {
    const middle = new THREE.Vector3(x, (y ?? 0) + HEIGHT + FEEL.health_bar_above_m, z).applyMatrix4(eye.matrixWorldInverse);
    const [left, right] = span(drawn[2 * bar], "x");
    const [bottom, top] = span(drawn[2 * bar], "y");
    expect((left + right) / 2).toBeCloseTo(middle.x, 4);
    expect((bottom + top) / 2).toBeCloseTo(middle.y, 4);
    expect([right - left, top - bottom].map((size) => Math.round(size * 1e4) / 1e4)).toEqual([FEEL.health_bar_width_m, FEEL.health_bar_height_m]);
  }
  // Everybody whole again: the bars go.
  bars.place(all, whole(), 0, eye);
  expect(quads(bars, eye)).toHaveLength(0);
  bars.dispose();
});

test("the bright part is the health he has left, from the left, inside the dark edge and before the back, flat to the screen", () => {
  const bars = buildHealthBars(FEEL, HEIGHT, FULL);
  const eye = camera(12, -5);
  const all = poses([[1, 12, 0, -5, UP]]);
  const inside = FEEL.health_bar_width_m - 2 * FEEL.health_bar_edge_m;
  for (const [hundredths, share] of [[7_500, 0.75], [5_000, 0.5], [1, 0.0001], [0, 0]] as const) {
    const health = whole();
    health[1] = hundredths;
    bars.place(all, health, -1, eye);
    const [back, left] = quads(bars, eye);
    const [from, to] = span(left, "x");
    expect(from - span(back, "x")[0]).toBeCloseTo(FEEL.health_bar_edge_m, 4);
    expect(to - from).toBeCloseTo(inside * share, 4);
    expect(span(back, "y")[1] - span(left, "y")[1]).toBeCloseTo(FEEL.health_bar_edge_m, 4);
    // Each quad lies at one depth, the bright one nearer the camera (toward it is up along its own z).
    for (const quad of [back, left]) expect(span(quad, "z")[1] - span(quad, "z")[0]).toBeLessThan(1e-4);
    expect(span(left, "z")[0] - span(back, "z")[0]).toBeCloseTo(0.02, 3);
    // Its corners go round counter-clockwise as the camera sees them: the side it draws is the one toward the camera.
    const [a, b, c] = back ?? [];
    expect(((b?.x ?? 0) - (a?.x ?? 0)) * ((c?.y ?? 0) - (b?.y ?? 0))).toBeGreaterThan(0);
  }
  const colour = bars.mesh.geometry.getAttribute("color");
  const first = [0, 4].map((vertex) => new THREE.Color().fromBufferAttribute(colour as THREE.BufferAttribute, vertex).getHex());
  expect(first).toEqual([BAR_BACK, BAR_LEFT]);
  expect([bars.mesh.material.depthTest, bars.mesh.material.transparent]).toEqual([true, false]);
  bars.dispose();
});

test("47 hurt soldiers are one object with one buffer, which a frame writes and never makes anew", () => {
  const bars = buildHealthBars(FEEL, HEIGHT, FULL);
  const eye = camera();
  const all = poses(Array.from({ length: ROWS }, (_, row) => [row, row, 0, 0, UP] as const));
  const position = bars.mesh.geometry.getAttribute("position");
  const buffer = position.array;
  bars.place(all, new Uint32Array(ROWS).fill(100), 0, eye);
  expect(quads(bars, eye)).toHaveLength(2 * (ROWS - 1));
  expect([bars.mesh.geometry.getAttribute("position"), bars.mesh.children.length]).toEqual([position, 0]);
  expect(position.array).toBe(buffer);
  expect(bars.mesh.geometry.getIndex()?.count).toBe(2 * ROWS * 6);
  bars.dispose();
});
