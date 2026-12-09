// Main's last take-in into the aim line's branch: docs/STATUS.md and docs/REPO_MAP.md, resolved by script, both
// sides whole (his message of 8 December, item 6; the docs diet is not on main at 11c1077f, so his paragraph C's
// take-main's-version does not apply yet). After ../main-in-2/resolve.mjs's pattern, but it calls no git: the three
// sides of each doc are files that git commands wrote first, one file per command, and one run writes one file.
//   node resolve-status-map.mjs trial STATUS     reads dry-STATUS.md, stage1/2/3-STATUS.md and dry-STATUS_ARCHIVE.md
//                                                beside this script, writes resolved-STATUS.md there
//   node resolve-status-map.mjs trial REPO_MAP   the same for the map, writes resolved-REPO_MAP.md there
//   node resolve-status-map.mjs merge STATUS     reads the conflicted docs/STATUS.md, the stage files and the merged
//                                                docs/archive/STATUS_ARCHIVE.md, writes docs/STATUS.md
//   node resolve-status-map.mjs merge REPO_MAP   the same for the map, writes docs/REPO_MAP.md
// What "both sides whole" means here, and what the checks at the end hold for the whole file:
//   - every line a side added or changed stands in the result byte for byte (line 3 aside: its entries do, below);
//   - no line a side took out or rewrote comes back;
//   - each side's kept lines stand in that side's order;
//   - the length is ours plus main's less the base's; no marker is left.
// STATUS, two hunks:
//   1. Line 3, a chain of entries joined by " Before it: ": every entry of both sides once. A side's new entries
//      stand where that side put them among the chain both share; where both sides put new ones at one place (the
//      head), this branch's stand first, then main's (main's own take-ins do the same: its line 3 at 11c1077f,
//      "this line keeps both branches' entries whole, E3's first, then main's").
//   2. The rows under "In flight": lane 1's two as this branch has them (l2-scan-gaps rewritten as #95, the aim
//      line's), then main's three new ones (2b, E3, the snap step). Four of the base's rows are in no side's
//      result; none is lost: each is the older form of a row that the side owning it rewrote, and the newer form
//      stands in the result or in the merged archive (the table OLDER below; the script finds each newer form and
//      prints how many of the older form's words it keeps). Any other row of the base that is missing must stand
//      byte for byte in the merged archive, or the script fails.
// REPO_MAP, three hunks: every row in them was changed by one side only (checked against the base), so each row is
// the side's that changed it; a row only one side has (main's docs-only-skip.test.mjs) stands at that side's place.
import { readFileSync, writeFileSync } from "node:fs";

const NOTES = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/main-in-3/";
const ROOT = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/";
const [mode, doc] = process.argv.slice(2);
if (!["trial", "merge"].includes(mode) || !["STATUS", "REPO_MAP"].includes(doc)) throw new Error("usage: node resolve-status-map.mjs trial|merge STATUS|REPO_MAP");
const need = (ok, what) => {
  if (!ok) throw new Error(`check failed: ${what}`);
};
const read = (path) => readFileSync(path, "utf8").split("\n");
const isMarker = (l) => l.startsWith("<<<<<<< ") || l === "=======" || l.startsWith(">>>>>>> ") || l.startsWith("||||||| ");
const conflicted = read(mode === "trial" ? `${NOTES}dry-${doc}.md` : `${ROOT}docs/${doc}.md`);
const [base, ours, main] = [1, 2, 3].map((n) => read(`${NOTES}stage${n}-${doc}.md`));
need(![...base, ...ours, ...main].some(isMarker), "the three sides hold no marker");

// The conflicted file as its parts in order: plain lines, and hunks (our side's lines, main's lines).
const parts = (count) => {
  const out = [];
  let plain = [];
  for (let i = 0; i < conflicted.length; i += 1) {
    if (!conflicted[i].startsWith("<<<<<<< ")) {
      need(!isMarker(conflicted[i]), `a stray marker at line ${i + 1}`);
      plain.push(conflicted[i]);
      continue;
    }
    const m = conflicted.indexOf("=======", i);
    const z = conflicted.findIndex((l, at) => at > m && l.startsWith(">>>>>>> "));
    need(m > i && z > m, `a whole hunk from line ${i + 1}`);
    const [mine, theirs] = [conflicted.slice(i + 1, m), conflicted.slice(m + 1, z)];
    need(![...mine, ...theirs].some(isMarker), `no marker inside the hunk from line ${i + 1}`);
    out.push({ plain });
    plain = [];
    out.push({ ours: mine, main: theirs });
    i = z;
  }
  out.push({ plain });
  const hunks = out.filter((p) => p.ours !== undefined);
  need(hunks.length === count, `${hunks.length} hunks, expected ${count}`);
  return { out, hunks };
};
const joined = (out, resolved) => {
  let n = 0;
  return out.flatMap((p) => (p.plain !== undefined ? p.plain : resolved[n++]));
};
// Whether `small`'s items all stand in `big`, in their order.
const within = (small, big) => {
  let i = 0;
  for (const w of big) if (i < small.length && small[i] === w) i += 1;
  return i === small.length;
};
// How many of `a`'s words stand in `b` in their order (the longest common run of words, not broken up).
const wordsKept = (a, b) => {
  const [x, y] = [a.split(" "), b.split(" ")];
  let row = new Uint32Array(y.length + 1);
  for (let i = 1; i <= x.length; i += 1) {
    const next = new Uint32Array(y.length + 1);
    for (let j = 1; j <= y.length; j += 1) next[j] = x[i - 1] === y[j - 1] ? row[j - 1] + 1 : Math.max(row[j], next[j - 1]);
    row = next;
  }
  return { kept: row[y.length], of: x.length };
};

let result;
const special = new Set(); // lines that are merged inside (line 3): held entry by entry, not as whole lines
const report = [];

if (doc === "STATUS") {
  const { out, hunks } = parts(2);
  // 1. Line 3.
  const head = "_Last updated: ";
  const chain = (line, name) => {
    need(line.startsWith(head) && line.endsWith("_"), `${name}: line 3's head and its closing mark`);
    const entries = line.slice(head.length, -1).split(" Before it: ");
    need(new Set(entries).size === entries.length, `${name}: no entry twice in line 3`);
    need(entries.every((e) => /^\d{4}-\d{2}-\d{2} \(/.test(e)), `${name}: every entry of line 3 starts with its date`);
    return entries;
  };
  need(hunks[0].ours.length === 1 && hunks[0].main.length === 1 && hunks[0].ours[0] === ours[2] && hunks[0].main[0] === main[2], "hunk 1 is line 3 on both sides");
  const [b, o, m] = [chain(base[2], "base"), chain(ours[2], "ours"), chain(main[2], "main")];
  const inBase = new Set(b);
  // A side's chain as the base's entries in the base's order, with the side's new ones at their places:
  // news[i] holds the side's new entries that stand just before the base's entry i (news[b.length]: after the last).
  const placed = (side, name) => {
    need(b.every((e) => side.includes(e)), `${name}: line 3 keeps every entry of the base`);
    need(side.filter((e) => inBase.has(e)).every((e, i) => e === b[i]), `${name}: the base's entries stand in the base's order`);
    const news = Array.from({ length: b.length + 1 }, () => []);
    let at = 0;
    for (const e of side) {
      if (inBase.has(e)) at += 1;
      else news[at].push(e);
    }
    return news;
  };
  const [oNews, mNews] = [placed(o, "ours"), placed(m, "main")];
  need(!oNews.flat().some((e) => m.includes(e)) && !mNews.flat().some((e) => o.includes(e)), "no entry new on both sides");
  const all = [];
  const both = [];
  for (let i = 0; i <= b.length; i += 1) {
    if (oNews[i].length > 0 && mNews[i].length > 0) both.push(i);
    all.push(...oNews[i], ...mNews[i]);
    if (i < b.length) all.push(b[i]);
  }
  need(both.length === 1 && both[0] === 0, `both sides put new entries at one place only, the head (places: ${both.join(", ")})`);
  need(all.length === o.length + m.length - b.length && new Set(all).size === all.length, "line 3: every entry once, ours plus main's less the base's");
  need([...o, ...m].every((e) => all.includes(e)), "line 3: every entry of both sides stands");
  need(within(o, all) && within(m, all), "line 3: each side's entries stand in that side's order, every one");
  need(all[0] === o[0], "line 3 starts with this branch's newest entry");
  const line3 = `${head}${all.join(" Before it: ")}_`;
  special.add(ours[2]).add(main[2]).add(line3);
  report.push(`line 3: ${all.length} entries (base ${b.length}, ours ${o.length}, main ${m.length}): ours' ${oNews[0].length} new at the head, then main's ${mNews[0].length}, then the chain both share with ours' ${oNews.flat().length - oNews[0].length} and main's ${mNews.flat().length - mNews[0].length} older new ones at their places; ${line3.length} characters`);

  // 2. The rows under "In flight".
  const rows = hunks[1];
  const starts = (row, cells) => row.startsWith(`| ${cells.join(" | ")}`);
  need(rows.ours.length === 4 && rows.main.length === 5, "hunk 2 is four rows of ours and five of main's");
  need(starts(rows.ours[0], ["#95", "l2-scan-gaps, SEC-L2-1's remainder"]) && starts(rows.ours[1], ["(not yet opened)", "4d's second pull request, the aim line"]), "ours' two rows: #95 and the aim line");
  need(!base.includes(rows.ours[0]) && !base.includes(rows.ours[1]), "ours' two rows are this branch's own (not the base's)");
  need(starts(rows.ours[2], ["(not yet opened)", "the economy scene's second pull request, 2a"]) && starts(rows.ours[3], ["(not yet opened)", "E2b, the level tool's 3D view"]), "ours' other two rows: 2a and E2b");
  need(base.includes(rows.ours[2]) && base.includes(rows.ours[3]) && !main.includes(rows.ours[2]) && !main.includes(rows.ours[3]), "2a's and E2b's rows are the base's on our side (this branch never touched them), and main took them out");
  need(starts(rows.main[0], ["#94", "L2, the game's start on a handed bundle"]) && starts(rows.main[1], ["(not yet opened)", "l2-scan-gaps, SEC-L2-1's remainder"]), "main's first two rows: #94 and l2-scan-gaps");
  need(base.includes(rows.main[0]) && base.includes(rows.main[1]) && !ours.includes(rows.main[0]) && !ours.includes(rows.main[1]), "#94's and l2-scan-gaps' rows are the base's on main (main never touched them), and this branch took them out");
  need(starts(rows.main[2], ["(not yet opened)", "the economy scene's page, its fourth pull request (2b)"]) && starts(rows.main[3], ["(not yet opened)", "E3, Play and \"Play from here\" in the level tool"]) && starts(rows.main[4], ["(not yet opened)", "The snap step in the level tool"]), "main's three new rows: 2b, E3, the snap step");
  need(rows.main.slice(2).every((l) => !base.includes(l) && !ours.includes(l)), "main's three new rows are main's own");
  const flight = [rows.ours[0], rows.ours[1], rows.main[2], rows.main[3], rows.main[4]];
  result = joined(out, [[line3], flight]);

  // The base's rows under "In flight" that the result does not hold: byte for byte in the merged archive, or the
  // older form of a row its owner rewrote, the newer form found in the result or in the merged archive.
  const archive = read(mode === "trial" ? `${NOTES}dry-STATUS_ARCHIVE.md` : `${ROOT}docs/archive/STATUS_ARCHIVE.md`);
  need(!archive.some(isMarker), "the merged archive holds no marker");
  const OLDER = [
    { row: rows.main[0], by: "this branch", newer: ["#94", "L2, the game's start on a handed bundle"], where: "archive" },
    { row: rows.main[1], by: "this branch", newer: ["#95", "l2-scan-gaps, SEC-L2-1's remainder"], where: "result" },
    { row: rows.ours[2], by: "main", newer: ["#105", "the economy scene's second pull request, 2a"], where: "archive" },
    { row: rows.ours[3], by: "main", newer: ["#106", "E2b, the level tool's 3D view"], where: "archive" },
  ];
  const section = (lines) => {
    const from = lines.findIndex((l) => l.startsWith("## In flight"));
    const to = lines.findIndex((l, at) => at > from && l.startsWith("## "));
    need(from > 0 && to > from, "the In flight section");
    return lines.slice(from + 3, to).filter((l) => l !== "");
  };
  const got = new Set(result);
  const accounted = new Set(OLDER.map((x) => x.row));
  for (const row of section(base)) {
    if (got.has(row)) continue;
    const named = OLDER.find((x) => x.row === row);
    if (archive.includes(row)) {
      need(named === undefined, "a row that stands byte for byte in the archive is not also named an older form");
      need(!ours.includes(row) || !main.includes(row), "a side took the row out of STATUS");
      accounted.add(row);
      report.push(`the base's row "${row.slice(0, 70)}…" [${row.length}]: not in the result, byte for byte in the merged archive (line ${archive.indexOf(row) + 1})`);
      continue;
    }
    need(named !== undefined, `a row of the base is in neither the result nor the merged archive, and not named: ${row.slice(0, 90)}`);
    const pool = named.where === "archive" ? archive : result;
    const found = pool.filter((l) => starts(l, named.newer));
    need(found.length === 1, `the newer form of "${row.slice(0, 60)}" stands once in the ${named.where} (${found.length})`);
    const side = named.by === "main" ? main : ours;
    need(!side.includes(row), `the older form was taken out by ${named.by}`);
    const k = wordsKept(row, found[0]);
    report.push(`the base's row "${row.slice(0, 70)}…" [${row.length}]: the older form of a row ${named.by} rewrote; the newer form [${found[0].length}] stands in the ${named.where}${named.where === "archive" ? ` (line ${archive.indexOf(found[0]) + 1})` : ""}; ${k.kept} of the older form's ${k.of} words stand in it in order`);
  }
  need(OLDER.every((x) => !got.has(x.row)), "no older form is back in the result");
  // Every row of either side under "In flight" stands in the result, or is one of the rows accounted for above.
  for (const [name, side] of [["ours", ours], ["main", main]])
    for (const row of section(side)) need(got.has(row) || accounted.has(row), `${name}'s row under In flight is neither in the result nor accounted for: ${row.slice(0, 90)}`);
  // This pull request's eight open lines (lines 80 to 87 of this branch's STATUS) stand together, unchanged.
  const open = ours.slice(79, 87);
  need(open.length === 8 && open[0].startsWith("- **") && open[7].startsWith("- **Aim line, AD-M1 (Medium):**"), "ours' lines 80 to 87 are the eight open lines, AD-M1's the last");
  const at = result.indexOf(open[0]);
  need(at > 0 && open.every((l, i) => result[at + i] === l), "the eight open lines stand together in the result, in order");
  report.push(`In flight: ${section(result).length} rows (base ${section(base).length}, ours ${section(ours).length}, main ${section(main).length}); the eight open lines stand at lines ${at + 1} to ${at + 8}`);
} else {
  const { out, hunks } = parts(3);
  const key = (l) => {
    need(l.startsWith("| `") && l.indexOf("|", 2) > 2, `a row of the map: ${l.slice(0, 60)}`);
    return l.slice(0, l.indexOf("|", 2) + 1);
  };
  const baseRow = new Map();
  for (const l of base) if (l.startsWith("| `")) baseRow.set(key(l), l);
  const resolved = hunks.map((h, n) => {
    const [oKeys, mKeys] = [h.ours.map(key), h.main.map(key)];
    need(new Set(oKeys).size === oKeys.length && new Set(mKeys).size === mKeys.length, `hunk ${n + 1}: no row twice on a side`);
    const rows = [];
    let [i, j] = [0, 0];
    while (i < h.ours.length || j < h.main.length) {
      if (i < h.ours.length && j < h.main.length && oKeys[i] === mKeys[j]) {
        const [mine, theirs, was] = [h.ours[i], h.main[j], baseRow.get(oKeys[i])];
        need(was !== undefined, `hunk ${n + 1}: the row both sides hold is the base's too: ${oKeys[i]}`);
        if (mine === theirs) rows.push({ row: mine, from: "both, alike" });
        else if (mine === was) rows.push({ row: theirs, from: "main" });
        else if (theirs === was) rows.push({ row: mine, from: "ours" });
        else need(false, `hunk ${n + 1}: both sides changed the row ${oKeys[i]}: a word merge is needed, and this script has none`);
        i += 1;
        j += 1;
      } else if (i < h.ours.length && !mKeys.includes(oKeys[i])) {
        need(!baseRow.has(oKeys[i]), `hunk ${n + 1}: a row only this branch holds is new (not one main took out): ${oKeys[i]}`);
        rows.push({ row: h.ours[i], from: "ours, new" });
        i += 1;
      } else if (j < h.main.length && !oKeys.includes(mKeys[j])) {
        need(!baseRow.has(mKeys[j]), `hunk ${n + 1}: a row only main holds is new (not one this branch took out): ${mKeys[j]}`);
        rows.push({ row: h.main[j], from: "main, new" });
        j += 1;
      } else need(false, `hunk ${n + 1}: the two sides hold their rows in different orders`);
    }
    report.push(`hunk ${n + 1}: ${rows.map((r) => `${key(r.row).slice(2, -2)} (${r.from})`).join("; ")}`);
    return rows.map((r) => r.row);
  });
  result = joined(out, resolved);
}

// The checks on the whole file.
const has = new Set(result);
const inBaseLines = new Set(base);
for (const [name, side] of [["ours", ours], ["main", main]]) {
  for (const l of side) if (!inBaseLines.has(l) && !special.has(l)) need(has.has(l), `a line ${name} added is missing: ${l.slice(0, 80)}`);
  const sideHas = new Set(side);
  for (const l of base) if (!sideHas.has(l)) need(!has.has(l), `a line ${name} took out is back: ${l.slice(0, 80)}`);
  // The side's lines that the result holds stand in the side's order (a blank line or a repeated one aside).
  const once = side.filter((l) => l !== "" && side.indexOf(l) === side.lastIndexOf(l));
  need(within(once.filter((l) => has.has(l)), result), `${name}'s lines stand in ${name}'s order`);
}
need(result.length === ours.length + main.length - base.length, `the length is ours plus main's less the base's (${result.length - 1} against ${ours.length - 1} + ${main.length - 1} - ${base.length - 1})`);
need(!result.some(isMarker), "no marker left");
need(result.at(-1) === "" && ours.at(-1) === "" && main.at(-1) === "", "the file ends with one newline, as both sides do");

if (mode === "trial" && doc === "STATUS") writeFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/main-in-3/resolved-STATUS.md", result.join("\n"));
else if (mode === "trial") writeFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/main-in-3/resolved-REPO_MAP.md", result.join("\n"));
else if (doc === "STATUS") writeFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/STATUS.md", result.join("\n"));
else writeFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/REPO_MAP.md", result.join("\n"));
console.log(`${doc} (${mode}): resolved, ${result.length - 1} lines (base ${base.length - 1}, ours ${ours.length - 1}, main ${main.length - 1})`);
for (const line of report) console.log(` - ${line}`);
