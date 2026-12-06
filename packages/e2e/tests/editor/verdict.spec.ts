// The level tool's verdict spec (EDITOR_V2.md section 8, E1), its first part: the door the level document reaches the
// game's map reading through (`@shamble/client/map`) resolves by its bare name, both in the specs' type check and when
// the spec runs, and the game's own map file reads through it; the tool's rules (its document's files, imported by
// path) take that file whole. E1's later steps add the seeded results, each handed to the players' own WebAssembly.
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { MAP_FORMAT, MAP_VERSION, readMap } from "@shamble/client/map";
import { boundsProblem, regionProblem, shapeProblem, spawnProblem } from "../../../editor/src/document/rules.ts";

test("the door resolves by its bare name, the game's own map file reads through it, and the tool's rules take it whole", () => {
  const tree: unknown = JSON.parse(readFileSync(new URL("../../../../content/maps/test-scene.json", import.meta.url), "utf8"));
  const { format, version } = tree as { readonly format?: unknown; readonly version?: unknown };
  expect(format).toBe(MAP_FORMAT);
  expect(version).toBe(MAP_VERSION);
  const level = readMap(tree);
  if (!level.ok) throw new Error(level.problem);
  const { bounds, spawns, shapes, regions } = level.value;
  const problems = [boundsProblem(bounds), ...spawns.map((spawn) => spawnProblem(spawn, bounds)), ...shapes.map((shape) => shapeProblem(shape, bounds)), ...regions.map((region) => regionProblem(region, bounds))];
  expect(problems.filter((problem) => problem !== null)).toEqual([]);
});
