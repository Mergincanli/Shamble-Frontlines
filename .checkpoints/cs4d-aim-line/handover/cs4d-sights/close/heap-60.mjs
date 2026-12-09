// The committed heap test, run again and again as CI runs it (vitest, from the page's package), every run's whole
// output printed: the fix pass's runs on the new bytes (the ruling's point 4). Nothing is written but stdout.
//   node .gate/notes/cs4d-sights/close/heap-60.mjs 60 > <one log file>
import { spawnSync } from "node:child_process";

const CLIENT = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/packages/client";
const runs = Number(process.argv[2] ?? 60);
let failed = 0;
for (let run = 1; run <= runs; run += 1) {
  const result = spawnSync("node", ["../../node_modules/vitest/vitest.mjs", "run", "src/cast/line-heap.test.mjs"], { cwd: CLIENT, encoding: "utf8" });
  const text = `${result.stdout}\n${result.stderr}`;
  const passed = result.status === 0 && /Tests\s+1 passed/.test(text);
  if (!passed) failed += 1;
  console.log(`===== run ${run}: ${passed ? "passed" : "FAILED"} (exit ${result.status}) ${new Date().toISOString()}`);
  console.log(text);
}
console.log(`===== ${runs} runs, ${failed} failed`);
