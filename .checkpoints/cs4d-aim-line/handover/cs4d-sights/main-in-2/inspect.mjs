// The second take-in of main (ddf117cf) into the aim line's branch, before its READY head: reads the three versions
// of the three docs that conflict (the base ba4be1f0, ours HEAD, main origin/main) through `git show` and prints what
// each side changed, so that the resolution keeps both sides whole. Writes nothing.
// Run from the worktree's root: node .gate/notes/cs4d-sights/main-in-2/inspect.mjs
import { execFileSync } from "node:child_process";

const at = (ref, path) => execFileSync("git", ["show", `${ref}:${path}`], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n");
const report = (path) => {
  const [base, ours, main] = ["ba4be1f005baf3f63650b159210f070f70104065", "HEAD", "origin/main"].map((ref) => at(ref, path));
  const inBase = new Set(base);
  const oursNew = ours.filter((l) => !inBase.has(l));
  const mainNew = main.filter((l) => !inBase.has(l));
  const oursGone = base.filter((l) => !new Set(ours).has(l));
  const mainGone = base.filter((l) => !new Set(main).has(l));
  console.log(`== ${path}: base ${base.length - 1} lines, ours ${ours.length - 1}, main ${main.length - 1}`);
  const show = (name, lines, where) => {
    console.log(`  ${name}: ${lines.length}`);
    for (const l of lines) console.log(`    [line ${where.indexOf(l) + 1}, ${l.length} chars] ${l.slice(0, 130)}`);
  };
  show("ours adds", oursNew, ours);
  show("ours drops", oursGone, base);
  show("main adds", mainNew, main);
  show("main drops", mainGone, base);
  // Lines both sides changed: a base line gone on both sides.
  const both = base.filter((l) => !new Set(ours).has(l) && !new Set(main).has(l));
  console.log(`  dropped or changed on BOTH sides: ${both.length}`);
  for (const l of both) console.log(`    [base line ${base.indexOf(l) + 1}] ${l.slice(0, 130)}`);
  return { base, ours, main };
};
for (const path of ["docs/DECISIONS.md", "docs/REPO_MAP.md"]) report(path);
const { base, ours, main } = report("docs/STATUS.md");
const head = "_Last updated: ";
const [b, o, m] = [base, ours, main].map((f) => f[2]);
const tail = `Before it: ${b.slice(head.length)}`;
console.log(`STATUS line 3: base starts with the head: ${b.startsWith(head)}; ours ends with base's chain: ${o.endsWith(tail)}; main ends with base's chain: ${m.endsWith(tail)}`);
console.log(`STATUS line 3 lengths: base ${b.length}, ours ${o.length}, main ${m.length}`);
