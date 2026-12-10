// The test pawn (EDITOR_V2.md section 8, E4; LEVEL-B2, "a draggable test pawn"; plan-e4 section 2.3): pure, tested in
// Node. His body's width and height from the build's movement table, standing on the highest top at its point as a
// placed spawn stands (play-copy.ts, `surfaceAt`), held inside the level's bounds on x and z, on whole millimetres. The
// page's helper, never the level's: nothing here makes a command, so it is no undo step and is never saved, copied or
// played. Select carries it by its ring in the plan view, its point moved by the drag and snapped as a spawn's carry is
// (spawn-drag.ts); a far zoom still finds it, by PAWN_PICK_PIXELS round its point.
import type { Movement } from "@shamble/client/map";
import type { LevelView } from "../document/level.ts";
import { surfaceAt } from "../document/play-copy.ts";
import type { Point } from "./drag.ts";
import { NO_SNAP_STEP, snap, toScreen, toWorld, type ViewTransform } from "./plan-math.ts";

/** A point of the world: x, y and z, in metres. */
export type Point3 = readonly [number, number, number];

/** The pawn as the plan view draws it: where his feet stand, and his body's radius. */
export interface PawnView {
  readonly at: Point3;
  readonly radius: number;
}

/** A carry of the pawn in the plan view: where it stood at the press, the press's world point and the pointer's. */
export interface PawnDrag {
  readonly kind: "pawn";
  readonly start: Point3;
  readonly from: Point;
  readonly to: Point;
}

/** The least radius on the screen a press finds the pawn by, in CSS pixels, whatever the zoom. */
export const PAWN_PICK_PIXELS = 8;

/** Whether a press at the canvas point sx, sy takes the pawn: within its body's radius on the screen, or PAWN_PICK_PIXELS. */
export function pawnAt(pawn: PawnView, view: ViewTransform, sx: number, sy: number): boolean {
  const [x, y] = toScreen(view, pawn.at[0], pawn.at[2]);
  return Math.hypot(x - sx, y - sy) <= Math.max(pawn.radius * view.scale, PAWN_PICK_PIXELS);
}

/** The pawn at x, z held inside the level's bounds on whole millimetres, standing on the highest top there. */
export function pawnHeld(level: LevelView, x: number, z: number): Point3 {
  const { min, max } = level.bounds;
  const [heldX, heldZ] = [Math.min(max[0], Math.max(min[0], snap(x, NO_SNAP_STEP))), Math.min(max[2], Math.max(min[2], snap(z, NO_SNAP_STEP)))];
  return [heldX, surfaceAt(level, heldX, heldZ), heldZ];
}

/** Where the pawn first stands: the plan view's centre, a canvas `width` by `height` in CSS pixels, held in. */
export const pawnFirst = (level: LevelView, view: ViewTransform, width: number, height: number): Point3 => pawnHeld(level, ...toWorld(view, width / 2, height / 2));

/** Where a carry puts the pawn: its point moved by the drag, snapped to `step` metres, then held in. */
export const pawnCarried = (level: LevelView, drag: PawnDrag, step: number): Point3 =>
  pawnHeld(level, snap(drag.start[0] + (drag.to[0] - drag.from[0]), step), snap(drag.start[2] + (drag.to[1] - drag.from[1]), step));

/** The label beside the cursor while the pawn is carried: where it would stand. */
export const pawnLabel = (at: Point3): string => `Pawn at x ${at[0].toFixed(3)} m, z ${at[2].toFixed(3)} m, standing at ${at[1].toFixed(3)} m`;

/** The status line when the pawn is shown: his sizes, from the movement table. */
export const pawnWords = (movement: Movement): string =>
  `The test pawn: ${2 * movement.body_radius_m} m wide and ${movement.body_height_m} m tall, his gun at ${movement.gun_height_m} m; he steps up ${movement.step_up_m} m and reaches ${movement.jump_reach_m} m (the movement table).`;
