// Scratch (Builder V9, the close's reading (b); never committed): makes a diagnostic copy of the committed loops
// script, `heap-diag.loops.mjs` beside this file. The copy is the committed text but for the replacements below,
// each of which must match exactly once: its imports name the tree's files in full, it writes a marker line to
// standard output before every window (so that the engine's own trace lines, printed with --trace-opt and
// --trace-deopt, can be placed in a window), and for a window that holds a byte under `run` it prints every sampled
// object's size and place. It judges nothing and is no reading of record: the committed test is.
//   node .gate/notes/cs4d-sights/close/scratch/heap-diag-make.mjs
import { readFileSync, writeFileSync } from "node:fs";

const tree = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line";
const from = `${tree}/packages/client/src/cast/line-heap.loops.mjs`;
const to = `${tree}/.gate/notes/cs4d-sights/close/scratch/heap-diag.loops.mjs`;
let text = readFileSync(from, "utf8");
function swap(old, next) {
  const parts = text.split(old);
  if (parts.length !== 2) throw new Error(`${parts.length - 1} matches of: ${old}`);
  text = parts.join(next);
}
swap('import { readFileSync } from "node:fs";', 'import { readFileSync, writeSync } from "node:fs";');
swap('from "../app/content.ts"', `from "${tree}/packages/client/src/app/content.ts"`);
swap('from "../soldier/rows.ts"', `from "${tree}/packages/client/src/soldier/rows.ts"`);
swap('from "./cast.ts"', `from "${tree}/packages/client/src/cast/cast.ts"`);
swap('from "./line.ts"', `from "${tree}/packages/client/src/cast/line.ts"`);
swap('from "./world.ts"', `from "${tree}/packages/client/src/cast/world.ts"`);
swap("new URL(`../../../../content/${path}`, import.meta.url)", `\`${tree}/content/\${path}\``);
// A window's sampled objects under `run`, one by one: its size as the profile gives it, and its place.
swap(
  '  const { head } = post("HeapProfiler.stopSampling").profile;',
  '  const { head, samples } = post("HeapProfiler.stopSampling").profile;',
);
swap(
  "  return { reading: sums[0], whole, rest: sums[1], stray: sums[2], by: [...by].sort((a, b) => b[1] - a[1]).slice(0, 6) };",
  [
    "  if (sums[0] > 0 && sums[0] < 100_000) {",
    "    const places = new Map();",
    "    const walk = (node, under, path) => {",
    "      const here = under || (node.callFrame.functionName === \"run\" && node.callFrame.url === SELF);",
    "      const trail = here ? `${path} > ${placeOf(node.callFrame)}` : path;",
    "      if (here) places.set(node.id, trail);",
    "      for (const child of node.children) walk(child, here, trail);",
    "    };",
    "    walk(head, false, \"\");",
    "    for (const sample of samples) if (places.has(sample.nodeId)) writeSync(1, `@@ SAMPLE ${sample.size} bytes, ordinal ${sample.ordinal}:${places.get(sample.nodeId)}\\n`);",
    "    writeSync(1, `@@ BYTES ${sums[0]} under run in the window just ended\\n`);",
    "  }",
    "  return { reading: sums[0], whole, rest: sums[1], stray: sums[2], by: [...by].sort((a, b) => b[1] - a[1]).slice(0, 6) };",
  ].join("\n"),
);
swap(
  "  for (let window = 0; window < UNREAD; window += 1) run(loop.step);",
  "  for (let window = 0; window < UNREAD; window += 1) {\n    writeSync(1, `@@ WINDOW ${loop.name.slice(0, 30)} | unread ${window + 1}\\n`);\n    run(loop.step);\n  }",
);
swap(
  "  for (let window = 0; window < WINDOWS; window += 1) windows.push(read(loop.step, strays));",
  "  for (let window = 0; window < WINDOWS; window += 1) {\n    writeSync(1, `@@ WINDOW ${loop.name.slice(0, 30)} | read ${window + 1}\\n`);\n    windows.push(read(loop.step, strays));\n  }",
);
// The result goes out as one short line: each loop's readings, and nothing else.
swap(
  "console.log(\n  JSON.stringify({",
  "writeSync(1, `@@ RESULT ${JSON.stringify(loops.map((loop) => [loop.role, loop.bytes.join(\" \")]))}\\n`);\nif (process.env.HEAP_DIAG_WHOLE === \"1\") console.log(\n  JSON.stringify({",
);
writeFileSync(to, text);
console.log(`wrote ${to}`);
