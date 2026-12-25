// The shooting range with its 13 dummies (the dummy and the hit; his Advisor's RANGE-RENAME): the level tool's range
// (packages/editor/src/document/range.ts), put as the local map into a bundle the game's loader takes (the first
// recording's frozen content) by the tool's own play copy, plays on the players' file in local play with the map's
// targets: from the first block, him at its start and a dummy at each of its 13 target spawns, slots 1 to 13 in their
// ids' order, standing, on the dummies' team, at full health. Local play alone on the same bundle holds him alone.
import { readFileSync } from "node:fs";
import { BLOCK_LAYOUT } from "@shamble/types";
import { expect, test } from "vitest";
import { readBundle, readMap, readMovement } from "../../client/src/app/content.ts";
import { AIM_BODY, aimPoint, castBodiesOf } from "../../client/src/cast/cast.ts";
import { buildCastWorld } from "../../client/src/cast/world.ts";
import { drawnOthers, POSE, ROWS } from "../../client/src/soldier/rows.ts";
import { openLevel } from "../../editor/src/document/level.ts";
import { playCopy } from "../../editor/src/document/play-copy.ts";
import { RANGE_START, RANGE_TARGETS, rangeText } from "../../editor/src/document/range.ts";
import { initSync, Sim, tick_hz } from "../pkg/sim_wasm.js";
import { MODE_LOCAL, MODE_LOCAL_TARGETS } from "../src/messages.ts";
import { readPlainFile } from "./plain-file.ts";

const wasm = initSync({ module: readFileSync(new URL("../pkg/sim_wasm_bg.wasm", import.meta.url)) });
const SEED = new Uint8Array(32).fill(7);

/** The range in the recording's bundle, as the level tool's Play hands it to the game. */
function rangeBundle() {
  const recorded = readPlainFile(new URL("../../../crates/devtools/recordings/", import.meta.url), "first-loop.content.json");
  const opened = openLevel(rangeText());
  if (!opened.ok) throw new Error(opened.problem);
  const copy = playCopy(recorded, opened.level);
  if (!copy.ok) throw new Error(copy.problem);
  return new TextEncoder().encode(copy.value);
}

/** The soldiers of a match's first block: each row that holds one, its slot, feet, flags, team and health. */
function firstRows(mode) {
  const sim = new Sim(SEED, mode, 0, rangeBundle());
  const period = 1000 / tick_hz();
  sim.rebase(1000);
  sim.step(1000 + period);
  const { header, soldiers } = BLOCK_LAYOUT;
  const view = new DataView(wasm.memory.buffer, sim.block_ptr(), sim.block_len());
  const count = view.getUint32(header.offset + header.fields.soldier_count.offset, true);
  const rows = [];
  for (let slot = 0; slot < soldiers.rows; slot += 1) {
    const at = soldiers.offset + slot * soldiers.stride;
    const field = (name) => at + soldiers.fields[name].offset;
    if (view.getUint32(field("id"), true) === 0) continue;
    rows.push({
      slot,
      at: ["pos_x", "pos_y", "pos_z"].map((name) => view.getFloat32(field(name), true)),
      flags: view.getUint8(field("flags")),
      team: view.getUint8(field("team")),
      health: view.getUint32(field("health"), true),
    });
  }
  sim.free();
  return { count, rows };
}

test("the shooting range plays with a dummy at each of its 13 target spawns, and alone without the targets", () => {
  expect(RANGE_TARGETS).toHaveLength(13);
  const alone = firstRows(MODE_LOCAL);
  expect([alone.count, alone.rows.map(({ slot }) => slot)]).toEqual([1, [0]]);
  const { count, rows } = firstRows(MODE_LOCAL_TARGETS);
  expect(count).toBe(14);
  expect(rows.map(({ slot }) => slot)).toEqual([...Array(14).keys()]);
  // Him at the start, then each target in its ids' order, at the spawn's point: the same f32 numbers.
  const spawns = [RANGE_START, ...RANGE_TARGETS];
  expect(rows.map(({ at }) => at)).toEqual(spawns.map(({ at }) => at.map(Math.fround)));
  // The dummies: on a team of their own (1), standing (occupied, alive, on the ground), at the table's full health.
  const dummies = rows.slice(1);
  expect(new Set(dummies.map(({ team, flags }) => `${team} ${flags}`))).toEqual(new Set(["1 7"]));
  expect(new Set(dummies.map(({ health }) => health))).toEqual(new Set([rows[0]?.health]));
  expect(rows[0]?.team).toBe(0);
});

test("one ray, one block, one aim: the endpoint and the page's copy aim at each dummy to the centimetre (condition 18)", () => {
  // The page's copy casts among the others of a block drawn whole (`drawnOthers`), as the endpoint casts among the
  // newest snapshot's for a post with no view time: for a ray from over his start toward each dummy's chest, the aim the copy gives from a block
  // is the aim the endpoint built the next command with, which the block after holds as his aim.
  const bundle = rangeBundle();
  const files = readBundle(bundle);
  if (!files.ok) throw new Error(files.problem);
  const map = readMap(JSON.parse(files.value.get("maps/test-scene.json") ?? "null"));
  const movement = readMovement(JSON.parse([...files.value].find(([path]) => path.startsWith("movement/"))?.[1] ?? "null"));
  if (!map.ok || !movement.ok) throw new Error("the page reads the range's map and the bundle's movement table");
  const world = buildCastWorld(map.value);
  if (world === null) throw new Error("the copy builds the range's world");
  const bodies = castBodiesOf(ROWS - 1);
  bodies.size.set([movement.value.hit_cylinder_radius_m, movement.value.hit_cylinder_height_m, movement.value.level_shot_height_grace_m]);
  const sim = new Sim(SEED, MODE_LOCAL_TARGETS, 0, bundle);
  const period = 1000 / tick_hz();
  sim.rebase(1000);
  let now = 1000 + period;
  sim.step(now);
  const { own } = BLOCK_LAYOUT;
  const view = () => new DataView(wasm.memory.buffer, sim.block_ptr(), sim.block_len());
  const copy = new Int32Array(3);
  let onBodies = 0;
  for (const [post, target] of RANGE_TARGETS.entries()) {
    const before = view();
    bodies.count = drawnOthers(null, before, 1, new Float32Array(POSE), bodies.slots, bodies.feet);
    expect(bodies.count).toBe(13);
    const [sx, , sz] = RANGE_START.at;
    const ray = Float32Array.of(sx - 3, 12, sz + 2, target.at[0] - (sx - 3), target.at[1] + 1.2 - 12, target.at[2] - (sz + 2));
    const from = aimPoint(world, bodies, ray, copy);
    if (from === AIM_BODY) onBodies += 1;
    sim.input(post + 1, 0, 0, 0, 0, 0, 0, ...ray);
    now += period;
    sim.step(now);
    const after = view();
    const held = ["aim_x", "aim_y", "aim_z"].map((name) => Math.round(after.getFloat32(own.offset + own.fields[name].offset, true) * 100));
    expect(held, target.id).toEqual(Array.from(copy));
  }
  // Most rays meet their dummy's body first: the cast among bodies is what was compared, not only the shapes.
  expect(onBodies).toBeGreaterThanOrEqual(9);
  sim.free();
});
