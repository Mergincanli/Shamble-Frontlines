// Scratch (notes only): the draft copy against the committed text. Run with
// node --experimental-strip-types check-scratch.mjs
import { readFileSync } from "node:fs";
import { checkCases } from "./check.ts";

const text = readFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/crates/devtools/vectors/sights-cases.txt", "utf8");
const read = (document) => JSON.parse(document);
const started = performance.now();
const answer = checkCases(text, read);
console.log(answer === "" ? "the copy gives every line" : answer, `(${Math.round(performance.now() - started)} ms)`);
const lines = text.split("\n");
console.log(lines.filter((line) => line.includes(" -> ")).length, "case lines");
// Plants: one bit of a seeded shot's t, one centimetre of a named ray, one bit of a solid's corner, a world's box.
const shot = lines.find((line) => line.startsWith("shot scene seed-shot-0500 "));
const words = shot.split(" ");
const at = words.indexOf("->") + 8;
words[at] = (Number.parseInt(words[at], 16) ^ 1).toString(16).padStart(8, "0");
console.log(checkCases(text.replace(shot, words.join(" ")), read) === `this build gives\n  ${shot}\nand the file has\n  ${words.join(" ")}`);
const ray = lines.find((line) => line.startsWith("ray made box-top "));
console.log(checkCases(text.replace(ray, ray.replace("-> hit -100 300 0", "-> hit -100 301 0")), read).split("\n")[1] === `  ${ray}`);
const solid = lines.find((line) => line.startsWith("solid 3 "));
const corner = solid.split(" ");
corner[4] = (Number.parseInt(corner[4], 16) ^ 1).toString(16).padStart(8, "0");
console.log(checkCases(text.replace(solid, corner.join(" ")), read).split("\n")[1] === `  ${solid}`);
const box = lines.find((line) => line.startsWith("box ") && line !== "box none");
console.log(checkCases(text.replace(box, `${box}0`), read).split("\n")[1] === `  ${box}`);
console.log(checkCases(text.slice(0, -1), read).split("\n")[0], "|", checkCases(`${text}x\n`, read).split("\n")[3]);
