// Prints the passages of STATUS's aim line row that say "veto" or "default", each with some words around it.
// Reads the file named on the command line; writes nothing.
import { readFileSync } from "node:fs";

const lines = readFileSync(process.argv[2], "utf8").split("\n");
const row = lines.find((line) => line.startsWith("| (not yet opened) | 4d's second pull request, the aim line"));
if (row === undefined) throw new Error("the aim line's row is not there");
console.log(`the row: ${row.length} characters`);
const word = new RegExp(process.argv[3] ?? "veto", "g");
let last = -10_000;
for (const match of row.matchAll(word)) {
  if (match.index - last < 500) continue;
  last = match.index;
  console.log(`-- at ${match.index}: ${row.slice(Math.max(0, match.index - 500), match.index + 400)}`);
}
