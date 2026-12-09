// Advisor's own independent read of the 360-run log (not the builder's reader).
import { readFileSync } from "node:fs";
const lines = readFileSync(process.argv[2], "utf8").split("\n");
let run = 1, loop = null, idx = -1;
const perName = new Map(); const restMed = []; const pa = [], pb = []; const child = []; const idleOdd = [];
const loopsPerRun = new Map(); let wholeOk = 0, wholeBad = 0; let pendingUnder = null, pendingRest = null;
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  let m;
  if ((m = /^RUN (\d+) OF 360: exit (\d+)/.exec(l))) { run = Number(m[1]) + 1; continue; }
  if ((m = /^the aim line's heap, .*, (\d+) ms:/.exec(l))) { child.push(Number(m[1])); idx = -1; continue; }
  if (/^  \S/.test(l) && !l.startsWith("  the band:")) { loop = l.trim(); idx++; loopsPerRun.set(run, (loopsPerRun.get(run) ?? 0) + 1); continue; }
  if ((m = /^    under its calls ([\d ]+): median (\d+).*; (\d+) of 9 windows hold a byte/.exec(l))) {
    const vals = m[1].trim().split(" ").map(Number); pendingUnder = vals;
    const held = Number(m[3]);
    if (loop.startsWith("planted A")) pa.push(Number(m[2]));
    else if (loop.startsWith("planted B")) pb.push(Number(m[2]));
    else if (loop.startsWith("idle")) { if (held > 0) idleOdd.push({ run, line: i + 1, vals }); }
    else { const p = perName.get(loop) ?? { n: 0, held: 0, maxMed: 0 }; p.n++; p.held += held; p.maxMed = Math.max(p.maxMed, Number(m[2]), ...vals); perName.set(loop, p); }
    continue;
  }
  if ((m = /^    the rest ([\d ]+): median (\d+)/.exec(l))) { restMed.push(Number(m[2])); pendingRest = m[1].trim().split(" ").map(Number); continue; }
  if ((m = /^    the whole ([\d ]+): median (\d+)/.exec(l))) { const w = m[1].trim().split(" ").map(Number); if (w.every((x, k) => x === pendingUnder[k] + pendingRest[k])) wholeOk++; else wholeBad++; continue; }
}
const s = (a) => [...a].sort((x, y) => x - y);
console.log("child ms", s(child)[0], s(child).at(-1), child.length);
console.log("loops per run distinct counts", [...new Set(loopsPerRun.values())], "runs", loopsPerRun.size);
console.log("subjects", perName.size); for (const [k, v] of perName) console.log(" ", v.n, "readings; windows held", v.held, "; max value", v.maxMed, " ", k.slice(0, 50));
console.log("rest medians", restMed.length, s(restMed)[0], s(restMed).at(-1), s(restMed)[Math.floor(restMed.length / 2)]);
console.log("planted A", pa.length, s(pa)[0], s(pa).at(-1), "B", pb.length, s(pb)[0], s(pb).at(-1));
console.log("whole = under + rest per loop:", wholeOk, "ok,", wholeBad, "bad");
console.log("idle windows held:", JSON.stringify(idleOdd));
