// Lists every path a notes file names in backticks that the worktree does not hold: the check that the card,
// Builder V7's file, the hand-over's README and the plans point at files git holds.
//   node pointers.mjs <worktree root> <notes file>...
// A name with a slash is tried from the worktree's root, from the notes folder (.checkpoints/cs4c-soldier/), from
// its handover/ folder and from the notes file's own folder. A bare file name (no slash) counts as found when any
// file of the worktree has that name. Names with a placeholder (<...>), a pattern (*), a space or no file ending
// and no slash are not paths and are skipped; so is a line number after a name. Prints the misses: each is read by
// a person (a file a later step makes, a file of another repository, a branch's name and a scratch folder are no
// faults).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const [root, ...files] = process.argv.slice(2);
const bases = ["", ".checkpoints/cs4c-soldier/", ".checkpoints/cs4c-soldier/handover/"];
const ending = /\.(md|mjs|cjs|js|ts|py|sh|json|rs|txt|toml|yml|css|html|patch|rec|hashes)$/;
const names = new Set();
const walk = (folder) => {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (![".git", ".gate", "node_modules", "target"].includes(entry.name)) walk(join(folder, entry.name));
    } else names.add(entry.name);
  }
};
walk(root);
let misses = 0;
let tried = 0;
for (const file of files) {
  const text = readFileSync(join(root, file), "utf8");
  const seen = new Set();
  for (const hit of text.matchAll(/`([^`\n]+)`/g)) {
    let name = hit[1].trim();
    if (seen.has(name)) continue;
    seen.add(name);
    if (/[<>*{}$= "'()|]/.test(name) || name.startsWith("-") || name.startsWith("http") || name.startsWith(".") === true && !name.includes("/")) continue;
    name = name.replace(/^\.\.\//, "").replace(/:\d+(-\d+)?$/, "");
    if (!name.includes("/") && !ending.test(name)) continue;
    tried += 1;
    const places = [...bases.map((base) => join(root, base, name)), join(root, dirname(file), name), join(root, dirname(file), "..", name)];
    const found = name.includes("/") ? places.some((place) => existsSync(place)) : names.has(name);
    if (!found) {
      misses += 1;
      console.log(`${file}: \`${hit[1]}\``);
    }
  }
}
console.log(`${tried} names tried in ${files.length} files; ${misses} not found`);
