// The seeded run (EDITOR_V2.md section 8, E1), the one both suites share: commands drawn from a seed and made through
// the history as every edit is, weighted so that one run takes each list to its cap and tries each thing the rules
// forbid. The tool's tests (random-run.test.ts) undo and redo it and read its counts; the browser spec
// (packages/e2e/tests/editor/verdict.spec.ts) hands every level it made to the players' own WebAssembly. A try counts
// only when it is refused in its own sentence and the level is the very one it was; anything else is a fault, one
// fixed line naming the proposal, and the tests ask for none. Its boxes are spread over the bounds, never stacked, so
// the game's collision tree stays shallow: that tree's depth is the one rule of the loader the tool does not hold. No
// page file imports this file; it lies with the shipped files so that the shipped type check and the source scan read
// it.
import { type Bounds, MAP_GROUNDS, MAP_TOWARDS } from "@shamble/client/map";
import { type Command, indexOfId } from "./commands.ts";
import { History } from "./history.ts";
import { type Level, type LevelView, LISTS } from "./level.ts";
import {
  AIM_HEIGHT_MAX_CM,
  AIM_REACH_CM,
  BAD_ID,
  BEYOND_AIM,
  BOUNDS_OFF_GRID,
  BOUNDS_PER_METRE,
  CORNER_PER_METRE,
  LAST_SPAWN,
  type ListName,
  MAX_ID_BYTES,
  MAX_REGIONS,
  MAX_SHAPES,
  MAX_SPAWNS,
  metresOfCentimetres,
  metresOfMillimetres,
  MIN_SPAWNS,
  OFF_GRID,
  OUTSIDE,
  OUTSIDE_GROUND,
  regionInside,
  shapeInside,
  spawnInside,
  THINNEST_MM,
  TOO_MANY,
  TOO_THIN,
} from "./rules.ts";

/** The things the rules forbid that the run tries: a 17th spawn, a 513th shape, a 65th region, a move past the bounds, a size under 1 cm, a value half a millimetre off the grid, a bad id, the last spawn's removal, bounds past the aim's reach. */
export type Try = "spawn17" | "shape513" | "region65" | "pastBounds" | "underCm" | "offGrid" | "badId" | "lastSpawn" | "beyondAim";
export const TRIES: readonly Try[] = ["spawn17", "shape513", "region65", "pastBounds", "underCm", "offGrid", "badId", "lastSpawn", "beyondAim"];

/** A command's kind, as the run counts what it did. */
export type Kind = Command["kind"];

/** A run's seed and the commands it does. */
export type Seeded = { readonly seed: number; readonly commands: number };
/** Run A: from the game's test scene to every cap, every forbidden thing tried; its levels go to the WebAssembly. */
export const RUN_A: Seeded = { seed: 0x5eed_a001, commands: 1_000 };
/** Run B: past the history's limit of 1,000 steps. */
export const RUN_B: Seeded = { seed: 0x5eed_b002, commands: 1_100 };
/** Run C: from a level opened with breaks. */
export const RUN_C: Seeded = { seed: 0x5eed_c003, commands: 300 };
/**
 * Run A's shapes: the 23 the test scene held on 5 December, by id and in this order, so that run A, and the cases its
 * test pins, stay the same run while lane 1 adds shapes. Its spawns, regions, bounds and corners are the scene's own.
 */
const RUN_A_SHAPES: readonly string[] = [
  "street_house_a", "street_house_a_roof_north", "street_house_a_roof_south", "street_house_b", "street_house_b_roof_north",
  "street_house_b_roof_south", "street_cover_wall", "yard_step_055", "yard_step_056", "yard_ledge_290", "yard_ledge_305",
  "yard_ledge_310", "yard_thin_wall", "yard_ramp_gentle", "yard_platform_gentle", "yard_ramp_steep", "yard_platform_steep",
  "yard_lane_post_00", "yard_lane_post_10", "yard_lane_post_20", "yard_lane_post_30", "yard_lane_post_40", "yard_lane_post_50",
];

/** Run A's start: the scene with only run A's shapes, in the list's order; a scene without one of them fails here, naming it. */
export function runAStart(scene: Level): Level {
  const shapes = RUN_A_SHAPES.flatMap((id) => scene.shapes.filter((shape) => shape.id === id));
  if (shapes.length !== RUN_A_SHAPES.length) throw new Error(`the test scene lacks run A's shapes ${RUN_A_SHAPES.filter((id) => !shapes.some((shape) => shape.id === id)).join(", ")}`);
  return { ...scene, shapes };
}

/** What a run did, for the tests to judge. */
export type Run = {
  readonly seed: number;
  /** The history the run went through, every command it did still to undo (up to the history's limit). */
  readonly history: History;
  /** The level before the first command, and after each command done, in order: lists copied, entries shared. */
  readonly start: LevelView;
  readonly levels: readonly LevelView[];
  /** How often each forbidden thing was tried and refused in its own sentence, the level the very one it was. */
  readonly tries: Readonly<Record<Try, number>>;
  /** The same, by case (TE-E1-L2): `<try> <list>` for a try on a list, `offGrid bounds`, and `beyondAim <side>` for the side of the bounds that goes past the aim's reach. */
  readonly cases: Readonly<Record<string, number>>;
  /** The commands done, by kind. */
  readonly done: Readonly<Record<Kind, number>>;
  /** The most entries each list held. */
  readonly most: Readonly<Record<ListName, number>>;
  /** Changes done that gave an entry another id, and commands done that gave an entry an id another list holds. */
  readonly renames: number;
  readonly sharedIds: number;
  readonly proposals: number;
  /** One fixed line for each thing that went otherwise than the run meant; the tests ask for none. */
  readonly faults: readonly string[];
};

/** The run's numbers: a 32-bit generator (mulberry32), the same numbers from the same seed on every engine. */
class Draw {
  #state: number;

  constructor(seed: number) {
    this.#state = seed >>> 0;
  }

  /** A number from 0 up to, not including, 1. */
  next(): number {
    this.#state = (this.#state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(this.#state ^ (this.#state >>> 15), this.#state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  }

  /** A whole number from `low` to `high`, both in. */
  whole(low: number, high: number): number {
    return low + Math.floor(this.next() * (high - low + 1));
  }

  /** True with the chance `p`. */
  chance(p: number): boolean {
    return this.next() < p;
  }

  /** One of `items`, or `none` when there are none. */
  one<T>(items: readonly T[], none: T): T {
    return items[this.whole(0, items.length - 1)] ?? none;
  }
}

/** One of the choices, by weight (a weight of 0 is never chosen); null when every weight is 0. */
function weighted<T>(draw: Draw, choices: readonly (readonly [number, T])[]): T | null {
  const total = choices.reduce((sum, [weight]) => sum + weight, 0);
  let left = draw.next() * total;
  let last: T | null = null;
  for (const [weight, choice] of choices) {
    if (weight <= 0) continue;
    if (left < weight) return choice;
    left -= weight;
    last = choice;
  }
  return last;
}

type Axis = 0 | 1 | 2;
type Three = [number, number, number];
/** A box of whole millimetres. */
type Box = { readonly min: Three; readonly max: Three };

const CAP: Readonly<Record<ListName, number>> = { spawns: MAX_SPAWNS, shapes: MAX_SHAPES, regions: MAX_REGIONS };
const PREFIX: Readonly<Record<ListName, string>> = { spawns: "spawn", shapes: "shape", regions: "region" };
/** How far across a new entry spreads on x and z, in millimetres: a box or a ramp up to 8 m, a region up to 20 m. */
const WIDE: Readonly<Record<ListName, number>> = { spawns: 8_000, shapes: 8_000, regions: 20_000 };
/** Half a millimetre: a coordinate moved by it lies between two steps of the millimetre grid and of the centimetre one. */
const HALF_MM = 0.0005;
/** Ids the id rule refuses, each as the page's readMap still reads it: so the rule's own sentence answers. */
const BAD_IDS = ["", "Upper", "-lead", "_lead", "two words", "x".repeat(MAX_ID_BYTES + 1), "con", "lpt9", "é"];
const AXES: readonly Axis[] = [0, 1, 2];
const GROUND_AXES: readonly Axis[] = [0, 2];

const inMm = (metres: number): number => Math.round(metres * CORNER_PER_METRE);
const inCm = (metres: number): number => Math.round(metres * BOUNDS_PER_METRE);
const mmOf = ([x, y, z]: readonly [number, number, number]): Three => [inMm(x), inMm(y), inMm(z)];
const cmOf = ([x, y, z]: readonly [number, number, number]): Three => [inCm(x), inCm(y), inCm(z)];
const metresOfMm = ([x, y, z]: Three): Three => [metresOfMillimetres(x), metresOfMillimetres(y), metresOfMillimetres(z)];
const metresOfCm = ([x, y, z]: Three): Three => [metresOfCentimetres(x), metresOfCentimetres(y), metresOfCentimetres(z)];

/** A stretch of whole millimetres from `low` to `high` (at least 1 cm apart, as the bounds are), from 1 cm to `longest` long. */
function span(draw: Draw, low: number, high: number, longest: number): [number, number] {
  const size = draw.whole(THINNEST_MM, Math.max(THINNEST_MM, Math.min(longest, high - low)));
  const from = draw.whole(low, high - size);
  return [from, from + size];
}

/** A box of whole millimetres inside the bounds, anywhere in them: up to `wide` across on x and z and 4 m high. */
function boxIn(draw: Draw, bounds: Bounds, wide: number): Box {
  const low = mmOf(bounds.min);
  const high = mmOf(bounds.max);
  const x = span(draw, low[0], high[0], wide);
  const y = span(draw, low[1], high[1], 4_000);
  const z = span(draw, low[2], high[2], wide);
  return { min: [x[0], y[0], z[0]], max: [x[1], y[1], z[1]] };
}

/** An entry of `list` made from a box of whole millimetres: a spawn at its low corner, facing a whole or half degree; a box or a ramp; a region over its x and z. */
function valueOf(draw: Draw, list: ListName, box: Box, id: string): Record<string, unknown> {
  const min = metresOfMm(box.min);
  const max = metresOfMm(box.max);
  if (list === "spawns") return { id, at: min, facing_deg: draw.whole(0, 719) / 2 };
  if (list === "regions") return { id, kind: draw.one(MAP_GROUNDS, "street"), min: [min[0], min[2]], max: [max[0], max[2]] };
  return draw.chance(0.25) ? { id, type: "ramp", rises_toward: draw.one(MAP_TOWARDS, "+x"), min, max } : { id, type: "box", min, max };
}

/** The ids of a list's entries (read as entries with an id: no method is called on the three lists' union). */
function idsOf(level: LevelView, list: ListName): string[] {
  const entries: readonly { readonly id: string }[] = level[list];
  return entries.map((entry) => entry.id);
}

/** An entry of `list` at random (the list holds one at least). */
const anyId = (draw: Draw, level: LevelView, list: ListName): string => draw.one(idsOf(level, list), "");

/** The lists of `among` that hold an entry. */
const held = (level: LevelView, among: readonly ListName[]): ListName[] => among.filter((list) => level[list].length > 0);

/** An id another list holds and `list` does not, or null: two lists may share an id, and the loader takes it. */
function sharedId(draw: Draw, level: LevelView, list: ListName): string | null {
  const others = LISTS.filter((other) => other !== list).flatMap((other) => idsOf(level, other));
  const free = others.filter((id) => indexOfId(level[list], id) === -1);
  return free.length === 0 ? null : draw.one(free, "");
}

/** What the run proposes: a command, and when it tries a forbidden thing, which, on what (its case), and the sentence that must refuse it. */
type Proposal = { readonly command: Command; readonly attempt: Try | null; readonly on: string; readonly refusal: string | null; readonly rename: boolean; readonly shared: boolean };
const plain = (command: Command, rename = false, shared = false): Proposal => ({ command, attempt: null, on: "", refusal: null, rename, shared });
const attempt = (what: Try, on: string, command: Command, refusal: string): Proposal => ({ command, attempt: what, on, refusal, rename: false, shared: false });
/** The sides of the bounds, in the order a try past the aim's reach draws them. */
const SIDES: readonly string[] = ["min x", "max x", "min y", "max y", "min z", "max z"];

/** Where the run is heading: the spawns down to the last, then up to the cap; the shapes and the regions up to theirs; then free. */
type Goals = { readonly spawnsDown: boolean; readonly spawnsUp: boolean; readonly shapesUp: boolean; readonly regionsUp: boolean };
const goalsOf = (tries: Readonly<Record<Try, number>>): Goals => ({
  spawnsDown: tries.lastSpawn === 0,
  spawnsUp: tries.lastSpawn > 0 && tries.spawn17 === 0,
  shapesUp: tries.shape513 === 0,
  regionsUp: tries.region65 === 0,
});

/** The try the level makes possible now and the run has not made yet: at a cap, or at the last spawn. */
function due(level: LevelView, tries: Readonly<Record<Try, number>>): Try | null {
  if (tries.lastSpawn === 0 && level.spawns.length === MIN_SPAWNS) return "lastSpawn";
  if (tries.spawn17 === 0 && level.spawns.length === MAX_SPAWNS) return "spawn17";
  if (tries.shape513 === 0 && level.shapes.length === MAX_SHAPES) return "shape513";
  if (tries.region65 === 0 && level.regions.length === MAX_REGIONS) return "region65";
  return null;
}

/** The tries possible on the level now. */
function possible(level: LevelView): Try[] {
  const found: Try[] = ["pastBounds", "underCm", "offGrid", "badId", "beyondAim"];
  if (level.spawns.length === MAX_SPAWNS) found.push("spawn17");
  if (level.shapes.length === MAX_SHAPES) found.push("shape513");
  if (level.regions.length === MAX_REGIONS) found.push("region65");
  if (level.spawns.length === MIN_SPAWNS) found.push("lastSpawn");
  return found;
}

/** A value half a millimetre off the grid on one coordinate, else one the rules take: inside, 1 cm thick, its own id. */
function offGridValue(draw: Draw, list: ListName, box: Box, id: string): Record<string, unknown> {
  const min = metresOfMm(box.min);
  const max = metresOfMm(box.max);
  const nudged = (numbers: readonly number[], at: number): number[] => numbers.map((value, index) => (index === at ? value + HALF_MM : value));
  if (list === "spawns") return { id, at: nudged(min, draw.whole(0, 2)), facing_deg: 0 };
  if (list === "regions") return { id, kind: "grass", min: nudged([min[0], min[2]], draw.whole(0, 1)), max: [max[0], max[2]] };
  return { id, type: "box", min: nudged(min, draw.whole(0, 2)), max };
}

/**
 * A try of the forbidden thing `what`, made so that only that rule can refuse it: a value the list would take one below
 * its cap; a change of an entry already there, so a full list says nothing first; one coordinate past an edge, or one
 * axis thin, or one value off the grid, the rest on the grid, 1 cm thick and inside; bounds past the aim's reach on
 * whole centimetres, only grown.
 */
function tryOf(what: Try, draw: Draw, level: LevelView, fresh: (list: ListName) => string): Proposal {
  const bounds = level.bounds;
  if (what === "spawn17" || what === "shape513" || what === "region65") {
    const list: ListName = what === "spawn17" ? "spawns" : what === "shape513" ? "shapes" : "regions";
    return attempt(what, list, { kind: "add", list, value: valueOf(draw, list, boxIn(draw, bounds, WIDE[list]), fresh(list)) }, TOO_MANY[list]);
  }
  if (what === "lastSpawn") return attempt(what, "spawns", { kind: "remove", list: "spawns", id: anyId(draw, level, "spawns") }, LAST_SPAWN);
  if (what === "beyondAim") {
    const min = cmOf(bounds.min);
    const max = cmOf(bounds.max);
    const past = draw.whole(1, 100);
    const side = draw.whole(0, 5);
    if (side === 0) min[0] = -AIM_REACH_CM - past;
    else if (side === 1) max[0] = AIM_REACH_CM + past;
    else if (side === 2) min[1] = -past;
    else if (side === 3) max[1] = AIM_HEIGHT_MAX_CM + past;
    else if (side === 4) min[2] = -AIM_REACH_CM - past;
    else max[2] = AIM_REACH_CM + past;
    return attempt(what, SIDES[side] ?? "", { kind: "bounds", value: { min: metresOfCm(min), max: metresOfCm(max) } }, BEYOND_AIM);
  }
  if (what === "offGrid" && draw.chance(0.2)) {
    const max = metresOfCm(cmOf(bounds.max));
    max[0] += HALF_MM;
    return attempt(what, "bounds", { kind: "bounds", value: { min: bounds.min, max } }, BOUNDS_OFF_GRID);
  }
  // The rest change an entry already there: a spawn, a shape or a region (a size only a shape or a region has).
  const list = draw.one(held(level, what === "underCm" ? ["shapes", "regions"] : LISTS), "spawns");
  const id = anyId(draw, level, list);
  const box = boxIn(draw, bounds, WIDE[list]);
  const axes = list === "regions" ? GROUND_AXES : AXES;
  if (what === "badId") return attempt(what, list, { kind: "change", list, id, value: valueOf(draw, list, box, draw.one(BAD_IDS, "")) }, BAD_ID);
  if (what === "offGrid") return attempt(what, list, { kind: "change", list, id, value: offGridValue(draw, list, box, id) }, OFF_GRID);
  const axis = draw.one(axes, 0);
  const min: Three = [...box.min];
  const max: Three = [...box.max];
  if (what === "underCm") {
    max[axis] = min[axis] + draw.whole(1, THINNEST_MM - 1);
    return attempt(what, list, { kind: "change", list, id, value: valueOf(draw, list, { min, max }, id) }, TOO_THIN);
  }
  // Past the bounds: one coordinate from 1 mm to 1 m beyond one edge; a spawn's point is its box's low corner.
  const past = draw.whole(1, 1_000);
  const low = mmOf(bounds.min);
  const high = mmOf(bounds.max);
  if (draw.chance(0.5)) {
    if (list === "spawns") min[axis] = high[axis] + past;
    else max[axis] = high[axis] + past;
  } else {
    min[axis] = low[axis] - past;
  }
  return attempt(what, list, { kind: "change", list, id, value: valueOf(draw, list, { min, max }, id) }, list === "regions" ? OUTSIDE_GROUND : OUTSIDE);
}

/** An entry added to `list` (it has room): a fresh id, now and then one another list holds; now and then at a place inside the list. */
function addOf(draw: Draw, level: LevelView, list: ListName, fresh: (list: ListName) => string): Proposal {
  const share = draw.chance(0.05) ? sharedId(draw, level, list) : null;
  const value = valueOf(draw, list, boxIn(draw, level.bounds, WIDE[list]), share ?? fresh(list));
  const at = draw.whole(0, level[list].length);
  return plain(draw.chance(0.5) ? { kind: "add", list, value, at } : { kind: "add", list, value }, false, share !== null);
}

/** An entry of a list changed: anywhere in the bounds, its id kept, or now and then a fresh one or one another list holds. */
function changeOf(draw: Draw, level: LevelView, fresh: (list: ListName) => string): Proposal {
  const list = draw.one(held(level, LISTS), "spawns");
  const id = anyId(draw, level, list);
  const roll = draw.next();
  const share = roll < 0.05 ? sharedId(draw, level, list) : null;
  const rename = share === null && roll < 0.25;
  const value = valueOf(draw, list, boxIn(draw, level.bounds, WIDE[list]), share ?? (rename ? fresh(list) : id));
  return plain({ kind: "change", list, id, value }, rename || share !== null, share !== null);
}

/** The whole centimetres an axis keeps: from the lowest to the highest coordinate on it of what lies inside the bounds now (a region has none on y), or null for none. */
function heldSpan(level: LevelView, axis: Axis): { readonly low: number; readonly high: number } | null {
  let low = Number.POSITIVE_INFINITY;
  let high = Number.NEGATIVE_INFINITY;
  const take = (value: number): void => {
    low = Math.min(low, value);
    high = Math.max(high, value);
  };
  for (const spawn of level.spawns) if (spawnInside(spawn, level.bounds)) take(spawn.at[axis]);
  for (const shape of level.shapes) {
    if (shapeInside(shape, level.bounds)) {
      take(shape.min[axis]);
      take(shape.max[axis]);
    }
  }
  const ground: 0 | 1 | null = axis === 0 ? 0 : axis === 2 ? 1 : null;
  for (const region of level.regions) {
    if (ground !== null && regionInside(region, level.bounds)) {
      take(region.min[ground]);
      take(region.max[ground]);
    }
  }
  // Rounded outward: one centimetre too many keeps everything, one too few would leave a thing outside.
  return low > high ? null : { low: Math.floor(low * BOUNDS_PER_METRE), high: Math.ceil(high * BOUNDS_PER_METRE) };
}

/** The bounds changed on one side, on whole centimetres: grown within the aim's reach, or shrunk toward what lies inside, never past it, keeping 1 cm. */
function boundsOf(draw: Draw, level: LevelView): Proposal {
  const min = cmOf(level.bounds.min);
  const max = cmOf(level.bounds.max);
  const axis = draw.one(AXES, 0);
  const top = draw.chance(0.5);
  if (draw.chance(0.5)) {
    const step = draw.whole(1, 2_000);
    if (top) max[axis] = Math.min(max[axis] + step, axis === 1 ? AIM_HEIGHT_MAX_CM : AIM_REACH_CM);
    else min[axis] = Math.max(min[axis] - step, axis === 1 ? 0 : -AIM_REACH_CM);
  } else {
    const inside = heldSpan(level, axis);
    if (top) max[axis] = draw.whole(Math.min(max[axis], Math.max(inside?.high ?? Number.NEGATIVE_INFINITY, min[axis] + 1)), max[axis]);
    else min[axis] = draw.whole(min[axis], Math.max(min[axis], Math.min(inside?.low ?? Number.POSITIVE_INFINITY, max[axis] - 1)));
  }
  return plain({ kind: "bounds", value: { min: metresOfCm(min), max: metresOfCm(max) } });
}

/** A batch of two or three steps, each fit for the level as the steps before it leave it: at most one add a list (it has room), changes of other entries keeping their ids; now and then the last two in a batch of their own. */
function batchOf(draw: Draw, level: LevelView, goals: Goals, fresh: (list: ListName) => string): Proposal {
  const steps: Command[] = [];
  const added = new Set<ListName>();
  const changed = new Set<string>();
  const count = draw.whole(2, 3);
  for (let made = 0; made < count; made += 1) {
    const roomy = LISTS.filter((list) => !added.has(list) && level[list].length < CAP[list]);
    if (roomy.length > 0 && draw.chance(0.5)) {
      const list = goals.shapesUp && roomy.includes("shapes") && draw.chance(0.7) ? "shapes" : draw.one(roomy, "shapes");
      added.add(list);
      steps.push({ kind: "add", list, value: valueOf(draw, list, boxIn(draw, level.bounds, WIDE[list]), fresh(list)) });
      continue;
    }
    const list = draw.one(held(level, LISTS), "spawns");
    const id = anyId(draw, level, list);
    if (changed.has(`${list} ${id}`)) continue;
    changed.add(`${list} ${id}`);
    steps.push({ kind: "change", list, id, value: valueOf(draw, list, boxIn(draw, level.bounds, WIDE[list]), id) });
  }
  if (steps.length >= 2 && draw.chance(0.3)) return plain({ kind: "batch", steps: [...steps.slice(0, -2), { kind: "batch", steps: steps.slice(-2) }] });
  return plain({ kind: "batch", steps });
}

/** A command the rules take, by weights that follow the goals: adds to a list with room, removes that keep a spawn, changes, bounds, batches. */
function takenOf(draw: Draw, level: LevelView, goals: Goals, fresh: (list: ListName) => string): Proposal {
  const room = (list: ListName): boolean => level[list].length < CAP[list];
  const some = (list: ListName): boolean => level[list].length > (list === "spawns" ? MIN_SPAWNS : 0);
  const spawnsIn = goals.spawnsUp ? 4 : goals.spawnsDown ? 0 : 0.4;
  const spawnsOut = goals.spawnsDown ? 4 : goals.spawnsUp ? 0 : 0.4;
  type Choice =
    | { readonly kind: "add"; readonly list: ListName }
    | { readonly kind: "remove"; readonly list: ListName }
    | { readonly kind: "change" }
    | { readonly kind: "bounds" }
    | { readonly kind: "batch" };
  const choice = weighted<Choice>(draw, [
    [room("spawns") ? spawnsIn : 0, { kind: "add", list: "spawns" }],
    [some("spawns") ? spawnsOut : 0, { kind: "remove", list: "spawns" }],
    [room("shapes") ? (goals.shapesUp ? 20 : 1) : 0, { kind: "add", list: "shapes" }],
    [some("shapes") ? (goals.shapesUp ? 0.3 : 0.8) : 0, { kind: "remove", list: "shapes" }],
    [room("regions") ? (goals.regionsUp ? 3 : 0.4) : 0, { kind: "add", list: "regions" }],
    [some("regions") ? (goals.regionsUp ? 0.2 : 0.4) : 0, { kind: "remove", list: "regions" }],
    [3, { kind: "change" }],
    [0.5, { kind: "bounds" }],
    [1.2, { kind: "batch" }],
  ]);
  if (choice === null || choice.kind === "change") return changeOf(draw, level, fresh);
  if (choice.kind === "bounds") return boundsOf(draw, level);
  if (choice.kind === "batch") return batchOf(draw, level, goals, fresh);
  if (choice.kind === "add") return addOf(draw, level, choice.list, fresh);
  return plain({ kind: "remove", list: choice.list, id: anyId(draw, level, choice.list) });
}

/** The level as it is now, held apart: its lists copied and frozen, its entries and bounds shared (they are frozen). */
function snapshot(level: LevelView): LevelView {
  return { id: level.id, bounds: level.bounds, spawns: Object.freeze([...level.spawns]), shapes: Object.freeze([...level.shapes]), regions: Object.freeze([...level.regions]) };
}

/** Whether two levels are the very same: the same id, the same bounds object, each list the same entries in the same order. */
export function sameLevel(a: LevelView, b: LevelView): boolean {
  return a.id === b.id && a.bounds === b.bounds && LISTS.every((list) => sameEntries(a[list], b[list]));
}

function sameEntries(a: readonly object[], b: readonly object[]): boolean {
  return a.length === b.length && a.every((entry, at) => entry === b[at]);
}

/**
 * Runs `commands` commands drawn from `seed` on `level` through a new history (the history becomes the level's one
 * writer), and says what happened. Each proposal is a command the rules take, or a try of a forbidden thing: the try a
 * cap or the last spawn makes possible first, as soon as it is; else one in ten at random. It stops at `commands`
 * commands done, or at four proposals a command, which is a fault.
 */
export function randomRun(level: Level, seed: number, commands: number): Run {
  const draw = new Draw(seed);
  const history = new History(level);
  const view = history.level;
  const start = snapshot(view);
  const levels: LevelView[] = [];
  const tries: Record<Try, number> = { spawn17: 0, shape513: 0, region65: 0, pastBounds: 0, underCm: 0, offGrid: 0, badId: 0, lastSpawn: 0, beyondAim: 0 };
  // Keyed by text the run makes itself (a try and a list or a side), never by text from a level.
  const cases = new Map<string, number>();
  const done: Record<Kind, number> = { add: 0, remove: 0, change: 0, bounds: 0, batch: 0 };
  const most: Record<ListName, number> = { spawns: view.spawns.length, shapes: view.shapes.length, regions: view.regions.length };
  const faults: string[] = [];
  let renames = 0;
  let sharedIds = 0;
  let proposals = 0;
  let named = 0;
  const fresh = (list: ListName): string => {
    named += 1;
    return `${PREFIX[list]}-${named}`;
  };
  while (levels.length < commands && proposals < commands * 4) {
    proposals += 1;
    const before = levels.at(-1) ?? start;
    const now = due(view, tries);
    const proposal = now !== null ? tryOf(now, draw, view, fresh) : draw.chance(0.1) ? tryOf(draw.one(possible(view), "badId"), draw, view, fresh) : takenOf(draw, view, goalsOf(tries), fresh);
    const ran = history.run(proposal.command);
    if (ran.ok) {
      levels.push(snapshot(view));
      done[proposal.command.kind] += 1;
      if (proposal.rename) renames += 1;
      if (proposal.shared) sharedIds += 1;
      for (const list of LISTS) most[list] = Math.max(most[list], view[list].length);
      if (proposal.attempt !== null) faults.push(`proposal ${proposals}: the try ${proposal.attempt} was done`);
      continue;
    }
    const unchanged = sameLevel(view, before);
    if (!unchanged) faults.push(`proposal ${proposals}: a refused command changed the level`);
    if (proposal.attempt === null) faults.push(`proposal ${proposals}: a command made to be taken was refused: ${ran.problem}`);
    else if (ran.problem !== proposal.refusal) faults.push(`proposal ${proposals}: the try ${proposal.attempt} was refused in other words: ${ran.problem}`);
    else if (unchanged) {
      tries[proposal.attempt] += 1;
      const key = `${proposal.attempt} ${proposal.on}`;
      cases.set(key, (cases.get(key) ?? 0) + 1);
    }
  }
  if (levels.length < commands) faults.push(`the run stopped after ${proposals} proposals, ${levels.length} of ${commands} commands done`);
  return { seed, history, start, levels, tries, cases: Object.fromEntries([...cases].toSorted(([a], [b]) => (a < b ? -1 : 1))), done, most, renames, sharedIds, proposals, faults };
}
