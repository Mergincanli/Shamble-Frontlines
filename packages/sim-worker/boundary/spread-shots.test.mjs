// The made gun's turned shots in WebAssembly, under Node (the shot's pull request, the advisor agent's condition 12):
// the players' own file plays the content crate's test bundle (its made gun spreads 0.05 rad from the hip and 0.02 at
// the sights) on the committed vector's seed, step by step from its lines, and each block's shots, read from the
// block's shots section in linear memory at the place `block_ptr` gives, must be the native build's line for line,
// every float by its bits (crates/sim-wasm/tests/spread_shots.rs writes and checks the text natively). Plain
// JavaScript, as the folder's other files: a missing build fails this file at its imports.
import { readFileSync } from "node:fs";
import { BLOCK_LAYOUT } from "@shamble/types";
import { beforeAll, expect, test } from "vitest";
import { initSync, Sim } from "../pkg/sim_wasm.js";
import { readPlainFile } from "./plain-file.ts";

const folder = new URL("../../../crates/devtools/vectors/", import.meta.url);
const text = new TextDecoder("utf-8", { fatal: true }).decode(readPlainFile(folder, "spread-shots.txt"));
const bundle = readPlainFile(folder, "spread-shots.content.json");
let wasm;

beforeAll(() => {
  wasm = initSync({ module: readFileSync(new URL("../pkg/sim_wasm_bg.wasm", import.meta.url)) });
});

/** A whole number as the text writes a word: eight lower-case hexadecimal digits. */
const hex = (word) => word.toString(16).padStart(8, "0");

/** The block's shots as the native test writes a line's answer: the count, then each shot's words and its two bytes. */
function shotsOf(view) {
  const { header, shots } = BLOCK_LAYOUT;
  const count = view.getUint32(header.offset + header.fields.shot_count.offset, true);
  const parts = [String(count)];
  for (let n = 0; n < count; n += 1) {
    const row = shots.offset + n * shots.stride;
    for (const name of ["shooter", "start_x", "start_y", "start_z", "end_x", "end_y", "end_z"]) {
      parts.push(hex(view.getUint32(row + shots.fields[name].offset, true)));
    }
    parts.push(String(view.getUint8(row + shots.fields.gun.offset)), String(view.getUint8(row + shots.fields.stop.offset)));
  }
  return parts.join(" ");
}

/**
 * Plays a text's steps on a fresh match of the players' file and returns the first step line whose answer this build
 * does not give, or "" when it gives every one.
 */
function firstDifference(lines) {
  const seed = Uint8Array.from(lines[1].slice(5).match(/../g) ?? [], (pair) => Number.parseInt(pair, 16));
  const sim = new Sim(seed, 0, 0, bundle);
  // A ray's number from its bits, through one pair of arrays over the same bytes.
  const bits = new Uint32Array(1);
  const number = new Float32Array(bits.buffer);
  const float = (word) => {
    bits[0] = Number.parseInt(word, 16);
    return number[0];
  };
  try {
    for (const line of lines.slice(2)) {
      const [inputs, expected] = line.split(" -> ");
      const words = inputs.split(" ");
      const [post, held, p0, p1, p2, p3, move] = words.slice(1, 8).map(Number);
      sim.input(post, held, p0, p1, p2, p3, move, ...words.slice(8, 14).map(float));
      sim.step(0);
      const view = new DataView(wasm.memory.buffer, sim.block_ptr(), sim.block_len());
      if (words[0] !== "step" || shotsOf(view) !== expected) return line;
    }
    return "";
  } finally {
    sim.free();
  }
}

test("the made gun's turned shots are the native build's, line for line and bit for bit", () => {
  const lines = text.split("\n").filter((line) => line !== "");
  expect(lines[0]).toBe("shamble-spread-shots 1");
  expect(lines[1]).toMatch(/^seed [0-9a-f]{64}$/);
  expect(firstDifference(lines)).toBe("");
  // The text's own count: 122 steps, 45 shots of the made gun (each turned: the native test holds that).
  const answers = lines.slice(2).map((line) => line.split(" -> ")[1] ?? "");
  const shots = answers.reduce((sum, answer) => sum + Number(answer.split(" ")[0]), 0);
  expect([answers.length, shots]).toEqual([122, 45]);
  // The compare bites: one bit of one shot's end, flipped in its line, is found at that line.
  const at = lines.findIndex((line) => line.includes(" -> 1 "));
  const [inputs, answer] = lines[at].split(" -> ");
  const parts = answer.split(" ");
  parts[5] = hex(Number.parseInt(parts[5], 16) ^ 1);
  const changed = [...lines];
  changed[at] = `${inputs} -> ${parts.join(" ")}`;
  expect(firstDifference(changed)).toBe(changed[at]);
});
