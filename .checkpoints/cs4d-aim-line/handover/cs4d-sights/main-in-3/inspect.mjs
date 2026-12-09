// Reads the three docs of the trial take-in (git merge-tree's tree, saved with their conflict marks) and prints each
// hunk's shape: how many lines each side has and how each begins. Writes nothing.
import { readFileSync } from "node:fs";

const DIR = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/main-in-3/";
const width = Number(process.argv[2] ?? 110);
for (const name of ["DECISIONS", "STATUS", "REPO_MAP"]) {
  const lines = readFileSync(`${DIR}trial-${name}.md`, "utf8").split("\n");
  console.log(`== ${name}: ${lines.length - 1} lines`);
  let n = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (!lines[i].startsWith("<<<<<<< ")) continue;
    const m = lines.indexOf("=======", i);
    const z = lines.findIndex((l, at) => at > m && l.startsWith(">>>>>>> "));
    n += 1;
    console.log(`-- hunk ${n} at line ${i + 1}: ours ${m - i - 1} lines, main ${z - m - 1} lines`);
    for (const l of lines.slice(i + 1, m)) console.log(`   ours (${l.length}): ${l.slice(0, width)}`);
    for (const l of lines.slice(m + 1, z)) console.log(`   main (${l.length}): ${l.slice(0, width)}`);
    i = z;
  }
}
