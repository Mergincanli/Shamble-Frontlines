// Scratch (notes only): the draft f32.ts against the exact reference's digests. Run with
// node --experimental-strip-types f32-scratch.mjs
import { readFileSync } from "node:fs";
import { add, div, mul, sqrt, sub, toI32 } from "./f32.ts";

const vectors = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/crates/devtools/vectors/";
const inputs = readFileSync(`${vectors}f32-inputs.bin`);
const expected = new Map(
  readFileSync(`${vectors}f32-expected.txt`, "utf8")
    .split("\n")
    .filter((line) => line !== "" && !line.startsWith("#") && !line.startsWith("pin "))
    .map((line) => line.split(" "))
    .map(([name, , digest]) => [name, digest]),
);
const view = new DataView(inputs.buffer, inputs.byteOffset, inputs.byteLength);
const cases = inputs.byteLength / 12;
const word = new DataView(new ArrayBuffer(4));
const bits = (value) => {
  if (Number.isNaN(value)) return 0x7fc00000;
  word.setFloat32(0, value, true);
  return word.getUint32(0, true);
};
const ops = {
  add: (a, b) => bits(add(a, b)),
  sub: (a, b) => bits(sub(a, b)),
  mul: (a, b) => bits(mul(a, b)),
  div: (a, b) => bits(div(a, b)),
  sqrt: (a) => bits(sqrt(a)),
  sqrt_abs: (a) => bits(sqrt(Math.abs(a))),
  trunc: (a) => bits(Math.trunc(a)),
  abs: (a) => bits(Math.abs(a)),
  to_i32: (a) => toI32(a) >>> 0,
};
for (const [name, op] of Object.entries(ops)) {
  let hash = 0xcbf29ce484222325n;
  for (let at = 0; at < cases; at += 1) {
    const result = op(view.getFloat32(12 * at, true), view.getFloat32(12 * at + 4, true));
    for (let byte = 0; byte < 4; byte += 1) {
      hash ^= BigInt((result >>> (8 * byte)) & 0xff);
      hash = (hash * 0x100000001b3n) & 0xffffffffffffffffn;
    }
  }
  const digest = hash.toString(16).padStart(16, "0");
  console.log(name, digest, digest === expected.get(name) ? "ok" : `NOT ${expected.get(name)}`);
}
console.log(cases, "cases");
