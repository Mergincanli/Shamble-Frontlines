// The rules the level tool keeps (rules.ts), tied to the game's loader they copy and held case by case: each limit read
// from crates/content/src by pattern and from the generated map schema, so that a change there turns this red in the
// pull request that makes it (his Advisor's MAP-V2-TIES (a)); the grid rule at its edges; one refused case per rule,
// each with its own sentence, beside the accepted case it differs from; inside, each side of each axis an entry has
// (E2, TE-E1-L3); and a command's value read through the page's own readMap into a fresh, frozen copy.
import { readFileSync } from "node:fs";
import { type Bounds, readMap, type Region, type Shape, type Spawn } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import {
  AIM_HEIGHT_MAX_CM,
  AIM_REACH_CM,
  BAD_FACING,
  BAD_ID,
  BEYOND_AIM,
  BOUNDS_OFF_GRID,
  BOUNDS_PER_METRE,
  boundsProblem,
  CORNER_PER_METRE,
  FACING_FROM_DEG,
  FACING_UP_TO_DEG,
  ID_TAKEN,
  isId,
  LAST_SPAWN,
  MAX_ID_BYTES,
  MAX_LEVEL_BYTES,
  MAX_REGIONS,
  MAX_SHAPES,
  MAX_SPAWNS,
  metresOfCentimetres,
  metresOfMillimetres,
  MIN_SPAWNS,
  NOT_AN_ENTRY,
  NOT_BOUNDS,
  OFF_GRID,
  onGrid,
  OUTSIDE,
  OUTSIDE_GROUND,
  PUSHED_OUT,
  readBounds,
  readRegion,
  readShape,
  readSpawn,
  regionProblem,
  shapeProblem,
  spawnProblem,
  THINNEST_CM,
  THINNEST_MM,
  TOO_MANY,
  TOO_THIN,
} from "./rules.ts";

const repository = new URL("../../../../", import.meta.url);
const read = (file: string): string => readFileSync(new URL(file, repository), "utf8");
const rust = (file: string): string => read(`crates/content/src/${file}`);
const whole = (digits: string | undefined): number => Number((digits ?? "").replaceAll("_", ""));

/** A `pub const NAME: type = value;` of a content crate file, its value a whole number or a product of them. */
function rustNumber(file: string, name: string): number {
  const found = new RegExp(`^pub const ${name}: [a-z0-9]+ = ([0-9_]+(?: \\* [0-9_]+)*);$`, "m").exec(rust(file));
  expect(found, `${name} in crates/content/src/${file}`).not.toBeNull();
  return (found?.[1] ?? "").split(" * ").reduce((product, part) => product * whole(part), 1);
}

/** One of map.rs's two grids: its steps a metre and its least thickness in steps. */
function gridOf(name: string): number[] {
  const found = new RegExp(`^pub const ${name}: Grid = Grid \\{ per_metre: ([0-9_]+), thinnest: ([0-9_]+) \\};$`, "m").exec(rust("map.rs"));
  expect(found, `${name} in crates/content/src/map.rs`).not.toBeNull();
  return [whole(found?.[1]), whole(found?.[2])];
}

interface Limits {
  readonly minimum: number;
  readonly maximum: number;
}
/** What this test reads of the generated map schema. */
interface MapSchema {
  readonly $defs: { readonly id: { readonly maxLength: number; readonly pattern: string; readonly not: { readonly pattern: string } } };
  readonly properties: {
    readonly bounds: { readonly properties: { readonly min: { readonly prefixItems: readonly Limits[] }; readonly max: { readonly prefixItems: readonly Limits[] } } };
    readonly spawns: { readonly maxItems: number; readonly minItems: number; readonly items: { readonly properties: { readonly facing_deg: { readonly minimum: number; readonly exclusiveMaximum: number } } } };
    readonly shapes: { readonly maxItems: number };
    readonly regions: { readonly maxItems: number };
  };
}
const schema = JSON.parse(read("packages/types/src/generated/content/schema/map.schema.json")) as MapSchema;

describe("the tool's limits are the loader's own", () => {
  test("each is read from crates/content/src (map.rs, json.rs, bundle.rs)", () => {
    expect(MAX_SPAWNS).toBe(rustNumber("map.rs", "MAX_SPAWNS"));
    expect(MIN_SPAWNS).toBe(rustNumber("map.rs", "MIN_SPAWNS"));
    expect(MAX_SHAPES).toBe(rustNumber("map.rs", "MAX_SHAPES"));
    expect(MAX_REGIONS).toBe(rustNumber("map.rs", "MAX_REGIONS"));
    expect(AIM_REACH_CM).toBe(rustNumber("map.rs", "AIM_REACH_CM"));
    expect(AIM_HEIGHT_MAX_CM).toBe(rustNumber("map.rs", "AIM_HEIGHT_MAX_CM"));
    expect([CORNER_PER_METRE, THINNEST_MM]).toEqual(gridOf("CORNER_GRID"));
    expect([BOUNDS_PER_METRE, THINNEST_CM]).toEqual(gridOf("BOUNDS_GRID"));
    expect(MAX_ID_BYTES).toBe(rustNumber("json.rs", "MAX_NAME_BYTES"));
    expect(MAX_LEVEL_BYTES).toBe(rustNumber("bundle.rs", "MAX_FILE_BYTES"));
    // One sentence says the least thickness for both grids: it is 1 cm on each.
    expect(THINNEST_MM / CORNER_PER_METRE).toBe(THINNEST_CM / BOUNDS_PER_METRE);
  });

  test("the facing's range and the grid rule's arithmetic are map.rs's", () => {
    const facing = /^pub const FACING: Field = Field \{ name: "facing_deg", unit: "deg", range: Range \{ min: ([0-9.]+), max: ([0-9.]+), min_inclusive: true, max_inclusive: false \} \};$/m.exec(rust("map.rs"));
    expect(facing, "FACING in crates/content/src/map.rs, from its least inclusive to its most exclusive").not.toBeNull();
    expect([FACING_FROM_DEG, FACING_UP_TO_DEG]).toEqual([Number(facing?.[1]), Number(facing?.[2])]);
    expect(rust("map.rs")).toContain("let steps = (value * per_metre).round();\n    (steps / per_metre == value).then_some(steps as i64)");
  });

  test("an id is json.rs's: its device names, its ports, and its grammar as the schema writes it", () => {
    const json = rust("json.rs");
    const devices = /!\[([^\]]*)\]\.contains\(&id\)/.exec(json);
    expect(devices, "is_id's device names in crates/content/src/json.rs").not.toBeNull();
    const names = [...(devices?.[1] ?? "").matchAll(/"([a-z]+)"/g)].map((match) => match[1] ?? "");
    const ports = [...json.matchAll(/!port\("([a-z]+)"\)/g)].map((match) => match[1] ?? "");
    expect(names).toEqual(["con", "prn", "aux", "nul"]);
    expect(ports).toEqual(["com", "lpt"]);
    for (const name of names) {
      expect(isId(name), name).toBe(false);
      expect(isId(`${name}1`), `${name}1`).toBe(true);
    }
    for (const port of ports) {
      for (let digit = 0; digit <= 9; digit += 1) expect(isId(`${port}${digit}`), `${port}${digit}`).toBe(false);
      expect(isId(port), port).toBe(true);
      expect(isId(`${port}10`), `${port}10`).toBe(true);
    }
    const id = schema.$defs.id;
    expect(id.maxLength).toBe(MAX_ID_BYTES);
    const bySchema = (text: string): boolean => new RegExp(id.pattern).test(text) && !new RegExp(id.not.pattern).test(text) && text.length <= id.maxLength;
    const samples = ["a", "0", "test-scene", "a_b", "a-", "-a", "_a", "A", "a.b", "a b", "", "é", "con", "con1", "com1", "com10", "lpt", "lpt9", "nul", "x".repeat(64), "x".repeat(65), "__proto__", "constructor", "a\n"];
    for (const sample of samples) expect(isId(sample), JSON.stringify(sample)).toBe(bySchema(sample));
  });

  test("the lists' caps, the facing and the aim's reach are the generated schema's", () => {
    const { bounds, spawns, shapes, regions } = schema.properties;
    expect([spawns.maxItems, spawns.minItems, shapes.maxItems, regions.maxItems]).toEqual([MAX_SPAWNS, MIN_SPAWNS, MAX_SHAPES, MAX_REGIONS]);
    const facing = spawns.items.properties.facing_deg;
    expect([facing.minimum, facing.exclusiveMaximum]).toEqual([FACING_FROM_DEG, FACING_UP_TO_DEG]);
    const [lowX, lowY, lowZ] = bounds.properties.min.prefixItems;
    const [highX, highY, highZ] = bounds.properties.max.prefixItems;
    expect([lowX?.minimum, lowY?.minimum, lowZ?.minimum]).toEqual([-AIM_REACH_CM / 100, 0, -AIM_REACH_CM / 100]);
    expect([highX?.maximum, highY?.maximum, highZ?.maximum]).toEqual([AIM_REACH_CM / 100, AIM_HEIGHT_MAX_CM / 100, AIM_REACH_CM / 100]);
  });
});

describe("the grid rule, as map.rs's on_grid takes it", () => {
  test("whole millimetres are on the corners' grid; a value between two steps is not, a negative half step included", () => {
    for (const value of [0, 1, -1, 1.234, -1.234, 0.001, -0.001, 327.67, -9999.999]) expect(onGrid(value, CORNER_PER_METRE), String(value)).not.toBeNull();
    for (const value of [0.0005, -0.0005, 0.0015, -0.0015, 0.1 + 0.2, Number.MIN_VALUE, 1e-7, Number.NaN]) expect(onGrid(value, CORNER_PER_METRE), String(value)).toBeNull();
    expect([onGrid(1.234, CORNER_PER_METRE), onGrid(-1.234, CORNER_PER_METRE)]).toEqual([1234, -1234]);
  });

  test("whole centimetres are on the bounds' grid; a half centimetre either way is not", () => {
    expect([onGrid(0.5, BOUNDS_PER_METRE), onGrid(-327.67, BOUNDS_PER_METRE)]).toEqual([50, -AIM_REACH_CM]);
    for (const value of [0.555, 0.005, -0.005]) expect(onGrid(value, BOUNDS_PER_METRE), String(value)).toBeNull();
  });

  test("whole millimetres and centimetres become metres on their grids, and never a minus zero", () => {
    let off = 0;
    for (let millimetres = -1_000_000; millimetres <= 1_000_000; millimetres += 1) if (onGrid(metresOfMillimetres(millimetres), CORNER_PER_METRE) !== millimetres) off += 1;
    for (let centimetres = -40_000; centimetres <= 70_000; centimetres += 1) if (onGrid(metresOfCentimetres(centimetres), BOUNDS_PER_METRE) !== centimetres) off += 1;
    expect(off).toBe(0);
    expect([metresOfMillimetres(1234), metresOfCentimetres(-32_767)]).toEqual([1.234, -327.67]);
    expect(Object.is(metresOfMillimetres(-0), 0) && Object.is(metresOfCentimetres(-0), 0)).toBe(true);
  });
});

const BOUNDS: Bounds = { min: [-10, 0, -10], max: [10, 5, 10] };
const SPAWN: Spawn = { id: "spawn-a", at: [1, 0, 2], facing_deg: 90 };
const BOX: Shape = { id: "box-a", min: [0, 0, 0], max: [1, 1, 1], type: "box" };
const RAMP: Shape = { id: "ramp-a", min: [2, 0, 2], max: [4, 1, 3], type: "ramp", rises_toward: "+x" };
const REGION: Region = { id: "grass-a", kind: "grass", min: [-1, -1], max: [1, 1] };

describe("one refused case per rule, each with its own sentence, beside the accepted case", () => {
  test("the bounds: on whole centimetres, at least 1 cm thick, inside the aim's reach on each of its six sides", () => {
    expect(boundsProblem(BOUNDS)).toBeNull();
    expect(boundsProblem({ min: [-10, 0, -10.005], max: [10, 5, 10] })).toBe(BOUNDS_OFF_GRID);
    expect(boundsProblem({ min: [-10, 0, -10], max: [-10, 5, 10] })).toBe(TOO_THIN);
    expect(boundsProblem({ min: [-10, 2, -10], max: [10, 1, 10] })).toBe(TOO_THIN);
    expect(boundsProblem({ min: [-10, 0, -10], max: [10, 0.01, 10] })).toBeNull();
    expect(boundsProblem({ min: [-327.67, 0, -327.67], max: [327.67, 655.35, 327.67] })).toBeNull();
    const past: Bounds[] = [
      { min: [-327.68, 0, -327.67], max: [327.67, 655.35, 327.67] },
      { min: [-327.67, -0.01, -327.67], max: [327.67, 655.35, 327.67] },
      { min: [-327.67, 0, -327.68], max: [327.67, 655.35, 327.67] },
      { min: [-327.67, 0, -327.67], max: [327.68, 655.35, 327.67] },
      { min: [-327.67, 0, -327.67], max: [327.67, 655.36, 327.67] },
      { min: [-327.67, 0, -327.67], max: [327.67, 655.35, 327.68] },
    ];
    for (const bounds of past) expect(boundsProblem(bounds), JSON.stringify(bounds)).toBe(BEYOND_AIM);
  });

  test("a spawn: its id, its point on whole millimetres and inside the bounds (an edge is inside), its facing", () => {
    expect(spawnProblem(SPAWN, BOUNDS)).toBeNull();
    expect(spawnProblem({ ...SPAWN, id: "Spawn" }, BOUNDS)).toBe(BAD_ID);
    expect(spawnProblem({ ...SPAWN, at: [1.0005, 0, 2] }, BOUNDS)).toBe(OFF_GRID);
    expect(spawnProblem({ ...SPAWN, at: [10.001, 0, 2] }, BOUNDS)).toBe(OUTSIDE);
    expect(spawnProblem({ ...SPAWN, at: [10, 5, -10] }, BOUNDS)).toBeNull();
    expect(spawnProblem({ ...SPAWN, facing_deg: 360 }, BOUNDS)).toBe(BAD_FACING);
    expect(spawnProblem({ ...SPAWN, facing_deg: -0.5 }, BOUNDS)).toBe(BAD_FACING);
    for (const facing of [0, 359.999]) expect(spawnProblem({ ...SPAWN, facing_deg: facing }, BOUNDS), String(facing)).toBeNull();
  });

  test("a box and a ramp: the id, corners on whole millimetres, at least 1 cm thick, inside the bounds", () => {
    for (const shape of [BOX, RAMP]) expect(shapeProblem(shape, BOUNDS), shape.id).toBeNull();
    expect(shapeProblem({ ...BOX, id: "con" }, BOUNDS)).toBe(BAD_ID);
    expect(shapeProblem({ ...BOX, max: [1, 1.0005, 1] }, BOUNDS)).toBe(OFF_GRID);
    expect(shapeProblem({ ...BOX, max: [1, 0.009, 1] }, BOUNDS)).toBe(TOO_THIN);
    expect(shapeProblem({ ...BOX, max: [1, 0.01, 1] }, BOUNDS)).toBeNull();
    expect(shapeProblem({ ...RAMP, max: [10.001, 1, 3] }, BOUNDS)).toBe(OUTSIDE);
    expect(shapeProblem({ ...RAMP, min: [2, -0.001, 2] }, BOUNDS)).toBe(OUTSIDE);
  });

  test("a region: the id, corners on whole millimetres, at least 1 cm thick, on the ground's x and z only", () => {
    expect(regionProblem(REGION, BOUNDS)).toBeNull();
    expect(regionProblem({ ...REGION, id: "" }, BOUNDS)).toBe(BAD_ID);
    expect(regionProblem({ ...REGION, min: [-1.0001, -1] }, BOUNDS)).toBe(OFF_GRID);
    expect(regionProblem({ ...REGION, max: [1, -0.995] }, BOUNDS)).toBe(TOO_THIN);
    expect(regionProblem({ ...REGION, max: [1, -0.99] }, BOUNDS)).toBeNull();
    expect(regionProblem({ ...REGION, max: [10.001, 1] }, BOUNDS)).toBe(OUTSIDE_GROUND);
    expect(regionProblem({ ...REGION, min: [-10, -10], max: [10, 10] }, { min: [-10, 3, -10], max: [10, 5, 10] })).toBeNull();
  });

  test("inside, side by side: 1 mm past each side is outside and on it is inside, for a spawn and a shape on x, y and z, a region on x and z", () => {
    // TE-E1-L3: each axis by a case of its own, so a check that leaves out an axis (a spawn's z, a region's z) or a side
    // turns this red, not only the seeded run. Values on whole millimetres, so that the grid rule takes each.
    const replaced = <T extends number[]>(values: T, axis: number, value: number): T => values.map((was, at) => (at === axis ? value : was)) as T;
    const millimetres = (metres: number): number => Math.round(metres * 1_000);
    for (const axis of [0, 1, 2]) {
      const low = millimetres(BOUNDS.min[axis] ?? 0);
      const high = millimetres(BOUNDS.max[axis] ?? 0);
      const spawnAt = (at: number): Spawn => ({ ...SPAWN, at: replaced(SPAWN.at, axis, metresOfMillimetres(at)) });
      expect([spawnProblem(spawnAt(low - 1), BOUNDS), spawnProblem(spawnAt(high + 1), BOUNDS)], `spawn, axis ${axis}`).toEqual([OUTSIDE, OUTSIDE]);
      expect([spawnProblem(spawnAt(low), BOUNDS), spawnProblem(spawnAt(high), BOUNDS)], `spawn, axis ${axis}`).toEqual([null, null]);
      const from = (min: number): Shape => ({ ...BOX, min: replaced(BOX.min, axis, metresOfMillimetres(min)) });
      const upTo = (max: number): Shape => ({ ...BOX, max: replaced(BOX.max, axis, metresOfMillimetres(max)) });
      expect([shapeProblem(from(low - 1), BOUNDS), shapeProblem(upTo(high + 1), BOUNDS)], `shape, axis ${axis}`).toEqual([OUTSIDE, OUTSIDE]);
      expect([shapeProblem(from(low), BOUNDS), shapeProblem(upTo(high), BOUNDS)], `shape, axis ${axis}`).toEqual([null, null]);
      if (axis === 1) continue;
      // A region's corners are x and z: the bounds' axes 0 and 2.
      const ground = axis === 0 ? 0 : 1;
      const regionFrom = (min: number): Region => ({ ...REGION, min: replaced(REGION.min, ground, metresOfMillimetres(min)) });
      const regionUpTo = (max: number): Region => ({ ...REGION, max: replaced(REGION.max, ground, metresOfMillimetres(max)) });
      expect([regionProblem(regionFrom(low - 1), BOUNDS), regionProblem(regionUpTo(high + 1), BOUNDS)], `region, axis ${axis}`).toEqual([OUTSIDE_GROUND, OUTSIDE_GROUND]);
      expect([regionProblem(regionFrom(low), BOUNDS), regionProblem(regionUpTo(high), BOUNDS)], `region, axis ${axis}`).toEqual([null, null]);
    }
  });

  test("each refusal has a sentence of its own, and the reach's sentence gives the reach", () => {
    const sentences = [BAD_ID, ID_TAKEN, OFF_GRID, BOUNDS_OFF_GRID, TOO_THIN, OUTSIDE, OUTSIDE_GROUND, BEYOND_AIM, BAD_FACING, LAST_SPAWN, PUSHED_OUT, NOT_BOUNDS, ...Object.values(TOO_MANY), ...Object.values(NOT_AN_ENTRY)];
    expect(new Set(sentences).size).toBe(sentences.length);
    expect(BEYOND_AIM).toContain("within 327.67 m either way, y from 0 up to 655.35 m");
  });

  test("the game's own test scene keeps every rule: the tool refuses nothing the loader takes there", () => {
    const level = readMap(JSON.parse(read("content/maps/test-scene.json")));
    if (!level.ok) throw new Error(level.problem);
    const { bounds, spawns, shapes, regions } = level.value;
    expect([spawns.length > 0, shapes.length > 0, regions.length > 0]).toEqual([true, true, true]);
    expect(boundsProblem(bounds)).toBeNull();
    const problems = [...spawns.map((spawn) => spawnProblem(spawn, bounds)), ...shapes.map((shape) => shapeProblem(shape, bounds)), ...regions.map((region) => regionProblem(region, bounds))];
    expect(problems.filter((problem) => problem !== null)).toEqual([]);
  });
});

describe("a command's value, read as the page reads a map's entry", () => {
  test("is a fresh copy, equal to what was given and frozen: neither its giver nor its holder can change it", () => {
    const given = { id: "box-a", min: [0, 0, 0], max: [1, 1, 1], type: "box" };
    const taken = readShape(given);
    if (taken === null) throw new Error("the box was not read");
    expect(taken).toEqual(given);
    expect(taken).not.toBe(given);
    expect([Object.isFrozen(taken), Object.isFrozen(taken.min), Object.isFrozen(taken.max)]).toEqual([true, true, true]);
    given.min[0] = 5;
    expect(taken.min[0]).toBe(0);
    expect(() => {
      taken.id = "box-b";
    }).toThrow(TypeError);
    expect(taken.id).toBe("box-a");
  });

  test("turns a minus zero to 0, in an entry and in the bounds", () => {
    const spawn = readSpawn({ id: "s", at: [-0, 0, -0], facing_deg: -0 });
    expect(spawn !== null && spawn.at.every((value) => Object.is(value, 0)) && Object.is(spawn.facing_deg, 0)).toBe(true);
    const bounds = readBounds({ min: [-0, 0, -0], max: [1, 1, 1] });
    expect(bounds !== null && Object.is(bounds.min[0], 0) && Object.is(bounds.min[2], 0) && Object.isFrozen(bounds)).toBe(true);
  });

  test("is refused when it is not the list's entry: a key more or less, a word not the map's, a number not finite", () => {
    expect([readSpawn(SPAWN), readShape(BOX), readShape(RAMP), readRegion(REGION), readBounds(BOUNDS)]).toEqual([SPAWN, BOX, RAMP, REGION, BOUNDS]);
    expect(readShape({ ...BOX, colour: "red" })).toBeNull();
    expect(readShape({ id: "b", min: [0, 0, 0], max: [1, 1, 1] })).toBeNull();
    expect(readShape({ ...RAMP, rises_toward: "up" })).toBeNull();
    expect(readShape({ ...BOX, rises_toward: "+x" })).toBeNull();
    expect(readSpawn({ ...SPAWN, facing_deg: Number.POSITIVE_INFINITY })).toBeNull();
    expect(readSpawn({ ...SPAWN, at: [0, 0] })).toBeNull();
    expect(readRegion({ ...REGION, kind: "lava" })).toBeNull();
    expect(readRegion(SPAWN)).toBeNull();
    expect(readBounds({ min: [0, 0], max: [1, 1, 1] })).toBeNull();
    expect([readBounds(null), readSpawn("spawn-a"), readShape([BOX])]).toEqual([null, null, null]);
  });

  test("a key named __proto__ is refused, and no prototype changes (ADR 0005, CD-9)", () => {
    const payload: unknown = JSON.parse('{"id":"b","min":[0,0,0],"max":[1,1,1],"type":"box","__proto__":{"polluted":true}}');
    expect(readShape(payload)).toBeNull();
    const taken = readShape(JSON.parse('{"id":"b","min":[0,0,0],"max":[1,1,1],"type":"box"}'));
    expect(taken !== null && Object.getPrototypeOf(taken) === Object.prototype && Object.getPrototypeOf(taken.min) === Array.prototype).toBe(true);
    expect(Object.hasOwn(Object.prototype, "polluted")).toBe(false);
    expect(({} as Record<string, unknown>)["polluted"]).toBeUndefined();
  });
});
