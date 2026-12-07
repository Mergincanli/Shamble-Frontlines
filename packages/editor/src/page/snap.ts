// The snap step's rules (his two snap notes of 7 December: a step he types, a snap toggle that starts on; plan-snap
// section 2): the preset steps the bar lists and [ and ] step through; a step he types, read as the inspector reads a
// number and held to the document's millimetre as a snapped corner is (plan-math.ts, `snap`); and the status line's
// sentence for a text that is no step. Pure, tested in Node (snap.test.ts). The snap is the page's setting, never the
// level's: it is not saved and makes no undo entry.
import { CORNER_PER_METRE, metresOfMillimetres } from "../document/rules.ts";
import { metres } from "./inspector.ts";

/** The preset snap steps, in metres, finest first ([ and ] step through them). */
export const SNAP_STEPS: readonly number[] = [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2];

/** A typed step's reach, in metres: the document's millimetre, up to 10 m. */
const FINEST = 0.001;
const COARSEST = 10;

/** Why a typed text is no step: the status line says it, and the step in use comes back. */
export const STEP_RANGE = "The snap step is a number of metres from 0.001 to 10, such as 0.1.";

/** A typed snap step: a number of metres as the inspector reads one, held to the millimetre, from 0.001 to 10; else none. */
export function readStep(text: string): number | null {
  const value = metres(text);
  if (value === null) return null;
  const step = metresOfMillimetres(Math.round(value * CORNER_PER_METRE));
  return step >= FINEST && step <= COARSEST ? step : null;
}

/** The next preset strictly finer (or coarser) than `step`, which may be a typed one; `step` itself past either end. */
export function stepNear(step: number, finer: boolean): number {
  return (finer ? SNAP_STEPS.findLast((preset) => preset < step) : SNAP_STEPS.find((preset) => preset > step)) ?? step;
}
