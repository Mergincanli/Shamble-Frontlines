// Reads the trial take-in's three docs (with conflict marks) and the saved base and main versions, and prints for
// each hunk line whether the base holds it, plus the shape of STATUS's line 3 as a chain. Writes nothing.
import { readFileSync } from "node:fs";

const DIR = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/main-in-3/";
const ROOT = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/";
const read = (p) => readFileSync(p, "utf8").split("\n");
const key = (l) => (l.startsWith("| ") ? l.slice(0, l.indexOf("|", 2) + 1) : l.slice(0, 60));
for (const name of ["DECISIONS", "STATUS", "REPO_MAP"]) {
  const lines = read(`${DIR}trial-${name}.md`);
  const base = read(`${DIR}base-${name}.md`);
  const main = read(`${DIR}main-${name}.md`);
  const ours = read(`${ROOT}docs/${name}.md`);
  console.log(`== ${name}: base ${base.length - 1}, ours ${ours.length - 1}, main ${main.length - 1}, trial ${lines.length - 1} lines`);
  const inBase = new Set(base);
  let n = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (!lines[i].startsWith("<<<<<<< ")) continue;
    const m = lines.indexOf("=======", i);
    const z = lines.findIndex((l, at) => at > m && l.startsWith(">>>>>>> "));
    n += 1;
    console.log(`-- hunk ${n} at line ${i + 1} (before it: ${key(lines[i - 1] ?? "").slice(0, 70)}; after it: ${key(lines[z + 1] ?? "").slice(0, 70)})`);
    const o = lines.slice(i + 1, m);
    const t = lines.slice(m + 1, z);
    for (const l of o) console.log(`   ours ${inBase.has(l) ? "BASE" : t.includes(l) ? "SAME" : "new "} ${l.length} ${key(l).slice(0, 90)}`);
    for (const l of t) console.log(`   main ${inBase.has(l) ? "BASE" : o.includes(l) ? "SAME" : "new "} ${l.length} ${key(l).slice(0, 90)}`);
    i = z;
  }
  if (name === "STATUS") {
    const head = "_Last updated: ";
    const chain = (line) => line.slice(head.length, -1).split(" Before it: ");
    const [b, o, m] = [chain(base[2]), chain(ours[2]), chain(main[2])];
    const sb = new Set(b);
    console.log(`   line 3 chains: base ${b.length}, ours ${o.length}, main ${m.length} entries`);
    console.log(`   ours' new at: ${o.map((e, i) => (sb.has(e) ? -1 : i)).filter((i) => i >= 0).join(", ")}`);
    console.log(`   main's new at: ${m.map((e, i) => (sb.has(e) ? -1 : i)).filter((i) => i >= 0).join(", ")}`);
    console.log(`   base entries gone from ours: ${b.filter((e) => !o.includes(e)).length}; from main: ${b.filter((e) => !m.includes(e)).length}`);
    console.log(`   ours' kept base entries in base order: ${o.filter((e) => sb.has(e)).every((e, i) => e === b[i])}; main's: ${m.filter((e) => sb.has(e)).every((e, i) => e === b[i])}`);
    for (const [who, c] of [["ours", o], ["main", m]]) c.forEach((e, i) => { if (!sb.has(e)) console.log(`   ${who} new [${i}] ${e.slice(0, 120)}`); });
    console.log(`   base [0] ${b[0].slice(0, 120)}`);
  }
}
