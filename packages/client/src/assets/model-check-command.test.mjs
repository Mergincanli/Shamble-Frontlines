// His real budget rows at their edges, and the command file itself run by Node on files written to a folder of the
// system's. tools/model-check.mjs only hands Node's file reading to model-check-run.mjs: this test holds that
// hand-over, and that every row of budgets.json is a class the command takes. Plain JavaScript, for Node's own
// modules (the page's packages have no Node types).
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { writeGlb } from "./glb-writer.mjs";
import { checkModel } from "./model-check.mjs";
import { readBudgets } from "./model-check-run.mjs";

const TOOL = fileURLToPath(new URL("../../../../tools/model-check.mjs", import.meta.url));
const read = readBudgets(readFileSync(new URL("./budgets.json", import.meta.url), "utf8"));
if (read.problem !== undefined) throw new Error(read.problem);
const ROWS = [...read.rows];

/** A file whose one mesh claims `triangles` triangles by the count of its indices; `change` plants something in it. */
function fileOf(triangles, change = () => {}) {
  const doc = {
    asset: { version: "2.0" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ name: "thing", mesh: 0 }],
    meshes: [{ name: "thing", primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 0 }] }],
    materials: [{ name: "unit_plain" }],
    accessors: [
      { componentType: 5126, count: 3, type: "VEC3", min: [0, 0, 0], max: [1, 1, 1] },
      { componentType: 5126, count: 3, type: "VEC3" },
      { componentType: 5125, count: triangles * 3, type: "SCALAR" },
    ],
  };
  change(doc);
  return writeGlb(doc);
}

test("budgets.json gives the command his ten rows", () => {
  expect(ROWS.length).toBe(10);
});

test.each(ROWS)("his row %s: no finding at the upper end of aim for, a warning above it, a failure above look out above", (_name, row) => {
  const at = (triangles) => {
    const result = checkModel(fileOf(triangles), { budget: row, slots: ["unit_plain"], sockets: [], heldGun: false });
    return [result.verdict, result.numbers.triangles, result.findings.map((finding) => `${finding.level}:${finding.id}`)];
  };
  expect(at(row.aimForMost)).toEqual(["PASS", row.aimForMost, []]);
  expect(at(row.aimForMost + 1)).toEqual(["WARN", row.aimForMost + 1, ["warn:above-aim-for"]]);
  expect(at(row.lookOutAbove)).toEqual(["WARN", row.lookOutAbove, ["warn:above-aim-for"]]);
  expect(at(row.lookOutAbove + 1)).toEqual(["FAIL", row.lookOutAbove + 1, ["fail:above-look-out"]]);
});

test("the command file, run by Node on written files: its first line and its exit code", () => {
  const folder = mkdtempSync(join(tmpdir(), "model-check-"));
  try {
    /** The command run on a file of the folder (written first when bytes are given): its exit code, its first line with the folder cut off, and what it wrote as errors. */
    const run = (name, bytes, ...args) => {
      const path = join(folder, name);
      if (bytes !== null) writeFileSync(path, bytes);
      const done = spawnSync(process.execPath, [TOOL, path, ...args], { encoding: "utf8", timeout: 15000 });
      return [done.status, (done.stdout.split("\n")[0] ?? "").replace(path, name), done.stderr];
    };
    const entry = ["--class", "weapon", "--slots", "unit_plain"];
    expect(run("plain.glb", fileOf(1), ...entry)).toEqual([0, "model-check: plain.glb as weapon (Weapon): PASS", ""]);
    expect(run("heavy.glb", fileOf(1501), ...entry)).toEqual([0, "model-check: heavy.glb as weapon (Weapon): WARN", ""]);
    // The rifle prototype's count (asset-export-rules.md, AX-R13) is above the weapon row.
    expect(run("rifle.glb", fileOf(2596), ...entry)).toEqual([1, "model-check: rifle.glb as weapon (Weapon): FAIL", ""]);
    expect(run("painted.glb", fileOf(1, (doc) => (doc.images = [{}])), ...entry)).toEqual([3, "model-check: painted.glb as weapon (Weapon): HELD", ""]);
    expect(run("missing.glb", null, ...entry)).toEqual([2, "model-check: missing.glb could not be opened", ""]);
    expect(run("plain.glb", null, "--class", "starship")[0]).toBe(2);
    expect(run("plain.glb", null)[0]).toBe(2);
    for (const [name, row] of ROWS) expect(run("plain.glb", null, "--class", name, "--slots", "unit_plain")[1], name).toBe(`model-check: plain.glb as ${name} (${row.asset}): PASS`);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}, 60000);
