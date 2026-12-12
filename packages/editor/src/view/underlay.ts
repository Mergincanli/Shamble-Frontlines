// The sketch under the plan view (EDITOR_V2.md section 8, E4b; his LEVEL-B6, "A sketch image as see-through underlay", and
// section 3's trace sketches, "a photo of a paper sketch under the plan view, to draw over"): an image the page decoded from
// a file he chose (page/sketch.ts), laid on the level's ground by its low corner and its width in metres, its length along z
// following its own sides, drawn see-through over the regions and under the grid (view/plan.ts). It is the page's, never the
// level's: no command, no undo step, never saved, copied or played. Pure, tested in Node.
import type { Bounds } from "@shamble/client/map";
import { toScreen, type ViewTransform } from "./plan-math.ts";

/** An image's sides, in pixels. */
export interface Sides {
  readonly width: number;
  readonly height: number;
}

/** Where the sketch lies and how opaque it is: the x and z of its low corner and its width in metres, and its opacity, from 0 to 1. */
export interface Placement {
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly opacity: number;
}

/** The sketch as the plan view draws it: its image, its decoded sides, where it lies and how opaque it is. */
export interface Underlay extends Placement {
  readonly image: CanvasImageSource & Sides;
  /** The sides it was decoded at, which give its length: a bitmap shrunk to be drawn rounds its shorter side (TE-E4B-2). */
  readonly sides: Sides;
}

/** Where an image of `sides` lies fitted into the bounds' footprint, its sides' ratio kept and centred: its low corner and its width in metres. */
export function fitUnderlay(bounds: Bounds, sides: Sides): Pick<Placement, "x" | "z" | "width"> {
  const [wide, long] = [bounds.max[0] - bounds.min[0], bounds.max[2] - bounds.min[2]];
  const width = Math.min(wide, (long * sides.width) / sides.height);
  return { x: bounds.min[0] + (wide - width) / 2, z: bounds.min[2] + (long - (width * sides.height) / sides.width) / 2, width };
}

/** The sketch's rectangle on the canvas, in CSS pixels: the x and y of its top left corner, its width and its height. */
export function underlayRect(view: ViewTransform, underlay: Underlay): [number, number, number, number] {
  const [x, y] = toScreen(view, underlay.x, underlay.z);
  const width = underlay.width * view.scale;
  return [x, y, width, (width * underlay.sides.height) / underlay.sides.width];
}
