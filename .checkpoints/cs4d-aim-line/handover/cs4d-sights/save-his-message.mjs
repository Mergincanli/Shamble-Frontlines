// Saves one message of his from this chat's transcript, byte for byte, never retyped: the newest typed user message
// that holds the given marker text. The file's head names the message's time, uuid, size and sha256.
// Usage: node save-his-message.mjs <marker text> <title> <output file, full path>
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const [marker, title, out] = process.argv.slice(2);
if (!out) throw new Error("usage: node save-his-message.mjs <marker text> <title> <output file, full path>");
if (existsSync(out)) throw new Error(`${out} exists already`);
const transcript = "/root/.claude/projects/-home-user-Shamble-Frontlines/44cdd3b5-415c-5ce9-86f1-d2111034f31b.jsonl";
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
const bytes = Buffer.byteLength(found.text);
const digest = createHash("sha256").update(found.text).digest("hex");
writeFileSync(
  out,
  `# ${title}\n\n_Copied by script from the chat's transcript (session_019YNMUUCFrEYNDdAkkPnL7Q), never retyped: the user message of ${found.at} (uuid ${found.uuid}), its text part whole (${bytes} bytes, sha256 ${digest}); it came with ${found.images} image(s), which are not in this file._\n\n---\n${found.text}\n`,
);
console.log(`saved ${out}: the message of ${found.at}, ${bytes} bytes, sha256 ${digest}, ${found.images} image(s)`);
