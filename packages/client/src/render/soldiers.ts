import * as THREE from "three/webgpu";
import { DOWN, NONE, POSE, ROWS } from "../soldier/rows.ts";
import { AT_REST, type Box, DRAWN_HEIGHT_M, GUN_BAR } from "../soldier/stand-in.ts";
import { edgesOf, inkGeometry, inkMaterial, solidsOf } from "./ink.ts";
import { LOOK, putTones } from "./look.ts";

// The plain stand-in soldiers (change-set 4c, step 4): one figure per row of a block, made once per match and placed
// each frame from the rows' poses (`soldier/rows.ts`). A stand-in shows where a soldier is, how tall he is and which
// way he faces, and nothing more: a few boxes in one mid grey with a darker gun bar (his GREY-COLOURS (a)); since the
// dummy and the hit every other soldier than the page's own in one plain second colour (a default for his veto), so
// a dummy is told from him at a glance. Since change-set 6.1 they are drawn in the comic look (`look.ts`, `ink.ts`):
// three flat tones, and their edges in black. The figure itself is still a placeholder that decides nothing of the
// look; the real soldier replaces this file.

const BODY_GREY = 0x8c8c8c;
/** Every other soldier's body: a muted brown, a stand-in his Brave check decides. */
export const OTHER_BODY = 0x9c6b4e;
const GUN_GREY = 0x2a2a2a;
/** How far a soldier who is down is lifted, at the drawn height: half the figure's width, so he lies on the floor. */
const LYING_LIFT_M = 0.25;

/** The body's boxes, at the drawn height (`soldier/stand-in.ts`); the figure faces +z. */
const BODY: readonly Box[] = [
  [-0.17, 0, -0.14, -0.03, 0.36, 0.12], // the boots
  [0.03, 0, -0.14, 0.17, 0.36, 0.12],
  [-0.25, 0.36, -0.14, 0.25, 1.07, 0.14], // the coat's skirt
  [-0.2, 1.07, -0.12, 0.2, 1.49, 0.12], // the chest
  [-0.245, 1.07, -0.06, -0.2, 1.49, 0.06], // the arms, from the coat's top up: lower, they were hidden in it and showed through
  [0.2, 1.07, -0.06, 0.245, 1.49, 0.06],
  [-0.09, 1.49, -0.1, 0.09, 1.66, 0.1], // the head
  [-0.1175, 1.66, -0.1175, 0.1175, 1.8, 0.1175], // the hat
];
/** The gun bar, from the numbers the sights' aim line's start is read from too (`soldier/stand-in.ts`). */
const GUN: readonly Box[] = [GUN_BAR];
/** What shows of the bar, behind the chest and before it: as two pieces, each gets a line where it comes out of him. */
const [LEFT, LOW, BUTT, RIGHT, HIGH, TIP] = GUN_BAR;
const GUN_ENDS: readonly Box[] = [[LEFT, LOW, BUTT, RIGHT, HIGH, -0.12], [LEFT, LOW, 0.12, RIGHT, HIGH, TIP]];

/** A box's vertices: six faces of two triangles. */
const BOX_VERTICES = 36;

/** One geometry of these boxes: flat faces, each facing outward. */
function boxes(parts: readonly Box[]): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  for (const [x0, y0, z0, x1, y1, z1] of parts) {
    // Each face: the axis its normal lies on, the normal's sign, and its four corners going round.
    const faces: readonly [number, number, readonly (readonly [number, number, number])[]][] = [
      [0, -1, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]],
      [0, 1, [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]]],
      [1, -1, [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]],
      [1, 1, [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]]],
      [2, -1, [[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]]],
      [2, 1, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]],
    ];
    for (const [axis, sign, [a, b, c, d]] of faces) {
      if (a === undefined || b === undefined || c === undefined || d === undefined) continue;
      for (const corner of [a, b, c, a, c, d]) {
        positions.push(...corner);
        normals.push(axis === 0 ? sign : 0, axis === 1 ? sign : 0, axis === 2 ? sign : 0);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  return geometry;
}

/** The stand-ins of one match: in the scene from `buildSoldiers` until `dispose`. */
export interface Soldiers {
  /** The group that holds every stand-in; the picture adds it to its scene and takes it out again. */
  readonly group: THREE.Group;
  /**
   * Places every stand-in by this frame's poses (`blendRows`): hidden where a row holds no soldier. `own` is the page's
   * own soldier's row (`ownSlot`; none by default): his body is grey, every other soldier's the second colour, and his
   * gun bar stands back along itself by `jolt`, in metres at the drawn height (`gunTip` reads the same number).
   * Allocates nothing.
   */
  place(poses: Float32Array, own?: number, jolt?: Float32Array): void;
  /**
   * The turn a row's stand-in is drawn at, in radians, read back from the figure itself and not from the poses it was
   * placed by; `null` while the row's figure is hidden. For the development report, which the browser tests read.
   */
  drawnTurn(row: number): number | null;
  /** The colour a row's body is drawn in, read back from its figure, 0xRRGGBB; `null` while the row's figure is hidden. */
  drawnBody(row: number): number | null;
  /** Frees the figure's and the ink's two geometries each, and the four materials, each once. */
  dispose(): void;
}

/** One stand-in per row, each `heightM` tall, all hidden until a frame places them. */
export function buildSoldiers(heightM: number): Soldiers {
  const body = boxes(BODY);
  const gun = boxes(GUN);
  const bodyMaterial = new THREE.MeshStandardNodeMaterial({ color: BODY_GREY, roughness: 1 });
  const otherMaterial = new THREE.MeshStandardNodeMaterial({ color: OTHER_BODY, roughness: 1 });
  const gunMaterial = new THREE.MeshStandardNodeMaterial({ color: GUN_GREY, roughness: 1 });
  for (const material of [bodyMaterial, otherMaterial, gunMaterial]) putTones(material);
  // The lines of the figure his boxes make together, and of the gun bar where his body does not hide it.
  const parts = solidsOf(body, BOX_VERTICES);
  const bodyInk = inkGeometry(edgesOf(parts, "inside"));
  const gunInk = inkGeometry(edgesOf(solidsOf(boxes(GUN_ENDS), BOX_VERTICES), "inside", parts));
  const ink = inkMaterial({ outlineM: LOOK.unitOutlineM, insideM: LOOK.insideM }, LOOK.ink);
  const scale = heightM / DRAWN_HEIGHT_M;
  const group = new THREE.Group();
  const roots: THREE.Group[] = [];
  const bodies: THREE.Mesh[] = [];
  const bars: THREE.Mesh[] = [];
  for (let row = 0; row < ROWS; row += 1) {
    const root = new THREE.Group();
    const figure = new THREE.Mesh(body, otherMaterial);
    const bar = new THREE.Mesh(gun, gunMaterial);
    figure.add(new THREE.Mesh(bodyInk, ink));
    bar.add(new THREE.Mesh(gunInk, ink));
    root.add(figure, bar);
    bars.push(bar);
    root.scale.setScalar(scale);
    // A soldier who is down is rolled onto his side and then turned: he lies on the floor, still facing his way.
    root.rotation.order = "YXZ";
    root.visible = false;
    roots.push(root);
    bodies.push(figure);
    group.add(root);
  }
  return {
    group,
    place(poses, own = -1, jolt = AT_REST): void {
      for (let row = 0; row < ROWS; row += 1) {
        const root = roots[row];
        const figure = bodies[row];
        const bar = bars[row];
        if (root === undefined || figure === undefined || bar === undefined) continue;
        const at = row * POSE;
        const state = poses[at + 4] ?? NONE;
        root.visible = state !== NONE;
        if (state === NONE) continue;
        const material = row === own ? bodyMaterial : otherMaterial;
        if (figure.material !== material) figure.material = material;
        bar.position.z = row === own ? -(jolt[0] ?? 0) : 0;
        const down = state === DOWN;
        root.position.set(poses[at] ?? 0, (poses[at + 1] ?? 0) + (down ? LYING_LIFT_M * scale : 0), poses[at + 2] ?? 0);
        root.rotation.set(0, poses[at + 3] ?? 0, down ? Math.PI / 2 : 0);
      }
    },
    drawnTurn(row): number | null {
      const root = roots[row];
      return root === undefined || !root.visible ? null : root.rotation.y;
    },
    drawnBody(row): number | null {
      const root = roots[row];
      const figure = bodies[row];
      if (root === undefined || figure === undefined || !root.visible) return null;
      return figure.material === bodyMaterial ? BODY_GREY : figure.material === otherMaterial ? OTHER_BODY : null;
    },
    dispose(): void {
      body.dispose();
      gun.dispose();
      bodyInk.dispose();
      gunInk.dispose();
      bodyMaterial.dispose();
      otherMaterial.dispose();
      gunMaterial.dispose();
      ink.dispose();
    },
  };
}
