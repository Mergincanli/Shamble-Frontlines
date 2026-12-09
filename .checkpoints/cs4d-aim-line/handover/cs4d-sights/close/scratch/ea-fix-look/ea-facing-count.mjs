// Scratch (engine-architect, the one look at EA-H1's fix; not committed). Run ea-sweep.mjs first: it writes the
// mutated copies m-<i>/cast.ts this script imports. Two things, on the new committed text (the tree's):
//  1. what the 1,000 seeded facings are (rule sets, kept and turned, near and far, where the centres lie, how many
//     make a difference of the turn rule inexact);
//  2. for each of the eight narrowings of `turn` (cast.ts:303-305), taken out alone, how many facing lines the copy
//     then gives wrongly, by check.ts's own reading of a facing line (check.ts:106-113), named and seeded apart.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const tree = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line";
const here = `${tree}/.gate/notes/cs4d-sights/close/scratch/ea-fix-look`;
const text = readFileSync(`${tree}/crates/devtools/vectors/sights-cases.txt`, "utf8");
const cast = readFileSync(`${tree}/packages/client/src/cast/cast.ts`, "utf8");
const lines = text.split("\n").filter((line) => line.startsWith("facing ") && line.includes(" -> "));
const seeded = lines.filter((line) => line.startsWith("facing - seed-facing-"));
const named = lines.filter((line) => !line.startsWith("facing - seed-facing-"));
console.log(`facing lines: ${lines.length} (${named.length} named, ${seeded.length} seeded)`);

const floats = new Float32Array(1);
const words = new Uint32Array(floats.buffer);
const hex = (value) => {
  floats[0] = value;
  return words[0].toString(16).padStart(8, "0");
};
const float = (word) => {
  words[0] = Number.parseInt(word, 16);
  return floats[0];
};
const RULE_SETS = [[1.36, 0.3], [1.36, 0], [1.36, 2], [1, 0.3], [1.75, 0.3]];

// 1. What the seeded facings are.
const tally = (list, key) => {
  const counts = new Map();
  for (const line of list) counts.set(key(line), (counts.get(key(line)) ?? 0) + 1);
  return [...counts].sort().map(([word, count]) => `${word}: ${count}`).join(", ");
};
const read = (line) => {
  const parts = line.slice(0, line.indexOf(" -> ")).split(" ");
  const answer = line.slice(line.indexOf(" -> ") + 4).split(" ")[0];
  const [cx, cz] = [float(parts[4]), float(parts[5])];
  const [ax, az] = [Number.parseInt(parts[8], 10), Number.parseInt(parts[10], 10)];
  const [fx, fz] = [Math.fround(ax / 100), Math.fround(az / 100)];
  const [dx, dz] = [fx - cx, fz - cz]; // in doubles: exact
  return { zone: parts[3], cx, cz, ax, ay: Number.parseInt(parts[9], 10), az, answer, dx, dz, exactX: Math.fround(dx) === dx, exactZ: Math.fround(dz) === dz };
};
for (const [word, list] of [["named", named], ["seeded", seeded]]) {
  const cases = list.map(read);
  console.log(`${word}:`);
  console.log(`  close aim's bits and answer: ${tally(list, (line) => `${read(line).zone} ${read(line).answer}`)}`);
  const inexact = cases.filter((one) => !one.exactX || !one.exactZ).length;
  const both = cases.filter((one) => !one.exactX && !one.exactZ).length;
  console.log(`  a difference of the rule inexact in f32: on x ${cases.filter((one) => !one.exactX).length}, on z ${cases.filter((one) => !one.exactZ).length}, on either ${inexact}, on both ${both}`);
  const onCm = cases.filter((one) => Number.isInteger(Math.round(one.cx * 1e5) / 1e3) && Number.isInteger(Math.round(one.cz * 1e5) / 1e3)).length;
  const whole = cases.filter((one) => Number.isInteger(one.cx) && Number.isInteger(one.cz)).length;
  console.log(`  centres: whole metres on both axes ${whole}, on the centimetre grid on both axes ${onCm}`);
  const finite = cases.filter((one) => Number.isFinite(one.cx) && Number.isFinite(one.cz));
  const span = (pick) => `${Math.min(...finite.map(pick)).toFixed(5)} to ${Math.max(...finite.map(pick)).toFixed(5)}`;
  console.log(`  centre x ${span((one) => one.cx)} m, z ${span((one) => one.cz)} m; aim x ${span((one) => one.ax / 100)} m, z ${span((one) => one.az / 100)} m; aim y other than 0: ${cases.filter((one) => one.ay !== 0).length}`);
  const far = finite.filter((one) => Math.max(Math.abs(one.dx), Math.abs(one.dz)) > 0.37);
  const near = finite.filter((one) => Math.max(Math.abs(one.dx), Math.abs(one.dz)) <= 0.37);
  const kept = (set) => set.filter((one) => one.answer === "kept").length;
  console.log(`  aims within 0.37 m of him on both axes: ${near.length} (${kept(near)} kept, ${near.length - kept(near)} turned); farther: ${far.length} (${kept(far)} kept, ${far.length - kept(far)} turned)`);
  const distance = (one) => Math.hypot(one.dx, one.dz);
  console.log(`  distances: nearest ${Math.min(...finite.map(distance)).toFixed(4)} m, farthest ${Math.max(...finite.map(distance)).toFixed(2)} m; within 0.05 m of the 0.3 m close aim: ${finite.filter((one) => Math.abs(distance(one) - 0.3) < 0.05).length}; within 0.03 m of him: ${finite.filter((one) => distance(one) < 0.03).length}`);
}

// 2. Each narrowing of `turn`, taken out alone: the facing lines the copy then gives wrongly.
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
const two = new Float32Array(2);
const pair = new Float32Array(2);
/** check.ts:106-113, with the copy handed in. */
function answered(copy, asked) {
  const parts = asked.split(" ");
  const rules = RULE_SETS.find(([, zone]) => hex(zone) === parts[3]);
  if (rules === undefined) return `${asked} -> no rule set`;
  new Uint32Array(two.buffer).set([Number.parseInt(parts[4], 16), Number.parseInt(parts[5], 16)]);
  const turned = copy.facingToward(rules[1], two, Number.parseInt(parts[8], 10), Number.parseInt(parts[9], 10), Number.parseInt(parts[10], 10), pair);
  const facing = turned ? `${hex(pair[0])} ${hex(pair[1])}` : `${parts[6]} ${parts[7]}`;
  return `${asked} -> ${facing === `${parts[6]} ${parts[7]}` ? "kept" : "turned"} ${facing}`;
}
const wrong = (copy, list) => list.filter((line) => answered(copy, line.slice(0, line.indexOf(" -> "))) !== line);
const base = await import(pathToFileURL(`${here}/m-base/cast.ts`).href);
console.log(`the unchanged copy: ${wrong(base, named).length} named and ${wrong(base, seeded).length} seeded facing lines wrong`);
for (const [i, call] of calls.entries()) {
  if (call.line < 303 || call.line > 305) continue;
  const copy = await import(pathToFileURL(`${here}/m-${i}/cast.ts`).href);
  const [inNamed, inSeeded] = [wrong(copy, named), wrong(copy, seeded)];
  const flips = inSeeded.filter((line) => answered(copy, line.slice(0, line.indexOf(" -> "))).split(" -> ")[1].split(" ")[0] !== line.split(" -> ")[1].split(" ")[0]).length;
  const hisOnly = inSeeded.filter((line) => line.split(" ")[3] === "3e99999a").length;
  console.log(`  #${i} line ${call.line}, Math.fround(${call.inner.length > 50 ? `${call.inner.slice(0, 50)}...` : call.inner}) out: named wrong ${inNamed.length} of ${named.length}, seeded wrong ${inSeeded.length} of ${seeded.length} (under his rules ${hisOnly}, without the close aim ${inSeeded.length - hisOnly}; kept-or-turned flips ${flips})`);
}

// 3. cast.ts:47's narrowing: can it change a bit? No f32 lies above f32(0.02) and at or below the double 0.02.
floats[0] = 0.02;
const low = floats[0];
words[0] += 1;
const next = floats[0];
console.log(`f32(0.02) = ${low} ${low < 0.02 ? "<" : ">="} 0.02 (the double); the next f32 up = ${next} ${next > 0.02 ? ">" : "<="} 0.02`);
floats[0] = 0.0055;
const hold = floats[0];
console.log(`f32(0.0055) = ${hold} ${hold < 0.0055 ? "<" : hold > 0.0055 ? ">" : "="} 0.0055 (the double)`);
