// The level document's history (history.ts): run, undo and redo, byte for byte, each giving back what it changed; a
// refused command changes nothing, the level, redo and the saved mark included; a new command clears redo; undo and
// redo with nothing to take; the limit of 1,000 steps back; the saved mark after undo and redo, after undo and a new
// command, and past the limit; and nothing a caller holds reaches what undo and redo give back (plan-e1 sections 2
// and 4; amendment 2).
import { canonicalOf } from "@shamble/client/canonical-text";
import { MAP_FORMAT, MAP_VERSION } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import type { Command } from "./commands.ts";
import { HISTORY_LIMIT, History } from "./history.ts";
import { openLevel, saveLevel } from "./level.ts";
import { ID_TAKEN, metresOfMillimetres } from "./rules.ts";

/** A history over a small level: one spawn, one box, one region, inside bounds of 20 by 5 by 20 m. */
function history(): History {
  const opened = openLevel(
    canonicalOf({
      format: MAP_FORMAT,
      version: MAP_VERSION,
      id: "small",
      bounds: { min: [-10, 0, -10], max: [10, 5, 10] },
      spawns: [{ id: "spawn-a", at: [0, 0, 0], facing_deg: 0 }],
      shapes: [{ id: "box-a", min: [0, 0, 0], max: [1, 1, 1], type: "box" }],
      regions: [{ id: "grass-a", kind: "grass", min: [-1, -1], max: [1, 1] }],
    }),
  );
  if (!opened.ok) throw new Error(opened.problem);
  return new History(opened.level);
}

/** The command that moves the box to start `millimetres` along x: each a new state of the level. */
const move = (millimetres: number): Command => ({
  kind: "change",
  list: "shapes",
  id: "box-a",
  value: { id: "box-a", min: [metresOfMillimetres(millimetres), 0, 0], max: [metresOfMillimetres(millimetres + 1_000), 1, 1], type: "box" },
});

/** A command run, or a failed test. */
function ran(history: History, command: Command): void {
  const result = history.run(command);
  if (!result.ok) throw new Error(`refused: ${result.problem}`);
}

describe("run, undo and redo", () => {
  test("each gives back what it changed, and the level's bytes go back and forth exactly", () => {
    const h = history();
    const opened = saveLevel(h.level);
    const result = h.run({ kind: "add", list: "spawns", value: { id: "spawn-b", at: [1, 0, 1], facing_deg: 90 } });
    if (!result.ok) throw new Error(result.problem);
    const added = saveLevel(h.level);
    expect(result.changes.map(({ kind }) => kind)).toEqual(["added"]);
    expect(h.undo()?.map(({ kind }) => kind)).toEqual(["removed"]);
    expect([saveLevel(h.level), h.undoCount, h.redoCount]).toEqual([opened, 0, 1]);
    expect(h.redo()?.map(({ kind }) => kind)).toEqual(["added"]);
    expect([saveLevel(h.level), h.undoCount, h.redoCount]).toEqual([added, 1, 0]);
  });

  test("a refused command changes nothing: the level, undo, redo and the saved mark stay as they were", () => {
    const h = history();
    ran(h, move(1));
    ran(h, move(2));
    h.undo();
    const before = [saveLevel(h.level), h.undoCount, h.redoCount, h.isSaved()];
    expect(h.run({ kind: "add", list: "shapes", value: { id: "box-a", min: [5, 0, 5], max: [6, 1, 6], type: "box" } })).toEqual({ ok: false, problem: ID_TAKEN });
    expect([saveLevel(h.level), h.undoCount, h.redoCount, h.isSaved()]).toEqual(before);
    expect(h.redo()).not.toBeNull();
  });

  test("a new command clears redo", () => {
    const h = history();
    ran(h, move(1));
    ran(h, move(2));
    h.undo();
    h.undo();
    expect(h.redoCount).toBe(2);
    ran(h, move(3));
    expect([h.undoCount, h.redoCount, h.redo()]).toEqual([1, 0, null]);
  });

  test("undo and redo with nothing to take give null and change nothing", () => {
    const h = history();
    const opened = saveLevel(h.level);
    expect([h.undo(), h.redo(), saveLevel(h.level), h.isSaved()]).toEqual([null, null, opened, true]);
  });

  test("a batch is one step back", () => {
    const h = history();
    const opened = saveLevel(h.level);
    ran(h, { kind: "batch", steps: [move(1), { kind: "add", list: "regions", value: { id: "grass-b", kind: "grass", min: [2, 2], max: [3, 3] } }] });
    expect(h.undoCount).toBe(1);
    expect(h.undo()?.map(({ kind }) => kind)).toEqual(["removed", "changed"]);
    expect(saveLevel(h.level)).toBe(opened);
  });
});

describe("the limit: undo goes back at most 1,000 steps, and the level keeps everything", () => {
  test("after 1,005 commands, undo takes 1,000 and stops at the state after the fifth; redo takes all 1,000 back", () => {
    const h = history();
    const states = [saveLevel(h.level)];
    for (let at = 1; at <= HISTORY_LIMIT + 5; at += 1) {
      ran(h, move(at));
      states.push(saveLevel(h.level));
    }
    expect(h.undoCount).toBe(HISTORY_LIMIT);
    let undone = 0;
    while (h.undo() !== null) undone += 1;
    expect([undone, saveLevel(h.level), h.redoCount]).toEqual([HISTORY_LIMIT, states[5], HISTORY_LIMIT]);
    let redone = 0;
    while (h.redo() !== null) redone += 1;
    expect([redone, saveLevel(h.level), h.undoCount]).toEqual([HISTORY_LIMIT, states[HISTORY_LIMIT + 5], HISTORY_LIMIT]);
  });
});

describe("the saved mark: the state the level was last saved or opened in", () => {
  test("a level just opened is saved; a command unsaves it; undo back to a marked state is saved, and so is redo", () => {
    const h = history();
    expect(h.isSaved()).toBe(true);
    ran(h, move(1));
    expect(h.isSaved()).toBe(false);
    h.undo();
    expect(h.isSaved()).toBe(true);
    h.redo();
    expect(h.isSaved()).toBe(false);
    ran(h, move(2));
    h.markSaved();
    expect(h.isSaved()).toBe(true);
    h.undo();
    expect(h.isSaved()).toBe(false);
    h.redo();
    expect(h.isSaved()).toBe(true);
  });

  test("after undo and a new command, the marked state is gone: never saved again until it is marked", () => {
    const h = history();
    ran(h, move(1));
    h.markSaved();
    h.undo();
    // The very same bytes as the marked state, but a new state: the mark never says saved by chance.
    ran(h, move(1));
    expect(h.isSaved()).toBe(false);
    for (const step of ["undo", "redo", "undo", "redo"] as const) {
      h[step]();
      expect(h.isSaved(), step).toBe(false);
    }
    h.markSaved();
    expect(h.isSaved()).toBe(true);
  });

  test("a marked state dropped by the limit is never reached again", () => {
    const h = history();
    h.markSaved();
    for (let at = 1; at <= HISTORY_LIMIT + 1; at += 1) ran(h, move(at));
    while (h.undo() !== null) expect(h.isSaved()).toBe(false);
    expect(h.isSaved()).toBe(false);
  });
});

describe("nothing a caller holds reaches what undo and redo give back (amendment 2)", () => {
  test("a value changed after run, and an entry taken from a record, leave the level and its redo as they were", () => {
    const h = history();
    const value = { id: "box-b", min: [2, 0, 2], max: [3, 1, 3], type: "box" };
    const result = h.run({ kind: "add", list: "shapes", value });
    if (!result.ok) throw new Error(result.problem);
    const added = saveLevel(h.level);
    value.min[0] = 7;
    value.id = "box-z";
    expect(saveLevel(h.level)).toBe(added);
    h.undo();
    h.redo();
    expect(saveLevel(h.level)).toBe(added);
    const [record] = result.changes;
    if (record?.kind !== "added") throw new Error("no added record");
    const entry = record.value;
    expect(() => {
      entry.id = "box-y";
    }).toThrow(TypeError);
    h.undo();
    h.redo();
    expect(saveLevel(h.level)).toBe(added);
  });

  test("the level is the history's own, the same object each time, and its lists stay as the history leaves them", () => {
    const h = history();
    const level = h.level;
    ran(h, move(1));
    expect(h.level).toBe(level);
    expect(level.shapes[0]?.min[0]).toBe(0.001);
    h.undo();
    expect(level.shapes[0]?.min[0]).toBe(0);
  });
});
