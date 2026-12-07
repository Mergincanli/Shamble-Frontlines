// The economy scene's plan view: the map from above, north up, in greys only: the points, the places, the buildings at
// their cores with a health bar and their repair bots, the harvesters, and the viewer's marker with his hold bar.
// `planOps` turns a map and a view into drawing operations (pure, tested); `paint` only draws them. Every size and grey
// here is the page's own, not a rule.
import { PLACE } from "./codes.ts";
import type { At, SceneMap, SceneView } from "./view.ts";

/** The page's greys, each one number for red, green and blue alike: the scene has no other colour. */
export const GREYS = { paper: 250, place: 140, point: 115, building: 220, health: 60, harvester: 40, bought: 100, marker: 0, text: 25 } as const;

/** The page's type: the system's own fonts, no web font (economy.css names the same stack). */
export const FONT_STACK = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

/** The canvas in its own pixels, and the device's pixel ratio that sizes type, marks and margins. */
export interface Size {
  readonly width: number;
  readonly height: number;
  readonly ratio: number;
}

/** A drawing operation in canvas pixels: a box, filled or outlined, or a line of text at its baseline. */
export type Op =
  | { readonly kind: "box"; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly grey: number; readonly fill: boolean }
  | { readonly kind: "text"; readonly x: number; readonly y: number; readonly text: string; readonly px: number; readonly grey: number };

/** Map centimetres to canvas pixels: across `x0 + x × scale`, down `y0 - y × scale`, so north is up. */
export interface Fit {
  readonly scale: number;
  readonly x0: number;
  readonly y0: number;
}

/** The places' names on the plan, by `PLACE` code. */
const LABELS = ["Yard", "Terminal", "Station", "Building 1", "Building 2", "Building 3"];

/** The map's places and points inside the canvas, centred, `margin` pixels clear of each edge, north up. */
export function fit(map: SceneMap, width: number, height: number, margin: number): Fit {
  const spots = [...map.places, ...map.points];
  const xs = spots.map(({ x }) => x);
  const ys = spots.map(({ y }) => y);
  const [left, right, bottom, top] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.max(0, Math.min((width - 2 * margin) / Math.max(1, right - left), (height - 2 * margin) / Math.max(1, top - bottom)));
  return { scale, x0: (width - (right - left) * scale) / 2 - left * scale, y0: (height + (top - bottom) * scale) / 2 + bottom * scale };
}

/** The plan's drawing operations for a map and a view, painted in order. */
export function planOps(map: SceneMap, view: SceneView, size: Size): Op[] {
  const unit = size.ratio;
  const px = 12 * unit;
  const placed = fit(map, size.width, size.height, 100 * unit);
  const on = (at: At) => ({ x: placed.x0 + at.x * placed.scale, y: placed.y0 - at.y * placed.scale });
  const box = (at: At, side: number, grey: number, fill: boolean): Op => ({ kind: "box", x: at.x - side / 2, y: at.y - side / 2, w: side, h: side, grey, fill });
  const text = (x: number, y: number, words: string): Op => ({ kind: "text", x, y, text: words, px, grey: GREYS.text });
  const ops: Op[] = [{ kind: "box", x: 0, y: 0, w: size.width, h: size.height, grey: GREYS.paper, fill: true }];
  for (const point of map.points) ops.push(box(on(point), 8 * unit, GREYS.point, true));
  map.places.forEach((place, code) => {
    const at = on(place);
    const building = view.buildings[code - PLACE.CORE_0];
    if (code < PLACE.CORE_0 || building === undefined) {
      ops.push(box(at, 14 * unit, GREYS.place, false), text(at.x - 7 * unit, at.y + 7 * unit + px, LABELS[code] ?? ""));
      return;
    }
    // A building at its core, its health bar under it (its length by health), then its name and its repair bots.
    const side = 36 * unit;
    const [left, barTop, barHeight] = [at.x - side / 2, at.y + side / 2 + 4 * unit, 5 * unit];
    const share = map.buildingMax > 0 ? Math.min(1, building.health / map.buildingMax) : 0;
    ops.push(
      box(at, side, GREYS.building, true),
      box(at, side, GREYS.place, false),
      { kind: "box", x: left, y: barTop, w: side * share, h: barHeight, grey: GREYS.health, fill: true },
      { kind: "box", x: left, y: barTop, w: side, h: barHeight, grey: GREYS.place, fill: false },
      text(left, barTop + barHeight + px, `${LABELS[code] ?? ""}: ${building.bots} repair ${building.bots === 1 ? "bot" : "bots"}`),
    );
  });
  for (const harvester of view.harvesters) ops.push(box(on(harvester), 12 * unit, harvester.free ? GREYS.harvester : GREYS.bought, true));
  const here = map.places[view.place];
  if (here !== undefined) {
    // The viewer's marker around his place, and over it his hold's bar while a hold runs.
    const side = (view.place >= PLACE.CORE_0 ? 46 : 24) * unit;
    const at = on(here);
    const [left, barTop] = [at.x - side / 2, at.y - side / 2 - 9 * unit];
    ops.push(box(at, side, GREYS.marker, false));
    if (view.holdProgress > 0) {
      ops.push(
        { kind: "box", x: left, y: barTop, w: (side * Math.min(1000, view.holdProgress)) / 1000, h: 5 * unit, grey: GREYS.marker, fill: true },
        { kind: "box", x: left, y: barTop, w: side, h: 5 * unit, grey: GREYS.marker, fill: false },
      );
    }
  }
  return ops;
}

/** Draws the operations in order on a 2D context, each grey as one number for red, green and blue. */
export function paint(context: CanvasRenderingContext2D, ops: readonly Op[]): void {
  for (const op of ops) {
    const grey = `rgb(${op.grey} ${op.grey} ${op.grey})`;
    if (op.kind === "text") {
      context.fillStyle = grey;
      context.font = `${op.px}px ${FONT_STACK}`;
      context.fillText(op.text, op.x, op.y);
    } else if (op.fill) {
      context.fillStyle = grey;
      context.fillRect(op.x, op.y, op.w, op.h);
    } else {
      context.strokeStyle = grey;
      context.strokeRect(op.x, op.y, op.w, op.h);
    }
  }
}
