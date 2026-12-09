// Scratch (engine-architect close review, not committed): the sweep's own mutated copies (m-<i>/cast.ts, each with one
// Math.fround of cast.ts taken out) for the narrowings in `turn` at lines 303 to 305, asked the same 200,000 ordinary
// facings as the unchanged copy (m-base). His centre anywhere on the test scene's floor, the aim within 30 m of him,
// the close aim 0.3 m. Counts the facings whose bits differ, or whose turn/keep answer differs.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const tree = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line";
const here = "/tmp/claude-0/s/816022815228/scratchpad/sweep";
const cast = readFileSync(`${tree}/packages/client/src/cast/cast.ts`, "utf8");
const calls = [];
for (let at = cast.indexOf("Math.fround("); at >= 0; at = cast.indexOf("Math.fround(", at + 1)) {
  let depth = 0;
  let end = -1;
  for (let k = at + "Math.fround".length; k < cast.length; k += 1) {
    if (cast[k] === "(") depth += 1;
    else if (cast[k] === ")") {
      depth -= 1;
      if (depth === 0) {
        end = k;
        break;
      }
    }
  }
  calls.push({ line: cast.slice(0, at).split("\n").length, inner: cast.slice(at + "Math.fround(".length, end) });
}
const chosen = calls.map((call, i) => ({ ...call, i })).filter((call) => call.line >= 303 && call.line <= 305);
const base = await import(pathToFileURL(`${here}/m-base/cast.ts`).href);
const variants = [];
for (const call of chosen) {
  const mod = await import(pathToFileURL(`${here}/m-${call.i}/cast.ts`).href);
  variants.push({ ...call, facingToward: mod.facingToward, differ: 0 });
}

let seed = 12345;
const random = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32);
const N = 200_000;
const centre = new Float32Array(2);
const want = new Float32Array(2);
const got = new Float32Array(2);
let turned = 0;
for (let n = 0; n < N; n += 1) {
  centre[0] = -30 + 110 * random();
  centre[1] = -22 + 44 * random();
  const ax = Math.round((centre[0] + (random() * 60 - 30)) * 100);
  const az = Math.round((centre[1] + (random() * 60 - 30)) * 100);
  want.fill(Number.NaN);
  const turns = base.facingToward(0.3, centre, ax, 0, az, want);
  if (turns) turned += 1;
  for (const variant of variants) {
    got.fill(Number.NaN);
    const also = variant.facingToward(0.3, centre, ax, 0, az, got);
    if (also !== turns || !Object.is(got[0], want[0]) || !Object.is(got[1], want[1])) variant.differ += 1;
  }
}
console.log(`${N} ordinary aims, ${turned} of them turn him (the unchanged copy)`);
for (const variant of variants) {
  console.log(`  line ${variant.line}, Math.fround(${variant.inner}) taken out: ${variant.differ} answers differ (${((100 * variant.differ) / N).toFixed(2)} %)`);
}
