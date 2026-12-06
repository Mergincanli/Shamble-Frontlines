// The level tool's verdict spec (EDITOR_V2.md section 8, E1), its first part: the door the level document reaches the
// game's map reading through (`@shamble/client/map`) resolves by its bare name, both in the specs' type check and when
// the spec runs, and the game's own map file reads through it. E1's later steps add the document's files and the
// seeded results, each handed to the players' own WebAssembly.
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { MAP_FORMAT, MAP_VERSION, readMap } from "@shamble/client/map";

test("the door resolves by its bare name, and the game's own map file reads through it", () => {
  const tree: unknown = JSON.parse(readFileSync(new URL("../../../../content/maps/test-scene.json", import.meta.url), "utf8"));
  const { format, version } = tree as { readonly format?: unknown; readonly version?: unknown };
  expect(format).toBe(MAP_FORMAT);
  expect(version).toBe(MAP_VERSION);
  expect(readMap(tree).ok).toBe(true);
});
