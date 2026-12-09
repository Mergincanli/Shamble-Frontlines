// Shows the shape of the conflicts in the dry run's STATUS and REPO_MAP (read only; writes nothing).
//   node inspect-3.mjs            the hunks, each line's first 150 characters and its length
//   node inspect-3.mjs full N     hunk N of STATUS whole (0-based), every line whole
//   node inspect-3.mjs mapfull N  hunk N of REPO_MAP whole
import { readFileSync } from "node:fs";

const NOTES = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/main-in-3/";
const read = (name) => readFileSync(`${NOTES}${name}`, "utf8").split("\n");
const hunksOf = (lines) => {
  const out = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (!lines[i].startsWith("<<<<<<< ")) continue;
    const m = lines.indexOf("=======", i);
    const z = lines.findIndex((l, at) => at > m && l.startsWith(">>>>>>> "));
    out.push({ at: i + 1, ours: lines.slice(i + 1, m), main: lines.slice(m + 1, z), labels: [lines[i], lines[z]] });
    i = z;
  }
  return out;
};
const [mode, which] = [process.argv[2], Number(process.argv[3])];
for (const doc of ["STATUS", "REPO_MAP"]) {
  const lines = read(`dry-${doc}.md`);
  const [base, ours, main] = [1, 2, 3].map((n) => read(`stage${n}-${doc}.md`));
  const hunks = hunksOf(lines);
  if (mode === undefined) {
    console.log(`\n== ${doc}: ${lines.length - 1} lines with markers; base ${base.length - 1}, ours ${ours.length - 1}, main ${main.length - 1}; ${hunks.length} hunks; labels ${hunks[0]?.labels.join(" / ")}`);
    hunks.forEach((h, n) => {
      console.log(`-- hunk ${n} at line ${h.at}: ours ${h.ours.length} lines, main ${h.main.length} lines`);
      for (const [name, side] of [["ours", h.ours], ["main", h.main]])
        side.forEach((l) => console.log(`   ${name} [${l.length}${base.includes(l) ? ", in base" : ""}${(name === "ours" ? main : ours).includes(l) ? ", on the other side too" : ""}] ${l.slice(0, 150)}`));
    });
  } else if ((mode === "full" && doc === "STATUS") || (mode === "mapfull" && doc === "REPO_MAP")) {
    const h = hunks[which];
    for (const [name, side] of [["ours", h.ours], ["main", h.main]]) side.forEach((l) => console.log(`${name}: ${l}\n`));
  }
}
