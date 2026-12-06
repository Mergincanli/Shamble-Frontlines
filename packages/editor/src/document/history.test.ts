// The level document's history (history.ts): run, undo and redo, byte for byte, each giving back what it changed; a
// refused command changes nothing, the level, redo and the saved mark included; a new command clears redo; undo and
// redo with nothing to take; the limit of 1,000 steps back; the saved mark after undo and redo, after undo and a new
// command, and past the limit; and nothing a caller holds reaches what undo and redo give back (plan-e1 sections 2
// and 4; amendment 2). E2: a level opens into a history of its own and nowhere else (openHistory, EA-E1-F1), and the
// state number names one state of the level, which the game check answers for.
import { canonicalOf } from "@shamble/client/canonical-text";
import { MAP_FORMAT, MAP_VERSION } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import type { Command } from "./commands.ts";
import { HISTORY_LIMIT, History, openHistory } from "./history.ts";
import { NOT_A_LEVEL, NOT_JSON, openLevel, REPEATED_ID, saveLevel, TOO_LONG } from "./level.ts";
import { ID_TAKEN, MAX_LEVEL_BYTES, metresOfMillimetres } from "./rules.ts";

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

/** The small level of `history()`, as the game writes it. */
const SMALL_TEXT = canonicalOf({
  format: MAP_FORMAT,
  version: MAP_VERSION,
  id: "small",
  bounds: { min: [-10, 0, -10], max: [10, 5, 10] },
  spawns: [{ id: "spawn-a", at: [0, 0, 0], facing_deg: 0 }],
  shapes: [{ id: "box-a", min: [0, 0, 0], max: [1, 1, 1], type: "box" }],
  regions: [{ id: "grass-a", kind: "grass", min: [-1, -1], max: [1, 1] }],
});

describe("openHistory: the page's one way to a level, so the history is the one writer of it (EA-E1-F1, E2)", () => {
  test("a level opens into a history of its own: saved, at state 0, nothing to undo or redo, and no writable level handed out", () => {
    const opened = openHistory(SMALL_TEXT);
    if (!opened.ok) throw new Error(opened.problem);
    expect(Object.keys(opened).toSorted()).toEqual(["history", "ok", "rewritten"]);
    expect(opened.history).toBeInstanceOf(History);
    const { history: h } = opened;
    expect([opened.rewritten, saveLevel(h.level), h.state, h.undoCount, h.redoCount, h.isSaved()]).toEqual([false, SMALL_TEXT, 0, 0, 0, true]);
  });

  test("a text not in the game's form opens, and rewritten says so, as openLevel says", () => {
    const spaced = JSON.stringify(JSON.parse(SMALL_TEXT), null, 2);
    const opened = openHistory(spaced);
    if (!opened.ok) throw new Error(opened.problem);
    const level = openLevel(spaced);
    expect([opened.rewritten, level.ok && level.rewritten, saveLevel(opened.history.level)]).toEqual([true, true, SMALL_TEXT]);
  });

  test("a text that is not a level is refused in openLevel's own sentence, and nothing but the sentence is handed out", () => {
    const tree = JSON.parse(SMALL_TEXT) as { shapes: unknown[] };
    const twice = JSON.stringify({ ...tree, shapes: [...tree.shapes, { id: "box-a", min: [2, 0, 2], max: [3, 1, 3], type: "box" }] });
    const cases: readonly (readonly [string, string])[] = [
      ["x".repeat(MAX_LEVEL_BYTES + 1), TOO_LONG],
      ["{", NOT_JSON],
      ['{"format":"nothing"}', NOT_A_LEVEL],
      [twice, REPEATED_ID.shapes],
    ];
    for (const [text, problem] of cases) {
      expect(openHistory(text), problem).toEqual({ ok: false, problem });
      expect(openLevel(text), problem).toEqual({ ok: false, problem });
    }
  });

  test("two histories opened from one text are two: a command in one leaves the other as it was, and each numbers from 0", () => {
    const first = openHistory(SMALL_TEXT);
    const second = openHistory(SMALL_TEXT);
    if (!first.ok || !second.ok) throw new Error("not opened");
    ran(first.history, move(1));
    expect(first.history.level).not.toBe(second.history.level);
    expect([saveLevel(second.history.level), second.history.state, second.history.isSaved()]).toEqual([SMALL_TEXT, 0, true]);
    ran(second.history, move(2));
    expect([first.history.state, second.history.state]).toEqual([1, 1]);
    expect(saveLevel(first.history.level)).not.toBe(saveLevel(second.history.level));
  });
});

describe("the state number: one number for each state of the level, which E2's game check answers for", () => {
  test("0 as opened, a new number for each command done, the number it had before on undo and redo; a refusal keeps it", () => {
    const h = history();
    expect(h.state).toBe(0);
    ran(h, move(1));
    const one = h.state;
    ran(h, move(2));
    const two = h.state;
    const atTwo = saveLevel(h.level);
    expect(new Set([0, one, two]).size).toBe(3);
    h.undo();
    expect(h.state).toBe(one);
    h.undo();
    expect([h.state, h.undo(), h.state]).toEqual([0, null, 0]);
    h.redo();
    expect(h.state).toBe(one);
    expect(h.run({ kind: "add", list: "shapes", value: { id: "box-a", min: [5, 0, 5], max: [6, 1, 6], type: "box" } }).ok).toBe(false);
    expect(h.state).toBe(one);
    // The very same bytes as state `two`, but a new state, so a new number: a number never comes back by chance.
    ran(h, move(2));
    expect(saveLevel(h.level)).toBe(atTwo);
    expect([0, one, two]).not.toContain(h.state);
    expect([h.redo(), h.state === two]).toEqual([null, false]);
  });

  test("past the limit the numbers keep naming states: undo to the bottom reaches the number the state after the fifth had", () => {
    const h = history();
    const numbers = [h.state];
    for (let at = 1; at <= HISTORY_LIMIT + 5; at += 1) {
      ran(h, move(at));
      numbers.push(h.state);
    }
    while (h.undo() !== null);
    expect(h.state).toBe(numbers[5]);
    while (h.redo() !== null);
    expect(h.state).toBe(numbers[HISTORY_LIMIT + 5]);
  });

  test("over 3,000 seeded steps of run, undo, redo and refusal: a number seen again always holds the same bytes", () => {
    let seed = 0x5eed_57a7;
    const next = (): number => {
      seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0;
      return seed / 2 ** 32;
    };
    const h = history();
    const seen = new Map<number, string>([[h.state, saveLevel(h.level)]]);
    const counts = { done: 0, refused: 0, undone: 0, redone: 0, seenAgain: 0 };
    for (let step = 0; step < 3_000; step += 1) {
      const before = h.state;
      const roll = next();
      if (roll < 0.4 || roll >= 0.9) {
        // A move to one of 40 places, so the same bytes come back in new states; or a box whose id is taken.
        const command = roll < 0.4 ? move(Math.floor(next() * 40)) : { kind: "add", list: "shapes", value: { id: "box-a", min: [5, 0, 5], max: [6, 1, 6], type: "box" } } as Command;
        const result = h.run(command);
        if (result.ok) {
          counts.done += 1;
          expect(seen.has(h.state), `step ${step}`).toBe(false);
        } else {
          counts.refused += 1;
          expect(h.state, `step ${step}`).toBe(before);
        }
      } else if (roll < 0.65) {
        if (h.undo() === null) expect(h.state, `step ${step}`).toBe(before);
        else counts.undone += 1;
      } else if (h.redo() === null) expect(h.state, `step ${step}`).toBe(before);
      else counts.redone += 1;
      const bytes = saveLevel(h.level);
      const known = seen.get(h.state);
      if (known === undefined) seen.set(h.state, bytes);
      else {
        counts.seenAgain += 1;
        expect(bytes, `step ${step}, state ${h.state}`).toBe(known);
      }
    }
    console.log(`state numbers over 3,000 steps: ${JSON.stringify(counts)}; ${seen.size} states`);
    expect(counts.seenAgain).toBeGreaterThan(1_000);
    expect(Math.min(counts.done, counts.refused, counts.undone, counts.redone)).toBeGreaterThan(100);
  });
});
