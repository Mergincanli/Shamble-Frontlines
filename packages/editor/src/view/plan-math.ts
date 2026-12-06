// The plan view's math (EDITOR_V2.md section 8, E2; plan-e2 section 2, "The plan view"): pure, tested in Node. The
// view looks straight down: screen x is world x and screen y is world z, so +z points down the screen, as the game's
// camera looks along -z (scene.ts, `buildEmptyScene`). Positions snap in whole millimetres, the document's own grid
// (rules.ts, `onGrid`), so a snapped corner keeps the grid rule; Alt held snaps to the millimetre alone. The inspector's
// typed numbers sum through the same `exact`.
import type { Shape, Toward } from "@shamble/client/map";
import { CORNER_PER_METRE, metresOfMillimetres, onGrid } from "../document/rules.ts";

/** Where the plan view looks: the world x and z at the canvas's top left corner, and its CSS pixels per metre. */
export interface ViewTransform {
  readonly left: number;
  readonly top: number;
  readonly scale: number;
}

/** The zoom's reach, in CSS pixels per metre: 2 m a pixel at the farthest, 2.5 mm a pixel at the nearest. */
export const MIN_SCALE = 0.5;
export const MAX_SCALE = 400;

const clamp = (scale: number): number => Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));

/** A world point x, z on the canvas, in CSS pixels from its top left corner. */
export const toScreen = (view: ViewTransform, x: number, z: number): [number, number] => [(x - view.left) * view.scale, (z - view.top) * view.scale];

/** A point on the canvas, in CSS pixels from its top left corner, as world x and z. */
export const toWorld = (view: ViewTransform, sx: number, sy: number): [number, number] => [view.left + sx / view.scale, view.top + sy / view.scale];

/** The view zoomed by `factor` about the canvas point sx, sy, which stays over the same world point. */
export function zoomAbout(view: ViewTransform, sx: number, sy: number, factor: number): ViewTransform {
  const scale = clamp(view.scale * factor);
  const [x, z] = toWorld(view, sx, sy);
  return { left: x - sx / scale, top: z - sy / scale, scale };
}

/** The view moved with the pointer by dx, dy CSS pixels. */
export const panBy = (view: ViewTransform, dx: number, dy: number): ViewTransform => ({ left: view.left - dx / view.scale, top: view.top - dy / view.scale, scale: view.scale });

/** The view that shows a box's footprint (x and z of `min` and `max`) whole and centred in a canvas `width` by `height`, `margin` pixels clear around it. */
export function frame(box: { readonly min: readonly number[]; readonly max: readonly number[] }, width: number, height: number, margin = 24): ViewTransform {
  const [minX, minZ, maxX, maxZ] = [box.min[0] ?? 0, box.min[2] ?? 0, box.max[0] ?? 0, box.max[2] ?? 0];
  const scale = clamp(Math.min((width - 2 * margin) / Math.max(maxX - minX, 0.01), (height - 2 * margin) / Math.max(maxZ - minZ, 0.01)));
  return { left: (minX + maxX) / 2 - width / 2 / scale, top: (minZ + maxZ) / 2 - height / 2 / scale, scale };
}

/** `a + b - c`, in whole millimetres when all three lie on them, so a sum on the grid stays on it; else as doubles. */
export function exact(a: number, b: number, c: number): number {
  const [am, bm, cm] = [onGrid(a, CORNER_PER_METRE), onGrid(b, CORNER_PER_METRE), onGrid(c, CORNER_PER_METRE)];
  return am === null || bm === null || cm === null ? a + b - c : metresOfMillimetres(am + bm - cm);
}

/** A number of metres as the tool shows it: the shortest text that reads back as the same number, never "-0". */
export const shown = (value: number): string => String(value + 0);

/** `value` metres at the nearest whole `step` metres, in whole millimetres; a step under a millimetre snaps to the millimetre. */
export function snap(value: number, step: number): number {
  const millimetres = Math.max(1, Math.round(step * CORNER_PER_METRE));
  return metresOfMillimetres(Math.round((value * CORNER_PER_METRE) / millimetres) * millimetres);
}

/** The highest shape whose footprint holds the point x, z: the highest top, then the later in the list (drawn last). */
export function pick(shapes: readonly Shape[], x: number, z: number): Shape | null {
  let best: Shape | null = null;
  for (const shape of shapes) {
    const inside = x >= shape.min[0] && x <= shape.max[0] && z >= shape.min[2] && z <= shape.max[2];
    if (inside && (best === null || shape.max[1] >= best.max[1])) best = shape;
  }
  return best;
}

/** A footprint's eight handles: its corners and the middles of its sides, n being its -z side (the top of the screen). */
export type Handle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

/** Each handle with its place across the footprint on x and down it on z: 0 the low side, 1 the high side. */
export const HANDLES: readonly (readonly [Handle, number, number])[] = [
  ["nw", 0, 0],
  ["n", 0.5, 0],
  ["ne", 1, 0],
  ["e", 1, 0.5],
  ["se", 1, 1],
  ["s", 0.5, 1],
  ["sw", 0, 1],
  ["w", 0, 0.5],
];

/** A handle's point on the canvas, by its place across and down the shape's footprint. */
export const handlePoint = (shape: Shape, view: ViewTransform, across: number, down: number): [number, number] =>
  toScreen(view, shape.min[0] + (shape.max[0] - shape.min[0]) * across, shape.min[2] + (shape.max[2] - shape.min[2]) * down);

/** The handle of `shape` nearest the canvas point sx, sy within `reach` CSS pixels on each axis, or null. */
export function handleAt(shape: Shape, view: ViewTransform, sx: number, sy: number, reach = 6): Handle | null {
  let best: Handle | null = null;
  let nearest = reach;
  for (const [handle, across, down] of HANDLES) {
    const [hx, hy] = handlePoint(shape, view, across, down);
    const distance = Math.max(Math.abs(hx - sx), Math.abs(hy - sy));
    if (distance <= nearest) [best, nearest] = [handle, distance];
  }
  return best;
}

const QUARTER: Readonly<Record<Toward, Toward>> = { "+x": "+z", "+z": "-x", "-x": "-z", "-z": "+x" };

/** A ramp's side turned a quarter clockwise as the plan view shows it from above: +x, +z, -x, -z, then +x again. */
export const turnQuarter = (toward: Toward): Toward => QUARTER[toward];
