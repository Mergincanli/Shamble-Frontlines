// The hand-over script on made-up values (no value of the game rests on these): what it writes, what its check finds,
// and every file it refuses to read or write. Then the repository's own files (from 4b's step 8): his saved Export,
// the manifest beside it, the table, and the movement table they give.
import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import {
  CAMERA_GROUPS, CAMERA_HEADER, CAMERA_HIS_WORD, CAMERA_LEFT_OUT, CAMERA_NOT_CHECKED, CAMERA_SANDBOX_ROWS, CAMERA_WORDS, cameraFills, cameraPresets, cameraText, checkProblems, compareOld,
  contentText, EXPORT_SHA256, HEADER, MAX_READ_BYTES, MOVEMENT, MOVEMENT_HIS_WORD, PATHS, PRESET_SIGHTS, presetId, presetTurn, readPlain, readRows, readSource, RIFLE, run as tool, tableMarkdown, WEAPON, WEAPON_HEADER, WEAPON_HIS_WORD,
  WEAPON_LATER, WEAPONS, weaponFills, weaponProblems, withFields, withPresets, writePlain,
} from "./testlines.mjs";

const sha256 = (text) => createHash("sha256").update(text).digest("hex");
/** A made-up Export in the sandbox's own shape: two groups, a yes/no, a rounded number and an old-game list. */
const EXPORT = {
  format: "testlines-export",
  format_version: 1,
  warnings: [],
  values: {
    simulation: { step_rate_hz: 30 },
    movement: { walk_speed_m_per_s: 5.25, sprint_multiplier: 1.5, body_radius_m: 0.1 + 0.2 },
    stamina: { stamina_on: true, refill_time_from_empty_s: 4 },
  },
  old_game_terms: { "T.moveSpeed": 5.25, "T.gravity": 24, "T.pitch (deg)": 41.3, "UNIT_TYPES.conscript.sprintMult": 1.5, "WEAPONS.smg.recoil": 0, "T.gone": 1 },
};
const TABLE = {
  format: "shamble-testlines-table",
  version: 1,
  rows: [
    { export: "stamina.stamina_on", must_be: true, what: "the game has stamina on" },
    { export: "movement.walk_speed_m_per_s", field: "walk_speed_m_per_s", unit: "m/s", old_game: "T.moveSpeed", what: "walking speed" },
    { export: "movement.sprint_multiplier", field: "sprint_multiplier", unit: "times", what: "sprint speed as a share of walking" },
    { export: "movement.body_radius_m", field: "body_radius_m", unit: "m", what: "his body against walls" },
    { export: "stamina.refill_time_from_empty_s", field: "stamina_refill_time_s", unit: "s", what: "time to refill" },
  ],
};
const CONTENT = `{
  "body_radius_m": 0.30000000000000004,
  "format": "shamble-movement",
  "id": "soldier",
  "sprint_multiplier": 1.5,
  "stamina_refill_time_s": 4,
  "version": 7,
  "walk_speed_m_per_s": 5.25
}
`;
const rows = (change) => ({ ...TABLE, rows: change(structuredClone(TABLE.rows)) });
const fills = () => readRows(EXPORT, TABLE).fills;
/** A hand-over with no gun: the made-up Export above holds no gun's group, and its tests are the movement table's. */
const NO_GUN = [];
/** One mode on a made-up tree, whose movement table holds no number but the table's rows; with no tree, the tool as it is. */
const run = (mode, ...tree) => (tree.length === 0 ? tool(mode) : tool(mode, tree[0], tree[1], tree[2], tree[3], tree[4], {}));

describe("the hand-over's rules", () => {
  test("the content file is the header and one member per row, sorted, in the game writer's form", () => {
    expect(readRows(EXPORT, TABLE).problems).toEqual([]);
    expect(fills().map(({ field }) => field)).toEqual(["walk_speed_m_per_s", "sprint_multiplier", "body_radius_m", "stamina_refill_time_s"]);
    expect(contentText(fills())).toBe(CONTENT);
    expect(checkProblems(EXPORT, TABLE, CONTENT)).toEqual([]);
    expect(HEADER).toEqual({ format: "shamble-movement", id: "soldier", version: 7 });
  });

  // The converter writes the movement kind's newest version, the one the loader's typed read takes (the advisor
  // agent's VERSION-RULE ruling, 2026-11-28): its HEADER is tied to movement.rs's own VERSION and FORMAT.
  test("the header's format and version are the movement kind's own in the loader's source", () => {
    const source = readFileSync(path.join(import.meta.dirname, "../../../crates/content/src/movement.rs"), "utf8");
    expect(/^pub const FORMAT: &str = "([^"]+)";$/m.exec(source)?.[1]).toBe(HEADER.format);
    expect(Number(/^pub const VERSION: u32 = (\d+);$/m.exec(source)?.[1])).toBe(HEADER.version);
  });

  test("a row with no place in his Export fills its field with its own value and names its place in his sandbox", () => {
    const sandboxRow = { field: "foot_radius_m", value: 0.15, sandbox: "src/movement.ts:59-60", unit: "m", what: "his foot" };
    const table = rows((list) => [...list, sandboxRow]);
    const { fills: made, problems } = readRows(EXPORT, table);
    expect(problems).toEqual([]);
    expect(made.at(-1)).toEqual({ field: "foot_radius_m", place: null, sandbox: "src/movement.ts:59-60", value: 0.15 });
    const text = contentText(made);
    expect(JSON.parse(text).foot_radius_m).toBe(0.15);
    expect(checkProblems(EXPORT, table, text)).toEqual([]);
    expect(checkProblems(EXPORT, table, text.replace('"foot_radius_m": 0.15', '"foot_radius_m": 0.2'))).toEqual([
      `${PATHS.target}: foot_radius_m is 0.2, and his sandbox has 0.15 (src/movement.ts:59-60)`,
    ]);
    expect(checkProblems(EXPORT, table, text.replace('  "foot_radius_m": 0.15,\n', ""))).toEqual([`${PATHS.target} has no foot_radius_m (his sandbox's src/movement.ts:59-60)`]);
    expect(tableMarkdown(EXPORT, table).split("\n").at(-1)).toBe("| his sandbox: src/movement.ts:59-60 | m |  | his foot | `foot_radius_m` | 0.15 |");
  });

  test("a sandbox row without its value, its place or its field, and an Export row with a value of its own, are refused", () => {
    const refused = (row, why) => {
      const { problems } = readRows(EXPORT, rows((list) => [...list, row]));
      expect(problems, JSON.stringify(row)).toHaveLength(1);
      expect(problems[0], JSON.stringify(row)).toContain(why);
    };
    const sandboxRule = "a row with no place in his Export fills a field with its own value and names its place in his sandbox";
    refused({ field: "foot_radius_m", value: 0.15 }, sandboxRule);
    refused({ field: "foot_radius_m", value: 0.15, sandbox: "  " }, sandboxRule);
    refused({ field: "foot_radius_m", value: 0.15, sandbox: 7 }, sandboxRule);
    refused({ value: 0.15, sandbox: "src/movement.ts:59" }, sandboxRule);
    refused({ must_be: 0.15, sandbox: "src/movement.ts:59" }, sandboxRule);
    refused({ field: "foot_radius_m", sandbox: "src/movement.ts:59" }, "it has no value");
    refused({ field: "foot_radius_m", value: "0.15", sandbox: "src/movement.ts:59" }, '"0.15" is not a number a content file can hold');
    refused({ field: "foot_radius_m", value: Number.NaN, sandbox: "src/movement.ts:59" }, "is not a number a content file can hold");
    refused({ field: "walk_speed_m_per_s", value: 6, sandbox: "src/movement.ts:1" }, "the field walk_speed_m_per_s is filled twice");
    const exportRule = "a row with a place in his Export takes its value from there, with no value or sandbox line of its own";
    refused({ export: "movement.walk_speed_m_per_s", field: "speed", value: 6 }, exportRule);
    refused({ export: "movement.walk_speed_m_per_s", field: "speed", sandbox: "src/movement.ts:1" }, exportRule);
  });

  test("his Export's measured block is read by a measured. place, and by none while the values hold a group of that name", () => {
    const exp = { ...structuredClone(EXPORT), measured: { soldier_height_m: 1.8 } };
    const table = rows((list) => [...list, { export: "measured.soldier_height_m", field: "body_height_m", unit: "m", what: "his height" }]);
    const { fills: made, problems } = readRows(exp, table);
    expect(problems).toEqual([]);
    expect(made.at(-1)).toEqual({ field: "body_height_m", place: "measured.soldier_height_m", sandbox: null, value: 1.8 });
    const text = contentText(made);
    expect(checkProblems(exp, table, text.replace('"body_height_m": 1.8', '"body_height_m": 1.9'))).toEqual([
      `${PATHS.target}: body_height_m is 1.9, and his Export has 1.8 (measured.soldier_height_m)`,
    ]);
    expect(readRows(EXPORT, table).problems).toEqual(['row 6 ("measured.soldier_height_m"): his Export has no such value']);
    const clash = { ...exp, values: { ...exp.values, measured: { soldier_height_m: 1.7 } } };
    expect(readRows(clash, table).problems).toEqual(['row 6 ("measured.soldier_height_m"): his Export has no such value']);
  });

  // His Export keeps two guns' heights among the numbers of its code, the soldier's and the Hornet's, under one name
  // in two groups: a place there names its group, so a row reads the one it says and never the other.
  test("his Export's constants block is read by a constants.<group>.<name> place, each group its own, and by none while the values hold a group of that name", () => {
    const exp = { ...structuredClone(EXPORT), constants: { shot_geometry: { gun_height_m: 1.36 }, hornet: { gun_height_m: 1.25 } } };
    const row = (place) => ({ export: place, field: "gun_height_m", unit: "m", what: "his gun's height" });
    const table = rows((list) => [...list, row("constants.shot_geometry.gun_height_m")]);
    const { fills: made, problems } = readRows(exp, table);
    expect(problems).toEqual([]);
    expect(made.at(-1)).toEqual({ field: "gun_height_m", place: "constants.shot_geometry.gun_height_m", sandbox: null, value: 1.36 });
    expect(readRows(exp, rows((list) => [...list, row("constants.hornet.gun_height_m")])).fills.at(-1)?.value).toBe(1.25);
    const text = contentText(made);
    expect(checkProblems(exp, table, text)).toEqual([]);
    // The check names the place as the row does, with no `values.` before it.
    expect(checkProblems(exp, table, text.replace('"gun_height_m": 1.36', '"gun_height_m": 1.25'))).toEqual([
      `${PATHS.target}: gun_height_m is 1.25, and his Export has 1.36 (constants.shot_geometry.gun_height_m)`,
    ]);
    expect(tableMarkdown(exp, table).split("\n").at(-1)).toBe("| `constants.shot_geometry.gun_height_m` | m |  | his gun's height | `gun_height_m` | 1.36 |");
    // A place with a step too few or too many, a group or a name the block lacks, an inherited name: no value.
    const none = (place, said = place) => expect(readRows(exp, rows((list) => [...list, row(place)])).problems, place).toEqual([`row 6 (${JSON.stringify(said)}): his Export has no such value`]);
    for (const place of ["constants.gun_height_m", "constants.shot_geometry", "constants.shot_geometry.gun_height_m.x", "constants.smg.gun_height_m", "constants.shot_geometry.toString", "constants.__proto__.gun_height_m"]) none(place);
    // An Export without the block, and one whose values hold a group named as the block is: no place there is read.
    expect(readRows(EXPORT, table).problems).toEqual(['row 6 ("constants.shot_geometry.gun_height_m"): his Export has no such value']);
    const clash = { ...exp, values: { ...exp.values, constants: { shot_geometry: { gun_height_m: 1.3 } } } };
    expect(readRows(clash, table).problems).toEqual(['row 6 ("constants.shot_geometry.gun_height_m"): his Export has no such value']);
    // A two-step place still reads the values alone: the values' own group of that name, never the block's.
    const both = { ...exp, values: { ...exp.values, hornet: { gun_height_m: 9 } } };
    expect(readRows(both, rows((list) => [...list, row("hornet.gun_height_m")])).fills.at(-1)?.value).toBe(9);
    expect(readRows(exp, rows((list) => [...list, row("hornet.gun_height_m")])).problems).toEqual(['row 6 ("hornet.gun_height_m"): his Export has no such value']);
  });

  test("the check finds a value one step of a double away, a field nobody fills, a field that is gone, and a form that differs", () => {
    const off = CONTENT.replace("0.30000000000000004", "0.3");
    expect(checkProblems(EXPORT, TABLE, off)).toEqual([`${PATHS.target}: body_radius_m is 0.3, and his Export has 0.30000000000000004 (values.movement.body_radius_m)`]);
    expect(checkProblems(EXPORT, TABLE, CONTENT.replace('"sprint_multiplier": 1.5', '"sprint_multiplier": 1.501'))).toEqual([
      `${PATHS.target}: sprint_multiplier is 1.501, and his Export has 1.5 (values.movement.sprint_multiplier)`,
    ]);
    expect(checkProblems(EXPORT, TABLE, CONTENT.replace('  "sprint_multiplier": 1.5,\n', '  "jump_height_m": 2,\n'))).toEqual([
      `${PATHS.target} has no sprint_multiplier (his Export's values.movement.sprint_multiplier)`,
      `${PATHS.target}: no row of the table fills jump_height_m`,
    ]);
    expect(checkProblems(EXPORT, TABLE, CONTENT.replace('"id": "soldier"', '"id": "medic"'))).toEqual([`${PATHS.target}: id is "medic", not "soldier"`]);
    // The same values in another form: a zero spelled -0 is another number; spacing and order are another text.
    const zero = { ...EXPORT, values: { ...EXPORT.values, stamina: { stamina_on: true, refill_time_from_empty_s: 0 } } };
    expect(checkProblems(zero, TABLE, CONTENT.replace('"stamina_refill_time_s": 4', '"stamina_refill_time_s": -0'))).toEqual([
      `${PATHS.target}: stamina_refill_time_s is -0, and his Export has 0 (values.stamina.refill_time_from_empty_s)`,
    ]);
    for (const form of [CONTENT.trimEnd(), CONTENT.replaceAll("\n", "\r\n"), CONTENT.replace("5.25", "5.250"), JSON.stringify(JSON.parse(CONTENT))]) {
      expect(checkProblems(EXPORT, TABLE, form)).toEqual([`${PATHS.target} holds his values and is not the text \`write\` gives (its form differs)`]);
    }
    expect(checkProblems(EXPORT, TABLE, "not json")[0]).toContain("is not JSON");
    expect(checkProblems(EXPORT, TABLE, "[]\n")).toEqual([`${PATHS.target} is not an object`]);
  });

  test("a row is refused for anything but a field's name and a finite number of his Export", () => {
    const refused = (change, why) => {
      const { fills: made, problems } = readRows(EXPORT, rows(change));
      expect(problems).toHaveLength(1);
      expect(problems[0]).toContain(why);
      return made;
    };
    // A row that names a file instead of a field: no row can send a write anywhere.
    for (const field of ["../.claude/settings.json", "/etc/passwd", "content/source/x.json", "soldier.json", "", "Walk", "__proto__", "format", "id", "version", 7]) {
      refused((list) => [...list.slice(0, 4), { ...list[4], field }], `${JSON.stringify(field)} is not a field's name`);
    }
    refused((list) => [...list, { export: "movement.walk_speed_m_per_s", field: "speed", file: "../x" }], "a row holds export, field, must_be, old_game, sandbox, unit, value, what and nothing else, not file");
    refused((list) => [...list, "movement.walk_speed_m_per_s"], "not an object");
    // A place his Export does not have, in each way a place can be missing.
    for (const place of ["movement.jump_m", "weapons.walk_speed_m_per_s", "movement", "movement.walk_speed_m_per_s.x", "__proto__.constructor", "toString.name", 5]) {
      refused((list) => [...list, { export: place, field: "extra" }], "his Export has no such value");
    }
    // A yes/no, a text, a number no file can hold; a field filled twice; a row that does both or neither.
    refused((list) => [...list, { export: "stamina.stamina_on", field: "stamina_on" }], "true is not a number a content file can hold");
    refused((list) => [...list, { export: "movement.walk_speed_m_per_s", field: "walk_speed_m_per_s" }], "the field walk_speed_m_per_s is filled twice");
    refused((list) => [...list, { export: "movement.walk_speed_m_per_s" }], "a row fills a field or holds the Export to a value, one of the two");
    refused((list) => [...list, { export: "movement.walk_speed_m_per_s", field: "speed", must_be: 5.25 }], "one of the two");
    const exp = structuredClone(EXPORT);
    exp.values.movement.walk_speed_m_per_s = "auto";
    expect(readRows(exp, TABLE).problems).toEqual(['row 2 ("movement.walk_speed_m_per_s"): "auto" is not a number a content file can hold']);
    // A value the game is built for, and his Export has another.
    exp.values.movement.walk_speed_m_per_s = 5.25;
    exp.values.stamina.stamina_on = false;
    expect(readRows(exp, TABLE).problems).toEqual(['row 1 ("stamina.stamina_on"): his Export has false, and the game is built for true']);
    // A refused table stops the check before any content is read.
    expect(checkProblems(exp, TABLE, "not json")).toEqual(readRows(exp, TABLE).problems);
  });

  test("the Export is the pinned one, the manifest's, a Testlines Export at 30 steps with no warning", () => {
    const exportText = JSON.stringify(EXPORT);
    const source = (change = {}) => ({ exportText, manifestText: `file: x\nsha256: ${sha256(exportText)}\n`, tableText: JSON.stringify(TABLE), ...change });
    expect(readSource(source(), sha256(exportText))).toEqual({ exp: EXPORT, table: TABLE });
    expect(() => readSource(source())).toThrow(`the saved Export has sha256 ${sha256(exportText)}, and this script hands over ${EXPORT_SHA256}`);
    expect(() => readSource(source({ manifestText: `sha256: ${EXPORT_SHA256}\n` }), sha256(exportText))).toThrow("the manifest beside the Export does not name the Export's sha256");
    const other = (change) => {
      const text = JSON.stringify(change(structuredClone(EXPORT)));
      return () => readSource(source({ exportText: text, manifestText: `sha256: ${sha256(text)}\n` }), sha256(text));
    };
    expect(other((exp) => ({ ...exp, format: "something-else" }))).toThrow("not a Testlines Export of version 1");
    expect(other((exp) => ({ ...exp, format_version: 2 }))).toThrow("not a Testlines Export of version 1");
    expect(other((exp) => ({ ...exp, values: { ...exp.values, simulation: { step_rate_hz: 60 } } }))).toThrow("made at 60 steps a second, and the game runs at 30");
    expect(other((exp) => ({ ...exp, warnings: ["The step rate is 60 steps a second: the game runs at 30."] }))).toThrow("carries a warning of its own");
    expect(other((exp) => ({ ...exp, warnings: undefined }))).toThrow("carries a warning of its own");
    for (const table of [{ ...TABLE, format: "x" }, { ...TABLE, version: 2 }, { ...TABLE, rows: {} }, []]) {
      expect(() => readSource(source({ tableText: JSON.stringify(table) }), sha256(exportText))).toThrow("the table is not a shamble-testlines-table of version 1 with rows");
    }
    expect(EXPORT_SHA256).toMatch(/^[0-9a-f]{64}$/);
  });

  test("the comparison with the old game's tables sorts every name: equal, different, without a counterpart", () => {
    const legacy = { tables: { T: { values: { moveSpeed: 5.25, gravity: 24.0004, pitch: 0.72 } }, UNIT_TYPES: { values: [{ id: "conscript", sprintMult: 1.214 }] }, WEAPONS: { values: [{ id: "smg", recoil: 0.3 }] } } };
    expect(compareOld(EXPORT, legacy)).toEqual({
      // 24.0004 rounds to 24 at three decimals: equal. An Export value of 0 is not equal to an old 0.3.
      equal: ["T.moveSpeed = 5.25", "T.gravity = 24"],
      different: ["T.pitch (deg): the old game 0.72 rad = 41.253 deg; his Export 41.3", "UNIT_TYPES.conscript.sprintMult: the old game 1.214; his Export 1.5", "WEAPONS.smg.recoil: the old game 0.3; his Export 0"],
      noCounterpart: ["T.gone = 1"],
    });
    expect(compareOld({}, legacy)).toEqual({ equal: [], different: [], noCounterpart: [] });
  });

  test("the table people read is printed from the rows and the Export's own values", () => {
    expect(tableMarkdown(EXPORT, TABLE).split("\n")).toEqual([
      "| His Export (`values.`..., `measured.`... or `constants.`...), or his sandbox | Unit | The old game's name | What it is | In `movement/soldier.json`, or the file named | His value |",
      "|---|---|---|---|---|---|",
      "| `stamina.stamina_on` |  |  | the game has stamina on | must be true | true |",
      "| `movement.walk_speed_m_per_s` | m/s | T.moveSpeed | walking speed | `walk_speed_m_per_s` | 5.25 |",
      "| `movement.sprint_multiplier` | times |  | sprint speed as a share of walking | `sprint_multiplier` | 1.5 |",
      "| `movement.body_radius_m` | m |  | his body against walls | `body_radius_m` | 0.30000000000000004 |",
      "| `stamina.refill_time_from_empty_s` | s |  | time to refill | `stamina_refill_time_s` | 4 |",
    ]);
  });
});

describe("the hand-over's files", () => {
  let base;
  const exportText = `${JSON.stringify(EXPORT, null, 2)}\n`;
  const pinned = sha256(exportText);
  /** A scratch repository: the three source files, the old game's tables, and the content folders. */
  const tree = (name) => {
    const folder = path.join(base, name);
    for (const sub of ["content/source", "content/movement", "docs", "outside"]) mkdirSync(path.join(folder, sub), { recursive: true });
    writeFileSync(path.join(folder, PATHS.export), exportText);
    writeFileSync(path.join(folder, PATHS.manifest), `file: ${PATHS.export}\nsha256: ${pinned}\n`);
    writeFileSync(path.join(folder, PATHS.table), JSON.stringify(TABLE));
    writeFileSync(path.join(folder, PATHS.legacy), JSON.stringify({ tables: { T: { values: { moveSpeed: 5.25 } } } }));
    return folder;
  };
  /** Every entry under a folder with its type, size, time of change and bytes: what "nothing written" means. */
  const snapshot = (folder) =>
    readdirSync(folder, { recursive: true }).sort().map((name) => {
      const info = lstatSync(path.join(folder, name));
      return [name, info.isFile(), info.isDirectory(), info.isSymbolicLink(), info.size, info.mtimeMs, info.isFile() ? readFileSync(path.join(folder, name), "hex") : ""].join(" ");
    });
  beforeAll(() => {
    base = mkdtempSync(path.join(tmpdir(), "shamble-testlines-"));
  });
  afterAll(() => rmSync(base, { recursive: true, force: true }));

  test("write, then the check: the file holds his values; a second write gives the same bytes", () => {
    const folder = tree("clean");
    expect(() => run("--check", folder, PATHS, pinned)).toThrow("ENOENT");
    expect(run("write", folder, PATHS, pinned)).toBe(`${PATHS.target}: 4 values, 4 from his Export (sha256 ${pinned.slice(0, 8)}...) and 0 from his sandbox, written`);
    expect(readFileSync(path.join(folder, PATHS.target), "utf8")).toBe(CONTENT);
    expect(readdirSync(path.join(folder, "content/movement"))).toEqual(["soldier.json"]);
    expect(run("--check", folder, PATHS, pinned, undefined, NO_GUN)).toBe(`${PATHS.target}: 4 values, 4 from his Export (sha256 ${pinned.slice(0, 8)}...) and 0 from his sandbox, each as the table and his word name it\n${CAMERA_NOT_CHECKED()}`);
    // The hand-over as the game runs it holds the gun's file too: an Export without the gun's group is refused by name.
    expect(() => run("--check", folder, PATHS, pinned)).toThrow(`his Export has no group ${WEAPON.group}`);
    run("write", folder, PATHS, pinned);
    expect(readFileSync(path.join(folder, PATHS.target), "utf8")).toBe(CONTENT);
  });

  // The slope limit has no place in his Export or his sandbox: his word is its one source (SLOPE-WHERE (b)).
  test("a number of his word alone is written beside the table's rows and held to his word, and no row may fill its field too", () => {
    const folder = tree("his-word");
    const go = (mode, moves = MOVEMENT_HIS_WORD) => tool(mode, folder, PATHS, pinned, undefined, NO_GUN, { hisWord: moves });
    const said = `5 values, 4 from his Export (sha256 ${pinned.slice(0, 8)}...) and 0 from his sandbox, and 1 by his word alone`;
    expect(MOVEMENT_HIS_WORD).toEqual([{ field: "slope_limit_deg", value: 45, word: "his answers of 2026-11-29, item 6 (SLOPE-WHERE)" }]);
    expect(go("write")).toBe(`${PATHS.target}: ${said}, written`);
    const text = readFileSync(path.join(folder, PATHS.target), "utf8");
    expect(text).toBe(CONTENT.replace('  "sprint_multiplier"', '  "slope_limit_deg": 45,\n  "sprint_multiplier"'));
    expect(go("--check")).toContain(`${said}, each as the table and his word name it`);
    writeFileSync(path.join(folder, PATHS.target), text.replace('"slope_limit_deg": 45', '"slope_limit_deg": 46'));
    expect(() => go("--check")).toThrow("slope_limit_deg is 46, and his word has 45 (his answers of 2026-11-29, item 6 (SLOPE-WHERE))");
    const twice = [{ ...MOVEMENT_HIS_WORD[0], field: "sprint_multiplier" }];
    for (const mode of ["write", "--check"]) expect(() => go(mode, twice)).toThrow("his word's sprint_multiplier: the field is filled twice");
  });

  // What a hit on each part does to the damage is the old game's own number, read from its table and never typed; where
  // the head begins and the legs end is nobody's number yet, and is said to be a default.
  test("a number of the old game's table and a default are written beside the rows, each held to its own source", () => {
    const folder = tree("old-table");
    const go = (mode, moves = { old: { head_damage_multiplier: "headMult" }, defaults: [{ field: "hit_legs_to_m", value: 0.5, word: "made up" }] }) => tool(mode, folder, PATHS, pinned, undefined, NO_GUN, moves);
    const old = (values) => writeFileSync(path.join(folder, PATHS.legacy), JSON.stringify({ tables: { T: { values } } }));
    old({ moveSpeed: 5.25, headMult: 3.5 });
    const said = `6 values, 4 from his Export (sha256 ${pinned.slice(0, 8)}...) and 0 from his sandbox, and 1 from the old game's table, and 1 a default for his veto`;
    expect(go("write")).toBe(`${PATHS.target}: ${said}, written`);
    const text = readFileSync(path.join(folder, PATHS.target), "utf8");
    expect(JSON.parse(text)).toMatchObject({ head_damage_multiplier: 3.5, hit_legs_to_m: 0.5 });
    expect(go("--check")).toContain(said);
    // The old table moved, or the file: either is found, by the old name.
    old({ moveSpeed: 5.25, headMult: 3 });
    expect(() => go("--check")).toThrow("head_damage_multiplier is 3.5, and the old game has 3 (T.headMult)");
    old({ moveSpeed: 5.25, headMult: 3.5 });
    writeFileSync(path.join(folder, PATHS.target), text.replace('"hit_legs_to_m": 0.5', '"hit_legs_to_m": 0.6'));
    expect(() => go("--check")).toThrow("hit_legs_to_m is 0.6, and the default has 0.5 (made up)");
    old({ moveSpeed: 5.25 });
    for (const mode of ["write", "--check"]) expect(() => go(mode)).toThrow("the old game's T.headMult is undefined, no number for head_damage_multiplier");
    old({ moveSpeed: 5.25, headMult: 3.5 });
    expect(() => go("write", { old: { sprint_multiplier: "headMult" } })).toThrow("the old game's sprint_multiplier: the field is filled twice");
  });

  test("the parts' multipliers are the old game's T.headMult, T.bodyMult and T.legMult, and the two heights defaults", () => {
    expect(MOVEMENT.hisWord).toBe(MOVEMENT_HIS_WORD);
    expect(MOVEMENT.old).toEqual({ head_damage_multiplier: "headMult", body_damage_multiplier: "bodyMult", legs_damage_multiplier: "legMult" });
    expect(MOVEMENT.defaults.map(({ field, value }) => [field, value])).toEqual([["hit_head_from_m", 1.6], ["hit_legs_to_m", 0.45]]);
    const game = JSON.parse(readFileSync(path.join(import.meta.dirname, "../../..", PATHS.target), "utf8"));
    expect([game.head_damage_multiplier, game.body_damage_multiplier, game.legs_damage_multiplier]).toEqual([2.6, 1, 0.65]);
  });

  test("the check, the comparison and the table write nothing, and the check names what differs", () => {
    const folder = tree("readers");
    run("write", folder, PATHS, pinned);
    const before = snapshot(folder);
    expect(run("compare-old", folder, PATHS, pinned)).toContain("EQUAL (1)\nT.moveSpeed = 5.25");
    expect(run("table", folder, PATHS, pinned)).toContain("| `movement.walk_speed_m_per_s` | m/s | T.moveSpeed | walking speed | `walk_speed_m_per_s` | 5.25 |");
    run("--check", folder, PATHS, pinned, undefined, NO_GUN);
    // One value changed in the third decimal; one byte changed in the saved Export.
    writeFileSync(path.join(folder, PATHS.target), CONTENT.replace("5.25", "5.251"));
    expect(() => run("--check", folder, PATHS, pinned, undefined, NO_GUN)).toThrow("walk_speed_m_per_s is 5.251, and his Export has 5.25");
    writeFileSync(path.join(folder, PATHS.target), CONTENT);
    writeFileSync(path.join(folder, PATHS.export), exportText.replace("5.25", "5.26"));
    for (const mode of ["--check", "write", "write-weapon", "write-camera", "compare-old", "table"]) expect(() => run(mode, folder, PATHS, pinned)).toThrow("the saved Export has sha256");
    writeFileSync(path.join(folder, PATHS.export), exportText);
    for (const mode of ["", "save", "--write", "check"]) {
      expect(() => run(mode, folder, PATHS, pinned)).toThrow("usage: testlines.mjs --check | write | write-weapon | write-camera | write-camera-presets | write-camera-fields | compare-old | table");
    }
    expect(snapshot(folder).map((line) => line.replace(/ \d+(\.\d+)? (?=[0-9a-f]*$)/, " "))).toEqual(before.map((line) => line.replace(/ \d+(\.\d+)? (?=[0-9a-f]*$)/, " ")));
  });

  test("a refused table writes nothing, wherever its rows point", () => {
    const folder = tree("table");
    run("write", folder, PATHS, pinned);
    const before = snapshot(folder);
    for (const field of ["../.claude/settings.json", path.join(folder, "outside/x.json"), "content/source/x.json"]) {
      writeFileSync(path.join(folder, PATHS.table), JSON.stringify(rows((list) => [...list, { export: "movement.sprint_multiplier", field }])));
      expect(() => run("write", folder, PATHS, pinned)).toThrow("is not a field's name");
      expect(() => run("--check", folder, PATHS, pinned)).toThrow("is not a field's name");
    }
    writeFileSync(path.join(folder, PATHS.table), JSON.stringify(TABLE));
    expect(readdirSync(path.join(folder, "outside"))).toEqual([]);
    expect(existsSync(path.join(folder, "content/source/x.json"))).toBe(false);
    expect(readFileSync(path.join(folder, PATHS.target), "utf8")).toBe(CONTENT);
    expect(snapshot(folder).filter((line) => !line.startsWith(PATHS.table))).toEqual(before.filter((line) => !line.startsWith(PATHS.table)));
  });

  test("no file is read or written through a link, and no read is larger than its cap", () => {
    const folder = tree("links");
    const secret = path.join(folder, "outside/secret.json");
    writeFileSync(secret, exportText);
    // The Export, the manifest and the table as links to real files: each is refused before it is read.
    for (const name of ["export", "manifest", "table"]) {
      const file = path.join(folder, PATHS[name]);
      const kept = readFileSync(file);
      rmSync(file);
      symlinkSync(name === "export" ? secret : path.join(folder, PATHS.legacy), file);
      expect(() => run("write", folder, PATHS, pinned)).toThrow(`${file} is a link or not a plain file: it is not read`);
      rmSync(file);
      writeFileSync(file, kept);
    }
    // The target as a link, and its folder as a link: nothing is written through either.
    const target = path.join(folder, PATHS.target);
    symlinkSync(secret, target);
    expect(() => run("write", folder, PATHS, pinned)).toThrow(`${target} is a link or not a plain file: nothing is written`);
    expect(() => run("--check", folder, PATHS, pinned)).toThrow(`${target} is a link or not a plain file: it is not read`);
    rmSync(target);
    rmSync(path.join(folder, "content/movement"), { recursive: true });
    symlinkSync(path.join(folder, "outside"), path.join(folder, "content/movement"));
    expect(() => run("write", folder, PATHS, pinned)).toThrow("is a link or not a plain folder: nothing is written");
    expect(readdirSync(path.join(folder, "outside"))).toEqual(["secret.json"]);
    expect(readFileSync(secret, "utf8")).toBe(exportText);
    // A leftover of an earlier write stands in the new file's place: refused, not written through.
    rmSync(path.join(folder, "content/movement"));
    mkdirSync(path.join(folder, "content/movement"));
    symlinkSync(secret, path.join(folder, "content/movement/.soldier.json.new"));
    expect(() => writePlain(target, "x")).toThrow("EEXIST");
    expect(readFileSync(secret, "utf8")).toBe(exportText);
    // A link higher up, the content folder itself (security-auditor's round of 2026-11-27): nothing is read through
    // it and nothing written, though every folder and file below it is plain.
    const real = path.join(folder, "outside/content");
    renameSync(path.join(folder, "content"), real);
    symlinkSync(real, path.join(folder, "content"));
    expect(() => run("--check", folder, PATHS, pinned)).toThrow(`${path.join(folder, "content")} is a link or not a plain folder: it is not read`);
    expect(() => writePlain(target, "x", folder)).toThrow(`${path.join(folder, "content")} is a link or not a plain folder: nothing is written`);
    // And a file that lies outside the folder the reads start from is not read at all.
    expect(() => readPlain(secret, path.join(folder, "content/movement"))).toThrow("is not under");
    rmSync(path.join(folder, "content"));
    renameSync(real, path.join(folder, "content"));
    expect(readFileSync(secret, "utf8")).toBe(exportText);
    // The cap: a file of exactly the cap is read; one byte more is refused.
    const large = path.join(folder, "outside/large.txt");
    writeFileSync(large, "x".repeat(MAX_READ_BYTES));
    expect(readPlain(large)).toHaveLength(MAX_READ_BYTES);
    writeFileSync(large, "x".repeat(MAX_READ_BYTES + 1));
    expect(() => readPlain(large)).toThrow(`is larger than the ${MAX_READ_BYTES} bytes a read takes`);
    expect(statSync(large).size).toBe(MAX_READ_BYTES + 1);
    // A path that climbs out through a link (`lnk/..`) is read as it reads: the folders checked are the file's.
    mkdirSync(path.join(folder, "outside/deep"));
    mkdirSync(path.join(folder, "outside/movement"));
    writeFileSync(path.join(folder, "outside/movement/inside.json"), "OUTSIDE");
    writeFileSync(path.join(folder, "content/movement/inside.json"), "INSIDE");
    symlinkSync(path.join(folder, "outside/deep"), path.join(folder, "content/lnk"));
    expect(readPlain(`${folder}/content/lnk/../movement/inside.json`, folder), "a path that climbs out through a link").toBe("INSIDE");
    writePlain(`${folder}/content/lnk/../movement/inside.json`, "WRITTEN", folder);
    expect(readFileSync(path.join(folder, "outside/movement/inside.json"), "utf8"), "a write that climbs out through a link").toBe("OUTSIDE");
  });
});

describe("his Export and the game's first movement table, the repository's own files", () => {
  test("the check holds content/movement/soldier.json to his saved Export and his sandbox through the table: every value, bit for bit, in the writer's form", () => {
    // The camera file is left out of the check, and the check says so (his TUNE-HOME (b)): its home is the game.
    // The gun's file is held the same way, with his word since in its line (the gun's own tests are further down).
    expect(run("--check")).toBe(
      `${PATHS.target}: 41 values, 23 from his Export (sha256 ${EXPORT_SHA256.slice(0, 8)}...) and 12 from his sandbox, and 1 by his word alone, and 3 from the old game's table, and 2 a default for his veto, each as the table and his word name it\n` +
        `${PATHS.weapon}: 15 values, 14 from his Export (sha256 ${EXPORT_SHA256.slice(0, 8)}...) and 0 from his sandbox, 1 of his Export's replaced by his word since, and 1 by his word alone, each as the table and his word name it\n` +
        `${PATHS.rifle}: 15 values, 11 from his Export (sha256 ${EXPORT_SHA256.slice(0, 8)}...) and 0 from his sandbox, and 1 by his word alone, and 3 a default for his veto, each as the table and his word name it\n` +
        "content/camera/follow.json: left out of this check: its values started from his Export once and are tuned in the game from then on",
    );
  });

  // The check above reads the values through the table, so a row sent to the wrong field would pass it, whatever
  // the values (test-engineer's round of 2026-11-27). The table's own names hold the rows in place: each row's field
  // is the last step of its Export name, but for the one rename named here, so no two rows can trade fields. And
  // its group is one of the soldier's, so no row reads another unit's entry of the same name (his Export also holds
  // the hornet's body radius and step: test-engineer's round 2). A place in the constants block is held by its own
  // group the same way: the soldier's gun height is the shot geometry's, 1.36 m, and never the Hornet's 1.25 m; the
  // close aim (0.3 m) is the shot geometry's too, and so are a dummy's hit cylinder (0.3 m wide, 1.8 m tall) and the
  // grace of a level shot (0.6 m); a dummy's health (100) and its time down (4 s) are his pushing group's.
  test("every row of the table sends its Export value to the field of the same name, but for two named renames", () => {
    const RENAMED = { "stamina.refill_time_from_empty_s": "stamina_refill_time_s", "measured.soldier_height_m": "body_height_m" };
    const GROUPS = ["movement", "jump", "stamina", "pushing", "aim_down_sights", "measured", "constants.shot_geometry"];
    const { rows } = JSON.parse(readFileSync(path.join(import.meta.dirname, "../../..", PATHS.table), "utf8"));
    // The guns' rows are held by the same rule, with no rename, in the guns' own tests: the rest are the soldier's.
    const ofGun = ({ export: name }) => WEAPONS.some(({ group }) => group === name?.split(".")[0]);
    expect(rows.filter(ofGun).filter((row) => row.field !== undefined).map(({ export: name, field }) => [name.split(".")[0], name.split(".").at(-1) === field])).toEqual([...Array(14).fill([WEAPON.group, true]), ...Array(11).fill([RIFLE.group, true])]);
    const filled = rows.filter((row) => row.field !== undefined && row.export !== undefined && !ofGun(row));
    expect(filled).toHaveLength(23);
    for (const { export: name, field } of filled) {
      expect(field, name).toBe(RENAMED[name] ?? name.split(".").at(-1));
      expect(GROUPS, name).toContain(name.split(".").slice(0, name.startsWith("constants.") ? 2 : 1).join("."));
    }
    // Each rename stands in the table once, and every field once: the rule above leaves no row out.
    expect(filled.filter(({ export: name }) => name in RENAMED)).toHaveLength(2);
    expect(new Set(filled.map(({ field }) => field)).size).toBe(23);
    // The five rows from the constants block, by their whole places, and the values they hand over to the game's table
    // (the sights' plan, point 4: the gun's row is held to 1.36; the aim line's close aim to 0.3; a dummy's cylinder
    // and the level shot's grace to 0.3, 1.8 and 0.6), and a dummy's two from his pushing group (100 and 4 s).
    expect(filled.filter(({ export: name }) => name.startsWith("constants.")).map(({ export: name, field }) => [name, field])).toEqual([
      ["constants.shot_geometry.gun_height_m", "gun_height_m"],
      ["constants.shot_geometry.aim_dead_zone_m", "aim_dead_zone_m"],
      ["constants.shot_geometry.hit_cylinder_radius_m", "hit_cylinder_radius_m"],
      ["constants.shot_geometry.hit_cylinder_height_m", "hit_cylinder_height_m"],
      ["constants.shot_geometry.level_shot_height_grace_m", "level_shot_height_grace_m"],
    ]);
    const game = JSON.parse(readFileSync(path.join(import.meta.dirname, "../../..", PATHS.target), "utf8"));
    expect([game.gun_height_m, game.aim_dead_zone_m, game.body_height_m, game.version]).toEqual([1.36, 0.3, 1.8, HEADER.version]);
    expect([game.hit_cylinder_radius_m, game.hit_cylinder_height_m, game.level_shot_height_grace_m, game.dummy_health, game.dummy_down_time_s]).toEqual([0.3, 1.8, 0.6, 100, 4]);
  });

  // His NO-SOURCE (b) of 2026-11-28: the numbers his sandbox keeps in its code fill the twelve fields named here, each
  // with its place in his sandbox, and no other; together with the twenty-three Export rows they are all of the
  // movement kind's 41 fields but the slope limit, his word's own, and the parts' five, each filled once.
  test("the twelve sandbox rows fill the twelve fields his sandbox keeps in its code, each with its place there", () => {
    const SANDBOX_FIELDS = [
      "foot_radius_m", "pull_share_per_step", "pull_done_under_m", "pull_to_foot_pct", "step_allowance_m", "snap_down_m",
      "push_height_gap_m", "push_sideways_share", "push_keep_going_share", "push_most_m_per_step", "push_head_on_gate_m_per_s",
      "push_keep_going_gate_m_per_s",
    ];
    const { rows } = JSON.parse(readFileSync(path.join(import.meta.dirname, "../../..", PATHS.table), "utf8"));
    const fromSandbox = rows.filter((row) => row.export === undefined);
    expect(fromSandbox.map(({ field }) => field)).toEqual(SANDBOX_FIELDS);
    for (const row of fromSandbox) {
      expect(Number.isFinite(row.value), row.field).toBe(true);
      expect(row.sandbox, row.field).toMatch(/^src\/[a-z]+\.ts:\d+/);
    }
    expect(new Set(rows.filter(({ export: name }) => !WEAPONS.some(({ group }) => group === name?.split(".")[0])).map(({ field }) => field).filter(Boolean)).size).toBe(35);
  });
});

// The gun's hand-over (Shoot's first half, "the trigger"): the rows of his Export's gun group fill the gun's file,
// the group is walked name by name so that no number of the gun stands unread and unseen, and his word since stands
// in the file in place of an Export's number or beside it. On made-up values first (no value of the game rests on
// these), then on the repository's own files.
describe("the gun's hand-over", () => {
  /** A made-up gun: two fields from its group, one value the game is built for, one name that waits, two words. */
  const GUN = {
    file: "weapon",
    header: { format: "shamble-weapon", id: "popgun", version: 1 },
    group: "popgun",
    later: ["weight_kg"],
    hisWord: [{ field: "kick_rad", value: 0, replaces: 0.3, word: "a made-up word" }, { field: "grace_s", value: 0.2, word: "another made-up word" }],
  };
  const GUN_EXPORT = { ...EXPORT, values: { ...EXPORT.values, popgun: { rate_s: 0.1, kick_rad: 0.3, bloom_rad: 0, weight_kg: 3, walk_speed_m_per_s: 9 } } };
  const GUN_ROWS = [
    { export: "popgun.rate_s", field: "rate_s", unit: "s", what: "the time between two pops" },
    { export: "popgun.kick_rad", field: "kick_rad", unit: "rad", what: "its kick" },
    { export: "popgun.bloom_rad", must_be: 0, what: "the game is built without bloom" },
    // A field's name the movement table holds too: each file holds a field once, so the two do not meet.
    { export: "popgun.walk_speed_m_per_s", field: "walk_speed_m_per_s", unit: "m/s", what: "how fast its pellet walks" },
  ];
  const GUN_TABLE = rows((list) => [...list, ...GUN_ROWS]);
  const GUN_TEXT = `{
  "format": "shamble-weapon",
  "grace_s": 0.2,
  "id": "popgun",
  "kick_rad": 0,
  "rate_s": 0.1,
  "version": 1,
  "walk_speed_m_per_s": 9
}
`;
  const withGun = (change) => ({ ...GUN_EXPORT, values: { ...GUN_EXPORT.values, popgun: change({ ...GUN_EXPORT.values.popgun }) } });
  const gunRows = (change) => rows((list) => [...list, ...change(structuredClone(GUN_ROWS))]);

  describe("its rules", () => {
    test("the rows of the gun's group fill the gun's file and no other row does; the movement table's rows are as they were", () => {
      const { fills: movement, weapons, problems } = readRows(GUN_EXPORT, GUN_TABLE, [GUN]);
      expect(problems).toEqual([]);
      expect(movement).toEqual(fills());
      expect(contentText(movement)).toBe(CONTENT);
      expect(weapons.get("popgun")).toEqual([
        { field: "rate_s", place: "popgun.rate_s", sandbox: null, value: 0.1 },
        { field: "kick_rad", place: "popgun.kick_rad", sandbox: null, value: 0.3 },
        { field: "walk_speed_m_per_s", place: "popgun.walk_speed_m_per_s", sandbox: null, value: 9 },
      ]);
      // With no gun's group named, the same rows are the movement table's: its walking speed is then filled twice.
      expect(readRows(GUN_EXPORT, GUN_TABLE, NO_GUN).problems).toEqual(['row 9 ("popgun.walk_speed_m_per_s"): the field walk_speed_m_per_s is filled twice']);
      // Within the gun's file a field is filled once, and a header's name is no field there either.
      expect(readRows(GUN_EXPORT, gunRows((list) => [...list, { export: "popgun.weight_kg", field: "rate_s" }]), [GUN]).problems).toEqual(['row 10 ("popgun.weight_kg"): the field rate_s is filled twice']);
      expect(readRows(GUN_EXPORT, gunRows((list) => [{ ...list[0], field: "format" }, ...list.slice(1)]), [GUN]).problems).toEqual(['row 6 ("popgun.rate_s"): "format" is not a field\'s name']);
    });

    test("the gun's file is its header, its rows and his word since: his word in the place of the Export's number, and his word alone", () => {
      const { fills: made, problems } = weaponFills(GUN_EXPORT, GUN_TABLE, GUN);
      expect(problems).toEqual([]);
      expect(made).toEqual([
        { field: "rate_s", place: "popgun.rate_s", sandbox: null, value: 0.1 },
        { field: "kick_rad", place: "popgun.kick_rad", sandbox: null, value: 0, word: "a made-up word" },
        { field: "walk_speed_m_per_s", place: "popgun.walk_speed_m_per_s", sandbox: null, value: 9 },
        { field: "grace_s", place: null, sandbox: null, value: 0.2, word: "another made-up word" },
      ]);
      expect(contentText(made, GUN.header)).toBe(GUN_TEXT);
      expect(weaponProblems(GUN_EXPORT, GUN_TABLE, GUN_TEXT, GUN)).toEqual([]);
      // The rows the table reads are not changed by the gun's hand-over: his word is laid over a copy.
      expect(readRows(GUN_EXPORT, GUN_TABLE, [GUN]).weapons.get("popgun")[1].value).toBe(0.3);
      // The table as people read it names the gun's file before a gun row's field, and his Export's own value.
      expect(tableMarkdown(GUN_EXPORT, GUN_TABLE, [GUN]).split("\n").slice(-4)).toEqual([
        "| `popgun.rate_s` | s |  | the time between two pops | `weapons/popgun.json`: `rate_s` | 0.1 |",
        "| `popgun.kick_rad` | rad |  | its kick | `weapons/popgun.json`: `kick_rad` | 0.3 |",
        "| `popgun.bloom_rad` |  |  | the game is built without bloom | must be 0 | 0 |",
        "| `popgun.walk_speed_m_per_s` | m/s |  | how fast its pellet walks | `weapons/popgun.json`: `walk_speed_m_per_s` | 9 |",
      ]);
    });

    test("the check names a value that differs by whose it is: his Export's, his word in its place, his word alone", () => {
      const said = (text) => weaponProblems(GUN_EXPORT, GUN_TABLE, text, GUN);
      expect(said(GUN_TEXT.replace('"rate_s": 0.1', '"rate_s": 0.11'))).toEqual([`${PATHS.weapon}: rate_s is 0.11, and his Export has 0.1 (values.popgun.rate_s)`]);
      // The Export's own number put back where his word stands is found: the file holds his word's, not his Export's.
      expect(said(GUN_TEXT.replace('"kick_rad": 0', '"kick_rad": 0.3'))).toEqual([`${PATHS.weapon}: kick_rad is 0.3, and his word has 0 (a made-up word)`]);
      expect(said(GUN_TEXT.replace('"grace_s": 0.2', '"grace_s": 0.25'))).toEqual([`${PATHS.weapon}: grace_s is 0.25, and his word has 0.2 (another made-up word)`]);
      expect(said(GUN_TEXT.replace('  "grace_s": 0.2,\n', ""))).toEqual([`${PATHS.weapon} has no grace_s (his word's another made-up word)`]);
      expect(said(GUN_TEXT.replace('  "kick_rad": 0,\n', '  "damage": 8,\n'))).toEqual([`${PATHS.weapon} has no kick_rad (his word's a made-up word)`, `${PATHS.weapon}: no row of the table fills damage`]);
      expect(said(GUN_TEXT.replace('"id": "popgun"', '"id": "smg"'))).toEqual([`${PATHS.weapon}: id is "smg", not "popgun"`]);
      for (const form of [GUN_TEXT.trimEnd(), GUN_TEXT.replace('"rate_s": 0.1', '"rate_s": 0.10'), JSON.stringify(JSON.parse(GUN_TEXT))]) {
        expect(said(form)).toEqual([`${PATHS.weapon} holds his values and is not the text \`write-weapon\` gives (its form differs)`]);
      }
      expect(said("not json")[0]).toContain(`${PATHS.weapon} is not JSON`);
      expect(said("[]\n")).toEqual([`${PATHS.weapon} is not an object`]);
    });

    test("the gun's group is walked name by name: a name with no row that does not wait, one that does both, a waiting name his Export lacks, and no group at all are refused", () => {
      const refused = (exp, table, why, gun = GUN) => {
        const { problems } = weaponFills(exp, table, gun);
        expect(problems).toEqual([why]);
        // A refused gun stops the check before the file is read: its line is the only one.
        expect(weaponProblems(exp, table, "not json", gun)).toEqual([why]);
      };
      // A number his later Export adds to the gun, and one whose row is taken out of the table: neither stands unseen.
      refused(withGun((gun) => ({ ...gun, muzzle_m: 0.4 })), GUN_TABLE, "his Export's popgun.muzzle_m has no row, and is none of the names that wait for their reader");
      refused(GUN_EXPORT, gunRows((list) => list.filter((row) => row.export !== "popgun.bloom_rad")), "his Export's popgun.bloom_rad has no row, and is none of the names that wait for their reader");
      // A name that waits gets its row in the change that brings its reader, and leaves the list in the same change.
      refused(GUN_EXPORT, gunRows((list) => [...list, { export: "popgun.weight_kg", field: "weight_kg" }]), "popgun.weight_kg has a row and stands among the names that wait for their reader: one of the two");
      refused(withGun((gun) => Object.fromEntries(Object.entries(gun).filter(([name]) => name !== "weight_kg"))), GUN_TABLE, "his Export has no popgun.weight_kg to wait for its reader");
      refused(GUN_EXPORT, GUN_TABLE, "his Export has no popgun.caliber_mm to wait for its reader", { ...GUN, later: [...GUN.later, "caliber_mm"] });
      // An Export whose value the game is built for moved: the row's own refusal, by name.
      refused(withGun((gun) => ({ ...gun, bloom_rad: 0.01 })), GUN_TABLE, 'row 8 ("popgun.bloom_rad"): his Export has 0.01, and the game is built for 0');
      // No group: the rows that name it are refused first, then the group itself.
      expect(weaponFills(EXPORT, GUN_TABLE, GUN).problems).toEqual([
        'row 6 ("popgun.rate_s"): his Export has no such value',
        'row 7 ("popgun.kick_rad"): his Export has no such value',
        'row 8 ("popgun.bloom_rad"): his Export has no such value',
        'row 9 ("popgun.walk_speed_m_per_s"): his Export has no such value',
        "his Export has no group popgun",
      ]);
      expect(weaponFills(EXPORT, TABLE, GUN).problems).toEqual(["his Export has no group popgun"]);
    });

    test("his word takes the place of exactly the Export's value it was said about, and his word alone fills a field no row fills", () => {
      const problems = (exp, table, hisWord) => weaponFills(exp, table, { ...GUN, hisWord }).problems;
      // A later Export whose number there is another one, higher, lower or his word's own: refused by name.
      for (const later of [0.31, 0.29, 0, -0]) {
        expect(problems(withGun((gun) => ({ ...gun, kick_rad: later })), GUN_TABLE, GUN.hisWord)).toEqual([
          `his word's kick_rad: his Export has ${JSON.stringify(later)}, no longer the 0.3 that his word (a made-up word) replaced with 0: ask him which holds`,
        ]);
      }
      // A field no row of the gun fills is nothing his word can replace: his word alone's field, and a name unknown.
      expect(problems(GUN_EXPORT, GUN_TABLE, [{ field: "grace_s", value: 0, replaces: 0.2, word: "w" }])).toEqual(["his word's grace_s: his Export holds no such number for it to replace"]);
      // His word alone: a field a row fills already, a field said twice, a header's name, no name and no number.
      const alone = (entry) => problems(GUN_EXPORT, GUN_TABLE, [entry]);
      expect(alone({ field: "rate_s", value: 0.2, word: "w" })).toEqual(["his word's rate_s: the field is filled twice"]);
      expect(problems(GUN_EXPORT, GUN_TABLE, [GUN.hisWord[1], GUN.hisWord[1]])).toEqual(["his word's grace_s: the field is filled twice"]);
      for (const field of ["id", "format", "version", "../x", "", 7]) expect(alone({ field, value: 1, word: "w" })).toEqual([`his word's ${JSON.stringify(field)} is not a field's name`]);
      for (const value of ["0.2", Number.NaN, Number.POSITIVE_INFINITY, null, undefined]) {
        expect(alone({ field: "grace_s", value, word: "w" })).toEqual([`his word's grace_s: ${JSON.stringify(value)} is not a number a content file can hold`]);
      }
      // A row with no place in his Export names no group, so it is the movement table's and never the gun's: the
      // gun's file takes its numbers from his Export's group and from his word, and from nowhere else.
      const tabled = gunRows((list) => [...list, { field: "grace_s", value: 0.2, sandbox: "src/gun.ts:1" }]);
      expect(readRows(GUN_EXPORT, tabled, [GUN]).fills.at(-1)).toEqual({ field: "grace_s", place: null, sandbox: "src/gun.ts:1", value: 0.2 });
      expect(weaponFills(GUN_EXPORT, tabled, GUN)).toEqual(weaponFills(GUN_EXPORT, GUN_TABLE, GUN));
    });
  });

  describe("on files", () => {
    let base;
    const exportText = `${JSON.stringify(GUN_EXPORT, null, 2)}\n`;
    const pinned = sha256(exportText);
    const said = (count) => `${count} (sha256 ${pinned.slice(0, 8)}...) and 0 from his sandbox`;
    const GUN_SAID = `${PATHS.weapon}: ${said("4 values, 3 from his Export")}, 1 of his Export's replaced by his word since, and 1 by his word alone`;
    /** A scratch repository with the gun's table and the content folders, the gun's among them. */
    const tree = (name) => {
      const folder = path.join(base, name);
      for (const sub of ["content/source", "content/movement", "content/weapons", "outside"]) mkdirSync(path.join(folder, sub), { recursive: true });
      writeFileSync(path.join(folder, PATHS.export), exportText);
      writeFileSync(path.join(folder, PATHS.manifest), `file: ${PATHS.export}\nsha256: ${pinned}\n`);
      writeFileSync(path.join(folder, PATHS.table), JSON.stringify(GUN_TABLE));
      return folder;
    };
    const at = (folder, name) => path.join(folder, PATHS[name]);
    const go = (mode, folder, ...guns) => run(mode, folder, PATHS, pinned, undefined, guns.length === 0 ? [GUN] : guns);
    beforeAll(() => {
      base = mkdtempSync(path.join(tmpdir(), "shamble-testlines-gun-"));
    });
    afterAll(() => rmSync(base, { recursive: true, force: true }));

    test("each write makes its own file and no other; then the check holds both, and a second write gives the same bytes", () => {
      const folder = tree("clean");
      expect(go("write", folder)).toBe(`${PATHS.target}: ${said("4 values, 4 from his Export")}, written`);
      expect(readdirSync(path.join(folder, "content/weapons"))).toEqual([]);
      expect(() => go("--check", folder)).toThrow("ENOENT");
      expect(go("write-weapon", folder)).toBe(`${GUN_SAID}, written`);
      expect(readFileSync(at(folder, "weapon"), "utf8")).toBe(GUN_TEXT);
      expect(readFileSync(at(folder, "target"), "utf8")).toBe(CONTENT);
      expect(readdirSync(path.join(folder, "content/weapons"))).toEqual(["smg.json"]);
      expect(go("--check", folder)).toBe(`${PATHS.target}: ${said("4 values, 4 from his Export")}, each as the table and his word name it\n${GUN_SAID}, each as the table and his word name it\n${CAMERA_NOT_CHECKED()}`);
      go("write-weapon", folder);
      expect(readFileSync(at(folder, "weapon"), "utf8")).toBe(GUN_TEXT);
      // The gun's file alone, with the movement table's gone: the check still stops at the file it cannot read.
      rmSync(at(folder, "target"));
      expect(() => go("--check", folder)).toThrow("ENOENT");
    });

    test("the check names what differs in each file, the movement table's first, and writes nothing", () => {
      const folder = tree("differs");
      go("write", folder);
      go("write-weapon", folder);
      writeFileSync(at(folder, "weapon"), GUN_TEXT.replace('"kick_rad": 0', '"kick_rad": 0.3'));
      expect(() => go("--check", folder)).toThrow(`the content is not his Export's and his sandbox's as the table names them:\n  ${PATHS.weapon}: kick_rad is 0.3, and his word has 0 (a made-up word)`);
      writeFileSync(at(folder, "target"), CONTENT.replace("5.25", "5.251"));
      const before = readdirSync(folder, { recursive: true }).sort().map((name) => [name, lstatSync(path.join(folder, name)).isFile() ? readFileSync(path.join(folder, name), "hex") : ""]);
      expect(() => go("--check", folder)).toThrow(
        `as the table names them:\n  ${PATHS.target}: walk_speed_m_per_s is 5.251, and his Export has 5.25 (values.movement.walk_speed_m_per_s)\n  ${PATHS.weapon}: kick_rad is 0.3, and his word has 0 (a made-up word)`,
      );
      expect(readdirSync(folder, { recursive: true }).sort().map((name) => [name, lstatSync(path.join(folder, name)).isFile() ? readFileSync(path.join(folder, name), "hex") : ""])).toEqual(before);
    });

    test("a gun the hand-over refuses writes nothing and fails the check by name; a hand-over with no gun's group writes no gun", () => {
      const folder = tree("refused");
      go("write", folder);
      go("write-weapon", folder);
      writeFileSync(at(folder, "table"), JSON.stringify(gunRows((list) => list.filter((row) => row.export !== "popgun.bloom_rad"))));
      const why = "his Export's popgun.bloom_rad has no row, and is none of the names that wait for their reader";
      rmSync(at(folder, "weapon"));
      expect(() => go("write-weapon", folder)).toThrow(`the gun is refused, nothing is written:\n  ${why}`);
      expect(() => go("--check", folder)).toThrow(`as the table names them:\n  ${why}`);
      // His word's guard stops the write the same way: a later Export's own number is not written over his word.
      writeFileSync(at(folder, "table"), JSON.stringify(GUN_TABLE));
      expect(() => go("write-weapon", folder, { ...GUN, hisWord: [{ ...GUN.hisWord[0], replaces: 0.25 }] })).toThrow("no longer the 0.25 that his word (a made-up word) replaced with 0: ask him which holds");
      expect(() => run("write-weapon", folder, PATHS, pinned, undefined, NO_GUN)).toThrow("this hand-over names no gun group: nothing is written");
      expect(readdirSync(path.join(folder, "content/weapons"))).toEqual([]);
      expect(readFileSync(at(folder, "target"), "utf8")).toBe(CONTENT);
    });

    // Two guns (the rifle beside the SMG): each group's rows fill its own file, a field's name in both, and what neither
    // his Export nor his word gives a gun stands in a list of its own, said as a default and never as his.
    test("each gun of two has its own file; a default is said as one; and a refused second gun writes neither", () => {
      const folder = tree("two");
      const POT = { ...GUN, file: "rifle", header: { ...GUN.header, id: "potgun" }, group: "potgun", later: [], hisWord: [], defaults: [{ field: "grace_s", value: 7, word: "nobody's word" }] };
      const exported = `${JSON.stringify({ ...GUN_EXPORT, values: { ...GUN_EXPORT.values, potgun: { rate_s: 5 } } }, null, 2)}\n`;
      const both = (mode, guns = [GUN, POT]) => run(mode, folder, PATHS, sha256(exported), undefined, guns);
      writeFileSync(at(folder, "export"), exported);
      writeFileSync(at(folder, "manifest"), `file: ${PATHS.export}\nsha256: ${sha256(exported)}\n`);
      writeFileSync(at(folder, "table"), JSON.stringify(gunRows((list) => [...list, { export: "potgun.rate_s", field: "rate_s" }])));
      both("write");
      expect(both("write-weapon").split("\n").map((line) => line.replace(/ \(sha256 \w+\.\.\.\)/, ""))).toEqual([
        `${PATHS.weapon}: 4 values, 3 from his Export and 0 from his sandbox, 1 of his Export's replaced by his word since, and 1 by his word alone, written`,
        `${PATHS.rifle}: 2 values, 1 from his Export and 0 from his sandbox, and 1 a default for his veto, written`,
      ]);
      expect(readFileSync(at(folder, "weapon"), "utf8")).toBe(GUN_TEXT);
      const potText = '{\n  "format": "shamble-weapon",\n  "grace_s": 7,\n  "id": "potgun",\n  "rate_s": 5,\n  "version": 1\n}\n';
      expect(readFileSync(at(folder, "rifle"), "utf8")).toBe(potText);
      expect(both("--check").split("\n")).toHaveLength(4);
      writeFileSync(at(folder, "rifle"), potText.replace("7", "8"));
      expect(() => both("--check")).toThrow(`as the table names them:\n  ${PATHS.rifle}: grace_s is 8, and the default has 7 (nobody's word)`);
      rmSync(at(folder, "weapon"));
      expect(() => both("write-weapon", [GUN, { ...POT, defaults: [{ field: "rate_s", value: 1, word: "w" }] }])).toThrow("the default's rate_s: the field is filled twice");
      expect(readdirSync(path.join(folder, "content/weapons"))).toEqual(["rifle.json"]);
    });

    test("the gun's file is not read or written through a link, nor into a folder that is one", () => {
      const folder = tree("links");
      go("write", folder);
      const secret = path.join(folder, "outside/secret.json");
      writeFileSync(secret, "SECRET");
      symlinkSync(secret, at(folder, "weapon"));
      expect(() => go("write-weapon", folder)).toThrow(`${at(folder, "weapon")} is a link or not a plain file: nothing is written`);
      expect(() => go("--check", folder)).toThrow(`${at(folder, "weapon")} is a link or not a plain file: it is not read`);
      rmSync(at(folder, "weapon"));
      rmSync(path.join(folder, "content/weapons"), { recursive: true });
      symlinkSync(path.join(folder, "outside"), path.join(folder, "content/weapons"));
      expect(() => go("write-weapon", folder)).toThrow("is a link or not a plain folder: nothing is written");
      // A missing folder is not made: the write refuses, as every write here does.
      rmSync(path.join(folder, "content/weapons"));
      expect(() => go("write-weapon", folder)).toThrow("ENOENT");
      expect(readdirSync(path.join(folder, "outside"))).toEqual(["secret.json"]);
      expect(readFileSync(secret, "utf8")).toBe("SECRET");
    });
  });

  describe("his Export and the game's first gun, the repository's own files", () => {
    const root = path.join(import.meta.dirname, "../../..");
    const read = (name) => readFileSync(path.join(root, PATHS[name]), "utf8");
    const source = () => readSource({ exportText: read("export"), manifestText: read("manifest"), tableText: read("table") });
    const kind = readFileSync(path.join(root, "crates/content/src/weapon.rs"), "utf8");

    test("content/weapons/smg.json is what write-weapon gives from his saved Export, the table and his word since, under the weapon kind's own header and fields", () => {
      const { exp, table } = source();
      const { fills: made, problems } = weaponFills(exp, table);
      expect(problems).toEqual([]);
      expect(read("weapon")).toBe(contentText(made, WEAPON_HEADER));
      expect(weaponProblems(exp, table, read("weapon"))).toEqual([]);
      // The file's name is its id, as the loader asks; its header is the kind's own in the loader's source; and its
      // members are the kind's fields, each once, and no other.
      expect(PATHS.weapon).toBe(`content/weapons/${WEAPON_HEADER.id}.json`);
      expect(/^pub const FORMAT: &str = "([^"]+)";$/m.exec(kind)?.[1]).toBe(WEAPON_HEADER.format);
      expect(Number(/^pub const VERSION: u32 = (\d+);$/m.exec(kind)?.[1])).toBe(WEAPON_HEADER.version);
      const fields = [...kind.matchAll(/^ {4}Field \{ name: "([a-z_0-9]+)",/gm)].map((found) => found[1]);
      expect(fields).toHaveLength(15);
      expect(Object.keys(JSON.parse(read("weapon"))).sort()).toEqual([...fields, ...Object.keys(WEAPON_HEADER)].sort());
      expect(WEAPON).toEqual({ file: "weapon", header: WEAPON_HEADER, group: "smg", later: WEAPON_LATER, hisWord: WEAPON_HIS_WORD });
    });

    // The gun's group in his Export, name by name: each of its 17 names stands in exactly one of three places, so no
    // number of the gun is unread and unseen. A field's row sends its value to the field of its own name.
    test("every name of his Export's gun group has a field's row, a row that holds it to the value the game is built for, or a place among the names that wait", () => {
      const { exp, table } = source();
      const names = Object.keys(exp.values.smg);
      const ofGun = table.rows.filter((row) => row.export?.split(".")[0] === WEAPON.group);
      const filled = ofGun.filter((row) => row.field !== undefined);
      const held = ofGun.filter((row) => row.must_be !== undefined);
      expect(filled.map((row) => row.export)).toEqual([
        "smg.fire_interval_s", "smg.range_m", "smg.sprint_to_fire_delay_s", "smg.spread_rest_rad", "smg.spread_rest_ads_rad",
        "smg.damage", "smg.falloff_start_m", "smg.falloff_end_m", "smg.falloff_min_share", "smg.recoil_view_kick",
        "smg.magazine", "smg.reload_time_s", "smg.active_reload_window_start_pct", "smg.active_reload_window_width_pct",
      ]);
      for (const { export: name, field } of filled) expect(field, name).toBe(name.split(".").at(-1));
      // The three ways a shot's spread grows and settles: the game is built without them, so his Export holds each at 0.
      expect(held.map((row) => [row.export, row.must_be])).toEqual([["smg.spread_per_shot_rad", 0], ["smg.spread_max_rad", 0], ["smg.spread_recovery_rad_per_s", 0]]);
      expect(ofGun).toHaveLength(filled.length + held.length);
      const placed = [...ofGun.map((row) => row.export.split(".").at(-1)), ...WEAPON_LATER];
      expect(names).toHaveLength(17);
      expect(new Set(placed).size).toBe(placed.length);
      expect([...placed].sort()).toEqual([...names].sort());
      // A later Export that moves a number a row reads fails the check by that name; one that adds a name fails it
      // too. (A waiting name's value is read by nothing yet: its row comes with its reader.)
      for (const name of names) {
        const moved = structuredClone(exp);
        moved.values.smg[name] += 1;
        expect(weaponProblems(moved, table, read("weapon")).length > 0, name).toBe(!WEAPON_LATER.includes(name));
      }
      const grown = structuredClone(exp);
      grown.values.smg.burst_count = 3;
      expect(weaponProblems(grown, table, read("weapon"))).toEqual(["his Export's smg.burst_count has no row, and is none of the names that wait for their reader"]);
    });

    // His word since (docs/DECISIONS.md, SPREAD-SIGHTS and SANDBOX-RULES): no number is typed here. The spread at the
    // sights stands in the gun's file as his word's value, in the place of exactly the number his Export holds today;
    // the kept click has no name in his Export at all, and his word is its one source.
    test("the gun's file holds his word's two numbers, the first in the place of his Export's own, and his Export's thirteen others bit for bit", () => {
      const { exp } = source();
      const gun = JSON.parse(read("weapon"));
      expect(WEAPON_HIS_WORD.map(({ field }) => field)).toEqual(["spread_rest_ads_rad", "click_kept_within_s"]);
      const [sights, kept] = WEAPON_HIS_WORD;
      expect(Object.is(sights.replaces, exp.values.smg.spread_rest_ads_rad)).toBe(true);
      expect(Object.is(gun.spread_rest_ads_rad, sights.value)).toBe(true);
      expect(sights.value).not.toBe(sights.replaces);
      expect(Object.hasOwn(kept, "replaces")).toBe(false);
      expect(Object.hasOwn(exp.values.smg, "click_kept_within_s")).toBe(false);
      expect(Object.is(gun.click_kept_within_s, kept.value)).toBe(true);
      expect(sights.word).toMatch(/^SPREAD-SIGHTS \([a-z]\), taken as recommended by his answer of \d{4}-\d{2}-\d{2}$/);
      expect(kept.word).toMatch(/^SANDBOX-RULES \([a-z]\), taken as recommended by his answer of \d{4}-\d{2}-\d{2}$/);
      const others = ["fire_interval_s", "range_m", "sprint_to_fire_delay_s", "spread_rest_rad", "damage", "falloff_start_m", "falloff_end_m", "falloff_min_share", "recoil_view_kick",
        "magazine", "reload_time_s", "active_reload_window_start_pct", "active_reload_window_width_pct"];
      for (const name of others) expect(Object.is(gun[name], exp.values.smg[name]), name).toBe(true);
      // His damage and falloff, as his Export holds them: 8 points, full to 15 m, down to a fifth at 35 m; no kick; 36
      // rounds, a reload of 1.9 s and its band from 40 % on, 20 % wide.
      expect(others.slice(4).map((name) => gun[name])).toEqual([8, 15, 35, 0.2, 0, 36, 1.9, 40, 20]);
    });

    // The rifle: each of its 14 names in his Export stands in one place, eleven of them bit for bit in its file, the
    // kept click is the SMG's word, and the falloff is a default nobody said: full damage as far as it reaches.
    test("the rifle's file is what write-weapon gives: his Export's eleven bit for bit, his word's one, a default's three, and two names that wait", () => {
      const { exp, table } = source();
      const rifle = JSON.parse(read("rifle"));
      expect(PATHS.rifle).toBe(`content/weapons/${RIFLE.header.id}.json`);
      expect(weaponProblems(exp, table, read("rifle"), RIFLE)).toEqual([]);
      expect(Object.keys(rifle)).toEqual(Object.keys(JSON.parse(read("weapon"))));
      const ofRifle = table.rows.filter((row) => row.export?.split(".")[0] === "rifle");
      const filled = ofRifle.filter((row) => row.field !== undefined).map(({ field }) => field);
      expect(filled).toHaveLength(11);
      for (const name of filled) expect(Object.is(rifle[name], exp.values.rifle[name]), name).toBe(true);
      expect(filled.map((name) => rifle[name])).toEqual([0.2, 300, 0.25, 0.022, 0.006, 34, 2, 1, 3.5, 40, 20]);
      expect(ofRifle.filter((row) => row.must_be !== undefined).map((row) => [row.export, row.must_be])).toEqual([["rifle.spread_per_shot_rad", 0]]);
      expect([...ofRifle.map((row) => row.export.split(".")[1]), ...RIFLE.later].sort()).toEqual(Object.keys(exp.values.rifle).sort());
      expect([rifle.click_kept_within_s, RIFLE.hisWord[0].value]).toEqual(Array(2).fill(WEAPON_HIS_WORD[1].value));
      expect([rifle.falloff_start_m, rifle.falloff_end_m, rifle.falloff_min_share]).toEqual([rifle.range_m, rifle.range_m, 1]);
      expect(Object.keys(exp.values.rifle).filter((name) => name.startsWith("falloff"))).toEqual([]);
    });
  });
});

// The camera's hand-over (change-set 4c, step 4): the game's camera file starts from his Export's camera groups once,
// name by name, less the names the game has no reader for (none since the turn by the mouse joined; the rule is held
// here with a list passed in), plus one number his sandbox keeps in its code.
describe("the camera's hand-over", () => {
  /** A made-up Export with the camera's four groups (no value of the game rests on these). */
  const MOUSE = { camera_turn_rad_per_px: 0.002 };
  /** The sights' group as his Export holds it: three names the camera leaves out, then the sights camera's five. */
  const SIGHTS = { ads_button: "hold", sight_line: true, ads_speed_multiplier: 0.5, ads_camera: "pan", ads_flatten_floor_deg: 20, ads_slide_reach_m: 8.5, ads_dead_zone_scale: 0.5, ads_camera_ease_per_s: 6 };
  const withCamera = (camera, framing, mouse = MOUSE, sights = SIGHTS) => ({ ...EXPORT, values: { ...EXPORT.values, camera, camera_framing: framing, mouse, aim_down_sights: sights } });
  /** The left-out rule's own names and one more, for the tests that hold the rule with the list passed in. */
  const LEFT = [...CAMERA_LEFT_OUT, "turn_follow_rate_per_s"];
  const CAMERA = { height_m: 20, distance_m: 30.5, angle_override_deg: "auto" };
  const FRAMING = { dead_zone_x: 0.1 + 0.2, turn_follow_rate_per_s: 14 };
  /** The old game's tables and page, made up: two presets, the old yaw in radians, a name with a plus. */
  const OLD = {
    tables: {
      CAM_STYLES: {
        values: {
          1: { adsCam: "pitch", camBack: 16, camHeight: 24, fov: 52, fovADS: 52, id: 1, yaw: 0 },
          4: { adsCam: "pan", camBack: 65.5, camHeight: 41.5, fov: 12, fovADS: 12, id: 4, yaw: 0.7853981633974483 },
        },
      },
      T: { values: { foxPanMax: 12.5, moveSpeed: 5.25 } },
    },
  };
  const OLD_PAGE = '<button id="dvCam1" class="x">Near</button><button id="dvCam4">Iso+</button><b id="dvCamReset"></b>';
  const TEXT = `{
  "ads_camera": "pan",
  "ads_camera_ease_per_s": 6,
  "ads_dead_zone_scale": 0.5,
  "ads_flatten_floor_deg": 20,
  "ads_slide_reach_m": 8.5,
  "ads_view_margin": 0.92,
  "angle_override_deg": "auto",
  "camera_turn_rad_per_px": 0.002,
  "dead_zone_x": 0.30000000000000004,
  "distance_m": 30.5,
  "format": "shamble-camera",
  "height_m": 20,
  "id": "follow",
  "look_height_m": 1.2,
  "turn_follow_rate_per_s": 14,
  "version": 3
}
`;
  /** The same file with the two made-up old presets in it. */
  const WITH_PRESETS = TEXT.replace(
    '  "look_height_m": 1.2,\n',
    `  "look_height_m": 1.2,
  "presets": [
    {
      "ads_camera": "pitch",
      "ads_slide_reach_m": 12.5,
      "distance_m": 16,
      "height_m": 24,
      "id": "near",
      "lens_vertical_fov_deg": 52,
      "turn_deg": 0
    },
    {
      "ads_camera": "pan",
      "ads_slide_reach_m": 12.5,
      "distance_m": 65.5,
      "height_m": 41.5,
      "id": "iso-plus",
      "lens_vertical_fov_deg": 12,
      "turn_deg": 45
    }
  ],
`,
  );
  /** The old presets as the made-up old game gives them. */
  const OLD_PRESETS = cameraPresets(OLD, OLD_PAGE).presets;
  /** A camera file's text as an earlier version wrote it: without the sights (version 2), and without the turn by the mouse too (version 1). */
  const unsighted = (camera) =>
    camera
      .replace(/^ {2}"ads_(camera|camera_ease_per_s|dead_zone_scale|flatten_floor_deg|slide_reach_m|view_margin)": [^\n]+\n/gm, "")
      .replace(/^ {6}"ads_(camera|slide_reach_m)": [^\n]+\n/gm, "")
      .replace('"version": 3', '"version": 2');
  const unturned = (camera) => unsighted(camera).replace('  "camera_turn_rad_per_px": 0.002,\n', "").replace('  "turn_follow_rate_per_s": 14,\n', "").replace('"version": 2', '"version": 1');
  /** What a version-1 file gains, in the order of the fills: the turn by the mouse, the sights' five, the margin. */
  const SIGHTS_ADDED = ["ads_camera", "ads_flatten_floor_deg", "ads_slide_reach_m", "ads_dead_zone_scale", "ads_camera_ease_per_s", "ads_view_margin"];

  test("the file takes every name of the groups but the ones left out, then the sandbox's row, in the writer's form", () => {
    const { fills, problems } = cameraFills(withCamera(CAMERA, FRAMING), []);
    expect(problems).toEqual([]);
    const rows = (list) => list.map(({ field, place, sandbox }) => [field, place, sandbox]);
    expect(rows(fills)).toEqual([
      ["height_m", "camera.height_m", null],
      ["distance_m", "camera.distance_m", null],
      ["angle_override_deg", "camera.angle_override_deg", null],
      ["dead_zone_x", "camera_framing.dead_zone_x", null],
      ["turn_follow_rate_per_s", "camera_framing.turn_follow_rate_per_s", null],
      ["camera_turn_rad_per_px", "mouse.camera_turn_rad_per_px", null],
      ["ads_camera", "aim_down_sights.ads_camera", null],
      ["ads_flatten_floor_deg", "aim_down_sights.ads_flatten_floor_deg", null],
      ["ads_slide_reach_m", "aim_down_sights.ads_slide_reach_m", null],
      ["ads_dead_zone_scale", "aim_down_sights.ads_dead_zone_scale", null],
      ["ads_camera_ease_per_s", "aim_down_sights.ads_camera_ease_per_s", null],
      ["look_height_m", null, "src/camera.ts:81"],
      ["ads_view_margin", null, "src/camera.ts:10"],
    ]);
    // A name on the left-out list is not taken, and nothing else changes: the rule, with the list passed in.
    const less = cameraFills(withCamera(CAMERA, FRAMING), [], LEFT);
    expect(less.problems).toEqual([]);
    expect(rows(less.fills)).toEqual(rows(fills).filter(([field]) => field !== "turn_follow_rate_per_s"));
    expect(contentText(less.fills, CAMERA_HEADER)).toBe(TEXT.replace('  "turn_follow_rate_per_s": 14,\n', ""));
    expect(contentText(fills, CAMERA_HEADER)).toBe(TEXT);
    expect(cameraText(fills, cameraPresets(OLD, OLD_PAGE).presets)).toBe(WITH_PRESETS);
    // The angle override as a number is taken as it stands.
    expect(cameraFills(withCamera({ ...CAMERA, angle_override_deg: 37.5 }, FRAMING), []).fills[2].value).toBe(37.5);
    expect([CAMERA_GROUPS, CAMERA_LEFT_OUT, CAMERA_SANDBOX_ROWS]).toEqual([
      ["camera", "camera_framing", "mouse", "aim_down_sights"],
      ["ads_button", "sight_line", "ads_speed_multiplier"],
      [
        { field: "look_height_m", value: 1.2, sandbox: "src/camera.ts:81" },
        { field: "ads_view_margin", value: 0.92, sandbox: "src/camera.ts:10" },
      ],
    ]);
    // The left-out three are not taken whatever they hold: his button, his sandbox's drawing, the movement's number.
    expect(fills.some(({ field }) => CAMERA_LEFT_OUT.includes(field))).toBe(false);
    // The sights' word is one of its three, never a number; the angle's word is its own.
    expect(CAMERA_WORDS).toEqual({ angle_override_deg: { words: ["auto"], number: true }, ads_camera: { words: ["pitch", "pan", "off"], number: false } });
    for (const word of ["pitch", "pan", "off"]) expect(cameraFills(withCamera(CAMERA, FRAMING, MOUSE, { ...SIGHTS, ads_camera: word }), []).fills[6]).toEqual({ field: "ads_camera", place: "aim_down_sights.ads_camera", sandbox: null, value: word });
  });

  test("the header's format and version are the camera kind's own in the loader's source", () => {
    const source = readFileSync(path.join(import.meta.dirname, "../../../crates/content/src/camera.rs"), "utf8");
    expect(/^pub const FORMAT: &str = "([^"]+)";$/m.exec(source)?.[1]).toBe(CAMERA_HEADER.format);
    expect(Number(/^pub const VERSION: u32 = (\d+);$/m.exec(source)?.[1])).toBe(CAMERA_HEADER.version);
  });

  // The presets: the old game's own numbers under the camera table's names, the old yaw in degrees, its name an id.
  test("the old presets come from the old game's tables and its page's own names, by one stated rule", () => {
    expect(cameraPresets(OLD, OLD_PAGE)).toEqual({
      presets: [
        { ads_camera: "pitch", ads_slide_reach_m: 12.5, distance_m: 16, height_m: 24, id: "near", lens_vertical_fov_deg: 52, turn_deg: 0 },
        { ads_camera: "pan", ads_slide_reach_m: 12.5, distance_m: 65.5, height_m: 41.5, id: "iso-plus", lens_vertical_fov_deg: 12, turn_deg: 45 },
      ],
      problems: [],
    });
    // Each preset's sights: its style's own word, and the old game's one slide reach, the same under every style.
    expect(PRESET_SIGHTS).toEqual(["ads_camera", "ads_slide_reach_m"]);
    // A quarter of pi is exactly 45 degrees, and the keys stand in the writer's order.
    expect([presetTurn(Math.PI / 4), presetTurn(0.7853981633974483), presetTurn(0), presetTurn(-Math.PI / 2)]).toEqual([45, 45, 0, -90]);
    expect([presetId("Iso+"), presetId("Classic")]).toEqual(["iso-plus", "classic"]);
    expect(Object.keys(cameraPresets(OLD, OLD_PAGE).presets[0])).toEqual(["ads_camera", "ads_slide_reach_m", "distance_m", "height_m", "id", "lens_vertical_fov_deg", "turn_deg"]);
    // What cannot be a preset is named: no button for it, a name no id can hold, a number that is none, a name twice.
    const problems = (old, page) => cameraPresets(old, page).problems;
    expect(problems({}, OLD_PAGE)).toEqual(["the old game's tables hold no CAM_STYLES"]);
    expect(problems(OLD, "")[0]).toContain("CAM_STYLES 1: the old page names no preset for it");
    expect(problems(OLD, OLD_PAGE.replace("Near", "Near Me"))[0]).toContain('("Near Me")');
    expect(problems(OLD, OLD_PAGE.replace("Iso+", "Near"))).toEqual(["CAM_STYLES 4: the id near stands twice"]);
    const noYaw = structuredClone(OLD);
    delete noYaw.tables.CAM_STYLES.values["1"].yaw;
    expect(problems(noYaw, OLD_PAGE)[0]).toContain("CAM_STYLES 1 (near):");
    expect(problems(noYaw, OLD_PAGE)[0]).toContain("are not five numbers");
    // No slide reach in the old table T, or one that is no number: no preset at all. A style's word that is none of three.
    const reach = "the old game's table T holds no foxPanMax, the slide's reach of every old preset";
    expect(problems({ tables: { CAM_STYLES: OLD.tables.CAM_STYLES } }, OLD_PAGE)).toEqual([reach]);
    const textReach = structuredClone(OLD);
    textReach.tables.T.values.foxPanMax = "16";
    expect(problems(textReach, OLD_PAGE)).toEqual([reach]);
    const flat = structuredClone(OLD);
    flat.tables.CAM_STYLES.values["1"].adsCam = "flat";
    expect(problems(flat, OLD_PAGE)).toEqual(['CAM_STYLES 1 (near): its adsCam "flat" is no word of the sights\' camera']);
    // The file's text with other presets keeps every other byte, and refuses a file in another form.
    expect(withPresets(TEXT, cameraPresets(OLD, OLD_PAGE).presets)).toBe(WITH_PRESETS);
    expect(withPresets(WITH_PRESETS, [])).toBe(TEXT.replace('  "look_height_m": 1.2,\n', '  "look_height_m": 1.2,\n  "presets": [],\n'));
    expect(() => withPresets(TEXT.replace("30.5", "30.50"), [])).toThrow("not in the writer's form");
    expect(() => withPresets("[]\n", [])).toThrow("not an object");
  });

  test("everything else is a problem by name: a missing group, a word that is not the field's, a name twice, a name that is no field's", () => {
    const problems = (camera, framing, leftOut = CAMERA_LEFT_OUT) => cameraFills(withCamera(camera, framing), [], leftOut).problems;
    const groups = ["his Export has no group camera", "his Export has no group camera_framing", "his Export has no group mouse", "his Export has no group aim_down_sights"];
    // A name to leave out that his Export does not hold is a problem too: the list is held to his Export.
    const missing = (names) => names.map((name) => `his Export has no ${name} to leave out`);
    expect(cameraFills(EXPORT, []).problems).toEqual([...groups, ...missing(CAMERA_LEFT_OUT)]);
    expect(cameraFills(EXPORT, [], LEFT).problems).toEqual([...groups, ...missing(LEFT)]);
    expect(problems(CAMERA, { dead_zone_x: 0.3 }, LEFT)).toEqual(["his Export has no turn_follow_rate_per_s to leave out"]);
    expect(problems(CAMERA, { dead_zone_x: 0.3 })).toEqual([]);
    expect(cameraFills({ ...EXPORT, values: { ...EXPORT.values, camera: CAMERA, camera_framing: FRAMING } }, []).problems).toEqual([
      "his Export has no group mouse",
      "his Export has no group aim_down_sights",
      ...missing(CAMERA_LEFT_OUT),
    ]);
    // With the left-out list empty, the three are fields like any other, and two of them hold what no field takes.
    expect(problems(CAMERA, FRAMING, [])).toEqual([
      'aim_down_sights.ads_button: "hold" is not a number a content file can hold, nor a word its field takes',
      "aim_down_sights.sight_line: true is not a number a content file can hold, nor a word its field takes",
    ]);
    expect(problems({ ...CAMERA, angle_override_deg: "none" }, FRAMING)).toEqual(['camera.angle_override_deg: "none" is not a number a content file can hold, nor a word its field takes']);
    expect(problems({ ...CAMERA, height_m: "auto" }, FRAMING)).toEqual(['camera.height_m: "auto" is not a number a content file can hold, nor a word its field takes']);
    // Each word is its own field's: the sights' word is never "auto" nor a number, and the angle is never "pitch".
    const sighted = (sights) => cameraFills(withCamera(CAMERA, FRAMING, MOUSE, { ...SIGHTS, ...sights }), []).problems;
    expect(sighted({ ads_camera: "slide" })).toEqual(['aim_down_sights.ads_camera: "slide" is not a number a content file can hold, nor a word its field takes']);
    expect(sighted({ ads_camera: "auto" })).toEqual(['aim_down_sights.ads_camera: "auto" is not a number a content file can hold, nor a word its field takes']);
    expect(sighted({ ads_camera: "Pitch" })).toEqual(['aim_down_sights.ads_camera: "Pitch" is not a number a content file can hold, nor a word its field takes']);
    expect(sighted({ ads_camera: 1 })).toEqual(["aim_down_sights.ads_camera: 1 is not a number a content file can hold, nor a word its field takes"]);
    expect(sighted({ ads_slide_reach_m: "pan" })).toEqual(['aim_down_sights.ads_slide_reach_m: "pan" is not a number a content file can hold, nor a word its field takes']);
    expect(problems({ ...CAMERA, angle_override_deg: "pitch" }, FRAMING)).toEqual(['camera.angle_override_deg: "pitch" is not a number a content file can hold, nor a word its field takes']);
    expect(problems({ ...CAMERA, height_m: null }, FRAMING)[0]).toContain("camera.height_m: null is not a number");
    expect(problems(CAMERA, { ...FRAMING, height_m: 3 })).toEqual(["camera_framing.height_m: the field height_m is filled twice"]);
    expect(problems(CAMERA, { ...FRAMING, look_height_m: 3 })).toEqual(["his sandbox's look_height_m: the field is filled twice"]);
    expect(problems({ ...CAMERA, format: 1 }, FRAMING)).toEqual(['camera.format: "format" is not a field\'s name']);
    expect(problems(JSON.parse('{"__proto__": 1, "Height": 2}'), FRAMING)).toEqual(['camera.__proto__: "__proto__" is not a field\'s name', 'camera.Height: "Height" is not a field\'s name']);
    expect(problems({ ...CAMERA, constructor: "auto" }, FRAMING)[0]).toContain("camera.constructor:");
  });

  describe("on files", () => {
    let base;
    beforeAll(() => {
      base = mkdtempSync(path.join(tmpdir(), "shamble-testlines-camera-"));
    });
    afterAll(() => rmSync(base, { recursive: true, force: true }));
    /** A scratch repository whose Export holds the camera groups. */
    const tree = (name, exp) => {
      const folder = path.join(base, name);
      for (const sub of ["content/source", "content/movement", "content/camera", "docs", "legacy"]) mkdirSync(path.join(folder, sub), { recursive: true });
      // The old game's tables and page, made up: two presets, one of them with a plus in its name.
      writeFileSync(path.join(folder, PATHS.legacy), JSON.stringify(OLD));
      writeFileSync(path.join(folder, PATHS.legacyPage), OLD_PAGE);
      const text = JSON.stringify(exp);
      writeFileSync(path.join(folder, PATHS.export), text);
      writeFileSync(path.join(folder, PATHS.manifest), `sha256: ${sha256(text)}\n`);
      writeFileSync(path.join(folder, PATHS.table), JSON.stringify(TABLE));
      return [folder, sha256(text)];
    };

    test("write-camera writes the file once and never over a file that is there; the check leaves it out and says so", () => {
      const [folder, pinned] = tree("once", withCamera(CAMERA, FRAMING));
      expect(run("write-camera", folder, PATHS, pinned, [])).toBe(
        `${PATHS.camera}: 13 values, 11 from his Export (sha256 ${pinned.slice(0, 8)}...) and 2 from his sandbox, and the old game's 2 presets, written once`,
      );
      expect(readFileSync(path.join(folder, PATHS.camera), "utf8")).toBe(WITH_PRESETS);
      expect(readdirSync(path.join(folder, "content/camera"))).toEqual(["follow.json"]);
      // A file tuned in the game stays as it is: the second write refuses, and nothing changes.
      writeFileSync(path.join(folder, PATHS.camera), WITH_PRESETS.replace("30.5", "31"));
      expect(() => run("write-camera", folder, PATHS, pinned, [])).toThrow("content/camera/follow.json is there already");
      expect(readFileSync(path.join(folder, PATHS.camera), "utf8")).toBe(WITH_PRESETS.replace("30.5", "31"));
      // The one way such a file is written again: its presets alone. A tuned value stays, byte for byte, and so
      // does everything else; a file that is not in the writer's form is not touched.
      writeFileSync(path.join(folder, PATHS.camera), TEXT.replace("30.5", "31"));
      expect(run("write-camera-presets", folder, PATHS, pinned)).toBe(`${PATHS.camera}: the old game's 2 presets (near, iso-plus), every other byte kept`);
      expect(readFileSync(path.join(folder, PATHS.camera), "utf8")).toBe(WITH_PRESETS.replace("30.5", "31"));
      writeFileSync(path.join(folder, PATHS.camera), WITH_PRESETS.replace("30.5", "31.0"));
      expect(() => run("write-camera-presets", folder, PATHS, pinned)).toThrow("the camera file is not in the writer's form: nothing is written");
      expect(readFileSync(path.join(folder, PATHS.camera), "utf8")).toBe(WITH_PRESETS.replace("30.5", "31.0"));
      writeFileSync(path.join(folder, PATHS.camera), WITH_PRESETS.replace("30.5", "31"));
      // The check leaves the camera's file out: one that differs from his Export does not fail it. (This made-up
      // Export holds no gun: the check runs with no gun's group named.)
      run("write", folder, PATHS, pinned);
      expect(run("--check", folder, PATHS, pinned, undefined, NO_GUN).split("\n")[1]).toBe(CAMERA_NOT_CHECKED());
      // A link in the file's place is no place to write to either, and it is not followed.
      rmSync(path.join(folder, PATHS.camera));
      symlinkSync(path.join(folder, PATHS.target), path.join(folder, PATHS.camera));
      expect(() => run("write-camera", folder, PATHS, pinned, [])).toThrow("is there already");
      expect(readFileSync(path.join(folder, PATHS.target), "utf8")).toBe(CONTENT);
    });

    test("an Export the camera cannot be made from writes nothing, and names every problem", () => {
      const [folder, pinned] = tree("refused", withCamera({ ...CAMERA, angle_override_deg: "none" }, { dead_zone_x: 0.3, height_m: 3 }));
      expect(() => run("write-camera", folder, PATHS, pinned, [])).toThrow(
        'the camera is refused, nothing is written:\n  camera.angle_override_deg: "none" is not a number a content file can hold, nor a word its field takes\n  camera_framing.height_m: the field height_m is filled twice',
      );
      expect(readdirSync(path.join(folder, "content/camera"))).toEqual([]);
      // A missing camera folder is not made: the write refuses, as every write here does.
      const [bare, sum] = tree("no-folder", withCamera(CAMERA, FRAMING));
      rmSync(path.join(bare, "content/camera"), { recursive: true });
      expect(() => run("write-camera", bare, PATHS, sum, [])).toThrow("ENOENT");
      expect(existsSync(path.join(bare, "content/camera"))).toBe(false);
    });

    // The camera's kind gained fields (the turn by the mouse, his TURN-NOW (a) of 2026-11-30; the sights camera,
    // change-set 4d): the file that is there takes them from his Export, its presets take theirs from the old game's
    // preset of the same id, and every member it holds is kept.
    test("write-camera-fields adds the fields the file lacks and keeps every member it holds; a file it cannot hold to that is not touched", () => {
      const fills = cameraFills(withCamera(CAMERA, FRAMING), []).fills;
      // The file as an earlier build wrote it: version 1, no turn numbers and no sights; then one value tuned in the game.
      const older = unturned(WITH_PRESETS);
      expect(older).not.toContain("ads_");
      expect(withFields(older, fills, CAMERA_HEADER, OLD_PRESETS)).toEqual({ text: WITH_PRESETS, added: ["turn_follow_rate_per_s", "camera_turn_rad_per_px", ...SIGHTS_ADDED] });
      const tuned = older.replace("30.5", "31");
      expect(withFields(tuned, fills, CAMERA_HEADER, OLD_PRESETS).text).toBe(WITH_PRESETS.replace("30.5", "31"));
      // Version 2: the sights alone join.
      expect(withFields(unsighted(WITH_PRESETS), fills, CAMERA_HEADER, OLD_PRESETS)).toEqual({ text: WITH_PRESETS, added: SIGHTS_ADDED });
      // A preset keeps the sights it holds; one that lacks them and is none of the old game's has nowhere to take them from.
      const ownSights = unsighted(WITH_PRESETS).replace('      "distance_m": 16,\n', '      "ads_camera": "off",\n      "ads_slide_reach_m": 3,\n      "distance_m": 16,\n');
      const kept = JSON.parse(withFields(ownSights, fills, CAMERA_HEADER, OLD_PRESETS).text).presets;
      expect(kept.map(({ id, ads_camera, ads_slide_reach_m }) => [id, ads_camera, ads_slide_reach_m])).toEqual([["near", "off", 3], ["iso-plus", "pan", 12.5]]);
      expect(() => withFields(older, fills)).toThrow('the camera file\'s preset "near" lacks ads_camera and ads_slide_reach_m and is none of the old game\'s: nothing is written');
      expect(() => withFields(older.replace('"id": "near"', '"id": "chase"'), fills, CAMERA_HEADER, OLD_PRESETS)).toThrow('preset "chase" lacks ads_camera and ads_slide_reach_m and is none of the old game\'s');
      // A file that holds every field already comes back as it is, also with the older version's number brought up.
      expect(withFields(WITH_PRESETS, fills)).toEqual({ text: WITH_PRESETS, added: [] });
      expect(withFields(WITH_PRESETS.replace('"version": 3', '"version": 1'), fills)).toEqual({ text: WITH_PRESETS, added: [] });
      // What it refuses, by name: another form, another kind or id, a version it does not write, a member no value names.
      expect(() => withFields(older.replace("30.5", "30.50"), fills)).toThrow("not in the writer's form");
      expect(() => withFields("[]\n", fills)).toThrow("not an object");
      expect(() => withFields(older.replace("shamble-camera", "shamble-movement"), fills)).toThrow('the camera file\'s format is "shamble-movement", not "shamble-camera"');
      expect(() => withFields(older.replace('"id": "follow"', '"id": "chase"'), fills)).toThrow('the camera file\'s id is "chase", not "follow"');
      for (const version of ["4", "0", "1.5", '"1"']) {
        expect(() => withFields(older.replace('"version": 1', `"version": ${version}`), fills, CAMERA_HEADER, OLD_PRESETS), version).toThrow("and this tool writes version 3: nothing is written");
      }
      expect(() => withFields(older.replace('  "look_height_m": 1.2,\n', '  "look_height_m": 1.2,\n  "look_wide_m": 2,\n'), fills)).toThrow("the camera file holds look_wide_m, which no value of his names: nothing is written");
      // On files: the mode writes once, says what joined, and a second run writes nothing.
      const [folder, pinned] = tree("fields", withCamera(CAMERA, FRAMING));
      writeFileSync(path.join(folder, PATHS.camera), tuned);
      expect(run("write-camera-fields", folder, PATHS, pinned, [])).toBe(
        `${PATHS.camera}: 8 added (turn_follow_rate_per_s, camera_turn_rad_per_px, ${SIGHTS_ADDED.join(", ")}), version 3, every member it held kept`,
      );
      expect(readFileSync(path.join(folder, PATHS.camera), "utf8")).toBe(WITH_PRESETS.replace("30.5", "31"));
      const written = statSync(path.join(folder, PATHS.camera)).mtimeMs;
      expect(run("write-camera-fields", folder, PATHS, pinned, [])).toBe(`${PATHS.camera}: it holds every field at version 3 already; nothing is written`);
      expect(statSync(path.join(folder, PATHS.camera)).mtimeMs).toBe(written);
      // A file it refuses stays byte for byte, and so does one under an Export the camera cannot be made from.
      writeFileSync(path.join(folder, PATHS.camera), tuned.replace("31", "31.0"));
      expect(() => run("write-camera-fields", folder, PATHS, pinned, [])).toThrow("the camera file is not in the writer's form: nothing is written");
      expect(readFileSync(path.join(folder, PATHS.camera), "utf8")).toBe(tuned.replace("31", "31.0"));
      const [bad, sum] = tree("fields-refused", withCamera({ ...CAMERA, angle_override_deg: "none" }, FRAMING));
      writeFileSync(path.join(bad, PATHS.camera), tuned);
      expect(() => run("write-camera-fields", bad, PATHS, sum, [])).toThrow("the camera is refused, nothing is written");
      expect(readFileSync(path.join(bad, PATHS.camera), "utf8")).toBe(tuned);
    });

    // His word since the start (his LOOK-FOLLOW of 2026-11-29): a value he typed stands in his Export's place, and
    // the tool never writes the Export's own number back, nor loses a newer one of his, without the question to him.
    test("his word takes the place of exactly the Export's value it was said about: an Export with any other value there, or without the name, writes nothing", () => {
      const was = FRAMING.dead_zone_x;
      const row = { field: "dead_zone_x", value: 0.4, replaces: was, word: "a made-up word" };
      const { fills, problems } = cameraFills(withCamera(CAMERA, FRAMING), [row]);
      expect(problems).toEqual([]);
      expect(fills.find(({ field }) => field === "dead_zone_x")).toEqual({ field: "dead_zone_x", place: "camera_framing.dead_zone_x", sandbox: null, value: 0.4, word: "a made-up word" });
      expect(fills.filter(({ word }) => word !== undefined)).toHaveLength(1);
      // The file it writes holds his word's value, and the tool says how many of the Export's values it replaced.
      const [folder, pinned] = tree("his-word", withCamera(CAMERA, FRAMING));
      expect(run("write-camera", folder, PATHS, pinned, [row])).toBe(
        `${PATHS.camera}: 13 values, 11 from his Export (sha256 ${pinned.slice(0, 8)}...) and 2 from his sandbox, 1 of his Export's replaced by his word since, and the old game's 2 presets, written once`,
      );
      expect(JSON.parse(readFileSync(path.join(folder, PATHS.camera), "utf8")).dead_zone_x).toBe(0.4);
      // A later Export whose number there is another one, higher, lower or his word's own: refused by name.
      for (const later of [0.5, 0.25, 0.4]) {
        const [other, sum] = tree(`his-word-${later}`, withCamera(CAMERA, { ...FRAMING, dead_zone_x: later }));
        expect(() => run("write-camera", other, PATHS, sum, [row])).toThrow(
          `the camera is refused, nothing is written:\n  his word's dead_zone_x: his Export has ${later}, no longer the ${was} that his word (a made-up word) replaced with 0.4: ask him which holds`,
        );
        expect(readdirSync(path.join(other, "content/camera"))).toEqual([]);
      }
      // A name his Export does not hold, and his sandbox's own number, are nothing his word can replace this way.
      expect(cameraFills(withCamera(CAMERA, FRAMING), [{ ...row, field: "look_side_max_m" }]).problems).toEqual(["his word's look_side_max_m: his Export holds no such number for it to replace"]);
      expect(cameraFills(withCamera(CAMERA, FRAMING), [{ ...row, field: "look_height_m" }]).problems).toEqual(["his word's look_height_m: his Export holds no such number for it to replace"]);
    });
  });
});

describe("his Export and the game's first camera table, the repository's own files", () => {
  const root = path.join(import.meta.dirname, "../../..");
  const exp = JSON.parse(readFileSync(path.join(root, PATHS.export), "utf8"));
  const text = readFileSync(path.join(root, PATHS.camera), "utf8");
  const file = JSON.parse(text);

  // The tie (the advisor agent's P3 and Q1, 29 November), changed by name in the commit that brought his first own
  // value: his LOOK-FOLLOW of 2026-11-29, his typed word, which stands in his Export's place for one name.
  test("content/camera/follow.json is what write-camera gives from his saved Export and his word since: 26 of his Export's values by name, his look-follow rate, and his sandbox's two", () => {
    const { fills, problems } = cameraFills(exp);
    expect(problems).toEqual([]);
    const old = cameraPresets(JSON.parse(readFileSync(path.join(root, PATHS.legacy), "utf8")), readFileSync(path.join(root, PATHS.legacyPage), "utf8"));
    expect(old.problems).toEqual([]);
    expect(text).toBe(cameraText(fills, old.presets));
    // The five old presets, by the old page's own names; each number is the old table's, the yaw in degrees.
    expect(file.presets.map(({ id }) => id)).toEqual(["classic", "tactical", "iso", "iso-plus", "foxhole"]);
    expect(file.presets[2]).toEqual({ ads_camera: "pitch", ads_slide_reach_m: 16, distance_m: 56.6, height_m: 40, id: "iso", lens_vertical_fov_deg: 15, turn_deg: 45 });
    expect(file.presets.map((preset) => preset.turn_deg)).toEqual([0, 0, 45, 45, 45]);
    // Each style's own word for the sights' camera, and the old game's one slide reach, its table T's foxPanMax.
    const legacy = JSON.parse(readFileSync(path.join(root, PATHS.legacy), "utf8"));
    expect(file.presets.map((preset) => preset.ads_camera)).toEqual(["pitch", "pitch", "pitch", "pitch", "pan"]);
    expect(file.presets.map((preset) => preset.ads_slide_reach_m)).toEqual([16, 16, 16, 16, 16]);
    expect(legacy.tables.T.values.foxPanMax).toBe(16);
    const his = CAMERA_GROUPS.flatMap((group) => Object.entries(exp.values[group]));
    expect(his).toHaveLength(30);
    const taken = his.filter(([name]) => Object.hasOwn(file, name));
    expect(taken).toHaveLength(27);
    // 26 are his Export's own; the one his word replaced holds his word's value, and his Export's is the one it replaced.
    expect(CAMERA_HIS_WORD).toEqual([{ field: "look_follow_rate_per_s", value: 5, replaces: 20.5, word: "his answers of 2026-11-29, item 1 (LOOK-FOLLOW)" }]);
    const worded = new Map(CAMERA_HIS_WORD.map((row) => [row.field, row]));
    for (const [name, value] of taken) {
      const row = worded.get(name);
      if (row === undefined) expect(Object.is(file[name], value), name).toBe(true);
      else expect([name, file[name], value]).toEqual([name, row.value, row.replaces]);
    }
    expect(taken.filter(([name]) => worded.has(name)).map(([name]) => name)).toEqual(["look_follow_rate_per_s"]);
    expect(fills.filter(({ word }) => word !== undefined).map(({ field }) => field)).toEqual(["look_follow_rate_per_s"]);
    // The file holds every name of his Export's four camera groups but the three left out (his button, his sandbox's
    // drawing, the movement's number), his two turn numbers as his Export has them; and the file's two names his
    // Export does not hold are his sandbox's own numbers: the look height and the sights' margin.
    expect(his.map(([name]) => name).filter((name) => !Object.hasOwn(file, name))).toEqual(CAMERA_LEFT_OUT);
    expect(CAMERA_LEFT_OUT).toEqual(["ads_button", "sight_line", "ads_speed_multiplier"]);
    expect([file.turn_follow_rate_per_s, file.camera_turn_rad_per_px]).toEqual([exp.values.camera_framing.turn_follow_rate_per_s, exp.values.mouse.camera_turn_rad_per_px]);
    expect([file.turn_follow_rate_per_s, file.camera_turn_rad_per_px]).toEqual([14, 0.006]);
    const names = new Set(his.map(([name]) => name));
    expect(Object.keys(file).filter((name) => !names.has(name) && !Object.hasOwn(CAMERA_HEADER, name))).toEqual(["ads_view_margin", "look_height_m", "presets"]);
    expect([file.look_height_m, file.ads_view_margin]).toEqual([1.2, 0.92]);
    expect(file.angle_override_deg).toBe("auto");
    // His Export's sights, as it has them: the word and the four numbers.
    expect([file.ads_camera, file.ads_flatten_floor_deg, file.ads_slide_reach_m, file.ads_dead_zone_scale, file.ads_camera_ease_per_s]).toEqual(["pitch", 36, 9.8, 0.45, 7]);
    expect([file.format, file.id, file.version]).toEqual(["shamble-camera", "follow", 3]);
  });

  // The camera file as zips 1 and 2 of the early look hold it and as their panels copy it (version 1; his paste of
  // 2026-11-30 equals it member for member): `write-camera-fields` brings exactly that text up to date, every member
  // kept, the two turn numbers from his Export, and the result is the game's file. So a text he copies from an
  // earlier build is never lost: it comes in through this mode (the advisor agent's CAMERA-VERSION, 2026-11-30).
  test("the version-1 camera file of the early look's zips comes up to date through write-camera-fields, byte for byte the game's file", () => {
    // The game's file without the sights (the table's five numbers and word, each preset's reach and word) is the
    // version-2 file; without the turn by the mouse too, the version-1 file.
    const second = text
      .replace(/^ {2}"ads_(camera|camera_ease_per_s|dead_zone_scale|flatten_floor_deg|slide_reach_m|view_margin)": [^\n]+\n/gm, "")
      .replace(/^ {6}"ads_(camera|slide_reach_m)": [^\n]+\n/gm, "")
      .replace('"version": 3', '"version": 2');
    const older = second.replace('  "camera_turn_rad_per_px": 0.006,\n', "").replace('  "turn_follow_rate_per_s": 14,\n', "").replace('"version": 2', '"version": 1');
    // content/camera/follow.json at f17bd819, the commit zip 2 was built from; and at 3efc09b, the last before the sights.
    expect(sha256(older)).toBe("1037bbcd396f19c16216d8c5935c742a65d6fccbcb3b74d326d4aac3124f4866");
    expect(sha256(second)).toBe("9f4769b456b0ea862ca0e008fd18f5ebfe43a2d2671ae0971627d01be68b995e");
    const { fills, problems } = cameraFills(exp);
    expect(problems).toEqual([]);
    const old = cameraPresets(JSON.parse(readFileSync(path.join(root, PATHS.legacy), "utf8")), readFileSync(path.join(root, PATHS.legacyPage), "utf8")).presets;
    const sights = ["ads_camera", "ads_flatten_floor_deg", "ads_slide_reach_m", "ads_dead_zone_scale", "ads_camera_ease_per_s", "ads_view_margin"];
    expect(withFields(older, fills, CAMERA_HEADER, old)).toEqual({ text, added: ["turn_follow_rate_per_s", "camera_turn_rad_per_px", ...sights] });
    expect(withFields(second, fills, CAMERA_HEADER, old)).toEqual({ text, added: sights });
    // A value he tuned in that build's panel stays his: here the height, and his own look-follow rate with it.
    const tuned = JSON.parse(withFields(older.replace('"height_m": 24.5', '"height_m": 26'), fills, CAMERA_HEADER, old).text);
    expect([tuned.height_m, tuned.look_follow_rate_per_s, tuned.version]).toEqual([26, 5, 3]);
  });

  // His Export carries three numbers it worked out from its own camera values. The same sums on the game's file
  // give them to the Export's two decimals; the view's angle at rest needs the look height, so a mistyped 1.2 fails
  // here. (At his values the look-ahead at rest is its minimum, 4.5 m: his base of 3.4 m lies under it.)
  test("the file's numbers give his Export's three derived camera numbers, the look height included", () => {
    const degrees = (rise, run) => (Math.atan2(rise, run) * 180) / Math.PI;
    const ahead = Math.min(file.look_ahead_max_m, Math.max(file.look_ahead_min_m, file.look_ahead_base_m));
    expect(ahead).toBe(4.5);
    expect(Number(Math.hypot(file.height_m, file.distance_m).toFixed(2))).toBe(exp.derived.camera_straight_distance_m);
    expect(Number(degrees(file.height_m, file.distance_m).toFixed(2))).toBe(exp.derived.camera_angle_to_the_feet_deg);
    expect(Number(degrees(file.height_m - file.look_height_m, file.distance_m + ahead).toFixed(2))).toBe(exp.derived.camera_view_angle_at_rest_deg);
    expect([exp.derived.camera_straight_distance_m, exp.derived.camera_angle_to_the_feet_deg, exp.derived.camera_view_angle_at_rest_deg]).toEqual([42.48, 35.22, 30.73]);
    // The guard bites: a look height a tenth off gives another angle at two decimals.
    expect(Number(degrees(file.height_m - 1.3, file.distance_m + ahead).toFixed(2))).not.toBe(30.73);
  });
});
