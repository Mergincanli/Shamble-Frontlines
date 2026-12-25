// The copy's f32 arithmetic (f32.ts) against the exact reference the simulation's own float vectors are held to:
// crates/devtools/vectors/f32-inputs.bin (10,072 cases of three f32 bit patterns) and the digests of
// f32-expected.txt, which crates/devtools/vectors/make_f32_vectors.py wrote from exact arithmetic. One operation
// in doubles and one narrowing must give the reference's f32 on every case, for each operation the copy uses.
// Plain JavaScript, so that it reads the files with Node's own module: the page's packages have no Node types.
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { add, div, mul, sqrt, sub, toI32, wholeCm } from "./f32.ts";

const vectors = new URL("../../../../crates/devtools/vectors/", import.meta.url);
const inputs = readFileSync(new URL("f32-inputs.bin", vectors));
const view = new DataView(inputs.buffer, inputs.byteOffset, inputs.byteLength);
/** Each operation's digest in the expected file: its name, the bytes of one result, FNV-1a 64 of all results. */
const expected = new Map(
  readFileSync(new URL("f32-expected.txt", vectors), "utf8")
    .split("\n")
    .filter((line) => line !== "" && !line.startsWith("#") && !line.startsWith("pin "))
    .map((line) => line.split(" "))
    .map(([name, , digest]) => [name, digest]),
);

const word = new DataView(new ArrayBuffer(4));
/** A result's bits; a result that is no number as the one pattern the reference writes. */
function bits(value) {
  if (Number.isNaN(value)) return 0x7fc00000;
  word.setFloat32(0, value, true);
  return word.getUint32(0, true);
}

/** FNV-1a 64 of an operation's results on every case, four bytes a result, the low byte first. */
function digest(operation) {
  let hash = 0xcbf29ce484222325n;
  for (let at = 0; at < inputs.byteLength; at += 12) {
    const result = operation(view.getFloat32(at, true), view.getFloat32(at + 4, true));
    for (let byte = 0; byte < 4; byte += 1) {
      hash = ((hash ^ BigInt((result >>> (8 * byte)) & 0xff)) * 0x100000001b3n) & 0xffffffffffffffffn;
    }
  }
  return hash.toString(16).padStart(16, "0");
}

test("each operation of the copy gives the exact f32 on every case of the reference", () => {
  expect(inputs.byteLength).toBe(12 * 10_072);
  const operations = {
    add: (a, b) => bits(add(a, b)),
    sub: (a, b) => bits(sub(a, b)),
    mul: (a, b) => bits(mul(a, b)),
    div: (a, b) => bits(div(a, b)),
    sqrt: (a) => bits(sqrt(a)),
    // What `wholeCm` and the copy's comparisons use beside them: the cut toward zero, the size, the cast to i32.
    trunc: (a) => bits(Math.trunc(a)),
    abs: (a) => bits(Math.abs(a)),
    to_i32: (a) => toI32(a) >>> 0,
  };
  for (const [name, operation] of Object.entries(operations)) expect(digest(operation), name).toBe(expected.get(name));
  // The digest is of the results: another operation's results give another digest.
  expect(digest(operations.sub)).not.toBe(expected.get("add"));
});

test("whole centimetres: the nearest, a half away from zero, the remainder compared as it is", () => {
  // Exact halves in f32 go away from zero both ways; `Math.round` would take -12.5 to -12.
  expect([0.125, -0.125, 0.375, -1.125].map(wholeCm)).toEqual([13, -13, 38, -113]);
  expect([0.12, -0.12, 1.004, 327.67].map((metres) => wholeCm(Math.fround(metres)))).toEqual([12, -12, 100, 32767]);
  // The float under 0.005 times 100 is a half in f32, so it goes up, as in the simulation.
  expect(wholeCm(Math.fround(0.005))).toBe(1);
  // A cut that leaves nothing is 0 with no sign.
  expect(Object.is(wholeCm(Math.fround(-0.001)), 0)).toBe(true);
  // Not finite gives no point at all; a number whose centimetres leave f32 or i32 is held to i32's nearest end.
  expect([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY].map(wholeCm)).toEqual([Number.NaN, Number.NaN, Number.NaN]);
  expect([3e38, -3e38, 3e7, -3e7].map((metres) => wholeCm(Math.fround(metres)))).toEqual([2147483647, -2147483648, 2147483647, -2147483648]);
});
