import * as THREE from "three/webgpu";
import { dot, materialColor, normalWorld, select, vec3, vec4 } from "three/tsl";
import { edgesOf, inkGeometry, inkMaterial, solidsOf } from "./ink.ts";
import { disposeFloor, type Floor, type FloorKind } from "./scene.ts";

// The comic look in the game (change-set 6.1; LOOK_V2 sections 6, 11 and 12): black lines, three flat tones and one
// sun, on the match's floor and on the stand-ins (`soldiers.ts`). The floor is still built by `scene.ts`, which the
// level tool shares and which knows nothing of this; it is dressed here, for the game's picture alone.

/**
 * The look's values. His: the outline's and the inside line's start widths, 5.5 and 2.4 pixels at 1080p where his
 * soldier stands (LOOK_V2 section 12), black, and units outlined thicker than buildings. Everything else is a default
 * for his veto.
 */
export const LOOK = {
  ink: 0x000000,
  /** In metres, at 113 pixels a metre where his soldier stands: 5.5, 4 and 2.4 pixels. */
  unitOutlineM: 0.0485,
  blockOutlineM: 0.0353,
  insideM: 0.0212,
  /** The way to the sun, x, y, z. From his camera a block shows its top, its +x and its +z side: one tone each. */
  sunToward: [0.3, 0.9, -0.32],
  /** A face is lit where it faces the sun by more than the first of these cosines, and in shadow under the second. */
  toneEdges: [0.37, 0],
  /** Lit, mid and shadow: each a share of the thing's own colour, in linear light, and the light's tint on it. */
  tones: [
    { share: 1, tint: 0xfff4e6 },
    { share: 0.68, tint: 0xeef1f8 },
    { share: 0.42, tint: 0xeef1f8 },
  ],
  /**
   * The yard's greys, lifted so that black lines show on them: the grey `scene.ts` gives, and the grey drawn. One
   * rising curve, so what was lighter stays lighter: the ground, the street, the grass, the lowest block, the tallest.
   */
  greys: [
    [0x3c, 0x66],
    [0x40, 0x6a],
    [0x50, 0x72],
    [0x70, 0x80],
    [0xd8, 0xd8],
  ],
  /** The 1 m grid, close to the ground's grey: black lines are for units and buildings. */
  grid: 0x5a5a5a,
} as const;

/** The grey a floor's own grey is drawn as (0 to 255), along the curve above; past its ends, the end's. */
export function liftedGrey(grey: number): number {
  const curve = LOOK.greys;
  const next = curve.findIndex(([from]) => grey <= from);
  if (next === 0) return curve[0][1];
  const [low, high] = [curve[next - 1], curve[next]];
  if (low === undefined || high === undefined) return curve[curve.length - 1]?.[1] ?? grey;
  return Math.round(low[1] + ((grey - low[0]) / (high[0] - low[0])) * (high[1] - low[1]));
}

/**
 * Three flat tones by how a face stands to the sun, on the colour the material has already: what is drawn stays the
 * material's own `color`, which the inventory reads. No scene light touches it. In `outputNode` and not in `colorNode`:
 * three runs a material's `colorNode` again when it draws a shadow map, which is to come (change-set 6.2).
 */
export function putTones(material: THREE.MeshStandardNodeMaterial): void {
  const facing = dot(normalWorld, vec3(...LOOK.sunToward).normalize());
  const [lit, mid, shadow] = LOOK.tones.map(({ share, tint }) => {
    const { r, g, b } = new THREE.Color(tint);
    return vec3(r * share, g * share, b * share);
  });
  if (lit === undefined || mid === undefined || shadow === undefined) return;
  const tone = select(facing.greaterThan(LOOK.toneEdges[0]), lit, select(facing.greaterThan(LOOK.toneEdges[1]), mid, shadow));
  material.lights = false;
  material.outputNode = vec4(materialColor.mul(tone), 1);
  // Each face stands back by how steeply it runs away from the eye. A face seen edge-on changes its depth so fast that
  // rounding inside one pixel set it before what hides it: a light hair over a coat or a line. One step more than it
  // stood back already: by those steps the floor keeps its ground under its patches (`scene.ts`).
  material.polygonOffsetFactor += 1;
  material.polygonOffset = true;
}

/** What the picture draws a match on: a floor and all that is drawn with it, put in, taken out and freed as one. */
export interface Ground {
  /** The floor alone: what the inventory reads. */
  readonly floor: Floor;
  readonly group: THREE.Object3D;
  dispose(): void;
}

/** A floor as it is, without the look: the empty one, before a match. */
export const plainGround = (floor: Floor): Ground => ({ floor, group: floor, dispose: () => disposeFloor(floor) });

/** A match's floor in the look: its greys lifted, in tones, its grid calmed, and the ink of all its blocks as one drawing. */
export function dressedGround(floor: Floor): Ground {
  const dressed = new Set<THREE.Material>();
  for (const object of floor.children) {
    if (object instanceof THREE.LineSegments) (object.material as THREE.LineBasicNodeMaterial).color.set(LOOK.grid);
    if (!(object instanceof THREE.Mesh) || dressed.has(object.material as THREE.Material)) continue;
    // Blocks of one grey share a material: it is lifted once.
    const material = object.material as THREE.MeshStandardNodeMaterial;
    dressed.add(material);
    material.color.set(liftedGrey(material.color.getHex() & 0xff) * 0x010101);
    putTones(material);
  }
  const blocks = floor.children.filter((object): object is THREE.Mesh => object instanceof THREE.Mesh && ((object.userData as { kind: FloorKind }).kind === "box" || (object.userData as { kind: FloorKind }).kind === "ramp"));
  const ink = new THREE.Mesh(
    inkGeometry(edgesOf(blocks.flatMap((block) => solidsOf(block.geometry as THREE.BufferGeometry)), "none")),
    inkMaterial({ outlineM: LOOK.blockOutlineM, insideM: LOOK.insideM }, LOOK.ink),
  );
  ink.name = "ink";
  const group = new THREE.Group();
  group.add(floor, ink);
  return {
    floor,
    group,
    dispose(): void {
      disposeFloor(floor);
      ink.geometry.dispose();
      ink.material.dispose();
    },
  };
}
