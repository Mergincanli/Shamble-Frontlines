// The copy's fence (change-set 4d, the aim line). The folder holds numbers only: its files import each other and
// types, nothing else, so no three, no DOM helper and no part of the page's app can reach in; and none of them
// names the game's module's kind or holds a development marker, so nothing here can call the simulation or bring
// a development line into the players' build. One file reads outside: the sights' line (line.ts) takes his pose,
// the other soldiers' feet and the stand-in's gun tip from two files of `soldier/`, by name, and those two are held
// here to the imports they have today, so nothing else can come in through them. No file of the copy imports the line: what the
// committed vector holds never rests on what it does not. And what is there for tests only stays with tests: the
// check of the committed text (check.ts), the maker of an empty world (`castWorldOf`) and the heap test's loops
// (line-heap.loops.mjs, plain JavaScript and so none of the folder's files here) are named by no file of the page
// outside the folder that is no test, so no build ships them and no page fills a world by hand.
// The two files that run every frame (cast.ts, line.ts) take from f32.ts only the line held here (`F32_READS`).
// Nothing else in the repository enforces this for the folder (no lint, no build check), so this test is the
// fence. Plain JavaScript, so that it reads the sources with Node's own module: the page's packages have no Node
// types.
import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { DEV_MARKERS } from "../../scripts/build-checks.mjs";

const folder = new URL("./", import.meta.url);
/** Whether a file is a test, by its name. */
const isTest = (name) => /\.test\.(ts|mjs)$/.test(name);
/** The folder's own files: every TypeScript file that is no test. */
const files = readdirSync(folder)
  .filter((name) => name.endsWith(".ts") && !isTest(name))
  .sort();
/** The kind of the game's module, written in two parts so that no file of the folder holds the word, this one included. */
const MODULE_KIND = ["Web", "Assembly"].join("");
/** A module loaded by a call, which no file the fence holds may do. */
const LOADED_BY_CALL = /\bimport\s*\(|\brequire\s*\(/;
/**
 * The two files outside the folder that the line reads, and every import each holds: numbers only, as the folder
 * is. A new import in either is a way into the folder, and is looked at here first.
 */
const LINE_READS = new Map([
  ["../soldier/rows.ts", ['import { BLOCK_BYTES, BLOCK_LAYOUT } from "@shamble/types";']],
  ["../soldier/stand-in.ts", ['import { UP } from "./rows.ts";']],
]);
/**
 * What the two files that run every frame may take from f32.ts, as the one line each holds: the copy `wholeCmOf`
 * alone, the line nothing. A helper of f32.ts called there hands a float across a call, which the engine may put
 * on the heap each time (cast.ts's header); line-heap.test.mjs reads the heap, and this holds the door.
 */
const F32_READS = new Map([
  ["cast.ts", 'import { wholeCmOf } from "./f32.ts";'],
  ["line.ts", null],
]);

/**
 * A source's import and re-export lines, as written: a line that starts as one, and any line that names a module
 * in quotes after `from`, so that an import or a re-export spread over several lines is seen by its last line.
 */
const importsOf = (source) => source.split("\n").filter((line) => /^\s*(import|export)\b.*\bfrom\b/.test(line) || /^\s*import\b/.test(line) || /\bfrom\s*["']/.test(line));

/** What is wrong with one of the folder's files, in plain words; nothing when it keeps the fence. */
function problems(name, source) {
  const found = [];
  for (const line of importsOf(source)) {
    const whole = /^import\b (type )?(\{[^}]*\}|\* as [A-Za-z]+) from "([^"]+)";$/.exec(line);
    if (whole === null) found.push(`${name}: an import the fence cannot read: ${line.trim()}`);
    else if (whole[3] === "./check.ts") found.push(`${name}: an import of the check, which is for tests only`);
    else if (whole[3] === "./line.ts") found.push(`${name}: an import of the line, which the copy must not rest on`);
    else if (whole[3] === "./f32.ts" && F32_READS.has(name)) {
      if (line !== F32_READS.get(name)) found.push(`${name}: an import from f32.ts the fence does not hold it to: ${line.trim()}`);
    } else if (name === "line.ts" && LINE_READS.has(whole[3])) {
      if (!whole[2].startsWith("{")) found.push(`${name}: what the line reads outside the folder is imported by name: ${whole[3]}`);
    } else if (!(files.includes(whole[3].replace(/^\.\//, "")) && whole[3].startsWith("./")) && !(whole[1] !== undefined && whole[3] === "@shamble/types")) {
      found.push(`${name}: an import from outside the folder: ${whole[3]}`);
    }
  }
  if (LOADED_BY_CALL.test(source)) found.push(`${name}: a module loaded by a call`);
  if (!["check.ts", "world.ts"].includes(name) && source.includes("castWorldOf")) found.push(`${name}: a world made empty, which is for tests only`);
  for (const banned of [MODULE_KIND, ...DEV_MARKERS]) if (source.includes(banned)) found.push(`${name}: the text "${banned}"`);
  return found;
}

/** What is wrong with a file outside the folder that the line reads: an import it is not held to, or a way to the simulation or the tools. */
function readProblems(name, source) {
  const found = [];
  if (JSON.stringify(importsOf(source)) !== JSON.stringify(LINE_READS.get(name))) found.push(`${name}: its imports are not the ones the fence holds it to`);
  if (LOADED_BY_CALL.test(source)) found.push(`${name}: a module loaded by a call`);
  for (const banned of [MODULE_KIND, ...DEV_MARKERS]) if (source.includes(banned)) found.push(`${name}: the text "${banned}"`);
  return found;
}

/**
 * What is wrong with a file of the page outside the folder: it names what the folder keeps for tests, or it takes
 * a module of the folder it is not let. Nothing the copy gives may enter a command, the state or the wire (ADR
 * 0004, part 7): boot alone takes the line and the world's builder, and what they give goes to the picture.
 */
function reaches(name, source) {
  const found = [];
  if (/cast\/check\b/.test(source)) found.push(`${name}: the check of the copy, which is for tests only`);
  if (source.includes("castWorldOf")) found.push(`${name}: a world made empty, which is for tests only`);
  if (source.includes("line-heap")) found.push(`${name}: the heap test's loops, which are for tests only`);
  for (const [, file] of source.matchAll(/["'`](?:\.\.?\/)+(?:[\w.-]+\/)*cast\/([^"'`]*)["'`]/g)) {
    if (!(name === "app/boot.ts" && ["line.ts", "world.ts"].includes(file))) found.push(`${name}: a module of the copy's folder (${file}), which boot alone takes, and only the line and the world`);
  }
  return found;
}

/** Every script of the page outside the folder that is no test: its path from the page's sources, and its text. */
function pageScripts(from = new URL("../", import.meta.url), path = "") {
  return readdirSync(from, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) return path === "" && entry.name === "cast" ? [] : pageScripts(new URL(`${entry.name}/`, from), `${path}${entry.name}/`);
    if (!/\.(ts|mjs|js)$/.test(entry.name) || isTest(entry.name)) return [];
    return [[`${path}${entry.name}`, readFileSync(new URL(entry.name, from), "utf8")]];
  });
}

/**
 * What is wrong with how the page's frame hands the line its post (app/boot.ts), read as text. The line's rule for
 * a facing it keeps (line.ts, `update`) takes the server's facing from a block whose tick ran the post of the page's
 * last turn or a later one, so the number it is handed must be the post that carries this frame's ray: the frame
 * posts first (`link.frame`), then hands the link's own count of posts (`link.posts`). No test drives the page's
 * own frame, so the two lines are held here by their text.
 */
function handOverProblems(source) {
  const posts = [...source.matchAll(/\blink\.frame\(/g)];
  const updates = [...source.matchAll(/\bsights\.update\(([^;]*)\);/g)];
  if (posts.length !== 1 || updates.length !== 1) return ["app/boot.ts: the frame's one post and the line's one update are not there to read"];
  const found = [];
  if (updates[0].index < posts[0].index) found.push("app/boot.ts: the line is updated before the frame's post is made");
  // The post's number is the seventh argument (the newest block, when given, follows it).
  if (updates[0][1].split(", ")[6] !== "link.posts | 0") found.push("app/boot.ts: the line is handed another number than the link's count of posts");
  return found;
}

test("the folder's files are the copy's and the line's, and each keeps the fence", () => {
  expect(files).toEqual(["cast.ts", "check.ts", "f32.ts", "line.ts", "world.ts"]);
  expect(files.flatMap((name) => problems(name, readFileSync(new URL(name, folder), "utf8")))).toEqual([]);
  // The line does read the two files it is let: the rule above is not there for nothing.
  const line = importsOf(readFileSync(new URL("line.ts", folder), "utf8")).join("\n");
  for (const read of LINE_READS.keys()) expect(line).toContain(` from "${read}";`);
});

test("the two files the line reads outside the folder import what they did, and nothing else", () => {
  expect([...LINE_READS.keys()].flatMap((name) => readProblems(name, readFileSync(new URL(name, folder), "utf8")))).toEqual([]);
});

test("no script of the page outside the folder names what the folder keeps for tests", () => {
  const scripts = pageScripts();
  // The walk reads the page: its entry and a file two folders down are among what it read, and none of the copy's.
  const names = scripts.map(([name]) => name);
  expect(names).toEqual(expect.arrayContaining(["main.ts", "app/content.ts"]));
  expect(names.filter((name) => name.startsWith("cast/") || isTest(name))).toEqual([]);
  expect(scripts.flatMap(([name, source]) => reaches(name, source))).toEqual([]);
});

test("each way through the fence is found when planted", () => {
  const kept = 'import type { MapDocument } from "@shamble/types";\nimport * as cast from "./cast.ts";\nimport { FORM_BOX } from "./world.ts";\n';
  expect(problems("kept.ts", kept)).toEqual([]);
  // A file that runs no frame may take what it needs from f32.ts.
  expect(problems("kept.ts", `${kept}import { add } from "./f32.ts";\n`)).toEqual([]);
  const plants = [
    ['import { Vector3 } from "three";', "outside the folder: three"],
    ['import { readMap } from "../app/content.ts";', "outside the folder: ../app/content.ts"],
    ['import { MapDocument } from "@shamble/types";', "outside the folder: @shamble/types"],
    ['import { add } from "./missing.ts";', "outside the folder: ./missing.ts"],
    ['import { checkCases } from "./check.ts";', "an import of the check"],
    ['import { floorUnder } from "./line.ts";', "an import of the line"],
    ['import type { AimLine } from "./line.ts";', "an import of the line"],
    ['import { ownPose } from "../soldier/rows.ts";', "outside the folder: ../soldier/rows.ts"],
    ['import { gunTip } from "../soldier/stand-in.ts";', "outside the folder: ../soldier/stand-in.ts"],
    ['export { rows } from "../soldier/rows.ts";', "the fence cannot read"],
    ['export {\n  Vector3,\n} from "three";', "the fence cannot read"],
    ['export *\n  from "../soldier/rows.ts";', "the fence cannot read"],
    ['import "../styles.css";', "the fence cannot read"],
    ['const glue = await import("./f32.ts");', "loaded by a call"],
    ['const fs = require("node:fs");', "loaded by a call"],
    ["const world = castWorldOf(0, 0, null);", "a world made empty"],
    [`// a call into ${MODULE_KIND}`, `the text "${MODULE_KIND}"`],
    ...DEV_MARKERS.map((marker) => [`// ${marker}`, `the text "${marker}"`]),
  ];
  for (const [line, said] of plants) {
    const found = problems("planted.ts", `${kept}${line}\n`);
    expect(found.length, line).toBe(1);
    expect(found[0], line).toContain(said);
  }
  // The line's own door: the two files by name, and nothing wider.
  expect(problems("line.ts", `${kept}import { ownPose } from "../soldier/rows.ts";\nimport { gunTip } from "../soldier/stand-in.ts";\n`)).toEqual([]);
  const linePlants = [
    ['import * as rows from "../soldier/rows.ts";', "imported by name"],
    ['import "../soldier/rows.ts";', "the fence cannot read"],
    ['export { gunTip } from "../soldier/stand-in.ts";', "the fence cannot read"],
    ['import { buildSoldiers } from "../render/soldiers.ts";', "outside the folder: ../render/soldiers.ts"],
    ['import { PLAIN_LINES_MOST } from "../picture.ts";', "outside the folder: ../picture.ts"],
    ['import { AimLine } from "./line.ts";', "an import of the line"],
  ];
  for (const [line, said] of linePlants) {
    const found = problems("line.ts", `${kept}${line}\n`);
    expect(found.length, line).toBe(1);
    expect(found[0], line).toContain(said);
  }
  // What the two files that run every frame take from f32.ts: the copy its one line, the line none; a helper
  // more, another name, the whole module or a line written another way is found.
  expect(problems("cast.ts", `${kept}${F32_READS.get("cast.ts")}\n`)).toEqual([]);
  const f32Plants = [
    ["cast.ts", 'import { add, wholeCmOf } from "./f32.ts";'],
    ["cast.ts", 'import { wholeCm } from "./f32.ts";'],
    ["cast.ts", 'import * as helpers from "./f32.ts";'],
    ["cast.ts", 'import {wholeCmOf} from "./f32.ts";'],
    ["line.ts", 'import { add } from "./f32.ts";'],
    ["line.ts", 'import { wholeCmOf } from "./f32.ts";'],
  ];
  for (const [name, line] of f32Plants) {
    const found = problems(name, `${kept}${line}\n`);
    expect(found.length, line).toBe(1);
    expect(found[0], line).toContain("an import from f32.ts the fence does not hold it to");
  }
  // The two files the line reads: one import more, one changed, a module loaded by a call, a way to the simulation or the tools.
  const rows = "../soldier/rows.ts";
  const theirs = `${LINE_READS.get(rows)?.[0]}\n`;
  expect(readProblems(rows, theirs)).toEqual([]);
  const readPlants = [
    [`${theirs}import { Vector3 } from "three";\n`, "its imports are not"],
    ['import { BLOCK_BYTES, BLOCK_LAYOUT, CONTENT_KINDS } from "@shamble/types";\n', "its imports are not"],
    [`${theirs}export { UP } from "./stand-in.ts";\n`, "its imports are not"],
    [`${theirs}export {\n  Vector3,\n} from "three";\n`, "its imports are not"],
    ["", "its imports are not"],
    [`${theirs}const glue = await import("./flags.ts");\n`, "loaded by a call"],
    [`${theirs}// a call into ${MODULE_KIND}\n`, `the text "${MODULE_KIND}"`],
    [`${theirs}// ${DEV_MARKERS[0]}\n`, `the text "${DEV_MARKERS[0]}"`],
  ];
  for (const [source, said] of readPlants) {
    const found = readProblems(rows, source);
    expect(found.length, source).toBe(1);
    expect(found[0], source).toContain(said);
  }
  // Outside the folder: the copy's own doors are free, the check and the empty world are not.
  expect(reaches("app/boot.ts", 'import { AimLine } from "../cast/line.ts";\nimport { buildCastWorld } from "../cast/world.ts";\n')).toEqual([]);
  expect(reaches("app/boot.ts", 'import { checkCases } from "../cast/check.ts";\n')).toHaveLength(2);
  expect(reaches("app/boot.ts", 'import { castWorldOf } from "../cast/world.ts";\n')).toHaveLength(1);
  expect(reaches("app/boot.ts", 'import "../cast/line-heap.loops.mjs";\n')).toHaveLength(2);
  // Who may take the copy: boot alone, the line and the world's builder alone. A file that makes the posts, a file
  // of the input, the page's entry, boot itself reaching for the cast, a module loaded by a call, an address kept
  // in a template text (the build's own scan refuses a call that loads from one): each is found.
  const doorPlants = [
    ["app/worker-link.ts", 'import { aimPoint } from "../cast/cast.ts";'],
    ["app/worker-link.ts", 'import { AimLine } from "../cast/line.ts";'],
    ["input/move.ts", 'import { facingToward } from "../cast/cast.ts";'],
    ["input/keys.ts", 'import { buildCastWorld } from "../cast/world.ts";'],
    ["main.ts", 'import { AimLine } from "./cast/line.ts";'],
    ["app/boot.ts", 'import { aimPoint, facingToward } from "../cast/cast.ts";'],
    ["app/boot.ts", 'import { wholeCmOf } from "../cast/f32.ts";'],
    ["render/soldiers.ts", "const copy = await import('../cast/cast.ts');"],
    ["render/deep/more.ts", "const where = `../../cast/cast.ts`;"],
  ];
  for (const [name, line] of doorPlants) {
    const found = reaches(name, `${line}\n`);
    expect(found.length, `${name}: ${line}`).toBe(1);
    expect(found[0], `${name}: ${line}`).toContain("which boot alone takes");
  }
  // A mention in a comment is no way in.
  expect(reaches("picture.ts", "// its user is the sights' aim line (cast/line.ts)\n")).toEqual([]);
});

test("the page's frame posts first and hands the line that post's number, held by its text", () => {
  expect(handOverProblems(readFileSync(new URL("../app/boot.ts", folder), "utf8"))).toEqual([]);
  const post = "link.frame(keys, wish);\n";
  const update = (handed) => `sights.update(link.older, link.newer, link.blend, ray, aiming, true, ${handed}, link.newestView);\n`;
  expect(handOverProblems(`${post}${update("link.posts | 0")}`)).toEqual([]);
  // Each wrong hand-over is found when planted: the two calls the other way round, the post the newest block's tick
  // ran, a fixed number, the post before, a second update, no update.
  const plants = [
    [`${update("link.posts | 0")}${post}`, "before the frame's post"],
    [`${post}${update("link.postUsed | 0")}`, "another number"],
    [`${post}${update("0")}`, "another number"],
    [`${post}${update("(link.posts - 1) | 0")}`, "another number"],
    [`${post}${update("link.posts | 0")}${update("0")}`, "not there to read"],
    [post, "not there to read"],
  ];
  for (const [source, said] of plants) {
    const found = handOverProblems(source);
    expect(found.length, source).toBe(1);
    expect(found[0], source).toContain(said);
  }
});
