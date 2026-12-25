import { UP } from "./rows.ts";

// The stand-in soldier's gun bar, as numbers both sides read (change-set 4c): the picture draws the bar from this box
// (render/soldiers.ts), and the sights' aim line starts at its tip (cast/line.ts), so the line leaves the gun
// where the gun is drawn. Its middle sits at the height his shots start from, the movement table's `gun_height_m`
// (change-set 4d's aim line, step b; held in the 32 bits it is drawn at by `stand-in-ties.test.mjs`). A placeholder
// with the stand-in: the real soldier and his weapons replace both, and where a shot starts is the simulation's own
// rule.

/** The height the stand-in's boxes are written at, in metres; the figure is scaled from it to the soldier's own height. */
export const DRAWN_HEIGHT_M = 1.8;

/** A box: its lowest and its highest corner, x, y, z in metres at the drawn height. The figure faces +z. */
export type Box = readonly [number, number, number, number, number, number];

/** The gun bar: 1.12 m long and 8 cm thick, held level on his right with its middle at his shots' height, pointing where he faces. */
export const GUN_BAR: Box = [0.13, 1.32, -0.2, 0.19, 1.4, 0.92];

/** The bar's tip at the drawn height: the middle of its far end, x, y, z from his feet while he faces +z. */
export const GUN_TIP: readonly [number, number, number] = [(GUN_BAR[0] + GUN_BAR[3]) / 2, (GUN_BAR[1] + GUN_BAR[4]) / 2, GUN_BAR[5]];

/** A gun that no shot has jolted. */
export const AT_REST = new Float32Array(1);

/**
 * Where the tip of a standing soldier's gun bar is drawn, x, y, z in metres into `out`. `pose` is the pose the frame
 * draws him by, as `soldier/rows.ts` writes it: his feet's x, y, z, his turn in radians (0 faces +z, a quarter turn
 * faces +x: the turn three gives an object about y) and his state. `heightM` is his own height, which scales the
 * figure. `jolt` holds how far back his gun stands this frame, in metres at the drawn height (shot/kick.ts; the
 * picture draws the bar by the same number). `false`, with nothing written, unless he is on his feet: a soldier who is
 * down lies on his side, and his gun points nowhere a line should start. Allocates nothing.
 */
export function gunTip(pose: Float32Array, heightM: number, out: Float32Array, jolt: Float32Array = AT_REST): boolean {
  if (pose[4] !== UP) return false;
  const scale = heightM / DRAWN_HEIGHT_M;
  const turn = pose[3] ?? 0;
  const sin = Math.sin(turn);
  const cos = Math.cos(turn);
  const ahead = GUN_TIP[2] - (jolt[0] ?? 0);
  out[0] = (pose[0] ?? 0) + scale * (GUN_TIP[0] * cos + ahead * sin);
  out[1] = (pose[1] ?? 0) + scale * GUN_TIP[1];
  out[2] = (pose[2] ?? 0) + scale * (ahead * cos - GUN_TIP[0] * sin);
  return true;
}
