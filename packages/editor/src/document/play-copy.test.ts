// The play copy (EDITOR_V2.md section 8, E1; play-copy.ts), on a bundle the game's loader takes on every CI run: a
// recording's frozen content (crates/devtools/recordings/first-loop.content.json, which
// packages/e2e/tests/replay/determinism.spec.ts hands to the players' WebAssembly). The copy of its own map, unchanged,
// is that bundle byte for byte: the tool writes the loader's form and leaves every other file as it came. A changed
// level goes in under the local map's id, in path order; a bundle without the map gets it in its place; a bundle that
// does not read is said in the page's own words.
import { readFileSync } from "node:fs";
import { canonicalOf } from "@shamble/client/canonical-text";
import { BUNDLE_FORMAT, BUNDLE_VERSION, LOCAL_MAP, readBundle } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import { History } from "./history.ts";
import { type Level, openLevel, saveLevel } from "./level.ts";
import { PLAY_PATH, playCopy } from "./play-copy.ts";

const RECORDED = readFileSync(new URL("../../../../crates/devtools/recordings/first-loop.content.json", import.meta.url), "utf8");
const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);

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
function copied(built: string, level: Level): string {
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
    expect(files.map(([path]) => path)).toEqual(["camera/follow.json", PLAY_PATH, "movement/soldier.json"]);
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
