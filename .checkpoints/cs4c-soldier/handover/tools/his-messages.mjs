// Lists every message of his in this chat's transcript (typed messages and messages sent while the chat worked),
// and says for each whether a saved file names its uuid. Scratch: prints only, writes nothing.
//   node his-messages.mjs <transcript.jsonl> <folder with saved files>...
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const [transcript, ...folders] = process.argv.slice(2);
const saved = new Map();
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const at = join(dir, name);
    const info = statSync(at);
    if (info.isDirectory()) {
      if (name !== "target" && name !== "node_modules") walk(at);
    } else if (/mustafa-.*\.md$/.test(name)) {
      const head = readFileSync(at, "utf8").slice(0, 1500);
      for (const hit of head.matchAll(/uuid ([0-9a-f-]{36})/g)) saved.set(hit[1], [...(saved.get(hit[1]) ?? []), at]);
    }
  }
};
for (const folder of folders) walk(folder);

const seen = new Set();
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
  if (e.type === "user" && !e.isMeta && !e.isCompactSummary && e.toolUseResult === undefined) {
    const c = e.message?.content;
    const texts = typeof c === "string" ? [c] : Array.isArray(c) ? c.filter((p) => p.type === "text").map((p) => p.text) : [];
    if (Array.isArray(c) && c.some((p) => p.type === "tool_result")) continue;
    seen.add(e.uuid);
    for (const t of texts) {
      if (t.startsWith("This session is being continued")) continue;
      rows.push({ at: e.timestamp, id: e.uuid, how: "typed", t });
    }
  } else if (e.type === "attachment" && e.attachment?.type === "queued_command" && typeof e.attachment.prompt === "string") {
    if (seen.has(e.attachment.source_uuid)) continue;
    rows.push({ at: e.timestamp, id: e.uuid, how: "queued", t: e.attachment.prompt });
  }
}
let open = 0;
for (const row of rows) {
  const files = saved.get(row.id);
  const first = row.t.replace(/\s+/g, " ").slice(0, 90);
  const kind = /^<(system-reminder|task-notification|command-|local-command)/.test(row.t.trim()) || row.t.includes("Stop hook feedback") ? "SYSTEM" : files ? "saved" : "NOT SAVED";
  if (kind === "NOT SAVED") open += 1;
  console.log(`${row.at} ${row.id.slice(0, 8)} ${row.how.padEnd(6)} ${String(Buffer.byteLength(row.t)).padStart(6)} ${kind.padEnd(9)} ${first}${files ? `  -> ${files.map((f) => f.split("/").slice(-2).join("/")).join(", ")}` : ""}`);
}
console.log(`${rows.length} messages; ${open} not saved by uuid`);
