// Reads the three stages of the four conflicted docs during the take-in of main (base :1:, ours :2:, main :3:)
// and prints what each side changed, so that the resolution keeps both sides whole. Reads git's index only (through
// `git show`), writes nothing. Run from the worktree's root: node .gate/notes/cs4d-sights/main-in/inspect.mjs
import { execFileSync } from "node:child_process";

const stage = (n, path) => execFileSync("git", ["show", `:${n}:${path}`], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n");
const report = (path) => {
  const [base, ours, main] = [1, 2, 3].map((n) => stage(n, path));
  const inBase = new Set(base);
  const oursNew = ours.filter((l) => !inBase.has(l));
  const mainNew = main.filter((l) => !inBase.has(l));
  const oursGone = base.filter((l) => !new Set(ours).has(l));
  const mainGone = base.filter((l) => !new Set(main).has(l));
  console.log(`== ${path}: base ${base.length - 1} lines, ours ${ours.length - 1}, main ${main.length - 1}`);
  const show = (name, lines) => {
    console.log(`  ${name}: ${lines.length}`);
    for (const l of lines) console.log(`    [${l.length}] ${l.slice(0, 110)}`);
  };
  show("ours adds", oursNew);
  show("ours drops", oursGone);
  show("main adds", mainNew);
  show("main drops", mainGone);
  return { base, ours, main };
};
for (const path of ["docs/DECISIONS.md", "docs/REPO_MAP.md", "docs/archive/STATUS_ARCHIVE.md"]) report(path);
const { base, ours, main } = report("docs/STATUS.md");
const head = "_Last updated: ";
const [b, o, m] = [base, ours, main].map((f) => f[2]);
const tail = `Before it: ${b.slice(head.length)}`;
console.log(`STATUS line 3: base starts with the head: ${b.startsWith(head)}; ours ends with base's chain: ${o.endsWith(tail)}; main ends with base's chain: ${m.endsWith(tail)}`);
