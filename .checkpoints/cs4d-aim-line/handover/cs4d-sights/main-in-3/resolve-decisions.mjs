// Main's last take-in into the aim line's branch: docs/DECISIONS.md, resolved by script, both sides whole.
// The advisor agent's ruling of 8 December (close/advisor-status-form-ruling.md, 3): by date, newest first, as the
// file's first line says. In the one hunk each side's entries (an entry: its "- **date · CODE**" line and the
// indented lines under it) are merged by their dates, newest first; of two entries with one date this branch's
// stands first, as at the last take-in. Checked: every line of both sides is kept byte for byte, each side's lines
// stand in that side's order, no entry is cut from its indented lines, no date rises going down the hunk, the
// length is ours plus main's less the base's, no marker is left.
// It calls no git: the three sides are files that git commands wrote first, one file per command.
//   node resolve-decisions.mjs trial   reads the dry run's files beside this script, writes resolved-DECISIONS.md there
//   node resolve-decisions.mjs merge   reads the conflicted docs/DECISIONS.md and stage1/2/3-DECISIONS.md, writes the doc
import { readFileSync, writeFileSync } from "node:fs";

const NOTES = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/main-in-3/";
const DOC = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/DECISIONS.md";
const mode = process.argv[2];
const from = {
  trial: { conflicted: `${NOTES}trial-DECISIONS.md`, base: `${NOTES}base-DECISIONS.md`, ours: DOC, main: `${NOTES}main-DECISIONS.md` },
  merge: { conflicted: DOC, base: `${NOTES}stage1-DECISIONS.md`, ours: `${NOTES}stage2-DECISIONS.md`, main: `${NOTES}stage3-DECISIONS.md` },
}[mode];
if (from === undefined) throw new Error("usage: node resolve-decisions.mjs trial | merge");
const need = (ok, what) => {
  if (!ok) throw new Error(`check failed: ${what}`);
};
const read = (path) => readFileSync(path, "utf8").split("\n");
const isMarker = (line) => line.startsWith("<<<<<<< ") || line === "=======" || line.startsWith(">>>>>>> ");

const lines = read(from.conflicted);
const [base, ours, main] = [read(from.base), read(from.ours), read(from.main)];
need(![...base, ...ours, ...main].some(isMarker), "the three sides hold no marker");
const start = lines.findIndex((line) => line.startsWith("<<<<<<< "));
const middle = lines.indexOf("=======", start);
const end = lines.findIndex((line, at) => at > middle && line.startsWith(">>>>>>> "));
need(start > 0 && middle > start && end > middle, "one whole hunk");
need(lines.filter(isMarker).length === 3, "exactly one hunk");

/** A side's lines of the hunk as entries: the dated line, then its indented lines. */
const entries = (side, name) => {
  const found = [];
  for (const line of side) {
    const dated = /^- \*\*(\d{4}-\d{2}-\d{2}) · /.exec(line);
    if (dated !== null) found.push({ date: dated[1], lines: [line] });
    else {
      need(found.length > 0 && line.startsWith("  "), `${name}: a line of the hunk that is no entry's: ${line.slice(0, 60)}`);
      found.at(-1).lines.push(line);
    }
  }
  need(found.length > 0, `${name}: at least one entry`);
  need(found.every((entry, at) => at === 0 || found[at - 1].date >= entry.date), `${name}: its own entries stand newest first`);
  return found;
};
const mine = entries(lines.slice(start + 1, middle), "ours");
const theirs = entries(lines.slice(middle + 1, end), "main");
// Newest first; of two with one date, this branch's first.
const merged = [];
let [a, b] = [0, 0];
while (a < mine.length || b < theirs.length) {
  if (b === theirs.length || (a < mine.length && mine[a].date >= theirs[b].date)) merged.push(mine[a++]);
  else merged.push(theirs[b++]);
}
need(merged.every((entry, at) => at === 0 || merged[at - 1].date >= entry.date), "no date rises going down the hunk");
const after = /^- \*\*(\d{4}-\d{2}-\d{2}) · /.exec(lines[end + 1] ?? "");
need(after !== null && merged.at(-1).date >= after[1], "the entry after the hunk is no newer than the hunk's last");
need(lines[start - 1] === "", "the hunk stands at the list's head, after the empty line");
const result = [...lines.slice(0, start), ...merged.flatMap((entry) => entry.lines), ...lines.slice(end + 1)];

// The checks on the whole file.
const has = new Set(result);
const inBase = new Set(base);
const within = (small, big) => {
  let at = 0;
  for (const line of big) if (at < small.length && small[at] === line) at += 1;
  return at === small.length;
};
for (const [name, side] of [["ours", ours], ["main", main]]) {
  for (const line of side) if (!inBase.has(line)) need(has.has(line), `a line ${name} added is missing: ${line.slice(0, 80)}`);
  const sideHas = new Set(side);
  for (const line of base) if (!sideHas.has(line)) need(!has.has(line), `a line ${name} dropped is back: ${line.slice(0, 80)}`);
  // Every line of the side stands in the result in the side's order (the whole side, repeated lines too).
  need(within(side, result), `${name}'s lines stand in ${name}'s order, every one`);
}
need(result.length === ours.length + main.length - base.length, "the length is ours plus main's less the base's");
need(!result.some(isMarker), "no marker left");

if (mode === "trial") writeFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/main-in-3/resolved-DECISIONS.md", result.join("\n"));
else writeFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/DECISIONS.md", result.join("\n"));
console.log(`DECISIONS (${mode}): ${mine.length} of ours and ${theirs.length} of main's entries merged by date; ${result.length - 1} lines (base ${base.length - 1}, ours ${ours.length - 1}, main ${main.length - 1})`);
console.log(`the hunk's order: ${merged.map((entry) => `${entry.date} ${/· ([A-Z0-9-]+)\*\*/.exec(entry.lines[0])?.[1]} (${entry.lines.length})`).join(", ")}`);
