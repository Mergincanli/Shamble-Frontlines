// The take-in of main (ba4be1f0) into the aim line's branch: resolves the four docs conflicts by script, keeping both
// sides whole (his word of 6 December, item 6), then checks the result against the three stages in git's index.
//  - docs/DECISIONS.md: our five entries of 4 December, then main's three of 4 December.
//  - docs/archive/STATUS_ARCHIVE.md: main's three moved rows (#89, #98, #88), then ours (#94): newest move first.
//  - docs/STATUS.md: the one "Last updated" line: main's new entries, then ours, then the chain both sides share.
//  - docs/REPO_MAP.md: main's rows; the `sources.spec.ts` row, changed on both sides, is the word merge that
//    `git merge-file` made of it (scratch file below; no conflict): main's row with a1's eleven words in their place.
// Reads: the four conflicted files, git's index, the scratch file. Writes: exactly the four docs named below.
// Run from the worktree's root: node .gate/notes/cs4d-sights/main-in/resolve.mjs
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const ROOT = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/";
const stage = (n, path) => execFileSync("git", ["show", `:${n}:${path}`], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n");
const need = (ok, what) => {
  if (!ok) throw new Error(`check failed: ${what}`);
};
// The one conflict hunk of a file: the lines before it, our side, main's side, the lines after it.
const hunk = (path) => {
  const lines = readFileSync(ROOT + path, "utf8").split("\n");
  const a = lines.findIndex((l) => l.startsWith("<<<<<<< "));
  const m = lines.findIndex((l) => l === "=======");
  const z = lines.findIndex((l) => l.startsWith(">>>>>>> "));
  need(a >= 0 && m > a && z > m, `${path}: one hunk`);
  need(lines.filter((l) => l.startsWith("<<<<<<< ") || l === "=======" || l.startsWith(">>>>>>> ")).length === 3, `${path}: exactly one hunk`);
  return { before: lines.slice(0, a), ours: lines.slice(a + 1, m), main: lines.slice(m + 1, z), after: lines.slice(z + 1) };
};
const results = {};

{
  const h = hunk("docs/DECISIONS.md");
  need(h.ours.length === 5 && h.main.length === 3, "DECISIONS: five and three entries");
  results["docs/DECISIONS.md"] = [...h.before, ...h.ours, ...h.main, ...h.after];
}
{
  const h = hunk("docs/archive/STATUS_ARCHIVE.md");
  need(h.ours.length === 1 && h.ours[0].startsWith("| #94 |"), "ARCHIVE: our one row");
  need(h.main.length === 3 && ["| #89 |", "| #98 |", "| #88 |"].every((p, i) => h.main[i].startsWith(p)), "ARCHIVE: main's three rows");
  results["docs/archive/STATUS_ARCHIVE.md"] = [...h.before, ...h.main, ...h.ours, ...h.after];
}
{
  const h = hunk("docs/STATUS.md");
  need(h.ours.length === 1 && h.main.length === 1, "STATUS: one line each");
  const head = "_Last updated: ";
  const base = stage(1, "docs/STATUS.md")[2];
  const tail = `Before it: ${base.slice(head.length)}`;
  const [o, m] = [h.ours[0], h.main[0]];
  need(base.startsWith(head) && o.startsWith(head) && m.startsWith(head) && o.endsWith(tail) && m.endsWith(tail), "STATUS: both sides only put entries in front of the shared chain");
  const oursNew = o.slice(head.length, o.length - tail.length);
  const mainNew = m.slice(head.length, m.length - tail.length);
  need(oursNew.endsWith(". ") && mainNew.endsWith(". "), "STATUS: each side's entries end a sentence");
  const merged = `${head}${mainNew}Before it: ${oursNew}${tail}`;
  need(merged.length === o.length + m.length - head.length - tail.length + "Before it: ".length, "STATUS: the merged line's length");
  results["docs/STATUS.md"] = [...h.before, merged, ...h.after];
}
{
  const h = hunk("docs/REPO_MAP.md");
  const KEY = "| `packages/e2e/tests/node/sources.spec.ts` |";
  need(h.ours.length === 3 && h.main.length === 5 && h.ours[2].startsWith(KEY) && h.main[4].startsWith(KEY), "REPO_MAP: the rows");
  const base = stage(1, "docs/REPO_MAP.md");
  // Our side left the two editor rows as the base has them, so main's versions of them stand.
  need(base.includes(h.ours[0]) && base.includes(h.ours[1]), "REPO_MAP: our side did not change the two editor rows");
  const mergedWords = readFileSync("/tmp/claude-0/s/816022815228/scratchpad/main-in/row-merged.txt", "utf8").replace(/\n$/, "").split("\n");
  const row = mergedWords.join(" ");
  need(!row.includes("<<<<<<<") && !row.includes(">>>>>>>"), "REPO_MAP: the word merge has no conflict");
  // The merged row is main's row with exactly a1's eleven words put in, and our row with exactly main's forty.
  const within = (small, big) => {
    let i = 0;
    for (const w of big) if (i < small.length && small[i] === w) i += 1;
    return i === small.length;
  };
  const [oursWords, mainWords] = [h.ours[2].split(" "), h.main[4].split(" ")];
  need(within(mainWords, mergedWords) && mergedWords.length === mainWords.length + 11, "REPO_MAP: main's row plus eleven words");
  need(within(oursWords, mergedWords) && mergedWords.length === oursWords.length + 40, "REPO_MAP: our row plus forty words");
  results["docs/REPO_MAP.md"] = [...h.before, ...h.main.slice(0, 4), row, ...h.after];
}

// The checks, on every file: no line either side added is lost and none either side dropped comes back, but for the
// two lines merged above (STATUS's "Last updated" line and REPO_MAP's `sources.spec.ts` row).
// Each file's length is ours plus main's less the base's (DECISIONS: 167 + 178 - 157; main's 21 new lines hold one
// line twice, so the listing of distinct new lines shows 20).
const expected = { "docs/DECISIONS.md": 188, "docs/archive/STATUS_ARCHIVE.md": 2889, "docs/STATUS.md": 100, "docs/REPO_MAP.md": 309 };
for (const [path, lines] of Object.entries(results)) {
  const [base, ours, main] = [1, 2, 3].map((n) => stage(n, path));
  const has = new Set(lines);
  const inBase = new Set(base);
  const special = (l) => l.startsWith("_Last updated: ") || l.startsWith("| `packages/e2e/tests/node/sources.spec.ts` |");
  for (const [name, side] of [["ours", ours], ["main", main]]) {
    for (const l of side) if (!inBase.has(l) && !special(l)) need(has.has(l), `${path}: a line ${name} added is missing: ${l.slice(0, 80)}`);
    const sideHas = new Set(side);
    for (const l of base) if (!sideHas.has(l) && !special(l)) need(!has.has(l), `${path}: a line ${name} dropped is back: ${l.slice(0, 80)}`);
  }
  need(lines.length - 1 === expected[path], `${path}: ${lines.length - 1} lines, expected ${expected[path]}`);
  need(!lines.some((l) => l.startsWith("<<<<<<< ") || l === "=======" || l.startsWith(">>>>>>> ")), `${path}: no marker left`);
}
writeFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/DECISIONS.md", results["docs/DECISIONS.md"].join("\n"));
writeFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/archive/STATUS_ARCHIVE.md", results["docs/archive/STATUS_ARCHIVE.md"].join("\n"));
writeFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/STATUS.md", results["docs/STATUS.md"].join("\n"));
writeFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/REPO_MAP.md", results["docs/REPO_MAP.md"].join("\n"));
for (const [path, lines] of Object.entries(results)) console.log(`${path}: resolved, ${lines.length - 1} lines`);
