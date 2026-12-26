// The look test page's stand-in: a small tracked vehicle of plain blocks and cylinders, made by the page's code (no
// model file, no image). It models no unit of the style sheet (that is change-set M's work) and has no name. Its
// parts are merged into one geometry, so every stroke lies in the stand-in's own space (the plan's revision 2, G7).
// Each triangle has its own three vertices and one paint weight, 0 or 1 (G8): 1 in the named recesses the game's
// camera sees at rest, and on undersides (the style sheet's rule 8d); the painted half hatches exactly there.
import * as THREE from "three/webgpu";

/** Which of the page's colours a triangle wears (values.ts): the body's red, the steel grey, the dark parts. */
export const TONE_BODY = 0;
export const TONE_STEEL = 1;
export const TONE_DARK = 2;

/** The recesses that carry paint, each where the game's camera sees it at rest (A6). */
export const RECESSES = ["vent well", "turret rim", "mantlet", "track wells"] as const;
export type Recess = (typeof RECESSES)[number];

/** One triangle as the tests read it: its face normal and middle in the stand-in's space, its paint, its recess. */
export interface Face {
  readonly normal: readonly [number, number, number];
  readonly middle: readonly [number, number, number];
  readonly paint: 0 | 1;
  readonly recess: Recess | "underside" | null;
  readonly tone: number;
}

export interface StandIn {
  /** Positions, normals, `lookPaint` (0 or 1) and `lookTone` (a TONE_ number), three vertices per triangle. */
  readonly geometry: THREE.BufferGeometry;
  readonly faces: readonly Face[];
}

type Rule = (normal: THREE.Vector3, middle: THREE.Vector3) => boolean;

interface Part {
  readonly shape: THREE.BufferGeometry;
  readonly at: readonly [number, number, number];
  readonly turnZ?: number;
  readonly tone: number;
  /** Which faces of the part belong to `recess`. */
  readonly inRecess?: Rule;
  readonly recess?: Recess;
}

const box = (x: number, y: number, z: number): THREE.BufferGeometry => new THREE.BoxGeometry(x, y, z);
const drum = (top: number, bottom: number, height: number, sides: number): THREE.BufferGeometry =>
  new THREE.CylinderGeometry(top, bottom, height, sides);
/** Faces that point toward a recess's middle: its walls and its floor. */
const toward = (x: number, y: number, z: number): Rule => {
  const middle = new THREE.Vector3(x, y, z);
  const to = new THREE.Vector3();
  return (normal, at) => normal.dot(to.subVectors(middle, at)) > 0;
};
const upward: Rule = (normal) => normal.y > 0.5;
const outward: Rule = (normal) => Math.abs(normal.z) > 0.5;
const aroundSide: Rule = (normal) => Math.abs(normal.y) < 0.5;

/** The parts, in metres: the stand-in faces +x, its width along z, standing on y = 0. */
function parts(): Part[] {
  const vent = toward(-1.55, 1.3, 0);
  const mantlet = toward(0.82, 1.68, 0);
  const list: Part[] = [
    { shape: box(4.6, 0.9, 2), at: [0, 0.8, 0], tone: TONE_BODY },
    { shape: box(4.9, 0.55, 0.5), at: [0, 0.275, 1.25], tone: TONE_DARK },
    { shape: box(4.9, 0.55, 0.5), at: [0, 0.275, -1.25], tone: TONE_DARK },
    { shape: box(4.7, 0.05, 0.3), at: [0, 1, 1.15], tone: TONE_BODY },
    { shape: box(4.7, 0.05, 0.3), at: [0, 1, -1.15], tone: TONE_BODY },
    // The track wells: the hull's side between the track's top and the fender, seen past the fender at rest.
    { shape: box(4.3, 0.4, 0.02), at: [0, 0.77, 1.01], tone: TONE_BODY, inRecess: outward, recess: "track wells" },
    { shape: box(4.3, 0.4, 0.02), at: [0, 0.77, -1.01], tone: TONE_BODY, inRecess: outward, recess: "track wells" },
    // The vent well on the engine deck: a sunken panel inside a low frame.
    { shape: box(1, 0.02, 1.2), at: [-1.55, 1.26, 0], tone: TONE_BODY, inRecess: upward, recess: "vent well" },
    { shape: box(1.16, 0.16, 0.08), at: [-1.55, 1.33, 0.64], tone: TONE_BODY, inRecess: vent, recess: "vent well" },
    { shape: box(1.16, 0.16, 0.08), at: [-1.55, 1.33, -0.64], tone: TONE_BODY, inRecess: vent, recess: "vent well" },
    { shape: box(0.08, 0.16, 1.2), at: [-0.99, 1.33, 0], tone: TONE_BODY, inRecess: vent, recess: "vent well" },
    { shape: box(0.08, 0.16, 1.2), at: [-2.11, 1.33, 0], tone: TONE_BODY, inRecess: vent, recess: "vent well" },
    // The turret on a narrower ring: the ring's side, under the turret's edge, is the turret rim.
    { shape: drum(0.8, 0.8, 0.16, 40), at: [-0.2, 1.33, 0], tone: TONE_BODY, inRecess: aroundSide, recess: "turret rim" },
    { shape: drum(0.86, 0.95, 0.55, 48), at: [-0.2, 1.685, 0], tone: TONE_BODY },
    // The mantlet: a socket on the turret's front, its back plate and the frame's inner faces.
    { shape: box(0.02, 0.36, 0.56), at: [0.78, 1.68, 0], tone: TONE_BODY, inRecess: mantlet, recess: "mantlet" },
    { shape: box(0.26, 0.06, 0.68), at: [0.9, 1.89, 0], tone: TONE_BODY, inRecess: mantlet, recess: "mantlet" },
    { shape: box(0.26, 0.06, 0.68), at: [0.9, 1.47, 0], tone: TONE_BODY, inRecess: mantlet, recess: "mantlet" },
    { shape: box(0.26, 0.36, 0.06), at: [0.9, 1.68, 0.31], tone: TONE_BODY, inRecess: mantlet, recess: "mantlet" },
    { shape: box(0.26, 0.36, 0.06), at: [0.9, 1.68, -0.31], tone: TONE_BODY, inRecess: mantlet, recess: "mantlet" },
    // The barrel, steel, along +x from the back plate.
    { shape: drum(0.09, 0.09, 2.4, 20), at: [1.99, 1.68, 0], turnZ: -Math.PI / 2, tone: TONE_STEEL },
  ];
  return list;
}

/** Builds the stand-in: one geometry, three vertices a triangle, each triangle with one paint weight. */
export function buildStandIn(): StandIn {
  const positions: number[] = [];
  const normals: number[] = [];
  const paint: number[] = [];
  const tone: number[] = [];
  const faces: Face[] = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const faceNormal = new THREE.Vector3();
  const middle = new THREE.Vector3();
  for (const part of parts()) {
    const shape = part.shape.toNonIndexed();
    part.shape.dispose();
    const placed = new THREE.Matrix4().compose(
      new THREE.Vector3(...part.at),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, part.turnZ ?? 0)),
      new THREE.Vector3(1, 1, 1),
    );
    shape.applyMatrix4(placed);
    const at = shape.getAttribute("position");
    const along = shape.getAttribute("normal");
    for (let first = 0; first < at.count; first += 3) {
      a.fromBufferAttribute(at, first);
      b.fromBufferAttribute(at, first + 1);
      c.fromBufferAttribute(at, first + 2);
      faceNormal.subVectors(c, b).cross(new THREE.Vector3().subVectors(a, b)).normalize();
      middle.copy(a).add(b).add(c).divideScalar(3);
      const inRecess = part.recess !== undefined && part.inRecess !== undefined && part.inRecess(faceNormal, middle);
      const under = !inRecess && part.tone !== TONE_DARK && faceNormal.y < -0.5;
      const weight: 0 | 1 = inRecess || under ? 1 : 0;
      for (let corner = 0; corner < 3; corner += 1) {
        positions.push(at.getX(first + corner), at.getY(first + corner), at.getZ(first + corner));
        normals.push(along.getX(first + corner), along.getY(first + corner), along.getZ(first + corner));
        paint.push(weight);
        tone.push(part.tone);
      }
      faces.push({
        normal: [faceNormal.x, faceNormal.y, faceNormal.z],
        middle: [middle.x, middle.y, middle.z],
        paint: weight,
        recess: inRecess ? (part.recess ?? null) : under ? "underside" : null,
        tone: part.tone,
      });
    }
    shape.dispose();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("lookPaint", new THREE.Float32BufferAttribute(paint, 1));
  geometry.setAttribute("lookTone", new THREE.Float32BufferAttribute(tone, 1));
  geometry.computeBoundingSphere();
  return { geometry, faces };
}
