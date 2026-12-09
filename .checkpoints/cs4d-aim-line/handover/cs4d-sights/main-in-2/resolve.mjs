// The second take-in of main (ddf117cf) into the aim line's branch, before its READY head (his Advisor's MAIN MOVED:
// by a merge in the worktree, every word of both sides stays). Resolves the conflicts in the three docs by script and
// checks the result against the three stages in git's index (the base :1:, ours :2:, main :3:).
//  - docs/DECISIONS.md, one hunk: our six entries of 4 December, then main's one (RULES-BOARD).
//  - docs/STATUS.md, three hunks: the "Last updated" line (a chain of entries: ours' two newest, then main's 25 new,
//    then the chain both share, which already holds our three older ones); the rows under "In flight" (ours for
//    lane 1's: #95 and the aim line, #94 gone to the archive as on our side; main's for the rows it replaced: the
//    economy scene's 2a, E2b and model-check); the first line under "Waiting on Mustafa", merged by words.
//  - docs/REPO_MAP.md, four hunks: three rows changed on both sides are merged by words (`crates/`,
//    `build-checks.mjs`, `sources.spec.ts`); every other row is the side's that changed or added it.
// The word merges are `git merge-file`'s, made before this script from row-tokens.mjs's files (scratch folder below).
// Three merge with no conflict. In `build-checks.mjs`'s row both sides added a last sentence at the same place:
// main's sentence stands first (it merged first), then ours.
// Reads: the three conflicted files, git's index, the scratch files. Writes: exactly the three docs named at the end.
// Run from the worktree's root, in the merge: node .gate/notes/cs4d-sights/main-in-2/resolve.mjs
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const ROOT = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/";
const SCRATCH = "/tmp/claude-0/s/816022815228/scratchpad/main-in-2/";
const stage = (n, path) => execFileSync("git", ["show", `:${n}:${path}`], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n");
const need = (ok, what) => {
  if (!ok) throw new Error(`check failed: ${what}`);
};
const isMarker = (l) => l.startsWith("<<<<<<< ") || l === "=======" || l.startsWith(">>>>>>> ");
// A conflicted file as its parts in order: plain lines, and hunks (our side's lines, main's lines).
const parts = (path, count) => {
  const lines = readFileSync(ROOT + path, "utf8").split("\n");
  const out = [];
  let plain = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (!lines[i].startsWith("<<<<<<< ")) {
      need(!isMarker(lines[i]), `${path}: a stray marker at line ${i + 1}`);
      plain.push(lines[i]);
      continue;
    }
    const m = lines.indexOf("=======", i);
    const z = lines.findIndex((l, at) => at > m && l.startsWith(">>>>>>> "));
    need(m > i && z > m, `${path}: a whole hunk from line ${i + 1}`);
    out.push({ plain });
    plain = [];
    out.push({ ours: lines.slice(i + 1, m), main: lines.slice(m + 1, z) });
    i = z;
  }
  out.push({ plain });
  const hunks = out.filter((p) => p.ours !== undefined);
  need(hunks.length === count, `${path}: ${hunks.length} hunks, expected ${count}`);
  return { out, hunks };
};
const joined = (out, resolved) => {
  let n = 0;
  return out.flatMap((p) => (p.plain !== undefined ? p.plain : resolved[n++]));
};
// Whether `small`'s words all stand in `big`, in their order.
const within = (small, big) => {
  let i = 0;
  for (const w of big) if (i < small.length && small[i] === w) i += 1;
  return i === small.length;
};
// A row merged by words: `git merge-file`'s output. Where both sides only added words, it must hold both sides' rows
// word for word in order. Where a side also took words out (`base` given), the two sides' changes must lie apart,
// ours all before main's: the merged row is then our row up to where it joins the base again, and main's from there.
const wordMerged = (name, ours, main, fix, base) => {
  let words = readFileSync(`${SCRATCH}${name}-merged.txt`, "utf8").replace(/\n$/, "").split("\n");
  if (fix !== undefined) words = fix(words);
  need(!words.some((w) => w.startsWith("<<<<<<<") || w === "=======" || w.startsWith(">>>>>>>")), `${name}: the word merge has no conflict left`);
  const [o, m] = [ours.split(" "), main.split(" ")];
  if (base === undefined) {
    need(within(o, words), `${name}: our row's words all stand, in order`);
    need(within(m, words), `${name}: main's row's words all stand, in order`);
  } else {
    const b = base.split(" ");
    let tail = 0;
    while (tail < b.length && tail < o.length && b[b.length - 1 - tail] === o[o.length - 1 - tail]) tail += 1;
    let lead = 0;
    while (lead < b.length && lead < m.length && b[lead] === m[lead]) lead += 1;
    const join = b.length - tail;
    need(tail > 0 && lead > 0 && join <= lead, `${name}: our changes end (base word ${join}) before main's begin (base word ${lead})`);
    const want = [...o.slice(0, o.length - tail), ...m.slice(join)];
    need(want.length === words.length && want.every((w, i) => w === words[i]), `${name}: the merged row is ours up to base word ${join}, then main's`);
  }
  return words.join(" ");
};
const results = {};
const special = [];

{
  const path = "docs/DECISIONS.md";
  const { out, hunks } = parts(path, 1);
  const [h] = hunks;
  need(h.ours.length === 6 && h.main.length === 1 && [...h.ours, ...h.main].every((l) => l.startsWith("- **2026-12-04 · ")), "DECISIONS: six and one entries of 4 December");
  need(h.main[0].startsWith("- **2026-12-04 · RULES-BOARD**"), "DECISIONS: main's entry is RULES-BOARD");
  results[path] = joined(out, [[...h.ours, ...h.main]]);
}
{
  const path = "docs/STATUS.md";
  const { out, hunks } = parts(path, 3);
  const [base, ours, main] = [1, 2, 3].map((n) => stage(n, path));
  // 1. The "Last updated" line: a chain of entries joined by " Before it: ".
  const head = "_Last updated: ";
  const chain = (line) => {
    need(line.startsWith(head) && line.endsWith("_"), "STATUS: the line's head and its closing mark");
    return line.slice(head.length, -1).split(" Before it: ");
  };
  need(hunks[0].ours.length === 1 && hunks[0].main.length === 1 && hunks[0].ours[0] === ours[2] && hunks[0].main[0] === main[2], "STATUS: hunk 1 is line 3");
  const [b, o, m] = [chain(base[2]), chain(ours[2]), chain(main[2])];
  const inBase = new Set(b);
  need(inBase.size === b.length && new Set(o).size === o.length && new Set(m).size === m.length, "STATUS: no entry twice on a side");
  const mainNew = m.filter((e) => !inBase.has(e));
  need(mainNew.length === 25 && m.slice(0, 25).every((e, i) => e === mainNew[i]) && m.slice(25).every((e, i) => e === b[i]) && m.length === b.length + 25, "STATUS: main put 25 entries before the base's chain");
  const oursNew = o.filter((e) => !inBase.has(e));
  need(oursNew.length === 5 && o[0] === oursNew[0] && o[1] === oursNew[1] && o.filter((e) => inBase.has(e)).every((e, i) => e === b[i]) && o.length === b.length + 5, "STATUS: ours put two entries first and three inside the base's chain");
  need(!mainNew.some((e) => oursNew.includes(e)), "STATUS: no entry new on both sides");
  const all = [o[0], o[1], ...mainNew, ...o.slice(2)];
  need(all.length === o.length + m.length - b.length && new Set(all).size === all.length && [...o, ...m].every((e) => all.includes(e)), "STATUS: every entry of both sides once");
  const line3 = `${head}${all.join(" Before it: ")}_`;
  // 2. The rows under "In flight".
  const rows = hunks[1];
  need(rows.ours.length === 5 && rows.main.length === 5, "STATUS: hunk 2 is five rows each");
  need(rows.ours[0].startsWith("| #95 | l2-scan-gaps") && rows.ours[1].startsWith("| (not yet opened) | 4d's second pull request, the aim line"), "STATUS: our two rows");
  need(rows.ours.slice(2).every((l) => inBaseLines(base, l)) && rows.main.slice(0, 2).every((l) => inBaseLines(base, l)), "STATUS: the rows a side did not change are the base's");
  need(rows.main[0].startsWith("| #94 | L2,") && rows.main[1].startsWith("| (not yet opened) | l2-scan-gaps"), "STATUS: main kept the base's #94 and l2-scan-gaps rows, which our side changed");
  need(!ours.some((l) => l.startsWith("| #94 | L2,")), "STATUS: our side moved #94's row out");
  need(["the economy scene's second pull request, 2a", "E2b, the level tool's 3D view", "model-check, the model checker"].every((p, i) => rows.main[2 + i].startsWith(`| (not yet opened) | ${p}`)), "STATUS: main's three rows");
  const flight = [rows.ours[0], rows.ours[1], rows.main[2], rows.main[3], rows.main[4]];
  // 3. The first line under "Waiting on Mustafa".
  const wait = hunks[2];
  need(wait.ours.length === 1 && wait.main.length === 1 && wait.ours[0].startsWith("- 4d, the sights: merged as #87") && wait.main[0].startsWith("- 4d, the sights: merged as #87"), "STATUS: hunk 3 is the one line");
  const waitingBase = base.filter((l) => l.startsWith("- 4d, the sights: merged as #87"));
  need(waitingBase.length === 1, "STATUS: the base's one waiting line");
  const waiting = wordMerged("waiting", wait.ours[0], wait.main[0], undefined, waitingBase[0]);
  special.push(line3, waiting, ours[2], main[2], wait.ours[0], wait.main[0]);
  results[path] = joined(out, [[line3], flight, [waiting]]);
}
function inBaseLines(base, l) {
  return base.includes(l);
}
{
  const path = "docs/REPO_MAP.md";
  const { out, hunks } = parts(path, 4);
  const base = stage(1, path);
  const key = (l) => l.slice(0, l.indexOf("|", 2) + 1);
  // 1. `crates/`: both sides.
  const c = hunks[0];
  need(c.ours.length === 1 && c.main.length === 1 && key(c.ours[0]) === "| `crates/` |" && key(c.main[0]) === "| `crates/` |", "REPO_MAP: hunk 1 is the crates row");
  const crates = wordMerged("crates", c.ours[0], c.main[0]);
  // 2. The vectors row is ours; the bridge's row is main's.
  const v = hunks[1];
  need(v.ours.length === 1 && v.main.length === 2 && key(v.ours[0]) === "| `crates/devtools/vectors/` |" && base.includes(v.main[0]) && !base.includes(v.ours[0]) && key(v.main[1]) === "| `crates/economy-bridge/` |", "REPO_MAP: hunk 2");
  // 3. `build.mjs` is main's; `build-checks.mjs`: both sides.
  const s = hunks[2];
  const [BUILD, CHECKS] = ["| `packages/client/scripts/build.mjs` |", "| `packages/client/scripts/build-checks.mjs` |"];
  need(s.ours.length === 2 && s.main.length === 2 && key(s.ours[0]) === BUILD && key(s.main[0]) === BUILD && key(s.ours[1]) === CHECKS && key(s.main[1]) === CHECKS, "REPO_MAP: hunk 3's rows");
  need(base.includes(s.ours[0]) && !base.includes(s.main[0]) && !base.includes(s.ours[1]) && !base.includes(s.main[1]), "REPO_MAP: hunk 3: who changed which row");
  const checks = wordMerged("checks", s.ours[1], s.main[1], (words) => {
    // The one conflict: after "Since the", ours' last sentence against main's. Main's first, then "Since the" and ours.
    const a = words.findIndex((w) => w.startsWith("<<<<<<<"));
    const mid = words.indexOf("=======");
    const z = words.findIndex((w) => w.startsWith(">>>>>>>"));
    need(a > 2 && mid > a && z > mid && words.filter((w) => w.startsWith("<<<<<<<") || w === "=======" || w.startsWith(">>>>>>>")).length === 3, "checks: exactly one conflict");
    need(words[a - 2] === "Since" && words[a - 1] === "the", "checks: the conflict follows 'Since the'");
    const [mine, theirs] = [words.slice(a + 1, mid), words.slice(mid + 1, z)];
    need(mine.join(" ").startsWith("aim line's step g `DEV_MARKERS` no longer holds `aim-line`") && theirs.join(" ").startsWith("economy scene's first pull request"), "checks: the two sentences");
    need(theirs.at(-1).endsWith(".") && words[z + 1] === "|" && words.length === z + 2, "checks: main's sentence ends with a period, and the row ends after the conflict");
    return [...words.slice(0, a), ...theirs, "Since", "the", ...mine, ...words.slice(z + 1)];
  });
  // 4. The economy scene's specs row is main's; `sources.spec.ts`: both sides; `content/` is ours.
  const t = hunks[3];
  const SOURCES = "| `packages/e2e/tests/node/sources.spec.ts` |";
  need(t.ours.length === 2 && t.main.length === 3 && key(t.ours[0]) === SOURCES && key(t.main[1]) === SOURCES && key(t.ours[1]) === "| `content/` |" && key(t.main[2]) === "| `content/` |", "REPO_MAP: hunk 4's rows");
  need(key(t.main[0]) === "| `packages/e2e/tests/economy-scene/` |" && base.includes(t.main[2]) && !base.includes(t.ours[1]), "REPO_MAP: hunk 4: who changed which row");
  const sources = wordMerged("sources", t.ours[0], t.main[1]);
  special.push(crates, checks, sources, c.ours[0], c.main[0], s.ours[1], s.main[1], t.ours[0], t.main[1]);
  results[path] = joined(out, [[crates], [v.ours[0], v.main[1]], [s.main[0], checks], [t.main[0], sources, t.ours[1]]]);
}

// The checks, on every file: no line either side added is lost and none either side dropped comes back (but for the
// lines merged above, held word by word there); each side's lines stand in that side's order; the length is ours
// plus main's less the base's; no marker is left.
const expected = { "docs/DECISIONS.md": 292, "docs/STATUS.md": 100, "docs/REPO_MAP.md": 320 };
const isSpecial = new Set(special);
for (const [path, lines] of Object.entries(results)) {
  const [base, ours, main] = [1, 2, 3].map((n) => stage(n, path));
  const has = new Set(lines);
  const inBase = new Set(base);
  for (const [name, side] of [["ours", ours], ["main", main]]) {
    for (const l of side) if (!inBase.has(l) && !isSpecial.has(l)) need(has.has(l), `${path}: a line ${name} added is missing: ${l.slice(0, 80)}`);
    const sideHas = new Set(side);
    for (const l of base) if (!sideHas.has(l) && !isSpecial.has(l)) need(!has.has(l), `${path}: a line ${name} dropped is back: ${l.slice(0, 80)}`);
    // The side's own lines that the result holds stand in the side's order (a blank line or a repeated one aside).
    const once = (list) => list.filter((l) => l !== "" && list.indexOf(l) === list.lastIndexOf(l));
    const kept = once(side).filter((l) => has.has(l));
    need(within(kept, lines), `${path}: ${name}'s lines stand in ${name}'s order`);
  }
  need(lines.length - 1 === expected[path], `${path}: ${lines.length - 1} lines, expected ${expected[path]}`);
  need(lines.length - 1 === ours.length - 1 + (main.length - 1) - (base.length - 1), `${path}: the length is ours plus main's less the base's`);
  need(!lines.some(isMarker), `${path}: no marker left`);
}
writeFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/DECISIONS.md", results["docs/DECISIONS.md"].join("\n"));
writeFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/STATUS.md", results["docs/STATUS.md"].join("\n"));
writeFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/REPO_MAP.md", results["docs/REPO_MAP.md"].join("\n"));
for (const [path, lines] of Object.entries(results)) console.log(`${path}: resolved, ${lines.length - 1} lines`);
