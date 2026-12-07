// Step j, J5: each browser test's seconds in two of CI's toolchain logs (a base and a head), by project, file and
// title. Prints the pace (the head's seconds over the base's, on the tests both runs hold), the tests only one run
// holds, and what the head's new tests cost at the base's pace. Reads the two logs, writes nothing.
//   node .gate/notes/cs4d-sights/step-j/ci-seconds.mjs <base log> <head log>
import { readFileSync } from "node:fs";

const read = (path) => {
  const tests = new Map();
  const totals = [];
  for (const raw of readFileSync(path, "utf8").split("\n")) {
    const line = raw.replace(/\u001b\[[0-9;]*m/g, "");
    const total = /^\S+\s+(\d+) passed \(([0-9.]+)(ms|s|m)\)/.exec(line);
    if (total !== null) totals.push(`${total[1]} passed (${total[2]}${total[3]})`);
    const test = /✓\s+\d+ \[(chromium|firefox)\] › (\S+?):\d+:\d+ › (.*) \(([0-9.]+)(ms|s|m)\)\s*$/.exec(line);
    if (test === null) continue;
    const seconds = Number(test[4]) * (test[5] === "ms" ? 0.001 : test[5] === "m" ? 60 : 1);
    // The paced spec's first test gained words at its title's end in step j: it is the same test.
    const title = test[3].startsWith("the camera still: the replay's hashes are the recording's") ? "the camera still: the replay's hashes are the recording's (…)" : test[3];
    const key = `${test[1]} | ${test[2].replace("packages/e2e/tests/", "")} | ${title}`;
    if (tests.has(key)) throw new Error(`twice: ${key}`);
    tests.set(key, seconds);
  }
  return { tests, totals };
};
const [base, head] = [read(process.argv[2]), read(process.argv[3])];
console.log(`base: ${base.tests.size} tests read, totals ${base.totals.join(", ")}`);
console.log(`head: ${head.tests.size} tests read, totals ${head.totals.join(", ")}`);
for (const project of ["chromium", "firefox"]) {
  const of = (run) => [...run.tests].filter(([key]) => key.startsWith(`${project} |`));
  const both = of(base).filter(([key]) => head.tests.has(key));
  const sumBase = both.reduce((sum, [, s]) => sum + s, 0);
  const sumHead = both.reduce((sum, [key]) => sum + head.tests.get(key), 0);
  const pace = sumHead / sumBase;
  const all = (run) => of(run).reduce((sum, [, s]) => sum + s, 0);
  console.log(`== ${project}: ${both.length} tests in both runs: base ${sumBase.toFixed(1)} s, head ${sumHead.toFixed(1)} s, pace ${pace.toFixed(3)}; every test: base ${all(base).toFixed(1)} s, head ${all(head).toFixed(1)} s`);
  const onlyHead = of(head).filter(([key]) => !base.tests.has(key));
  const onlyBase = of(base).filter(([key]) => !head.tests.has(key));
  for (const [key, s] of onlyHead) console.log(`  only in the head: ${s.toFixed(1)} s (${(s / pace).toFixed(1)} s at the base's pace): ${key.slice(0, 150)}`);
  for (const [key, s] of onlyBase) console.log(`  only in the base: ${s.toFixed(1)} s: ${key.slice(0, 150)}`);
  const added = onlyHead.reduce((sum, [, s]) => sum + s, 0);
  console.log(`  the head's new tests: ${added.toFixed(1)} s as run, ${(added / pace).toFixed(1)} s at the base's pace`);
  const paced = "chromium | paced/paced.spec.ts | the camera still: the replay's hashes are the recording's (…)";
  if (project === "chromium" && base.tests.has(paced)) console.log(`  the paced spec's first test: base ${base.tests.get(paced).toFixed(1)} s, head ${head.tests.get(paced).toFixed(1)} s (${(head.tests.get(paced) / pace).toFixed(1)} s at the base's pace)`);
  const slow = both.map(([key, s]) => [key, s, head.tests.get(key)]).sort((a, b) => b[2] - b[1] - (a[2] - a[1])).slice(0, 5);
  for (const [key, b, h] of slow) console.log(`  moved most: ${b.toFixed(1)} → ${h.toFixed(1)} s: ${key.slice(0, 120)}`);
}
