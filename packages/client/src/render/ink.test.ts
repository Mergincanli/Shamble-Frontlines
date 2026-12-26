import * as THREE from "three/webgpu";
import { expect, test } from "vitest";
import mapText from "../../../../content/maps/test-scene.json?raw";
import type { MapDocument, Shape } from "@shamble/types";
import { type Edge, edgesOf, inkGeometry, type Solid, solidsOf, type Vec } from "./ink.ts";
import { buildMapFloor, solidFaces, solidGeometry, solidPoints } from "./scene.ts";
import { buildSoldiers } from "./soldiers.ts";

/** A box from its lowest to its highest corner, and a ramp in that box, as the map's own shapes are built. */
const solid = (shape: Shape): Solid => solidsOf(solidGeometry(solidPoints(shape), solidFaces(shape)))[0] as Solid;
const box = (min: Vec, max: Vec): Solid => solid({ type: "box", id: "box", min: [...min], max: [...max] } as Shape);
const ramp = (min: Vec, max: Vec, rises: string): Solid => solid({ type: "ramp", id: "ramp", min: [...min], max: [...max], rises_toward: rises } as Shape);

const near = (a: Vec, b: Vec): boolean => a.every((value, axis) => Math.abs(value - (b[axis] ?? 0)) < 1e-4);
const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** The edge between these two ends, whichever way it runs. */
const between = (edges: readonly Edge[], a: Vec, b: Vec): Edge | undefined => edges.find((edge) => (near(edge.a, a) && near(edge.b, b)) || (near(edge.a, b) && near(edge.b, a)));
/** Whether an edge lies between faces that look these ways, in either order. */
const looks = (edge: Edge | undefined, ...ways: readonly Vec[]): boolean => edge !== undefined && ways.every((way) => edge.faces.some((face) => near(face, way)));
/** Whether any line passes over this place. */
const covers = (edges: readonly Edge[], place: Vec): boolean =>
  edges.some(({ a, b }) => {
    const [along, to] = [b.map((v, i) => v - (a[i] ?? 0)) as unknown as Vec, place.map((v, i) => v - (a[i] ?? 0)) as unknown as Vec];
    const share = dot(along, to) / dot(along, along);
    return share > -1e-6 && share < 1 + 1e-6 && near(place, a.map((v, i) => v + (along[i] ?? 0) * share) as unknown as Vec);
  });

const map = JSON.parse(mapText) as MapDocument;
const yardSolids = (): Solid[] =>
  buildMapFloor(map)
    .children.filter((object) => ["box", "ramp"].includes((object.userData as { kind: string }).kind))
    .flatMap((object) => solidsOf((object as THREE.Mesh).geometry as THREE.BufferGeometry));
const figure = (): THREE.Mesh[] => (buildSoldiers(1.8).group.children[0] as THREE.Group).children as THREE.Mesh[];
const bodySolids = (): Solid[] => solidsOf((figure()[0] as THREE.Mesh).geometry as THREE.BufferGeometry, 36);

test("a box alone has its 12 edges and a ramp its 9: no triangle's diagonal, each between its two faces, both ends free", () => {
  const edges = edgesOf([box([0, 0, 0], [2, 1, 3])], "none");
  expect(edges).toHaveLength(12);
  for (const { a, b, faces, kind, free } of edges) {
    expect(a.filter((value, axis) => Math.abs(value - (b[axis] ?? 0)) > 1e-6)).toHaveLength(1);
    expect(dot(faces[0], faces[1])).toBeCloseTo(0, 6);
    expect([kind, ...free]).toEqual(["edge", true, true]);
  }
  expect(looks(between(edges, [0, 1, 3], [2, 1, 3]), [0, 1, 0], [0, 0, 1])).toBe(true);
  const slope = edgesOf([ramp([0, 0, 0], [4, 1, 2], "+x")], "none");
  expect(slope).toHaveLength(9);
  expect(slope.some(({ faces }) => faces.some((face) => face[1] > 0.9 && face[0] < -0.2))).toBe(true);
});

test("two boxes that share a wall are one shape: no line where they meet flat, one line along both", () => {
  const edges = edgesOf([box([0, 0, 0], [2, 1, 1]), box([2, 0, 0], [5, 1, 1])], "none");
  expect(edges).toHaveLength(12);
  expect(between(edges, [0, 1, 1], [5, 1, 1])).toBeDefined();
  expect(edges.some(({ a, b }) => Math.abs(a[0] - 2) < 1e-6 && Math.abs(b[0] - 2) < 1e-6)).toBe(false);
  // On a figure the same seam is kept, as an inside line: it tells the parts apart.
  const seams = edgesOf([box([0, 0, 0], [2, 1, 1]), box([2, 0, 0], [5, 1, 1])], "inside").filter(({ kind }) => kind === "flat");
  expect(seams).toHaveLength(4);
  for (const { faces } of seams) expect(faces[0]).toEqual(faces[1]);
});

test("a box on another has a contact line at its foot; what is buried has none, and an end on another piece is not free", () => {
  const edges = edgesOf([box([0, 0, 0], [4, 1, 4]), box([1, 1, 1], [2, 3, 2])], "none");
  const foot = between(edges, [1, 1, 2], [2, 1, 2]);
  expect(foot?.kind).toBe("contact");
  // Both faces he can see there: the wall that rises, and the top it stands on.
  expect(looks(foot, [0, 0, 1], [0, 1, 0])).toBe(true);
  const upright = between(edges, [1, 1, 2], [1, 3, 2]);
  expect(upright?.kind).toBe("edge");
  expect(upright !== undefined && upright.free[near(upright.a, [1, 1, 2]) ? 0 : 1]).toBe(false);
  expect(upright !== undefined && upright.free[near(upright.a, [1, 1, 2]) ? 1 : 0]).toBe(true);
  // A post sunk half a metre into the box: its lines begin where it comes out.
  const sunk = edgesOf([box([0, 0, 0], [4, 1, 4]), box([1, 0.5, 1], [2, 3, 2])], "none");
  expect(covers(sunk, [1, 0.75, 1])).toBe(false);
  expect(covers(sunk, [1, 1.25, 1])).toBe(true);
  // What only hides gives no line of its own.
  expect(edgesOf([box([1, 0.5, 1], [2, 3, 2])], "none", [box([0, 0, 0], [4, 1, 4])]).every(({ a, b }) => Math.min(a[1], b[1]) > 0.999)).toBe(true);
});

test("the yard's own blocks: one roof a house, one wall round the window, no line where a ramp's side meets its platform's", () => {
  const edges = edgesOf(yardSolids(), "none");
  expect(edges).toHaveLength(246);
  // No line lies between two faces of one plane, and none is there twice.
  for (const { faces } of edges) expect(dot(faces[0], faces[1])).toBeLessThan(0.9999);
  const middles = edges.map(({ a, b }) => a.map((value, axis) => ((value + (b[axis] ?? 0)) / 2).toFixed(3)).join());
  expect(new Set(middles).size).toBe(middles.length);
  // House b: the ridge and the eave are there once, between what he sees on both sides; the gable's upright and the
  // line across it at the wall's top are not, and the same on house a.
  const ridge = between(edges, [-4.4, 4.3, -5.5], [0.2, 4.3, -5.5]);
  expect(ridge?.faces.map((face) => Math.sign(face[2])).sort()).toEqual([-1, 1]);
  expect(ridge?.faces.every((face) => face[1] > 0.7)).toBe(true);
  expect(looks(between(edges, [-4.4, 2.6, -3.6], [0.2, 2.6, -3.6]), [0, 0, 1], [0, 1.9 / Math.hypot(1.9, 1.7), 1.7 / Math.hypot(1.9, 1.7)])).toBe(true);
  for (const [x, z, top] of [[0.2, -5.5, 4.3], [-4.4, -5.5, 4.3], [-5.9, -5.8, 4.7], [-12, -5.8, 4.7]] as const) {
    expect(covers(edges, [x, (2.6 + top) / 2, z]), `the gable's upright at ${x}`).toBe(false);
    expect(covers(edges, [x, 2.6, z - 1]), `the line across the gable at ${x}`).toBe(false);
  }
  // The window wall: its top runs whole over all four pieces, the opening has its four sides, the joints have none.
  expect(between(edges, [64, 2.5, 13.2], [68, 2.5, 13.2])).toBeDefined();
  for (const side of [[65.5, 1.5, 13.2], [66.5, 1.5, 13.2], [66, 0.9, 13.2], [66, 2.1, 13.2]] as const) expect(covers(edges, side), `the opening at ${side.join()}`).toBe(true);
  for (const joint of [[65.5, 0.5, 13.2], [66.5, 0.5, 13.2], [65.5, 2.3, 13.2], [66.5, 2.3, 13]] as const) expect(covers(edges, joint), `the joint at ${joint.join()}`).toBe(false);
  // A ramp and its platform: no upright between their sides, and the bend from slope to top is a line.
  expect(covers(edges, [45, 0.5, 8])).toBe(false);
  expect(covers(edges, [45, 1, 6])).toBe(true);
});

test("the figure: the arm begins at the coat, the hem runs right round, and the gun has lines where it comes out of him and none inside", () => {
  const parts = bodySolids();
  expect(parts).toHaveLength(8);
  const edges = edgesOf(parts, "inside");
  // His coat's side is one plain face: no line on it above the hem and under its top.
  for (const z of [-0.06, 0, 0.06]) for (const y of [0.5, 0.86, 1]) expect(covers(edges, [0.245, y, z])).toBe(false);
  for (const x of [-0.2, -0.1, 0, 0.1, 0.2]) for (const z of [-0.14, 0.14]) expect(covers(edges, [x, 0.36, z]), `the hem at ${x}, ${z}`).toBe(true);
  // The bar goes through his chest, 12 cm each way from his middle: its lines as they are drawn, 16 of its own and four
  // round it at each of those two places, which show only with both the bar's side and the chest toward the camera.
  const { attributes, instanceCount } = ((figure()[1] as THREE.Mesh).children[0] as THREE.Mesh).geometry as THREE.InstancedBufferGeometry;
  expect(instanceCount).toBe(24);
  const read = (name: string, at: number): number[] => [0, 1, 2, 3].map((part) => (attributes[name] as THREE.BufferAttribute).getComponent(at, part));
  const round: number[] = [];
  for (let at = 0; at < 24; at += 1) {
    const [from, to] = [read("inkFrom", at)[2] ?? 0, read("inkTo", at)[2] ?? 0];
    expect(Math.min(from, to) >= 0.1199 || Math.max(from, to) <= -0.1199).toBe(true);
    if (read("inkKind", at)[0] === 1) round.push(from, to);
  }
  expect(round.map((z) => Number(z.toFixed(3))).sort()).toEqual([...Array(8).fill(-0.12), ...Array(8).fill(0.12)]);
});

/** What the shader makes of an edge (`inkMaterial`), from how much each of its faces turns toward the camera. */
function drawn({ kind }: Edge, one: number, two: number): "none" | "outline" | "inside" {
  if (kind === "contact" ? Math.min(one, two) <= 0 : Math.max(one, two) <= 0) return "none";
  return kind !== "edge" || Math.min(one, two) > 0 ? "inside" : "outline";
}

test("from his camera a free block is six outlines round three inside lines, and its three hidden edges are not drawn", () => {
  // The camera's own place about his soldier: 34.7 m back and 24.5 m up, turned 64 degrees (content/camera/follow.json).
  const turn = (64 * Math.PI) / 180;
  const eye: Vec = [34.7 * Math.sin(turn), 24.5, 34.7 * Math.cos(turn)];
  const count = { none: 0, outline: 0, inside: 0 };
  for (const edge of edgesOf([box([-1, 0, -1], [1, 2, 1])], "none")) {
    const toward = edge.faces.map((face) => dot(face, eye.map((value, axis) => value - (edge.a[axis] ?? 0)) as unknown as Vec));
    count[drawn(edge, toward[0] ?? 0, toward[1] ?? 0)] += 1;
  }
  expect(count).toEqual({ outline: 6, inside: 3, none: 3 });
});

test("the ink's geometry draws each edge once, and is measured by its edges and not by the strip it repeats", () => {
  const edges = edgesOf(yardSolids(), "none");
  const geometry = inkGeometry(edges);
  expect(geometry.instanceCount).toBe(edges.length);
  for (const name of ["inkFrom", "inkTo", "inkFaceOne", "inkFaceTwo", "inkKind"]) expect(geometry.getAttribute(name).count, name).toBe(edges.length);
  // The yard runs from x -12 to 75: a sphere about the strip alone would leave all of it out.
  const { boundingBox, boundingSphere } = geometry;
  expect([boundingBox?.min.x, boundingBox?.max.x]).toEqual([expect.closeTo(-12, 5), expect.closeTo(75.2, 5)]);
  for (const { a, b } of edges) for (const end of [a, b]) expect(boundingSphere?.distanceToPoint(new THREE.Vector3(...end)) ?? 1).toBeLessThan(-0.1);
  // At most eight vertex buffers, which is all WebGPU promises.
  expect(Object.keys(geometry.attributes).length).toBeLessThanOrEqual(8);
});
