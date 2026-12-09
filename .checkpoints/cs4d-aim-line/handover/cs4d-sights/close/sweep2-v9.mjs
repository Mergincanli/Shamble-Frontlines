// Builder V9.s copy of sweep2.mjs (only the scratch folder differs). The engine seat.s sweep (scratch sweep.mjs), with the text as an argument, so that the old text and the new one
// are asked by one script: each Math.fround of cast.ts is taken out alone, in a copy outside the tree, and the
// text is asked through the copy's own check. Reads the tree; writes only under the session's scratch folder.
//   node .gate/notes/cs4d-sights/close/sweep2.mjs <a sights text> <a name for the scratch folder>
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const tree = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line";
const src = `${tree}/packages/client/src/cast`;
const here = `/tmp/claude-0/s/792714475757/scratchpad/sweep2/${process.argv[3]}`;
const text = readFileSync(process.argv[2], "utf8");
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
  return checkCases(text, read);
}

const base = await ask("base", cast);
console.log(`unchanged: ${base === "" ? "passes" : `FAILS: ${base.slice(0, 200)}`}; ${calls.length} Math.fround in cast.ts`);
const missed = [];
const seen = [];
for (const [i, call] of calls.entries()) {
  const inner = cast.slice(call.at + "Math.fround(".length, call.end);
  const source = `${cast.slice(0, call.at)}(${inner})${cast.slice(call.end + 1)}`;
  const said = await ask(String(i), source);
  const label = `line ${call.line}: Math.fround(${inner.length > 70 ? `${inner.slice(0, 70)}...` : inner})`;
  if (said === "") missed.push(label);
  else seen.push(`${label} -> ${said.split("\n")[0].slice(0, 90)}`);
}
console.log(`taken out one at a time: ${calls.length - missed.length} fail the check, ${missed.length} pass it unseen`);
for (const one of missed) console.log(`  unseen: ${one}`);
for (const one of seen) console.log(`  seen: ${one}`);
