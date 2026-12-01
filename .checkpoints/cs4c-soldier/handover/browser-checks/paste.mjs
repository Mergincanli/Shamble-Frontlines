// His real paste of 30 November (zip 2's "Copy values" text, as it arrived through the chat) through the tool's
// new mode: scratch, outside git.
import { readFileSync } from "node:fs";
import { cameraFills, withFields } from "/home/user/Shamble-Frontlines/.gate/cs4b-2/packages/client/scripts/testlines.mjs";

const root = "/home/user/Shamble-Frontlines/.gate/cs4b-2/";
const saved = readFileSync(root + ".gate/mustafa-2026-11-30-zip2-check.md", "utf8");
const from = saved.indexOf("{", saved.indexOf("Copy values camera:"));
const pasted = saved.slice(from);
console.log("the paste: bytes", Buffer.byteLength(pasted), "ends with a newline:", pasted.endsWith("\n"), "last 12:", JSON.stringify(pasted.slice(-12)));
const exp = JSON.parse(readFileSync(root + "content/source/testlines-export.json", "utf8"));
const { fills, problems } = cameraFills(exp);
console.log("problems:", problems);
const game = readFileSync(root + "content/camera/follow.json", "utf8");
for (const [name, text] of [["as pasted", pasted], ["with one newline at its end", pasted.replace(/\s*$/, "\n")]]) {
  try {
    const { text: out, added } = withFields(text, fills);
    console.log(name + ": added", added, "| equals the game's file:", out === game);
  } catch (error) {
    console.log(name + ": refused:", error.message);
  }
}
