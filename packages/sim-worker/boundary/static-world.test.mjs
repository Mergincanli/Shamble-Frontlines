// The static world's proof in WebAssembly, under Node (PM-0004-32): the check of
// crates/devtools/tests/static_world.rs, run by the test-only module in its release and its dev profile. The
// committed lines are the native build's: a module whose tree for one map, or whose answer to one ray, differs by a
// bit gives another line, and the check names the map; so does one whose count of a kind of ray, or of a sort of
// answer, differs. The hostile maps' lines are held the same way: each is written as a file, read by the loader and
// built or refused inside the module. And the three path lines: one ray of each of the cast's special paths (a
// number beyond the reach, a limit cut to the reach, a ramp whose numbers overflow) meets nothing here too, and its
// twin, one float away, meets the shape at the same bits (4B-RAY-WASM). A missing module fails this file at its
// imports.
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import * as dev from "../../../.gate/rules-module/dev/devtools.js";
import * as release from "../../../.gate/rules-module/release/devtools.js";
import { readPlainFile } from "./plain-file.ts";

// The committed vector, read only when it is a plain file in a plain folder (plain-file.ts).
const lines = new TextDecoder("utf-8", { fatal: true }).decode(readPlainFile(new URL("../../../crates/devtools/vectors/", import.meta.url), "static-world.txt"));

describe.each([["release", release], ["dev", dev]])("the static world's proof, %s profile", (profile, glue) => {
  glue.initSync({ module: readFileSync(new URL(`../../../.gate/rules-module/${profile}/devtools_bg.wasm`, import.meta.url)) });

  test("every map's tree and every ray's answer are the native build's", { timeout: 120_000 }, () => {
    expect(lines.split("\n")).toHaveLength(26);
    expect(lines.split("\n").filter((line) => line.startsWith("hostile "))).toHaveLength(9);
    const paths = lines.split("\n").filter((line) => line.startsWith("path "));
    expect(paths.map((line) => line.split(" ")[2])).toEqual(["beyond-the-reach", "limit-cut-to-the-reach", "ramp-numbers-overflow"]);
    for (const line of paths) expect(line).toMatch(/ ray [0-9a-f,]{62} none twin [0-9a-f,]{62} shape 0 t [0-9a-f]{8}$/);
    const started = performance.now();
    expect(glue.static_world(lines)).toBe("");
    console.log(`the static world's proof, ${profile} profile: 12 maps, 24,000 rays each held to a search of every shape, 9 hostile maps and 3 path rays in ${Math.round(performance.now() - started)} ms`);
    // The compare bites: one digit of one ray digest changed is found, with its map.
    const line = lines.split("\n")[8];
    const changed = lines.replace(line, `${line.slice(0, -1)}${line.endsWith("0") ? "1" : "0"}`);
    expect(glue.static_world(changed)).toBe(`this build gives\n  ${line}\nand the file has\n  ${line.slice(0, -1)}${line.endsWith("0") ? "1" : "0"}`);
    // ...and so is a path's ray that would meet its shape: the last path's "none" changed to its twin's answer.
    const path = paths[2];
    const met = path.replace(" none twin ", " shape 0 t 49800000 twin ");
    expect(glue.static_world(lines.replace(path, met))).toBe(`this build gives\n  ${path}\nand the file has\n  ${met}`);
  });
});
