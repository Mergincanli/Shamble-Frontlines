// The metrics gym (EDITOR_V2.md section 8, E4; LEVEL-B4, "a metrics gym built from live values"; plan-e4 section 2.2):
// a new level made from the build's movement table, four boxes in a row before one spawn: a step at his step-up and
// one just past it, a ledge at his reach and one just past it. "At" is the table's number held down to the millimetre.
// "Just past" is the least whole centimetre at least 1 mm above the number and the step allowance together: a top more
// than the step-up and the allowance above his feet is a wall to him (crates/sim/src/body.rs:297, :799), and in the air
// he takes a top within them of his feet, which rise at most the reach less the step-up (the sim's rules.rs:275 and
// movement.rs:294-299). The sums are made in whole micrometres, so no double lands on the wrong side of a centimetre.
// The content's ranges are crates/content/src/movement.rs's (cited below by line). From the ground the inner piece
// of each pair takes him and the outer one does not; the pairs lie 4 m apart, so no walk off an inner top lands on its
// outer neighbour (the advisor agent's ADV-E4-1). An ordinary level: saved, copied, opened, checked and played like
// any other.
import { canonicalOf } from "@shamble/client/canonical-text";
import { type Bounds, MAP_FORMAT, MAP_VERSION, type Movement, type Outcome, type Shape, type Spawn } from "@shamble/client/map";
import { metresOfMillimetres, shapeProblem } from "./rules.ts";

/** The gym's id. */
export const GYM_ID = "metrics-gym";

/** Its four pieces along +x: the step just past his step-up, the step at it, the ledge at his reach, the ledge just past it. */
export const GYM_PIECES = ["gym_step_past", "gym_step_at", "gym_ledge_at", "gym_ledge_past"] as const;

/** New's bounds, 60 m by 60 m and 20 m high: the content's ranges keep the tallest ledge under 10.11 m (its movement.rs:32, :46). */
const BOUNDS: Bounds = { min: [-30, 0, -30], max: [30, 20, 30] };

/** The one spawn, 6 m in front of the row and facing it: facing 0 looks along +z, so 180 looks along -z. */
const SPAWN: Spawn = { id: "spawn_1", at: [0, 0, 6], facing_deg: 180 };

/** Micrometres in a millimetre and in a centimetre, and millimetres in a centimetre. */
const UM_PER_MM = 1_000;
const UM_PER_CM = 10_000;
const MM_PER_CM = 10;

/** A table's number in whole micrometres. */
const micrometres = (metres: number): number => Math.round(metres * 1_000_000);

/** The four tops in the row's order, in metres on whole millimetres. */
function topsOf(movement: Movement): readonly [number, number, number, number] {
  const allowance = micrometres(movement.step_allowance_m);
  const at = (metres: number): number => metresOfMillimetres(Math.floor(micrometres(metres) / UM_PER_MM));
  const past = (metres: number): number => metresOfMillimetres(Math.ceil((micrometres(metres) + allowance + UM_PER_MM) / UM_PER_CM) * MM_PER_CM);
  return [past(movement.step_up_m), at(movement.step_up_m), at(movement.jump_reach_m), past(movement.jump_reach_m)];
}

/**
 * The gym's text in the game's own form (files.ts writes New's level the same way), or the rule's own sentence when a
 * piece breaks one: a table inside the content's ranges can give a step under the 1 cm a shape needs (its movement.rs:34).
 * Each piece is 3 m by 3 m, from z -3 to 0, on whole metres along x.
 */
export function gymText(movement: Movement): Outcome<string> {
  const tops = topsOf(movement);
  const box = (id: string, from: number, to: number, top: number): Shape => ({ id, type: "box", min: [from, 0, -3], max: [to, top, 0] });
  const shapes = [box(GYM_PIECES[0], -12, -9, tops[0]), box(GYM_PIECES[1], -5, -2, tops[1]), box(GYM_PIECES[2], 2, 5, tops[2]), box(GYM_PIECES[3], 9, 12, tops[3])];
  for (const shape of shapes) {
    const problem = shapeProblem(shape, BOUNDS);
    if (problem !== null) return { ok: false, problem };
  }
  return { ok: true, value: canonicalOf({ format: MAP_FORMAT, version: MAP_VERSION, id: GYM_ID, bounds: BOUNDS, spawns: [SPAWN], shapes, regions: [] }) };
}

/** The status line once the gym is open: its four heights, from the same numbers. */
export function gymWords(movement: Movement): string {
  const [stepPast, stepAt, ledgeAt, ledgePast] = topsOf(movement);
  return `The metrics gym is open: steps at his step-up, ${stepAt} m, and just past it, ${stepPast} m; ledges at his reach, ${ledgeAt} m, and just past it, ${ledgePast} m (the movement table).`;
}
