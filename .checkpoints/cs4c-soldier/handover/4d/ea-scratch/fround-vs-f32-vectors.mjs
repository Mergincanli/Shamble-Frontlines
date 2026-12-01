// Scratch (engine-architect's read of 4d): does Math.fround of the f64 result give the f32 result, held to the
// committed exact-reference vectors (crates/devtools/vectors/f32-inputs.bin, f32-expected.txt)? Reads only.
import { readFileSync } from "node:fs";

const root = new URL("../../../../", import.meta.url);
const inputs = readFileSync(new URL("crates/devtools/vectors/f32-inputs.bin", root));
const expected = readFileSync(new URL("crates/devtools/vectors/f32-expected.txt", root), "utf8");
const cases = inputs.length / 12;
const view = new DataView(inputs.buffer, inputs.byteOffset, inputs.byteLength);
const f32 = new Float32Array(1);
const u32 = new Uint32Array(f32.buffer);
const bitsOf = (x) => {
  if (Number.isNaN(x)) return 0x7fc00000;
  f32[0] = x;
  return u32[0];
};
const valueOf = (bits) => {
  u32[0] = bits;
  return f32[0];
};
const f = Math.fround;
const ops = {
  add: (a, b) => f(a + b),
  sub: (a, b) => f(a - b),
  mul: (a, b) => f(a * b),
  div: (a, b) => f(a / b),
  sqrt: (a) => f(Math.sqrt(a)),
  sqrt_abs: (a) => f(Math.sqrt(Math.abs(a))),
};
const fnv = (bytes) => {
  let h = 0xcbf29ce484222325n;
  for (const byte of bytes) h = ((h ^ BigInt(byte)) * 0x100000001b3n) & 0xffffffffffffffffn;
  return h.toString(16).padStart(16, "0");
};
let failed = 0;
for (const [name, op] of Object.entries(ops)) {
  const out = new Uint8Array(cases * 4);
  const outView = new DataView(out.buffer);
  for (let i = 0; i < cases; i += 1) {
    const a = valueOf(view.getUint32(12 * i, true));
    const b = valueOf(view.getUint32(12 * i + 4, true));
    outView.setUint32(4 * i, bitsOf(op(a, b)), true);
  }
  const line = expected.split("\n").find((l) => l.startsWith(`${name} `));
  const want = line?.split(" ")[2];
  const got = fnv(out);
  console.log(`${name}: ${cases} cases, ${got === want ? "same digest" : `DIFFERENT (${got} against ${want})`}`);
  if (got !== want) failed += 1;
}
console.log(`node ${process.version}; ${failed} of ${Object.keys(ops).length} operations differ`);
