// The level document's open and save (level.ts): the game's own test scene opens and saves to its own bytes; open's
// six cases, each by its named behaviour (over 1 MiB in UTF-8 bytes, not JSON, not the map's shape, an id repeated in a
// list: refused in fixed words that echo nothing of the text and never blame the build; a minus zero: turned to 0; a
// text not in the game's form: opens, and saving rewrites it); a tree nested deep, refused before the writer sees it; a
// __proto__ key (ADR 0005, CD-9); a level at every cap within the loader's 1 MiB and 16,384 values; open and save
// timed at the caps (plan-e1 section 6); and save writes, object by object, the members the map schema requires, while
// the schema names none it does not require (E2, EA-E1-F5's tie).
import { readFileSync } from "node:fs";
import { canonicalOf } from "@shamble/client/canonical-text";
import { MAP_FORMAT, MAP_VERSION } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import { NOT_THE_MAP } from "../../../client/src/app/content.ts";
import { type Level, LISTS, NOT_A_LEVEL, NOT_JSON, openLevel, REPEATED_ID, saveLevel, TOO_LONG } from "./level.ts";
import { MAX_ID_BYTES, MAX_LEVEL_BYTES, MAX_REGIONS, MAX_SHAPES, MAX_SPAWNS, metresOfMillimetres, regionProblem, shapeProblem, spawnProblem } from "./rules.ts";

const repository = new URL("../../../../", import.meta.url);
const read = (file: string): string => readFileSync(new URL(file, repository), "utf8");
const bytes = (text: string): number => new TextEncoder().encode(text).length;
const SCENE = read("content/maps/test-scene.json");
const REFUSALS = new Set([TOO_LONG, NOT_JSON, NOT_A_LEVEL, ...Object.values(REPEATED_ID)]);

/** A small level's tree, in the game's form once written by its writer. */
const small = () => ({
  format: MAP_FORMAT,
  version: MAP_VERSION,
  id: "small",
  bounds: { min: [-10, 0, -10], max: [10, 5, 10] },
  spawns: [{ id: "spawn-a", at: [0, 0, 0], facing_deg: 0 }],
  shapes: [{ id: "box-a", min: [0, 0, 0], max: [1, 1, 1], type: "box" }],
  regions: [{ id: "grass-a", kind: "grass", min: [-1, -1], max: [1, 1] }],
});
const SMALL = canonicalOf(small());

/** The level open gives, or a failed test. */
function opened(text: string): { level: Level; rewritten: boolean } {
  const result = openLevel(text);
  if (!result.ok) throw new Error(`refused: ${result.problem}`);
  return result;
}

/** Why open refused a text: one of its fixed sentences, never the page's, which blames the build. */
function refusal(text: string): string {
  const result = openLevel(text);
  if (result.ok) throw new Error("opened");
  expect(REFUSALS.has(result.problem), result.problem).toBe(true);
  expect(result.problem).not.toBe(NOT_THE_MAP);
  return result.problem;
}

describe("open and save", () => {
  test("the game's own test scene opens, is in the game's form, and saves to its own bytes", () => {
    const { level, rewritten } = opened(SCENE);
    expect(rewritten).toBe(false);
    expect(saveLevel(level)).toBe(SCENE);
    expect(saveLevel(opened(saveLevel(level)).level)).toBe(SCENE);
  });

  test("an opened level is fresh each time, its entries and bounds frozen", () => {
    const first = opened(SMALL).level;
    const second = opened(SMALL).level;
    expect(first).toEqual(second);
    expect(first).not.toBe(second);
    const box = first.shapes[0];
    if (box === undefined) throw new Error("no box");
    expect([Object.isFrozen(box), Object.isFrozen(box.min), Object.isFrozen(first.bounds), Object.isFrozen(first.spawns[0])]).toEqual([true, true, true, true]);
    expect(() => {
      box.max[0] = 2;
    }).toThrow(TypeError);
    expect(saveLevel(first)).toBe(SMALL);
  });
});

/** What this test reads of the generated map schema: each object's members, those it requires and those it names. */
type Members = { readonly required: readonly string[]; readonly properties: Readonly<Record<string, unknown>> };
interface MapSchema extends Members {
  readonly properties: {
    readonly bounds: Members;
    readonly spawns: { readonly items: Members };
    readonly shapes: { readonly items: { readonly oneOf: readonly Members[] } };
    readonly regions: { readonly items: Members };
  };
}

describe("save writes the members the game's map schema requires, object by object (EA-E1-F5)", () => {
  test("the saved text's keys equal the schema's required, for the level, its bounds, a spawn, a box, a ramp and a region", () => {
    const schema = JSON.parse(read("packages/types/src/generated/content/schema/map.schema.json")) as MapSchema;
    const keys = (object: object): string[] => Object.keys(object).toSorted();
    const required = ({ required }: Members): string[] => required.toSorted();
    const ramp = { id: "ramp-a", min: [2, 0, 0], max: [3, 1, 1], type: "ramp", rises_toward: "+x" };
    const text = canonicalOf({ ...small(), shapes: [...small().shapes, ramp] });
    type Saved = { readonly bounds: object; readonly spawns: readonly object[]; readonly shapes: readonly object[]; readonly regions: readonly object[] };
    const saved = JSON.parse(saveLevel(opened(text).level)) as Saved;
    const [spawn] = saved.spawns;
    const [box, slope] = saved.shapes;
    const [region] = saved.regions;
    if (spawn === undefined || box === undefined || slope === undefined || region === undefined) throw new Error("an entry is missing");
    const { bounds, spawns, shapes, regions } = schema.properties;
    expect(keys(saved)).toEqual(required(schema));
    expect(keys(saved.bounds)).toEqual(required(bounds));
    expect(keys(spawn)).toEqual(required(spawns.items));
    expect([keys(box), keys(slope)].toSorted()).toEqual(shapes.items.oneOf.map(required).toSorted());
    expect(keys(region)).toEqual(required(regions.items));
    // And no member is optional, so none can be left out of a saved level unseen: a member that version 2 names
    // without requiring it turns this red until save and this test name it.
    for (const object of [schema, bounds, spawns.items, ...shapes.items.oneOf, regions.items]) expect(keys(object.properties)).toEqual(required(object));
  });
});

describe("open's six cases, each by its named behaviour", () => {
  test("1. over 1 MiB in UTF-8 bytes, as the loader counts: refused before it is read; at exactly 1 MiB it opens", () => {
    const padded = SMALL + " ".repeat(MAX_LEVEL_BYTES - bytes(SMALL));
    expect(bytes(padded)).toBe(MAX_LEVEL_BYTES);
    expect(opened(padded).rewritten).toBe(true);
    expect(refusal(`${padded} `)).toBe(TOO_LONG);
    // Counted in bytes, not in letters: one letter more than an ASCII byte tips it, and the size comes before the JSON.
    const letters = `${" ".repeat(MAX_LEVEL_BYTES - 1)}é`;
    expect([letters.length, bytes(letters)]).toEqual([MAX_LEVEL_BYTES, MAX_LEVEL_BYTES + 1]);
    expect(refusal(letters)).toBe(TOO_LONG);
    expect(refusal("x".repeat(MAX_LEVEL_BYTES + 1))).toBe(TOO_LONG);
  });

  test("2. not JSON: refused, and the sentence holds nothing of the text", () => {
    for (const text of ["", "{", "{'id': 1}", "hello", '{"id": hello-from-the-text}', SMALL.slice(0, -3)]) {
      const problem = refusal(text);
      expect(problem, JSON.stringify(text.slice(0, 40))).toBe(NOT_JSON);
      expect(problem).not.toContain("hello");
    }
  });

  test("3. not the map's shape (the page's readMap): refused in the tool's own sentence", () => {
    const tree = (change: (level: Record<string, unknown>) => void): string => {
      const level: Record<string, unknown> = small();
      change(level);
      return JSON.stringify(level);
    };
    const texts = [
      "null",
      "[]",
      "{}",
      '"text"',
      "42",
      read("content/camera/follow.json"),
      tree((level) => void (level["format"] = "shamble-camera")),
      tree((level) => void (level["version"] = MAP_VERSION + 1)),
      tree((level) => void (level["colour"] = "red")),
      tree((level) => void delete level["regions"]),
      tree((level) => void (level["shapes"] = [{ id: "ball", min: [0, 0, 0], max: [1, 1, 1], type: "sphere" }])),
      tree((level) => void (level["spawns"] = [{ id: "spawn-a", at: [0, 0], facing_deg: 0 }])),
      tree((level) => void (level["spawns"] = [{ id: "spawn-a", at: [0, 0, 0], facing_deg: "north" }])),
      tree((level) => void (level["id"] = 7)),
    ];
    for (const text of texts) expect(refusal(text), text.slice(0, 60)).toBe(NOT_A_LEVEL);
  });

  test("4. an id repeated in a list: refused with a sentence naming the list, never the id; __proto__ and constructor too, and one of each opens", () => {
    const names = Object.getOwnPropertyNames(Object.prototype).sort();
    for (const list of LISTS) {
      const level = small();
      const entries: unknown[] = level[list];
      entries.push(entries[0]);
      expect(refusal(JSON.stringify(level)), list).toBe(REPEATED_ID[list]);
    }
    for (const id of ["__proto__", "constructor"]) {
      const level = small();
      level.shapes = [
        { id, min: [0, 0, 0], max: [1, 1, 1], type: "box" },
        { id, min: [2, 0, 2], max: [3, 1, 3], type: "box" },
      ];
      level.regions = [
        { id, kind: "grass", min: [-1, -1], max: [1, 1] },
        { id, kind: "street", min: [2, 2], max: [3, 3] },
      ];
      expect(refusal(JSON.stringify(level)), id).toBe(REPEATED_ID.shapes);
      expect(refusal(JSON.stringify({ ...level, shapes: [] })), id).toBe(REPEATED_ID.regions);
      for (const problem of Object.values(REPEATED_ID)) expect(problem).not.toContain(id);
    }
    // One of each id is no repeat: a level may name an entry __proto__ or constructor, which its rules then judge. (A
    // plain object keyed by id would take either for a repeat at its first sight, from what its prototype holds.)
    for (const id of ["__proto__", "constructor"]) {
      const level = small();
      level.shapes = [{ id, min: [0, 0, 0], max: [1, 1, 1], type: "box" }];
      level.regions = [{ id, kind: "grass", min: [-1, -1], max: [1, 1] }];
      const { shapes, regions } = opened(JSON.stringify(level)).level;
      expect([shapes[0]?.id, regions[0]?.id], id).toEqual([id, id]);
    }
    expect(Object.getOwnPropertyNames(Object.prototype).sort()).toEqual(names);
  });

  test("5. a minus zero: turned to 0, the same position, so saving can never throw", () => {
    const text = SMALL.replace('"facing_deg": 0', '"facing_deg": -0').replace(/"at": \[[^\]]*\]/, '"at": [-0, 0, -0.0]');
    expect(text).not.toBe(SMALL);
    const { level, rewritten } = opened(text);
    const spawn = level.spawns[0];
    expect(spawn !== undefined && spawn.at.every((value) => Object.is(value, 0)) && Object.is(spawn.facing_deg, 0)).toBe(true);
    expect(rewritten).toBe(true);
    expect(saveLevel(level)).toBe(SMALL);
  });

  test("6. a text not in the game's form opens, says that saving rewrites it, and saves in the game's form", () => {
    const twice = SMALL.replace('"id": "small"', '"id": "first",\n  "id": "small"');
    const others = [twice, JSON.stringify(small()), SMALL.replaceAll("\n", "\r\n"), `\n${SMALL}`, SMALL.replace('"max": [\n        1,', '"max": [\n        1.0,')];
    for (const text of others) {
      const { level, rewritten } = opened(text);
      expect(rewritten, JSON.stringify(text.slice(0, 30))).toBe(true);
      expect(saveLevel(level)).toBe(SMALL);
    }
    // A key written twice: the reader keeps the last, as the page's JSON.parse does (the loader refuses the text).
    expect(opened(twice).level.id).toBe("small");
    expect(opened(SMALL).rewritten).toBe(false);
  });

  test("a text nested deep within 1 MiB is refused in fixed words, and nothing throws: the writer never sees the raw tree", () => {
    // 500,000 lists, one in another: JSON.parse takes them (V8's parser does not recurse), the page's readMap refuses
    // them at their first level, and the writer, which recurses, is never run on them.
    const deep = `${"[".repeat(500_000)}${"]".repeat(500_000)}`;
    const inList = SMALL.replace('"spawns": [', `"spawns": [${deep}, `);
    expect(inList).not.toBe(SMALL);
    for (const text of [deep, inList]) {
      expect(bytes(text)).toBeLessThan(MAX_LEVEL_BYTES);
      expect(refusal(text)).toBe(NOT_A_LEVEL);
    }
  });

  test("a __proto__ key is refused, wherever it stands, and no prototype changes (ADR 0005, CD-9)", () => {
    const top = SMALL.replace('"id": "small"', '"id": "small",\n  "__proto__": {"polluted": true}');
    const inShape = SMALL.replace('"id": "box-a"', '"id": "box-a",\n      "__proto__": {"polluted": true}');
    for (const text of [top, inShape]) expect(refusal(text)).toBe(NOT_A_LEVEL);
    expect(Object.hasOwn(Object.prototype, "polluted")).toBe(false);
    expect(({} as Record<string, unknown>)["polluted"]).toBeUndefined();
    const { level } = opened(SMALL);
    const objects = [level, level.bounds, ...level.spawns, ...level.shapes, ...level.regions];
    expect(objects.every((object) => Object.getPrototypeOf(object) === Object.prototype)).toBe(true);
    expect([level.spawns, level.shapes, level.regions, level.bounds.min].every((list) => Object.getPrototypeOf(list) === Array.prototype)).toBe(true);
  });
});

/** Every value of a tree, the top included, as the loader counts them (json.rs, MAX_NODES). */
const values = (value: unknown): number => {
  if (Array.isArray(value)) return 1 + value.reduce((sum: number, item: unknown) => sum + values(item), 0);
  if (typeof value === "object" && value !== null) return 1 + Object.values(value).reduce((sum: number, item: unknown) => sum + values(item), 0);
  return 1;
};

/** A level at every cap, each entry within the rules, each id 64 bytes, each number as long as the grid lets it be. */
function cappedText(): string {
  const id = (head: string, at: number): string => `${head}${String(at).padStart(MAX_ID_BYTES - head.length, "0")}`;
  const mm = metresOfMillimetres;
  const towards = ["+x", "-x", "+z", "-z"];
  return JSON.stringify({
    format: MAP_FORMAT,
    version: MAP_VERSION,
    id: id("level-", 0),
    bounds: { min: [-327.67, 0, -327.67], max: [327.67, 655.35, 327.67] },
    spawns: Array.from({ length: MAX_SPAWNS }, (_, at) => ({ id: id("spawn-", at), at: [mm(-327_669 + at), mm(655_349 - at), mm(327_669 - at)], facing_deg: 359.99999999999994 })),
    shapes: Array.from({ length: MAX_SHAPES }, (_, at) => ({
      id: id("shape-", at),
      min: [mm(-327_669 + at), mm(1 + at), mm(-327_669 + at)],
      max: [mm(327_669 - at), mm(655_349 - at), mm(327_669 - at)],
      ...(at % 2 === 0 ? { type: "box" } : { type: "ramp", rises_toward: towards[at % 4] }),
    })),
    regions: Array.from({ length: MAX_REGIONS }, (_, at) => ({ id: id("region-", at), kind: at % 2 === 0 ? "street" : "grass", min: [mm(-327_669 + at), mm(-327_669 + at)], max: [mm(327_669 - at), mm(327_669 - at)] })),
  });
}

describe("a level at every cap", () => {
  test("keeps every rule, saves within the loader's 1 MiB and 16,384 values, and opens back to the same bytes", () => {
    const { level } = opened(cappedText());
    expect([level.spawns.length, level.shapes.length, level.regions.length]).toEqual([MAX_SPAWNS, MAX_SHAPES, MAX_REGIONS]);
    const broken = [...level.spawns.map((spawn) => spawnProblem(spawn, level.bounds)), ...level.shapes.map((shape) => shapeProblem(shape, level.bounds)), ...level.regions.map((region) => regionProblem(region, level.bounds))];
    expect(broken.filter((problem) => problem !== null)).toEqual([]);
    const saved = saveLevel(level);
    const json = readFileSync(new URL("crates/content/src/json.rs", repository), "utf8");
    const most = /^pub const MAX_NODES: u32 = ([0-9_]+);$/m.exec(json);
    expect(most, "MAX_NODES in crates/content/src/json.rs").not.toBeNull();
    expect(bytes(saved)).toBeLessThan(MAX_LEVEL_BYTES);
    expect(values(JSON.parse(saved))).toBeLessThanOrEqual(Number((most?.[1] ?? "").replaceAll("_", "")));
    const again = opened(saved);
    expect([again.rewritten, saveLevel(again.level) === saved]).toEqual([false, true]);
    console.log(`a level at every cap: ${bytes(saved)} bytes, ${values(JSON.parse(saved))} values`);
  });

  test("open and save at the caps each take at most 50 ms (the median of 7, printed)", () => {
    const text = cappedText();
    const median = (run: () => void): number => {
      const times = Array.from({ length: 7 }, () => {
        const started = performance.now();
        run();
        return performance.now() - started;
      }).sort((a, b) => a - b);
      return times[3] ?? Number.POSITIVE_INFINITY;
    };
    const { level } = opened(text);
    const open = median(() => void openLevel(text));
    const save = median(() => void saveLevel(level));
    console.log(`open at the caps: median ${open.toFixed(2)} ms; save: median ${save.toFixed(2)} ms`);
    expect(open).toBeLessThanOrEqual(50);
    expect(save).toBeLessThanOrEqual(50);
  });
});
