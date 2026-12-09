// Scratch (Builder V9, the close's reading (b); never committed): runs the diagnostic copy of the heap loops
// (`heap-diag.loops.mjs`, made by `heap-diag-make.mjs`) again and again, one child at a time, each with the engine's
// inlining off as the committed test has it and with the engine's own trace of compiling and deoptimizing on. For
// every run it prints: the idle's and each subject kind's windows that hold a byte under `run`; every trace line
// of the engine that falls in a READ window (a compile or a deopt after the two unread windows); and, for a run
// with such a byte, the child's whole output for the loops concerned. Reads the tree; writes standard output only.
//   node .gate/notes/cs4d-sights/close/scratch/heap-diag-run.mjs <runs> > <a log>
import { spawnSync } from "node:child_process";

const runs = Number(process.argv[2] ?? "1");
const diag = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/scratch/heap-diag.loops.mjs";
let withBytes = 0;
let withLate = 0;
for (let k = 1; k <= runs; k += 1) {
  const child = spawnSync("stdbuf", ["-o0", process.execPath, "--no-turbo-inlining", "--trace-opt", "--trace-deopt", diag], {
    encoding: "utf8",
    timeout: 180_000,
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, NODE_OPTIONS: "" },
  });
  const lines = (child.stdout ?? "").split("\n");
  let window = "(before the first window)";
  const late = [];
  const held = new Set();
  let result = "(no result)";
  for (const line of lines) {
    if (line.startsWith("@@ WINDOW ")) window = line.slice(10);
    else if (line.startsWith("@@ BYTES ")) held.add(window.split(" | ")[0]);
    else if (line.startsWith("@@ RESULT ")) result = JSON.parse(line.slice(10)).filter(([role, bytes]) => !role.startsWith("planted") && /[1-9]/.test(bytes)).map(([role, bytes]) => `${role}: ${bytes}`).join("; ");
    else if (!line.startsWith("@@") && line !== "" && / \| read \d+$/.test(window)) late.push(`${window} :: ${line.slice(0, 220)}`);
  }
  const byted = result !== "" && result !== "(no result)";
  if (byted) withBytes += 1;
  if (late.length > 0) withLate += 1;
  console.log(`##### run ${k} of ${runs}: exit ${child.status}${child.error ? ` (${child.error.message})` : ""}; windows with a byte: ${byted ? result : result === "" ? "none" : result}; trace lines in read windows: ${late.length}`);
  for (const line of late) console.log(`  late: ${line}`);
  if (byted) {
    let show = false;
    for (const line of lines) {
      if (line.startsWith("@@ WINDOW ")) show = held.has(line.slice(10).split(" | ")[0]);
      if (show) console.log(`  | ${line.slice(0, 260)}`);
    }
  }
}
console.log(`##### done: ${runs} runs; ${withBytes} with a byte in an idle or subject window; ${withLate} with an engine trace line in a read window`);
