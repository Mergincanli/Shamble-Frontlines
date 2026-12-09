// One window-level reader for both sets of heap runs (Builder V9, the close's reading (b)): step h's 360 runs
// (`step-h/heap2-fix-360.log`, "RUN n OF 360: exit e" after each run) and the fix pass's 60 (`close/heap-60.log`,
// "===== run n: ..." before each run). For the idle and for every subject kind it counts the readings, the windows
// and the windows that hold a byte under the calls, and it prints every such window with the functions the log
// names for it. The planted loops are counted only. Reads the one log named; writes nothing.
//   node .gate/notes/cs4d-sights/close/heap-windows.mjs <a log>
import { readFileSync } from "node:fs";

const lines = readFileSync(process.argv[2], "utf8").split("\n");
const before = lines.some((line) => /^===== run \d+:/.test(line));
let run = before ? 0 : 1;
let loop = null;
let last = null;
const kinds = new Map();
const events = [];
let planted = 0;
for (const [at, line] of lines.entries()) {
  let m;
  if (before && (m = /^===== run (\d+):/.exec(line))) {
    run = Number(m[1]);
    continue;
  }
  if (!before && (m = /^RUN (\d+) OF \d+: exit/.exec(line))) {
    run = Number(m[1]) + 1;
    continue;
  }
  if (/^ {2}\S/.test(line) && !line.startsWith("  the band:")) {
    loop = line.trim();
    continue;
  }
  if ((m = /^ {4}under its calls ([\d ]+): median (\d+)/.exec(line))) {
    const windows = m[1].trim().split(" ").map(Number);
    if (loop.startsWith("planted")) {
      planted += 1;
      last = null;
      continue;
    }
    const kind = kinds.get(loop) ?? { readings: 0, windows: 0, held: 0, runs: new Set(), most: 0, largest: 0 };
    const held = windows.filter((bytes) => bytes !== 0).length;
    kind.readings += 1;
    kind.windows += windows.length;
    kind.held += held;
    kind.most = Math.max(kind.most, held);
    kind.largest = Math.max(kind.largest, ...windows);
    if (held > 0) {
      kind.runs.add(run);
      last = { run, line: at + 1, loop, windows, median: Number(m[2]), named: [] };
      events.push(last);
    } else last = null;
    kinds.set(loop, kind);
    continue;
  }
  if (last !== null && (m = /^ {6}window (\d+), (\d+): (.*)$/.exec(line))) last.named.push(`window ${m[1]}, ${m[2]} bytes: ${m[3]}`);
}
let readings = 0;
let windows = 0;
let held = 0;
console.log(`${process.argv[2]}: ${run - (before ? 0 : 1)} runs, ${planted} planted readings (not listed)`);
for (const [name, kind] of kinds) {
  if (!name.startsWith("idle")) {
    readings += kind.readings;
    windows += kind.windows;
    held += kind.held;
  }
  console.log(`  ${kind.readings} readings, ${kind.windows} windows, ${kind.held} hold a byte (in ${kind.runs.size} runs; most in one reading ${kind.most}; largest ${kind.largest}): ${name.slice(0, 60)}`);
}
console.log(`subject kinds ${kinds.size - 1}: ${readings} readings, ${windows} windows, ${held} hold a byte`);
for (const event of events) {
  console.log(`run ${event.run}, log line ${event.line}: ${event.loop.slice(0, 60)}\n    ${event.windows.join(" ")} (median ${event.median})`);
  for (const named of event.named) console.log(`    ${named}`);
}
