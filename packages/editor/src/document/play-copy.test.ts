// The play copy (EDITOR_V2.md section 8, E1; play-copy.ts), on a bundle the game's loader takes on every CI run: a
// recording's frozen content (crates/devtools/recordings/first-loop.content.json, which
// packages/e2e/tests/replay/determinism.spec.ts hands to the players' WebAssembly). The copy of its own map, unchanged,
// is that bundle byte for byte: the tool writes the loader's form and leaves every other file as it came. A changed
// level goes in under the local map's id, in path order; a bundle without the map gets it in its place; a bundle that
// does not read is said in the page's own words. And E3's spawn rule: the first spawn is the least id by byte, as the
// game's spawn table ranks them; the top there is the bounds' floor, a box's top or a ramp's slope as body.rs reads it,
// the highest of those, rounded up to the millimetre and never past a top; "Play from here" moves that spawn alone, at
// 16 spawns too, refuses a point outside the bounds, never writes the level it is handed, and its play copy reads back.
import { readFileSync } from "node:fs";
import { canonicalOf } from "@shamble/client/canonical-text";
import { type Bounds, BUNDLE_FORMAT, BUNDLE_VERSION, LOCAL_MAP, readBundle, type Shape, type Spawn } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import { MEASURE, measureLevel } from "../view/measure.ts";
import { History } from "./history.ts";
import { type Level, type LevelView, openLevel, saveLevel } from "./level.ts";
import { firstSpawn, NOT_HERE, PLAY_PATH, playCopy, playFrom, surfaceAt } from "./play-copy.ts";
import { MAX_SPAWNS } from "./rules.ts";

const RECORDED = readFileSync(new URL("../../../../crates/devtools/recordings/first-loop.content.json", import.meta.url), "utf8");
const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);

/** Two texts in the order of their UTF-8 bytes, as Rust compares strings (soldiers.rs, `spawn_points`). */
function byByte(a: string, b: string): number {
  const [left, right] = [bytes(a), bytes(b)];
  for (let i = 0; i < Math.min(left.length, right.length); i += 1) if (left[i] !== right[i]) return (left[i] ?? 0) - (right[i] ?? 0);
  return left.length - right.length;
}

/** A bundle's files, path to text, as the page reads them, or a failed test. */
function filesOf(text: string): ReadonlyMap<string, string> {
  const read = readBundle(bytes(text));
  if (!read.ok) throw new Error(read.problem);
  return read.value;
}

/** The recording's own map as the tool opens it: in the game's form, so saved to its own bytes. */
function recordedLevel(): Level {
  const opened = openLevel(filesOf(RECORDED).get(PLAY_PATH) ?? "");
  if (!opened.ok) throw new Error(opened.problem);
  expect(opened.rewritten).toBe(false);
  return opened.level;
}

/** A play copy, or a failed test. */
function copied(built: string, level: LevelView): string {
  const copy = playCopy(bytes(built), level);
  if (!copy.ok) throw new Error(copy.problem);
  return copy.value;
}

/** A bundle in the game's form from files in the order given. */
const bundleOf = (files: readonly (readonly [string, string])[]): string =>
  canonicalOf({ files: files.map(([path, text]) => ({ path, text })), format: BUNDLE_FORMAT, version: BUNDLE_VERSION });

describe("the play copy of a bundle the loader takes", () => {
  test("of the recording's own map, unchanged, is the recording byte for byte", () => {
    expect(PLAY_PATH).toBe(`maps/${LOCAL_MAP}.json`);
    expect(copied(RECORDED, recordedLevel())).toBe(RECORDED);
  });

  test("holds a changed level under the local map's id, every other file byte for byte, the paths in order", () => {
    const level = recordedLevel();
    level.id = "my-level";
    const history = new History(level);
    const box = { id: "offered_box", type: "box", min: [-30, 0, -22], max: [-28, 1, -20] };
    expect(history.run({ kind: "add", list: "shapes", value: box }).ok).toBe(true);
    const copy = copied(RECORDED, level);
    const before = filesOf(RECORDED);
    const after = filesOf(copy);
    expect([...after.keys()]).toEqual([...before.keys()]);
    for (const [path, text] of before) if (path !== PLAY_PATH) expect(after.get(path), path).toBe(text);
    expect(after.get(PLAY_PATH)).toBe(saveLevel({ ...history.level, id: LOCAL_MAP }));
    const map = JSON.parse(after.get(PLAY_PATH) ?? "") as { id: string; shapes: { id: string }[] };
    expect(map.id).toBe(LOCAL_MAP);
    expect(map.shapes.at(-1)?.id).toBe("offered_box");
    expect(copy).toBe(bundleOf([...after]));
  });

  test("puts the map in its place in a bundle without it, and writes files given out of order in order", () => {
    const files = [...filesOf(RECORDED)];
    expect(files.map(([path]) => path)).toEqual(["camera/follow.json", PLAY_PATH, "movement/soldier.json", "weapons/smg.json"]);
    const level = recordedLevel();
    expect(copied(bundleOf(files.filter(([path]) => path !== PLAY_PATH)), level)).toBe(RECORDED);
    expect(copied(bundleOf([...files].reverse()), level)).toBe(RECORDED);
  });

  test("of a bundle that does not read is refused in readBundle's own words, and nothing is made", () => {
    const level = recordedLevel();
    for (const text of ["", "{}", "not a bundle", RECORDED.replace(BUNDLE_FORMAT, "another-format")]) {
      const read = readBundle(bytes(text));
      expect(read.ok).toBe(false);
      expect(playCopy(bytes(text), level)).toEqual(read);
    }
    const broken = Uint8Array.of(0xff, 0xfe);
    expect(playCopy(broken, level)).toEqual(readBundle(broken));
  });
});

/** The spawn rule's level: 40 m square, its floor at y `floor`, settled and frozen as the page holds a level. */
function levelOf(spawns: readonly Spawn[], shapes: readonly Shape[] = [], floor = 0): Level {
  const bounds: Bounds = { min: [-20, floor, -20], max: [20, 10, 20] };
  const opened = openLevel(saveLevel({ id: "spawn-rule", bounds, spawns, shapes, regions: [] }));
  if (!opened.ok) throw new Error(opened.problem);
  return opened.level;
}

const spawn = (id: string, at: Spawn["at"] = [0, 0, 0], facing_deg = 0): Spawn => ({ id, at, facing_deg });
const BOX: Shape = { id: "box-a", type: "box", min: [2, 0, 2], max: [4, 2.5, 4] };

/** What "Play from here" made, or a failed test. */
function played(level: LevelView, x: number, z: number): LevelView {
  const made = playFrom(level, x, z);
  if (!made.ok) throw new Error(made.problem);
  return made.value;
}

describe("Play from here: the level's first spawn by the game's order, moved to the point", () => {
  test("the first spawn is the least id by byte, as the game ranks them, never by the list's place", () => {
    for (const [ids, first] of [
      [["street_2", "a-b", "a_b", "street_10"], "a-b"],
      [["aa", "a_b", "a0", "a-b"], "a-b"],
      [["street_2", "street_10"], "street_10"],
      [["zz", "a", "9", "0"], "0"],
    ] as const) {
      expect(firstSpawn(levelOf(ids.map((id) => spawn(id))))?.id, ids.join(" ")).toBe(first);
      // The game's own order: the ids' UTF-8 bytes compared (soldiers.rs, `spawn_points`).
      expect([...ids].sort(byByte)[0]).toBe(first);
    }
    expect(firstSpawn({ ...levelOf([spawn("a")]), spawns: [] })).toBeNull();
  });

  test("the top there: the bounds' floor, a box's top with its edges, the highest of the shapes that hold the point", () => {
    expect(surfaceAt(levelOf([spawn("a")], [], 0.5), 0, 0)).toBe(0.5);
    const level = levelOf([spawn("a")], [BOX]);
    for (const [x, z] of [[3, 3], [2, 2], [4, 4], [2, 4]] as const) expect(surfaceAt(level, x, z), `${x}, ${z}`).toBe(2.5);
    expect(surfaceAt(level, 4.001, 3)).toBe(0);
    // A box 2.2 m tall under a ramp rising 1 m to 3 m over x 10 to 14: the box where the slope is lower, the slope where higher.
    const ramp: Shape = { id: "ramp-a", type: "ramp", rises_toward: "+x", min: [10, 1, 10], max: [14, 3, 12] };
    const under: Shape = { id: "box-b", type: "box", min: [10, 1, 10], max: [14, 2.2, 12] };
    for (const shapes of [[ramp, under], [under, ramp]]) {
      const both = levelOf([spawn("a")], shapes);
      expect(surfaceAt(both, 11, 11)).toBe(2.2);
      expect(surfaceAt(both, 13, 11)).toBe(2.5);
    }
  });

  test("a ramp's slope as body.rs's `height_at` reads it, each way it rises, at its low edge, its middle and its high edge", () => {
    const cases: readonly (readonly [Shape["min"], Shape["max"], "+x" | "-x" | "+z" | "-z", readonly (readonly [number, number, number])[]])[] = [
      [[10, 1, 10], [14, 3, 12], "+x", [[10, 11, 1], [12, 11, 2], [14, 11, 3]]],
      [[10, 1, 10], [14, 3, 12], "-x", [[10, 11, 3], [12, 11, 2], [14, 11, 1]]],
      [[10, 1, 10], [12, 3, 14], "+z", [[11, 10, 1], [11, 12, 2], [11, 14, 3]]],
      [[10, 1, 10], [12, 3, 14], "-z", [[11, 10, 3], [11, 12, 2], [11, 14, 1]]],
    ];
    for (const [min, max, rises_toward, points] of cases) {
      const level = levelOf([spawn("a")], [{ id: "ramp-a", type: "ramp", rises_toward, min, max }]);
      for (const [x, z, top] of points) expect(surfaceAt(level, x, z), `${rises_toward} at ${x}, ${z}`).toBe(top);
    }
  });

  test("a slope's height rounded up to the millimetre, never past its top, and float noise over a millimetre adds none", () => {
    const ramp: Shape = { id: "ramp-a", type: "ramp", rises_toward: "+x", min: [0, 0.5, 0], max: [3, 1.5, 1] };
    const level = levelOf([spawn("a")], [ramp]);
    expect(surfaceAt(level, 1, 0.5)).toBe(0.834);
    expect(surfaceAt(level, 2.9999, 0.5)).toBe(1.5);
    // 0.1 m over 1.2 m, at 0.9 m: exactly 75 mm, which doubles compute a hair above.
    expect((0.1 - 0) * (0.9 / 1.2) * 1_000).toBeGreaterThan(75);
    const fine: Shape = { id: "ramp-b", type: "ramp", rises_toward: "+x", min: [0, 0, 0], max: [1.2, 0.1, 1] };
    expect(surfaceAt(levelOf([spawn("a")], [fine]), 0.9, 0.5)).toBe(0.075);
  });

  test("the spawn it moves keeps the tool's own rules: run as a change through the history, it is taken, and the level is the one played", () => {
    // The rules (rules.ts, tied to map.rs by rules.test.ts): a spawn's point on whole millimetres, inside the bounds on all three axes.
    const ramp: Shape = { id: "ramp-a", type: "ramp", rises_toward: "+x", min: [10, 1, 10], max: [14, 3, 12] };
    for (const [x, z, y] of [[0.0004, 7.1234, 0], [20, -20, 0], [-20, 20, 0], [3, 3, 2.5], [11.1111, 11, 1.556]] as const) {
      const level = levelOf([spawn("b", [1, 0, 1]), spawn("a", [5, 0, 5], 90)], [BOX, ramp]);
      const made = played(level, x, z);
      const moved = made.spawns.find(({ id }) => id === "a");
      if (moved === undefined) throw new Error("the first spawn is gone");
      expect(moved.at[1], `${x}, ${z}`).toBe(y);
      const history = new History(level);
      expect(history.run({ kind: "change", list: "spawns", id: "a", value: moved }).ok, `${x}, ${z}`).toBe(true);
      expect(saveLevel(history.level), `${x}, ${z}`).toBe(saveLevel(made));
    }
  });

  test("a ramp of no length along its rise, which only an opened level holds, gives its top, so the copy keeps numbers for the loader to judge", () => {
    const thin: Shape = { id: "ramp-thin", type: "ramp", rises_toward: "+x", min: [5, 0, -2], max: [5, 1, 2] };
    const level = levelOf([spawn("a")], [thin]);
    expect(surfaceAt(level, 5, 0)).toBe(1);
    const made = played(level, 5, 0);
    expect(made.spawns[0]?.at).toEqual([5, 1, 0]);
    expect(copied(RECORDED, made)).not.toContain("null");
  });

  test("moves the first spawn by the game's order to the point, on the top there, its id and facing kept, and nothing else", () => {
    const level = levelOf([spawn("street_2", [1, 0, 1], 90), spawn("a-b", [6, 0, 6], 45), spawn("a_b", [7, 0, 7], 180), spawn("street_10", [8, 0, 8], 270)], [BOX]);
    const before = saveLevel(level);
    const made = played(level, 3, 3);
    expect(made.spawns.map(({ id }) => id)).toEqual(level.spawns.map(({ id }) => id));
    const moved = made.spawns.find(({ id }) => id === "a-b");
    expect(moved).toEqual({ id: "a-b", at: [3, 2.5, 3], facing_deg: 45 });
    expect(Object.isFrozen(moved) && Object.isFrozen(moved?.at)).toBe(true);
    for (const [at, each] of made.spawns.entries()) if (each.id !== "a-b") expect(each).toBe(level.spawns[at]);
    expect([made.id, made.bounds, made.shapes, made.regions]).toEqual([level.id, level.bounds, level.shapes, level.regions]);
    expect(made.shapes).toBe(level.shapes);
    expect(saveLevel(level)).toBe(before);
  });

  test("at 16 spawns the count and the ids stay; a level holding the id 0 plays from the point; no spawn, the level as it is", () => {
    const full = levelOf(Array.from({ length: MAX_SPAWNS }, (_, k) => spawn(`s${k}`, [k, 0, 0])));
    const made = played(full, -5, 5);
    expect(made.spawns.map(({ id }) => id)).toEqual(full.spawns.map(({ id }) => id));
    expect(made.spawns.find(({ id }) => id === "s0")?.at).toEqual([-5, 0, 5]);
    expect(played(levelOf([spawn("a", [1, 0, 1]), spawn("0", [2, 0, 2])]), 4, 4).spawns.map(({ at }) => at)).toEqual([[1, 0, 1], [4, 0, 4]]);
    const none = { ...levelOf([spawn("a")]), spawns: [] };
    expect(playFrom(none, 4, 4)).toEqual({ ok: true, value: none });
  });

  test("the point held to the millimetre; a point outside the bounds on x or z, or no number, is refused with NOT_HERE", () => {
    const level = levelOf([spawn("a")]);
    expect(played(level, 1.23456, -0.0004).spawns[0]?.at).toEqual([1.235, 0, 0]);
    expect(Object.is(played(level, 1.23456, -0.0004).spawns[0]?.at[2], 0)).toBe(true);
    for (const [x, z] of [[20, -20], [-20, 20], [20.0004, 0]] as const) expect(playFrom(level, x, z).ok, `${x}, ${z}`).toBe(true);
    for (const [x, z] of [[-20.001, 0], [20.001, 0], [0, -20.001], [0, 20.001], [20.0005, 0], [Number.NaN, 0], [0, Number.POSITIVE_INFINITY]] as const) {
      expect(playFrom(level, x, z), `${x}, ${z}`).toEqual({ ok: false, problem: NOT_HERE });
    }
  });

  test("the play copy of the recording's map, played from a point, reads back with its first spawn standing there", () => {
    const level = recordedLevel();
    const first = firstSpawn(level);
    if (first === null) throw new Error("the recording's map has no spawn");
    const [x, z] = [(level.bounds.min[0] + level.bounds.max[0]) / 2 + 0.0123, (level.bounds.min[2] + level.bounds.max[2]) / 2 - 0.0456];
    const [px, pz] = [Math.round(x * 1_000) / 1_000, Math.round(z * 1_000) / 1_000];
    const made = played(level, x, z);
    const map = JSON.parse(filesOf(copied(RECORDED, made)).get(PLAY_PATH) ?? "") as { spawns: Spawn[] };
    expect(map.spawns.find(({ id }) => id === first.id)?.at).toEqual([px, surfaceAt(level, px, pz), pz]);
    expect(map.spawns.filter(({ id }) => id !== first.id)).toEqual(level.spawns.filter(({ id }) => id !== first.id));
  });

  test("on the 2,048-shape measure level, a timing line, printed and not asserted", () => {
    const level = measureLevel(MEASURE.over);
    const start = performance.now();
    const made = played(level, 10, 10);
    const middle = performance.now();
    expect(playCopy(bytes(RECORDED), made).ok).toBe(true);
    console.log(`playFrom ${(middle - start).toFixed(2)} ms and playCopy ${(performance.now() - middle).toFixed(2)} ms on the ${level.shapes.length}-shape level`);
  });
});
