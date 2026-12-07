// Builder V8's copy of Builder V7's `save-his-queued-message.mjs` (beside this file), for this chat's transcript.
// Saves one message of his that reached this chat while a turn was running, byte for byte, never retyped: the
// newest queued command typed by a person (origin "human", a human turn) that holds the given marker text. Such a
// message has no user entry in the transcript: it stands as an attachment of the kind "queued_command", beside the
// queue's own copy (operation "enqueue"), and this script refuses unless the two copies are the same bytes. The file's
// head names the message's time, uuid, size and sha256, in the form `save-his-message-v8.mjs` writes.
// Reads: this chat's transcript (below). Writes: the one output file named on the command line, never over a file.
// Usage: node save-his-queued-message-v8.mjs <marker text> <title> <output file, full path>
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const [marker, title, out] = process.argv.slice(2);
if (!out) throw new Error("usage: node save-his-queued-message-v8.mjs <marker text> <title> <output file, full path>");
if (!out.startsWith("/")) throw new Error(`${out}: give the output file's full path`);
if (existsSync(out)) throw new Error(`${out} exists already`);
const session = "session_01WLuqnstfUgdTnmPzWo9F4y";
const transcript = "/root/.claude/projects/-home-user-Shamble-Frontlines/a7fbfc9a-ad66-54d9-a6d5-c477fb0343db.jsonl";
let found = null;
const queued = [];
for (const line of readFileSync(transcript, "utf8").split("\n")) {
  if (line === "") continue;
  let entry;
  try {
    entry = JSON.parse(line);
  } catch {
    continue;
  }
  if (entry.type === "queue-operation" && entry.operation === "enqueue" && typeof entry.content === "string") queued.push(entry.content);
  const attachment = entry.attachment;
  if (entry.isSidechain || entry.type !== "attachment" || attachment?.type !== "queued_command") continue;
  if (attachment.origin?.kind !== "human" || attachment.humanTurn !== true || typeof attachment.prompt !== "string") continue;
  if (attachment.prompt.includes(marker)) found = { text: attachment.prompt, at: entry.timestamp, uuid: entry.uuid, source: attachment.source_uuid };
}
if (found === null) throw new Error("no queued message typed by a person holds the marker");
if (!queued.includes(found.text)) throw new Error("the queue's own copy of that message is not the same bytes");
const bytes = Buffer.byteLength(found.text);
const digest = createHash("sha256").update(found.text).digest("hex");
writeFileSync(
  out,
  `# ${title}\n\n_Copied by script from the chat's transcript (${session}), never retyped: the message typed by him during a running turn, of ${found.at} (uuid ${found.uuid}, its command ${found.source}), its text whole (${bytes} bytes, sha256 ${digest}), the same bytes as the queue's own copy; it came with 0 image(s), which are not in this file._\n\n---\n${found.text}\n`,
);
console.log(`saved ${out}: the message of ${found.at}, ${bytes} bytes, sha256 ${digest}`);
