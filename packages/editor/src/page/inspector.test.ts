// The inspector's typed numbers (inspector.ts, `fieldCommand`): each of the six fields of a shape and of the level's
// bounds gives its one command, a corner moving the box whole and a size moving its far side alone; a point or a comma
// before the decimals; a number equal to the level's gives no command; a text that is no number gives NOT_A_NUMBER;
// sums on the millimetre grid stay on it; and a number a rule refuses is refused by the history in that rule's own
// sentence, the level unchanged. A spawn's four rows (E3b, `spawnFieldCommand`): one coordinate of its point or its
// facing, NOT_DEGREES for a facing that is no number, a facing out of range refused with BAD_FACING; `rowsOf` and
// `typedCommand`, so a row hidden for the entry takes no number and a shown one gives its field's command.
import { readFileSync } from "node:fs";
import type { Bounds, Shape, Spawn } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import type { Command } from "../document/commands.ts";
import { openHistory } from "../document/history.ts";
import { saveLevel } from "../document/level.ts";
import { BAD_FACING, BEYOND_AIM, BOUNDS_OFF_GRID, CORNER_PER_METRE, metresOfMillimetres, OFF_GRID, onGrid, TOO_THIN } from "../document/rules.ts";
import { type Field, fieldCommand, NOT_A_NUMBER, NOT_DEGREES, rowsOf, type Shown, type SpawnField, spawnFieldCommand, typedCommand } from "./inspector.ts";

const SCENE = readFileSync(new URL("../../../../content/maps/test-scene.json", import.meta.url), "utf8");

/** The test scene's first box, and its first ramp. */
const BOX: Shape = { id: "street_house_a", max: [-5.9, 2.6, -3.6], min: [-12, 0, -8], type: "box" };
const RAMP: Shape = { id: "street_house_a_roof_north", max: [-5.9, 4.7, -5.8], min: [-12, 2.6, -8], rises_toward: "+z", type: "ramp" };
const BOUNDS: Bounds = { min: [-32, 0, -24], max: [80, 20, 24] };

/** The command a typed field gives, or a failed test. */
function commandOf(selected: Shape | Bounds, field: Field, text: string): Command | null {
  const typed = fieldCommand(selected, field, text);
  if (!typed.ok) throw new Error(typed.problem);
  return typed.command;
}

/** The shape a change command writes. */
const changedTo = (command: Command | null): unknown => (command?.kind === "change" ? command.value : command);

describe("a typed field of a shape gives one change, and a field of the bounds one bounds command", () => {
  test("the scene holds the shapes and bounds this file types into", () => {
    const opened = openHistory(SCENE);
    if (!opened.ok) throw new Error(opened.problem);
    expect(opened.history.level.shapes).toContainEqual(BOX);
    expect(opened.history.level.shapes).toContainEqual(RAMP);
    expect(opened.history.level.bounds).toEqual(BOUNDS);
  });

  test("x, z and bottom move the box whole, its size kept; width, length and height move the far side alone", () => {
    const cases: [Field, string, Shape][] = [
      ["x", "0", { ...BOX, min: [0, 0, -8], max: [6.1, 2.6, -3.6] }],
      ["z", "1.5", { ...BOX, min: [-12, 0, 1.5], max: [-5.9, 2.6, 5.9] }],
      ["bottom", "1", { ...BOX, min: [-12, 1, -8], max: [-5.9, 3.6, -3.6] }],
      ["width", "2", { ...BOX, max: [-10, 2.6, -3.6] }],
      ["length", "1.25", { ...BOX, max: [-5.9, 2.6, -6.75] }],
      ["height", "3", { ...BOX, max: [-5.9, 3, -3.6] }],
    ];
    for (const [field, text, shape] of cases) expect(fieldCommand(BOX, field, text), field).toEqual({ ok: true, command: { kind: "change", list: "shapes", id: BOX.id, value: shape } });
  });

  test("a ramp keeps its side and its id; the bounds give a bounds command with the same six fields", () => {
    expect(changedTo(commandOf(RAMP, "height", "1"))).toEqual({ ...RAMP, max: [-5.9, 3.6, -5.8] });
    expect(commandOf(BOUNDS, "width", "120")).toEqual({ kind: "bounds", value: { min: [-32, 0, -24], max: [88, 20, 24] } });
    expect(commandOf(BOUNDS, "x", "-40")).toEqual({ kind: "bounds", value: { min: [-40, 0, -24], max: [72, 20, 24] } });
    expect(commandOf(BOUNDS, "bottom", "2")).toEqual({ kind: "bounds", value: { min: [-32, 2, -24], max: [80, 22, 24] } });
  });

  test("a point or a comma before the decimals, a sign, spaces around; the level's own number gives no command", () => {
    expect(changedTo(commandOf(BOX, "width", "2,5"))).toEqual({ ...BOX, max: [-9.5, 2.6, -3.6] });
    expect(changedTo(commandOf(BOX, "x", " -.5 "))).toEqual({ ...BOX, min: [-0.5, 0, -8], max: [5.6, 2.6, -3.6] });
    expect(changedTo(commandOf(BOX, "x", "+3."))).toEqual({ ...BOX, min: [3, 0, -8], max: [9.1, 2.6, -3.6] });
    for (const [field, text] of [["x", "-12"], ["length", "4,4"], ["width", "6.100"], ["bottom", "-0"]] as const) expect(commandOf(BOX, field, text), `${field} ${text}`).toBeNull();
    expect(commandOf(BOUNDS, "height", "20")).toBeNull();
  });

  test("a text that is no number of metres gives NOT_A_NUMBER", () => {
    for (const text of ["", " ", "abc", "1e3", "0x10", "1,000.5", "1.2.3", "--1", "Infinity", "NaN", "2 m", "½"]) {
      expect(fieldCommand(BOX, "width", text), JSON.stringify(text)).toEqual({ ok: false, problem: NOT_A_NUMBER });
    }
  });

  test("a long paste that is no number is refused at once (SA-E4B-2): its digits read once, never tried in every split", () => {
    const started = performance.now();
    expect(fieldCommand(BOX, "width", `${"1".repeat(50_000)}x`)).toEqual({ ok: false, problem: NOT_A_NUMBER });
    expect(performance.now() - started).toBeLessThan(500);
  });

  test("sums on the millimetre grid stay on it, where the doubles' own sum would leave it", () => {
    expect(0.1 + 0.2).not.toBe(0.3);
    const tiny: Shape = { id: "tiny", min: [0.1, 0, 0], max: [0.2, 0.01, 0.01], type: "box" };
    expect(changedTo(commandOf(tiny, "width", "0.2"))).toEqual({ ...tiny, max: [0.3, 0.01, 0.01] });
    // A seeded walk of typed corners and sizes: every number written lies on the grid and is the decimal typed.
    // Park and Miller's generator: its products stay below 2 to the 53rd, so every draw is an exact whole number.
    let seed = 0x1e5;
    const draw = (): number => {
      seed = (seed * 48_271) % 2_147_483_647;
      return seed;
    };
    let shape: Shape = BOX;
    for (let step = 0; step < 2_000; step += 1) {
      const field = (["x", "z", "width", "length", "height", "bottom"] as const)[draw() % 6] ?? "x";
      const millimetres = (draw() % 40_000) - (field === "x" || field === "z" ? 20_000 : -10);
      const command = commandOf(shape, field, String(metresOfMillimetres(millimetres)));
      if (command === null) continue;
      const next = changedTo(command) as Shape;
      for (const value of [...next.min, ...next.max]) expect(onGrid(value, CORNER_PER_METRE), `${field} ${millimetres}: ${value}`).not.toBeNull();
      shape = next;
    }
  });
});

describe("a typed number a rule refuses is refused by the history in the rule's own sentence, the level unchanged", () => {
  test("off the grid, too thin, beyond the aim's reach, and the bounds off their whole centimetres", () => {
    const opened = openHistory(SCENE);
    if (!opened.ok) throw new Error(opened.problem);
    const { history } = opened;
    const before = saveLevel(history.level);
    const refused: [Shape | Bounds, Field, string, string][] = [
      [BOX, "width", "2.0005", OFF_GRID],
      [BOX, "height", "0.005", TOO_THIN],
      [BOUNDS, "height", "700", BEYOND_AIM],
      [BOUNDS, "width", "112.005", BOUNDS_OFF_GRID],
    ];
    for (const [selected, field, text, problem] of refused) {
      const command = commandOf(selected, field, text);
      if (command === null) throw new Error(`${field} ${text} gave no command`);
      expect(history.run(command), `${field} ${text}`).toEqual({ ok: false, problem });
    }
    expect(saveLevel(history.level)).toBe(before);
    expect(history.undoCount).toBe(0);
  });

  test("a number the rules take is one undo step, and undo gives the level back byte for byte", () => {
    const opened = openHistory(SCENE);
    if (!opened.ok) throw new Error(opened.problem);
    const { history } = opened;
    const before = saveLevel(history.level);
    const command = commandOf(BOX, "width", "7.25");
    if (command === null) throw new Error("no command");
    expect(history.run(command).ok).toBe(true);
    expect(history.level.shapes.find(({ id }) => id === BOX.id)?.max[0]).toBe(-4.75);
    expect(history.undoCount).toBe(1);
    history.undo();
    expect(saveLevel(history.level)).toBe(before);
  });
});

describe("a spawn's four rows: its point's x, z and bottom and its facing; a row hidden for the entry takes nothing", () => {
  /** The test scene's first spawn. */
  const SPAWN: Spawn = { id: "street_1", at: [-20, 0, -0.9], facing_deg: 90 };
  const spawnChange = (field: SpawnField, text: string): unknown => {
    const typed = spawnFieldCommand(SPAWN, field, text);
    if (!typed.ok) throw new Error(typed.problem);
    return changedTo(typed.command);
  };

  test("x and z move the point, its bottom kept; bottom sets its height; facing turns it; the same number gives none", () => {
    expect([spawnChange("x", "-18.5"), spawnChange("z", "2")]).toEqual([{ ...SPAWN, at: [-18.5, 0, -0.9] }, { ...SPAWN, at: [-20, 0, 2] }]);
    expect([spawnChange("bottom", "2,6"), spawnChange("facing", "45")]).toEqual([{ ...SPAWN, at: [-20, 2.6, -0.9] }, { ...SPAWN, facing_deg: 45 }]);
    expect([spawnChange("facing", "90"), spawnChange("x", "-20")]).toEqual([null, null]);
    expect([spawnFieldCommand(SPAWN, "facing", "abc"), spawnFieldCommand(SPAWN, "x", "abc")]).toEqual([
      { ok: false, problem: NOT_DEGREES },
      { ok: false, problem: NOT_A_NUMBER },
    ]);
  });

  test("rowsOf: six for a shape and for the bounds, four for a spawn; typedCommand: a hidden row none, a shown row its field's command", () => {
    const [shape, bounds, spawn]: [Shown, Shown, Shown] = [{ list: "shapes", entry: BOX }, { list: "bounds", entry: BOUNDS }, { list: "spawns", entry: SPAWN }];
    const six = ["x", "z", "width", "length", "height", "bottom"];
    expect([rowsOf(shape), rowsOf(bounds), rowsOf(spawn)]).toEqual([six, six, ["x", "z", "bottom", "facing"]]);
    const none = { ok: true, command: null };
    expect([typedCommand(shape, "facing", "45"), typedCommand(bounds, "facing", "45")]).toEqual([none, none]);
    for (const row of ["width", "length", "height"] as const) expect(typedCommand(spawn, row, "4"), row).toEqual(none);
    expect(typedCommand(shape, "width", "7.25")).toEqual(fieldCommand(BOX, "width", "7.25"));
    expect(typedCommand(bounds, "height", "30")).toEqual(fieldCommand(BOUNDS, "height", "30"));
    expect(typedCommand(spawn, "facing", "45")).toEqual(spawnFieldCommand(SPAWN, "facing", "45"));
    // A spawn's x, z and bottom go to its own field's command too (TE-E3B-2).
    for (const row of ["x", "z", "bottom"] as const) expect(typedCommand(spawn, row, "2"), row).toEqual(spawnFieldCommand(SPAWN, row, "2"));
  });

  test("a facing of 360 or -90 is refused by the history with BAD_FACING, the level unchanged", () => {
    const opened = openHistory(SCENE);
    if (!opened.ok) throw new Error(opened.problem);
    const { history } = opened;
    expect(history.level.spawns).toContainEqual(SPAWN);
    const before = saveLevel(history.level);
    for (const text of ["360", "-90"]) {
      const typed = spawnFieldCommand(SPAWN, "facing", text);
      if (!typed.ok || typed.command === null) throw new Error(`facing ${text} gave no command`);
      expect(history.run(typed.command), text).toEqual({ ok: false, problem: BAD_FACING });
    }
    expect(saveLevel(history.level)).toBe(before);
    expect(history.undoCount).toBe(0);
  });
});
