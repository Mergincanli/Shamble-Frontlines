// The second take-in of main: how STATUS's "Last updated" line (line 3) differs on the three sides. Reads through
// `git show`, writes nothing. Run from the worktree's root: node .gate/notes/cs4d-sights/main-in-2/line3.mjs
import { execFileSync } from "node:child_process";

const at = (ref) => execFileSync("git", ["show", `${ref}:docs/STATUS.md`], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n")[2];
const [b, o, m] = ["ba4be1f005baf3f63650b159210f070f70104065", "HEAD", "origin/main"].map(at);
const suffix = (x, y) => {
  let n = 0;
  while (n < x.length && n < y.length && x[x.length - 1 - n] === y[y.length - 1 - n]) n += 1;
  return n;
};
const prefix = (x, y) => {
  let n = 0;
  while (n < x.length && n < y.length && x[n] === y[n]) n += 1;
  return n;
};
console.log(`lengths: base ${b.length}, ours ${o.length}, main ${m.length}`);
console.log(`common suffix: ours/base ${suffix(o, b)}, main/base ${suffix(m, b)}, ours/main ${suffix(o, m)}`);
console.log(`common prefix: ours/base ${prefix(o, b)}, main/base ${prefix(m, b)}, ours/main ${prefix(o, m)}`);
const entries = (line) => line.split(" Before it: ");
for (const [name, line] of [["base", b], ["ours", o], ["main", m]]) {
  const parts = entries(line);
  console.log(`== ${name}: ${parts.length} entries joined by " Before it: "`);
  parts.forEach((p, i) => console.log(`  [${i}] ${p.length} chars: ${p.slice(0, 150)}${p.length > 150 ? " … " + p.slice(-60) : ""}`));
}
