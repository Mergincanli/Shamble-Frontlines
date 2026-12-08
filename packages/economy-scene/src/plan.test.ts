import { expect, test } from "vitest";
import { BENCH_MAP } from "./bench-map.ts";
import css from "./economy.css?raw";
import { PLACE, REFUSED } from "./codes.ts";
import { fit, FONT_STACK, GREYS, type Op, paint, planOps } from "./plan.ts";
import type { SceneMap, SceneView } from "./view.ts";

const MAP: SceneMap = {
  kind: "map",
  places: [
    { x: 0, y: 0 },
    { x: 2000, y: 0 },
    { x: -1000, y: 500 },
    { x: 3000, y: 2000 },
    { x: -2000, y: 2500 },
    { x: 500, y: -1500 },
  ],
  points: [{ x: 6000, y: 3000 }],
  buildings: 3,
  buildingMax: 1000,
  repairBotPrice: 300,
  botsPerBuilding: 2,
};
const VIEW: SceneView = {
  kind: "view",
  tick: 90,
  wallet: 0,
  place: PLACE.CORE_0,
  holding: true,
  lastAsk: "hold",
  holdProgress: 0,
  nextPrice: 1000,
  mapFull: false,
  refusal: REFUSED.NONE,
  harvesters: [
    { x: 3000, y: 1500, free: true },
    { x: 0, y: 0, free: false },
  ],
  buildings: [
    { health: 750, bots: 1 },
    { health: 1000, bots: 0 },
    { health: 0, bots: 2 },
  ],
  events: [],
};
const SIZE = { width: 1440, height: 960, ratio: 2 };
type Box = Extract<Op, { kind: "box" }>;
const boxes = (ops: Op[], grey: number) => ops.filter((op): op is Box => op.kind === "box" && op.grey === grey);
const texts = (ops: Op[]) => ops.flatMap((op) => (op.kind === "text" ? [op.text] : []));
const centre = (box: Box) => ({ x: box.x + box.w / 2, y: box.y + box.h / 2 });

test("the map fits inside the canvas's margin, centred on the limiting side, north up", () => {
  const placed = fit(MAP, 1000, 600, 50);
  const spots = [...MAP.places, ...MAP.points].map(({ x, y }) => ({ x: placed.x0 + x * placed.scale, y: placed.y0 - y * placed.scale }));
  const ys = spots.map(({ y }) => y);
  for (const { x, y } of spots) {
    expect(x).toBeGreaterThanOrEqual(50 - 1e-9);
    expect(x).toBeLessThanOrEqual(950 + 1e-9);
    expect(y).toBeGreaterThanOrEqual(50 - 1e-9);
    expect(y).toBeLessThanOrEqual(550 + 1e-9);
  }
  // The map is 4,500 cm from north to south and 8,000 across: the height limits it, and it fills it.
  expect([Math.min(...ys), Math.max(...ys)].map((y) => Math.round(y))).toEqual([50, 550]);
  // North up: the point (3,000 cm north) is above the southernmost place (1,500 cm south).
  expect(spots[6]?.y).toBeLessThan(spots[PLACE.CORE_2]?.y ?? 0);
});

test("greys only: every operation one grey from 0 to 255, the paper first, every box inside the canvas", () => {
  const ops = planOps(MAP, VIEW, SIZE);
  expect(ops[0]).toEqual({ kind: "box", x: 0, y: 0, w: 1440, h: 960, grey: GREYS.paper, fill: true });
  for (const grey of [...Object.values(GREYS), ...ops.map((op) => op.grey)]) expect(Number.isInteger(grey) && grey >= 0 && grey <= 255).toBe(true);
  for (const op of ops) {
    expect(Math.min(op.x, op.y)).toBeGreaterThanOrEqual(0);
    if (op.kind === "box") expect(op.x + op.w <= SIZE.width && op.y + op.h <= SIZE.height).toBe(true);
    else expect(op.x < SIZE.width && op.y <= SIZE.height && op.px === 24).toBe(true);
  }
});

test("a building's health bar is as long as its health, under its box at its core; its number in its box, its repair bots squares in it", () => {
  const ops = planOps(MAP, VIEW, SIZE);
  expect(boxes(ops, GREYS.health).map(({ w }) => w)).toEqual([54, 72, 0]);
  const buildingBoxes = boxes(ops, GREYS.building);
  expect(buildingBoxes.map(({ w }) => w)).toEqual([72, 72, 72]);
  boxes(ops, GREYS.health).forEach((bar, i) => {
    expect(bar.x).toBeCloseTo(buildingBoxes[i]?.x ?? Number.NaN);
    expect(bar.y).toBeGreaterThan((buildingBoxes[i]?.y ?? 0) + 72);
  });
  // The places' tags (the page's legend names them), then each building's number.
  expect(texts(ops)).toEqual(["Y", "T", "S", "1", "2", "3"]);
  const bots = boxes(ops, GREYS.bot);
  expect(buildingBoxes.map((building) => bots.filter((bot) => within(rectOf(bot), rectOf(building))).length)).toEqual([1, 0, 2]);
});

test("each harvester a box where it is, the free one darker; the viewer's marker around his place; the hold bar by its progress", () => {
  const ops = planOps(MAP, VIEW, SIZE);
  // The margin is 40 CSS pixels: 80 at the ratio of 2.
  const placed = fit(MAP, SIZE.width, SIZE.height, 80);
  const on = (x: number, y: number) => ({ x: placed.x0 + x * placed.scale, y: placed.y0 - y * placed.scale });
  const [free, bought] = [boxes(ops, GREYS.harvester), boxes(ops, GREYS.bought)];
  expect([free.length, bought.length, free[0]?.w]).toEqual([1, 1, 24]);
  expect(centre(free[0] as Box)).toEqual(on(3000, 1500));
  expect(centre(bought[0] as Box)).toEqual(on(0, 0));
  expect(boxes(ops, GREYS.marker)).toEqual([{ kind: "box", ...shift(on(3000, 2000), 92), grey: GREYS.marker, fill: false }]);
  const holding = boxes(planOps(MAP, { ...VIEW, holdProgress: 250 }, SIZE), GREYS.marker);
  expect(holding.map(({ w, fill }) => [w, fill])).toEqual([
    [92, false],
    [23, true],
    [92, false],
  ]);
  // Away from a core the marker is smaller.
  expect(boxes(planOps(MAP, { ...VIEW, place: PLACE.TERMINAL }, SIZE), GREYS.marker).map(({ w }) => w)).toEqual([48]);
});

/** A box of side `side` centred on `at`. */
function shift(at: { x: number; y: number }, side: number) {
  return { x: at.x - side / 2, y: at.y - side / 2, w: side, h: side };
}

test("paint draws each operation in order, its grey one number for red, green and blue", () => {
  const calls: string[] = [];
  const context = {
    set fillStyle(value: string) {
      calls.push(`fill ${value}`);
    },
    set strokeStyle(value: string) {
      calls.push(`stroke ${value}`);
    },
    set font(value: string) {
      calls.push(`font ${value}`);
    },
    set textAlign(value: string) {
      calls.push(`align ${value}`);
    },
    fillRect: (...box: number[]) => calls.push(`fillRect ${box.join(" ")}`),
    strokeRect: (...box: number[]) => calls.push(`strokeRect ${box.join(" ")}`),
    fillText: (text: string, x: number, y: number) => calls.push(`fillText ${text} ${x} ${y}`),
  } as unknown as CanvasRenderingContext2D;
  paint(context, [
    { kind: "box", x: 1, y: 2, w: 3, h: 4, grey: 10, fill: true },
    { kind: "box", x: 5, y: 6, w: 7, h: 8, grey: 20, fill: false },
    { kind: "text", x: 9, y: 10, text: "Y", px: 24, grey: 30, align: "start" },
    { kind: "text", x: 11, y: 12, text: "2", px: 24, grey: 30, align: "center" },
  ]);
  expect(calls).toEqual([
    "fill rgb(10 10 10)",
    "fillRect 1 2 3 4",
    "stroke rgb(20 20 20)",
    "strokeRect 5 6 7 8",
    "fill rgb(30 30 30)",
    `font 24px ${FONT_STACK}`,
    "align start",
    "fillText Y 9 10",
    "fill rgb(30 30 30)",
    `font 24px ${FONT_STACK}`,
    "align center",
    "fillText 2 11 12",
  ]);
});

/** A rectangle in canvas pixels, by its edges. */
interface Rect {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}
const rectOf = (box: Box): Rect => ({ left: box.x, top: box.y, right: box.x + box.w, bottom: box.y + box.h });
/** The box a line of text may ink: 0.75 em a character across (wider than the stack's widest capital or digit, which
 * Arial and Helvetica draw 0.667 em wide), from 0.8 em above its baseline to 0.2 em below (capitals and digits only). */
const inkOf = (op: Extract<Op, { kind: "text" }>): Rect => {
  const wide = 0.75 * op.px * op.text.length;
  const left = op.align === "center" ? op.x - wide / 2 : op.x;
  return { left, top: op.y - 0.8 * op.px, right: left + wide, bottom: op.y + 0.2 * op.px };
};
const meet = (a: Rect, b: Rect): boolean => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const within = (a: Rect, b: Rect): boolean => a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom;

/**
 * The plan's canvas in CSS pixels in a window `window` pixels wide, by economy.css: the body at most 1,200 wide inside
 * 16 of padding; above 900, two columns, the plan's 2fr beside the panel's 1fr of at least 260 with a gap of 16, the
 * canvas 3:2; at 900 and under, one column, the canvas 3:4, as the map is taller than wide.
 */
function canvasAt(window: number): { width: number; height: number } {
  const content = Math.min(1200, window - 32);
  const width = window > 900 ? Math.min(((content - 16) * 2) / 3, content - 16 - 260) : content;
  return { width, height: window > 900 ? (width * 2) / 3 : (width * 4) / 3 };
}
/** `canvasAt`'s numbers in the sheet, each read in its own rule: the body, the two columns, the plan, the one column. */
const SHEET =
  /body \{[^}]*max-width: (\d+)px;[^}]*padding: (\d+)px;[\s\S]*?\.scene \{[^}]*grid-template-columns: minmax\(0, (\d+)fr\) minmax\((\d+)px, (\d+)fr\);[^}]*gap: (\d+)px;[\s\S]*?\.plan \{[^}]*aspect-ratio: (\d+) \/ (\d+);[\s\S]*?@media \(max-width: (\d+)px\) \{[\s\S]*?\.plan \{[^}]*aspect-ratio: (\d+) \/ (\d+);/;

test("on the bench's own map, at each layout's widest and narrowest canvas, no mark or tag runs into another, wherever the viewer stands", () => {
  expect(css.match(SHEET)?.slice(1).map(Number)).toEqual([1200, 16, 2, 260, 1, 16, 3, 2, 900, 3, 4]);
  expect([1280, 1024, 901, 900, 390, 320].map((window) => Object.values(canvasAt(window)).map(Math.round))).toEqual([
    [789, 526],
    [651, 434],
    [569, 379],
    [868, 1157],
    [358, 477],
    [288, 384],
  ]);
  // At the ratio of 2: marks, type and margins grow with the ratio as the canvas does, so the layout at 1 is this one
  // at half the size. Building 1 holds the most bots a core takes, so that row is checked full.
  for (const window of [1280, 1024, 901, 900, 390, 320]) {
    const { width, height } = canvasAt(window);
    const size = { width: Math.round(width * 2), height: Math.round(height * 2), ratio: 2 };
    const canvas: Rect = { left: 0, top: 0, right: size.width, bottom: size.height };
    for (const place of BENCH_MAP.places.keys()) {
      const where = `a ${window} px window, the viewer at place ${place}`;
      const view: SceneView = {
        ...VIEW,
        place,
        holdProgress: place >= PLACE.CORE_0 ? 500 : 0,
        harvesters: [],
        buildings: [
          { health: 750, bots: BENCH_MAP.botsPerBuilding },
          { health: 1000, bots: 0 },
          { health: 0, bots: 2 },
        ],
      };
      const ops = planOps(BENCH_MAP, view, size).slice(1);
      const marker = boxes(ops, GREYS.marker);
      const [ring, ...bar] = marker;
      expect(ring?.w, where).toBe((place >= PLACE.CORE_0 ? 46 : 24) * 2);
      expect(bar.length, where).toBe(place >= PLACE.CORE_0 ? 2 : 0);
      const fixed = ops.filter((op) => !(op.kind === "box" && op.grey === GREYS.marker));
      const rects = fixed.map((op) => (op.kind === "box" ? rectOf(op) : inkOf(op)));
      for (const rect of [...rects, ...marker.map(rectOf)]) expect(within(rect, canvas), where).toBe(true);
      // The viewer's marker holds his place's own marks whole and meets no other; the bar over it meets nothing.
      for (const rect of rects) {
        if (ring !== undefined && meet(rect, rectOf(ring))) expect(within(rect, rectOf(ring)), where).toBe(true);
        for (const over of bar) expect(meet(rect, rectOf(over)), where).toBe(false);
      }
      fixed.forEach((op, i) => {
        if (op.kind !== "text") return;
        const ink = inkOf(op);
        const met = fixed.filter((other, j) => j !== i && meet(ink, rects[j] as Rect));
        if (op.align === "start") {
          // A place's tag meets no mark and no other text.
          expect(met, `${where}: tag ${op.text}`).toEqual([]);
        } else {
          // A building's number meets only its own box, filled and outlined, which hold it whole.
          expect(met.map((other) => other.kind === "box" && other.w === 72 && within(ink, rectOf(other))), `${where}: building ${op.text}`).toEqual([true, true]);
        }
      });
      // Each repair bot a square inside its building's box, clear of every other bot; one square a bot.
      const bots = boxes(fixed, GREYS.bot);
      const buildings = boxes(fixed, GREYS.building);
      expect(buildings.map((building) => bots.filter((bot) => within(rectOf(bot), rectOf(building))).length), where).toEqual([BENCH_MAP.botsPerBuilding, 0, 2]);
      bots.forEach((bot, i) => bots.forEach((other, j) => expect(i === j || !meet(rectOf(bot), rectOf(other)), where).toBe(true)));
    }
  }
});
