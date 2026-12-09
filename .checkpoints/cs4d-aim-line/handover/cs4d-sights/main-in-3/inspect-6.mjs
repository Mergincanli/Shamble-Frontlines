// After the take-in: does this branch's own row under "In flight", line 3's first entry, or an open line still say
// something the take-in made stale? Prints each place a watched word stands, with 110 characters around it.
// Also the heads of the archive's rows 170 to 192 (their order). Read only; writes nothing.
import { readFileSync } from "node:fs";

const ROOT = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/";
const status = readFileSync(`${ROOT}docs/STATUS.md`, "utf8").split("\n");
const row = status.find((l) => l.startsWith("| (not yet opened) | 4d's second pull request, the aim line"));
const WATCH = ["ddf117cf", "11c1077f", "448", "460", "6,740", "8,400", "take-in", "taken in", "main-in", "takes main", "main in", "not yet", "still ahead", "to come", "next:", "Next:", "99 ", "68 ", "69 ", "108", "109", "eight lines", "seven lines", "#114", "draft"];
const around = (text, word) => {
  const out = [];
  for (let at = text.indexOf(word); at !== -1; at = text.indexOf(word, at + 1)) out.push(`…${text.slice(Math.max(0, at - 110), at + word.length + 110)}…`);
  return out;
};
console.log(`== the aim line's row: ${row.length} characters; its cells' lengths: ${row.split(" | ").map((c) => c.length).join(", ")}`);
for (const word of WATCH) for (const hit of around(row, word)) console.log(`[${word}] ${hit}\n`);
console.log("== the row's last 900 characters:");
console.log(row.slice(-900));
console.log("\n== line 3's first two entries:");
console.log(status[2].split(" Before it: ").slice(0, 2).join("\n"));
console.log("\n== line 2 (the cap's line), whole:");
console.log(status[1]);
console.log("\n== the archive's rows 170 to 192, their first 130 characters:");
const archive = readFileSync(`${ROOT}docs/archive/STATUS_ARCHIVE.md`, "utf8").split("\n");
for (let at = 169; at < 192; at += 1) console.log(`${at + 1}: ${archive[at].slice(0, 130)}`);
