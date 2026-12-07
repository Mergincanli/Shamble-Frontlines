// Builder V8's copy of Builder V7's `save-his-message.mjs` (beside this file): saves one message of his from this
// chat's transcript, byte for byte, never retyped: the newest typed user message that holds the given marker text.
// The file's head names the message's time, uuid, size and sha256.
// One addition: `--until <text>` saves the message only up to (not including) the first place that text stands, and
// says so in the head, with the size and sha256 of the saved part beside the whole message's. It is for a message
// that carries the board add-on, which his rule keeps out of every file; the note says only that the add-on is active.
// Reads: this chat's transcript (below). Writes: the one output file named on the command line, never over a file.
// Usage: node save-his-message-v8.mjs <marker text> <title> <output file, full path> [--until <text>]
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const [marker, title, out, flag, until] = process.argv.slice(2);
if (!out) throw new Error("usage: node save-his-message-v8.mjs <marker text> <title> <output file, full path> [--until <text>]");
if (flag !== undefined && (flag !== "--until" || !until)) throw new Error("the only option is --until <text>");
if (existsSync(out)) throw new Error(`${out} exists already`);
const session = "session_01WLuqnstfUgdTnmPzWo9F4y";
const transcript = "/root/.claude/projects/-home-user-Shamble-Frontlines/a7fbfc9a-ad66-54d9-a6d5-c477fb0343db.jsonl";
let found = null;
for (const line of readFileSync(transcript, "utf8").split("\n")) {
  if (line === "") continue;
  let entry;
  try {
    entry = JSON.parse(line);
  } catch {
    continue;
  }
  if (entry.isSidechain || entry.type !== "user" || entry.isMeta || entry.isCompactSummary || entry.toolUseResult !== undefined) continue;
  const content = entry.message?.content;
  if (Array.isArray(content) && content.some((part) => part.type === "tool_result")) continue;
  const texts = typeof content === "string" ? [content] : Array.isArray(content) ? content.filter((part) => part.type === "text").map((part) => part.text) : [];
  for (const text of texts) {
    if (text.includes(marker) && !text.startsWith("This session is being continued")) found = { text, at: entry.timestamp, uuid: entry.uuid, images: Array.isArray(content) ? content.filter((part) => part.type === "image").length : 0 };
  }
}
if (found === null) throw new Error("no typed message of his holds the marker");
const sha = (text) => createHash("sha256").update(text).digest("hex");
const bytes = Buffer.byteLength(found.text);
const digest = sha(found.text);
let saved = found.text;
let cutNote = "";
if (until !== undefined) {
  const at = found.text.indexOf(until);
  if (at < 0) throw new Error("the message does not hold the --until text");
  saved = found.text.slice(0, at);
  cutNote = ` Saved here: its first ${Buffer.byteLength(saved)} bytes (sha256 ${sha(saved)}), up to where the board add-on begins; the add-on is active and, by his rule, is in no file.`;
}
writeFileSync(
  out,
  `# ${title}\n\n_Copied by script from the chat's transcript (${session}), never retyped: the user message of ${found.at} (uuid ${found.uuid}), its text part (${bytes} bytes, sha256 ${digest}); it came with ${found.images} image(s), which are not in this file.${cutNote}_\n\n---\n${saved}\n`,
);
console.log(`saved ${out}: the message of ${found.at}, ${bytes} bytes, sha256 ${digest}, ${found.images} image(s)${until !== undefined ? `; saved part ${Buffer.byteLength(saved)} bytes, sha256 ${sha(saved)}` : ""}`);
