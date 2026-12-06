// The level document's commands (commands.ts): each command done, undone and redone by the inverses it gives back,
// byte for byte, with its change records (a rename's and its undo's pinned); a batch all or nothing; each refusal a
// command makes beyond the rules' (not the list's entry, a list at its cap, the last spawn, an id taken, an id or a
// place not in the list, bounds that would leave something outside, an empty batch) and one rule's refusal through
// each command, the level unchanged byte for byte and object for object; a level opened with breaks stays editable and
// keeps them; a command's values become the level's own fresh, frozen copies (amendment 2); replay never judges and
// throws on a step that does not fit; a command's median at 512 and 2,048 shapes, printed (amendment 3); and, beside
// that ceiling, the reads of the level's entries each command makes, counted, so the bound holds on any machine (E2,
// TE-E1-FX-L1).
import { canonicalOf } from "@shamble/client/canonical-text";
import { MAP_FORMAT, MAP_VERSION } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import { apply, type Command, type Done, EMPTY_BATCH, indexOfId, MISFIT, NO_ENTRY, NO_PLACE, type Refused, replay, type Step } from "./commands.ts";
import { type Level, openLevel, saveLevel } from "./level.ts";
import {
  BAD_FACING,
  BAD_ID,
  BEYOND_AIM,
  BOUNDS_OFF_GRID,
  ID_TAKEN,
  LAST_SPAWN,
  MAX_REGIONS,
  MAX_SHAPES,
  MAX_SPAWNS,
  metresOfMillimetres,
  NOT_AN_ENTRY,
  NOT_BOUNDS,
  OFF_GRID,
  OUTSIDE,
  OUTSIDE_GROUND,
  PUSHED_OUT,
  readShape,
  TOO_MANY,
  TOO_THIN,
} from "./rules.ts";

const mm = metresOfMillimetres;
const PROTOTYPE_NAMES = Object.getOwnPropertyNames(Object.prototype).sort();

/** A small level's tree: two spawns, a box and a ramp, two regions, inside bounds of 20 by 5 by 20 m. */
const tree = () => ({
  format: MAP_FORMAT,
  version: MAP_VERSION,
  id: "small",
  bounds: { min: [-10, 0, -10], max: [10, 5, 10] },
  spawns: [
    { id: "spawn-a", at: [0, 0, 0], facing_deg: 0 },
    { id: "spawn-b", at: [2, 0, 2], facing_deg: 90 },
  ],
  shapes: [
    { id: "box-a", min: [0, 0, 0], max: [1, 1, 1], type: "box" },
    { id: "ramp-a", min: [2, 0, 0], max: [3, 1, 1], type: "ramp", rises_toward: "+x" },
  ],
  regions: [
    { id: "grass-a", kind: "grass", min: [-1, -1], max: [1, 1] },
    { id: "street-a", kind: "street", min: [2, -1], max: [4, 1] },
  ],
});

/** A level opened from its text, or a failed test. */
function open(text: string): Level {
  const opened = openLevel(text);
  if (!opened.ok) throw new Error(`refused: ${opened.problem}`);
  return opened.level;
}
const small = (): Level => open(canonicalOf(tree()));
const ids = (entries: readonly { readonly id: string }[]): string[] => entries.map(({ id }) => id);

/** Where an entry stands on a grid of 1 m, 64 to a row, in whole millimetres (x, z). */
const cell = (at: number): readonly [number, number] => [(at % 64) * 1_000 - 32_000, Math.floor(at / 64) * 1_000 - 16_000];
/** The box `box-<at>`, 10 cm across at its cell (`wider` millimetres more on x). */
const boxValue = (at: number, wider = 0) => {
  const [x, z] = cell(at);
  return { id: `box-${at}`, min: [mm(x), 0, mm(z)], max: [mm(x + 100 + wider), 1, mm(z + 100)], type: "box" };
};
/** A level's text with that many of each list's entries, each at its cell, inside bounds of 80 by 5 by 80 m. */
function levelText(counts: { readonly spawns: number; readonly shapes: number; readonly regions: number }): string {
  return canonicalOf({
    format: MAP_FORMAT,
    version: MAP_VERSION,
    id: "made",
    bounds: { min: [-40, 0, -40], max: [40, 5, 40] },
    spawns: Array.from({ length: counts.spawns }, (_, at) => {
      const [x, z] = cell(at);
      return { id: `spawn-${at}`, at: [mm(x), 0, mm(z)], facing_deg: 0 };
    }),
    shapes: Array.from({ length: counts.shapes }, (_, at) => boxValue(at)),
    regions: Array.from({ length: counts.regions }, (_, at) => {
      const [x, z] = cell(at);
      return { id: `region-${at}`, kind: "grass", min: [mm(x), mm(z)], max: [mm(x + 100), mm(z + 100)] };
    }),
  });
}

/** A command done, or a failed test. */
function done(level: Level, command: Command): Done {
  const result = apply(level, command);
  if (!result.ok) throw new Error(`refused: ${result.problem}`);
  return result;
}

/** A level's bytes and the very objects it holds, to show that something changed nothing. */
const snapshot = (level: Level) => ({ text: saveLevel(level), held: [level.bounds, ...level.spawns, ...level.shapes, ...level.regions] });
function unchanged(level: Level, before: ReturnType<typeof snapshot>): void {
  const after = snapshot(level);
  expect(after.text).toBe(before.text);
  expect(after.held).toHaveLength(before.held.length);
  for (const [at, object] of after.held.entries()) expect(object).toBe(before.held[at]);
}

/** Why `apply` refused a command; the level unchanged, byte for byte and object for object. */
function refusal(level: Level, command: Command): string {
  const before = snapshot(level);
  const result = apply(level, command);
  if (result.ok) throw new Error("done");
  unchanged(level, before);
  return result.problem;
}

/** A command done, undone and redone by replaying the inverses given back: the bytes before, then after, each time. */
function roundTrip(level: Level, command: Command): { readonly ran: Done; readonly undone: Done; readonly redone: Done } {
  const before = saveLevel(level);
  const ran = done(level, command);
  const after = saveLevel(level);
  const undone = replay(level, ran.inverse);
  expect(saveLevel(level)).toBe(before);
  const redone = replay(level, undone.inverse);
  expect(saveLevel(level)).toBe(after);
  return { ran, undone, redone };
}

describe("each command, done, undone and redone by the inverses it gives back, byte for byte", () => {
  test("add: at the end or at a place; its record holds the level's own copy; undone, it is removed", () => {
    const level = small();
    const spawn = { id: "spawn-c", at: [-2, 0, -2], facing_deg: 180 };
    const { ran, undone, redone } = roundTrip(level, { kind: "add", list: "spawns", value: spawn });
    expect(ids(level.spawns)).toEqual(["spawn-a", "spawn-b", "spawn-c"]);
    expect(ran.changes).toEqual([{ kind: "added", list: "spawns", id: "spawn-c", value: spawn }]);
    expect(ran.inverse).toEqual({ kind: "remove", list: "spawns", id: "spawn-c" });
    expect(undone.changes).toEqual([{ kind: "removed", list: "spawns", id: "spawn-c", was: spawn }]);
    expect(redone.changes).toEqual(ran.changes);
    const box = { id: "box-b", min: [-3, 0, -3], max: [-2, 1, -2], type: "box" };
    roundTrip(level, { kind: "add", list: "shapes", value: box, at: 0 });
    expect(ids(level.shapes)).toEqual(["box-b", "box-a", "ramp-a"]);
    const region = { id: "grass-b", kind: "grass", min: [-5, -5], max: [-4, -4] };
    roundTrip(level, { kind: "add", list: "regions", value: region, at: 1 });
    expect(ids(level.regions)).toEqual(["grass-a", "grass-b", "street-a"]);
  });

  test("remove: its record holds what was removed; undone, the very same entry comes back at its place", () => {
    const level = small();
    const box = level.shapes[0];
    const { ran, undone } = roundTrip(level, { kind: "remove", list: "shapes", id: "box-a" });
    expect(ids(level.shapes)).toEqual(["ramp-a"]);
    expect(ran.changes).toEqual([{ kind: "removed", list: "shapes", id: "box-a", was: box }]);
    expect(ran.inverse).toEqual({ kind: "add", list: "shapes", value: box, at: 0 });
    expect(undone.changes).toEqual([{ kind: "added", list: "shapes", id: "box-a", value: box }]);
    replay(level, ran.inverse);
    expect(level.shapes[0]).toBe(box);
    expect(ids(level.shapes)).toEqual(["box-a", "ramp-a"]);
    roundTrip(level, { kind: "remove", list: "regions", id: "street-a" });
    roundTrip(level, { kind: "remove", list: "spawns", id: "spawn-a" });
    expect([ids(level.regions), ids(level.spawns)]).toEqual([["grass-a"], ["spawn-b"]]);
  });

  test("change: in place or with a new id; its record names the id now and holds what was; undone, the old entry under its old id", () => {
    const level = small();
    const ramp = level.shapes[1];
    const moved = { id: "ramp-a", min: [2, 0, 2], max: [3, 1, 3], type: "ramp", rises_toward: "-z" };
    const first = roundTrip(level, { kind: "change", list: "shapes", id: "ramp-a", value: moved });
    expect(first.ran.changes).toEqual([{ kind: "changed", list: "shapes", id: "ramp-a", value: moved, was: ramp }]);
    // A rename: the record's id is the new one and `was` holds the old; its undo's record the other way round.
    const renamed = { ...moved, id: "ramp-b" };
    const second = roundTrip(level, { kind: "change", list: "shapes", id: "ramp-a", value: renamed });
    expect(ids(level.shapes)).toEqual(["box-a", "ramp-b"]);
    expect(second.ran.changes).toEqual([{ kind: "changed", list: "shapes", id: "ramp-b", value: renamed, was: moved }]);
    expect(second.ran.inverse).toEqual({ kind: "change", list: "shapes", id: "ramp-b", value: moved });
    expect(second.undone.changes).toEqual([{ kind: "changed", list: "shapes", id: "ramp-a", value: moved, was: renamed }]);
    // A box made a ramp is a change of its whole value, as readMap reads one.
    roundTrip(level, { kind: "change", list: "shapes", id: "box-a", value: { id: "box-a", min: [0, 0, 0], max: [1, 1, 1], type: "ramp", rises_toward: "+z" } });
    roundTrip(level, { kind: "change", list: "spawns", id: "spawn-b", value: { id: "spawn-b", at: [2, 0, 2], facing_deg: 359.5 } });
    roundTrip(level, { kind: "change", list: "regions", id: "grass-a", value: { id: "grass-a", kind: "street", min: [-1, -1], max: [1, 1] } });
  });

  test("bounds: the record holds the bounds now and before; undone, the very same old bounds", () => {
    const level = small();
    const was = level.bounds;
    const value = { min: [-20, 0, -20], max: [20, 10, 20] };
    const { ran, undone } = roundTrip(level, { kind: "bounds", value });
    expect(ran.changes).toEqual([{ kind: "bounds", value, was }]);
    expect(undone.changes).toEqual([{ kind: "bounds", value: was, was: value }]);
    replay(level, ran.inverse);
    expect(level.bounds).toBe(was);
  });

  test("a batch: its steps in order, each judged against what the steps before it left; one step back undoes it all", () => {
    const level = small();
    const box = { id: "box-b", min: [-3, 0, -3], max: [-2, 1, -2], type: "box" };
    const command: Command = {
      kind: "batch",
      steps: [
        { kind: "add", list: "shapes", value: box },
        { kind: "change", list: "shapes", id: "box-b", value: { ...box, max: [-1, 2, -1] } },
        { kind: "remove", list: "regions", id: "grass-a" },
      ],
    };
    const { ran, undone } = roundTrip(level, command);
    expect(ran.changes.map(({ kind }) => kind)).toEqual(["added", "changed", "removed"]);
    expect(ran.inverse.kind).toBe("batch");
    // Undone: the region back, the box changed back, the box removed: the inverses, the last first.
    expect(undone.changes.map(({ kind }) => kind)).toEqual(["added", "changed", "removed"]);
    expect([ids(level.shapes), ids(level.regions)]).toEqual([["box-a", "ramp-a", "box-b"], ["street-a"]]);
    // A batch in a batch is a batch.
    roundTrip(level, {
      kind: "batch",
      steps: [{ kind: "batch", steps: [{ kind: "remove", list: "shapes", id: "box-b" }] }, { kind: "remove", list: "spawns", id: "spawn-b" }],
    });
    expect([ids(level.shapes), ids(level.spawns)]).toEqual([["box-a", "ramp-a"], ["spawn-a"]]);
  });
});

describe("refused: the level unchanged, byte for byte and object for object", () => {
  test("a value that is not the list's entry, or not bounds", () => {
    const level = small();
    expect(refusal(level, { kind: "add", list: "spawns", value: { id: "spawn-c", at: [0, 0, 0] } })).toBe(NOT_AN_ENTRY.spawns);
    expect(refusal(level, { kind: "add", list: "spawns", value: null })).toBe(NOT_AN_ENTRY.spawns);
    expect(refusal(level, { kind: "add", list: "shapes", value: { id: "spawn-c", at: [0, 0, 0], facing_deg: 0 } })).toBe(NOT_AN_ENTRY.shapes);
    expect(refusal(level, { kind: "change", list: "shapes", id: "box-a", value: { id: "box-a", min: [0, 0, 0], max: [1, 1, 1], type: "sphere" } })).toBe(NOT_AN_ENTRY.shapes);
    expect(refusal(level, { kind: "add", list: "regions", value: { id: "grass-b", kind: "grass", min: [0, 0], max: [1, 1], height: 2 } })).toBe(NOT_AN_ENTRY.regions);
    expect(refusal(level, { kind: "bounds", value: { min: [0, 0], max: [1, 1, 1] } })).toBe(NOT_BOUNDS);
  });

  test("a list at its cap takes no more, one short of it takes one; a level keeps its last spawn", () => {
    const spawn = { id: "spawn-new", at: [0, 0, 0], facing_deg: 0 };
    const box = { id: "box-new", min: [0, 0, 0], max: [1, 1, 1], type: "box" };
    const region = { id: "region-new", kind: "grass", min: [0, 0], max: [1, 1] };
    const short = open(levelText({ spawns: MAX_SPAWNS - 1, shapes: MAX_SHAPES - 1, regions: MAX_REGIONS - 1 }));
    done(short, { kind: "add", list: "spawns", value: spawn });
    done(short, { kind: "add", list: "shapes", value: box });
    done(short, { kind: "add", list: "regions", value: region });
    expect([short.spawns.length, short.shapes.length, short.regions.length]).toEqual([MAX_SPAWNS, MAX_SHAPES, MAX_REGIONS]);
    expect(refusal(short, { kind: "add", list: "spawns", value: { ...spawn, id: "spawn-more" } })).toBe(TOO_MANY.spawns);
    expect(refusal(short, { kind: "add", list: "shapes", value: { ...box, id: "box-more" } })).toBe(TOO_MANY.shapes);
    expect(refusal(short, { kind: "add", list: "regions", value: { ...region, id: "region-more" } })).toBe(TOO_MANY.regions);
    const alone = open(levelText({ spawns: 1, shapes: 0, regions: 0 }));
    expect(refusal(alone, { kind: "remove", list: "spawns", id: "spawn-0" })).toBe(LAST_SPAWN);
  });

  test("an id stands once in its list: an add or a rename onto another's id is refused; keeping its own is no rename", () => {
    const level = small();
    expect(refusal(level, { kind: "add", list: "spawns", value: { id: "spawn-b", at: [1, 0, 1], facing_deg: 0 } })).toBe(ID_TAKEN);
    expect(refusal(level, { kind: "change", list: "shapes", id: "box-a", value: { id: "ramp-a", min: [0, 0, 0], max: [1, 1, 1], type: "box" } })).toBe(ID_TAKEN);
    done(level, { kind: "change", list: "shapes", id: "box-a", value: { id: "box-a", min: [0, 0, 0], max: [2, 1, 1], type: "box" } });
    // The same id in another list is no clash: an id stands once in its own list.
    done(level, { kind: "add", list: "regions", value: { id: "box-a", kind: "grass", min: [5, 5], max: [6, 6] } });
  });

  test("an id not in the list, or a place not in it", () => {
    const level = small();
    expect(refusal(level, { kind: "remove", list: "shapes", id: "box-z" })).toBe(NO_ENTRY);
    expect(refusal(level, { kind: "remove", list: "spawns", id: "box-a" })).toBe(NO_ENTRY);
    expect(refusal(level, { kind: "change", list: "regions", id: "grass-z", value: { id: "grass-z", kind: "grass", min: [0, 0], max: [1, 1] } })).toBe(NO_ENTRY);
    const box = { id: "box-b", min: [-3, 0, -3], max: [-2, 1, -2], type: "box" };
    for (const at of [-1, 3, 0.5, Number.NaN, Number.POSITIVE_INFINITY]) expect(refusal(level, { kind: "add", list: "shapes", value: box, at }), String(at)).toBe(NO_PLACE);
    done(level, { kind: "add", list: "shapes", value: box, at: 2 });
    expect(ids(level.shapes)).toEqual(["box-a", "ramp-a", "box-b"]);
  });

  test("new bounds may not leave outside what they hold: a spawn's point and a shape on every axis, a region on x and z only", () => {
    const only = (more: { readonly spawns?: readonly object[]; readonly shapes?: readonly object[]; readonly regions?: readonly object[] }): Level =>
      open(canonicalOf({ ...tree(), spawns: [{ id: "spawn-a", at: [0, 0, 0], facing_deg: 0 }, ...(more.spawns ?? [])], shapes: more.shapes ?? [], regions: more.regions ?? [] }));
    const narrower = { min: [-10, 0, -10], max: [8.5, 5, 10] };
    const spawn = only({ spawns: [{ id: "spawn-far", at: [9, 0, 0], facing_deg: 0 }] });
    const shape = only({ shapes: [{ id: "box-far", min: [8, 0, 0], max: [9, 1, 1], type: "box" }] });
    const region = only({ regions: [{ id: "grass-far", kind: "grass", min: [8, 0], max: [9, 1] }] });
    for (const level of [spawn, shape, region]) expect(refusal(level, { kind: "bounds", value: narrower })).toBe(PUSHED_OUT);
    // Lower bounds leave a box's top outside; a region lies on the ground's x and z, so they never leave it out.
    const lower = { min: [-10, 0, -10], max: [10, 0.5, 10] };
    expect(refusal(shape, { kind: "bounds", value: lower })).toBe(PUSHED_OUT);
    done(region, { kind: "bounds", value: lower });
    // An edge is inside: bounds that end where an entry ends hold it.
    done(shape, { kind: "bounds", value: { min: [-10, 0, -10], max: [9, 5, 10] } });
  });

  test("a value that breaks a rule is refused in that rule's sentence, through add, change and bounds alike", () => {
    const level = small();
    const cases: readonly (readonly [Command, string])[] = [
      [{ kind: "add", list: "shapes", value: { id: "box-b", min: [0, 0, 0], max: [1.0005, 1, 1], type: "box" } }, OFF_GRID],
      [{ kind: "add", list: "shapes", value: { id: "box-b", min: [0, 0, 0], max: [1, 0.005, 1], type: "box" } }, TOO_THIN],
      [{ kind: "add", list: "regions", value: { id: "Grass-B", kind: "grass", min: [0, 0], max: [1, 1] } }, BAD_ID],
      [{ kind: "add", list: "regions", value: { id: "grass-b", kind: "grass", min: [9, 9], max: [11, 11] } }, OUTSIDE_GROUND],
      [{ kind: "change", list: "spawns", id: "spawn-a", value: { id: "spawn-a", at: [0, 6, 0], facing_deg: 0 } }, OUTSIDE],
      [{ kind: "change", list: "spawns", id: "spawn-a", value: { id: "spawn-a", at: [0, 0, 0], facing_deg: 360 } }, BAD_FACING],
      [{ kind: "change", list: "shapes", id: "box-a", value: { id: "box-a", min: [0, 0, 0], max: [1, 1, 11], type: "box" } }, OUTSIDE],
      [{ kind: "bounds", value: { min: [-10, 0, -10], max: [10, 5, 10.005] } }, BOUNDS_OFF_GRID],
      [{ kind: "bounds", value: { min: [-10, 0, -10], max: [400, 5, 10] } }, BEYOND_AIM],
      [{ kind: "bounds", value: { min: [-10, 0, -10], max: [10, 0, 10] } }, TOO_THIN],
    ];
    for (const [command, problem] of cases) expect(refusal(level, command), problem).toBe(problem);
  });

  test("a batch is all or nothing: a step refused undoes the steps before it, the batch's refusal being that step's", () => {
    const level = small();
    const box = { id: "box-b", min: [-3, 0, -3], max: [-2, 1, -2], type: "box" };
    const addBox: Command = { kind: "add", list: "shapes", value: box };
    const removeGrass: Command = { kind: "remove", list: "regions", id: "grass-a" };
    const wider: Command = { kind: "bounds", value: { min: [-20, 0, -20], max: [20, 5, 20] } };
    // Outside even the bounds the batch's third step set.
    const farBox: Command = { kind: "add", list: "shapes", value: { ...box, id: "box-c", max: [-2, 1, 30] } };
    expect(refusal(level, { kind: "batch", steps: [addBox, removeGrass, wider, farBox] })).toBe(OUTSIDE);
    // A refusal deep in a batch in a batch undoes the outer batch's steps too.
    expect(refusal(level, { kind: "batch", steps: [addBox, { kind: "batch", steps: [removeGrass, { kind: "remove", list: "spawns", id: "spawn-z" }] }] })).toBe(NO_ENTRY);
    // Each step is judged against what the steps before it left: one id added twice clashes.
    expect(refusal(level, { kind: "batch", steps: [addBox, addBox] })).toBe(ID_TAKEN);
    expect(refusal(level, { kind: "batch", steps: [] })).toBe(EMPTY_BATCH);
  });
});

describe("a level opened with breaks stays editable and keeps its breaks", () => {
  /** The small level with a spawn outside its bounds and a box with a corner off the grid: it opens, as the plan wants. */
  const broken = (): string => {
    const level = tree();
    level.spawns.push({ id: "spawn-out", at: [12, 0, 0], facing_deg: 0 });
    level.shapes.push({ id: "box-off", min: [5, 0, 5], max: [6.0005, 1, 6], type: "box" });
    return canonicalOf(level);
  };

  test("commands on other entries are done, and the breaks stay, byte for byte, through undo and redo", () => {
    const text = broken();
    const level = open(text);
    expect(saveLevel(level)).toBe(text);
    roundTrip(level, { kind: "change", list: "shapes", id: "box-a", value: { id: "box-a", min: [0, 0, 0], max: [2, 2, 2], type: "box" } });
    roundTrip(level, { kind: "remove", list: "spawns", id: "spawn-b" });
    roundTrip(level, { kind: "add", list: "regions", value: { id: "grass-b", kind: "grass", min: [5, 5], max: [6, 6] } });
    expect(level.spawns.find(({ id }) => id === "spawn-out")?.at).toEqual([12, 0, 0]);
    expect(level.shapes.find(({ id }) => id === "box-off")?.max).toEqual([6.0005, 1, 6]);
  });

  test("a broken entry changes only to a value that keeps every rule", () => {
    const level = open(broken());
    expect(refusal(level, { kind: "change", list: "shapes", id: "box-off", value: { id: "box-off", min: [5, 0, 5], max: [6.0005, 2, 6], type: "box" } })).toBe(OFF_GRID);
    roundTrip(level, { kind: "change", list: "shapes", id: "box-off", value: { id: "box-off", min: [5, 0, 5], max: [6, 2, 6], type: "box" } });
    expect(refusal(level, { kind: "change", list: "spawns", id: "spawn-out", value: { id: "spawn-out", at: [11, 0, 0], facing_deg: 0 } })).toBe(OUTSIDE);
    roundTrip(level, { kind: "change", list: "spawns", id: "spawn-out", value: { id: "spawn-out", at: [9, 0, 0], facing_deg: 0 } });
  });

  test("new bounds are judged only on what the old bounds held", () => {
    const level = open(broken());
    roundTrip(level, { kind: "bounds", value: { min: [-10, 0, -10], max: [11, 5, 10] } });
    expect(refusal(level, { kind: "bounds", value: { min: [-10, 0, -10], max: [1, 5, 10] } })).toBe(PUSHED_OUT);
  });

  test("a list over its cap takes no more, and its entries still change and go", () => {
    const level = open(levelText({ spawns: MAX_SPAWNS + 1, shapes: 1, regions: 0 }));
    expect(refusal(level, { kind: "add", list: "spawns", value: { id: "spawn-new", at: [0, 0, 0], facing_deg: 0 } })).toBe(TOO_MANY.spawns);
    roundTrip(level, { kind: "change", list: "spawns", id: "spawn-3", value: { id: "spawn-3", at: [1, 0, 1], facing_deg: 45 } });
    roundTrip(level, { kind: "remove", list: "spawns", id: `spawn-${MAX_SPAWNS}` });
    expect(level.spawns).toHaveLength(MAX_SPAWNS);
  });

  test("an entry opened with the id __proto__, and one with the id constructor, are found by the scan", () => {
    const odd = tree();
    odd.shapes.push({ id: "__proto__", min: [5, 0, 5], max: [6, 1, 6], type: "box" });
    odd.regions.push({ id: "constructor", kind: "grass", min: [5, 5], max: [6, 6] });
    const level = open(canonicalOf(odd));
    expect([indexOfId(level.shapes, "__proto__"), indexOfId(level.regions, "constructor"), indexOfId(level.shapes, "constructor")]).toEqual([2, 2, -1]);
    const renamed = roundTrip(level, { kind: "change", list: "shapes", id: "__proto__", value: { id: "box-c", min: [5, 0, 5], max: [6, 1, 6], type: "box" } });
    expect(refusal(level, { kind: "remove", list: "shapes", id: "__proto__" })).toBe(NO_ENTRY);
    replay(level, renamed.redone.inverse);
    roundTrip(level, { kind: "remove", list: "shapes", id: "__proto__" });
    roundTrip(level, { kind: "change", list: "regions", id: "constructor", value: { id: "constructor", kind: "street", min: [5, 5], max: [6, 6] } });
    roundTrip(level, { kind: "remove", list: "regions", id: "constructor" });
    expect(Object.getOwnPropertyNames(Object.prototype).sort()).toEqual(PROTOTYPE_NAMES);
  });
});

describe("a command's values become the level's own fresh, frozen copies", () => {
  test("a value its caller changes after the command changes neither the level nor what undo and redo give back", () => {
    const level = small();
    const value = { id: "box-b", min: [-3, 0, -3], max: [-2, 1, -2], type: "box" };
    const ran = done(level, { kind: "add", list: "shapes", value });
    const after = saveLevel(level);
    value.max[0] = 9;
    value.id = "box-z";
    expect(saveLevel(level)).toBe(after);
    const undone = replay(level, ran.inverse);
    replay(level, undone.inverse);
    expect(saveLevel(level)).toBe(after);
  });

  test("an entry taken from a record is frozen: writing to it throws, and nothing changes", () => {
    const level = small();
    const [record] = done(level, { kind: "change", list: "shapes", id: "box-a", value: { id: "box-a", min: [0, 0, 0], max: [2, 1, 1], type: "box" } }).changes;
    if (record?.kind !== "changed") throw new Error("no change record");
    const after = saveLevel(level);
    const { value, was } = record;
    expect(() => {
      value.id = "box-z";
    }).toThrow(TypeError);
    expect(() => {
      if ("min" in was) was.min[0] = 5;
    }).toThrow(TypeError);
    expect(saveLevel(level)).toBe(after);
  });

  test("a minus zero in a value turns to 0, so the level always saves", () => {
    const level = small();
    done(level, { kind: "add", list: "spawns", value: { id: "spawn-c", at: [-0, 0, -0], facing_deg: -0 } });
    const spawn = level.spawns[2];
    expect(spawn !== undefined && [...spawn.at, spawn.facing_deg].every((value) => Object.is(value, 0))).toBe(true);
    expect(() => saveLevel(level)).not.toThrow();
  });

  test("a value with a __proto__ key is refused, and no prototype changes (ADR 0005, CD-9)", () => {
    const level = small();
    const value: unknown = JSON.parse('{"id": "box-b", "min": [0, 0, 0], "max": [1, 1, 1], "type": "box", "__proto__": {"polluted": true}}');
    expect(refusal(level, { kind: "add", list: "shapes", value })).toBe(NOT_AN_ENTRY.shapes);
    expect(Object.getOwnPropertyNames(Object.prototype).sort()).toEqual(PROTOTYPE_NAMES);
  });
});

describe("replay does a step as it stands, never judging it", () => {
  test("an entry that breaks a rule is put in and taken out again exactly", () => {
    const level = small();
    const value = readShape({ id: "box-off", min: [0, 0, 0], max: [1.0005, 1, 1], type: "box" });
    if (value === null) throw new Error("not a shape");
    const before = saveLevel(level);
    const replayed = replay(level, { kind: "add", list: "shapes", value, at: 0 });
    expect(level.shapes[0]).toBe(value);
    replay(level, replayed.inverse);
    expect(saveLevel(level)).toBe(before);
  });

  test("a step that does not fit the level throws (an id not in its list, a place past its end, an entry of another list), and changes nothing", () => {
    const level = small();
    const before = snapshot(level);
    const [box] = level.shapes;
    const [spawn] = level.spawns;
    const [region] = level.regions;
    if (box === undefined || spawn === undefined || region === undefined) throw new Error("the small level is not whole");
    const misfits: readonly Step[] = [
      { kind: "remove", list: "shapes", id: "box-z" },
      { kind: "change", list: "spawns", id: "spawn-z", value: spawn },
      { kind: "add", list: "shapes", value: box, at: 3 },
      { kind: "add", list: "shapes", value: region, at: 0 },
      { kind: "add", list: "spawns", value: box, at: 0 },
      { kind: "change", list: "regions", id: "grass-a", value: box },
    ];
    for (const step of misfits) expect(() => replay(level, step)).toThrow(MISFIT);
    unchanged(level, before);
  });
});

/** How long a command took, in milliseconds; a refused one fails the test. */
function timed(command: () => Done | Refused): number {
  const started = performance.now();
  const result = command();
  const took = performance.now() - started;
  if (!result.ok) throw new Error(`refused: ${result.problem}`);
  return took;
}
const median = (times: number[]): number => times.sort((a, b) => a - b)[Math.floor(times.length / 2)] ?? Number.POSITIVE_INFINITY;

describe("one lookup by id, a scan: a command's median at 512 shapes, and at 2,048 (a level opened over the cap)", () => {
  test("a change of the last shape takes at most 1 ms at 512 and a change of the bounds, one pass over every list, at most 5 ms (medians of 202, printed); at 2,048, printed", () => {
    for (const count of [MAX_SHAPES, 4 * MAX_SHAPES]) {
      const level = open(levelText({ spawns: 1, shapes: count, regions: 0 }));
      const last = `box-${count - 1}`;
      const values = [boxValue(count - 1, 1), boxValue(count - 1)];
      const boundses = [
        { min: [-40, 0, -40], max: [40.01, 5, 40] },
        { min: [-40, 0, -40], max: [40, 5, 40] },
      ];
      const change: number[] = [];
      const bounds: number[] = [];
      for (let run = 0; run < 101; run += 1) {
        for (const value of values) change.push(timed(() => apply(level, { kind: "change", list: "shapes", id: last, value })));
        for (const value of boundses) bounds.push(timed(() => apply(level, { kind: "bounds", value })));
      }
      const [changeMedian, boundsMedian] = [median(change), median(bounds)];
      console.log(`a command at ${count} shapes: change, median ${changeMedian.toFixed(3)} ms; bounds, median ${boundsMedian.toFixed(3)} ms`);
      if (count === MAX_SHAPES) {
        expect(changeMedian).toBeLessThanOrEqual(1);
        expect(boundsMedian).toBeLessThanOrEqual(5);
      }
    }
  });
});

/** Each entry's reads, by its place, list by list. A read is a get of the entry by its index, as `findIndex`, `some`, `splice` and `entries[at]` make. */
type Reads = { readonly spawns: number[]; readonly shapes: number[]; readonly regions: number[] };
type Totals = { readonly spawns: number; readonly shapes: number; readonly regions: number };

/** The level's three lists, each wrapped so that every read of one of its entries is counted by its place. */
function counted(level: Level): Reads {
  const reads: Reads = { spawns: [], shapes: [], regions: [] };
  const wrap = <T extends object>(entries: T[], counts: number[]): T[] =>
    new Proxy(entries, {
      get(target, key, receiver) {
        if (typeof key === "string" && /^(?:0|[1-9]\d*)$/.test(key)) counts[Number(key)] = (counts[Number(key)] ?? 0) + 1;
        return Reflect.get(target, key, receiver);
      },
    });
  level.spawns = wrap(level.spawns, reads.spawns);
  level.shapes = wrap(level.shapes, reads.shapes);
  level.regions = wrap(level.regions, reads.regions);
  return reads;
}

/** The reads a command makes, list by list, counted from 0; the command must be done. */
function readsOf(level: Level, reads: Reads, command: Command): Totals {
  for (const counts of [reads.spawns, reads.shapes, reads.regions]) counts.length = 0;
  done(level, command);
  const sum = (counts: readonly number[]): number => counts.reduce((total, count) => total + count, 0);
  return { spawns: sum(reads.spawns), shapes: sum(reads.shapes), regions: sum(reads.regions) };
}

/** `count` places, each read `each` times. */
const times = (count: number, each: number): number[] => Array.from({ length: count }, () => each);
/** A level at every cap: 16 spawns, 512 shapes, 64 regions. */
const atTheCaps = (): Level => open(levelText({ spawns: MAX_SPAWNS, shapes: MAX_SHAPES, regions: MAX_REGIONS }));

describe("the reads a command makes, counted beside the 5 ms ceiling, so the bound holds on any machine (TE-E1-FX-L1)", () => {
  test("a bounds change that pushes nothing out reads each entry of each list exactly once", () => {
    const level = atTheCaps();
    const reads = counted(level);
    // pushesOut: each list's `some`, one read of each entry, to its end, since no entry is pushed out. Nothing else reads.
    expect(readsOf(level, reads, { kind: "bounds", value: { min: [-40, 0, -40], max: [40.01, 5, 40] } })).toEqual({ spawns: 16, shapes: 512, regions: 64 });
    expect([reads.spawns, reads.shapes, reads.regions]).toEqual([times(16, 1), times(512, 1), times(64, 1)]);
  });

  test("a change of the shape at place k reads its own list alone: 3k + 4 keeping its id, 2k + 3 + n renaming it to a free one", () => {
    const level = atTheCaps();
    const reads = counted(level);
    for (const k of [0, 1, 255, MAX_SHAPES - 1]) {
      // check: indexOfId(entries, id) reads places 0 to k (k + 1); indexOfId(entries, value.id), its own id, the same
      // places again (k + 1). replay: indexOfId(entries, id) (k + 1), then entries[at] (1). So each place before k three
      // times and k four times.
      expect(readsOf(level, reads, { kind: "change", list: "shapes", id: `box-${k}`, value: boxValue(k, 1) }), `${k}`).toEqual({ spawns: 0, shapes: 3 * k + 4, regions: 0 });
      expect(reads.shapes, `${k}`).toEqual([...times(k, 3), 4]);
      // A rename to a free id: check's second scan finds no holder, so it reads all n places; and so does the rename back.
      const renamed = { spawns: 0, shapes: 2 * k + 3 + MAX_SHAPES, regions: 0 };
      expect(readsOf(level, reads, { kind: "change", list: "shapes", id: `box-${k}`, value: { ...boxValue(k), id: `free-${k}` } }), `${k}`).toEqual(renamed);
      expect(readsOf(level, reads, { kind: "change", list: "shapes", id: `free-${k}`, value: boxValue(k) }), `${k}`).toEqual(renamed);
    }
  });

  test("a remove of the shape at place k reads k + n + 3: two scans to it, the entry, and splice's reads of it and of each entry after it", () => {
    for (const k of [0, 255, MAX_SHAPES - 1]) {
      const level = atTheCaps();
      const reads = counted(level);
      // check: indexOfId(entries, id) (k + 1). replay: indexOfId(entries, id) (k + 1); entries[at] (1); splice(at, 1),
      // which reads the entry it takes out (1) and each entry after it as it moves it down one (n - k - 1).
      expect(readsOf(level, reads, { kind: "remove", list: "shapes", id: `box-${k}` }), `${k}`).toEqual({ spawns: 0, shapes: k + MAX_SHAPES + 3, regions: 0 });
      expect(reads.shapes, `${k}`).toEqual([...times(k, 2), 4, ...times(MAX_SHAPES - k - 1, 1)]);
    }
  });

  test("an add reads n to find its id free, and splice reads each entry from its place on: n at the end, 2n - k at place k", () => {
    const n = MAX_SHAPES - 1;
    for (const k of [undefined, 0, 255]) {
      const level = open(levelText({ spawns: MAX_SPAWNS, shapes: n, regions: MAX_REGIONS }));
      const reads = counted(level);
      // check: indexOfId(entries, value.id) finds no holder (n). replay: splice(at, 0, value), which reads each entry from
      // place at to the end as it moves it up one, the last first (n - at): none at the end.
      const command: Command = k === undefined ? { kind: "add", list: "shapes", value: boxValue(n) } : { kind: "add", list: "shapes", value: boxValue(n), at: k };
      expect(readsOf(level, reads, command), `${k}`).toEqual({ spawns: 0, shapes: k === undefined ? n : 2 * n - k, regions: 0 });
      expect(reads.shapes, `${k}`).toEqual(k === undefined ? times(n, 1) : [...times(k, 1), ...times(n - k, 2)]);
    }
  });

  test("a batch reads what its steps read, and nothing of its own", () => {
    const level = atTheCaps();
    const reads = counted(level);
    const steps: Command[] = [
      { kind: "change", list: "shapes", id: "box-0", value: boxValue(0, 1) },
      { kind: "change", list: "shapes", id: "box-1", value: boxValue(1, 1) },
      { kind: "bounds", value: { min: [-40, 0, -40], max: [40.01, 5, 40] } },
    ];
    expect(readsOf(level, reads, { kind: "batch", steps })).toEqual({ spawns: 16, shapes: 4 + 7 + 512, regions: 64 });
  });
});
