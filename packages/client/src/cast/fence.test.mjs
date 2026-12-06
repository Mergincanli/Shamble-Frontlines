// The copy's fence (change-set 4d, the aim line). The folder holds numbers only: its files import each other and
// types, nothing else, so no three, no DOM helper and no part of the page's app can reach in; and none of them
// names the game's module's kind or holds a development marker, so nothing here can call the simulation or bring
// a development line into the players' build. And what is there for tests only stays with tests: the check of
// the committed text (check.ts) and the maker of an empty world (`castWorldOf`) are named by no file of the page
// outside the folder that is no test, so no build ships the first and no page fills a world by hand. Nothing else
// in the repository enforces this for the folder (no lint, no build check), so this test is the fence. Plain
// JavaScript, so that it reads the sources with Node's own module: the page's packages have no Node types.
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

/** What is wrong with one of the folder's files, in plain words; nothing when it keeps the fence. */
function problems(name, source) {
  const found = [];
  const lines = source.split("\n");
  for (const line of lines.filter((candidate) => /^\s*(import|export)\b.*\bfrom\b/.test(candidate) || /^\s*import\b/.test(candidate))) {
    const whole = /^import\b (type )?(\{[^}]*\}|\* as [A-Za-z]+) from "([^"]+)";$/.exec(line);
    if (whole === null) found.push(`${name}: an import the fence cannot read: ${line.trim()}`);
    else if (whole[3] === "./check.ts") found.push(`${name}: an import of the check, which is for tests only`);
    else if (!(files.includes(whole[3].replace(/^\.\//, "")) && whole[3].startsWith("./")) && !(whole[1] !== undefined && whole[3] === "@shamble/types")) {
      found.push(`${name}: an import from outside the folder: ${whole[3]}`);
    }
  }
  if (/\bimport\s*\(|\brequire\s*\(/.test(source)) found.push(`${name}: a module loaded by a call`);
  if (!["check.ts", "world.ts"].includes(name) && source.includes("castWorldOf")) found.push(`${name}: a world made empty, which is for tests only`);
  for (const banned of [MODULE_KIND, ...DEV_MARKERS]) if (source.includes(banned)) found.push(`${name}: the text "${banned}"`);
  return found;
}

/** What is wrong with a file of the page outside the folder: it names what the folder keeps for tests. */
function reaches(name, source) {
  const found = [];
  if (/cast\/check\b/.test(source)) found.push(`${name}: the check of the copy, which is for tests only`);
  if (source.includes("castWorldOf")) found.push(`${name}: a world made empty, which is for tests only`);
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

test("the folder's files are the copy's, and each keeps the fence", () => {
  expect(files).toEqual(["cast.ts", "check.ts", "f32.ts", "world.ts"]);
  expect(files.flatMap((name) => problems(name, readFileSync(new URL(name, folder), "utf8")))).toEqual([]);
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
  const kept = 'import type { MapDocument } from "@shamble/types";\nimport * as cast from "./cast.ts";\nimport { add } from "./f32.ts";\n';
  expect(problems("kept.ts", kept)).toEqual([]);
  const plants = [
    ['import { Vector3 } from "three";', "outside the folder: three"],
    ['import { readMap } from "../app/content.ts";', "outside the folder: ../app/content.ts"],
    ['import { MapDocument } from "@shamble/types";', "outside the folder: @shamble/types"],
    ['import { add } from "./missing.ts";', "outside the folder: ./missing.ts"],
    ['import { checkCases } from "./check.ts";', "an import of the check"],
    ['export { rows } from "../soldier/rows.ts";', "the fence cannot read"],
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
  // Outside the folder: the copy's own doors are free, the check and the empty world are not.
  expect(reaches("app/line.ts", 'import { shotPath } from "../cast/cast.ts";\nimport { buildCastWorld } from "../cast/world.ts";\n')).toEqual([]);
  expect(reaches("app/line.ts", 'import { checkCases } from "../cast/check.ts";\n')).toHaveLength(1);
  expect(reaches("app/line.ts", 'import { castWorldOf } from "../cast/world.ts";\n')).toHaveLength(1);
});
