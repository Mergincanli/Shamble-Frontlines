// The metrics gym (E4; gym.ts): on the real table (content/movement/soldier.json, read by the tool's own pick), New's
// bounds, the one spawn facing the row, and the four pieces along it at 0.56, 0.55, 3.071 and 3.08 m, each where the
// plan puts it and within the tool's rules; the text opens as a level in the game's own form. The heights follow any
// table by whole micrometres: another table's four, a sum on a whole centimetre and one just under it each pushed to the
// next, "at" held down to the millimetre, the tallest ledge the content's ranges allow inside the bounds; a step-up under
// 1 cm, inside those ranges, refused in the 1 cm rule's own sentence. And the status line's words, from the same numbers.
import { readFileSync } from "node:fs";
import type { Movement } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import { GYM_ID, GYM_PIECES, gymText, gymWords } from "./gym.ts";
import { openHistory } from "./history.ts";
import type { LevelView } from "./level.ts";
import { boundsProblem, shapeProblem, spawnProblem, TOO_THIN } from "./rules.ts";
import { tableOf } from "./table.ts";

const TABLE = readFileSync(new URL("../../../../content/movement/soldier.json", import.meta.url), "utf8");

/** The real table, by the tool's own pick and the game's own reading, or a failed test. */
function realTable(): Movement {
  const read = tableOf(new Map([["movement/soldier.json", TABLE]]));
  if (!read.ok) throw new Error(read.problem);
  return read.value;
}

/** The real table with some of its numbers changed. */
const tableWith = (numbers: Partial<Movement>): Movement => ({ ...realTable(), ...numbers });

/** The gym's text, or a failed test. */
function textOf(movement: Movement): string {
  const made = gymText(movement);
  if (!made.ok) throw new Error(made.problem);
  return made.value;
}

/** The gym as the page opens it, or a failed test. */
function opened(movement: Movement): LevelView {
  const history = openHistory(textOf(movement));
  if (!history.ok) throw new Error(history.problem);
  expect(history.rewritten).toBe(false);
  return history.history.level;
}

/** The four tops along the row, by the pieces' ids. */
const topsOf = (movement: Movement): number[] => GYM_PIECES.map((id) => opened(movement).shapes.find((shape) => shape.id === id)?.max[1] ?? Number.NaN);

describe("the metrics gym", () => {
  test("on the real table: New's bounds, the spawn facing the row, the four pieces at his limits and just past them, each within the rules", () => {
    const table = realTable();
    expect([table.step_up_m, table.step_allowance_m, table.jump_reach_m]).toEqual([0.55, 0.005, 3.071]);
    const level = opened(table);
    expect(level.id).toBe(GYM_ID);
    expect(level.bounds).toEqual({ min: [-30, 0, -30], max: [30, 20, 30] });
    expect(level.spawns).toEqual([{ id: "spawn_1", at: [0, 0, 6], facing_deg: 180 }]);
    expect(level.regions).toEqual([]);
    expect(level.shapes).toEqual([
      { id: "gym_step_past", type: "box", min: [-12, 0, -3], max: [-9, 0.56, 0] },
      { id: "gym_step_at", type: "box", min: [-5, 0, -3], max: [-2, 0.55, 0] },
      { id: "gym_ledge_at", type: "box", min: [2, 0, -3], max: [5, 3.071, 0] },
      { id: "gym_ledge_past", type: "box", min: [9, 0, -3], max: [12, 3.08, 0] },
    ]);
    expect(boundsProblem(level.bounds)).toBeNull();
    expect(level.spawns.map((spawn) => spawnProblem(spawn, level.bounds))).toEqual([null]);
    expect(level.shapes.map((shape) => shapeProblem(shape, level.bounds))).toEqual([null, null, null, null]);
  });

  test("its heights follow any table, by whole micrometres", () => {
    // Another table: step-up 0.6, allowance 0.01, reach 2.5.
    expect(topsOf(tableWith({ step_up_m: 0.6, step_allowance_m: 0.01, jump_reach_m: 2.5 }))).toEqual([0.62, 0.6, 2.5, 2.52]);
    // A sum on a whole centimetre goes past it: 0.55 and 0.01 make 0.56, and the step just past is 0.57.
    expect(topsOf(tableWith({ step_allowance_m: 0.01 }))[0]).toBe(0.57);
    // A sum within 1 mm under a whole centimetre goes to the next: 0.5545 and 0.005 make 0.5595, giving 0.57; "at" 0.554.
    expect(topsOf(tableWith({ step_up_m: 0.5545 })).slice(0, 2)).toEqual([0.57, 0.554]);
    // "At" holds down to the millimetre: a reach of 3.0715 gives 3.071.
    expect(topsOf(tableWith({ jump_reach_m: 3.0715 }))[2]).toBe(3.071);
    // The tallest reach and allowance the content's ranges allow: the ledge just past is 10.11 m, inside the 20 m bounds.
    expect(topsOf(tableWith({ jump_reach_m: 10, step_allowance_m: 0.1 }))[3]).toBe(10.11);
  });

  test("a step-up under 1 cm, inside the content's ranges, is refused in the 1 cm rule's own sentence", () => {
    expect(gymText(tableWith({ step_up_m: 0.005 }))).toEqual({ ok: false, problem: TOO_THIN });
  });

  test("the status line names the four heights, from the same numbers", () => {
    expect(gymWords(realTable())).toBe(
      "The metrics gym is open: steps at his step-up, 0.55 m, and just past it, 0.56 m; ledges at his reach, 3.071 m, and just past it, 3.08 m (the movement table).",
    );
    expect(gymWords(tableWith({ step_up_m: 0.6, step_allowance_m: 0.01, jump_reach_m: 2.5 }))).toBe(
      "The metrics gym is open: steps at his step-up, 0.6 m, and just past it, 0.62 m; ledges at his reach, 2.5 m, and just past it, 2.52 m (the movement table).",
    );
  });
});
