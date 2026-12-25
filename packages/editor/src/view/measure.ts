// The measure levels (EDITOR_V2.md section 8, E2b; plan-e2 section 2, "One loop, and what the readout measures"; E1's
// plan section 6): generated levels the readout measures both views on. `MEASURE` holds the one at the tool's caps (512
// shapes, as the routes `#measure` opens it) and the one of 2,048 shapes (`#measure-2048`), over the cap as only an
// opened level can be (level.ts: a level that breaks a rule still opens). The 2,048 level holds exactly 1,024 ramps
// rising toward +z, one ramp rising toward +x and 1,023 boxes, so that one T on that ramp grows the full batch of 1,024
// into one of 2,048 slots (the advisor agent's condition 1 on plan-e2, as its C1-AMEND keeps it); and the leak check's
// first level holds 64 shapes of each solid, so that a ramp turned into any side's full batch grows it from 64 slots.
// Each level has 16 spawns and 64 regions; each shape stands alone in a 3 m cell of a grid 64 cells wide, 2 m square,
// its top one of eight heights, so that a click at its middle in the plan view picks it.
import type { Region, Shape, Spawn } from "@shamble/client/map";
import { type LevelView, saveLevel } from "../document/level.ts";
import type { Solid } from "./scene3d.ts";

/** How many shapes of each solid a measure level holds, in the order they are listed. */
export type Mix = Readonly<Record<Solid, number>>;

export const MEASURE = {
  caps: { box: 104, "+x": 102, "-x": 102, "+z": 102, "-z": 102 },
  over: { box: 1_023, "+x": 1, "-x": 0, "+z": 1_024, "-z": 0 },
  leak: { box: 64, "+x": 64, "-x": 64, "+z": 64, "-z": 64 },
} as const satisfies Record<string, Mix>;

const COLUMNS = 64;
const CELL = 3;
const SIDE = 2;
/** Each solid's id word: an id is lower-case letters, digits, - and _ (rules.ts, BAD_ID). */
const WORD: Readonly<Record<Solid, string>> = { box: "box", "+x": "ramp_px", "-x": "ramp_mx", "+z": "ramp_pz", "-z": "ramp_mz" };

/** The measure level of `mix`: its shapes on the grid, then 16 spawns along its near edge and 64 patches over its ground. */
export function measureLevel(mix: Mix): LevelView {
  const shapes: Shape[] = [];
  for (const solid of ["box", "+x", "-x", "+z", "-z"] as const) {
    for (let k = 0; k < mix[solid]; k += 1) {
      const at = shapes.length;
      const [x, z] = [(at % COLUMNS) * CELL, Math.floor(at / COLUMNS) * CELL];
      const [min, max]: [[number, number, number], [number, number, number]] = [[x, 0, z], [x + SIDE, 1 + (at % 8) * 0.5, z + SIDE]];
      shapes.push(solid === "box" ? { id: `box_${k}`, type: "box", min, max } : { id: `${WORD[solid]}_${k}`, type: "ramp", rises_toward: solid, min, max });
    }
  }
  const [width, depth] = [COLUMNS * CELL, Math.max(8, Math.ceil(shapes.length / COLUMNS)) * CELL];
  const bounds: LevelView["bounds"] = { min: [-4, 0, -12], max: [width + 4, 20, depth + 4] };
  const spawns: Spawn[] = Array.from({ length: 16 }, (_, k) => ({ id: `spawn_${k}`, at: [k * 12, 0, -8], facing_deg: 0 }));
  const [across, along] = [(bounds.max[0] - bounds.min[0]) / 8, (bounds.max[2] - bounds.min[2]) / 8];
  const regions: Region[] = Array.from({ length: 64 }, (_, k) => {
    const [i, j] = [k % 8, Math.floor(k / 8)];
    const corner = (at: number, from: number, step: number): number => Math.round((from + at * step) * 1_000) / 1_000;
    return { id: `patch_${k}`, kind: (i + j) % 2 === 0 ? "street" : "grass", min: [corner(i, bounds.min[0], across), corner(j, bounds.min[2], along)], max: [corner(i + 1, bounds.min[0], across), corner(j + 1, bounds.min[2], along)] };
  });
  return { id: "measure", bounds, spawns, shapes, regions };
}

/** The measure level of `mix` as a level's text, in the game's canonical form. */
export const measureText = (mix: Mix): string => saveLevel(measureLevel(mix));

/** The routes that open a measure level (main.ts), by the page's fragment. */
export const MEASURE_ROUTES: ReadonlyMap<string, Mix> = new Map<string, Mix>([
  ["#measure", MEASURE.caps],
  ["#measure-2048", MEASURE.over],
]);
