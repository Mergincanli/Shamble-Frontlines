// Condition 8: every line of the committed text as it stood at 4be2b41a stays in the new text, in order; what
// differs is additions and the `counts` line.
//   node .gate/notes/cs4d-sights/close/old-lines-stay.mjs <the old text> <the new text>
import { readFileSync } from "node:fs";

const [before, after] = [process.argv[2], process.argv[3]].map((path) => readFileSync(path, "utf8").split("\n"));
let at = 0;
const gone = [];
const kept = [];
for (const [number, line] of before.entries()) {
  const found = after.indexOf(line, at);
  if (found < 0) gone.push(`${number + 1}: ${line.slice(0, 160)}`);
  else {
    kept.push(found);
    at = found + 1;
  }
}
const keptSet = new Set(kept);
const added = after.map((line, number) => [number + 1, line]).filter(([number]) => !keptSet.has(number - 1));
const kinds = new Map();
for (const [, line] of added) {
  const words = line.split(" ");
  const kind = words[0] === "counts" ? "counts" : line === "" ? "(empty)" : `${words[0]} ${/^seed-/.test(words[2] ?? words[1] ?? "") ? (words[2] ?? words[1]).replace(/\d+$/, "N") : (words[2] ?? words[1] ?? "")}`;
  kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
}
console.log(`old lines ${before.length}, new lines ${after.length}`);
console.log(`old lines found in the new text, in order: ${kept.length}; not found: ${gone.length}`);
for (const line of gone) console.log(`  gone ${line}`);
console.log(`new lines that are no old line: ${added.length}`);
for (const [kind, count] of kinds) console.log(`  ${count} x ${kind}`);
const first = added.filter(([, line]) => /seed-facing-/.test(line));
if (first.length > 0) console.log(`seeded facings: lines ${first[0][0]} to ${first.at(-1)[0]}, one block: ${first.at(-1)[0] - first[0][0] + 1 === first.length}`);
const named = added.filter(([, line]) => !/seed-facing-/.test(line) && !line.startsWith("counts"));
for (const [number, line] of named) console.log(`  line ${number}: ${line.slice(0, 110)}`);
