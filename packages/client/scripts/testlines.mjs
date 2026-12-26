// The hand-over from Mustafa's Testlines sandbox to the game's content (his point 8 of 2026-11-25: "The values come
// from my Export and from nothing else ... No value is retyped by hand"), from the repository's root:
//
//   node packages/client/scripts/testlines.mjs --check       the content holds his Export's values; writes nothing
//   node packages/client/scripts/testlines.mjs write         writes content/movement/soldier.json from his Export
//   node packages/client/scripts/testlines.mjs write-weapon  writes content/weapons/smg.json, rifle.json and shotgun.json from his Export
//   node packages/client/scripts/testlines.mjs compare-old   his Export against the old game's tables; writes nothing
//   node packages/client/scripts/testlines.mjs table         the table as people read it; writes nothing
//   node packages/client/scripts/testlines.mjs write-camera  writes content/camera/follow.json from his Export, once
//   node packages/client/scripts/testlines.mjs write-camera-presets  writes the old game's five presets into that file
//
// His Export is read here, with the platform's own JSON reader, and nowhere else: the game never loads it (his
// CONTENT-SOURCE answer of 2026-11-26: "A tool script reads my Export with the platform's own JSON reader, the game's
// reader stays as narrow as you proposed, and the Rust tool proves the written content file is canonical"). What
// this script writes is judged afterwards by the game's own loader (`content_bundle --check`).
//
// The files, all constants of this script (no path comes from an argument, the environment or a file's contents):
// content/source/testlines-export.json (his Export, saved byte for byte from the chat), its manifest beside it,
// content/source/testlines-table.json (which of its values goes to which field), the one file `write` makes,
// content/movement/soldier.json, the three files `write-weapon` makes, content/weapons/smg.json, rifle.json and
// shotgun.json, and the one file `write-camera` makes, content/camera/follow.json. The table names fields, never files: a row cannot send a
// write anywhere (a row of a gun's group of his Export fills that gun's file, and which groups those are stands here,
// in `WEAPONS`).

import { createHash } from "node:crypto";
import { closeSync, constants, fstatSync, lstatSync, openSync, readSync, renameSync, rmSync, writeSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
/** Where each file lies, from the repository's root. */
export const PATHS = {
  export: "content/source/testlines-export.json",
  manifest: "content/source/testlines-export.manifest.txt",
  table: "content/source/testlines-table.json",
  target: "content/movement/soldier.json",
  weapon: "content/weapons/smg.json",
  rifle: "content/weapons/rifle.json",
  shotgun: "content/weapons/shotgun.json",
  camera: "content/camera/follow.json",
  legacy: "docs/legacy-tuning.json",
  legacyPage: "legacy/index.html",
};

/**
 * The sha256 of the Export this script hands over: the one Mustafa sent on 2026-11-26 at 30 steps a second. A new
 * Export changes this line in the change that saves it, so the Export in use is named in reviewed code and not only
 * in the manifest that lies beside it.
 */
export const EXPORT_SHA256 = "a9d47785ed8f70d895d10480d180c9bba5a67f7e955e0c460c0c1bef7718c4ab";

/** The header of the file `write` makes: the movement kind's format and version, and the table's id. */
// The version is the movement kind's newest (crates/content/src/movement.rs's VERSION; a test ties the two).
export const HEADER = { format: "shamble-movement", id: "soldier", version: 8 };
/**
 * His word for the movement table: a number he typed in the builder chat that has no place in his Export or his
 * sandbox, so his word is its one source, as with the gun's below. "One tunable number, 45 degrees to start."
 */
export const MOVEMENT_HIS_WORD = [{ field: "slope_limit_deg", value: 45, word: "his answers of 2026-11-29, item 6 (SLOPE-WHERE)" }];
/**
 * What else the movement table holds that neither his Export nor his sandbox has, since head, body and leg damage:
 * what a hit on the body and on the legs does to the damage, read from the old game's own table (`T` in
 * `docs/legacy-tuning.json`) and never typed (a head's number is each gun's own), and where on a soldier the head
 * begins and the legs end. No number of his gives those two: they are
 * defaults for his veto, and said as such.
 */
export const MOVEMENT = {
  hisWord: MOVEMENT_HIS_WORD,
  old: { body_damage_multiplier: "T.bodyMult", legs_damage_multiplier: "T.legMult" },
  defaults: [
    { field: "hit_head_from_m", value: 1.6, word: "the drawn soldier's shoulders, as the camera meets the cylinder a shot hits" },
    { field: "hit_legs_to_m", value: 0.45, word: "the drawn coat's hem, as the camera meets the cylinder a shot hits" },
  ],
};
/**
 * The gun's hand-over (Shoot's first half, "the trigger"). The SMG's rows stand in the one table: a row whose place
 * lies in his Export's group `smg` fills the gun's file, `content/weapons/smg.json`, and not the movement table.
 * Unlike the camera's, the gun's file stays his Export's: `--check` holds it as it holds the movement table.
 */
// The format and version are the weapon kind's own (crates/content/src/weapon.rs; a test ties the two).
export const WEAPON_HEADER = { format: "shamble-weapon", id: "smg", version: 5 };
/**
 * The names of his Export's `smg` group that the game has no reader for yet: no row reads them, and each moves from
 * this list to a row of the table in the change that brings its reader. Every other name of the group has a row (a
 * field of the gun's file, or a value the game is built for), so no number of the gun changes in a later Export
 * unseen: a name with neither a row nor a place here is refused, and so is a name here that his Export lacks. None
 * waits since the magazine and the reload came.
 */
export const WEAPON_LATER = [];
/**
 * His word since for the gun: two numbers that stand in the gun's file in place of his Export's number or beside
 * it. Each was a recommendation put to him in the builder chat's words, which his one answer took as put ("all as
 * recommended"; the decisions file under docs holds both, under the codes named here). So the numbers are the
 * recommendations', made his by that answer: none is a number he typed. An entry with `replaces` takes the place of
 * exactly that value of his Export, as the camera's does (`CAMERA_HIS_WORD`); one without has no place in his Export
 * at all: his word is its one source, and no row may fill its field. (Every number here was written by a script from
 * those two entries of the decisions file, never typed; nothing in the repository reads that file for them.)
 */
export const WEAPON_HIS_WORD = [
  { field: "spread_rest_ads_rad", value: 0, replaces: 0.06, word: "SPREAD-SIGHTS (b), taken as recommended by his answer of 2026-11-30" },
  { field: "click_kept_within_s", value: 0.15, word: "SANDBOX-RULES (a), taken as recommended by his answer of 2026-11-30" },
];
/**
 * The gun's hand-over as `run` takes it: its file (of `PATHS`), the file's header, his Export's group, the two lists
 * above, and what the old game's own tables give it (`old`): his Export has no pellets for this gun and no head's
 * number for any, so both are read there and never typed.
 */
export const WEAPON = {
  file: "weapon", header: WEAPON_HEADER, group: "smg", later: WEAPON_LATER, hisWord: WEAPON_HIS_WORD,
  old: { pellets: "WEAPONS[2].pellets", head_damage_multiplier: "T.headMult" },
};
/**
 * The rifle's hand-over, held as the SMG's is, from his Export's group `rifle`. Two of its names wait for their reader:
 * they bound and settle the spread each shot adds, and that is 0 for this gun, a value the game is built for. The kept
 * click's rule names no gun, so it is read as every gun's.
 */
export const RIFLE = {
  file: "rifle",
  header: { ...WEAPON_HEADER, id: "rifle" },
  group: "rifle",
  later: ["spread_max_rad", "spread_recovery_rad_per_s"],
  hisWord: [{ field: "click_kept_within_s", value: 0.15, word: "SANDBOX-RULES (a), taken as recommended by his answer of 2026-11-30, which names no gun" }],
  // No number of his: his Export has no falloff for this gun and the old one had none (legacy/shamble-core.js:110), so
  // it does its full damage as far as it reaches. A default for his veto, and said as one.
  defaults: ["falloff_start_m", "falloff_end_m", "falloff_min_share"].map((field) => ({ field, value: field === "falloff_min_share" ? 1 : 300, word: "the old rifle has no falloff" })),
  old: { pellets: "WEAPONS[0].pellets", head_damage_multiplier: "T.headMult" },
};
/**
 * The shotgun's hand-over, from his Export's group `shotgun`. Its rows stand here (`rows`) and not in the table, which
 * lies under `content/source/`: each of these names fills the field of its own name, and one is a value the game is
 * built for. They are read as the table's own are, so a row of the table for this group fills a field twice. The head's
 * number is the one exception the old game made, for this gun.
 */
export const SHOTGUN = {
  ...RIFLE,
  file: "shotgun",
  header: { ...WEAPON_HEADER, id: "shotgun" },
  group: "shotgun",
  rows: [
    ...[
      "fire_interval_s", "damage", "pellets", "magazine", "reload_time_s", "active_reload_window_start_pct", "active_reload_window_width_pct", "recoil_view_kick",
      "spread_rest_rad", "spread_rest_ads_rad", "range_m", "falloff_start_m", "falloff_end_m", "falloff_min_share", "sprint_to_fire_delay_s",
    ].map((field) => ({ export: `shotgun.${field}`, field })),
    { export: "shotgun.spread_per_shot_rad", must_be: 0 },
  ],
  defaults: [],
  old: { head_damage_multiplier: "WEAPONS[1].headMult" },
};
/** The game's guns, each with its own group of his Export and its own file. */
export const WEAPONS = [WEAPON, RIFLE, SHOTGUN];
/** The gun of `guns` whose group of his Export holds this row's place; none for a row of the movement table. */
const gunOf = (row, guns) => (typeof own(row, "export") === "string" ? guns.find(({ group }) => group === row.export.split(".")[0]) : undefined);
/**
 * The camera's hand-over (change-set 4c, step 4). The game's camera file starts from his Export once, written by
 * `write-camera`, and is tuned in the game from then on (his TUNE-HOME (b) of 2026-11-28): so `--check` leaves it out
 * and says so, and `write-camera` never writes over a file that is there. The file takes the Export's camera groups
 * name by name, less `CAMERA_LEFT_OUT`, and the rows of `CAMERA_SANDBOX_ROWS`. When the camera's kind gains fields,
 * `write-camera-fields` adds them to the file that is there and keeps every member it holds.
 */
// The format and version are the camera kind's own (crates/content/src/camera.rs; a test ties the two).
export const CAMERA_HEADER = { format: "shamble-camera", id: "follow", version: 3 };
// `mouse` holds the camera's turn per pixel; its follow rate lies in `camera_framing` (the turn by the mouse: his
// TURN-NOW (a) of 2026-11-30). `aim_down_sights` holds the sights camera's four numbers and its word (version 3,
// change-set 4d).
export const CAMERA_GROUPS = ["camera", "camera_framing", "mouse", "aim_down_sights"];
/**
 * The names of those groups that are no field of the camera, which the file does not take: three of the sights'
 * group. `ads_button` is the page's own binding (the aim is on the right mouse button, input/actions.ts);
 * `sight_line` is his sandbox's own drawing, which the game has no reader for; `ads_speed_multiplier` is the
 * movement table's (the hand-over table's row for it).
 */
export const CAMERA_LEFT_OUT = ["ads_button", "sight_line", "ads_speed_multiplier"];
/**
 * Not from his Export: numbers his sandbox keeps in its code (his NO-SOURCE (b) of 2026-11-28), each with its place
 * there. The first is how high above his feet the camera looks, and never his eye height. The second is how much of
 * the screen's half his feet and his head stay inside while he aims.
 */
export const CAMERA_SANDBOX_ROWS = [
  { field: "look_height_m", value: 1.2, sandbox: "src/camera.ts:81" },
  { field: "ads_view_margin", value: 0.92, sandbox: "src/camera.ts:10" },
];
/**
 * His own word since the camera started from his Export: a value he typed in the builder chat, which stands in the
 * game's camera file in place of his Export's. `replaces` is the Export's value his word took the place of, and
 * `cameraFills` refuses an Export whose value for that field is any other one: a later Export never brings its own
 * number back, and never loses a newer tuning of his either, before the question has gone to him. (Both numbers
 * were written here by a script from his saved message, never typed.)
 */
export const CAMERA_HIS_WORD = [{ field: "look_follow_rate_per_s", value: 5, replaces: 20.5, word: "his answers of 2026-11-29, item 1 (LOOK-FOLLOW)" }];
/**
 * The old game's camera presets as the camera file holds them (change-set 4c, step 5): each sets the four of the old
 * six values the camera table has a number's field for, by these names. The old `yaw` is in radians and the table's
 * turn in degrees, with the same sense (the old game's forward was (-sin, -cos) of its yaw, as the follow camera's is
 * of its turn): degrees = yaw x 180 / pi, rounded to six decimals, so a quarter of pi is exactly 45.
 * With the sights camera (change-set 4d) a preset holds two members more, `PRESET_SIGHTS`: its word for what the
 * camera does while he aims, the old style's own `adsCam`, and the slide's reach, the old game's one `foxPanMax` of
 * its table `T`: the reach in force under every old preset, since choosing a style set `adsCam` and never the
 * reach. (The old lens for the sights, `fovADS`, has no field: the camera table has one lens.)
 */
export const PRESET_FROM_OLD = { height_m: "camHeight", distance_m: "camBack", lens_vertical_fov_deg: "fov" };
export const PRESET_SIGHTS = ["ads_camera", "ads_slide_reach_m"];
export const presetTurn = (yaw) => Number(((yaw * 180) / Math.PI).toFixed(6));
/** A preset's id from the old game's own name for it on its button: lower case, a plus as "-plus". */
export const presetId = (name) => name.toLowerCase().replaceAll("+", "-plus");

/**
 * The words a camera value may be, by its name, and whether it may be a number instead: no angle override, or a
 * number of degrees; and the sights' three words (crates/content/src/camera.rs, `ADS_CAMERAS`), never a number.
 */
export const CAMERA_WORDS = { angle_override_deg: { words: ["auto"], number: true }, ads_camera: { words: ["pitch", "pan", "off"], number: false } };
/** The most bytes one read takes: far above any of these files. */
export const MAX_READ_BYTES = 1024 * 1024;

const sha256 = (text) => createHash("sha256").update(text).digest("hex");
const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const own = (object, key) => (isObject(object) && Object.hasOwn(object, key) ? object[key] : undefined);
/** A value as a line shows it: JSON's text, but a minus zero with its sign (JSON's own text for it is "0"). */
const shown = (value) => (Object.is(value, -0) ? "-0" : JSON.stringify(value));

/**
 * Every folder from `base` down to `file`'s own is a plain folder, never a link (`file` must lie under `base`):
 * so no link anywhere on the way, the content folder itself included, leads a read or a write elsewhere.
 */
function plainFolders(file, base, refused) {
  const relative = path.relative(base, path.dirname(file));
  if (relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) throw new Error(`${file} is not under ${base}: ${refused}`);
  let at = base;
  for (const part of ["", ...(relative === "" ? [] : relative.split(path.sep))]) {
    at = path.join(at, part);
    if (!lstatSync(at).isDirectory()) throw new Error(`${at} is a link or not a plain folder: ${refused}`);
  }
}

/**
 * A plain file's text: every folder from `base` down to it and the file itself are no links, and the file is at
 * most `MAX_READ_BYTES`. The file is opened without following a link (a link put in its place after the check is
 * refused there) and judged again by what was opened. Its path is first resolved as it reads, so the folders checked
 * and the file opened are one (a `link/..` in it is never followed: security-auditor's round 2).
 */
export function readPlain(file, base = path.dirname(file)) {
  file = path.resolve(file);
  plainFolders(file, base, "it is not read");
  if (!lstatSync(file).isFile()) throw new Error(`${file} is a link or not a plain file: it is not read`);
  const handle = openSync(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    if (!fstatSync(handle).isFile()) throw new Error(`${file} is not a plain file: it is not read`);
    const bytes = Buffer.alloc(MAX_READ_BYTES + 1);
    let length = 0;
    for (let read; length < bytes.length && (read = readSync(handle, bytes, length, bytes.length - length, null)) > 0; ) length += read;
    if (length > MAX_READ_BYTES) throw new Error(`${file} is larger than the ${MAX_READ_BYTES} bytes a read takes`);
    return bytes.subarray(0, length).toString("utf8");
  } finally {
    closeSync(handle);
  }
}

/**
 * Puts `text` in the target's place: written whole into a new file beside it (made only if no such file is there,
 * never through a link), then renamed over it. Every folder from `base` down to the target's must be there as a
 * plain folder, and whatever stands in the target's place must be a plain file.
 */
export function writePlain(file, text, base = path.dirname(file)) {
  file = path.resolve(file);
  plainFolders(file, base, "nothing is written");
  const there = lstatSync(file, { throwIfNoEntry: false });
  if (there !== undefined && !there.isFile()) throw new Error(`${file} is a link or not a plain file: nothing is written`);
  const fresh = path.join(path.dirname(file), `.${path.basename(file)}.new`);
  const handle = openSync(fresh, "wx");
  try {
    writeSync(handle, text);
    closeSync(handle);
    renameSync(fresh, file);
  } catch (error) {
    rmSync(fresh, { force: true });
    throw error;
  }
}

/**
 * His Export and the table, read and held against each other's rules. Throws, naming what is wrong: an Export whose
 * bytes are not the pinned ones or not the manifest's; one that is not a Testlines Export of version 1; one made at
 * another step rate than the game's 30, or with a warning of its own (his point f); a table that is not a table.
 */
export function readSource({ exportText, manifestText, tableText }, pinned = EXPORT_SHA256) {
  const found = sha256(exportText);
  if (found !== pinned) throw new Error(`the saved Export has sha256 ${found}, and this script hands over ${pinned}`);
  if (!manifestText.split("\n").includes(`sha256: ${found}`)) throw new Error("the manifest beside the Export does not name the Export's sha256");
  const exp = JSON.parse(exportText);
  if (own(exp, "format") !== "testlines-export" || own(exp, "format_version") !== 1) throw new Error("the saved file is not a Testlines Export of version 1");
  const rate = exportValue(exp, "simulation.step_rate_hz");
  if (rate !== 30) throw new Error(`the Export was made at ${JSON.stringify(rate)} steps a second, and the game runs at 30: it is not handed over`);
  const warnings = own(exp, "warnings");
  if (!Array.isArray(warnings) || warnings.length > 0) throw new Error(`the Export carries a warning of its own: ${JSON.stringify(warnings)}`);
  const table = JSON.parse(tableText);
  if (own(table, "format") !== "shamble-testlines-table" || own(table, "version") !== 1 || !Array.isArray(own(table, "rows"))) {
    throw new Error("the table is not a shamble-testlines-table of version 1 with rows");
  }
  return { exp, table };
}

/**
 * A row's keys: where the value stands in the Export, then either the field it fills or the value it must have; or,
 * for a number his sandbox keeps in its code and not in its Export (his NO-SOURCE (b) of 2026-11-28), no place in
 * the Export but the field, its `value` and its place in his sandbox (`sandbox`: file and lines).
 */
const ROW_KEYS = ["export", "field", "must_be", "old_game", "sandbox", "unit", "value", "what"];

/**
 * His Export's blocks beside its values, and how many steps a place in each has: `measured.<name>` (what it measured
 * on screen) and `constants.<group>.<name>` (the numbers its code keeps, by their group: the soldier's gun and the
 * Hornet's are two groups with one name in each).
 */
const BLOCK_STEPS = { measured: 2, constants: 3 };
/** The block a place names by its first step, or `null` for a place in the Export's values. */
const blockOf = (place) => (Object.hasOwn(BLOCK_STEPS, place.split(".")[0]) ? place.split(".")[0] : null);

/**
 * The value at `values.<group>.<name>` of the Export, or at a place in one of its blocks (`BLOCK_STEPS`), or nothing
 * when the Export has no such place. While the Export's values hold a group named as a block is, no place in that
 * block is read at all: a place names one value or none.
 */
function exportValue(exp, place) {
  const steps = typeof place === "string" ? place.split(".") : [];
  const block = typeof place === "string" ? blockOf(place) : null;
  if (block === null) return steps.length === 2 ? own(own(own(exp, "values"), steps[0]), steps[1]) : undefined;
  if (steps.length !== BLOCK_STEPS[block] || own(own(exp, "values"), block) !== undefined) return undefined;
  return steps.slice(1).reduce((at, step) => own(at, step), own(exp, block));
}

/**
 * Where a filled value comes from, as the check's lines name it: whose it is, and its place there. A value his word
 * set (`word`) is his word's, whether it replaced his Export's number or has no place in his Export; one nobody gave
 * is the default's (`byDefault`), and one read from the old game's table (`old`, its name there) is the old game's:
 * neither is said to be his.
 */
const fromWhere = ({ place, sandbox, word, byDefault, old }) => {
  if (old !== undefined) return ["the old game", old];
  if (word !== undefined) return [byDefault ? "the default" : "his word", word];
  return place === null ? ["his sandbox", sandbox] : ["his Export", blockOf(place) === null ? `values.${place}` : place];
};
/** A name a content file's member may have, which is none of its header's. */
const isField = (name, header) => typeof name === "string" && /^[a-z][a-z0-9_]{0,63}$/.test(name) && !Object.hasOwn(header, name);

/**
 * The table's rows, read strictly: `fills` (field, place or sandbox line, and value, for the rows that fill a field
 * of the content file) and one line in `problems` for everything a row may not be. A row has only the keys of
 * `ROW_KEYS`. A row with a place in the Export names a place the Export has, holds no value or sandbox line of its
 * own, and fills a field, named as a key is (never a path), with a finite number, or holds the Export to one value
 * (`must_be`: the step rate, stamina being on). A row with no place in the Export fills a field with its own finite
 * `value` and names its place in his sandbox. No field is filled twice. A row whose place lies in a gun's group of his
 * Export (`guns`) fills that gun's file and comes back under its group in `weapons`, apart from the movement table's
 * `fills`: each file holds a field once.
 */
export function readRows(exp, table, guns = WEAPONS) {
  const fills = [];
  const weapons = new Map(guns.map(({ group }) => [group, []]));
  const problems = [];
  for (const [at, row] of table.rows.entries()) {
    const fromSandbox = isObject(row) && !Object.hasOwn(row, "export");
    const gun = gunOf(row, guns);
    const into = gun === undefined ? fills : weapons.get(gun.group);
    const said = fromSandbox ? `row ${at + 1} (his sandbox's ${JSON.stringify(own(row, "field"))})` : `row ${at + 1} (${JSON.stringify(own(row, "export"))})`;
    const value = fromSandbox ? own(row, "value") : exportValue(exp, own(row, "export"));
    const extra = isObject(row) ? Object.keys(row).filter((key) => !ROW_KEYS.includes(key)) : ["not an object"];
    if (extra.length > 0) problems.push(`${said}: a row holds ${ROW_KEYS.join(", ")} and nothing else, not ${extra.join(", ")}`);
    else if (fromSandbox && (typeof row.sandbox !== "string" || row.sandbox.trim() === "" || Object.hasOwn(row, "must_be") || !Object.hasOwn(row, "field"))) {
      problems.push(`${said}: a row with no place in his Export fills a field with its own value and names its place in his sandbox`);
    } else if (!fromSandbox && (Object.hasOwn(row, "value") || Object.hasOwn(row, "sandbox"))) {
      problems.push(`${said}: a row with a place in his Export takes its value from there, with no value or sandbox line of its own`);
    } else if (value === undefined) problems.push(fromSandbox ? `${said}: it has no value` : `${said}: his Export has no such value`);
    else if (Object.hasOwn(row, "must_be") === Object.hasOwn(row, "field")) problems.push(`${said}: a row fills a field or holds the Export to a value, one of the two`);
    else if (Object.hasOwn(row, "must_be")) {
      if (!Object.is(value, row.must_be)) problems.push(`${said}: his Export has ${JSON.stringify(value)}, and the game is built for ${JSON.stringify(row.must_be)}`);
    } else if (!isField(row.field, gun?.header ?? HEADER)) {
      problems.push(`${said}: ${JSON.stringify(row.field)} is not a field's name`);
    } else if (typeof value !== "number" || !Number.isFinite(value)) problems.push(`${said}: ${JSON.stringify(value)} is not a number a content file can hold`);
    else if (into.some((fill) => fill.field === row.field)) problems.push(`${said}: the field ${row.field} is filled twice`);
    else into.push({ field: row.field, place: fromSandbox ? null : row.export, sandbox: fromSandbox ? row.sandbox : null, value });
  }
  return { fills, weapons, problems };
}

/** An object's own keys in the order of their bytes, as the game's writer orders them (the keys are ASCII). */
const sortedKeys = (object) => Object.fromEntries(Object.keys(object).sort().map((key) => [key, object[key]]));

/** The content file's text for these rows: the header and one member per filled field, as the game's writer writes it. */
export function contentText(fills, header = HEADER) {
  return `${JSON.stringify(sortedKeys({ ...header, ...Object.fromEntries(fills.map(({ field, value }) => [field, value])) }), null, 2)}\n`;
}

/**
 * The camera file's fields from his Export: every name of its camera groups but the ones left out (`leftOut`), each a
 * finite number or a word its name takes, then the sandbox rows. `problems` holds a line for everything else: a group
 * or a left-out name his Export does not have, a name that is no field's, a value no content file holds, a field
 * filled twice.
 */
export function cameraFills(exp, hisWord = CAMERA_HIS_WORD, leftOut = CAMERA_LEFT_OUT) {
  const fills = [];
  const problems = [];
  const group = (name) => own(own(exp, "values"), name);
  for (const name of CAMERA_GROUPS) {
    if (!isObject(group(name))) {
      problems.push(`his Export has no group ${name}`);
      continue;
    }
    for (const [field, value] of Object.entries(group(name))) {
      const place = `${name}.${field}`;
      if (leftOut.includes(field)) continue;
      const words = own(CAMERA_WORDS, field);
      const holds = (typeof value === "number" && Number.isFinite(value) && words?.number !== false) || (typeof value === "string" && words?.words.includes(value) === true);
      if (!/^[a-z][a-z0-9_]{0,63}$/.test(field) || Object.hasOwn(CAMERA_HEADER, field)) problems.push(`${place}: ${JSON.stringify(field)} is not a field's name`);
      else if (!holds) problems.push(`${place}: ${JSON.stringify(value)} is not a number a content file can hold, nor a word its field takes`);
      else if (fills.some((fill) => fill.field === field)) problems.push(`${place}: the field ${field} is filled twice`);
      else fills.push({ field, place, sandbox: null, value });
    }
  }
  for (const name of leftOut) {
    if (!CAMERA_GROUPS.some((at) => isObject(group(at)) && Object.hasOwn(group(at), name))) problems.push(`his Export has no ${name} to leave out`);
  }
  for (const { field, value, sandbox } of CAMERA_SANDBOX_ROWS) {
    if (fills.some((fill) => fill.field === field)) problems.push(`his sandbox's ${field}: the field is filled twice`);
    else fills.push({ field, place: null, sandbox, value });
  }
  layHisWord(fills, hisWord, problems, CAMERA_HEADER);
  return { fills, problems };
}

/**
 * His word since, laid over a file's fills. An entry with `replaces` takes the place of exactly the Export's value it
 * was said about, and of no other. An entry without it has no place in his Export: it fills a field of its own, which
 * no row or other entry fills, with a finite number. `byDefault` marks entries that are nobody's word.
 */
function layHisWord(fills, hisWord, problems, header, byDefault = false) {
  const said = byDefault ? "the default" : "his word";
  for (const entry of hisWord) {
    const { field, value, replaces, word } = entry;
    if (!Object.hasOwn(entry, "replaces")) {
      if (!isField(field, header)) problems.push(`${said}'s ${JSON.stringify(field)} is not a field's name`);
      else if (typeof value !== "number" || !Number.isFinite(value)) problems.push(`${said}'s ${field}: ${JSON.stringify(value)} is not a number a content file can hold`);
      else if (fills.some((at) => at.field === field)) problems.push(`${said}'s ${field}: the field is filled twice`);
      else fills.push({ field, place: null, sandbox: null, value, word, ...(byDefault && { byDefault }) });
      continue;
    }
    const fill = fills.find((at) => at.field === field && at.place !== null);
    if (fill === undefined) problems.push(`his word's ${field}: his Export holds no such number for it to replace`);
    else if (!Object.is(fill.value, replaces)) {
      problems.push(`his word's ${field}: his Export has ${JSON.stringify(fill.value)}, no longer the ${replaces} that his word (${word}) replaced with ${value}: ask him which holds`);
    } else {
      fill.value = value;
      fill.word = word;
    }
  }
}

/**
 * The numbers the old game's tables give a file, laid beside its other fills (`old` of a hand-over): each by its name
 * there, `TABLE.name`, or `TABLE[place].name` in a list.
 */
function layOld(fills, names, legacy, problems) {
  for (const [field, name] of Object.entries(names)) {
    const [, table, place, key] = /^([A-Z]+)(?:\[(\d+)\])?\.(\w+)$/.exec(name) ?? [];
    const values = own(own(own(legacy, "tables"), table), "values");
    const value = own(place === undefined ? values : Array.isArray(values) ? values[Number(place)] : undefined, key);
    if (typeof value !== "number" || !Number.isFinite(value)) problems.push(`the old game's ${name} is ${JSON.stringify(value)}, no number for ${field}`);
    else if (fills.some((at) => at.field === field)) problems.push(`the old game's ${field}: the field is filled twice`);
    else fills.push({ field, place: null, sandbox: null, value, old: name });
  }
}

/**
 * The gun's file from his Export through the table: the rows of the gun's group (`readRows`), the table's and the
 * gun's own (`gun.rows`), then his decisions since (`gun.hisWord`), the old game's numbers (`gun.old`, from `legacy`)
 * and, last, what none of them gives (`gun.defaults`). The group is walked name by name, so that no
 * number of the gun stands unread and unseen:
 * `problems` holds a line for an Export without the group, for a name with neither a row nor a place among the names
 * that wait for their reader (`gun.later`), for a name with both, and for a waiting name his Export lacks.
 */
export function weaponFills(exp, table, gun = WEAPON, guns = WEAPONS, legacy = undefined) {
  const all = [...table.rows, ...(gun.rows ?? [])];
  const { weapons, problems: refused } = readRows(exp, { ...table, rows: all }, [...guns, gun]);
  const fills = weapons.get(gun.group).map((fill) => ({ ...fill }));
  const problems = [...refused];
  const group = own(own(exp, "values"), gun.group);
  if (!isObject(group)) return { fills, problems: [...problems, `his Export has no group ${gun.group}`] };
  const rows = all.map((row) => own(row, "export"));
  for (const name of Object.keys(group)) {
    const read = rows.includes(`${gun.group}.${name}`);
    if (read && gun.later.includes(name)) problems.push(`${gun.group}.${name} has a row and stands among the names that wait for their reader: one of the two`);
    else if (!read && !gun.later.includes(name)) problems.push(`his Export's ${gun.group}.${name} has no row, and is none of the names that wait for their reader`);
  }
  for (const name of gun.later) {
    if (!Object.hasOwn(group, name)) problems.push(`his Export has no ${gun.group}.${name} to wait for its reader`);
  }
  layHisWord(fills, gun.hisWord, problems, gun.header);
  layOld(fills, gun.old ?? {}, legacy, problems);
  layHisWord(fills, gun.defaults ?? [], problems, gun.header, true);
  return { fills, problems };
}

/**
 * The old game's five camera presets, from its extracted tables (`docs/legacy-tuning.json`, `CAM_STYLES`) and their
 * names from its own page's buttons (`legacy/index.html`, `dvCam1` to `dvCam5`): never typed. Each carries its
 * style's own word for the sights' camera (`adsCam`) and the old game's one slide reach (`T.foxPanMax`). `problems`
 * holds a line for a preset without a name, a number, a word of the three or an id a content file can hold.
 */
export function cameraPresets(legacy, legacyPage) {
  const presets = [];
  const problems = [];
  const styles = own(own(own(legacy, "tables"), "CAM_STYLES"), "values");
  if (!isObject(styles)) return { presets, problems: ["the old game's tables hold no CAM_STYLES"] };
  const reach = own(own(own(own(legacy, "tables"), "T"), "values"), "foxPanMax");
  if (typeof reach !== "number" || !Number.isFinite(reach)) return { presets, problems: ["the old game's table T holds no foxPanMax, the slide's reach of every old preset"] };
  for (const [number, style] of Object.entries(styles)) {
    const name = new RegExp(`id="dvCam${number}"[^>]*>([^<]+)<`).exec(legacyPage)?.[1];
    const id = typeof name === "string" ? presetId(name) : "";
    const values = Object.fromEntries(Object.entries(PRESET_FROM_OLD).map(([field, old]) => [field, own(style, old)]));
    values.turn_deg = typeof own(style, "yaw") === "number" ? presetTurn(style.yaw) : undefined;
    values.ads_slide_reach_m = reach;
    const word = own(style, "adsCam");
    if (!/^[a-z0-9][a-z0-9_-]{0,63}$/.test(id)) problems.push(`CAM_STYLES ${number}: the old page names no preset for it that an id can hold (${JSON.stringify(name)})`);
    else if (presets.some((preset) => preset.id === id)) problems.push(`CAM_STYLES ${number}: the id ${id} stands twice`);
    else if (Object.values(values).some((value) => typeof value !== "number" || !Number.isFinite(value))) problems.push(`CAM_STYLES ${number} (${id}): ${JSON.stringify(values)} are not five numbers`);
    else if (!CAMERA_WORDS.ads_camera.words.includes(word)) problems.push(`CAM_STYLES ${number} (${id}): its adsCam ${JSON.stringify(word)} is no word of the sights' camera`);
    else presets.push(sortedKeys({ id, ...values, ads_camera: word }));
  }
  return { presets, problems };
}

/** The camera file's text: the header, one member per filled field and the presets, as the game's writer writes it. */
export function cameraText(fills, presets) {
  return `${JSON.stringify(sortedKeys({ ...CAMERA_HEADER, ...Object.fromEntries(fills.map(({ field, value }) => [field, value])), presets }), null, 2)}\n`;
}

/**
 * The camera file's text with its presets replaced by these and every other byte kept: the file must be in the
 * writer's form already (so that writing it again changes nothing else), or this throws and nothing is written.
 */
export function withPresets(text, presets) {
  const table = JSON.parse(text);
  if (!isObject(table)) throw new Error("the camera file is not an object");
  const form = (value) => `${JSON.stringify(sortedKeys(value), null, 2)}\n`;
  if (form(table) !== text) throw new Error("the camera file is not in the writer's form: nothing is written");
  return form({ ...table, presets });
}

/**
 * The camera file's text with the fields it lacks added from `fills` and its version made the header's, every member
 * it holds kept as it is: a value tuned in the game, or his word, stays. It is the one way a camera file of an older
 * version is brought up to date (the game's own, or a text he copied from an earlier build's panel). `added` names
 * what joined. The file must be in the writer's form, carry the header's format and id and no newer version, and
 * hold no member that no fill names, or this throws and nothing is written.
 * Its presets gain what they lack of `PRESET_SIGHTS`, each from the old game's preset of its own id (`old`, from
 * `cameraPresets`), every member a preset holds kept as it is. A preset that lacks one and is none of the old
 * game's has nowhere to take it from: this throws and nothing is written.
 */
export function withFields(text, fills, header = CAMERA_HEADER, old = []) {
  const table = JSON.parse(text);
  if (!isObject(table)) throw new Error("the camera file is not an object");
  const form = (value) => `${JSON.stringify(sortedKeys(value), null, 2)}\n`;
  if (form(table) !== text) throw new Error("the camera file is not in the writer's form: nothing is written");
  for (const key of ["format", "id"]) {
    if (!Object.is(own(table, key), header[key])) throw new Error(`the camera file's ${key} is ${JSON.stringify(own(table, key))}, not ${JSON.stringify(header[key])}: nothing is written`);
  }
  const version = own(table, "version");
  if (!Number.isInteger(version) || version < 1 || version > header.version) {
    throw new Error(`the camera file's version is ${JSON.stringify(version)}, and this tool writes version ${header.version}: nothing is written`);
  }
  const strangers = Object.keys(table).filter((key) => !Object.hasOwn(header, key) && key !== "presets" && !fills.some(({ field }) => field === key));
  if (strangers.length > 0) throw new Error(`the camera file holds ${strangers.join(", ")}, which no value of his names: nothing is written`);
  const added = fills.filter(({ field }) => !Object.hasOwn(table, field));
  const members = Object.fromEntries(added.map(({ field, value }) => [field, value]));
  const held = own(table, "presets");
  if (!Array.isArray(held) || !held.every(isObject)) throw new Error("the camera file's presets are no list of presets: nothing is written");
  const presets = held.map((preset) => {
    const lacks = PRESET_SIGHTS.filter((name) => !Object.hasOwn(preset, name));
    if (lacks.length === 0) return preset;
    const from = old.find((at) => at.id === own(preset, "id"));
    if (from === undefined) throw new Error(`the camera file's preset ${JSON.stringify(own(preset, "id"))} lacks ${lacks.join(" and ")} and is none of the old game's: nothing is written`);
    return sortedKeys({ ...preset, ...Object.fromEntries(lacks.map((name) => [name, from[name]])) });
  });
  return { text: form({ ...table, ...members, presets, version: header.version }), added: added.map(({ field }) => field) };
}

/**
 * Where the content file differs from his Export through the table, one line each; empty when it holds exactly his
 * values. Numbers are compared as numbers, bit for bit (`Object.is`), so a value one step of a double away is
 * found; a field no row fills and a row whose field is missing are found by name; and the text itself must be the
 * one `write` gives, so nothing else can differ either.
 */
export function checkProblems(exp, table, text) {
  const { fills, problems } = readRows(exp, table);
  return problems.length > 0 ? problems : fileProblems(PATHS.target, HEADER, fills, text, "write");
}

/**
 * The same for the gun's file: where it differs from his Export through the table's rows of the gun's group and his
 * decisions since, one line each; a table or an Export the hand-over refuses is said first, and nothing else.
 */
export function weaponProblems(exp, table, text, gun = WEAPON, legacy = undefined) {
  const { fills, problems } = weaponFills(exp, table, gun, WEAPONS, legacy);
  return problems.length > 0 ? problems : fileProblems(PATHS[gun.file], gun.header, fills, text, "write-weapon");
}

/** Where the text of `file` differs from its header and fills, one line each: what `mode` writes is the one text. */
function fileProblems(file, header, fills, text, mode) {
  let content;
  try {
    content = JSON.parse(text);
  } catch (error) {
    return [`${file} is not JSON: ${error.message}`];
  }
  if (!isObject(content)) return [`${file} is not an object`];
  const lines = [];
  for (const [key, value] of Object.entries(header)) {
    if (!Object.is(own(content, key), value)) lines.push(`${file}: ${key} is ${JSON.stringify(own(content, key))}, not ${JSON.stringify(value)}`);
  }
  for (const fill of fills) {
    const { field, value } = fill;
    const [whose, where] = fromWhere(fill);
    if (!Object.hasOwn(content, field)) lines.push(`${file} has no ${field} (${whose}'s ${where})`);
    else if (!Object.is(content[field], value)) lines.push(`${file}: ${field} is ${shown(content[field])}, and ${whose} has ${shown(value)} (${where})`);
  }
  for (const key of Object.keys(content)) {
    if (!Object.hasOwn(header, key) && !fills.some(({ field }) => field === key)) lines.push(`${file}: no row of the table fills ${key}`);
  }
  if (lines.length === 0 && text !== contentText(fills, header)) lines.push(`${file} holds his values and is not the text \`${mode}\` gives (its form differs)`);
  return lines;
}

/**
 * His Export's `old_game_terms` against the old game's tables (`docs/legacy-tuning.json`): the names that are
 * `equal`, the ones that are `different` (his tunings: the list he confirms, his point 8c), and the ones with
 * `noCounterpart`. A name is looked up as `TABLE.a.b`; in a table whose values are a list the next step is an
 * entry's id; a note in brackets is not part of the name ("(deg)": the old value is in radians). The Export
 * rounds these names to 3, 4, 5 or 6 decimals: a value is equal when the old one, rounded to one of those, is it.
 */
export function compareOld(exp, legacy) {
  const result = { equal: [], different: [], noCounterpart: [] };
  for (const [name, value] of Object.entries(own(exp, "old_game_terms") ?? {})) {
    const note = /\s\(([^)]*)\)$/.exec(name)?.[1] ?? "";
    const [table, ...steps] = name.replace(/\s\([^)]*\)$/, "").split(".");
    let at = own(own(own(legacy, "tables"), table), "values");
    for (const step of steps) at = Array.isArray(at) ? at.find((entry) => own(entry, "id") === step) : own(at, step);
    if (typeof at !== "number") {
      result.noCounterpart.push(`${name} = ${JSON.stringify(value)}`);
      continue;
    }
    const old = note === "deg" ? (at * 180) / Math.PI : at;
    const same = typeof value === "number" && [3, 4, 5, 6].some((digits) => Number(old.toFixed(digits)) === value);
    const shown = note === "deg" ? `${at} rad = ${Number(old.toFixed(4))} deg` : `${at}`;
    if (same) result.equal.push(`${name} = ${value}`);
    else result.different.push(`${name}: the old game ${shown}; his Export ${JSON.stringify(value)}`);
  }
  return result;
}

/**
 * The table as people read it, printed from the table's own rows and the Export's own values. A row of a gun's
 * group names that gun's file before its field; every other field is the movement table's.
 */
export function tableMarkdown(exp, table, guns = WEAPONS) {
  const cell = (value) => (value === undefined ? "" : String(value).replaceAll("|", "\\|"));
  const rows = table.rows.map((row) => {
    const gun = gunOf(row, guns);
    const field = gun === undefined ? `\`${row.field}\`` : `\`weapons/${gun.header.id}.json\`: \`${row.field}\``;
    const goes = Object.hasOwn(row, "field") ? field : `must be ${JSON.stringify(row.must_be)}`;
    const where = Object.hasOwn(row, "export") ? `\`${cell(row.export)}\`` : `his sandbox: ${cell(row.sandbox)}`;
    const value = Object.hasOwn(row, "export") ? exportValue(exp, row.export) : row.value;
    return `| ${where} | ${cell(row.unit)} | ${cell(row.old_game)} | ${cell(row.what)} | ${goes} | ${cell(JSON.stringify(value))} |`;
  });
  return ["| His Export (`values.`..., `measured.`... or `constants.`...), or his sandbox | Unit | The old game's name | What it is | In `movement/soldier.json`, or the file named | His value |", "|---|---|---|---|---|---|", ...rows].join("\n");
}

/** One mode of the script on the files of `paths` under `base`. Returns what to print; throws what stops it. */
export function run(mode, base = root, paths = PATHS, pinned = EXPORT_SHA256, hisWord = CAMERA_HIS_WORD, guns = WEAPONS, moves = MOVEMENT) {
  // Every folder from `base` down is held to be no link, the content folder included.
  const read = (name) => readPlain(path.join(base, paths[name]), base);
  const { exp, table } = readSource({ exportText: read("export"), manifestText: read("manifest"), tableText: read("table") }, pinned);
  if (mode === "compare-old") {
    const { equal, different, noCounterpart } = compareOld(exp, JSON.parse(read("legacy")));
    return [`DIFFERENT (${different.length}): his tunings, for him to confirm`, ...different, "", `NO COUNTERPART in the old game's tables (${noCounterpart.length})`, ...noCounterpart, "", `EQUAL (${equal.length})`, ...equal].join("\n");
  }
  if (mode === "table") return tableMarkdown(exp, table, guns);
  const { fills, problems } = readRows(exp, table, guns);
  layHisWord(fills, moves.hisWord ?? [], problems, HEADER);
  const legacy = [moves, ...guns].some(({ old }) => old !== undefined) ? JSON.parse(read("legacy")) : undefined;
  layOld(fills, moves.old ?? {}, legacy, problems);
  layHisWord(fills, moves.defaults ?? [], problems, HEADER, true);
  if (mode === "write") {
    if (problems.length > 0) throw new Error(`the table is refused, nothing is written:\n  ${problems.join("\n  ")}`);
    writePlain(path.join(base, paths.target), contentText(fills), base);
    return `${paths.target}: ${counted(fills, pinned)}, written`;
  }
  if (mode === "write-weapon") {
    // A gun's file is his Export's and his decisions' as the movement table is his Export's: written whole each time.
    if (guns.length === 0) throw new Error("this hand-over names no gun group: nothing is written");
    const made = guns.map((gun) => ({ gun, ...weaponFills(exp, table, gun, guns, legacy) }));
    for (const { problems: refused } of made) if (refused.length > 0) throw new Error(`the gun is refused, nothing is written:\n  ${refused.join("\n  ")}`);
    for (const { gun, fills: of } of made) writePlain(path.join(base, paths[gun.file]), contentText(of, gun.header), base);
    return made.map(({ gun, fills: of }) => `${paths[gun.file]}: ${counted(of, pinned)}, written`).join("\n");
  }
  if (mode === "write-camera") {
    const camera = cameraFills(exp, hisWord);
    if (camera.problems.length > 0) throw new Error(`the camera is refused, nothing is written:\n  ${camera.problems.join("\n  ")}`);
    const file = path.join(base, paths.camera);
    if (lstatSync(path.resolve(file), { throwIfNoEntry: false }) !== undefined) {
      throw new Error(`${paths.camera} is there already: the camera started from his Export once and that file is its home now; nothing is written`);
    }
    const old = cameraPresets(JSON.parse(read("legacy")), read("legacyPage"));
    if (old.problems.length > 0) throw new Error(`the old presets are refused, nothing is written:\n  ${old.problems.join("\n  ")}`);
    writePlain(file, cameraText(camera.fills, old.presets), base);
    return `${paths.camera}: ${counted(camera.fills, pinned)}, and the old game's ${old.presets.length} presets, written once`;
  }
  if (mode === "write-camera-presets") {
    // The one way a camera file that is there is written again: its presets alone, every other byte kept.
    const old = cameraPresets(JSON.parse(read("legacy")), read("legacyPage"));
    if (old.problems.length > 0) throw new Error(`the old presets are refused, nothing is written:\n  ${old.problems.join("\n  ")}`);
    writePlain(path.join(base, paths.camera), withPresets(read("camera"), old.presets), base);
    return `${paths.camera}: the old game's ${old.presets.length} presets (${old.presets.map(({ id }) => id).join(", ")}), every other byte kept`;
  }
  if (mode === "write-camera-fields") {
    // The one way a camera file that is there gains the fields a newer kind brought: every member it holds is kept.
    const camera = cameraFills(exp, hisWord);
    if (camera.problems.length > 0) throw new Error(`the camera is refused, nothing is written:\n  ${camera.problems.join("\n  ")}`);
    const before = read("camera");
    const old = cameraPresets(JSON.parse(read("legacy")), read("legacyPage"));
    if (old.problems.length > 0) throw new Error(`the old presets are refused, nothing is written:\n  ${old.problems.join("\n  ")}`);
    const { text, added } = withFields(before, camera.fills, CAMERA_HEADER, old.presets);
    if (text === before) return `${paths.camera}: it holds every field at version ${CAMERA_HEADER.version} already; nothing is written`;
    writePlain(path.join(base, paths.camera), text, base);
    return `${paths.camera}: ${added.length} added (${added.join(", ")}), version ${CAMERA_HEADER.version}, every member it held kept`;
  }
  if (mode !== "--check") throw new Error("usage: testlines.mjs --check | write | write-weapon | write-camera | write-camera-presets | write-camera-fields | compare-old | table");
  // A refused table is said once and stops the check; else each file's own lines, the movement table's first.
  const lines = problems.length > 0 ? problems : fileProblems(PATHS.target, HEADER, fills, read("target"), "write");
  const made = problems.length > 0 ? [] : guns.map((gun) => ({ gun, ...weaponFills(exp, table, gun, guns, legacy) }));
  for (const { gun, fills: of, problems: refused } of made) lines.push(...(refused.length > 0 ? refused : fileProblems(PATHS[gun.file], gun.header, of, read(gun.file), "write-weapon")));
  if (lines.length > 0) throw new Error(`the content is not his Export's and his sandbox's as the table names them:\n  ${lines.join("\n  ")}`);
  const said = [`${paths.target}: ${counted(fills, pinned)}, each as the table and his word name it`];
  for (const { gun, fills: of } of made) said.push(`${paths[gun.file]}: ${counted(of, pinned)}, each as the table and his word name it`);
  return [...said, CAMERA_NOT_CHECKED(paths)].join("\n");
}

/** What the check says of the camera file: it is left out, and why. */
export const CAMERA_NOT_CHECKED = (paths = PATHS) =>
  `${paths.camera}: left out of this check: its values started from his Export once and are tuned in the game from then on`;

/**
 * How many values a file holds, and from where: his Export (by its sha256), his sandbox, his own word since in the
 * place of an Export's number, his word alone (a number with no place in his Export or his sandbox), the old game's
 * table, and a default.
 */
function counted(fills, pinned) {
  const fromSandbox = fills.filter(({ place, sandbox }) => place === null && sandbox !== null).length;
  const defaults = fills.filter(({ byDefault }) => byDefault).length;
  const old = fills.filter((fill) => fill.old !== undefined).length;
  const alone = fills.filter(({ place, sandbox }) => place === null && sandbox === null).length - defaults - old;
  const replaced = fills.filter(({ place, word }) => place !== null && word !== undefined).length;
  const since = replaced > 0 ? `, ${replaced} of his Export's replaced by his word since` : "";
  const beside = (alone > 0 ? `, and ${alone} by his word alone` : "") + (old > 0 ? `, and ${old} from the old game's table` : "") + (defaults > 0 ? `, and ${defaults} a default for his veto` : "");
  return `${fills.length} values, ${fills.length - fromSandbox - alone - old - defaults} from his Export (sha256 ${pinned.slice(0, 8)}...) and ${fromSandbox} from his sandbox${since}${beside}`;
}

if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(run(process.argv.length === 3 ? process.argv[2] : ""));
  } catch (error) {
    console.error(`testlines: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
}
