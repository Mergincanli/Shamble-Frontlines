import * as THREE from "three/webgpu";
import { POSE, ROWS, UP } from "../soldier/rows.ts";

// The health bars (the walkers, Shoot's first half): a plain bar over each other soldier who stands and is hurt, flat
// to the screen, its bright part the health he has left. Over a whole soldier, one who is down and the page's own
// there is none. Drawn with the depth test, so a wall hides a bar, and of two bars the nearer one covers the other. A
// bar stands above the head, so its edge can show over a wall that only just hides the soldier: harmless over a dummy,
// and to be settled before a bar stands over a player. A stand-in (its numbers in shot/feel.json and its two colours
// are defaults for his veto): it decides nothing about whose bar a player sees online.
//
// One draw call for all of them, over one buffer made once: two quads a bar, its back and its bright part. A frame
// writes the corners of the bars it draws and makes nothing; with nobody hurt nothing is drawn or sent.

/**
 * The bright part's off-white and the back's near black: placeholders that decide nothing of the look. No green: a
 * bright light green means a teammate (LOOK_V2 §13), and the bar's length says the health, never its colour.
 */
export const BAR_LEFT = 0xf2eee2;
export const BAR_BACK = 0x161616;

/** The bars' numbers (feel.json): stand-ins his Brave check decides. */
export interface BarFeel {
  /** A bar's width and height, in metres, its dark edge included. */
  readonly health_bar_width_m: number;
  readonly health_bar_height_m: number;
  /** How wide the dark edge around the bright part is, in metres. */
  readonly health_bar_edge_m: number;
  /** How far the bar's middle stands above the soldier's head, in metres. */
  readonly health_bar_above_m: number;
}

/** How far the bright part stands before the back, toward the camera, in metres: enough that the depth test tells them apart. */
const BEFORE_M = 0.02;
const QUADS = 2 * ROWS;

/** The bars of one match: in the scene from `buildHealthBars` until `dispose`. */
export interface HealthBars {
  /** The one object that draws every bar; hidden while nobody is hurt. */
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicNodeMaterial>;
  /**
   * Places this frame's bars: over every row of `poses` (`blendRows`) that stands and whose health (`readHealth`,
   * hundredths of a point) is under the full one, but `own`, the page's own soldier's row. `camera` is the camera
   * this frame is drawn from, its world matrix up to date. Allocates nothing.
   */
  place(poses: Float32Array, health: Uint32Array, own: number, camera: THREE.Object3D): void;
  dispose(): void;
}

/** The bars over soldiers `bodyHeightM` tall whose full health is `fullPoints` points. */
export function buildHealthBars(feel: BarFeel, bodyHeightM: number, fullPoints: number): HealthBars {
  const corners = new THREE.Float32BufferAttribute(new Float32Array(QUADS * 12), 3);
  const colours = new Float32Array(QUADS * 12);
  const index = new Uint16Array(QUADS * 6);
  const [back, left] = [new THREE.Color(BAR_BACK), new THREE.Color(BAR_LEFT)];
  for (let quad = 0; quad < QUADS; quad += 1) {
    for (let corner = 0; corner < 4; corner += 1) (quad % 2 === 0 ? back : left).toArray(colours, quad * 12 + corner * 3);
    index.set([0, 1, 2, 0, 2, 3].map((corner) => quad * 4 + corner), quad * 6);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", corners);
  geometry.setAttribute("color", new THREE.BufferAttribute(colours, 3));
  geometry.setIndex(new THREE.BufferAttribute(index, 1));
  geometry.setDrawRange(0, 0);
  const material = new THREE.MeshBasicNodeMaterial({ color: 0xffffff, vertexColors: true });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.visible = false;
  const full = Math.round(fullPoints * 100);
  const halfWidth = feel.health_bar_width_m / 2;
  const halfHeight = feel.health_bar_height_m / 2;
  const edge = feel.health_bar_edge_m;
  const above = bodyHeightM + feel.health_bar_above_m;
  const at = corners.array;

  // The two quads about the bar's middle, along the screen: from x, to x, from y, to y, and how far toward the camera.
  // The bright one's second number is the health's, bar by bar. Numbers with a fraction go to `quad` through these
  // and never as arguments, which could make an object each (cast.ts's header).
  const backSize = Float64Array.of(-halfWidth, halfWidth, -halfHeight, halfHeight, 0);
  const leftSize = Float64Array.of(-halfWidth + edge, 0, -halfHeight + edge, halfHeight - edge, BEFORE_M);

  /** Writes quad `slot` of the buffer: `size` about the middle of the bar over row `row`. */
  function quad(slot: number, poses: Float32Array, row: number, axes: ArrayLike<number>, size: Float64Array): void {
    for (let corner = 0; corner < 4; corner += 1) {
      // Counter-clockwise as the camera sees it, so the face it draws is the one toward it.
      const x = size[corner === 0 || corner === 3 ? 0 : 1] ?? 0;
      const y = size[corner < 2 ? 2 : 3] ?? 0;
      for (let n = 0; n < 3; n += 1) {
        const middle = (poses[row * POSE + n] ?? 0) + (n === 1 ? above : 0);
        at[slot * 12 + corner * 3 + n] = middle + (axes[n] ?? 0) * x + (axes[4 + n] ?? 0) * y + (axes[8 + n] ?? 0) * (size[4] ?? 0);
      }
    }
  }

  return {
    mesh,
    place(poses, health, own, camera): void {
      // The camera's own right, up and way back, of length 1: the first three columns of its world matrix.
      const axes = camera.matrixWorld.elements;
      let quads = 0;
      for (let row = 0; row < ROWS; row += 1) {
        const has = health[row] ?? 0;
        if (row === own || poses[row * POSE + 4] !== UP || has >= full) continue;
        leftSize[1] = -halfWidth + edge + (2 * (halfWidth - edge) * has) / full;
        quad(quads, poses, row, axes, backSize);
        quad(quads + 1, poses, row, axes, leftSize);
        quads += 2;
      }
      mesh.visible = quads > 0;
      if (quads === 0) return;
      corners.needsUpdate = true;
      geometry.setDrawRange(0, quads * 6);
    },
    dispose(): void {
      geometry.dispose();
      material.dispose();
    },
  };
}
