// collision.rs's deep chain of cubes, read when a test runs, never copied (EA-E1-F8), for the level tool's browser
// specs: verdict.spec.ts asks the tool's door about it, and play.spec.ts plays it (E3: the play tab says the game's own
// sentence). Moved here from verdict.spec.ts so both read the one chain.
import { readFileSync } from "node:fs";
import { expect } from "@playwright/test";
import { MAP_FORMAT, MAP_VERSION } from "@shamble/client/map";
import { metresOfMillimetres } from "../../../editor/src/document/rules.ts";

/** The chain: the low corners of its one-centimetre cubes in millimetres, the most depth the world takes, and the sentence of a tree too deep with its two numbers to fill. */
export interface Chain {
  readonly corners: readonly (readonly [number, number, number])[];
  readonly most: number;
  readonly words: string;
}

/** What the chain's map keeps of a map: its id, its bounds, which it widens, its spawns and its regions. */
export interface Kept {
  readonly id: string;
  readonly bounds: { readonly min: readonly number[]; readonly max: readonly number[] };
  readonly spawns: readonly unknown[];
  readonly regions: readonly unknown[];
}

/** collision.rs's deep chain, read now. */
export function chainOfCollision(): Chain {
  const text = readFileSync(new URL("../../../../crates/sim/src/collision.rs", import.meta.url), "utf8");
  const most = /^pub const MAX_TREE_DEPTH: u32 = (\d+);$/m.exec(text);
  const chain = /^ *const CHAIN: \[\[i32; 3\]; (\d+)\] = \[(.*)\];$/m.exec(text);
  const words = /Self::TooDeep\(depth\) => format!\(\s*"([^"]+)"/.exec(text);
  if (most === null || chain === null || words === null) throw new Error("crates/sim/src/collision.rs no longer holds MAX_TREE_DEPTH, CHAIN and TooDeep's sentence as this test reads them");
  const corners = [...(chain[2] ?? "").matchAll(/\[(-?\d+), (-?\d+), (-?\d+)\]/g)].map(([, x, y, z]) => [Number(x), Number(y), Number(z)] as const);
  expect(corners).toHaveLength(Number(chain[1]));
  return { corners, most: Number(most[1]), words: words[1] ?? "" };
}

/**
 * `map` with the chain's first `count` cubes as its only shapes (the depth is theirs alone), in bounds on whole
 * centimetres that hold them and the map's spawns and regions: a level the tool's own rules take.
 */
export function chainMap(map: Kept, corners: Chain["corners"], count: number): unknown {
  const mm = (metres: number): number => Math.round(metres * 1_000);
  const some = corners.slice(0, count);
  const cubes = some.map((low, at) => ({ id: `cube_${String(at).padStart(2, "0")}`, min: low.map(metresOfMillimetres), max: low.map((value) => metresOfMillimetres(value + 10)), type: "box" }));
  const low = [0, 1, 2].map((axis) => Math.floor(Math.min(mm(map.bounds.min[axis] ?? 0), ...some.map((corner) => corner[axis] ?? 0)) / 10) * 10);
  const high = [0, 1, 2].map((axis) => Math.ceil(Math.max(mm(map.bounds.max[axis] ?? 0), ...some.map((corner) => (corner[axis] ?? 0) + 10)) / 10) * 10);
  return { format: MAP_FORMAT, version: MAP_VERSION, id: map.id, bounds: { min: low.map(metresOfMillimetres), max: high.map(metresOfMillimetres) }, spawns: map.spawns, shapes: cubes, regions: map.regions };
}
