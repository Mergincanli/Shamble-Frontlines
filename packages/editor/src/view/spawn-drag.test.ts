// The plan view's spawn drags (spawn-drag.ts): a direction's facing, its snap and its wrap, never -0; T's quarter turn
// clockwise, a typed facing's decimals kept; the facing step by the snap and Alt. A place stands at its snapped release point facing 0, on the highest
// top there, with the next free id; a carry snaps as a box's low corner, stands again, and gives none when it stays; an
// aim snaps its facing, keeps its height, and gives none when the facing stays. Their one command each and their
// labels; the real history refusing the 17th spawn, a spawn past the bounds and the last spawn's removal in the rules'
// own sentences, the level unchanged; and 500 seeded drags whose every spawn keeps the spawn rules.
import type { Shape, Spawn } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import type { Command } from "../document/commands.ts";
import { type History, openHistory } from "../document/history.ts";
import { type LevelView, saveLevel } from "../document/level.ts";
import { LAST_SPAWN, MAX_SPAWNS, OUTSIDE, spawnProblem, TOO_MANY } from "../document/rules.ts";
import { newLevelText } from "../page/files.ts";
import { SNAP_STEPS } from "../page/snap.ts";
import type { Point } from "./drag.ts";
import { FACING_STEP, facingOf, facingStepFor, NO_SNAP_FACING, quarterClockwise, type SpawnDrag, snapFacing, spawnCommand, spawnDragged, spawnLabel } from "./spawn-drag.ts";

const BOX: Shape = { id: "box_1", min: [2, 0, 2], max: [6, 3, 6], type: "box" };
const RAMP: Shape = { id: "ramp_1", min: [10, 0, 0], max: [14, 2, 4], type: "ramp", rises_toward: "+x" };
const ONE: Spawn = { id: "spawn_1", at: [0, 0, 0], facing_deg: 0 };
const HIGH: Spawn = { id: "spawn_2", at: [4, 3, 4], facing_deg: 0 };
const levelWith = (spawns: Spawn[]): LevelView => ({ id: "t", bounds: { min: [-30, 0, -30], max: [30, 20, 30] }, spawns, shapes: [BOX, RAMP], regions: [] });

const place = (x: number, z: number): SpawnDrag => ({ kind: "place", to: [x, z] });
const carry = (spawn: Spawn, from: Point, to: Point): SpawnDrag => ({ kind: "carry", spawn, from, to });
const aim = (spawn: Spawn, x: number, z: number): SpawnDrag => ({ kind: "aim", spawn, to: [x, z] });
const made = (drag: SpawnDrag, spawns: Spawn[], step = 0.5, facingStep = FACING_STEP): Spawn | null => spawnDragged(drag, levelWith(spawns), step, facingStep);

describe("a facing: a direction's, snapped and wrapped, and turned a quarter clockwise", () => {
  test("facingOf: +z 0, +x 90, -z 180, -x 270, a diagonal 45, no length 0, and never 360", () => {
    expect([facingOf(0, 1), facingOf(1, 0), facingOf(0, -1), facingOf(-1, 0), facingOf(2, 2), facingOf(0, 0)]).toEqual([0, 90, 180, 270, 45, 0]);
    expect(facingOf(-0, -1)).toBe(180);
    // A turn a hair below 0 adds up to 360 in doubles: it is 0.
    expect(facingOf(-1e-300, 1)).toBe(0);
  });

  test("snapFacing: to the nearest step, 360 wrapped to 0, below 0 brought round, never -0", () => {
    expect([snapFacing(7.4, 15), snapFacing(7.6, 15), snapFacing(352.5, 15), snapFacing(359.6, 1), snapFacing(-7, 1)]).toEqual([0, 15, 0, 0, 353]);
    expect(Object.is(snapFacing(-0.2, 1), 0)).toBe(true);
    expect(Object.is(snapFacing(-0, FACING_STEP), 0)).toBe(true);
  });

  test("quarterClockwise: 90, 0, 270, 180, then 90 again, as T turns a ramp; 37 to 307; facingStepFor's four cells", () => {
    const turns = [90];
    for (let at = 0; at < 4; at += 1) turns.push(quarterClockwise(turns[at] ?? 0));
    expect(turns).toEqual([90, 0, 270, 180, 90]);
    expect(quarterClockwise(37)).toBe(307);
    expect([facingStepFor(true, false), facingStepFor(true, true), facingStepFor(false, false), facingStepFor(false, true)]).toEqual([FACING_STEP, NO_SNAP_FACING, NO_SNAP_FACING, FACING_STEP]);
  });

  test("quarterClockwise keeps a typed facing's decimals: every tenth back after four turns, never 360 or -0 (EA-E3B-1)", () => {
    const four = (degrees: number): number => quarterClockwise(quarterClockwise(quarterClockwise(quarterClockwise(degrees))));
    expect([four(0.1), quarterClockwise(quarterClockwise(33.3)), quarterClockwise(quarterClockwise(0.1))]).toEqual([0.1, 213.3, 180.1]);
    for (let at = 0; at < 3600; at += 1) expect(four(at / 10), String(at / 10)).toBe(at / 10);
    // A turn that rounds up to 360 is 0; one a hair above 0 stays in range.
    for (const edge of [89.9999999999, 359.9999999996, 359.99999999999994, 90, 1e-9]) {
      const turned = quarterClockwise(edge);
      expect(turned >= 0 && turned < 360 && !Object.is(turned, -0), String(edge)).toBe(true);
    }
    expect(quarterClockwise(89.9999999999)).toBe(0);
  });
});

describe("a place, a carry and an aim", () => {
  test("a place stands at its snapped release point, facing 0, on the highest top there, with the next free id", () => {
    expect(made(place(-4.2, 7.8), [ONE])).toEqual({ id: "spawn_2", at: [-4, 0, 8], facing_deg: 0 });
    expect(made(place(-4.2, 7.8), [])?.id).toBe("spawn_1");
    expect(made(place(4.1, 3.9), [ONE])?.at).toEqual([4, 3, 4]);
    // The ramp rises toward +x from x 10 to 14, 2 m: at x 11 a quarter of the way up.
    expect(made(place(11, 2), [ONE])?.at).toEqual([11, 0.5, 2]);
    expect(made(place(-4.2004, 7.8), [ONE], 0.001)?.at).toEqual([-4.2, 0, 7.8]);
  });

  test("a carry snaps as a box's low corner and stands again at its new point; none when it stays", () => {
    expect(made(carry(ONE, [0.1, 0.2], [4.3, 4.1]), [ONE])).toEqual({ id: "spawn_1", at: [4, 3, 4], facing_deg: 0 });
    expect(made(carry(HIGH, [4, 4], [-6, 4]), [HIGH])).toEqual({ id: "spawn_2", at: [-6, 0, 4], facing_deg: 0 });
    // A spawn off the step lands on it, as a box's corner does: its point snapped, not the drag's offset (TE-E3B-5).
    expect(made(carry({ ...ONE, at: [0.3, 0, -0.9] }, [0, 0], [1, 0]), [ONE])?.at).toEqual([1.5, 0, -1]);
    expect(made(carry(ONE, [0.1, 0.2], [0.3, 0.1]), [ONE])).toBeNull();
  });

  test("an aim turns toward the pointer from the spawn's point, its facing snapped and its height kept; none when the facing stays", () => {
    expect(made(aim(HIGH, 7, 4), [HIGH])).toEqual({ ...HIGH, facing_deg: 90 });
    expect(made(aim(HIGH, 7, 5), [HIGH])?.facing_deg).toBe(75);
    expect(made(aim(HIGH, 7, 5), [HIGH], 0.5, NO_SNAP_FACING)?.facing_deg).toBe(72);
    expect(made(aim(HIGH, 4.2, 9), [HIGH])).toBeNull();
  });

  test("one command each, on the list of spawns; an aim's and a carry's labels, and none for a place", () => {
    const level = levelWith([ONE]);
    expect(spawnCommand(place(1, 1), level, 0.5, FACING_STEP)).toEqual({ kind: "add", list: "spawns", value: { id: "spawn_2", at: [1, 0, 1], facing_deg: 0 } });
    expect(spawnCommand(carry(ONE, [0, 0], [-1.5, 2]), level, 0.5, FACING_STEP)).toEqual({ kind: "change", list: "spawns", id: "spawn_1", value: { ...ONE, at: [-1.5, 0, 2] } });
    expect(spawnCommand(aim(ONE, 0, -3), level, 0.5, FACING_STEP)).toEqual({ kind: "change", list: "spawns", id: "spawn_1", value: { ...ONE, facing_deg: 180 } });
    expect(spawnCommand(carry(ONE, [0, 0], [0.1, 0.1]), level, 0.5, FACING_STEP)).toBeNull();
    const labelOf = (drag: SpawnDrag): string | null => spawnLabel(drag, spawnDragged(drag, level, 0.5, FACING_STEP) ?? ONE);
    expect([labelOf(carry(ONE, [0, 0], [1.5, -2])), labelOf(aim(ONE, 3, 0)), labelOf(place(1, 1))]).toEqual(["x +1.5 m, z -2 m", "facing 90°", null]);
  });
});

describe("the real history takes what the mouse makes, and refuses in the rules' own sentences", () => {
  const fresh = (): History => {
    const opened = openHistory(newLevelText());
    if (!opened.ok) throw new Error(opened.problem);
    return opened.history;
  };
  const commandOf = (drag: SpawnDrag, history: History): Command => {
    const command = spawnCommand(drag, history.level, 0.5, FACING_STEP);
    if (command === null) throw new Error("the drag gave no command");
    return command;
  };

  test("the 17th spawn, a place or a carry past the bounds, and the last spawn's removal are refused; the level stays", () => {
    const history = fresh();
    expect(history.run({ kind: "remove", list: "spawns", id: "spawn_1" })).toEqual({ ok: false, problem: LAST_SPAWN });
    const carried = history.run(commandOf(carry(ONE, [0, 0], [0, 40]), history));
    expect([carried.ok || carried.problem, history.run(commandOf(place(31, 0), history))]).toEqual([OUTSIDE, { ok: false, problem: OUTSIDE }]);
    for (let at = 1; at < MAX_SPAWNS; at += 1) expect(history.run(commandOf(place(at, 0), history)).ok).toBe(true);
    const before = saveLevel(history.level);
    expect(history.run(commandOf(place(-1, 5), history))).toEqual({ ok: false, problem: TOO_MANY.spawns });
    expect(history.level.spawns).toHaveLength(MAX_SPAWNS);
    expect(saveLevel(history.level)).toBe(before);
  });

  test("500 seeded places, carries and aims inside the bounds: every spawn made keeps the spawn rules", () => {
    let state = 0x5eed_e3b0;
    // mulberry32, as the random run draws (random-run.ts): the same numbers on every engine.
    const next = (): number => {
      state = (state + 0x6d2b79f5) >>> 0;
      let mixed = Math.imul(state ^ (state >>> 15), state | 1);
      mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
      return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
    };
    const level = levelWith([ONE, HIGH]);
    const steps = [0.001, ...SNAP_STEPS, 10];
    const point = (): Point => [-29 + 58 * next(), -29 + 58 * next()];
    for (let at = 0; at < 500; at += 1) {
      const spawn = next() < 0.5 ? ONE : HIGH;
      const kind = Math.floor(next() * 3);
      const drag = kind === 0 ? place(...point()) : kind === 1 ? carry(spawn, [spawn.at[0], spawn.at[2]], point()) : aim(spawn, ...point());
      const spawned = spawnDragged(drag, level, steps[Math.floor(next() * steps.length)] ?? 1, next() < 0.5 ? FACING_STEP : NO_SNAP_FACING);
      if (spawned !== null) expect(spawnProblem(spawned, level.bounds), JSON.stringify(drag)).toBeNull();
    }
  });
});
