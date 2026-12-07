// Step k's check of STATUS (outside git): against the committed file, only line 3 and the aim line's row changed,
// and in the row every passage that k does not touch still stands once.
//   node check-row.mjs <the committed STATUS, written to a file> <the working STATUS>
import { readFileSync } from "node:fs";

const was = readFileSync(process.argv[2], "utf8").split("\n");
const now = readFileSync(process.argv[3], "utf8").split("\n");
if (was.length !== now.length) throw new Error(`lines: ${was.length} before, ${now.length} now`);
const changed = was.flatMap((line, at) => (line === now[at] ? [] : [at + 1]));
console.log("changed lines:", changed.join(", "));
const row = changed.find((at) => now[at - 1].startsWith("| (not yet opened) | 4d's second pull request"));
if (row === undefined) throw new Error("the aim line's row is not among the changed lines");
const before = was[row - 1];
const after = now[row - 1];
console.log(`the row: ${before.length} characters before, ${after.length} now`);
const KEPT = [
  "**ALLOC-FLAKE** (Medium, lane 1's test, not this pull request's change; open)",
  "risk tier 1, needs his go",
  "the plan: `plan-4d.md` revision 11",
  "counted at step g: 5,489 lines",
  "counted at step h: 6,029 lines",
  "21 designed lines moved to slopes",
  "his Advisor's word if the count reaches 8,400",
  "**the heap test**",
  "**how the mark came to be, told whole**",
  "a Medium, closed by slopes",
];
for (const passage of KEPT) {
  const count = (text) => text.split(passage).length - 1;
  if (count(before) !== 1 || count(after) !== 1) throw new Error(`"${passage}": ${count(before)} before, ${count(after)} now`);
}
// Every word of the old row is still there, in order, but for the three places k rewrites.
const REWRITTEN = [
  ["not yet held by a test, and step j's browser specs' to hold:", "held since step j's browser specs, below:"],
  [", and about 6,300 are projected with step j's browser specs (k is docs);", null],
  ["main ba4be1f0 taken in by a merge, 455954f2)", "main ba4be1f0 taken in by a merge, 455954f2;"],
];
let rest = before;
for (const [old] of REWRITTEN) {
  if (rest.split(old).length !== 2) throw new Error(`the old row does not hold once: ${old}`);
  rest = rest.replace(old, "\u0000");
}
// And one place where k only puts a passage in (step j's), between two words that both stay.
const INSERTED_AT = "searched ties; **ALLOC-FLAKE**";
if (rest.split(INSERTED_AT).length !== 2) throw new Error("the place of step j's passage is not there once");
rest = rest.replace(INSERTED_AT, "searched ties;\u0000 **ALLOC-FLAKE**");
let from = 0;
for (const piece of rest.split("\u0000")) {
  const at = after.indexOf(piece, from);
  if (at < 0) throw new Error(`a kept stretch of the old row is gone: ${piece.slice(0, 80)}…`);
  from = at + piece.length;
}
console.log(`every kept stretch of the old row stands in order; ${KEPT.length} named passages once each`);
