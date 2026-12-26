import * as THREE from "three/webgpu";
import { expect, test } from "vitest";
import { DOWN, NONE, POSE, ROWS, UP } from "../soldier/rows.ts";
import { GUN_TIP, gunTip } from "../soldier/stand-in.ts";
import { rayThrough } from "./ray.ts";
import { buildSoldiers, OTHER_BODY } from "./soldiers.ts";

/** A frame's poses with these rows set: [row, x, y, z, turn, state]. */
function poses(rows: readonly (readonly [number, number, number, number, number, number])[]): Float32Array {
  const all = new Float32Array(ROWS * POSE);
  for (const [row, x, y, z, turn, state] of rows) all.set([x, y, z, turn, state], row * POSE);
  return all;
}
/** A stand-in's box in the world, after its place and turn are applied. */
function boxOf(root: THREE.Object3D): THREE.Box3 {
  root.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(root);
}

test("one stand-in per row, hidden until a frame places it; a placed one stands at the row's place, as tall as the soldier", () => {
  for (const height of [1.8, 2.25]) {
    const soldiers = buildSoldiers(height);
    expect(soldiers.group.children).toHaveLength(ROWS);
    expect(soldiers.group.children.every((root) => !root.visible)).toBe(true);
    soldiers.place(poses([[3, 10, 0.5, -4, 0, UP], [47, -1, 0, 2, 0, UP]]));
    expect(soldiers.group.children.flatMap((root, row) => (root.visible ? [row] : []))).toEqual([3, 47]);
    const box = boxOf(soldiers.group.children[3] as THREE.Object3D);
    // His feet on the row's height, his hat's top his height above them, and he stands over the row's place.
    expect(box.min.y).toBeCloseTo(0.5, 6);
    expect(box.max.y - box.min.y).toBeCloseTo(height, 6);
    expect(Math.abs((box.min.x + box.max.x) / 2 - 10)).toBeLessThan(0.05 * height);
    // A row that empties is hidden again, and nothing else moves.
    soldiers.place(poses([[47, -1, 0, 2, 0, UP]]));
    expect(soldiers.group.children.flatMap((root, row) => (root.visible ? [row] : []))).toEqual([47]);
    soldiers.place(poses([[9, 0, 0, 0, 0, NONE]]));
    expect(soldiers.group.children.some((root) => root.visible)).toBe(false);
    soldiers.dispose();
  }
});

test("his own figure is grey and every other soldier's the second colour, row by row as the frame says which is his", () => {
  const soldiers = buildSoldiers(1.8);
  const all = poses([[0, 0, 0, 0, 0, UP], [1, 5, 0, 0, 0, UP], [2, 9, 0, 0, 0, DOWN]]);
  const colours = (): (number | null)[] => [0, 1, 2, 3].map((row) => soldiers.drawnBody(row));
  soldiers.place(all, 0);
  expect(colours()).toEqual([0x8c8c8c, OTHER_BODY, OTHER_BODY, null]);
  // Another frame names another row his: the colours follow it, and with none every figure is another's.
  soldiers.place(all, 2);
  expect(colours()).toEqual([OTHER_BODY, OTHER_BODY, 0x8c8c8c, null]);
  soldiers.place(all);
  expect(colours()).toEqual([OTHER_BODY, OTHER_BODY, OTHER_BODY, null]);
  expect(OTHER_BODY).not.toBe(0x8c8c8c);
  soldiers.dispose();
});

// The advisor agent's C1: the turn is atan2 of the facing, which is the turn three gives an object about y. The gun
// bar reaches furthest the way he faces: toward +z unturned, toward +x a quarter turn on.
test("a stand-in faces +z unturned and +x a quarter turn on: its gun bar reaches the way he faces", () => {
  const soldiers = buildSoldiers(1.8);
  const reach = (turn: number): [number, number] => {
    soldiers.place(poses([[0, 0, 0, 0, turn, UP]]));
    const box = boxOf(soldiers.group.children[0] as THREE.Object3D);
    return [Number(box.max.x.toFixed(4)), Number(box.max.z.toFixed(4))];
  };
  expect(reach(0)).toEqual([0.25, 0.92]);
  expect(reach(Math.PI / 2)).toEqual([0.92, 0.25]);
  const [backX, backZ] = reach(Math.PI);
  expect(backZ).toBeLessThan(0.3);
  expect(backX).toBeLessThan(0.3);
  soldiers.dispose();
});

// The sights' aim line starts where the gun bar's tip is drawn: for one frame's pose, the start the line reads
// (`gunTip`) is the far end of the bar the picture draws from that same pose, whatever his place, turn and height.
test("the gun bar's tip as the app reads it is the far end of the bar as it is drawn, for the same pose and jolt", () => {
  for (const [height, back] of [[1.8, 0], [2.25, 0], [1.8, 0.06], [2.25, 0.06]] as const) {
    const soldiers = buildSoldiers(height);
    const jolt = Float32Array.of(back);
    for (const [x, y, z, turn] of [[0, 0, 0, 0], [3.5, 1.25, -7, Math.PI / 2], [-20, 0, -0.9, 2.2], [12, 4.3, 5, -0.7]] as const) {
      const all = poses([[6, x, y, z, turn, UP], [7, x, y, z, turn, UP]]);
      soldiers.place(all, 6, jolt);
      // His alone jolts: the bar of the next soldier stands where it stood.
      expect(soldiers.group.children.slice(6, 8).map((each) => each.children[1]?.position.z)).toEqual([-Math.fround(back), 0]);
      const root = soldiers.group.children[6] as THREE.Object3D;
      root.updateMatrixWorld(true);
      // The bar's own mesh, its second: the middle of its far face, through the transform it is drawn with.
      const bar = root.children[1] as THREE.Mesh;
      bar.geometry.computeBoundingBox();
      const box = bar.geometry.boundingBox as THREE.Box3;
      const far = new THREE.Vector3((box.min.x + box.max.x) / 2, (box.min.y + box.max.y) / 2, box.max.z);
      expect([far.x, far.y, far.z].map((part) => Number(part.toFixed(6)))).toEqual(GUN_TIP.map((part) => Number(part.toFixed(6))));
      bar.localToWorld(far);
      const tip = new Float32Array(3);
      expect(gunTip(all.subarray(6 * POSE, 7 * POSE), height, tip, jolt)).toBe(true);
      expect(Math.hypot(tip[0]! - far.x, tip[1]! - far.y, tip[2]! - far.z)).toBeLessThan(1e-5);
    }
    soldiers.dispose();
  }
});

// The development report's reader (the browser tests hold the page's own turn by it): the turn comes from the figure
// as it was last placed, so poses changed after the placing do not show until the next one.
test("a row's drawn turn is read back from its figure: none while it is hidden, and never the poses' own number", () => {
  const soldiers = buildSoldiers(1.8);
  expect([soldiers.drawnTurn(4), soldiers.drawnTurn(-1), soldiers.drawnTurn(ROWS)]).toEqual([null, null, null]);
  const all = poses([[4, 1, 0, 2, 0.75, UP], [5, 3, 0, 2, -2.5, DOWN]]);
  soldiers.place(all);
  // Each figure's own turn, also of one who is down; a row with no soldier has none.
  expect([soldiers.drawnTurn(4), soldiers.drawnTurn(5), soldiers.drawnTurn(6)]).toEqual([0.75, -2.5, null]);
  expect((soldiers.group.children[4] as THREE.Object3D).rotation.y).toBe(0.75);
  // The poses turned after the figures were placed: the figures still stand as they were drawn.
  all[4 * POSE + 3] = 1.25;
  expect(soldiers.drawnTurn(4)).toBe(0.75);
  soldiers.place(all);
  expect(soldiers.drawnTurn(4)).toBe(1.25);
  soldiers.place(poses([]));
  expect(soldiers.drawnTurn(4)).toBeNull();
  soldiers.dispose();
});

test("a soldier who is down lies on his side on the floor, and stands again when his row says so", () => {
  const soldiers = buildSoldiers(1.8);
  soldiers.place(poses([[2, 5, 1, 5, 0, DOWN]]));
  const lying = boxOf(soldiers.group.children[2] as THREE.Object3D);
  // No taller than he is wide, as long as he is tall, and resting on the row's height.
  expect(lying.max.y - lying.min.y).toBeLessThan(0.51);
  expect(lying.max.x - lying.min.x).toBeGreaterThan(1.79);
  expect(lying.min.y).toBeCloseTo(1, 6);
  soldiers.place(poses([[2, 5, 1, 5, 0, UP]]));
  const up = boxOf(soldiers.group.children[2] as THREE.Object3D);
  expect(up.max.y - up.min.y).toBeCloseTo(1.8, 6);
  soldiers.dispose();
});

test("every stand-in shares two geometries and two materials and the ink of both, and the end frees each once", () => {
  const soldiers = buildSoldiers(1.8);
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  soldiers.group.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      geometries.add(object.geometry as THREE.BufferGeometry);
      materials.add(object.material as THREE.Material);
    }
  });
  // The figure and the gun bar; the lines of each, in one black.
  const ink = [...geometries].filter((geometry) => geometry instanceof THREE.InstancedBufferGeometry);
  expect([geometries.size, ink.length, materials.size]).toEqual([4, 2, 3]);
  const freed: string[] = [];
  for (const geometry of geometries) geometry.addEventListener("dispose", () => freed.push("geometry"));
  for (const material of materials) material.addEventListener("dispose", () => freed.push("material"));
  soldiers.dispose();
  expect(freed.sort()).toEqual([...Array<string>(4).fill("geometry"), ...Array<string>(3).fill("material")]);
  // Every face of both shapes looks outward: each triangle's own normal is the normal it was given.
  for (const geometry of geometries) {
    if (geometry instanceof THREE.InstancedBufferGeometry) continue;
    const position = geometry.getAttribute("position");
    const normal = geometry.getAttribute("normal");
    expect(position.count % 3).toBe(0);
    for (let at = 0; at < position.count; at += 3) {
      const [a, b, c] = [0, 1, 2].map((corner) => new THREE.Vector3().fromBufferAttribute(position, at + corner)) as [THREE.Vector3, THREE.Vector3, THREE.Vector3];
      const own = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      expect(own.dot(new THREE.Vector3().fromBufferAttribute(normal, at))).toBeCloseTo(1, 6);
    }
  }
});

// The advisor agent's P7, condition 4: the ray's direction has length 1 to within a millionth, so it is far from the
// shortest direction the endpoint takes for one.
test("the ray through a point of the picture starts at the camera and has a direction of length 1", () => {
  const camera = new THREE.PerspectiveCamera(13, 16 / 9, 0.1, 500);
  camera.position.set(31.2, 24.5, 15.2);
  camera.lookAt(-4, 1.2, -2);
  camera.updateMatrixWorld(true);
  const out = new Float32Array(6).fill(9);
  // Through the picture's middle: toward the point the camera looks at.
  expect(rayThrough(camera, 0, 0, out)).toBe(true);
  expect([...out.subarray(0, 3)]).toEqual([Math.fround(31.2), 24.5, Math.fround(15.2)]);
  const toward = new THREE.Vector3(-4, 1.2, -2).sub(camera.position).normalize();
  for (const [part, value] of [toward.x, toward.y, toward.z].entries()) expect(out[3 + part]).toBeCloseTo(value, 6);
  // At every point of a grid over the picture, its corners and past them: length 1 within a millionth, and downward.
  for (let x = -1.5; x <= 1.5; x += 0.25) {
    for (let y = -1.5; y <= 1.5; y += 0.25) {
      expect(rayThrough(camera, x, y, out)).toBe(true);
      expect(Math.abs(Math.hypot(out[3] ?? 0, out[4] ?? 0, out[5] ?? 0) - 1)).toBeLessThan(1e-6);
      expect(out[4]).toBeLessThan(0);
    }
  }
  // The right of the picture is the camera's right, the top its up.
  const right = new Float32Array(6);
  const top = new Float32Array(6);
  rayThrough(camera, 1, 0, right);
  rayThrough(camera, 0, 1, top);
  const side = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  expect(new THREE.Vector3(right[3], right[4], right[5]).dot(side)).toBeGreaterThan(0.05);
  expect(top[4] ?? 0).toBeGreaterThan(out[4] !== undefined ? (new Float32Array([toward.y])[0] ?? 0) : 0);
  // Numbers that are none give no ray, and write nothing.
  const kept = new Float32Array(6).fill(7);
  expect(rayThrough(camera, Number.NaN, 0, kept)).toBe(false);
  expect(rayThrough(camera, 0, Number.POSITIVE_INFINITY, kept)).toBe(false);
  expect([...kept]).toEqual([7, 7, 7, 7, 7, 7]);
});
