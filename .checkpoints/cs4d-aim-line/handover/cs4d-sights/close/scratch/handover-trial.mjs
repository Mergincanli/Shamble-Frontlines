// A trial of the draft's text test for the post's hand-over, outside the tree: the draft's function on the real
// boot.ts (the worktree's, and any other copy named as an argument) and on its plants. Writes nothing.
// node handover-trial.mjs [another boot.ts]
import { readFileSync } from "node:fs";

function handOverProblems(source) {
  const posts = [...source.matchAll(/\blink\.frame\(/g)];
  const updates = [...source.matchAll(/\bsights\.update\(([^;]*)\);/g)];
  if (posts.length !== 1 || updates.length !== 1) return ["app/boot.ts: the frame's one post and the line's one update are not there to read"];
  const found = [];
  if (updates[0].index < posts[0].index) found.push("app/boot.ts: the line is updated before the frame's post is made");
  if (!updates[0][1].endsWith(", link.posts | 0")) found.push("app/boot.ts: the line is handed another number than the link's count of posts");
  return found;
}

const real = ["/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/packages/client/src/app/boot.ts", ...process.argv.slice(2)];
let wrong = 0;
for (const path of real) {
  const found = handOverProblems(readFileSync(path, "utf8"));
  console.log(`${found.length === 0 ? "ok   " : "WRONG"} ${path}: ${JSON.stringify(found)}`);
  if (found.length !== 0) wrong += 1;
}
const post = "link.frame(keys, wish);\n";
const update = (handed) => `sights.update(link.older, link.newer, link.blend, ray, aiming, true, ${handed});\n`;
const kept = handOverProblems(`${post}${update("link.posts | 0")}`);
console.log(`${kept.length === 0 ? "ok   " : "WRONG"} the kept text: ${JSON.stringify(kept)}`);
if (kept.length !== 0) wrong += 1;
const plants = [
  [`${update("link.posts | 0")}${post}`, "before the frame's post"],
  [`${post}${update("link.postUsed | 0")}`, "another number"],
  [`${post}${update("0")}`, "another number"],
  [`${post}${update("(link.posts - 1) | 0")}`, "another number"],
  [`${post}${update("link.posts | 0")}${update("0")}`, "not there to read"],
  [post, "not there to read"],
];
for (const [source, said] of plants) {
  const found = handOverProblems(source);
  const right = found.length === 1 && found[0].includes(said);
  console.log(`${right ? "found" : "WRONG"} ${JSON.stringify(source.replaceAll("\n", " / ").slice(0, 150))}: ${JSON.stringify(found)}`);
  if (!right) wrong += 1;
}
// The real file with each of the seat's three wrong variants written into it.
const boot = readFileSync(real[0], "utf8");
const frameLine = "    link.frame(keys, wish);\n";
const updateLine = '      sights.update(link.older, link.newer, link.blend, ray, aiming, link.replayState === "none", link.posts | 0);\n';
if (!boot.includes(frameLine) || !boot.includes(updateLine)) throw new Error("the real file's two lines are not as the trial expects");
const variants = [
  ["the two calls swapped", boot.replace(frameLine, "").replace(updateLine, `${updateLine}${frameLine}`)],
  ["the newest block's postUsed", boot.replace("link.posts | 0);", "link.postUsed | 0);")],
  ["a constant 0", boot.replace("link.posts | 0);", "0);")],
];
for (const [name, source] of variants) {
  const found = handOverProblems(source);
  console.log(`${found.length === 1 ? "found" : "WRONG"} in the real file, ${name}: ${JSON.stringify(found)}`);
  if (found.length !== 1) wrong += 1;
}
console.log(wrong === 0 ? "TRIAL OK" : `TRIAL WRONG: ${wrong}`);
process.exitCode = wrong === 0 ? 0 : 1;
