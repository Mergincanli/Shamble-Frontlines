// The old game's tuning file accounted for, value by value (PM-0005-14), from the repository's root:
//
//   node packages/client/scripts/legacy-report.mjs [--out]
//
// Every value of docs/legacy-tuning.json gets one fate from the reviewed list crates/devtools/vectors/legacy-fates.txt,
// whose header says what each fate means. This script finds the value's line, reads the game's own file where the line
// names one, and stops at the first thing that does not add up: a value with no line, a line that matches nothing or
// stands twice, a kept value that is not the same to the bit, a converted one its rule does not give, a key the game's
// files do not have. It prints the counts; `--out` also writes every row to .gate/legacy-report.txt (not in git).

import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readPlain, TUNING, writePlain } from "./legacy-extract.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
export const FATES = path.join(root, "crates/devtools/vectors/legacy-fates.txt");
const OUT = path.join(root, ".gate/legacy-report.txt");
const EXPORT = "content/source/testlines-export.json";
/** When a value that waits comes in (the list's header says what each one is). */
const WHEN = ["shoot-2", "throw", "feel", "guns", "picture", "slice-2", "slice-4", "slice-5"];
/** The old game's names for what the game's files name anew. */
const NAMES = new Map([[1, "classic"], [2, "tactical"], [3, "iso"], [4, "iso-plus"], [5, "foxhole"], ["shabzon", "smg"], ["amk", "rifle"]]);
/** How a value was brought over into another unit; the game's file holds it to 3 decimals. */
const RULES = {
  "ln10/x": (x) => Math.LN10 / x,
  "1/x": (x) => 1 / x,
  "100x": (x) => 100 * x,
  degrees: (x) => (x * 180) / Math.PI,
  rounded: (x) => x,
  "x²/2g + step": (x, T) => (x * x) / (2 * T.gravity) + T.stepUp,
  renamed: (x) => NAMES.get(x),
};

/** Every value under `value` with its path, in the file's order; an empty list or object is a value of its own. */
function* leaves(value, at) {
  const entries = value !== null && typeof value === "object" ? Object.entries(value) : [];
  if (entries.length === 0) yield [at, value];
  for (const [key, inner] of entries) yield* leaves(inner, Array.isArray(value) ? `${at}[${key}]` : `${at}.${key}`);
}

/** The value at `key` (`presets[0].height_m`) of one of the game's files. */
function valueAt(read, file, key) {
  const value = key.match(/[^.[\]]+/g).reduce((inner, part) => inner?.[part], read(file));
  if (value === undefined || typeof value === "object") throw new Error(`${file} has no value at ${key}`);
  return value;
}

/** The list's lines by path. Look and state tables may take one line (`ANIM.**`), and so may a map's changes (`boot TBOX`). */
function lines(list) {
  const fates = new Map();
  for (const line of list.split("\n").filter((line) => line !== "" && !line.startsWith("#"))) {
    const [at, fate, to, why, more] = line.split("\t");
    if (!why || more !== undefined || fates.has(at)) throw new Error(`the list has a line that is not its four parts, or a path twice: ${line}`);
    if (at.endsWith(".**") !== ["look", "state"].includes(fate) || at.startsWith("boot ") !== (fate === "map")) throw new Error(`${at} may not be ${fate}`);
    fates.set(at, { at, fate, to, why, used: 0 });
  }
  return fates;
}

/** What the game holds for a value, checked by its fate: nothing for one that waits or is dropped. */
function held({ at, fate, to, why }, old, T, read) {
  const wrong = (words) => new Error(`${at}: ${words}`);
  if (["look", "state", "map"].includes(fate)) return "-";
  if (fate === "waits" && WHEN.includes(to)) return "-";
  const decided = /^[A-Z]+(-[A-Z]+)+$/.test(why);
  if (fate === "dropped" && (decided || why === "never read")) return "-";
  if (!["kept", "converted"].includes(fate) && !(fate === "replaced" && (decided || why.startsWith("Export ")))) throw wrong(`no such fate, time or reason: ${fate}, ${to}, ${why}`);
  const values = to.split(", ").map((one) => valueAt(read, ...one.split("#")));
  for (const value of values) {
    if (fate !== "replaced" && typeof value !== typeof old && why !== "renamed") throw wrong(`${old} against ${value}`);
    if (fate === "kept" && !Object.is(value, old)) throw wrong(`kept, but ${old} became ${value}`);
    if (fate === "replaced" && Object.is(value, old)) throw wrong(`replaced, but still ${old}`);
    if (fate === "replaced" && why.startsWith("Export ") && valueAt(read, EXPORT, why.slice(7)) !== value) throw wrong(`${value} is not his Export's`);
    if (fate !== "converted") continue;
    const made = RULES[why]?.(old, T);
    if (made === undefined || (typeof made === "number" ? !(Math.abs(made - value) <= 0.0005) : made !== value)) throw wrong(`${why} of ${old} is ${made}, not ${value}`);
  }
  return values.map((value) => JSON.stringify(value)).join(", ");
}

/** The whole report for a tuning file's bytes, the list's text and a reader of the game's files: its rows, one a value,
 *  and its counts. */
export function report(bytes, list, read) {
  const tuning = JSON.parse(bytes.toString("utf8"));
  const fates = lines(list);
  const rows = [];
  const counts = {};
  const add = (kind, name, at, value, tries) => {
    const line = tries.map((one) => fates.get(one)).find((one) => one !== undefined);
    if (line === undefined) throw new Error(`${name}${at} is not accounted for: ${FATES.slice(root.length + 1)} has no line for it`);
    line.used += 1;
    const now = held(line, value, tuning.tables.T.values, read);
    const fate = line.fate === "waits" ? `waits ${line.to}` : line.fate;
    counts[kind] ??= {};
    counts[kind][fate] = (counts[kind][fate] ?? 0) + 1;
    rows.push([name + at, tuning.tables[at.match(/^\w+/)[0]].where, kind, fate, JSON.stringify(value), line.to, now, line.why].join("\t"));
  };
  const table = (at) => at.match(/^\w+/)[0];
  for (const [name, { group, values }] of Object.entries(tuning.tables)) {
    for (const [at, value] of leaves(values, name)) {
      const whole = ["look", "state"].includes(group) ? [`${name}.**`] : [];
      // An exact place wins over `[*]`: one gun of a list may have come over while the others wait.
      add(value !== null && typeof value === "object" ? "empty" : group, "", at, value, [at, at.replace(/\[\d+\]/g, "[*]"), ...whole]);
    }
  }
  for (const [map, changes] of Object.entries(tuning.boot_changes)) {
    for (const { path: at, to } of changes) add("map change", `${map} `, at, to, [`boot ${table(at)}`, `${table(at)}.**`]);
  }
  for (const at of tuning.skipped) add("function", "", at, null, [`${table(at)}.**`]);
  const unused = [...fates.values()].filter((line) => line.used === 0).map((line) => line.at);
  if (unused.length > 0) throw new Error(`the list has lines that match nothing: ${unused.join(", ")}`);
  const total = (of) => Object.values(of).reduce((sum, count) => sum + count, 0);
  const each = Object.entries(counts).map(([kind, of]) => `${kind} ${total(of)}: ${Object.entries(of).sort().map(([fate, count]) => `${fate} ${count}`).join(", ")}`);
  return { rows, counts: [`docs/legacy-tuning.json ${createHash("sha256").update(bytes).digest("hex")}`, ...each] };
}

/** The report of the committed files. */
export function committed() {
  const files = new Map();
  const read = (file) => {
    if (!files.has(file)) files.set(file, JSON.parse(readPlain(path.join(root, file)).toString("utf8")));
    return files.get(file);
  };
  return report(readPlain(TUNING), readPlain(FATES).toString("utf8"), read);
}

if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  try {
    if (args.length > 1 || (args.length === 1 && args[0] !== "--out")) throw new Error(`unknown option: ${args.join(" ")}`);
    const { rows, counts } = committed();
    console.log(counts.join("\n"));
    if (args.length === 1) writePlain(OUT, `${[...counts, "", ...rows].join("\n")}\n`);
  } catch (error) {
    console.error(`legacy-report: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
}
