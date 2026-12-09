// Scratch (engine-architect, the one look at EA-H1's fix; not committed): my close-review sweep, run on the old
// committed text (4be2b41a's blob 9c754ba8) and the new one (the tree's, f3d66f43's blob d81c970c) by one set of
// mutated copies. Each Math.fround of cast.ts is taken out alone, in a copy outside the source tree, and each text
// is asked through the copy's own checkCases with the page's readMap. Reads the tree; writes only under this folder.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const tree = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line";
const src = `${tree}/packages/client/src/cast`;
const here = `${tree}/.gate/notes/cs4d-sights/close/scratch/ea-fix-look`;
const texts = {
  old: readFileSync(`${tree}/.gate/notes/cs4d-sights/close/sights-cases-4be2b41a.txt`, "utf8"),
  new: readFileSync(`${tree}/crates/devtools/vectors/sights-cases.txt`, "utf8"),
};
const { readMap } = await import(pathToFileURL(`${tree}/packages/client/src/app/content.ts`).href);
const read = (file) => {
  const map = readMap(JSON.parse(file));
  return map.ok ? map.value : null;
};
const cast = readFileSync(`${src}/cast.ts`, "utf8");
const others = ["world.ts", "f32.ts", "check.ts"].map((name) => [name, readFileSync(`${src}/${name}`, "utf8")]);

const calls = [];
for (let at = cast.indexOf("Math.fround("); at >= 0; at = cast.indexOf("Math.fround(", at + 1)) {
  let depth = 0;
  let end = -1;
  for (let k = at + "Math.fround".length; k < cast.length; k += 1) {
    if (cast[k] === "(") depth += 1;
    else if (cast[k] === ")") {
      depth -= 1;
      if (depth === 0) {
        end = k;
        break;
      }
    }
  }
  calls.push({ at, end, line: cast.slice(0, at).split("\n").length });
}

async function ask(name, source) {
  const dir = `${here}/m-${name}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/package.json`, '{"type":"module"}');
  writeFileSync(`${dir}/cast.ts`, source);
  for (const [file, body] of others) writeFileSync(`${dir}/${file}`, body);
  const { checkCases } = await import(pathToFileURL(`${dir}/check.ts`).href);
  return { old: checkCases(texts.old, read), new: checkCases(texts.new, read) };
}

/** The first three words of the file's line that the copy first differs on (its kind, its world, its name). */
const where = (said) => (said.split("\n")[3] ?? "").trim().split(" ").slice(0, 3).join(" ");

const base = await ask("base", cast);
console.log(`unchanged: old text ${base.old === "" ? "passes" : "FAILS"}, new text ${base.new === "" ? "passes" : "FAILS"}; ${calls.length} Math.fround in cast.ts`);
const unseen = { old: [], new: [] };
const rows = [];
for (const [i, call] of calls.entries()) {
  const inner = cast.slice(call.at + "Math.fround(".length, call.end);
  const source = `${cast.slice(0, call.at)}(${inner})${cast.slice(call.end + 1)}`;
  const said = await ask(String(i), source);
  const label = `#${i} line ${call.line}: Math.fround(${inner.length > 60 ? `${inner.slice(0, 60)}...` : inner})`;
  for (const which of ["old", "new"]) if (said[which] === "") unseen[which].push(label);
  rows.push({ label, old: said.old === "" ? "unseen" : `seen at [${where(said.old)}]`, new: said.new === "" ? "unseen" : `seen at [${where(said.new)}]` });
}
for (const which of ["old", "new"]) {
  console.log(`${which} text: ${calls.length - unseen[which].length} fail the check, ${unseen[which].length} pass it unseen`);
}
const gained = unseen.old.filter((one) => !unseen.new.includes(one));
const lost = unseen.new.filter((one) => !unseen.old.includes(one));
console.log(`unseen on the old text and seen on the new: ${gained.length}`);
for (const one of gained) console.log(`  ${one} -> new: ${rows.find((row) => row.label === one).new}`);
console.log(`seen on the old text and unseen on the new: ${lost.length}`);
for (const one of lost) console.log(`  ${one}`);
console.log("every narrowing, old text | new text:");
for (const row of rows) console.log(`  ${row.label} | ${row.old} | ${row.new}`);
