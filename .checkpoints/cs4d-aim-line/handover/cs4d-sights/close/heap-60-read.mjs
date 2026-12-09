// A reader for heap-60.log (the fix pass's 60 runs of the committed heap test on the new bytes): E7's items in short.
//   node .gate/notes/cs4d-sights/close/heap-60-read.mjs <the log>
import { readFileSync } from "node:fs";

const lines = readFileSync(process.argv[2], "utf8").split("\n");
let run = 0;
let loop = null;
let under = null;
let rest = null;
const outcomes = [];
const child = [];
const bands = new Map();
const subjects = new Map();
const idle = { readings: 0, held: 0, max: 0 };
const planted = { A: [], B: [] };
const restMedians = [];
const loopsOf = new Map();
let wholeOk = 0;
let wholeBad = 0;
for (const line of lines) {
  let m;
  if ((m = /^===== run (\d+): (\w+) \(exit (\d+)\)/.exec(line))) {
    run = Number(m[1]);
    outcomes.push(`${m[2]}/${m[3]}`);
    continue;
  }
  if ((m = /^the aim line's heap, .*, (\d+) ms:/.exec(line))) {
    child.push(Number(m[1]));
    continue;
  }
  if (line.startsWith("  the band:")) {
    bands.set(line.trim(), (bands.get(line.trim()) ?? 0) + 1);
    continue;
  }
  if (/^ {2}\S/.test(line)) {
    loop = line.trim();
    loopsOf.set(run, (loopsOf.get(run) ?? 0) + 1);
    continue;
  }
  if ((m = /^ {4}under its calls ([\d ]+): median (\d+).*; (\d+) of 9 windows hold a byte/.exec(line))) {
    under = m[1].trim().split(" ").map(Number);
    const held = Number(m[3]);
    if (loop.startsWith("planted A")) planted.A.push(Number(m[2]));
    else if (loop.startsWith("planted B")) planted.B.push(Number(m[2]));
    else if (loop.startsWith("idle")) {
      idle.readings += 1;
      idle.held += held;
      idle.max = Math.max(idle.max, ...under);
    } else {
      const entry = subjects.get(loop) ?? { readings: 0, held: 0, max: 0 };
      entry.readings += 1;
      entry.held += held;
      entry.max = Math.max(entry.max, ...under);
      subjects.set(loop, entry);
    }
    continue;
  }
  if ((m = /^ {4}the rest ([\d ]+): median (\d+)/.exec(line))) {
    rest = m[1].trim().split(" ").map(Number);
    restMedians.push(Number(m[2]));
    continue;
  }
  if ((m = /^ {4}the whole ([\d ]+): median (\d+)/.exec(line))) {
    const whole = m[1].trim().split(" ").map(Number);
    if (whole.every((value, k) => value === under[k] + rest[k])) wholeOk += 1;
    else wholeBad += 1;
  }
}
const sorted = (values) => [...values].sort((a, b) => a - b);
const span = (values) => `${sorted(values)[0]} to ${sorted(values).at(-1)}, median ${sorted(values)[Math.floor(values.length / 2)]}`;
console.log(`runs ${outcomes.length}: ${[...new Set(outcomes)].map((o) => `${o} x${outcomes.filter((x) => x === o).length}`).join(", ")}`);
console.log(`the child's time, ms: ${span(child)} (${child.length} readings)`);
console.log(`loops a run: ${[...new Set(loopsOf.values())].join(", ")} in ${loopsOf.size} runs`);
for (const [band, count] of bands) console.log(`band x${count}: ${band}`);
console.log(`idle: ${idle.readings} readings, ${idle.held} windows hold a byte, largest ${idle.max}`);
console.log(`subjects: ${subjects.size} kinds`);
let windows = 0;
let heldAll = 0;
for (const [name, entry] of subjects) {
  windows += entry.readings * 9;
  heldAll += entry.held;
  console.log(`  ${entry.readings} readings, ${entry.held} windows hold a byte, largest ${entry.max}: ${name.slice(0, 70)}`);
}
console.log(`subject windows ${windows}, holding a byte ${heldAll}`);
console.log(`the rest's medians, bytes: ${span(restMedians)} (${restMedians.length})`);
console.log(`planted A medians: ${span(planted.A)} (${planted.A.length}); planted B: ${span(planted.B)} (${planted.B.length})`);
console.log(`whole = under + rest: ${wholeOk} hold, ${wholeBad} do not`);
