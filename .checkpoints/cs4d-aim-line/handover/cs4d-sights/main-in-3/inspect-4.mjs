// Where the rows a side dropped from "In flight" went, and how line 3's chain differs (read only; writes nothing).
import { readFileSync } from "node:fs";

const NOTES = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/main-in-3/";
const read = (name) => readFileSync(`${NOTES}${name}`, "utf8").split("\n");
const [base, ours, main] = [1, 2, 3].map((n) => read(`stage${n}-STATUS.md`));
const archive = read("dry-STATUS_ARCHIVE.md");

console.log("== the rows under 'In flight' on each side (first 110 characters, length)");
const flight = (side) => {
  const from = side.findIndex((l) => l.startsWith("## ") && l.includes("In flight"));
  const to = side.findIndex((l, at) => at > from && l.startsWith("## "));
  return side.slice(from, to);
};
for (const [name, side] of [["base", base], ["ours", ours], ["main", main]]) {
  console.log(`-- ${name}`);
  flight(side).forEach((l) => console.log(`   [${l.length}] ${l.slice(0, 110)}`));
}
console.log("\n== the base's rows a side dropped: do they stand byte for byte in the merged archive?");
const rowsOf = (side) => flight(side).filter((l) => l.startsWith("| ") && !l.startsWith("| ---") && !l.startsWith("| PR"));
for (const row of rowsOf(base)) {
  const [inOurs, inMain] = [ours.includes(row), main.includes(row)];
  if (inOurs && inMain) continue;
  console.log(`-- dropped by ${inOurs ? "main" : inMain ? "ours" : "both"}: ${row.slice(0, 90)}`);
  console.log(`   byte for byte in the merged archive: ${archive.includes(row)}`);
  const cell = row.split(" | ")[1].slice(0, 40);
  archive.forEach((l, at) => {
    if (l.includes(cell)) console.log(`   the archive's line ${at + 1} holds "${cell}" [${l.length}]: ${l.slice(0, 120)}`);
  });
}
console.log("\n== the archive: lines each side added (first 140 characters)");
const [aBase, aOurs, aMain] = ["ddf117cf", "HEAD", "main"].map(() => null);
void aBase; void aOurs; void aMain;

console.log("\n== line 3's chain");
const head = "_Last updated: ";
const chain = (line) => line.slice(head.length, -1).split(" Before it: ");
const [b, o, m] = [chain(base[2]), chain(ours[2]), chain(main[2])];
const inBase = new Set(b);
console.log(`base ${b.length} entries, ours ${o.length}, main ${m.length}; line ends with "_": ${[base[2], ours[2], main[2]].map((l) => l.endsWith("_"))}`);
console.log(`twice on a side: base ${b.length - new Set(b).size}, ours ${o.length - new Set(o).size}, main ${m.length - new Set(m).size}`);
const show = (name, side) => {
  side.forEach((e, at) => {
    if (!inBase.has(e)) console.log(`   ${name} new at ${at} [${e.length}]: ${e.slice(0, 130)}`);
  });
  const kept = side.filter((e) => inBase.has(e));
  console.log(`   ${name}: ${side.length - kept.length} new, ${kept.length} of the base's ${b.length} kept, in the base's order: ${kept.every((e, i) => e === b[b.indexOf(kept[0]) + i])}; the base's entries it dropped: ${b.filter((e) => !side.includes(e)).length}`);
  b.forEach((e, at) => {
    if (!side.includes(e)) console.log(`   ${name} dropped the base's entry ${at} [${e.length}]: ${e.slice(0, 130)}`);
  });
};
show("ours", o);
show("main", m);
console.log(`new on both sides: ${o.filter((e) => !inBase.has(e) && m.includes(e)).length}`);
