// Scratch sweep (engine-architect close review, not committed): take out each Math.fround of cast.ts alone, in a
// copy outside the tree, and ask the committed sights text through the copy's own check. Reads the tree; writes
// only under this scratch folder.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const tree = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line";
const src = `${tree}/packages/client/src/cast`;
const here = "/tmp/claude-0/s/816022815228/scratchpad/sweep";
const text = readFileSync(`${tree}/crates/devtools/vectors/sights-cases.txt`, "utf8");
const { readMap } = await import(pathToFileURL(`${tree}/packages/client/src/app/content.ts`).href);
const read = (file) => {
  const map = readMap(JSON.parse(file));
  return map.ok ? map.value : null;
};
const cast = readFileSync(`${src}/cast.ts`, "utf8");
const others = ["world.ts", "f32.ts", "check.ts"].map((name) => [name, readFileSync(`${src}/${name}`, "utf8")]);

/** Every Math.fround( call: its start, the end of its argument, the line. */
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
  return checkCases(text, read);
}

const base = await ask("base", cast);
console.log(`unchanged: ${base === "" ? "passes" : "FAILS"}; ${calls.length} Math.fround in cast.ts`);
const missed = [];
for (const [i, call] of calls.entries()) {
  const inner = cast.slice(call.at + "Math.fround(".length, call.end);
  const source = `${cast.slice(0, call.at)}(${inner})${cast.slice(call.end + 1)}`;
  const said = await ask(String(i), source);
  if (said === "") missed.push(`line ${call.line}: Math.fround(${inner.length > 70 ? `${inner.slice(0, 70)}...` : inner})`);
}
console.log(`taken out one at a time: ${calls.length - missed.length} fail the check, ${missed.length} pass it unseen`);
for (const one of missed) console.log(`  unseen: ${one}`);
