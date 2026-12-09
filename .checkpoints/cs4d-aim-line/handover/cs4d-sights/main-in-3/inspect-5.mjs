// Line 3's chain on each side: is it in date order (newest first)? And main's first two entries whole (read only).
import { readFileSync } from "node:fs";

const NOTES = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/main-in-3/";
const read = (name) => readFileSync(`${NOTES}${name}`, "utf8").split("\n");
const head = "_Last updated: ";
const chain = (line) => line.slice(head.length, -1).split(" Before it: ");
for (const [name, n] of [["base", 1], ["ours", 2], ["main", 3]]) {
  const entries = chain(read(`stage${n}-STATUS.md`)[2]);
  const dates = entries.map((e) => /^(\d{4}-\d{2}-\d{2}) /.exec(e)?.[1]);
  const undated = dates.filter((d) => d === undefined).length;
  const rises = [];
  dates.forEach((d, at) => {
    if (at > 0 && d !== undefined && dates[at - 1] !== undefined && dates[at - 1] < d) rises.push(`${at - 1}:${dates[at - 1]} -> ${at}:${d}`);
  });
  console.log(`${name}: ${entries.length} entries, ${undated} without a date at their head, ${rises.length} places where the date rises going down: ${rises.join("; ")}`);
  console.log(`   dates: ${dates.join(" ")}`);
}
const m = chain(read("stage3-STATUS.md")[2]);
console.log(`\nmain's entry 0 whole:\n${m[0]}\n\nmain's entry 1 whole:\n${m[1]}\n\nmain's entry 6 whole:\n${m[6]}`);
const o = chain(read("stage2-STATUS.md")[2]);
console.log(`\nours' entry 0 whole:\n${o[0]}`);
