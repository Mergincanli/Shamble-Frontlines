// Saves an agent's hand-back report word for word, from its own transcript (no retyping).
// node save-handback.mjs <the agent's transcript, a .jsonl> <the file to write, a full path>
// It takes the last SubagentHandback call's `message` as it stands and writes it with one closing newline.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const [from, to] = process.argv.slice(2);
if (!from || !to || !to.startsWith("/")) throw new Error("usage: save-handback.mjs <transcript.jsonl> <full path to write>");
if (existsSync(to)) throw new Error(`${to} exists: this script never overwrites`);
let found = null;
for (const line of readFileSync(from, "utf8").split("\n")) {
  if (line === "") continue;
  const parts = JSON.parse(line).message?.content;
  if (!Array.isArray(parts)) continue;
  for (const part of parts) {
    if (part.type === "tool_use" && part.name === "SubagentHandback" && typeof part.input?.message === "string") found = part.input.message;
  }
}
if (found === null) throw new Error("no hand-back in that transcript");
writeFileSync(to, found.endsWith("\n") ? found : `${found}\n`);
console.log(`wrote ${to}: ${found.split("\n").length} lines, ${Buffer.byteLength(found)} bytes`);
