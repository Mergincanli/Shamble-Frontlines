// Is the function in the tree the trial's, character for character? (the advisor agent's condition 2). Writes nothing.
import { readFileSync } from "node:fs";

const cut = (path) => {
  const text = readFileSync(path, "utf8");
  const from = text.indexOf("function handOverProblems(source) {");
  const to = text.indexOf("\n}\n", from);
  if (from < 0 || to < 0) throw new Error(`the function is not in ${path}`);
  return text.slice(from, to + 3);
};
const tree = cut("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/packages/client/src/cast/fence.test.mjs");
const trial = cut("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/scratch/handover-trial.mjs");
console.log(tree === trial ? `the function in the tree is the trial's, character for character (${tree.length} characters)` : "DIFFERENT");
process.exitCode = tree === trial ? 0 : 1;
