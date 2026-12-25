// The plan view's drags as commands (EDITOR_V2.md section 8, E2; plan-e2 section 2, "The plan view"): pure, tested in
// Node. Box and Ramp draw a footprint between two snapped corners: a new box 3 m tall, a new ramp 1 m tall rising
// toward the drag's longer axis and its sign, each standing on the ground (the bounds' floor, where the game lays its
// ground: scene.ts, `buildMapFloor`) and no taller than the bounds hold. Select moves a shape, its footprint's low
// corner snapped and its size kept, and resizes it by one of its eight handles, the handle's sides snapped; a side
// dragged past the far one turns the footprint over. A drag that makes no footprint or changes nothing gives no
// command, and a command the rules refuse is the page's to say (tool.ts). Every number lies on whole millimetres
// (plan-math.ts, `snap` and `exact`), so what the mouse makes keeps the grid rule.
import type { Shape } from "@shamble/client/map";
import type { Command } from "../document/commands.ts";
import { nextId } from "../document/ids.ts";
import type { LevelView } from "../document/level.ts";
import { exact, type Handle, shown, snap } from "./plan-math.ts";

/** A point of the world as the plan view reads it: x and z, in metres. */
export type Point = readonly [number, number];

/** What the mouse makes in the plan view, from its press to where it is now. */
export type Drag =
  | { readonly kind: "draw"; readonly type: "box" | "ramp"; readonly from: Point; readonly to: Point }
  | { readonly kind: "move"; readonly shape: Shape; readonly from: Point; readonly to: Point }
  | { readonly kind: "resize"; readonly shape: Shape; readonly handle: Handle; readonly to: Point };

/** How tall a new box and a new ramp stand, in metres (defaults for his veto). */
export const BOX_HEIGHT = 3;
export const RAMP_HEIGHT = 1;

/** The sides each handle moves, on x and on z: -1 the low side, 1 the high side, 0 neither. */
const SIDES_OF: Readonly<Record<Handle, readonly [-1 | 0 | 1, -1 | 0 | 1]>> = {
  nw: [-1, -1],
  n: [0, -1],
  ne: [1, -1],
  e: [1, 0],
  se: [1, 1],
  s: [0, 1],
  sw: [-1, 1],
  w: [-1, 0],
};

type Three = [number, number, number];

/** A new box or ramp between the corners `from` and `to`, snapped to `step` metres; null when its footprint is flat. */
function drawn(type: "box" | "ramp", from: Point, to: Point, level: LevelView, step: number): Shape | null {
  const [fromX, fromZ, toX, toZ] = [snap(from[0], step), snap(from[1], step), snap(to[0], step), snap(to[1], step)];
  if (fromX === toX || fromZ === toZ) return null;
  const ground = level.bounds.min[1];
  const top = Math.min(exact(ground, type === "box" ? BOX_HEIGHT : RAMP_HEIGHT, 0), level.bounds.max[1]);
  const min: Three = [Math.min(fromX, toX), ground, Math.min(fromZ, toZ)];
  const max: Three = [Math.max(fromX, toX), top, Math.max(fromZ, toZ)];
  const id = nextId(level.shapes, type);
  if (type === "box") return { id, min, max, type };
  const [dx, dz] = [toX - fromX, toZ - fromZ];
  return { id, min, max, type, rises_toward: Math.abs(dx) >= Math.abs(dz) ? (dx > 0 ? "+x" : "-x") : dz > 0 ? "+z" : "-z" };
}

/** `shape` moved by the drag from `from` to `to`, its low corner snapped and its size kept; null when it stays. */
function moved(shape: Shape, from: Point, to: Point, step: number): Shape | null {
  const x = snap(shape.min[0] + (to[0] - from[0]), step);
  const z = snap(shape.min[2] + (to[1] - from[1]), step);
  if (x === shape.min[0] && z === shape.min[2]) return null;
  const min: Three = [x, shape.min[1], z];
  const max: Three = [exact(x, shape.max[0], shape.min[0]), shape.max[1], exact(z, shape.max[2], shape.min[2])];
  return { ...shape, min, max };
}

/** `shape` with the sides of `handle` dragged to `to`, snapped; null when its footprint turns flat or stays. */
function resized(shape: Shape, handle: Handle, to: Point, step: number): Shape | null {
  const [alongX, alongZ] = SIDES_OF[handle];
  const [x, z] = [snap(to[0], step), snap(to[1], step)];
  const [lowX, highX] = alongX < 0 ? [x, shape.max[0]] : alongX > 0 ? [shape.min[0], x] : [shape.min[0], shape.max[0]];
  const [lowZ, highZ] = alongZ < 0 ? [z, shape.max[2]] : alongZ > 0 ? [shape.min[2], z] : [shape.min[2], shape.max[2]];
  const min: Three = [Math.min(lowX, highX), shape.min[1], Math.min(lowZ, highZ)];
  const max: Three = [Math.max(lowX, highX), shape.max[1], Math.max(lowZ, highZ)];
  if (min[0] === max[0] || min[2] === max[2]) return null;
  if (min[0] === shape.min[0] && min[2] === shape.min[2] && max[0] === shape.max[0] && max[2] === shape.max[2]) return null;
  return { ...shape, min, max };
}

/** The shape a drag makes with the snap step `step`, in metres, or null when it makes no footprint or changes nothing. */
export function dragShape(drag: Drag, level: LevelView, step: number): Shape | null {
  switch (drag.kind) {
    case "draw":
      return drawn(drag.type, drag.from, drag.to, level, step);
    case "move":
      return moved(drag.shape, drag.from, drag.to, step);
    case "resize":
      return resized(drag.shape, drag.handle, drag.to, step);
  }
}

/** The one command a drag gives: an add for a drawn shape, a change for a moved or resized one; null for none. */
export function dragCommand(drag: Drag, level: LevelView, step: number): Command | null {
  const shape = dragShape(drag, level, step);
  if (shape === null) return null;
  return drag.kind === "draw" ? { kind: "add", list: "shapes", value: shape } : { kind: "change", list: "shapes", id: drag.shape.id, value: shape };
}

/** A move along one axis, its sign always written. */
const signed = (value: number): string => (value > 0 ? `+${shown(value)}` : shown(value));

/** The live label beside the cursor for `shape`, the drag's shape: its width by length, or for a move how far on x and z. */
export function dragLabel(drag: Drag, shape: Shape): string {
  if (drag.kind === "move") return `x ${signed(exact(shape.min[0], 0, drag.shape.min[0]))} m, z ${signed(exact(shape.min[2], 0, drag.shape.min[2]))} m`;
  return `${shown(exact(shape.max[0], 0, shape.min[0]))} × ${shown(exact(shape.max[2], 0, shape.min[2]))} m`;
}
