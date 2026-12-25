// The model checker's command without Node in it: the arguments read, his budget row found, the file checked, and
// the result as lines and an exit code. tools/model-check.mjs gives it the arguments, a way to read a file and the
// text of budgets.json, and prints what comes back; the tests give it the same from memory. Its types are in
// model-check-run.d.mts.

import { isRecord } from "./glb.mjs";
import { checkModel, MARKS } from "./model-check.mjs";

/** How the command is called. */
export const USAGE =
  "usage: node tools/model-check.mjs <file.glb> --class <row> [--slots a,b] [--sockets a,b] [--held-gun] [--eject-forward x,y,z --eject-up x,y,z] [--test-box <node>] [--json]";

/** The exit codes: 0 for PASS or WARN, 1 for FAIL, 2 for a file that cannot be opened or a wrong call, 3 for HELD. */
export const EXIT = { ok: 0, fail: 1, call: 2, held: 3 };

const WITH_VALUE = ["--class", "--slots", "--sockets", "--eject-forward", "--eject-up", "--test-box"];
const ALONE = ["--held-gun", "--json"];
const isLevel = (word) => word === "warn" || word === "fail";
const isCount = (value) => Number.isInteger(value) && value >= 0;
const listOf = (text) => text.split(",").map((part) => part.trim()).filter((part) => part !== "");

/** The budget rows by class, from the text of budgets.json; or the problem with that text. */
export function readBudgets(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return { problem: "the budgets file does not parse as JSON" };
  }
  if (!isRecord(data) || !Array.isArray(data.rows) || !isLevel(data.above_aim_for) || !isLevel(data.above_look_out)) return { problem: "the budgets file has no rows, or no warn or fail for its two lines" };
  const rows = new Map();
  for (const row of data.rows) {
    const whole = isRecord(row) && typeof row.class === "string" && typeof row.asset === "string" && Array.isArray(row.aim_for) && row.aim_for.length === 2 && row.aim_for.every(isCount) && isCount(row.look_out_above);
    if (!whole || row.aim_for[0] > row.aim_for[1] || row.aim_for[1] > row.look_out_above || rows.has(row.class)) return { problem: "the budgets file has a row that is not whole, or a class twice" };
    rows.set(row.class, { asset: row.asset, aimForMost: row.aim_for[1], lookOutAbove: row.look_out_above, aboveAimFor: data.above_aim_for, aboveLookOut: data.above_look_out });
  }
  return { rows };
}

/** Three numbers from "x,y,z", or null. */
function vectorOf(text) {
  const parts = listOf(text).map(Number);
  return parts.length === 3 && parts.every(Number.isFinite) ? parts : null;
}

/** The call's arguments read, or what is wrong with them. */
function readArgs(args) {
  const values = new Map();
  const files = [];
  for (let at = 0; at < args.length; at += 1) {
    const word = args[at];
    if (!word.startsWith("--")) files.push(word);
    else if (values.has(word)) return { problem: `${word} is given twice` };
    else if (ALONE.includes(word)) values.set(word, "");
    else if (!WITH_VALUE.includes(word)) return { problem: `${word} is no option of this command` };
    else if (at + 1 >= args.length || args[at + 1].startsWith("--")) return { problem: `${word} needs a value` };
    else values.set(word, args[(at += 1)]);
  }
  if (files.length !== 1) return { problem: `one file is checked at a time, and ${files.length} were named` };
  const className = values.get("--class");
  if (className === undefined) return { problem: "--class names the file's budget row, and is missing" };
  const forward = values.get("--eject-forward");
  const up = values.get("--eject-up");
  if ((forward === undefined) !== (up === undefined)) return { problem: "--eject-forward and --eject-up come together" };
  const ejectFrame = forward === undefined || up === undefined ? undefined : { forward: vectorOf(forward), up: vectorOf(up) };
  if (ejectFrame !== undefined && (ejectFrame.forward === null || ejectFrame.up === null)) return { problem: "--eject-forward and --eject-up each take three numbers, as x,y,z" };
  return {
    file: files[0],
    className,
    json: values.has("--json"),
    entry: {
      slots: listOf(values.get("--slots") ?? ""),
      sockets: listOf(values.get("--sockets") ?? ""),
      heldGun: values.has("--held-gun"),
      ...(ejectFrame === undefined ? {} : { ejectFrame }),
      ...(values.has("--test-box") ? { testBox: values.get("--test-box") } : {}),
    },
  };
}

const LEVEL_WORDS = { fail: "FAIL", held: "HELD", warn: "WARN", note: "note" };

/** The findings of one mark as lines, under a heading that says how many there are. */
function section(heading, findings, none) {
  const judged = findings.filter((finding) => finding.level !== "note").length;
  const count = judged === 0 ? none : `${judged} finding${judged === 1 ? "" : "s"}`;
  return [`${heading}: ${count}`, ...findings.map((finding) => `  ${LEVEL_WORDS[finding.level].padEnd(4)}  ${finding.text}`)];
}

/** The result as the lines a person reads. */
function report(read, row, result) {
  const of = (mark) => result.findings.filter((finding) => finding.mark === mark);
  const lines = [`model-check: ${read.file} as ${read.className} (${row.asset}): ${result.verdict}`];
  for (const [mark, id] of MARKS) {
    const heading = mark === "3" ? `J half of mark 3 (${id}), only its line that no node is named root` : `J half of mark ${mark} (${id})`;
    if (result.read || mark === "1") lines.push(...section(heading, of(mark), "no finding on this file"));
    else lines.push(`${heading}: not checked, the file's document could not be read`);
  }
  if (result.read) {
    lines.push(...section(`his budget row (${row.asset}: aim for up to ${row.aimForMost} triangles, look out above ${row.lookOutAbove}), ${result.numbers.triangles} triangles`, of("budget"), "no finding on this file"));
    if (of("file").length > 0) lines.push(...section("the file's own shape", of("file"), "notes only"));
    const n = result.numbers;
    lines.push(`numbers, not judged: ${n.vertices} vertices, ${n.nodes} nodes, ${n.meshes} meshes (${n.drawnMeshes} drawn; at most ${n.primitivesPerMeshMost} primitives in one), ${n.materials} materials, ${n.skins} skins, ${n.joints} joints, ${n.images} images`);
  }
  if (result.verdict === "HELD") lines.push("HELD: nothing fails, and the file holds what his open Textures call covers; it is not passed until his answer is recorded");
  lines.push("not proven by this script: marks 3 (the joints), 8, 9 and 10 and every loader half need the game's loader or a real Blender export (change-set M)");
  lines.push("the marks are a draft's (ADR 0005 is proposed): no finding here calls a pass mark passed");
  return lines;
}

/** The command: `args` as typed after the script's name, `readFile` gives a file's bytes or throws, `budgetsText` is budgets.json's text. */
export function runModelCheck({ args, readFile, budgetsText }) {
  const wrong = (text) => ({ lines: [`model-check: ${text}`, USAGE], exitCode: EXIT.call, result: null });
  const read = readArgs(args);
  if (read.problem !== undefined) return wrong(read.problem);
  const budgets = readBudgets(budgetsText);
  if (budgets.problem !== undefined) return wrong(budgets.problem);
  const row = budgets.rows.get(read.className);
  if (row === undefined) return wrong(`--class ${JSON.stringify(read.className)} is no budget row: the rows are ${[...budgets.rows.keys()].join(", ")}`);
  let bytes;
  try {
    bytes = readFile(read.file);
  } catch {
    bytes = null;
  }
  if (!(bytes instanceof Uint8Array)) return { lines: [`model-check: ${read.file} could not be opened`], exitCode: EXIT.call, result: null };
  const result = checkModel(bytes, { budget: row, ...read.entry });
  const exitCode = result.verdict === "FAIL" ? EXIT.fail : result.verdict === "HELD" ? EXIT.held : EXIT.ok;
  const lines = read.json ? [JSON.stringify({ file: read.file, class: read.className, ...result }, null, 2)] : report(read, row, result);
  return { lines, exitCode, result };
}
