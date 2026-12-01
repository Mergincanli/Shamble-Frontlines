// Copies the agents' hand-backs (the advisor agent's verdicts, the readers' reports) from a chat's transcript into
// one file, as the transcript holds them, never retyped. A hand-back is the final report an agent of the chat sent
// back; the chat's harness delivers it as a queued message that starts with <agent-message from="<agent id>">.
//   node agent-handbacks.mjs <transcript.jsonl> <from time, as the transcript writes it> <out file, a full path>
// Builder V6 ran it on 2026-12-01 for the seat move (its output is agent-handbacks.md beside this folder). Each
// hand-back is shown whole, inside a fence, under a heading with its time, its agent and the bytes and sha256 of the
// text shown. The agent's kind is read from the call that started it, where the transcript still holds that call.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const [transcript, from, out] = process.argv.slice(2);
if (typeof out !== "string" || !out.startsWith("/") || out.split("/").includes("..")) {
  console.error("usage: agent-handbacks.mjs <transcript.jsonl> <from time> <out file, a full path>");
  process.exit(2);
}
const sha = (text) => createHash("sha256").update(text).digest("hex");
const calls = new Map();
const kinds = new Map();
const rows = [];
for (const line of readFileSync(transcript, "utf8").split("\n")) {
  if (line === "") continue;
  let e;
  try {
    e = JSON.parse(line);
  } catch {
    continue;
  }
  if (e.isSidechain) continue;
  const content = e.message?.content;
  if (e.type === "assistant" && Array.isArray(content)) {
    for (const part of content) {
      if (part.type === "tool_use" && part.name === "Agent") calls.set(part.id, `${part.input?.subagent_type ?? "general-purpose"}: ${part.input?.description ?? ""}`);
    }
  } else if (e.type === "user" && e.isMeta && typeof content === "string") {
    // A hand-back that came while the chat was idle is stored as a message of the harness's own, with one line of
    // the harness before the agent's frame.
    const agent = /^(?:Another Claude session sent a message:\n)?<agent-message from="([^"]+)">/.exec(content.trimStart());
    if (agent !== null && e.timestamp >= from) rows.push({ at: e.timestamp, agent: agent[1], text: content });
  } else if (e.type === "user" && Array.isArray(content)) {
    for (const part of content) {
      if (part.type !== "tool_result" || !calls.has(part.tool_use_id)) continue;
      const text = typeof part.content === "string" ? part.content : Array.isArray(part.content) ? part.content.map((p) => p.text ?? "").join("\n") : "";
      const id = /agentId: ?([a-z0-9]{12,})/.exec(text) ?? /\b(a[0-9a-f]{16})\b/.exec(text);
      if (id !== null && !kinds.has(id[1])) kinds.set(id[1], calls.get(part.tool_use_id));
    }
  } else if (e.type === "attachment" && e.attachment?.type === "queued_command" && typeof e.attachment.prompt === "string") {
    const text = e.attachment.prompt;
    const agent = /^<agent-message from="([^"]+)">/.exec(text.trimStart());
    if (agent !== null && e.timestamp >= from) rows.push({ at: e.timestamp, agent: agent[1], text });
  }
}
const fence = "`".repeat(5);
const parts = [
  "# The agents' hand-backs, copied from the chat's transcript by script",
  "",
  `_Made by \`tools/agent-handbacks.mjs\` from the transcript of Builder V6's chat, every hand-back from ${from} on, in the order they came. Each is whole, as the transcript holds it (the harness indents an agent's report by two spaces and puts its own frame line first). An agent's report is the agent's words, never Mustafa's. The agent \`a633d66684053bec5\` is the advisor agent of this chat (its plan reviews, its rulings, its looks at pushed heads)._`,
  "",
];
for (const row of rows) {
  if (row.text.includes(fence)) throw new Error(`a hand-back holds the fence itself: ${row.at}`);
  parts.push(`## ${row.at} · agent ${row.agent}${kinds.has(row.agent) ? ` (${kinds.get(row.agent)})` : ""} · ${Buffer.byteLength(row.text)} bytes, sha256 ${sha(row.text)}`, "", fence, row.text, fence, "");
}
writeFileSync(out, parts.join("\n"));
console.log(`${rows.length} hand-backs from ${from} on, ${kinds.size} agents named, written to ${out}`);
for (const [id, kind] of kinds) console.log(`  ${id}  ${kind}`);
