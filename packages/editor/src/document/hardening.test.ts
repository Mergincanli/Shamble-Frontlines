// The level document's hardening (E2 step 2): a command's shape walked whole before any step runs (SA-E1-L1 (a)), and a
// batch all or nothing under a throw as under a refusal (SA-E1-L1 (b), EA-E1-F6, ADV-E1-L8). Each case runs through the
// history and leaves the level byte for byte as it was, nothing to undo and the saved mark set: security-auditor's two
// probes as E1's close ran them (probe 2: a remove from the list "id" after a good add; probe 3: plain data nested 5,000
// deep after a good add), a 5,000-deep batch with a done step at each level, the list __proto__ and other names a
// plain object holds, a kind not among the five, a missing member, a part that is no object, a member inherited or
// behind a getter; a batch whose second step throws; at depth (the advisor agent's condition 6 on revision 2), a batch
// 8 deep with a done step at each level whose deepest last step throws, and a batch 9 deep refused TOO_DEEP before any
// step; two changes of one shape, then a refused or a throwing step, undone the last first (the advisor agent's
// ADV-E2-L1 on E2); the walk's order; replay's batch undone under a throw; and a list the code does not know throws and
// changes nothing (EA-E1-F3).
import { canonicalOf } from "@shamble/client/canonical-text";
import { MAP_FORMAT, MAP_VERSION } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import { apply, type Command, MAX_DEPTH, MISFIT, NOT_A_COMMAND, replay, type Step, TOO_DEEP } from "./commands.ts";
import { History } from "./history.ts";
import { openLevel, saveLevel } from "./level.ts";
import { type ListName, OUTSIDE, readShape } from "./rules.ts";

/** The small level of security-auditor's probes: one spawn and one box inside bounds of 20 by 5 by 20 m. */
const SMALL = canonicalOf({
  format: MAP_FORMAT,
  version: MAP_VERSION,
  id: "small",
  bounds: { min: [-10, 0, -10], max: [10, 5, 10] },
  spawns: [{ id: "spawn-a", at: [0, 0, 0], facing_deg: 0 }],
  shapes: [{ id: "box-a", min: [0, 0, 0], max: [1, 1, 1], type: "box" }],
  regions: [],
});
const SAME_BOUNDS = { min: [-10, 0, -10], max: [10, 5, 10] };

/** A history over the small level, as opened. */
function history(): History {
  const opened = openLevel(SMALL);
  if (!opened.ok) throw new Error(`refused: ${opened.problem}`);
  return new History(opened.level);
}

/** A good add: the box `box-<n>`, half a metre wide at x = n - 9 m, inside the bounds and clear of box-a. */
const addBox = (n: number): Command => ({ kind: "add", list: "shapes", value: { id: `box-${n}`, min: [n - 9, 0, 2], max: [n - 8.5, 1, 3], type: "box" } });
/** A good step that changes nothing but is done: the bounds set to the bounds they are. */
const sameBounds: Command = { kind: "bounds", value: SAME_BOUNDS };
/** A command that the types refuse, as code that bypasses them could still send it. */
const unchecked = (command: unknown): Command => command as Command;

/** Batches `depth` deep, each holding its box first and then the batch inside it; the deepest holds its box and then `last`. */
function deep(depth: number, last: Command): Command {
  let command: Command = { kind: "batch", steps: [addBox(depth), last] };
  for (let at = depth - 1; at >= 1; at -= 1) command = { kind: "batch", steps: [addBox(at), command] };
  return command;
}

/** That `run` left the history as it was: the level byte for byte, nothing to undo or redo, and the saved mark set. */
function asItWas(h: History, before: string): void {
  expect(saveLevel(h.level)).toBe(before);
  expect([h.undoCount, h.redoCount, h.isSaved(), h.state]).toEqual([0, 0, true, 0]);
}

/** A command the history refuses in `problem`, with the history as it was. */
function refusedAs(command: Command, problem: string): void {
  const h = history();
  const before = saveLevel(h.level);
  expect(h.run(command)).toEqual({ ok: false, problem });
  asItWas(h, before);
}

describe("a command's shape is walked whole before any step runs (SA-E1-L1 (a))", () => {
  test("security-auditor's probe 3: a good add, then plain data nested 5,000 deep, is refused TOO_DEEP, not a stack overflow", () => {
    let nested: Command = sameBounds;
    for (let at = 0; at < 5_000; at += 1) nested = { kind: "batch", steps: [nested] };
    refusedAs({ kind: "batch", steps: [addBox(1), nested] }, TOO_DEEP);
  });

  test("a batch 5,000 deep with a done step at each level is refused TOO_DEEP before any step", () => {
    let nested: Command = sameBounds;
    for (let at = 0; at < 5_000; at += 1) nested = { kind: "batch", steps: [sameBounds, nested] };
    refusedAs(nested, TOO_DEEP);
  });

  test("security-auditor's probe 2: a good add, then a remove from the list \"id\", is refused NOT_A_COMMAND, the add never done", () => {
    refusedAs(unchecked({ kind: "batch", steps: [addBox(1), { kind: "remove", list: "id", id: "x" }] }), NOT_A_COMMAND);
  });

  test("a list that is a name every plain object holds is no list of the level, alone or after a good step", () => {
    for (const list of ["__proto__", "constructor", "toString", "hasOwnProperty", "valueOf", "length", "id", "bounds", "Shapes", ""]) {
      refusedAs(unchecked({ kind: "add", list, value: 5 }), NOT_A_COMMAND);
      refusedAs(unchecked({ kind: "batch", steps: [addBox(1), { kind: "change", list, id: "box-a", value: 5 }] }), NOT_A_COMMAND);
    }
  });

  test("a kind not among the five, even one with bounds that would be done, is refused NOT_A_COMMAND", () => {
    for (const kind of ["nonsense", "Bounds", "batches", "", "__proto__", 5, null]) refusedAs(unchecked({ kind, value: SAME_BOUNDS, list: "shapes", id: "box-a", steps: [] }), NOT_A_COMMAND);
  });

  test("a missing member is refused NOT_A_COMMAND: an add's or a change's value, a remove's or a change's id, the bounds' value, a batch's steps", () => {
    const missing: unknown[] = [
      { kind: "add", list: "shapes" },
      { kind: "remove", list: "shapes" },
      { kind: "remove", list: "shapes", id: 7 },
      { kind: "change", list: "shapes", value: { id: "box-a", min: [0, 0, 0], max: [1, 1, 1], type: "box" } },
      { kind: "change", list: "shapes", id: "box-a" },
      { kind: "bounds" },
      { kind: "batch" },
      { kind: "batch", steps: "add" },
      { kind: "batch", steps: { 0: sameBounds, length: 1 } },
    ];
    for (const command of missing) refusedAs(unchecked(command), NOT_A_COMMAND);
  });

  test("a part that is no object is refused NOT_A_COMMAND: the command itself, or a step of a batch, a hole among them", () => {
    for (const part of [null, undefined, 5, "add", true]) {
      refusedAs(unchecked(part), NOT_A_COMMAND);
      refusedAs(unchecked({ kind: "batch", steps: [addBox(1), part] }), NOT_A_COMMAND);
    }
    // eslint-style holes: an array with no element at 1.
    const holed: unknown[] = [addBox(1)];
    holed[2] = addBox(2);
    refusedAs(unchecked({ kind: "batch", steps: holed }), NOT_A_COMMAND);
  });

  test("a member is the part's own data: one inherited, or behind a getter that would answer, is missing, and the getter never runs", () => {
    refusedAs(unchecked(Object.create(sameBounds)), NOT_A_COMMAND);
    refusedAs(unchecked(Object.assign(Object.create({ list: "shapes" }), { kind: "add", value: addBox(1) })), NOT_A_COMMAND);
    let ran = 0;
    const getters = [
      {
        get kind() {
          ran += 1;
          return "bounds";
        },
        value: SAME_BOUNDS,
      },
      {
        kind: "remove",
        get list() {
          ran += 1;
          return "shapes";
        },
        id: "box-a",
      },
    ];
    for (const command of getters) refusedAs(unchecked(command), NOT_A_COMMAND);
    expect(ran).toBe(0);
  });

  test("the walk goes in the command's own order: the first part that fails names the refusal", () => {
    const tooDeep = deep(MAX_DEPTH + 1, sameBounds);
    const notOne = unchecked({ kind: "nonsense" });
    refusedAs({ kind: "batch", steps: [notOne, tooDeep] }, NOT_A_COMMAND);
    refusedAs({ kind: "batch", steps: [tooDeep, notOne] }, TOO_DEEP);
  });

  test("a batch exactly MAX_DEPTH (8) deep is done, each of its levels' boxes added, and undone whole in one step", () => {
    expect(MAX_DEPTH).toBe(8);
    const h = history();
    const before = saveLevel(h.level);
    const ran = h.run(deep(MAX_DEPTH, addBox(MAX_DEPTH + 1)));
    expect(ran.ok).toBe(true);
    expect(h.level.shapes.map(({ id }) => id)).toEqual(["box-a", ...Array.from({ length: MAX_DEPTH + 1 }, (_, at) => `box-${at + 1}`)]);
    expect(h.undo()).not.toBeNull();
    expect(saveLevel(h.level)).toBe(before);
  });

  test("a batch 9 deep is refused TOO_DEEP before any step: no box added, and its deepest step's code never runs", () => {
    let ran = 0;
    const last: Command = {
      kind: "add",
      list: "shapes",
      get value(): unknown {
        ran += 1;
        return { id: "box-z", min: [5, 0, 5], max: [6, 1, 6], type: "box" };
      },
    };
    refusedAs(deep(MAX_DEPTH + 1, last), TOO_DEEP);
    expect(ran).toBe(0);
  });

  test("apply refuses alike, outside the history, with the level unchanged", () => {
    const opened = openLevel(SMALL);
    if (!opened.ok) throw new Error(opened.problem);
    const before = saveLevel(opened.level);
    expect(apply(opened.level, unchecked({ kind: "add", list: "__proto__", value: 5 }))).toEqual({ ok: false, problem: NOT_A_COMMAND });
    expect(apply(opened.level, deep(MAX_DEPTH + 1, sameBounds))).toEqual({ ok: false, problem: TOO_DEEP });
    expect(saveLevel(opened.level)).toBe(before);
  });
});

describe("a batch is all or nothing under a throw (SA-E1-L1 (b), EA-E1-F6)", () => {
  const planted = new Error("planted: a value whose code throws as it is read");

  test("a batch whose second step throws: the first step undone, the throw passed on, the history as it was", () => {
    const h = history();
    const before = saveLevel(h.level);
    let shapesThen = -1;
    const throwing: Command = {
      kind: "add",
      list: "shapes",
      get value(): unknown {
        shapesThen = h.level.shapes.length;
        throw planted;
      },
    };
    expect(() => h.run({ kind: "batch", steps: [addBox(1), throwing] })).toThrow(planted);
    // The first step was done when the second threw, so the undo had a step to undo.
    expect(shapesThen).toBe(2);
    asItWas(h, before);
  });

  test("a throw from inside the value (a member's getter, read by the page's own reader) is undone alike", () => {
    const h = history();
    const before = saveLevel(h.level);
    const value = {
      id: "box-x",
      get min(): unknown {
        throw planted;
      },
      max: [5, 1, 5],
      type: "box",
    };
    expect(() => h.run({ kind: "batch", steps: [addBox(1), sameBounds, { kind: "add", list: "shapes", value }] })).toThrow(planted);
    asItWas(h, before);
  });

  test("a kind or a list changed after the walk, by code an earlier value runs, is never done: the step throws and the batch is undone", () => {
    const changes = [
      { later: { kind: "bounds", value: SAME_BOUNDS } as Record<string, unknown>, member: "kind", to: "nonsense" },
      { later: { kind: "add", list: "shapes", value: { id: "box-9", min: [5, 0, 5], max: [6, 1, 6], type: "box" } } as Record<string, unknown>, member: "list", to: "__proto__" },
    ];
    for (const { later, member, to } of changes) {
      const h = history();
      const before = saveLevel(h.level);
      const first: Command = {
        kind: "add",
        list: "shapes",
        get value(): unknown {
          later[member] = to;
          return { id: "box-1", min: [-8, 0, 2], max: [-7.5, 1, 3], type: "box" };
        },
      };
      expect(() => h.run({ kind: "batch", steps: [first, unchecked(later)] }), member).toThrow(NOT_A_COMMAND);
      asItWas(h, before);
    }
  });

  test("at depth: a batch 8 deep with a done step at each level whose deepest last step throws, every done step undone", () => {
    const h = history();
    const before = saveLevel(h.level);
    let shapesThen = -1;
    const throwing: Command = {
      kind: "add",
      list: "shapes",
      get value(): unknown {
        shapesThen = h.level.shapes.length;
        throw planted;
      },
    };
    expect(() => h.run(deep(MAX_DEPTH, throwing))).toThrow(planted);
    // box-a and one box from each of the 8 levels stood in the level when the deepest step threw.
    expect(shapesThen).toBe(1 + MAX_DEPTH);
    asItWas(h, before);
    // The history still works: a good command after it is done and undone.
    expect(h.run(addBox(1)).ok).toBe(true);
    expect(h.undo()).not.toBeNull();
    expect(saveLevel(h.level)).toBe(before);
  });

  test("two changes of one shape, then a refused or a throwing step: undone the last first, the shape where it stood (ADV-E2-L1)", () => {
    // Undone the first first, box-a would stand where the first change put it (x = 2 m). apply and replay share that one
    // undo (commands.ts, `undoAll`), so the order shown here holds for a replayed batch too.
    const move = (x: number): Command => ({ kind: "change", list: "shapes", id: "box-a", value: { id: "box-a", min: [x, 0, 0], max: [x + 1, 1, 1], type: "box" } });
    const throwing: Command = {
      kind: "change",
      list: "shapes",
      id: "box-a",
      get value(): unknown {
        throw planted;
      },
    };
    const refused = history();
    const before = saveLevel(refused.level);
    expect(refused.run({ kind: "batch", steps: [move(2), move(4), move(50)] })).toEqual({ ok: false, problem: OUTSIDE });
    asItWas(refused, before);
    const threw = history();
    expect(() => threw.run({ kind: "batch", steps: [move(2), move(4), throwing] })).toThrow(planted);
    asItWas(threw, before);
  });
});

describe("replay is all or nothing too, and a list the code does not know throws (ADV-E1-L8, EA-E1-F3)", () => {
  test("a replayed batch whose later step does not fit undoes its earlier steps, the last first, and throws MISFIT", () => {
    const opened = openLevel(SMALL);
    if (!opened.ok) throw new Error(opened.problem);
    const level = opened.level;
    const before = saveLevel(level);
    const first = readShape({ id: "box-1", min: [-8, 0, 2], max: [-7.5, 1, 3], type: "box" });
    const second = readShape({ id: "box-2", min: [-7, 0, 2], max: [-6.5, 1, 3], type: "box" });
    if (first === null || second === null) throw new Error("not shapes");
    const step: Step = {
      kind: "batch",
      steps: [
        { kind: "add", list: "shapes", value: first, at: 1 },
        { kind: "batch", steps: [{ kind: "add", list: "shapes", value: second, at: 2 }, { kind: "remove", list: "shapes", id: "box-z" }] },
      ],
    };
    expect(() => replay(level, step)).toThrow(MISFIT);
    expect(saveLevel(level)).toBe(before);
    expect(level.shapes.map(({ id }) => id)).toEqual(["box-a"]);
  });

  test("a step on a list the level does not have throws NOT_A_COMMAND and changes nothing, never landing in another list", () => {
    const opened = openLevel(SMALL);
    if (!opened.ok) throw new Error(opened.problem);
    const level = opened.level;
    const before = saveLevel(level);
    const [box] = level.shapes;
    if (box === undefined) throw new Error("no box");
    for (const list of ["meshes", "__proto__", "regionz"]) {
      const named = list as ListName;
      expect(() => replay(level, { kind: "add", list: named, value: box, at: 0 })).toThrow(NOT_A_COMMAND);
      expect(() => replay(level, { kind: "remove", list: named, id: "box-a" })).toThrow(NOT_A_COMMAND);
      expect(() => replay(level, { kind: "change", list: named, id: "box-a", value: box })).toThrow(NOT_A_COMMAND);
    }
    expect(saveLevel(level)).toBe(before);
    expect([level.spawns.length, level.shapes.length, level.regions.length]).toEqual([1, 1, 0]);
  });
});
