// The plan view's spawn drags as commands (EDITOR_V2.md section 8, E3b; plan-e3b section 2): pure, tested in Node.
// The Spawn tool places a spawn where the button is let go, facing 0, its id the next free spawn_N. Select carries a
// spawn by its dot, its point snapped as a box's low corner is when it moves, and aims the selected spawn by its turn
// handle toward the pointer, the facing snapped to FACING_STEP degrees with the snap on and to the degree with it off,
// Alt held doing the other (`facingStepFor`, as plan-math's `stepFor`). A place, and a carry that changes x or z,
// stand the spawn on the highest top at its point, as "Play from here" stands its spawn (play-copy.ts, `surfaceAt`);
// an aim keeps its height. A drag that changes nothing gives no command, and a command the rules refuse is the page's
// to say (tool.ts). A spawn's point lies on whole millimetres (plan-math.ts, `snap`) and its facing in [0, 360), so
// what the mouse makes keeps the spawn rules (rules.ts, `spawnProblem`). A shape's drags (drag.ts) are draw, move and
// resize; a spawn's are place, carry and aim, so the kind tells them apart.
import type { Spawn } from "@shamble/client/map";
import type { Command } from "../document/commands.ts";
import { nextId } from "../document/ids.ts";
import type { LevelView } from "../document/level.ts";
import { surfaceAt } from "../document/play-copy.ts";
import type { Drag, Point } from "./drag.ts";
import { exact, shown, snap } from "./plan-math.ts";

/** What the mouse makes of a spawn in the plan view, from its press to where it is now. */
export type SpawnDrag =
  | { readonly kind: "place"; readonly to: Point }
  | { readonly kind: "carry"; readonly spawn: Spawn; readonly from: Point; readonly to: Point }
  | { readonly kind: "aim"; readonly spawn: Spawn; readonly to: Point };

/** The facing an aim snaps to, in degrees: with the snap on, and with it off (defaults for his veto). */
export const FACING_STEP = 15;
export const NO_SNAP_FACING = 1;

/** The facing step of an aim: FACING_STEP when the snap is on and Alt is not held, or off and Alt held; else a degree. */
export const facingStepFor = (snaps: boolean, alt: boolean): number => (snaps !== alt ? FACING_STEP : NO_SNAP_FACING);

/** The facing that looks along dx, dz of the world, in [0, 360): 0 along +z, 90 along +x (map.rs, FACING); 0 for no length. */
export function facingOf(dx: number, dz: number): number {
  if (dx === 0 && dz === 0) return 0;
  const degrees = (Math.atan2(dx, dz) * 180) / Math.PI;
  const facing = degrees < 0 ? degrees + 360 : degrees;
  return facing >= 360 ? 0 : facing + 0;
}

/** `degrees` at the nearest whole `step` degrees, in [0, 360): a facing that rounds to 360 is 0, never -0. */
export function snapFacing(degrees: number, step: number): number {
  const snapped = Math.round(degrees / step) * step;
  return (((snapped % 360) + 360) % 360) + 0;
}

/**
 * A facing turned a quarter clockwise as the plan view shows it from above, where +90 turns against the clock: held to a
 * billionth of a degree, so a typed 0.1 comes back as 0.1 after four turns, and never 360 or -0 (EA-E3B-1).
 */
export const quarterClockwise = (degrees: number): number => ((Math.round(((degrees + 270) % 360) * 1e9) / 1e9) % 360) + 0;

/** Whether a drag is a spawn's, by its kind. */
export const isSpawnDrag = (drag: Drag | SpawnDrag): drag is SpawnDrag => drag.kind === "place" || drag.kind === "carry" || drag.kind === "aim";

/** The spawn a drag makes with the snap step `step`, in metres, and the facing step `facingStep`, in degrees; null when it changes nothing. */
export function spawnDragged(drag: SpawnDrag, level: LevelView, step: number, facingStep: number): Spawn | null {
  switch (drag.kind) {
    case "place": {
      const [x, z] = [snap(drag.to[0], step), snap(drag.to[1], step)];
      return { id: nextId(level.spawns, "spawn"), at: [x, surfaceAt(level, x, z), z], facing_deg: 0 };
    }
    case "carry": {
      const { spawn, from, to } = drag;
      const [x, z] = [snap(spawn.at[0] + (to[0] - from[0]), step), snap(spawn.at[2] + (to[1] - from[1]), step)];
      if (x === spawn.at[0] && z === spawn.at[2]) return null;
      return { ...spawn, at: [x, surfaceAt(level, x, z), z] };
    }
    case "aim": {
      const { spawn, to } = drag;
      const facing = snapFacing(facingOf(to[0] - spawn.at[0], to[1] - spawn.at[2]), facingStep);
      return facing === spawn.facing_deg ? null : { ...spawn, facing_deg: facing };
    }
  }
}

/** The one command a drag gives: an add for a placed spawn, a change for a carried or aimed one; null for none. */
export function spawnCommand(drag: SpawnDrag, level: LevelView, step: number, facingStep: number): Command | null {
  const spawn = spawnDragged(drag, level, step, facingStep);
  if (spawn === null) return null;
  return drag.kind === "place" ? { kind: "add", list: "spawns", value: spawn } : { kind: "change", list: "spawns", id: drag.spawn.id, value: spawn };
}

/** A move along one axis, its sign always written, as a box's move label writes it (drag.ts). */
const signed = (value: number): string => (value > 0 ? `+${shown(value)}` : shown(value));

/** The live label beside the cursor for `spawn`, the drag's spawn: an aim's facing, a carry's move on x and z; none for a place, whose preview is the spawn itself. */
export function spawnLabel(drag: SpawnDrag, spawn: Spawn): string | null {
  switch (drag.kind) {
    case "aim":
      return `facing ${shown(spawn.facing_deg)}°`;
    case "carry":
      return `x ${signed(exact(spawn.at[0], 0, drag.spawn.at[0]))} m, z ${signed(exact(spawn.at[2], 0, drag.spawn.at[2]))} m`;
    case "place":
      return null;
  }
}
