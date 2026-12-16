// The sights' cases in WebAssembly, under Node (4d's aim line): the check of crates/devtools/tests/sights_cases.rs,
// run by the test-only module in its release and its dev profile. The committed text is the native build's: every
// cast, cursor ray, floor question, facing and shot of it, and every cursor ray and shot among standing bodies (the
// dummy and the hit), each input and each answer by its bits. A module whose
// answer to one case differs by a bit gives another line, and the check names the case. The page's copy of the aim
// and the shot is held to this same text (packages/client/src/cast). A missing module fails this file at its
// imports.
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import * as dev from "../../../.gate/rules-module/dev/devtools.js";
import * as release from "../../../.gate/rules-module/release/devtools.js";
import { readPlainFile } from "./plain-file.ts";

// The committed vector, read only when it is a plain file in a plain folder (plain-file.ts).
const text = new TextDecoder("utf-8", { fatal: true }).decode(readPlainFile(new URL("../../../crates/devtools/vectors/", import.meta.url), "sights-cases.txt"));
const lines = text.split("\n");

describe.each([["release", release], ["dev", dev]])("the sights' cases, %s profile", (profile, glue) => {
  glue.initSync({ module: readFileSync(new URL(`../../../.gate/rules-module/${profile}/devtools_bg.wasm`, import.meta.url)) });

  test("every case's answer is the native build's", { timeout: 120_000 }, () => {
    expect(lines[0]).toBe("shamble-sights 2");
    expect(lines.filter((line) => line.startsWith("broken:"))).toEqual([]);
    const count = (kind) => lines.filter((line) => line.startsWith(`${kind} `) && line.includes(" -> ")).length;
    expect(["cast", "ray", "floor", "facing", "shot", "body-ray", "body-shot"].map(count)).toEqual([18, 1080, 5, 1024, 1074, 214, 209]);
    const started = performance.now();
    expect(glue.sights_cases(text)).toBe("");
    console.log(`the sights' cases, ${profile} profile: ${lines.length - 1} lines, 3,624 cases, in ${Math.round(performance.now() - started)} ms`);
    // The compare bites: one centimetre of one named ray's answer, and one bit of one seeded shot's `t`, are each
    // found by their line.
    const ray = lines.find((line) => line.startsWith("ray made box-top "));
    const moved = ray.replace("-> hit -100 300 0", "-> hit -100 301 0");
    expect(moved).not.toBe(ray);
    expect(glue.sights_cases(text.replace(ray, moved))).toBe(`this build gives\n  ${ray}\nand the file has\n  ${moved}`);
    const shot = lines.find((line) => line.startsWith("shot scene seed-shot-0500 "));
    const words = shot.split(" ");
    const at = words.indexOf("->") + 8;
    expect(words[at]).toMatch(/^[0-9a-f]{8}$/);
    words[at] = (Number.parseInt(words[at], 16) ^ 1).toString(16).padStart(8, "0");
    expect(glue.sights_cases(text.replace(shot, words.join(" ")))).toBe(`this build gives\n  ${shot}\nand the file has\n  ${words.join(" ")}`);
  });
});
