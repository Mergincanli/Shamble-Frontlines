import * as THREE from "three/webgpu";
import { expect, test } from "vitest";
import mapText from "../../../../content/maps/test-scene.json?raw";
import type { MapDocument } from "@shamble/types";
import { readInventory } from "./inventory.ts";
import { dressedGround, liftedGrey, LOOK, plainGround } from "./look.ts";
import { buildEmptyScene, buildMapFloor } from "./scene.ts";
import { buildSoldiers, OTHER_BODY } from "./soldiers.ts";

const map = JSON.parse(mapText) as MapDocument;
const HIS_BODY = 0x8c8c8c;
type Tone = 0 | 1 | 2;

/** How light a colour looks in one of the three tones: its luminance, and its CIE lightness (0 to 100). */
function luminance(hex: number, tone: Tone): number {
  const { share, tint } = LOOK.tones[tone];
  const [colour, light] = [new THREE.Color(hex), new THREE.Color(tint)];
  return share * (0.2126 * colour.r * light.r + 0.7152 * colour.g * light.g + 0.0722 * colour.b * light.b);
}
const lightness = (hex: number, tone: Tone): number => 116 * Math.cbrt(luminance(hex, tone)) - 16;
/** The contrast of two luminances, 1 to 21 (WCAG 2). */
const contrast = (one: number, two: number): number => (Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05);
/** The tone of a face that looks this way. */
function toneOf(x: number, y: number, z: number): Tone {
  const facing = new THREE.Vector3(x, y, z).normalize().dot(new THREE.Vector3(...LOOK.sunToward).normalize());
  return facing > LOOK.toneEdges[0] ? 0 : facing > LOOK.toneEdges[1] ? 1 : 2;
}
const grey = (level: number): number => level * 0x010101;

test("one sun: from his camera a block's top, its +x and its +z side are three tones, and from the far side three again", () => {
  expect([toneOf(0, 1, 0), toneOf(1, 0, 0), toneOf(0, 0, 1)]).toEqual([0, 1, 2]);
  expect([toneOf(0, 1, 0), toneOf(0, 0, -1), toneOf(-1, 0, 0)]).toEqual([0, 1, 2]);
  // The slopes of both houses' roofs are lit, also the ones that face away from the sun.
  for (const [run, rise] of [[2.2, 2.1], [1.9, 1.7]] as const) expect([toneOf(0, run, rise), toneOf(0, run, -rise)]).toEqual([0, 0]);
});

test("the tones stand apart on every block and body, and no body goes darker than his rule for units", () => {
  for (const colour of [...[0x70, 0xa0, 0xd8].map((level) => grey(liftedGrey(level))), HIS_BODY, OTHER_BODY]) {
    expect(lightness(colour, 0) - lightness(colour, 1), colour.toString(16)).toBeGreaterThan(8);
    expect(lightness(colour, 1) - lightness(colour, 2), colour.toString(16)).toBeGreaterThan(8);
  }
  // LOOK_V2 section 11: "no large unit area is darker than about lightness 30".
  for (const body of [HIS_BODY, OTHER_BODY]) expect(lightness(body, 2)).toBeGreaterThan(30);
});

test("the greys are lifted along one rising curve, so black lines and the yellow aim line both show on the ground", () => {
  const levels = Array.from({ length: 256 }, (_, level) => liftedGrey(level));
  for (let level = 1; level < 256; level += 1) expect(levels[level]).toBeGreaterThanOrEqual(levels[level - 1] ?? 0);
  for (const [from, to] of LOOK.greys) expect(liftedGrey(from)).toBe(to);
  // Street and grass, each under the lowest block.
  const [street, grass, block] = [liftedGrey(0x40), liftedGrey(0x50), liftedGrey(0x70)];
  expect(street < grass && grass < block).toBe(true);
  const aimLine = new THREE.Color(0xf2c230);
  const yellow = 0.2126 * aimLine.r + 0.7152 * aimLine.g + 0.0722 * aimLine.b;
  for (const level of [street, grass]) {
    expect(contrast(luminance(grey(level), 0), 0)).toBeGreaterThan(3);
    expect(contrast(luminance(grey(level), 0), yellow)).toBeGreaterThan(3);
  }
});

test("a match's floor is dressed whole: every face in tones on the grey it is drawn in, which the inventory reads", () => {
  const plain = readInventory(buildMapFloor(map));
  const ground = dressedGround(buildMapFloor(map));
  const read = readInventory(ground.floor);
  expect(read.map(({ id }) => id)).toEqual(plain.map(({ id }) => id));
  expect(read.map((object) => object.grey)).toEqual(plain.map((object) => grey(liftedGrey(object.grey & 0xff))));
  expect(read.map(({ points }) => points)).toEqual(plain.map(({ points }) => points));
  for (const object of ground.floor.children) {
    if (!(object instanceof THREE.Mesh)) continue;
    const material = object.material as THREE.MeshStandardNodeMaterial;
    expect([material.lights, material.outputNode !== null, material.colorNode], object.name).toEqual([false, true, null]);
  }
  // Each face stands one step further back than it was built: a hidden face seen edge-on shows no light hair, and the
  // ground stays under its patches and the patches under the grid.
  const stepsOf = (floor: THREE.Object3D): number[] =>
    floor.children.flatMap((object) => (object instanceof THREE.Mesh ? [(object.material as THREE.Material).polygonOffsetFactor] : []));
  const built = stepsOf(buildMapFloor(map));
  expect(new Set(built)).toEqual(new Set([2, 1, 0]));
  expect(stepsOf(ground.floor)).toEqual(built.map((step) => step + 1));
  for (const object of ground.floor.children) if (object instanceof THREE.Mesh) expect((object.material as THREE.Material).polygonOffset).toBe(true);
  // The ink stands beside the floor, not in it, and throws no shadow when shadows come.
  expect(ground.group.children.map(({ name }) => name)).toEqual(["", "ink"]);
  expect(ground.group.children[1]?.castShadow).toBe(false);
  // The figures' three materials too, and the empty floor is left as it was.
  const soldiers = buildSoldiers(1.8);
  soldiers.group.traverse((object) => {
    if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardNodeMaterial) expect([object.material.lights, object.material.outputNode !== null]).toEqual([false, true]);
  });
  soldiers.dispose();
  const { floor } = buildEmptyScene();
  expect(plainGround(floor).group).toBe(floor);
  expect(((floor.children[0] as THREE.Mesh).material as THREE.MeshStandardNodeMaterial).outputNode).toBe(null);
});

test("a dressed floor and its ink are freed together, each thing once", () => {
  const ground = dressedGround(buildMapFloor(map));
  const things = new Set<THREE.BufferGeometry | THREE.Material>();
  ground.group.traverse((object) => {
    if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) things.add(object.geometry as THREE.BufferGeometry).add(object.material as THREE.Material);
  });
  const freed: unknown[] = [];
  for (const thing of things) (thing as THREE.Material).addEventListener("dispose", () => freed.push(thing));
  ground.dispose();
  expect(freed).toHaveLength(things.size);
  expect(new Set(freed)).toEqual(things);
});
