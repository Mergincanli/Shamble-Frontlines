// The ruling's point 5, "in the copy": the three wrong variants the new named shots are for, each made in a copy of
// cast.ts outside the tree and asked the committed text through the copy's own check (the engine seat's method).
// Reads the tree; writes only under the session's scratch folder.
//   node .gate/notes/cs4d-sights/close/copy-mutants.mjs <a sights text> <a name for the scratch folder>
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const tree = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line";
const src = `${tree}/packages/client/src/cast`;
const here = `/tmp/claude-0/s/816022815228/scratchpad/copy-mutants/${process.argv[3]}`;
const text = readFileSync(process.argv[2], "utf8");
const { readMap } = await import(pathToFileURL(`${tree}/packages/client/src/app/content.ts`).href);
const read = (file) => {
  const map = readMap(JSON.parse(file));
  return map.ok ? map.value : null;
};
const cast = readFileSync(`${src}/cast.ts`, "utf8");
const others = ["world.ts", "f32.ts", "check.ts"].map((name) => [name, readFileSync(`${src}/${name}`, "utf8")]);

async function ask(name, source) {
  const dir = `${here}/m-${name}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/package.json`, '{"type":"module"}');
  writeFileSync(`${dir}/cast.ts`, source);
  for (const [file, body] of others) writeFileSync(`${dir}/${file}`, body);
  const { checkCases } = await import(pathToFileURL(`${dir}/check.ts`).href);
  return checkCases(text, read);
}

const variants = [
  ["a reach of minus zero kept (far >= 0)", "(far > 0 ? far : 0)", "(far >= 0 ? far : 0)"],
  ["a start in a low side's plane counts as beyond it (start <= low)", "lowFace && start < low &&", "lowFace && start <= low &&"],
  ["a start in a high side's plane counts as beyond it (start >= high)", "highFace && start > high &&", "highFace && start >= high &&"],
];
const base = await ask("base", cast);
console.log(`unchanged: ${base === "" ? "passes" : `FAILS: ${base.slice(0, 300)}`}`);
let missed = 0;
for (const [i, [name, from, to]] of variants.entries()) {
  if (cast.split(from).length !== 2) throw new Error(`"${from}" is not once in cast.ts`);
  const said = await ask(String(i), cast.replace(from, to));
  if (said === "") missed += 1;
  console.log(`${said === "" ? "UNSEEN" : "fails"}: ${name}${said === "" ? "" : `\n    ${said.split("\n").slice(0, 3).join("\n    ").slice(0, 600)}`}`);
}
console.log(`${variants.length} variants, ${missed} unseen`);
