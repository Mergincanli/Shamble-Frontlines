#!/usr/bin/env node
// Generates the R1 run script's test inputs from its plan (run-script-plan.md), by script, not by retyping:
//   data/commands.json  every fixed command of U1.1's run table and U1.3's preflight table, by row, with its side,
//                       foreground or detached, time limit, marker and pass rule, and stop text (C2's or the table's
//                       words), and the ruling's changed cells;
//   data/d1.json        U1.5's D1-dependent block, with an index by row id;
//   tests/rows.json     U1.4's 96 rows (rev 4's kinds) and U1.2's N ids with their places, the ruling applied;
//   DROPPED.md          the dropped list for his Advisor: T2 with C6's additions, C3's line and R3's words for G4.
//   data/rs-ruleset.txt R29's ruleset block, a test input only (the .ps1 holds the lines in run.embed).
//   data/replay.json    PF12's transcript (U5): run-rows' walks R50 names, each with its declared end, and its embed.
//   r1-run.ps1          only the lines between its two marker lines (PS1_BEGIN, PS1_END): the RS and LG commands as
//                       `'<key>' = '<literal>'` lines, and reads.embed as one single-quoted here-string (U3's item
//                       6). The rest of the .ps1 is written by hand; the generator never creates it, and a file
//                       without exactly one of each marker line is refused, never rewritten.
// Which text wins (the plan's "U3a" section): the ruling's R1-R7, then U1's spec completion, then C1-C12; since then
// each later ruling stands above them, in the order commands.json's "precedence" records (from U5 on, the U5 brief's
// "Which text wins:", "Ruling: U5's five points" first, then the carry-over section's list).
// U5 adds a third here-string to the block, preflight.embed ($PreflightJson): preflight's texts and checks; and a
// fourth, replay.embed ($ReplayJson): PF12's transcript, run-rows' walks R50 names (data/replay.json).
// The script holds no command text: per row it picks the plan's code spans by their index and names their side, and
// it checks that side against the cell's own words ("(local)", "on RS:", "on LG:"). The ruling's changes are the
// table RULING below: each names its cell, the ruling's id, the text it replaces (asserted to occur once) and the new
// text; the hand-back's list of changed cells is printed from that table (--changes).
// Usage (from any folder):
//   node tools/gen-data.mjs --commit <the plan's commit>   writes the four files
//   node tools/gen-data.mjs --check                        compares them with what it would write (exit 1 if not equal)
//   node tools/gen-data.mjs --changes                      prints the cells the ruling changes
//   --plan <path> reads another copy of the plan (default: the repository's .checkpoints/netcode-proof-test/).
//   --ps1 <path> reads (and with --commit writes) another copy of r1-run.ps1 (the tests' mutations).
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const BASE = resolve(HERE, "..");
const REPO = resolve(BASE, "..", "..");
const OUTPUTS = {
  commands: join(BASE, "data", "commands.json"),
  d1: join(BASE, "data", "d1.json"),
  rows: join(BASE, "tests", "rows.json"),
  dropped: join(BASE, "DROPPED.md"),
  ruleset: join(BASE, "data", "rs-ruleset.txt"),
  // U5 set 2: PF12's transcript (run-rows' walks R50 names, each with its declared end), and its embed.
  replay: join(BASE, "data", "replay.json"),
};

// ---- reading the plan ---------------------------------------------------------------------------------------------
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const PLAN_LABEL = ".checkpoints/netcode-proof-test/run-script-plan.md";
const PLAN_PATH = resolve(opt("--plan") ?? join(REPO, PLAN_LABEL));
const PLAN = readFileSync(PLAN_PATH, "utf8");
const L = PLAN.split("\n");
// Only the sections read are hashed (U3m term 6): an unrelated save of the plan changes no output. Each section's
// text is hashed without its trailing blank lines, so a section appended after the last one read changes nothing.
const READ = new Map();
const sha256 = (t) => createHash("sha256").update(t).digest("hex");
function readLines(name, lines) {
  const ls = [...lines];
  while (ls.length && ls.at(-1).trim() === "") ls.pop();
  READ.set(name, sha256(ls.join("\n")));
  return lines;
}

/** The line index of the one line that starts with `head`. */
function lineOf(head, from = 0) {
  const hits = [];
  for (let i = from; i < L.length; i++) if (L[i].startsWith(head)) hits.push(i);
  assert.equal(hits.length, 1, `the plan holds one line starting ${JSON.stringify(head)} (found ${hits.length})`);
  return hits[0];
}
/** A section's lines: from its heading to the next heading of the same or a higher level. */
function section(head) {
  const at = lineOf(head);
  const level = L[at].match(/^#+/)[0].length;
  let end = at + 1;
  while (end < L.length && !(L[end].match(/^#+ /) && L[end].match(/^#+/)[0].length <= level)) end++;
  return { at, end, lines: readLines(head, L.slice(at, end)) };
}
/** A table row's cells: split on unescaped `|`, then `\|` read as `|` (a Markdown escape inside a cell). */
function cells(line) {
  const out = [];
  let cur = "";
  for (let i = 0; i < line.length; i++) {
    if (line[i] === "\\" && line[i + 1] === "|") { cur += "|"; i++; continue; }
    if (line[i] === "|") { out.push(cur); cur = ""; continue; }
    cur += line[i];
  }
  out.push(cur);
  assert.equal(out[0].trim(), "", `a table row starts with |: ${line.slice(0, 40)}`);
  assert.equal(out.at(-1).trim(), "", `a table row ends with |: ${line.slice(0, 40)}`);
  return out.slice(1, -1).map((c) => c.trim());
}
/** The table whose header line starts with `header`, inside `sec`: its rows' cells (blank lines inside it skipped). */
function table(sec, header, width) {
  const h = sec.lines.findIndex((l) => l.startsWith(header));
  assert.ok(h >= 0, `table ${header}`);
  assert.equal(cells(sec.lines[h]).length, width, `table ${header}: ${width} columns`);
  assert.match(sec.lines[h + 1], /^\|(?:\s*-+\s*\|)+$/, `table ${header}: its separator line`);
  const rows = [];
  for (let i = h + 2; i < sec.lines.length; i++) {
    const l = sec.lines[i];
    if (l.startsWith("|")) {
      const c = cells(l);
      assert.equal(c.length, width, `table ${header}: row ${c[0]} has ${width} cells`);
      rows.push(c);
    } else if (l.trim() === "" && sec.lines[i + 1]?.startsWith("|") && cells(sec.lines[i + 1]).length === width) continue;
    else break;
  }
  return rows;
}
/** The code spans of a cell, with their places. */
const spans = (cell) => [...cell.matchAll(/`([^`]+)`/g)].map((m) => ({ text: m[1], start: m.index, end: m.index + m[0].length }));
/** The first ```json block of a section, parsed. */
function jsonBlock(sec) {
  const a = sec.lines.indexOf("```json");
  assert.ok(a >= 0, `a json block in ${sec.lines[0]}`);
  const b = sec.lines.indexOf("```", a + 1);
  return { value: JSON.parse(sec.lines.slice(a + 1, b).join("\n")), text: sec.lines.slice(a + 1, b).join("\n"), after: b };
}
/** A bullet's text: the line that starts `- **<head>` and its indented continuation lines, joined by spaces. */
function bullet(sec, head) {
  const i = sec.lines.findIndex((l) => l.startsWith(`- **${head}`));
  assert.ok(i >= 0, `bullet ${head} in ${sec.lines[0]}`);
  const out = [sec.lines[i]];
  for (let j = i + 1; j < sec.lines.length && /^ {2,}\S/.test(sec.lines[j]); j++) out.push(sec.lines[j]);
  return out;
}
const join1 = (ls) => ls.map((l) => l.trim()).join(" ");
const once = (hay, needle, what) => {
  const n = hay.split(needle).length - 1;
  assert.equal(n, 1, `${what}: ${JSON.stringify(needle)} occurs once (found ${n})`);
};
const isAscii = (s) => [...s].every((c) => c.codePointAt(0) < 128);
const nonAscii = (s) => [...new Set([...s].filter((c) => c.codePointAt(0) >= 128))];

// ---- the sections -------------------------------------------------------------------------------------------------
const S = {
  rev4: section("### Rev 4: the plan review's conditions C1-C12"),
  draft: section("## Draft: run's steps in order (fourth pass)"),
  t2: section("### T2. Everything dropped, for his Advisor"),
  u11: section("### U1.1 run's step table, rewritten for rev 4"),
  u12: section("### U1.2 C9's N ids"),
  u13: section("### U1.3 C10's preflight"),
  u14: section("### U1.4 tests/rows.json"),
  u15: section("### U1.5 The D1-dependent data, in one block"),
  ruling: section("### Ruling: U1.6 and U2's facts"),
  u3m: section("## U3m addendum: the marker reads"),
  rulingU3m: section("## Ruling: U3m (2026-12-08)"),
  u3m2: section("## U3m addendum 2: the ruled rows"),
  apply: section("## U3m apply: the ruling R8-R20"),
  rulingOpens: section("## Ruling: U3m opens (2026-12-08)"),
  apply2: section("## U3m apply 2: the opens ruling R21-R23"),
  u3m3: section("## U3m addendum 3: the opens ruling applied"),
  rulingX: section("## Ruling: X14-19A"),
  rulingXU: section("## Ruling: x-unexpected"),
  rulingU4a: section("## Ruling: U4a's four points"),
  rulingStdin: section("## Ruling: row 10 #2's stdin"),
  rulingU4b1: section("## Ruling: U4b1's points"),
  u4b2: section("## U4b2: run's rows 20 to 25 and the miss paths"),
  // Hand-back 3 (U4b2): what carries over (its "Which text wins:" is the precedence now), the ruling R39-R49, and
  // the ruling on R49's five minutes.
  carry: section("## U4b2 hand-back 3: what carries over"),
  rulingU4b2: section("## Ruling: U4b2's readings"),
  rulingR49: section("## Ruling: R49's five minutes"),
  // Set 2 (hand-back 3): the ruling on set 1's two readings, R41's sub-bullet and R40's last clause.
  rulingReadings: section("## Ruling: hand-back 3 set 1's two readings"),
  // U5: preflight, the replay walk and the SAMPLE (its "Which text wins:" is the precedence from U5 on), and the
  // ruling on its five points (R50-R54).
  u5: section("## U5: preflight, the replay walk and the SAMPLE"),
  rulingU5: section("## Ruling: U5's five points"),
  // The README unit: its brief (its "Which text wins:" is the precedence from now on, with R55's file and R61's rule),
  // and the ruling on U5's readings (R55-R61).
  readme: section("## The README unit (builder brief"),
  rulingU5r: section("## Ruling: U5's readings (2026-12-09)"),
  // The README unit, set 2: his fetch of the script (its two commands and the README's one line).
  fetch: section("## Ruling: the script's fetch (2026-12-09)"),
  // U8's fix pass: the ruling on U8's two reviews (R62-R79), read in place, and the builder's addendum (its "Which
  // text wins:" is the precedence from now on).
  rulingU8: section("## Ruling: U8's two reviews (2026-12-09)"),
  u8fix: section("## U8 fix pass: the builder's addendum"),
  // Set 2: its builder's addendum, for the ruling on R56's bound under R73's real layout (relayed by main).
  u8fix2: section("## U8 fix pass, set 2: the builder's addendum"),
  // F1: the ruling on Windows names in R72 (R80), read in place; no builder's addendum is read with it, and the
  // precedence stays the U8 fix pass's.
  rulingF1: section("## Ruling: F1, Windows names in R72 (2026-12-10)"),
  // R1-FIX set 1: the ruling on R1's first attempt (R81-R84), read in place, and the builder's addendum (its "Which text
  // wins:" is the precedence from now on).
  askR1: section("## Ruling ask: R1's first attempt, row 2's key read and a live SSH check (2026-12-11)"),
  rulingR1: section("## Ruling: R1's first attempt, row 2's key read and PF15 (2026-12-11)"),
  r1fix: section("## R1-FIX set 1: the builder's addendum (2026-12-11)"),
  // R1-FIX set 3: the ruling on R1-FIX's review pass (R87), read in place, and the builder's set 3 addendum (its "Which
  // text wins:" is the precedence from now on).
  rulingReview: section("## Ruling: R1-FIX's review pass (2026-12-11)"),
  r1fix3: section("## R1-FIX set 3: the builder's addendum (2026-12-11)"),
  // R1-FIX2: the ruling on row 11, the one-try calls and the rehearsal (R88-R94), its words and its data block read in
  // place, and the builder's addendum (its "Which text wins:" is the precedence from now on).
  rulingFix2: section("## Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal (2026-12-22)"),
  r1fix2: section("## R1-FIX2: the builder's addendum (2026-12-22)"),
};

// The fourth pass's names for the remote commands' parts (its "How every remote call is sent" bullets).
const draftText = S.draft.lines.join("\n");
const EXPAND = {
  R1SH: draftText.match(/\*\*`R1SH`\*\* stands for `([^`]+)`/)[1],
  OUT: draftText.match(/\*\*`OUT`\*\* stands\s+for `([^`]+)`/)[1],
};
// npt_valid_ipv4's form, from the pinned npt-lib.sh (read in place; spikes/netcode-proof stays at d17acc97): its
// octet pattern, and the ranges it refuses after the pattern holds.
const LIB_PATH = join(REPO, "spikes", "netcode-proof", "ops", "sbin", "npt-lib.sh");
const LIB = readFileSync(LIB_PATH, "utf8");
const OCTET = LIB.match(/^readonly NPT_OCTET='([^']+)'$/m)[1];
const IPV4_FN = LIB.match(/^npt_valid_ipv4\(\) \{\n([\s\S]*?)\n\}$/m)[1];
assert.ok(IPV4_FN.includes('local re="^${NPT_OCTET}\\\\.${NPT_OCTET}\\\\.${NPT_OCTET}\\\\.${NPT_OCTET}\\$"'), "npt_valid_ipv4: four NPT_OCTETs joined by dots");
const IPV4 = {
  rule: "a plain IPv4 from vms.txt (npt-lib.sh's npt_valid_ipv4: the pattern, then its range refusals)",
  pattern: `^${OCTET}\\.${OCTET}\\.${OCTET}\\.${OCTET}$`,
  refuses: IPV4_FN.split("\n").map((l) => l.trim()).filter((l) => l.startsWith("((") && l.endsWith(" && return 1")),
  from: `${relative(REPO, LIB_PATH)}: NPT_OCTET and npt_valid_ipv4()`,
};
assert.equal(IPV4.refuses.length, 5, "npt_valid_ipv4's five range refusals");
const VALUES = {
  "<RS>": { ...IPV4, sample: "192.0.2.10" },
  "<LG>": { ...IPV4, sample: "198.51.100.20" },
  "<s>": { rule: "LG's boot as 10 digits", pattern: "^[0-9]{10}$", sample: "1797328800" },
  "<publine>": { rule: "RS's key line", pattern: draftText.match(/`<publine>` RS's key line, checked against\s+`([^`]+)`/)[1], sample: "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl npt-rs-to-lg" },
  "<hostline>": { rule: "LG's known_hosts line, \"checked the same way\" (the plan gives no pattern of its own: open)", pattern: null, sample: "198.51.100.20 ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl" },
};
assert.match(draftText, /`<RS>` and `<LG>` from vms\.txt, each checked as a plain IPv4 \(npt-lib\.sh's\s+`npt_valid_ipv4` form\); `<s>` LG's boot as 10 digits/);
assert.match(draftText, /`<hostline>` LG's `known_hosts` line, checked the same way\./);

// ---- U1.1: the run table, and C4's miss paths ----------------------------------------------------------------------
const RUN_COLS = ["id", "step", "command", "fg", "limit", "pass", "stop"];
const runRows = table(S.u11, "| # | Step | Exact fixed remote command |", 7).map((c) => Object.fromEntries(RUN_COLS.map((k, i) => [k, c[i]])));
const counts = S.u11.lines.join("\n").match(/\*\*Counts:\*\* (\d+) rows \(rows 0-25 plus ([^)]+)\), and (\d+) miss paths\./);
const extra = counts[2].split(/, | and /);
assert.deepEqual(runRows.map((r) => r.id).sort(), [...Array.from({ length: 26 }, (_, i) => String(i)), ...extra].sort(), "U1.1's row ids are its Counts line's");
// The Counts line says 35 rows, but its own list (rows 0-25 plus eight) and the table hold 34: a slip in its figure.
let COUNT_SLIP = runRows.length === Number(counts[1]) ? null
  : `U1.1's Counts line says ${counts[1]} rows; its own list (rows 0-25 plus ${extra.length}) and the table hold ${runRows.length}`;
assert.equal(runRows.length, 26 + extra.length);
// (Closed by point 10 of the U3m ruling: its count line, read from addendum 2 below, replaces U1.1's.)
const PATH_COLS = ["id", "at", "follows", "stop"];
const pathRows = table(S.u11, "| Path | At | What follows |", 4).map((c) => Object.fromEntries(PATH_COLS.map((k, i) => [k, c[i]])));
assert.deepEqual(pathRows.map((p) => p.id), ["M1", "M2", "M3"]);
assert.equal(pathRows.length, Number(counts[3]));

// ---- U3m's addendum: the marker reads, rows in U1.1's column form ----------------------------------------------------
const readRows = table(S.u3m, "| # | Step | Exact fixed remote command |", 7).map((c) => Object.fromEntries(RUN_COLS.map((k, i) => [k, c[i]])));
assert.deepEqual(readRows.map((r) => r.id), ["10r", "12r", "13r", "14r", "16r", "18r", "19r"], "the addendum's reads");
for (const r of readRows) assert.ok(!runRows.some((x) => x.id === r.id), `read ${r.id} is a new row`);
const READS_RULES = Object.fromEntries(["How every read works", "Could not read:", "A refused re-send"].map((h) => {
  const i = S.u3m.lines.findIndex((l) => l.startsWith(`- **${h}`) || l.startsWith(`**${h}`));
  assert.ok(i >= 0, `the addendum's ${h}`);
  return [h, i];
}));
const readsBullets = (() => {
  const a = READS_RULES["How every read works"] + 1;
  const b = S.u3m.lines.findIndex((l) => l.startsWith("| # |"));
  const items = [];
  for (const l of S.u3m.lines.slice(a, b)) {
    if (l.startsWith("- ")) items.push([l.slice(2)]);
    else if (/^ {2}\S/.test(l)) items.at(-1).push(l.trim());
  }
  return items.map((it) => it.join(" "));
})();
assert.equal(readsBullets.length, 7, "the addendum's seven bullets on how every read works");
const changesAt = S.u3m.lines.findIndex((l) => l.startsWith("**What the addendum changes in U1, cell by cell**"));
assert.ok(changesAt > 0, "the addendum's changed-cells list");
const U3M_CHANGES = S.u3m.lines.slice(changesAt).filter((l) => l.startsWith("- ")).map((l) => l.slice(2));
const U3M_BLOCKING = U3M_CHANGES.filter((c) => /^U3m-\d+ \(blocks: /.test(c)).map((c) => c.match(/^(U3m-\d+)/)[1]);

// ---- U3m's addendum 2: the ruled rows (the ruling "Ruling: U3m" R8-R20 applied), each winning by its row id ----------
const ruled = table(S.u3m2, "| # | Step | Exact fixed remote command |", 7).map((c) => Object.fromEntries(RUN_COLS.map((k, i) => [k, c[i]])));
assert.deepEqual(ruled.map((r) => r.id), ["5", "12", "14", "14s", "15", "16", "19", "19a", "20m", "21", "24", "10r", "12r", "13r", "14r", "16r", "18r", "19r"], "addendum 2's rows");
const ruledN = table(S.u3m2, "| Id | What it checks | Where it lives |", 3).map(([id, what, where]) => ({ id, what, where }));
assert.deepEqual(ruledN.map((n) => n.id), ["N13", "N15", "N21"], "addendum 2's N rows");
const u3m2Lines = S.u3m2.lines;
const u3m2Line = (head) => {
  const ls = u3m2Lines.filter((l) => l.startsWith(head));
  assert.equal(ls.length, 1, `addendum 2's line ${head}`);
  return ls[0].slice(head.length);
};
const RULED_RULES = (() => {
  const a = u3m2Lines.findIndex((l) => l.startsWith("**The reads' rules, as ruled**"));
  const out = [];
  for (const l of u3m2Lines.slice(a + 1)) {
    if (l.startsWith("- ")) out.push([l.slice(2)]);
    else if (/^ {2}- /.test(l)) out.at(-1).push(l.trim());
    else if (l.trim() === "") break;
  }
  return out.map((x) => x.join(" "));
})();
assert.equal(RULED_RULES.length, 5, "addendum 2's five read rules (point 1, R11, R12, R16, point 9)");
const RULED_COUNT = u3m2Line("**U1.1's count (point 10):** ");
const RULED_PATTERNS = Object.fromEntries(["<hostline>", "<publine>"].map((k) => {
  const m = u3m2Line(`- \`${k}\`: `).match(/^\`([^\`]+)\`, (.+)$/);
  return [k, { pattern: m[1], note: m[2] }];
}));
const RULED_U13 = u3m2Line("**U1.3's resume branch (R14):** the never-re-issue steps read ").replace(/\.$/, "");
const U3M2_CHANGES = u3m2Lines.slice(u3m2Lines.findIndex((l) => l.startsWith("**What addendum 2 changes, cell by cell**"))).filter((l) => l.startsWith("- ")).map((l) => l.slice(2));
// The clashes inside the ruling that addendum 2 leaves open for the ruling pass (no cell decides them).
const openAt = u3m2Lines.findIndex((l) => l.startsWith("**Open: "));
const U3M2_OPEN = openAt < 0 ? [] : u3m2Lines.slice(openAt + 1, u3m2Lines.findIndex((l, i) => i > openAt && l.startsWith("**What addendum 2 changes"))).filter((l) => /^\d+\. /.test(l));
// ---- U3m's addendum 3: the opens ruling (R21-R23) and the anchor, each row winning by its id over addendum 2 ----------
const ruled3 = table(S.u3m3, "| # | Step | Exact fixed remote command |", 7).map((c) => Object.fromEntries(RUN_COLS.map((k, i) => [k, c[i]])));
assert.deepEqual(ruled3.map((r) => r.id), ["14s", "19", "20m", "24", "12r", "13r", "14r", "16r", "18r", "19r"], "addendum 3's rows");
const ruled3Paths = table(S.u3m3, "| Path | At | What follows |", 4).map((c) => Object.fromEntries(PATH_COLS.map((k, i) => [k, c[i]])));
assert.deepEqual(ruled3Paths.map((r) => r.id), ["M1", "M2"]);
const ruled3Pf = table(S.u3m3, "| # | Step | Exact command or call |", 5).map((c) => Object.fromEntries(["id", "step", "command", "pass", "fail"].map((k, i) => [k, c[i]])));
assert.deepEqual(ruled3Pf.map((r) => r.id), ["PF14"]);
const u3m3Lines = S.u3m3.lines;
const RULED3_RULES = (() => {
  const a = u3m3Lines.findIndex((l) => l.startsWith("**The reads' rules, as ruled again**"));
  const out = [];
  for (const l of u3m3Lines.slice(a + 1)) {
    if (l.startsWith("- ")) out.push([l.slice(2)]);
    else if (/^ {2}- /.test(l)) out.at(-1).push(l.trim());
    else if (l.trim() === "") break;
  }
  return out.map((x) => x.join(" "));
})();
assert.equal(RULED3_RULES.length, 3, "addendum 3's R11, R16 and the table's rules");
const ANCHOR = u3m3Lines.find((l) => l.startsWith("**Context A's anchor** (the apply brief): ")).replace("**Context A's anchor** (the apply brief): ", "");
assert.ok(S.apply2.lines.map((l) => l.trim()).join(" ").includes(`its words): "${ANCHOR}"`), "the anchor is the apply brief's, word for word");
const U3M3_CHANGES = u3m3Lines.slice(u3m3Lines.findIndex((l) => l.startsWith("**What addendum 3 changes, cell by cell**"))).filter((l) => l.startsWith("- ")).map((l) => l.slice(2));
const opensLines = S.rulingOpens.lines;
const r21At = opensLines.findIndex((l) => l.startsWith("**R21's two commands, one line each as written**"));
assert.ok(r21At > 0 && opensLines[r21At + 1] === "\`\`\`text" && opensLines[r21At + 4] === "\`\`\`", "R21's block");
const B_R21 = opensLines.slice(r21At + 2, r21At + 4);
// The ruling's own blocks: each ruled string in addendum 2 equals one byte for byte (checked once the commands exist).
const rulingLines = S.rulingU3m.lines;
const RULING_BLOCKS = [];
for (let i = 0; i < rulingLines.length; i++) if (rulingLines[i] === "\`\`\`text") {
  const j = rulingLines.indexOf("\`\`\`", i + 1);
  RULING_BLOCKS.push(rulingLines.slice(i + 1, j));
  i = j;
}
assert.equal(RULING_BLOCKS.length, 6, "the ruling's six code blocks (R13, R14, R15, R17, R18, point 10's 13r)");
const [B_R13, B_R14, B_R15, B_R17, B_R18, B_13R] = RULING_BLOCKS;
const rulingText1 = rulingLines.map((l) => l.trim()).join(" ");
// N28's two patterns (point 10) replace the fourth pass's; <hostline>'s holds <LG>, which N28 checks first.
VALUES["<hostline>"] = { rule: "LG's known_hosts line (point 10 of the U3m ruling)", pattern: RULED_PATTERNS["<hostline>"].pattern, note: RULED_PATTERNS["<hostline>"].note, sample: VALUES["<hostline>"].sample };
VALUES["<publine>"] = { rule: "RS's key line (point 10 of the U3m ruling)", pattern: RULED_PATTERNS["<publine>"].pattern, note: RULED_PATTERNS["<publine>"].note, sample: VALUES["<publine>"].sample };
// U1.1's count (point 10): 34 step rows, 35 with 20m, the seven reads apart.
const cm = RULED_COUNT.match(/^Counts: (\d+) step rows \(rows 0-25 plus ([^)]+)\); with 20m, (\d+); the seven read rows \(10r-19r\) are counted apart$/);
assert.ok(cm, "the ruled count line");
assert.deepEqual([Number(cm[1]), cm[2].split(/, | and /), Number(cm[3])], [runRows.length, extra, runRows.length + 1], "the ruled count holds for U1.1's rows");
for (const [k, v] of Object.entries(RULED_PATTERNS)) assert.ok(rulingText1.includes(`- \`${k}\`: \`${v.pattern}\`, `), `${k}'s pattern is the ruling's`);

// ---- U1.3: the preflight table -------------------------------------------------------------------------------------
const PF_COLS = ["id", "step", "command", "pass", "fail"];
const pfRows = table(S.u13, "| # | Step | Exact command or call |", 5).map((c) => Object.fromEntries(PF_COLS.map((k, i) => [k, c[i]])));
assert.deepEqual(pfRows.map((r) => r.id), Array.from({ length: 15 }, (_, i) => `PF${i}`), "U1.3: PF0-PF14 in order");

// ---- U1.2: the N ids -----------------------------------------------------------------------------------------------
const nRows = table(S.u12, "| Id | What it checks | Where it lives |", 3).map(([id, what, where]) => ({ id, what, where }));
assert.deepEqual(nRows.map((n) => n.id), Array.from({ length: 31 }, (_, i) => `N${i + 1}`), "U1.2: N1-N31 (a blank line stands before N31)");
assert.match(S.u12.lines.join("\n"), /\n31 N ids\. /);

// ---- the ruling's changes, cell by cell ------------------------------------------------------------------------------
const rulingText = S.ruling.lines.map((l) => l.trim()).join(" ");
const R = (n) => join1(bullet(S.ruling, `R${n} (`));
/** A bullet split into its head and its sub-bullets (lines that start with "  - "), each joined into one line. */
function parts(ls) {
  const out = [[ls[0]]];
  for (const l of ls.slice(1)) (/^ {2}- /.test(l) ? out.push([l]) : out.at(-1).push(l));
  return out.map((p) => join1(p).replace(/^- /, ""));
}
const R4 = parts(bullet(S.ruling, "R4 ("));
const R4_SUMS = R4[0].replace(/^\*\*R4 \(C3 against C10: the checksums\)\.\*\* /, "");
const [, R4_RAW, R4_NEVER] = R4;
once(rulingText, R4_SUMS, "R4's first sentence");
assert.match(R4_RAW, /^The two never-sent tarballs, r1\.tar\.gz and trial\.tar\.gz, get their lines in RAW-SHA256SUMS: .* listed in SHA256SUMS\.$/);
assert.match(R4_NEVER, /^The container never runs `-c` on RAW-SHA256SUMS\. .* after a stop\.$/);
const R7 = R(7);
const R7_DELTA = R7.match(/(A 1b or 1c answer is a plan delta: [^.]+\.)/)[1];
const R7_DATA = R7.match(/(U1\.5's data covers only gates, texts and figures\.)/)[1];
const U2F1 = join1(bullet(S.ruling, "U2 fact 1"));
const U2F1_RULE = U2F1.match(/(No script check reads stderr text as a failure, in any `OUT\/run-\*\.out` or chain log\. Markers and exit codes decide \(rows 12, 14 and 16\)\.)/)[1];
const R5 = join1(bullet(S.ruling, "R5 ("));
const R3_ROW = R(3).match(/"(G4 \| [^"]+)"/)[1].split(" | ");
assert.equal(R3_ROW.length, 3, "R3's G4 row: three cells");

/** Each cell the ruling changes. `from` must occur once in U1's cell; `to` replaces it (null: kept, a question). */
const RULING = [
  { table: "run", row: "21", column: "pass", ruling: "R4", words: "the builder's, from R4's \"get their lines in RAW-SHA256SUMS\"",
    from: "and it is listed in SHA256SUMS `[C3]`", to: "and its line is in RAW-SHA256SUMS, which SHA256SUMS lists `[C3]` `[R4]`" },
  { table: "run", row: "24", column: "pass", ruling: "R4", words: "R4's, word for word",
    from: "and listing trial.tar.gz `[C3]` under a `raw/` path, with r1.tar.gz, both never sent. The container check is then `sha256sum -c --ignore-missing` plus a check that every listed file outside `raw/` is present (a C3-against-C10 misfit, named)",
    to: `\`[C3]\`. ${R4_SUMS} ${R4_RAW} ${R4_NEVER} (U1.1's \`--ignore-missing\` and presence check struck) \`[R4]\`` },
  { table: "N", row: "N13", column: "what", ruling: "R4", words: "the builder's, from R4",
    from: "and it is listed in SHA256SUMS (C3)", to: "and its line is in RAW-SHA256SUMS, which SHA256SUMS lists (C3, R4)" },
  { table: "N", row: "N21", column: "what", ruling: "R4", words: "R4's \"a plain `sha256sum -c SHA256SUMS` with no flag\"",
    from: "checked by `sha256sum -c` in the container", to: "checked by a plain `sha256sum -c SHA256SUMS`, with no flag, in the container (R4)" },
  { table: "PF", row: "PF14", column: "fail", ruling: "R4", words: "R4's \"a plain `sha256sum -c SHA256SUMS` with no flag\"",
    from: "where it is checked with `sha256sum -c`", to: "where it is checked with a plain `sha256sum -c SHA256SUMS`, with no flag (R4)" },
  { table: "d1", row: "results_selected.laptop_made", column: "value", ruling: "R4", words: "R4's \"That file is in the folder he drops\"",
    from: ["s14-redact.txt", "summary.txt", "the laptop ping lines", "SHA256SUMS"], to: ["s14-redact.txt", "summary.txt", "the laptop ping lines", "SHA256SUMS", "RAW-SHA256SUMS"] },
  { table: "run", row: "17b", column: "stop", ruling: "R5", words: "R5's \"LG at once when the screen says 'LG is free'\" and \"LG by L + 3 h 55 min\"",
    from: "the README's \"LG goes first, at once when he is back if the screen says 'LG is free'\" `[C1]`", to: "the README's \"LG at once when the screen says 'LG is free'\", and LG by L + 3 h 55 min `[R5]`" },
  { table: "run", row: "5", column: "pass", ruling: "R5", words: "kept as U1 has it: a question",
    from: "D printed beside his S + 4 h", to: null,
    question: "R5 takes 'by S + 4 h' out of the README, where RS's one time is S + 3 h 55 min. Row 5 prints D on the screen beside his S + 4 h; whether that screen line now reads S + 3 h 55 min, the ruling does not say." },
  ...["12", "14", "16"].map((row) => ({ table: "run", row, column: "pass", ruling: "U2 fact 1", words: "the ruling's, word for word",
    append: ` ${U2F1_RULE.replace(" (rows 12, 14 and 16).", " (U2 fact 1).")}` })),
  { table: "d1", row: "note", column: "text", ruling: "R7", words: "R7's, word for word",
    from: "A 1b or 1c answer replaces these values.", to: `${R7_DELTA} ${R7_DATA} (R7)` },
  { table: "rows", row: "G4", column: "entry", ruling: "R3", words: "R3's, word for word (kept: U1.4's own `where`)",
    from: { id: "G4", kind: "kept", where: "the run worktree as the frozen tree (row A4)", note: "its results-worktree half is dropped by his words but is on no T2 list" },
    to: { id: "G4", kind: "partial", kept: "the run worktree as the frozen tree (row A4)", dropped: R3_ROW[1], group: "T2 (iii)", why: R3_ROW[2] } },
  { table: "rows", row: "partials", column: "value", ruling: "R1", words: "R1's eight",
    from: ["A4", "A7", "B12", "B14", "H2", "T4", "W9"], to: ["A4", "A7", "B12", "B14", "G4", "H2", "T4", "W9"] },
  { table: "T2", row: "(iii) G4", column: "row", ruling: "R3", words: "R3's, word for word", from: null, to: R3_ROW.join(" | ") },
  { table: "T2", row: "(iii) W2, W12", column: "row", ruling: "R1", words: "R1's \"W2 and W12 are whole drops under D1 (a), in T2 (iv)\"",
    from: "W2 and W12 as T2 (iii) rows", to: "removed from (iii); both stand in (iv)'s row \"W2, W12, W13 (rest), T8\"" },
];
/** What the ruling names but leaves as U1 has it (the hand-back lists these too). */
const UNCHANGED = [
  { ruling: "U2 fact 2", cell: "run 19a command", why: "its find still names room-02.jsonl: the ruling says 'words only' (P2 (ii), T3, C3's tarball and the replay transcript), and a name that never exists is found by no find" },
  { ruling: "R6", cell: "run rows 2 and 5", why: "U1.1 already counts the 15 minutes from the script's start and re-checks at row 5; R6 rewrote rev 3's lines (:281-282, :308, :386) and T2 (v)'s S14 row, which the plan already carries marked [R6]" },
  { ruling: "R2", cell: "U1.2's third column", why: "not a cell: R2 says where the coverage test looks for each N id; rows.json's n_ids carry it" },
  { ruling: "R5", cell: "U1.1's clocks (E - 0:30, his L + 3:30 wins)", why: "R5's 'back by L + 3 h 30 min' agrees" },
];

function applyCell(tableName, rowsById, rule) {
  const row = rowsById.get(rule.row);
  assert.ok(row, `${tableName} has row ${rule.row}`);
  const cell = row[rule.column];
  if (rule.append) {
    assert.ok(!cell.includes(rule.append.trim()), `${rule.row}: the append is new`);
    row[rule.column] = cell + rule.append;
    return;
  }
  once(cell, rule.from, `${tableName} row ${rule.row}'s ${rule.column}`);
  if (rule.to !== null) row[rule.column] = cell.replace(rule.from, () => rule.to);
}
const U1 = { run: structuredClone(runRows), pf: structuredClone(pfRows), n: structuredClone(nRows) };
const RULED_IDS = new Set(ruled.map((r) => r.id));
const byId = (rows) => new Map(rows.map((r) => [r.id, r]));
const runById = byId(runRows), pfById = byId(pfRows), nById = byId(nRows);
for (const rule of RULING) {
  if (rule.table === "run") applyCell("run", runById, rule);
  if (rule.table === "PF") applyCell("PF", pfById, rule);
  if (rule.table === "N") applyCell("N", nById, rule);
}

// ---- "Ruling: U4a's four points" (R24-R30): its words, copied from its section, and the cells they change --------
/** A bullet at any indent, by the start of its trimmed text: its line and its deeper-indented lines (sub-bullets
 * included), each trimmed, joined by spaces. */
function deepBullet(sec, start) {
  const hits = sec.lines.map((l, i) => [l, i]).filter(([l]) => l.trimStart().startsWith(start));
  assert.equal(hits.length, 1, `${start} once in ${sec.lines[0].slice(0, 40)}`);
  const i = hits[0][1];
  const ind = sec.lines[i].match(/^ */)[0].length;
  const out = [sec.lines[i].trim()];
  for (let j = i + 1; j < sec.lines.length && sec.lines[j].trim() && sec.lines[j].match(/^ */)[0].length > ind; j++) out.push(sec.lines[j].trim());
  return out.join(" ");
}
const U4A = (() => {
  const s = S.rulingU4a;
  const r24 = deepBullet(s, "- **R24 (run 3 #2):**");
  const cmd = r24.match(/^- \*\*R24 \(run 3 #2\):\*\* `uptime -s` becomes `([^`]+)`, the same command as run 13 #1\./);
  assert.ok(cmd, "R24: its command");
  const pass3 = deepBullet(s, "- Row 3's pass cell reads:").match(/^- Row 3's pass cell reads: "(.+)"$/);
  assert.ok(pass3, "R24: row 3's pass cell");
  const r25 = deepBullet(s, "- **R25 (row 3, a restart):**").match(/^- \*\*R25 \(row 3, a restart\):\*\* "(.+?)" - Why: /);
  assert.ok(r25, "R25: its words");
  const x3 = r25[1].match(/ stops row 3 with `x3-reboot`: '(.+?)' Otherwise /);
  assert.ok(x3, "R25: x3-reboot's text");
  const r26 = deepBullet(s, "- **R26 (row 2's journal line):**").match(/carries the confirmed fingerprint in its detail: `(host key confirmed SHA256:<43 characters>)`\./);
  assert.ok(r26, "R26: the detail's form");
  const r27 = deepBullet(s, "- **R27 (row 7's pass cell, sshd half):**").match(/^- \*\*R27 \(row 7's pass cell, sshd half\):\*\* "(.+)"$/);
  assert.ok(r27, "R27: its words");
  const r28 = deepBullet(s, "- **R28 (row 7's pass cell, ruleset half):**").match(/^- \*\*R28 \(row 7's pass cell, ruleset half\):\*\* "(.+)"$/);
  assert.ok(r28, "R28: its words");
  const r30 = deepBullet(s, "- **R30 (the journal's name):**").match(/^- \*\*R30 \(the journal's name\):\*\* "(.+?)" - A new RS has a new host key/);
  assert.ok(r30, "R30: its words");
  // R29's block: the only ```text block of the section.
  const at = s.lines.findIndex((l) => l.trimStart().startsWith("- **R29 (data/rs-ruleset.txt"));
  const b = s.lines.indexOf("```text", at);
  const e = s.lines.indexOf("```", b + 1);
  assert.ok(at > 0 && b > at && e > b, "R29: its block");
  const ruleset = s.lines.slice(b + 1, e);
  assert.match(join1(s.lines.slice(at, b)), /Its 42 lines after normalization/);
  assert.equal(ruleset.length, 42, "R29: 42 lines");
  const r29 = join1(s.lines.slice(at, b)).match(/^- \*\*R29 \(data\/rs-ruleset\.txt, new; provenance in its first comment line, which the compare skips\):\*\* (this ruling's rendering from nftables [^ ]+), LG's address written `<LG>`\./);
  assert.ok(r29, "R29: its provenance words");
  return { cmd: cmd[1], pass3: pass3[1], r25: r25[1], x3: x3[1], r26: r26[1], r27: r27[1], r28: r28[1], r30: r30[1], ruleset, provenance: r29[1] };
})();
// The cells the ruling changes ("What the builder applies": rows 3 and 7, and N14), each asserted to occur once.
const RULED4 = [
  { table: "run", row: "3", column: "command", ruling: "R24", words: "R24's", from: "`uptime -s`", to: `\`${U4A.cmd}\`` },
  { table: "run", row: "3", column: "pass", ruling: "R24, R25", words: "R24's row 3 pass cell and R25's words, joined by the builder", from: "T0 read (N12) `[C1]`", to: `${U4A.pass3} (N12) \`[C1]\` \`[R24]\`. On a later start (R25): "${U4A.r25}"` },
  { table: "run", row: "7", column: "pass", ruling: "R27, R28", words: "R27's and R28's words", from: "`sshd -T`'s keys equal rs.yaml:76-96 plus `permitopen <LG>:22`; the ruleset's lines match fixed patterns.", to: `${U4A.r27} ${U4A.r28}` },
  { table: "N", row: "N14", column: "what", ruling: "R30", words: "the ruling's \"What the builder applies\" list: \"N14: the journal per machine pair, named by RS's key\"", append: "; the journal per machine pair, named by RS's key (R30)" },
];
for (const rule of RULED4) applyCell(rule.table, rule.table === "run" ? runById : nById, rule);

// ---- "Ruling: U4b1's points" (R31-R38): its words, copied from its section, and what they change -----------------
const U4B1 = (() => {
  const s = S.rulingU4b1;
  const r31 = deepBullet(s, "- **R31 (19r's `live` limit, in R23's table and `reads.limits`):**").match(/^- \*\*R31 \(19r's `live` limit, in R23's table and `reads\.limits`\):\*\* "(until D - 0:10)" becomes "(until D - 0:03)"\./);
  assert.ok(r31, "R31: its words");
  const r32 = deepBullet(s, "- **R32 (run 3 #2):**");
  const cmd = r32.match(/^- \*\*R32 \(run 3 #2\):\*\* `([^`]+)` \(R24\) becomes `([^`]+)`\. There is no double quote and no backslash \(N30\), and it stays one call\./);
  assert.ok(cmd && cmd[1] === U4A.cmd, "R32: its command, from R24's");
  const pass3 = r32.match(/ - Row 3's pass cell reads: "(.+)"$/);
  assert.ok(pass3, "R32: row 3's pass cell");
  const r33 = deepBullet(s, "- **R33 (the bound and its stop):**").match(/^- \*\*R33 \(the bound and its stop\):\*\* "(.+)"$/);
  assert.ok(r33, "R33: its words");
  const fast = r33[1].match(/ - F above 0: '(.+?)' - F below 0: /);
  const sub = r33[1].match(/ - F below 0: the same, with '(slow)' for '(fast)' and '(add <m> minutes to them)' for '(take <m> minutes off them)'\. - /);
  assert.ok(fast && sub, "R33: x3-clock's two forms");
  const once1 = (t, a, b) => { assert.equal(t.split(a).length, 2, `R33: '${a}' once`); return t.replace(a, b); };
  const slow = once1(once1(fast[1], ` ${sub[2]} `, ` ${sub[1]} `), sub[4], sub[3]);
  const r34 = deepBullet(s, "- **R34 (row 5, with F):**").match(/^- \*\*R34 \(row 5, with F\):\*\* "(.+?)" - So a confirmation made under a wrong clock is judged at its true time\.$/);
  assert.ok(r34, "R34: its words");
  const r35 = deepBullet(s, "- **R35 (his steps, the README, before 'create LG'):**").match(/^- \*\*R35 \(his steps, the README, before '(create LG)'\):\*\* "(.+?)" - About half a minute/);
  assert.ok(r35, "R35: its words");
  const r36 = deepBullet(s, "- **R36 (R23's rules, one line added):**").match(/^- \*\*R36 \(R23's rules, one line added\):\*\* "(For 18r, could-not-read at its limit prints `x18-cnr` and goes on to rows 19a-24; it is no stop\.)"$/);
  assert.ok(r36, "R36: its words");
  const r37 = deepBullet(s, "- **R37 (U1.2's N12, its 'What it checks' cell):**").match(/^- \*\*R37 \(U1\.2's N12, its 'What it checks' cell\):\*\* "(.+?)" The 'Where it lives' cell is unchanged\.$/);
  assert.ok(r37, "R37: its words");
  const r38 = deepBullet(s, "- **R38 (U8):**").match(/^- \*\*R38 \(U8\):\*\* N1's list adds `C:\\Windows\\System32\\(whoami\.exe)` and `C:\\Windows\\System32\\(PING\.EXE)`, with the expected signer Microsoft\./);
  assert.ok(r38, "R38: its two programs");
  return { from31: r31[1], to31: r31[2], cmd: cmd[2], pass3: pass3[1], r33: r33[1], fast: fast[1], slow, r34: r34[1], before35: r35[1], r35: r35[2], r36: r36[1], r37: r37[1], signed: [r38[1], r38[2]] };
})();
const ruled3ById = byId(ruled3);
// The cells the ruling changes ("What the builder applies (U4b2's first commit)"), each asserted to occur once.
const RULED5 = [
  { table: "run", row: "3", column: "command", ruling: "R32", words: "R32's", from: `\`${U4A.cmd}\``, to: `\`${U4B1.cmd}\`` },
  { table: "run", row: "3", column: "pass", ruling: "R32, R33", words: "R32's row 3 pass cell and R33's words, in R24's place, joined by the builder", from: `${U4A.pass3} (N12) \`[C1]\` \`[R24]\`.`, to: `${U4B1.pass3} (N12) \`[C1]\` \`[R24]\` \`[R32]\`. R33: "${U4B1.r33}"` },
  { table: "ruled", row: "5", column: "pass", ruling: "R34", words: "R34's, in the place of the 15 minutes' re-check (row 5 is addendum 2's)", from: "row 2's 15 minutes re-checked against T0 `[C1]`", to: `${U4B1.r34} \`[C1]\` \`[R34]\`` },
  { table: "N", row: "N12", column: "what", ruling: "R37", words: "R37's, the whole cell", from: nById.get("N12").what, to: U4B1.r37 },
  { table: "ruled3", row: "19", column: "limit", ruling: "R31", words: "R31's \"until D - 0:10\" becomes \"until D - 0:03\"", from: `19r's \`live\` ${U4B1.from31}`, to: `19r's \`live\` ${U4B1.to31}` },
  { table: "ruled3", row: "19r", column: "limit", ruling: "R31", words: "R31's", from: "polled until D - 0:10", to: "polled until D - 0:03" },
];
const ruledById = byId(ruled);
for (const rule of RULED5) applyCell(rule.table, { run: runById, N: nById, ruled: ruledById, ruled3: ruled3ById }[rule.table], rule);

// ---- "Ruling: U4b2's readings" (R39-R49) and "Ruling: R49's five minutes": their words, copied from their sections -
const U4B2 = (() => {
  const s = S.rulingU4b2;
  const r39 = deepBullet(s, "- **R39 (row 22's command cell):**").match(/^- \*\*R39 \(row 22's command cell\):\*\* `([^`]+)` becomes `([^`]+)`\. It is a laptop call, so no remote command changes\.$/);
  assert.ok(r39, "R39: its words");
  const r40 = deepBullet(s, "- **R40 (row 21's TRIAL cell, replacing R17's words):**").match(/^- \*\*R40 \(row 21's TRIAL cell, replacing R17's words\):\*\* "(.+)"$/);
  assert.ok(r40, "R40: its words");
  const r41 = deepBullet(s, "- **R41 (the short path's range, ").match(/^- \*\*R41 \(the short path's range, replacing R15's and R16's "([^"]+)"\):\*\* "(.+)"$/);
  assert.ok(r41, "R41: its words");
  const r41p = r41[2].match(/^((.+?), and the stops ((?:`x[0-9a-z-]+`, )*`x[0-9a-z-]+`))\. - (Each is followed by rows 20m-24 on what RS holds \(row 22 skipped: no s14\/\)\.) - (The stops whose state could not be read \(((?:`x[0-9a-z-]+`, )*`x[0-9a-z-]+`)\) are not, since RS does not answer\.)$/);
  assert.ok(r41p && r41p[2] === r41[1], "R41: the range it replaces, then the four stops, then its two lines");
  const ids = (t) => [...t.matchAll(/`(x[0-9a-z-]+)`/g)].map((m) => m[1]);
  const r42 = deepBullet(s, "- **R42 (row 25):**").match(/^- \*\*R42 \(row 25\):\*\* (Done writes `(done run 25)` to the pair's journal before its text), so the record shows the run finished\. The "(before the return time)" limit gets no check: /);
  assert.ok(r42, "R42: its words");
  const r43 = deepBullet(s, "- **R43 (T10 on every end; the main session's note):**").match(/^- \*\*R43 \(T10 on every end; the main session's note\):\*\* (the run's known_hosts file is deleted at every end of a start that has written it, in Complete-RunStop after the journal line as well as at row 25\.) /);
  assert.ok(r43, "R43: its words");
  const r44 = deepBullet(s, "- **R44 (row 20's stop, new text `x20-cnr`):**").match(/^- \*\*R44 \(row 20's stop, new text `(x20-cnr)`\):\*\* "(.+)"$/);
  assert.ok(r44, "R44: its words");
  const r44not = deepBullet(s, "- The short path does not follow it, since RS does not answer.");
  const r45 = deepBullet(s, "- **R45 (Invoke-RunMode's short-path catch):**").match(/^- \*\*R45 \(Invoke-RunMode's short-path catch\):\*\* "(.+)" Today only a row stop does\.$/);
  assert.ok(r45, "R45: its words");
  const r46 = deepBullet(s, "- **R46 (C9's source checks, three added to tests/):**").match(/^- \*\*R46 \(C9's source checks, three added to tests\/\):\*\* - (G7: .+?;) - (G8: .+?;) - (G11: .+?\.)$/);
  assert.ok(r46, "R46: its three checks");
  const g7 = deepBullet(s, "- **R46's G7 line reads instead**").match(/^- \*\*R46's G7 line reads instead\*\* \(a plain grep for `git` would hit the comments\): "(G7: .+)"$/);
  assert.ok(g7, "R46: G7's line as it reads instead");
  const r47 = deepBullet(s, "- **R47 (the run folder, replacing Get-RunPaths' fixed `results\\` and `raw\\`):**").match(/^- \*\*R47 \(the run folder, replacing Get-RunPaths' fixed `results\\` and `raw\\`\):\*\* "(The run folder is `\.gate\\npt-results-raw\\<k>\\`, where `<k>` is the pair's key from R30: .+?)" - (Get-RunPaths names only `\.gate\\npt-results-raw\\`\.) - (Row 24 lists only the pair's folder, .+)$/);
  assert.ok(r47, "R47: its words");
  const r48 = deepBullet(s, "- **R48 (the run's SSH config, both hosts, after `ConnectTimeout 10`):**").match(/^- \*\*R48 \(the run's SSH config, both hosts, after `(ConnectTimeout 10)`\):\*\* `([^`]+)` and `([^`]+)`\. .* - PF10's expected `ssh -G` keys add `([^`]+)` and `([^`]+)`\. - /);
  assert.ok(r48, "R48: its two lines and PF10's two keys");
  const r49 = deepBullet(s, "- **R49 (row 21's copies; a stop rule):**").match(/^- \*\*R49 \(row 21's copies; a stop rule\):\*\* "(.+)"$/);
  assert.ok(r49, "R49: its words");
  const five = join1(S.rulingR49.lines.slice(1)).match(/^Confirmed, Medium: (R49's 5 minutes are one budget for row 21 as a whole, counted from row 21's first failed copy\. A later failed copy is copied again every 30 s only while that budget lasts, and the first failure after it is spent stops the run with row 21's text\.) As written per copy, /);
  assert.ok(five, "R49's five minutes: its words");
  const r49n = r49[1].match(/ is copied again every (\d+) s for at most (\d+) minutes, /);
  assert.ok(r49n && five[1].startsWith(`R49's ${r49n[2]} minutes are one budget for row 21 as a whole, counted from row 21's first failed copy.`), "R49: its retry and its one budget");
  // The ruling's own list of cells (its "What the builder applies"): each one this generator changes.
  const applies = s.lines.slice(s.lines.findIndex((l) => l.startsWith("### What the builder applies (hand-back 3's first commit)")));
  const cellsAt = applies.findIndex((l) => l.startsWith("- **Cells:**"));
  const cellList = applies.slice(cellsAt + 1, applies.findIndex((l, i) => i > cellsAt && /^- \*\*/.test(l))).map((l) => l.trim().replace(/^- /, "").replace(/;$|\.$/, ""));
  assert.deepEqual(cellList, ["row 22's command (R39)", "row 21's TRIAL cell (R40)", "row 20's stop (R44)", "row 25 (R42)", "the short path's range (R41)"], "the ruling's cells");
  const precedence = join1(bullet(S.carry, "Which text wins:")).match(/^- \*\*Which text wins:\*\* (.+? then C1-C12)\.$/);
  assert.ok(precedence && precedence[1].startsWith("\"Ruling: hand-back 3 set 1's two readings\", \"Ruling: R49's five minutes\", \"Ruling: U4b2's readings\", \"Ruling: the saved outputs and row 23\", "), "the carry-over's precedence, the newest ruling first");
  // "Ruling: hand-back 3 set 1's two readings": R41's sub-bullet, and R40's last clause, as that ruling words them.
  const rr = S.rulingReadings.lines.map((l) => l.trim()).join(" ");
  const r41b = rr.match(/1\. \*\*x16-cnr and the short path: \(a\), kept as built; Low\*\* \(my R41 wording was the misfit\)\. R41's sub-bullet reads: "(The stops ((?:`x[0-9a-z-]+`(?:, | and ))+`x[0-9a-z-]+`) are not followed by the short path; `(x16-cnr)` is, as for every row 16 stop, .+?)" 2\. /);
  assert.ok(r41b, "the readings ruling: R41's sub-bullet");
  const r40c = rr.match(/2\. \*\*R40's "else row 14s's": \(a\); Low\.\*\* R40's last clause reads: "(When row 15b's lines are absent, the TRIAL files come from row 14s's lines, whether or not those hold a tarball line; a missing tarball line is named '(trial: could not be packed)' in summary\.txt, as R21 says, and is no stop\.)"\s*$/);
  assert.ok(r40c, "the readings ruling: R40's last clause");
  // R41's words as the readings ruling has them: its second sub-bullet replaced (x16-cnr is followed, as built).
  const notNow = ids(r41b[2]);
  assert.deepEqual([...notNow, r41b[3]].sort(), ids(r41p[6]).sort(), "the readings ruling names R41's four could-not-read stops, x16-cnr now followed");
  const words41 = r41[2].replace(` - ${r41p[5]}"`.slice(0, -1), ` - ${r41b[1]}`);
  assert.ok(words41 !== r41[2] && words41.endsWith(r41b[1]), "R41's sub-bullet replaced once");
  return {
    r39: { from: r39[1], to: r39[2] }, r40: r40[1], r40last: { words: r40c[1], name: r40c[2] },
    r41: { replaces: r41[1], words: words41, wordsAsRuled: r41[2], range: r41p[1], stops: ids(r41p[3]), followed: r41p[4], not: notNow, also: r41b[3], notLine: r41b[1], notLineAsRuled: r41p[5] },
    r42: { words: r42[1], line: r42[2], limit: r42[3] }, r43: r43[1], r44: { id: r44[1], text: r44[2], not: r44not.replace(/^- /, "") }, r45: r45[1],
    r46: { g7: g7[1], g8: r46[2].replace(/;$/, "."), g11: r46[3], g7First: r46[1].replace(/;$/, ".") }, r47: { words: r47[1], paths: r47[2], row24: r47[3] },
    r48: { after: r48[1], lines: [r48[2], r48[3]], pf10: [r48[4], r48[5]] }, r49: r49[1], r49n: { retry_s: Number(r49n[1]), budget_min: Number(r49n[2]) }, five: five[1], precedence: precedence[1],
  };
})();
assert.deepEqual(U4B2.r41.stops, ["x16-limit", "x18-limit", "x19", "x19a"], "R41: its four stops");
// The cells the ruling changes ("What the builder applies (hand-back 3's first commit)"), each asserted to occur once.
const RULED6 = [
  { table: "run", row: "22", column: "command", ruling: "R39", words: "R39's", from: U4B2.r39.from, to: U4B2.r39.to },
  { table: "ruled", row: "21", column: "command", ruling: "R40", words: "R40's, replacing R17's words (row 21 is addendum 2's)", from: "`TRIAL-presence.txt` and `TRIAL-exit.txt` from `OUT/r1/probe/` where present there, else from `OUT/trial/`", to: `${U4B2.r40.replace(/\.$/, "")} \`[R40]\`` },
  { table: "ruled", row: "21", column: "command", ruling: "R40", words: "R40's last clause, as \"Ruling: hand-back 3 set 1's two readings\" words it", from: "never taken from elsewhere `[R40]`", to: `never taken from elsewhere. ${U4B2.r40last.words.replace(/\.$/, "")} \`[R40]\`` },
  { table: "ruled", row: "21", column: "command", ruling: "R41", words: "R41's range, in R15's place", from: `(M1, M2, and ${U4B2.r41.replaces})`, to: `(M1, M2, and ${U4B2.r41.range} \`[R41]\`)` },
  { table: "ruled3", row: "20m", column: "step", ruling: "R41", words: "R41's range, in R15's place (row 20m is addendum 3's)", from: `(M1, M2, and ${U4B2.r41.replaces})`, to: `(M1, M2, and ${U4B2.r41.range} \`[R41]\`)` },
  { table: "run", row: "20", column: "stop", ruling: "R44", words: "R44's text, new (its id `x20-cnr`)", from: "(no stop)", to: `"${U4B2.r44.text}" \`[R44]\`` },
  { table: "run", row: "25", column: "pass", ruling: "R42", words: "R42's, appended", append: `; ${U4B2.r42.words} (R42)` },
  { table: "PF", row: "PF10", column: "pass", ruling: "R48", words: "R48's \"PF10's expected `ssh -G` keys add\" its two", from: "`batchmode yes`, `connecttimeout 10`.", to: `\`batchmode yes\`, \`connecttimeout 10\`, ${U4B2.r48.pf10.map((k) => `\`${k}\``).join(", ")} (R48).` },
];
for (const rule of RULED6) applyCell(rule.table, { run: runById, PF: pfById, ruled: ruledById, ruled3: ruled3ById }[rule.table], rule);

// ---- U5: its brief's precedence and "Ruling: U5's five points" (R50-R54), copied from their sections -----------------
// No cell of U1.3's table changes: R53's call, R52's text and R54's lines go to the preflight embed (PRE_DATA below),
// and the commands.json list ruling_u5_changes names each.
const U5 = (() => {
  const prec = join1(bullet(S.u5, "Which text wins:")).match(/^- \*\*Which text wins:\*\* (.+? then C1-C12)\.$/);
  assert.ok(prec && prec[1] === `"Ruling: U5's five points", ${U4B2.precedence}`, "U5's precedence: its ruling first, then the carry-over's, in its order");
  assert.equal(join1(bullet(S.u5, "The generator's precedence")), "- **The generator's precedence** comes from the bullet above from U5 on.", "U5: the generator takes its precedence from the brief's bullet");
  const s = S.rulingU5;
  const r50 = deepBullet(s, "- **R50 (C10's list, as PF12 reads it today):**").match(/^- \*\*R50 \(C10's list, as PF12 reads it today\):\*\* "PF12 reaches, each with its expected end: - (.+)"$/);
  assert.ok(r50, "R50: its list");
  const items = r50[1].split(/; - /).map((x) => x.replace(/\.$/, ""));
  assert.deepEqual(items.map((x) => x.split(/[:,]/)[0]), ["every printed stop text in the data's run rows", "Done on the normal path", "the short path's end after M1", "M3", "R49's budget both ways", "T4's three states", "N14's lock refusing a second start while one runs"], "R50: its seven items");
  const r51 = deepBullet(s, "- **R51:**").match(/^- \*\*R51:\*\* "(Preflight writes only under `\.gate\\(npt-replay)\\<start id>\\`, a new folder for each preflight start\. .+ PF10's `-F` names that folder's own config\.)"$/);
  assert.ok(r51, "R51: its words and the folder's name");
  const r52 = deepBullet(s, "- **R52:**").match(/^- \*\*R52:\*\* "In preflight, an error no step handles prints `(x-preflight-unexpected)`: '(.+?)' Then '(Last step: PF<n>)' \(or the replay's row id, as '(PF12, row <id>)'\)\. (The error's first line goes to his console only, never into a file\. x-unexpected never prints in preflight\.)"$/);
  assert.ok(r52, "R52: its text and its last-step line");
  const r53 = deepBullet(s, "- **R53:**").match(/^- \*\*R53:\*\* "PF8 adds one call: `(ssh\.exe -F <the replay folder's empty file (ssh_config_empty)> (-o NoSuchOption=1 -G npt-check))`, through Invoke-Native under `\$ErrorActionPreference = 'Stop'`\. - (It passes when the wrapper returns status (\d+) with no terminating error, and ssh's message is not among the returned lines\.) - A failure prints PF8's text\. - The empty `-F` file keeps his own `~\\\.ssh\\config` out, as every call of the script does\. - (Test-DecideWalk is PF12's first step, with PF12's text\.)"$/);
  assert.ok(r53, "R53: its call, its pass rule and Test-DecideWalk's place");
  const r54 = deepBullet(s, "- **R54:**").match(/^- \*\*R54:\*\* "((?:PF\d+ \([^()]+\)(?:, | and ))+PF\d+ \([^()]+\)) each stop preflight at once with their text: every later step runs those programs and files under that environment\. - Every other step runs, and each failure prints its text\. - A step whose input an earlier failure took away prints '(Not run: <PF id>, because <PF id> failed\.)' and counts as a failure\. - (The SAMPLE \(PF14\) is made only when (PF1-PF5 and PF7) passed and the walk ran to its end\. Its summary\.txt carries every step's verdict line\.) - The last line is either '(Preflight passed\. Drop this file into the chat: <path> \(SHA-256 <hex>\)\.)' or '(Preflight found <n> failure\(s\), each named above\. No machine was touched\. Type them into the chat, and drop this file if one was made: <path>\.)' - Preflight passes only with none\."$/);
  assert.ok(r54, "R54: the steps that stop at once, the not-run line, the SAMPLE's rule and the two closing lines");
  const stopAtOnce = [...r54[1].matchAll(/(PF\d+) \(/g)].map((m) => m[1]);
  assert.deepEqual(stopAtOnce, ["PF1", "PF2", "PF3", "PF4", "PF7"], "R54: PF1, PF2, PF3, PF4 and PF7 stop at once");
  assert.equal(r54[4], "PF1-PF5 and PF7", "R54: the SAMPLE's preconditions");
  return {
    precedence: prec[1], r50: items, r51: { words: r51[1], folder: r51[2] },
    r52: { id: r52[1], text: r52[2], last: r52[3], lastReplay: r52[4], console: r52[5] },
    r53: { call: r53[1], file: r53[2], args: r53[3].split(" "), pass: r53[4], status: Number(r53[5]), decideWalk: r53[6] },
    r54: { stopAtOnce, notRun: r54[2], sample: r54[3], sampleNeeds: ["PF1", "PF2", "PF3", "PF4", "PF5", "PF7"], passed: r54[5], failed: r54[6] },
  };
})();

// ---- The README unit: its brief's precedence and "Ruling: U5's readings" (R55-R61), copied from their sections -------
// R55's file and R56's numbers go to the run and preflight embeds (RUN_DATA.results.rs_lines, PRE_DATA.pf3_length),
// R57's text to preflight.embed, R58's and R59's words to rows.json's readme (his README, set 2), R60's and R61's
// words to the commands.json list ruling_u5r_changes (the script's fault reasons and the checker hold no text of theirs).
const U5R = (() => {
  const prec = join1(bullet(S.readme, "Which text wins:")).match(/^- \*\*Which text wins:\*\* (.+? then C1-C12)\.$/);
  assert.ok(prec && prec[1] === `"Ruling: U5's readings", ${U5.precedence}`, "the README unit's precedence: its ruling first, then U5's, in its order");
  assert.equal(join1(bullet(S.readme, "The generator's precedence")), "- **The generator's precedence** comes from the bullet above from now on.", "the README unit: the generator takes its precedence from the brief's bullet");
  const s = S.rulingU5r;
  const r55 = deepBullet(s, "- **R55:**").match(/^- \*\*R55:\*\* "(Row 24 writes `(RS-LINES)` into the results folder: the lines RS printed for (trial\.tar\.gz) \(row 15b's, or row 14s's\) and (bringup\.tar\.gz) \(row 20m's\), as printed, one per line; SHA256SUMS lists it\. The container compares raw\/trial\.tar\.gz's and raw\/bringup\.tar\.gz's RAW-SHA256SUMS lines with RS-LINES' hashes for the same names, and raw\/r1\.tar\.gz's with collect\/tarball\.sha256\. A tarball with no RS line is named '(not compared: no RS line)', as summary\.txt names it\.)"$/);
  assert.ok(r55, "R55: its words, the file's name, its two tarballs and the not-compared name");
  const r55f = join1(bullet(S.readme, "R55's file:")).match(/^- \*\*R55's file:\*\* (row 24 writes RS-LINES after row 23's redaction, so it holds only lines of the exact form \(64 hex digits, two spaces, `(trial\.tar\.gz)` or `(bringup\.tar\.gz)`\), checked before it is written\.)$/);
  assert.ok(r55f && r55f[2] === r55[3] && r55f[3] === r55[4], "the brief's R55's file: the line's form, the same two tarballs");
  const r56 = deepBullet(s, "- **R56:**").match(/^- \*\*R56:\*\* "(PF3 first checks the length: the clone's full path, plus (\d+), plus L, plus (\d+), is at most (\d+) characters\. - L is the longest path below the clone that the script writes or reads, computed from the data at build time\. The replay's longest is (\d+) below `\.gate\\`\. - \3 allows for RS's own file names, which were never measured\. - A failure stops at once, as PF3 does: '(The clone's folder path is <n> characters long; the run needs it at most <m>\. Tell me; no machine was touched\.)' - The same bound covers the run day's folder, since both live below the same clone\.)"$/);
  assert.ok(r56, "R56: its words, its numbers and its text");
  const r57 = deepBullet(s, "- **R57:**").match(/^- \*\*R57:\*\* "(In preflight, N14's lock already held stops with: '(.+)')"$/);
  assert.ok(r57 && r57[2].endsWith("No machine was touched."), "R57: its text");
  assert.equal(deepBullet(s, "- whoami unreadable"), "- whoami unreadable stays x-preflight-unexpected.", "Q10: whoami unreadable stays R52's");
  const r58 = deepBullet(s, "- **R58 (the README, beside the preflight step):**").match(/^- \*\*R58 \(the README, beside the preflight step\):\*\* "(If the window shows red text and no line that starts with PF: if it says '(This PowerShell is not Windows PowerShell 5\.1)', close it, .+ type '(Preflight: red text before PF1)' into this chat and wait for one line from me\.)"$/);
  assert.ok(r58, "R58: its README words, the refusal's start it names and what he types");
  const r59 = deepBullet(s, "- **R59:**").match(/^- \*\*R59:\*\* (N3's top-level refusal keeps its own text, which the README quotes\.)$/);
  assert.ok(r59, "R59: its words");
  const r60 = deepBullet(s, "- **R60:**").match(/^- \*\*R60:\*\* "(In SAMPLE-branches\.txt and every file the SAMPLE or the results hold, a fault's reason names what differs \(the branch, the row id, the expected and actual exit status or text id, a line number\), never a screen line's or a file's text\.)"$/);
  assert.ok(r60, "R60: its words");
  const r61 = deepBullet(s, "- **R61 (tools/check-results.mjs, both modes):**").match(/^- \*\*R61 \(tools\/check-results\.mjs, both modes\):\*\* "(The checker refuses an archive any of whose text files holds a Windows drive path \(a letter, a colon, a backslash\) or the text `(\\Users\\)`, and names the file and line number\.)"$/);
  assert.ok(r61, "R61: its words and the text it names");
  assert.equal(deepBullet(s, "- A test plants each"), "- A test plants each in a SAMPLE and sees it refused.", "R61: its test");
  const r61r = join1(bullet(S.readme, "R61's rule:"));
  assert.ok(r61r.startsWith("- **R61's rule:** \"a letter, a colon, a backslash\" also matches JSON-escaped text such as `error:\\n`. Run the rule over U2's recorded outputs, every walk's results file, the frozen cloud-init files and row 7's fixtures"), "the brief's R61's rule: where it is run before it ships");
  return {
    precedence: prec[1],
    r55: { words: r55[1], file: r55[2], names: [r55[3], r55[4]], notCompared: r55[5], form: r55f[1] },
    r56: { words: r56[1], sep: Number(r56[2]), rsNames: Number(r56[3]), limit: Number(r56[4]), replay: Number(r56[5]), text: r56[6] },
    r57: { words: r57[1], text: r57[2] },
    r58: { words: r58[1], refusal: r58[2], types: r58[3] },
    r59: r59[1], r60: r60[1], r61: { words: r61[1], users: r61[2], rule: r61r.replace(/^- \*\*R61's rule:\*\* /, "") },
  };
})();
assert.deepEqual([U5R.r56.sep, U5R.r56.rsNames, U5R.r56.limit], [1, 40, 259], "R56: plus 1, plus 40, at most 259 (its replay figure is replaced by the computed L: R56's bound, set 2's addendum)");
// U8's fix pass, set 2a: the ruling on R56's bound under R73's real layout (set 2's addendum, word for word): L is
// computed from the replay data at build time, and m = 259 - 1 - 40 - L from it, never a fixed number; the 40 stays.
const R56B = (() => {
  const m = join1(bullet(S.u8fix2, "R56's bound (")).match(/^- \*\*R56's bound \(the advisor agent's ruling, \(a\), Low, relayed by main, 2026-12-09\):\*\* "(R56 under R73's real layout: L is the longest path below the clone that the replay data names, computed by gen-data at build time; today it is (\d+), so PF3's m is (\d+) \((\d+) - (\d+) - (\d+) - \2\)\. R56's '128 below \.gate\\' is replaced by that computed value\. gen-data and tests\/preflight\.test\.mjs assert m = (\d+) - (\d+) - (\d+) - L from the computed L, never a fixed number; the 40 stays\.)"$/);
  assert.ok(m, "R56's bound: the ruling's words");
  const formula = [Number(m[7]), Number(m[8]), Number(m[9])];
  assert.deepEqual([Number(m[4]), Number(m[5]), Number(m[6])], formula, "R56's bound: its example and its formula are one");
  assert.deepEqual(formula, [U5R.r56.limit, U5R.r56.sep, U5R.r56.rsNames], "R56's bound: m = 259 - 1 - 40 - L, R56's own three numbers (the 40 stays)");
  return { words: m[1], formula, today: { L: Number(m[2]), m: Number(m[3]) } };
})();

// ---- The README unit, set 2: "Ruling: the script's fetch", R58's and R59's words, and the raw links' form ------------
// rows.json's readme, which the README's tests read: the fetch ruling's two commands and its one README line; the raw
// link's form from the frozen R1.md:18 (the brief: "never from memory"), at READY's commit for the script and at the
// frozen commit for the cloud-config files (the plan's Sources line: the commit the run copy is pinned at); R58's words
// beside the preflight step; R59 (N3's refusal keeps its text, which the README quotes from r1-run.ps1 itself).
const README_DATA = (() => {
  const t = join1(S.fetch.lines.slice(1)).trim();
  const m = t.match(/^\(a\), Low\. The README gives his two commands, in plain Windows PowerShell: `([^`]+)`, then `([^`]+)`\. PF0's Get-FileHash against READY's SHA-256 follows, and nothing changes in the script\. One README line covers the untracked folder: "(.+)"$/);
  assert.ok(m, "the fetch ruling: its two commands and its README line");
  const folder = m[1].match(/^Microsoft\.PowerShell\.Management\\New-Item -ItemType Directory -Force -Path '([^']+)'$/);
  assert.ok(folder, "the fetch ruling: New-Item makes the folder");
  assert.equal(m[2], "C:\\Windows\\System32\\curl.exe -fsSL -o '<that folder>\\r1-run.ps1' '<raw link at READY's commit>'", "the fetch ruling: curl by its full path into that folder");
  const at = lineOf("Sources: the frozen run copy at ");
  readLines("Sources: the frozen run copy at (the plan's header line)", [L[at]]);
  const frozen = L[at].match(/^Sources: the frozen run copy at ([0-9a-f]{40}) /)[1];
  const r1md = readFileSync(join(REPO, "spikes", "netcode-proof", "ops", "runs", "R1.md"), "utf8").split("\n");
  const form = r1md[17].match(/^`((https:\/\/raw\.githubusercontent\.com\/[A-Za-z0-9-]+\/Shamble-Frontlines\/)<X>\/(spikes\/netcode-proof\/ops\/cloud-init\/)rs\.yaml)`$/);
  assert.ok(form, "R1.md:18: the raw link's form");
  return {
    fetch: { commands: [m[1], m[2]], folder: folder[1], line: m[3], ruling: "the script's fetch" },
    raw: { form: form[1], from: "spikes/netcode-proof/ops/runs/R1.md:18", script: `${form[2]}<commit>/spikes/netcode-proof-run/r1-run.ps1`, frozen, cloud: ["lg.yaml", "rs.yaml"].map((f) => `${form[2]}${frozen}/${form[3]}${f}`) },
    r58: { words: U5R.r58.words, ruling: "R58" },
    r59: { words: U5R.r59, ruling: "R59", text: "r1-run.ps1's top-level throw after its `# N3:` comment, kept as built" },
  };
})();

// ---- U8's fix pass, set 1: the builder's addendum's precedence and "Ruling: U8's two reviews" Q1 (R62-R65) --------------
// R62's command goes into rows 6 and 9's command cells (run 6 #1, run 9 #5), and R63's and R64's words into their pass
// cells; R64's heading goes to the run embed (run.userdata), R65's words to the commands.json list ruling_u8_changes
// (the replay's replies are run-rows' own walks, tests/walks.mjs).
const U8 = (() => {
  const prec = join1(bullet(S.u8fix, "Which text wins:")).match(/^- \*\*Which text wins:\*\* (.+? then C1-C12)\.$/);
  assert.ok(prec && prec[1] === `"Ruling: U8's two reviews", ${U5R.precedence}`, "the U8 fix pass's precedence: the ruling first, then the README unit's, in its order");
  assert.equal(join1(bullet(S.u8fix, "The generator's precedence")), "- **The generator's precedence** comes from the bullet above from now on.", "the U8 fix pass: the generator takes its precedence from the addendum's bullet");
  const s = S.rulingU8;
  const at = s.lines.findIndex((l) => l.startsWith("- **R62 (run 6 #1 and run 9 #5),** one line each as written:"));
  assert.ok(at > 0 && s.lines[at + 1] === "```text" && s.lines[at + 3] === "```", "R62: its one-line block");
  const r62 = s.lines[at + 2];
  assert.equal(r62, "set -o pipefail; sudo -n /usr/local/sbin/npt-userdata | base64 -w 0", "R62: the command, as the ruling writes it");
  const r62n30 = deepBullet(s, "- No temp file, no double quote");
  assert.equal(r62n30, "- No temp file, no double quote, no backslash (N30).", "R62: N30 holds");
  const r63 = join1(bullet(s, "R63 (")).match(/^- \*\*R63 \(rows 6 and 9's laptop side\):\*\* "(The one output line is decoded by `\[System\.Convert\]::FromBase64String`, then by `\[System\.Text\.UTF8Encoding\]::new\(\$false, \$true\)`, which throws on any invalid byte\. Only then is it normalized and hashed as today\. A line that does not decode is a mismatch\.)"$/);
  assert.ok(r63, "R63: its words");
  const r64 = join1(bullet(s, "R64 (")).match(/^- \*\*R64 \(N27's save on a stop, Q1 \(b\)\):\*\* "(The decoded text when it decodes; else the base64 line as received, headed '(--- not valid base64 or UTF-8)'\.)" (`run 6 #2` and `run 9 #6` are unchanged\.)$/);
  assert.ok(r64, "R64: its words and its heading");
  const r65 = join1(bullet(s, "R65 (")).match(/^- \*\*R65 \(the replay, Q1 \(c\)\):\*\* "(The replay's replies for run 6 #1 and run 9 #5 are base64 of the frozen rs\.yaml's and lg\.yaml's own bytes, `§` included, so his preflight's walk proves the decode on his own 5\.1\.)" (No preflight step is added\.)$/);
  assert.ok(r65, "R65: its words");
  assert.equal(deepBullet(s, "- [Console]::OutputEncoding stays"), "- [Console]::OutputEncoding stays untouched, as the ask says.", "Q1: OutputEncoding untouched");
  return { precedence: prec[1], r62, r63: r63[1], r64: { words: r64[1], heading: r64[2], unchanged: r64[3] }, r65: { words: r65[1], added: r65[2] } };
})();
// The cells R62-R64 change, each asserted to occur once.
const RULED7 = [
  { table: "run", row: "6", column: "command", ruling: "R62", words: "R62's, run 6 #1", from: "`sudo -n /usr/local/sbin/npt-userdata`, then", to: `\`${U8.r62}\`, then` },
  { table: "run", row: "9", column: "command", ruling: "R62", words: "R62's, run 9 #5", from: "`sudo -n /usr/local/sbin/npt-userdata`; ", to: `\`${U8.r62}\`; ` },
  { table: "run", row: "6", column: "pass", ruling: "R63, R64", words: "R63's and R64's words, appended", append: `; R63: "${U8.r63}" R64: "${U8.r64.words}" \`[R63]\` \`[R64]\`` },
  { table: "run", row: "9", column: "pass", ruling: "R63, R64", words: "R63's and R64's words, appended", append: `; R63: "${U8.r63}" R64: "${U8.r64.words}" \`[R63]\` \`[R64]\`` },
];
for (const rule of RULED7) applyCell(rule.table, runById, rule);

// ---- U8's fix pass, set 1b: "Ruling: U8's two reviews" Q2 (R66, the file set, R67) ----------------------------------
// R66's rows and results line, and the file set, go to the run embed (run.early); R67's five texts replace rows 4, 6,
// 7 and 9's stop cells (row 9's two whole, its "Both end" gone), and so reach run.rows.
const U8Q2 = (() => {
  const s = S.rulingU8;
  const r66 = deepBullet(s, "- **R66 (the early path):**").match(/^- \*\*R66 \(the early path\):\*\* "(A stop at row (4), (6), (7) or (9) first prints its own text\. Then rows 23 and 24 run on the pair's results folder as it stands, with no RS call: rows 20m to 22 do not run\. RAW-SHA256SUMS and RS-LINES are written empty\. Then comes '(Your results file: <path> \(SHA-256 <hex>\)\.)'\. If row 23 or 24 stops, its own text follows instead\.)"$/);
  assert.ok(r66, "R66: its words, its four rows and its results line");
  const set = deepBullet(s, "- **The file set, for each stop (Q2 (a)):**").match(/^- \*\*The file set, for each stop \(Q2 \(a\)\):\*\* - always (summary\.txt), (RAW-SHA256SUMS) \(empty\), (RS-LINES) \(empty\) and (SHA256SUMS); - plus the row's saved output: (rs-steps\.log) \(row 4\), (rs-userdata\.txt) \(row 6\), (rs-peers\.txt) \(row 7\), (lg-checks\.txt) \((row 9's second case)\); - (plus whatever an earlier start of the same pair left in that folder, as R47 keeps it\.)$/);
  assert.ok(set, "Q2 (a): the file set");
  const r67 = (head) => {
    const m = deepBullet(s, `- ${head}:`).match(new RegExp(`^- ${head.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}: "([^"]+)"$`));
    assert.ok(m, `R67: ${head}'s text`);
    assert.ok(m[1].endsWith(" Delete LG, then RS, then send the results file."), `R67: ${head} ends with its send`);
    return m[1];
  };
  assert.ok(deepBullet(s, "- **R67 (the stop texts, Q2 (c)), each replacing the row's text:**").startsWith("- **R67 (the stop texts, Q2 (c)), each replacing the row's text:** - row 4: "), "R67: its list");
  const q2b = join1(bullet(s, "How Q2 meets Q4 (Q2 (b)):")).match(/^- \*\*How Q2 meets Q4 \(Q2 \(b\)\):\*\* (the checker's JavaScript parse accepts a RAW-SHA256SUMS and an RS-LINES of zero lines\. Its expected list in results mode accepts each early file set above\. There is one checker test per stop, and one with an earlier start's file present\.)$/);
  assert.ok(q2b, "Q2 (b): its words");
  const q2d = join1(bullet(s, "His README words (Q2 (d)):")).match(/^- \*\*His README words \(Q2 \(d\)\):\*\* (none new\. Step 13's "If the screen printed a line that starts with 'Your results file:', send that file too" already covers it\.)$/);
  assert.ok(q2d, "Q2 (d): no new README words");
  return {
    r66: { words: r66[1], rows: [r66[2], r66[3], r66[4], r66[5]], results: r66[6] },
    set: { always: [set[1], set[2], set[3], set[4]], saved: { 4: set[5], 6: set[6], 7: set[7], 9: set[8] }, when: { 9: set[9] }, earlier: set[10] },
    r67: { 4: r67("row 4"), 6: r67("row 6"), 7: r67("row 7"), "9a": r67("row 9, first"), "9b": r67("row 9, second") },
    q2b: q2b[1], q2d: q2d[1],
  };
})();
const RULED8 = [
  { table: "run", row: "4", column: "stop", ruling: "R67", words: "R67's row 4, replacing the row's text", from: "\"RS's build failed, or was not done 45 minutes after RS started. Its last lines are in the results. Delete LG, then RS.\"", to: `"${U8Q2.r67[4]}" \`[R67]\`` },
  { table: "run", row: "6", column: "stop", ruling: "R67", words: "R67's row 6, replacing the row's text", from: "\"RS was not built from the pinned cloud config or code. Its full output is in the results. Delete LG, then RS.\"", to: `"${U8Q2.r67[6]}" \`[R67]\`` },
  { table: "run", row: "7", column: "stop", ruling: "R67", words: "R67's row 7, replacing the row's text", from: "\"RS's SSH or firewall settings are not as built. The full output is in the results. Delete LG, then RS.\"", to: `"${U8Q2.r67[7]}" \`[R67]\`` },
  { table: "run", row: "9", column: "stop", ruling: "R67", words: "R67's row 9, first and second, replacing the row's two texts and their \"Both end\"", from: "\"LG's build failed, or was not done 45 minutes after RS started.\" / \"LG is not the machine the plan built; its full output is in the results.\" Both end \"Delete LG, then RS.\"", to: `"${U8Q2.r67["9a"]}" / "${U8Q2.r67["9b"]}" \`[R67]\`` },
];
for (const rule of RULED8) applyCell(rule.table, runById, rule);

// ---- U8's fix pass, set 2a: "Ruling: U8's two reviews" Q5 (R72-R74, Q5 (c), (d) and (f)) ------------------------------
// R72's names and summary line go to the run embed (run.names); R73's remote form and R74's budget words to run.copies;
// R73's words replace row 21's `scp -r` words (row 21 is addendum 2's) and R72's are appended to its pass cell; Q5 (c),
// (d) and (f) go to the commands.json list ruling_u8_changes (Q5 (f)'s fixture is run-rows' own walks).
const U8Q5 = (() => {
  const s = S.rulingU8;
  const r72 = deepBullet(s, "- **R72 (row 21's names, before any local path is built):**").match(/^- \*\*R72 \(row 21's names, before any local path is built\):\*\* "(Each row 20 line's name is accepted only if it is one of `(probe\/presence\.txt)`, `(ds-selftest\/ws_split\.txt)` and `(bringup\/facts\.txt)`, or matches `([^`]+)`\. No part of it may be `(\.)` or `(\.\.)`, and it holds no `([^`]+)` \(SEC-U8-4, taken: his address can then never become a file name\)\. - (A line whose name fails is not copied, and is taken out of the RS lines that row 24 checks\.) - summary\.txt names it '(row 21: RS's line <n> named a file outside the expected form; not copied)', by its number and never by its text, and the run goes on\.)" - The pattern admits every legitimate name: (collect's .+; and s14's .+ and rerun\/'s same set)\. - (So a false refusal on a good run needs a name outside `\[A-Za-z0-9\._-\]`, which neither r1\.sh nor npt-s14 writes\.)$/);
  assert.ok(r72, "R72: its words, its three names, its pattern, its two refused parts, its address form and its summary line");
  assert.equal(r72[5], "^(collect|s14)/[A-Za-z0-9._-]+(/[A-Za-z0-9._-]+)*$", "R72: the pattern, as the ruling writes it");
  assert.equal(r72[8], "[0-9]{1,3}([.][0-9]{1,3}){3}", "R72: the address form, as the ruling writes it");
  const r73 = deepBullet(s, "- **R73 (row 21's copies):**").match(/^- \*\*R73 \(row 21's copies\):\*\* "(No `-r`\. One scp per accepted line, from `(npt-rs:\/var\/lib\/npt\/results\/r1\/<name>)` to the results folder's file of the same relative name, its folders made first, each copy checked against its line\.)"$/);
  assert.ok(r73, "R73: its words and its remote form");
  const r74 = deepBullet(s, "- **R74 (R49's budget, replacing 'counted from row 21's first failed copy'):**").match(/^- \*\*R74 \(R49's budget, replacing '(counted from row 21's first failed copy)'\):\*\* "(counted from (the first failed copy since the last copy that succeeded)\. Row 21 also ends by (D) at the latest\. A copy that fails once the budget is spent, or at D, stops with row 21's text\.)" - (RS gone still ends in about 5 minutes\. A flaky link no longer exhausts one budget across (\d+) to (\d+) connections\.) - (Part-way \(Q5 \(b\)\) is row 21's stop\. The files already copied are not sent, and r1\.tar\.gz stays in raw on his laptop \(T13\)\.)$/);
  assert.ok(r74, "R74: the words it replaces, its words, its reset and its bound D");
  assert.ok(U4B2.five.includes(` ${r74[1]}.`), "R74: the words it replaces are R49's five minutes' own");
  const q5c = join1(bullet(s, "Not taken (Q5 (c)):")).match(/^- \*\*Not taken \(Q5 \(c\)\):\*\* (the auditor's "refuse any unaccounted file" step\. - Without `-r`, RS can no longer add a file\. - The step would misfire on Q2's saved outputs and on a same-pair restart's files\. - R71 \(c\) still holds that what is sent equals what SHA256SUMS lists\.)$/);
  assert.ok(q5c, "Q5 (c): not taken, and why");
  const q5d = join1(bullet(s, "Q5 (d):")).match(/^- \*\*Q5 \(d\):\*\* (no stop text: R72's summary line is the answer\.)$/);
  assert.ok(q5d, "Q5 (d): no stop text");
  const q5f = join1(bullet(s, "Q5 (f), the replay's fixture:")).match(/^- \*\*Q5 \(f\), the replay's fixture:\*\* - (the real layout: (\d+) files on the on-time walk, and one walk with a split judge read and an S14 re-run \((\d+)\)); - (five planted names, each not copied and named: `(\.\.)`, (a backslash), (a colon), (an absolute name) and (an IPv4 part))\.$/);
  assert.ok(q5f, "Q5 (f): the real layout's two counts and the five planted names");
  assert.deepEqual([q5f[2], q5f[3]], [r74[6], r74[7]], "Q5 (f)'s 22 and 53 are R74's");
  return {
    r72: { words: r72[1], fixed: [r72[2], r72[3], r72[4]], pattern: r72[5], parts: [r72[6], r72[7]], ipv4: r72[8], out: r72[9], summary: r72[10], admits: r72[11], why: r72[12] },
    r73: { words: r73[1], remote: r73[2] },
    r74: { words: r74[2], replaces: r74[1], from: r74[3], until: r74[4], gone: r74[5], partway: r74[8] },
    q5c: q5c[1], q5d: q5d[1], q5f: { words: [q5f[1], q5f[4]], onTime: Number(q5f[2]), split: Number(q5f[3]), planted: [q5f[5], q5f[6], q5f[7], q5f[8], q5f[9]] },
  };
})();
const RULED9 = [
  { table: "ruled", row: "21", column: "command", ruling: "R73", words: "R73's, replacing the folder copies by `scp -r`", from: "each selected file and `s14/` by `scp -r`", to: `R73: "${U8Q5.r73.words}" \`[R73]\`` },
  { table: "ruled", row: "21", column: "pass", ruling: "R72", words: "R72's words, appended", append: `; R72: "${U8Q5.r72.words}" \`[R72]\`` },
];
for (const rule of RULED9) applyCell(rule.table, ruledById, rule);

// ---- F1: "Ruling: F1, Windows names in R72" (R80, with R72) ----------------------------------------------------------
// R80's words, its 22 device names (Microsoft's list as the ruling quotes it, in its order), its data bullet and its
// reading, read in place: the devices go to the run embed (run.names.devices) and run.names' summary line stays R72's.
// R80's words, its reading and its proof's names (the real-function test's and the planted-names walk's) go to the
// commands.json list ruling_u8_changes, where tests/run-rows.test.mjs holds its own lists equal to them; the walk count
// is held at build time, against the replay this run makes. No row's cell changes (R80 names none).
const U8F1 = (() => {
  const s = S.rulingF1;
  const r80 = deepBullet(s, "- **R80 (row 21's names, with R72, before any local path is built):**").match(/^- \*\*R80 \(row 21's names, with R72, before any local path is built\):\*\* "(Each part of a row 20 line's name, the text between its slashes, is also refused when its text before its first dot, upper-cased, is one of ((?:[A-Z]+[0-9]?, )+[A-Z]+[0-9]? and [A-Z]+[0-9]?), or when it ends in a dot\. Two lines are both refused when, for some k, the first k parts of the one name and the first k parts of the other are equal ignoring case but not as written, or when the two whole names are the same as written\. A refused line is not copied, is taken out of the RS lines that row 24 checks, and is named once in summary\.txt by R72's own line, by its number\.)"$/);
  assert.ok(r80, "R80: its words and its device names");
  const devices = r80[2].replace(" and ", ", ").split(", ");
  assert.deepEqual(devices, ["CON", "PRN", "AUX", "NUL", ...Array.from({ length: 9 }, (_, i) => `COM${i + 1}`), ...Array.from({ length: 9 }, (_, i) => `LPT${i + 1}`)], "R80: the 22 device names, in the order the ruling quotes Microsoft's list");
  const data = join1(bullet(s, "Its data, in run.names, byte for byte:")).match(/^- \*\*Its data, in run\.names, byte for byte:\*\* `devices` holds the (\d+) names above, upper case, in that order\. `summary` is unchanged: "([^"]+)"\. (No new text reaches his screen, his README or summary\.txt\.)$/);
  assert.ok(data, "R80's data: run.names.devices, and the summary line unchanged");
  assert.equal(Number(data[1]), devices.length, "R80's data: its 22 names are the device names above");
  assert.equal(data[2], U8Q5.r72.summary, "R80's data: the summary line is R72's own");
  const read = join1(bullet(s, "How it is read:")).match(/^- \*\*How it is read:\*\* - (Upper-casing is ASCII only \(R72's pattern admits only (\[A-Za-z0-9\._-\])\): `(ToUpperInvariant\(\))` in the script and `(toUpperCase\(\))` in gen-data and the tests, then compared exactly \(`(-ceq)`, `(===)`\)\.) - ("Its text before its first dot" is the whole part when the part holds no dot\. A part that starts with a dot has an empty text before it, which names no device\.) - (The twin rule runs over every row 20 line, whatever R72 says of it, the three fixed names included\. A twin at a folder \(k short of the whole name\) counts, because Windows folders are case-blind too\.) - (<n> stays the line's place among row 20's lines, from 1; a line that fails several rules is named once\.) - (Not refused, by design: (COM0) and (LPT0) \(not on Microsoft's list\); the superscript forms and a space, which R72's pattern already refuses\.)$/);
  assert.ok(read, "R80: how it is read (its five points)");
  assert.ok(U8Q5.r72.pattern.includes(`${read[2]}+`), "R80: the characters R72's pattern admits, as the reading names them");
  assert.ok(!devices.includes(read[11]) && !devices.includes(read[12]), "R80: COM0 and LPT0 are not device names");
  const proof = join1(bullet(s, "The proof (set F1):")).match(/^- \*\*The proof \(set F1\):\*\* - (run-rows\.test\.mjs:2240's test over every name the frozen r1\.sh and npt-s14 write also shows that none trips R80, and that no two of them, nor any of them with the three fixed names, are twins at any depth\.) - (The real-function test \(:2260\) adds these\. Refused: ((?:`[^`]+`, )+`[^`]+`)\. Passed: ((?:`[^`]+`, )+`[^`]+`)\. Both refused: ((?:`[^`]+` with `[^`]+`, )+)and (one name given twice as written)\.) - (Q5 \(f\)'s planted-names walk gains (eight) row 20 lines, and no new walk: ((?:`[^`]+`, )+`[^`]+` and `[^`]+`)\. Each is not copied, never appears in scp's arguments or a local path, and is named once by its number\. The walk count stays (\d+)\.) - (gen-data's nameOk \(in pathBound\) applies R80's part rules\. The twin rule only drops names, so leaving it out keeps L an upper bound\. The computed L stays \d+ and m \d+, shown in the set's report; no fixed number is asserted \(R56's bound\)\.) - (One mutant per rule bites: the device list, the final dot, a whole-name twin, a folder twin\.) - (gen-data asserts R80's words and the devices list byte for byte and lists R80 in ruling_u8_changes; `--check` says `same` seven times; the gate and the test files pass\.)$/);
  assert.ok(proof, "R80: its proof (the frozen names, the real-function test's names, the walk's eight lines and its count, nameOk, the mutants, gen-data)");
  const spans = (t) => [...t.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  const refused = spans(proof[3]);
  const passed = spans(proof[4]);
  const pairs = [...proof[5].matchAll(/`([^`]+)` with `([^`]+)`/g)].map((m) => [m[1], m[2]]);
  const walk = spans(proof[9]);
  assert.deepEqual([refused.length, passed.length, pairs.length], [9, 5, 3], "R80's real-function test: nine refused, five passed, three twin pairs (and one name given twice)");
  assert.equal(proof[8], "eight", "R80's walk: eight lines");
  assert.equal(walk.length, 8, "R80's walk: its eight names");
  // Each refused name meets a part rule, each passed name none (the walk's twins meet none: the twin rule is theirs).
  const partHit = (x) => x.split("/").some((p) => devices.includes(p.split(".")[0].toUpperCase()) || p.endsWith("."));
  assert.ok(refused.every(partHit) && !passed.some(partHit), "R80's names: each refused one meets a part rule, no passed one does");
  return {
    words: r80[1], devices, data: data[3],
    read: { words: [read[1], read[7], read[8], read[9], read[10]], upper: { script: read[3], js: read[4] }, compare: { script: read[5], js: read[6] }, not_devices: [read[11], read[12]] },
    proof: { frozen: proof[1], test: proof[2], refused, passed, pairs, twice: proof[6], walk_words: proof[7], walk, walks: Number(proof[10]), name_ok: proof[11], mutants: proof[12], gen_data: proof[13] },
  };
})();

// ---- U8's fix pass, set 2b: "Ruling: U8's two reviews" Q6 (R75, R76, its test) and Q7 (R77) -------------------------
// R75's journal line, rows and printed line go to the run embed (run.lg_skip), its two journal keys to run.journal_done;
// R76's sentence to rows.json's readme (his README's step 12); R77's rule to the run embed (run.ping), and R77's words
// replace row 17's pass cell (the table RULED10); the rest to the commands.json list ruling_u8_changes.
const U8Q67 = (() => {
  const s = S.rulingU8;
  const r75 = deepBullet(s, "- **R75:**").match(/^- \*\*R75:\*\* "(When the pair's journal holds `(sent) (run 16 #2)`, rows (8), (9), (10), (11) and (13) are skipped, and one line is printed: '(Rows 8 to 11 and 13 skipped: an earlier start already started the server chain, so the laptop does not need LG again\.)' - (E and the return time are then not printed again, and his README times stand\.) - Row 17 writes `done (run 17 #1)` after the ping, and row 17b writes `done (run 17b)` after '(LG is free)'\. A later start runs each only when the pair's journal does not hold its line\.)"$/);
  assert.ok(r75, "R75: its journal line, its five rows, its printed line and its two journal keys");
  const r76 = deepBullet(s, "- **R76 (README step 12").match(/^- \*\*R76 \(README step (12), the restart bullet, one sentence added at its end\):\*\* "(If you have already deleted LG, start it again all the same: once the server chain has started, the run needs only RS\.)"$/);
  assert.ok(r76, "R76: its step and its sentence");
  const test6 = deepBullet(s, "- **Test:** a restart").match(/^- \*\*Test:\*\* (a restart in context C with every LG call failing reaches Done\.)$/);
  assert.ok(test6, "Q6's test");
  const r77 = deepBullet(s, "- **R77:**").match(/^- \*\*R77:\*\* "(Row 17 keeps each line of ping\.exe's output, trimmed, that holds (two) or more matches of `( = \[0-9\]\+)`\. - It drops a kept line holding an IPv4 address other than LG's\. - It writes each character outside 7-bit ASCII as `(\?)`\. - With no line kept, summary\.txt names '(laptop ping: no statistics lines)'\.)"$/);
  assert.ok(r77, "R77: its words, its match, the count, the character and the summary line");
  const english = deepBullet(s, "- The English output keeps").match(/^- (The English output keeps its "Packets:" line and the "Minimum = \u2026" line\. The header line holds no number and goes\.)$/);
  assert.ok(english, "Q7: the English output's two lines");
  return {
    r75: { words: r75[1], when: { kind: r75[2], key: r75[3] }, rows: [r75[4], r75[5], r75[6], r75[7], r75[8]], line: r75[9], e: r75[10], done: { 17: r75[11], "17b": r75[12] }, free: r75[13] },
    r76: { step: r76[1], words: r76[2] }, test: test6[1],
    r77: { words: r77[1], min: { two: 2 }[r77[2]], stat: r77[3], ascii: r77[4], none: r77[5] }, english: english[1],
  };
})();
assert.equal(U8Q67.r77.min, 2, "R77: two or more");
const RULED10 = [
  { table: "run", row: "17", column: "pass", ruling: "R77", words: "R77's, replacing the lines kept by their English starts", from: "the \"Packets\" and \"Approximate round trip times\" lines kept (operations.md:5-15)", to: `R77: "${U8Q67.r77.words}" \`[R77]\`` },
];
for (const rule of RULED10) applyCell(rule.table, runById, rule);

// ---- U8's fix pass, set 2c: "Ruling: U8's two reviews" Q3 (R68-R70, the plan's bit count) ----------------------------
// R68's prompt and R69's compare replace row 2's typed-check words in its pass cell (the table RULED11); the script
// writes the prompt as the literal of its Read-OperatorLine call (the README's tests read it from there) and the
// compare as R69 words it; R68's line and R70's paragraph go to rows.json's readme (his README's step 11); the bit
// count to the commands.json list ruling_u8_changes (the set 2 addendum corrects the plan's lines).
const U8Q3 = (() => {
  const s = S.rulingU8;
  const r68 = deepBullet(s, "- **R68 (row 2's prompt):**").match(/^- \*\*R68 \(row 2's prompt\):\*\* "(Type the last two groups of four of the fingerprint on RS's Hetzner console \(8 characters\))"\.$/);
  assert.ok(r68, "R68: row 2's prompt");
  const r69 = deepBullet(s, "- **R69 (row 2's compare):**").match(/^- \*\*R69 \(row 2's compare\):\*\* "(his text with all white space removed equals `(\$groups\[\$groups\.Count - 2\] \+ \$groups\[\$groups\.Count - 1\])`, case-sensitive \(`(-ceq)`\))"\. (The 15-minute bound is unchanged\.)$/);
  assert.ok(r69, "R69: row 2's compare, its expression and its operator");
  const r70 = deepBullet(s, "- **R70 (README step 11),**").match(/^- \*\*R70 \(README step (11)\),\*\* replacing its prompt block and the paragraph under it: - (the prompt block shows R68's line); - the paragraph reads: "(In Hetzner, open npt-rs's console \(Servers, npt-rs, Console\)\. Above its login line it shows "npt RS host keys \(SHA256\):" and one line per key: take the line that ends in \(ED25519\)\. Type the last eight characters of its long code, capital and small letters exactly as shown, and press Enter; spaces do not matter\. If they differ from the script's last two groups, the script stops and trusts nothing\.)"$/);
  assert.ok(r70, "R70: README step 11's prompt block and paragraph");
  const bits = deepBullet(s, "- **The plan's bit count:**").match(/^- \*\*The plan's bit count:\*\* every "(24 bits)" for row 2's check reads "(46 bits \(the last two groups: 7 characters of 6 bits and one of 4\))"\.$/);
  assert.ok(bits, "Q3: the plan's bit count");
  // SEC-U8-1's arithmetic, as the ruling states it: a SHA-256 fingerprint is 43 base64 characters (258 bits for 256),
  // so its last character carries 4 bits; the last two groups of four are 7 characters of 6 bits and one of 4.
  assert.equal(7 * 6 + 4, 46, "46 bits");
  return { prompt: r68[1], compare: { words: r69[1], expr: r69[2], op: r69[3], bound: r69[4] }, readme: { step: r70[1], block: r70[2], paragraph: r70[3] }, bits: { from: bits[1], to: bits[2] } };
})();
const RULED11 = [
  { table: "run", row: "2", column: "pass", ruling: "R68, R69", words: "R68's prompt and R69's compare, replacing the last group's words", from: "he types the last group of four of the console's SHA-256 fingerprint", to: `R68: he is asked "${U8Q3.prompt}"; R69: "${U8Q3.compare.words}" \`[R68]\` \`[R69]\`` },
];
for (const rule of RULED11) applyCell(rule.table, runById, rule);

// ---- U8's fix pass, set 3a: "Ruling: U8's two reviews" Q4 (R71, the container's checker) ------------------------------
// R71's four guards, in their order, with their caps, their two spawn bounds and their fixed texts, and the names
// bullet: tools/check-results.mjs holds them as its R71 constant (nothing of the script's), the commands.json list
// ruling_u8_changes records them, and tests/preflight.test.mjs holds the checker's constant equal to that record.
const U8Q4 = (() => {
  const s = S.rulingU8;
  const r71 = deepBullet(s, "- **R71 (tools/check-results.mjs, in this order, both modes):**").match(/^- \*\*R71 \(tools\/check-results\.mjs, in this order, both modes\):\*\* - \(a\) (before the unpack), from `(unzip -Z)`'s long listing: - a link entry: "(refused: the archive holds a link entry)"; - more than ([\d,]+) entries: "(refused: the archive holds more than \4 entries)"; - an unpacked total over (\d+) MB \(([\d,]+) bytes\): "(refused: the archive unpacks to more than \6 MB)"; - \(b\) (after the unpack), `(lstat)` on every path: "(refused: <name> is not a regular file or folder)"; - \(c\) (SHA256SUMS parsed in JavaScript before any `sha256sum -c`): - every line must be `(\^\[0-9a-f\]\{64\} {2}<name>\$)`: "(refused: SHA256SUMS line <n> is not one hash and one name)"; - every name one of the archive's own files: "(refused: SHA256SUMS names a file the archive does not hold \(line <n>\))"; - every archive file but SHA256SUMS listed: "(refused: the archive holds a file SHA256SUMS does not list: <name>)"; - \(d\) every spawnSync with `timeout: (\d+)` and `maxBuffer: (\d+)`: "(refused: <program> did not finish in (\d+) s)"\.$/);
  assert.ok(r71, "R71: its four guards in order, its caps, its two spawn bounds and its eight texts");
  const num = (t) => Number(t.replaceAll(",", ""));
  assert.equal(num(r71[7]), Number(r71[6]) * 1024 * 1024, "R71: 256 MB is 268,435,456 bytes");
  assert.equal(Number(r71[17]), Number(r71[20]) * 1000, "R71: the timeout is the text's 60 s");
  assert.equal(Number(r71[18]), 16 * 1024 * 1024, "R71: maxBuffer is 16 MiB");
  assert.equal(r71[13], "^[0-9a-f]{64}  <name>$", "R71: the line form, its two spaces");
  const nb = s.lines.filter((l) => l.startsWith("- Names are printed only after "));
  assert.equal(nb.length, 1, "R71: the names bullet, once");
  const named = nb[0].match(/^- (Names are printed only after R61's drive-path and `\\Users\\` refusal has passed, so no laptop path is echoed\.)$/);
  assert.ok(named, "R71: the names bullet's words");
  const tests = join1(bullet(s, "Tests:** one archive per case")).match(/^- \*\*Tests:\*\* (one archive per case, from u8-security\.md:384-500's recipe\. Each early file set from Q2 passes\.)$/);
  assert.ok(tests, "R71: its tests' words");
  return {
    order: [`(a) ${r71[1]}, from ${r71[2]}'s long listing`, `(b) ${r71[9]}, ${r71[10]} on every path`, `(c) ${r71[12]}`, "(d) every spawnSync"],
    listing: r71[2],
    texts: { link: r71[3], entries: r71[5], bytes: r71[8], not_regular: r71[11], line: r71[14], not_held: r71[15], not_listed: r71[16], timeout: r71[19] },
    caps: { entries: num(r71[4]), bytes: num(r71[7]) },
    spawn: { timeout: Number(r71[17]), maxBuffer: Number(r71[18]) },
    line_form: r71[13], names: named[1], tests: tests[1],
  };
})();

// ---- R1-FIX set 1: the builder's addendum's precedence and "Ruling: R1's first attempt, row 2's key read and PF15" ---
// (R81-R84), read in place. R81's words, its files and its call; R82's words, its npt-rs block and PF10's words; R83's
// words; the JSON block (run.fetch, run.laptop's 'run 2 #1', run.signed, preflight.order, preflight.steps.PF15,
// pf10_added, preflight.pf15 and the replay's key and field), each asserted below as a whole embed value; R84's six
// README blocks with their places and the map lines, asserted against README.md (it is no output of this generator)
// and copied into rows.json's readme. Row 2's command cell, PF4's command cell, N1's words and PF10's pass cell change
// (the table RULED12); d1's signature list loses ssh-keyscan.exe (below, at U1.5).
const README_PATH = join(BASE, "README.md");
// ---- R1-FIX2's data block ("Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal"), read before R84's README
// checks below: its readme list (R92) replaces words that R70 and R84 pinned, so both are checked as replaced. Every
// other string of the block is asserted in its place further down (the FIX2 part after RULED13).
const FIX2B = (() => {
  const s = S.rulingFix2;
  assert.equal(s.lines.filter((l) => l === "```json").length, 1, "R1-FIX2: the ruling's one json block");
  const b = jsonBlock(s).value;
  assert.deepEqual(Object.keys(b), ["row11", "retry", "command_prefix", "script_texts", "lines", "preflight", "readme"], "R1-FIX2's block: its seven parts");
  assert.deepEqual(b.readme.map((x) => x.step), ["3", "10", "11", "12", "13", "13"], "R92: its six README entries, by step");
  for (const x of b.readme) {
    assert.ok(typeof x.from === "string" && typeof x.to === "string" && x.to.length > 0 && !/\s{2}|\n/.test(x.from + x.to), `R92 step ${x.step}: a from and a to, single spaces`);
    assert.deepEqual([x.place, x.from === ""], x.from === "" ? ["first bullet", true] : [undefined, false], `R92 step ${x.step}: only the entry with no from names its place`);
  }
  assert.equal(b.readme.filter((x) => x.from === "").length, 1, "R92: one new bullet");
  return b;
})();
/** R92: an earlier ruling's README words with step n's replacements put in, each `from` found once in them. */
function r92Words(n, words) {
  const hits = FIX2B.readme.filter((x) => x.step === n && x.from !== "" && words.includes(x.from));
  assert.equal(hits.length, 1, `R92: one replacement in step ${n}'s pinned words`);
  once(words, hits[0].from, `R92, step ${n}`);
  return words.replace(hits[0].from, () => hits[0].to);
}
const R1F = (() => {
  const prec = join1(bullet(S.r1fix, "Which text wins:")).match(/^- \*\*Which text wins:\*\* (.+? then C1-C12)\.$/);
  assert.ok(prec && prec[1] === `"Ruling: R1's first attempt, row 2's key read and PF15", ${U8.precedence}`, "R1-FIX's precedence: its ruling first, then the U8 fix pass's, in its order");
  assert.equal(join1(bullet(S.r1fix, "The generator's precedence")), "- **The generator's precedence** comes from the bullet above from now on.", "R1-FIX: the generator takes its precedence from the addendum's bullet");
  const s = S.rulingR1;
  const r81 = deepBullet(s, "- **R81 (row 2 reads RS's key with ssh.exe):**").match(/^- \*\*R81 \(row 2 reads RS's key with ssh\.exe\):\*\* "(Row 2 reads RS's key with Windows' own ssh\.exe, never with ssh-keyscan\.exe\. Before each attempt it writes the fetch config from nothing, with RS's address as its HostName, and deletes the fetch known_hosts\. It runs `(ssh\.exe -F <fetch-config> npt-fetch exit)` and ignores its exit status \(255 is its normal end\)\. The attempt passes when the fetch known_hosts then holds exactly one line and that line holds <hostline>'s pattern with RS's address\. Any other end is retried every 30 s inside the 15 minutes, ending in row 2's own text, as now\. 'run 2 #2', the groups, his 8 characters and the pin under npt-rs are unchanged\. Nothing else reads or uses the two fetch files\.)" - \*\*Its files:\*\* `<clone>\\(\.gate\\npt-run-ssh\\fetch-config)` and `<clone>\\(\.gate\\npt-run-ssh\\fetch-known_hosts)`, as two new Get-RunPaths fields, `(FetchConfig)` and `(FetchKnownHosts)`\. /);
  assert.ok(r81, "R81: its words, its call, its two files and their Get-RunPaths fields");
  const cell2 = deepBullet(s, "- Row 2's command cell becomes").match(/^- Row 2's command cell becomes "(\(local\) `([^`]+)`, retried, its known_hosts read \(R81\); `ssh-keygen\.exe -lf` on the line)"\. laptopArgs admits `(ssh)` for this call only\.$/);
  assert.ok(cell2 && cell2[2] === r81[2], "R81: row 2's command cell, its call R81's own");
  const r82 = deepBullet(s, "- **R82 (every other connection):**").match(/^- \*\*R82 \(every other connection\):\*\* "(Write-SshConfig's common lines gain two lines after `(StrictHostKeyChecking yes)`: `(KexAlgorithms curve25519-sha256)`, then `(HostKeyAlgorithms ssh-ed25519)`\. Rows 3 to 24, scp and the jump to LG then use the key exchange and the host-key type that PF15 proves live\.)" - \*\*npt-rs's block as Write-SshConfig then writes it,\*\* byte for byte; npt-lg's is the same with its own HostName and HostKeyAlias, and `(  ProxyJump npt-rs)` after the HostKeyAlias line:$/);
  assert.ok(r82, "R82: its words, its anchor line, its two lines and npt-lg's ProxyJump line");
  const at82 = s.lines.findIndex((l) => l.startsWith("- **R82 (every other connection):**"));
  const b82 = s.lines.indexOf("```text", at82);
  const e82 = s.lines.indexOf("```", b82 + 1);
  assert.ok(b82 > at82 && e82 > b82 && s.lines.slice(at82 + 1, b82).every((l) => !l.startsWith("- **")), "R82: its npt-rs block follows it");
  const block82 = s.lines.slice(b82 + 1, e82);
  assert.equal(block82[0], "Host npt-rs", "R82's block: npt-rs's Host line");
  assert.deepEqual(block82.slice(block82.indexOf(`  ${r82[2]}`) + 1, block82.indexOf(`  ${r82[2]}`) + 3), [`  ${r82[3]}`, `  ${r82[4]}`], "R82's block: its two lines right after StrictHostKeyChecking yes");
  const pf10 = deepBullet(s, "- **PF10:**").match(/^- \*\*PF10:\*\* its pass cell gains, right after its "( \(R48\)\.)", these words, a leading space included: "( R82: `([^`]+)`, `([^`]+)` \(R82\)\.)" gen-data reads the spans between the two marks and appends them to pf10\.both in that order, after `serveralivecountmax`; PF10_KEYS' spans before " \(R48\)\." stay as they are\. The added entries are the JSON block's `pf10_added`\.$/);
  assert.ok(pf10, "R82: PF10's words and where they go");
  const r83 = deepBullet(s, "- **R83 (PF15, the live SSH read):**").match(/^- \*\*R83 \(PF15, the live SSH read\):\*\* "(PF15 runs after PF13 and before PF14, so the order is PF1 to PF13, PF15, PF14, and its verdict reaches the SAMPLE's summary\.txt\. It needs PF8: after a PF8 failure it prints 'Not run: PF15, because PF8 failed\.' and counts as a failure\. It writes only in this start's preflight folder, and leaves the laptop twice, to github\.com port 22\. \(a\) Read-HostKeyLine with github\.com: the fresh file must hold exactly GitHub's published line, and Get-HostKeyFingerprint on it must give GitHub's published fingerprint\. \(b\) One call through Write-SshConfig's own output with HostName github\.com, GitHub's key pinned under npt-rs and StrictHostKeyChecking yes: ssh's log file must then hold 'npt@github\.com: Permission denied \(publickey\)\.' Each failing part prints PF15's text once, \(a\)'s first\.)" - \*\*Its data:\*\* /);
  assert.ok(r83, "R83: its words");
  const dataB = deepBullet(s, "- **The data, byte for byte.**");
  assert.equal(dataB, "- **The data, byte for byte.** gen-data asserts these as whole embed values: run.fetch, run.laptop's 'run 2 #1', run.signed, preflight.order, preflight.steps.PF15 and preflight.pf15 (less (b)'s keys on the fallback). `pf10_added` is the last two entries of preflight.pf10.both. `replay` is no embed value: it names the key in replay.embed's keys and the reply field.", "the data bullet");
  const block = jsonBlock(s).value;
  assert.deepEqual(Object.keys(block), ["run", "preflight", "replay"], "the JSON block's three parts");
  assert.deepEqual(block.run.laptop["run 2 #1"], { program: cell2[3], args: r81[2].split(" ").slice(1) }, "the JSON block's 'run 2 #1' is R81's call");
  assert.ok(block.run.fetch.config.includes(`  ${r82[3]}`) && block.run.fetch.config.includes(`  ${r82[4]}`), "R81's fetch config pins R82's pair (the key exchange and host-key type his ssh.exe ran)");
  assert.equal(block.run.fetch.ruling, "R81");
  // R81's "the ask's proved block, with `Host npt-fetch`, `HostName <host>` and `Port 22`": run.fetch.config is the
  // coordinator's proved config (the ask's "The method, proved here"), its HostName and Port the ruling's, its two known
  // hosts files the place the script fills; and it pins R82's pair.
  assert.ok(deepBullet(s, "- **The config's lines:**").startsWith("- **The config's lines:** run.fetch.config in the JSON block below, byte for byte: the ask's proved block, with `Host npt-fetch`, `HostName <host>` and `Port 22`."), "R81: the config's lines are the ask's proved block");
  const askAt = S.askR1.lines.findIndex((l) => l.startsWith("- This config, then `ssh -F <it> npt-fetch exit` against a local sshd on 127.0.0.1 port 2222:"));
  assert.ok(askAt > 0 && S.askR1.lines[askAt + 1] === "  ```", "the ask's proved config block");
  const askEnd = S.askR1.lines.indexOf("  ```", askAt + 2);
  const asked = S.askR1.lines.slice(askAt + 2, askEnd).map((l) => l.slice(2));
  assert.deepEqual(block.run.fetch.config, asked.map((l) => ({ "  HostName 127.0.0.1": "  HostName <host>", "  Port 2222": "  Port 22" })[l] ?? l.replace("\"<fresh file>\"", "<known_hosts>")), "R81: run.fetch.config is the ask's proved block, HostName <host>, Port 22, the known_hosts filled by the script");
  assert.equal(block.preflight.pf15.ruling, "R83");
  assert.deepEqual(block.preflight.pf10_added.map((x) => `${x.key} ${x.values.join(" ")}`), [pf10[3], pf10[4]], "pf10_added: PF10's two spans");
  assert.equal(block.preflight.pf15.denied, r83[1].match(/must then hold '([^']+)'/)[1], "pf15.denied: R83's line");
  assert.equal(block.preflight.pf15.host, "github.com");
  assert.ok(block.preflight.pf15.line.startsWith(`${block.preflight.pf15.host} ssh-ed25519 `) && block.preflight.pf15.pinned === `npt-rs ${block.preflight.pf15.line.slice(block.preflight.pf15.host.length + 1)}`, "pf15: the pinned line is GitHub's key under npt-rs");
  // GitHub's fingerprint, recomputed here from its published key (OpenSSH's form: unpadded base64 of the SHA-256 of
  // the key's blob), so a key and a fingerprint that do not belong together are refused.
  assert.equal(createHash("sha256").update(Buffer.from(block.preflight.pf15.line.split(" ")[2], "base64")).digest("base64").replace(/=+$/, ""), block.preflight.pf15.fingerprint, "pf15: the fingerprint is the key's own");
  assert.deepEqual(block.replay, { key: r81[2].split(" ").slice(-2).join(" "), field: "fetch" }, "the replay's key: the call's last two arguments");
  const point3 = deepBullet(s, "- **The replay (point 3):**");
  assert.ok(point3.includes(`The stand-in's ssh key for the fetch is \`${block.replay.key}\` (its last two arguments), in place of \`ssh-keyscan\` in replay.embed's keys.`) && point3.includes("The walk count stays 96."), "the replay (point 3): its key and its walk count");
  // R84: each block, its step and its place, read from its sub-bullet's head.
  const r84At = s.lines.findIndex((l) => l.startsWith("- **R84 (his README):**"));
  assert.ok(r84At > 0, "R84's bullet");
  const r84Block = (head) => {
    const i = s.lines.findIndex((l, k) => k > r84At && l.startsWith(`  - **${head}`));
    assert.ok(i > 0, `R84: ${head}`);
    const b = s.lines.indexOf("```text", i);
    const e = s.lines.indexOf("```", b + 1);
    assert.ok(b > i && s.lines.slice(i + 1, b).every((l) => !l.trim() || /^ {4}\S/.test(l)), `R84: ${head}'s block follows it`);
    return { head: s.lines.slice(i, b).filter((l) => l.trim()).map((l) => l.trim()).join(" "), lines: s.lines.slice(b + 1, e) };
  };
  const st3 = r84Block("Step 3:**");
  const st7 = r84Block("Step 7:**");
  const st9 = r84Block("Step 9:**");
  const st11 = r84Block("Step 11:**");
  const st14 = r84Block("Step 14:**");
  const h3 = st3.head.match(/^- \*\*Step 3:\*\* its first bullet, the one that starts "([^"]+)", is replaced by these two bullets\. The walk count is the transcript's \(data\/replay\.json's walks\), asserted by the README test; "(\d+)" was stale\.$/);
  const h7 = st7.head.match(/^- \*\*Step 7:\*\* a bullet after the one that starts "([^"]+)":$/);
  const h9 = st9.head.match(/^- \*\*Step 9:\*\* a bullet before the one that starts "([^"]+)":$/);
  const h11 = st11.head.match(/^- \*\*Step 11:\*\* a paragraph before "([^"]+)":$/);
  const h14 = st14.head.match(/^- \*\*Step 14:\*\* a sentence after its "([^"]+)":$/);
  assert.ok(h3 && h7 && h9 && h11 && h14, "R84: each block's place");
  assert.deepEqual([st3.lines.length, st7.lines.length, st9.lines.length, st11.lines.length, st14.lines.length], [2, 1, 1, 1, 1], "R84: six README blocks (step 3's two bullets, one each for steps 7, 9, 11 and 14)");
  const map = deepBullet(s, "- **The map lines:**").match(/^- \*\*The map lines:\*\* Step 3 adds `(ruling R83)` and `(ruling R84)`; steps 7, 9, 11 and 14 add `ruling R84`\.$/);
  assert.ok(map, "R84: the map lines");
  const readme = {
    r84_step3: { step: "3", ruling: "R84", kind: "bullet", where: "first bullet", replaces: h3[1], words: st3.lines[0] },
    // R92: PF15's bullet with R1-FIX2's words in the place of its first two sentences.
    r84_step3_pf15: { step: "3", ruling: "R84", kind: "bullet", where: "second bullet", words: r92Words("3", st3.lines[1]) },
    r84_step7: { step: "7", ruling: "R84", kind: "bullet", where: "after", anchor: h7[1], words: st7.lines[0] },
    r84_step9_ubuntu: { step: "9", ruling: "R84", kind: "bullet", where: "before", anchor: h9[1], words: st9.lines[0] },
    r84_step11: { step: "11", ruling: "R84", kind: "paragraph", where: "before", anchor: h11[1], words: st11.lines[0] },
    r84_step14: { step: "14", ruling: "R84", kind: "sentence", where: "after", anchor: h14[1], words: st14.lines[0] },
  };
  assert.deepEqual(Object.keys(readme), ["r84_step3", "r84_step3_pf15", "r84_step7", "r84_step9_ubuntu", "r84_step11", "r84_step14"], "R84: rows.json's six readme entries, by the ruling's names");
  assert.ok(deepBullet(s, "- **R84 (his README):**").includes("rows.json's readme gains one entry per block (`r84_step3`, `r84_step3_pf15`, `r84_step7`, `r84_step9_ubuntu`, `r84_step11`, `r84_step14`), each with its step and the ruling R84"), "R84: the entries' names");
  // Against README.md, word for word (runs of white space read as one space, a bullet's wrapped lines indented two).
  const md = readFileSync(README_PATH, "utf8");
  // Step 3's first bullet is checked in build(), once the transcript is made: its walk count is the transcript's (R85,
  // set 4: R85's "README step 3 says 97" against this block's "Its 96 practice walks"; every other word as ruled).
  const count3 = st3.lines[0].match(/ Its (\d+) practice walks /);
  assert.ok(count3 && st3.lines[0].split(count3[0]).length === 2, "R84: step 3's block names its walk count once");
  for (const v of Object.values(readme)) if (v !== readme.r84_step3) assert.deepEqual(r84Misses(md, v), [], `R84 in README.md: step ${v.step}'s ${v.kind}`);
  const mapLines = md.split("\n").filter((l) => /^- Step \d+: /.test(l));
  for (const [n, ids] of [["3", [map[1], map[2]]], ["7", [map[2]]], ["9", [map[2]]], ["11", [map[2]]], ["14", [map[2]]]]) {
    const ml = mapLines.filter((l) => l.startsWith(`- Step ${n}: `));
    assert.ok(ml.length === 1 && ids.every((id) => ml[0].includes(`\`${id}\``)), `R84: step ${n}'s map line adds ${ids.join(" and ")}`);
  }
  return {
    precedence: prec[1],
    r81: { words: r81[1], call: r81[2], files: [r81[3], r81[4]], fields: [r81[5], r81[6]], cell: cell2[1], program: cell2[3] },
    r82: { words: r82[1], after: r82[2], lines: [r82[3], r82[4]], lg: r82[5], block: block82, pf10: { after: pf10[1], words: pf10[2], spans: [pf10[3], pf10[4]] } },
    r83: { words: r83[1] },
    block, data: dataB, replay: point3,
    r84: { readme, stale: h3[2], count: Number(count3[1]), step3: st3.lines[0], map: { "3": [map[1], map[2]], "7": [map[2]], "9": [map[2]], "11": [map[2]], "14": [map[2]] } },
  };
})();
/** README.md's units in its step n, in page order: each bullet with its indented lines, each paragraph with its lines,
 * joined by single spaces (fenced boxes skipped). */
function readmeUnits(md, n) {
  const ls = md.split("\n");
  const at = ls.findIndex((l) => l.startsWith(`### Step ${n}. `));
  assert.ok(at >= 0, `README.md has its step ${n}`);
  const end = ls.findIndex((l, i) => i > at && /^#{1,3} /.test(l));
  const units = [];
  let cur = null;
  let fence = false;
  for (const l of ls.slice(at + 1, end < 0 ? ls.length : end)) {
    if (/^\s*```/.test(l)) { fence = !fence; cur = null; continue; }
    if (fence) continue;
    if (!l.trim()) { cur = null; continue; }
    if (l.startsWith("- ") || !cur) { cur = [l]; units.push(cur); continue; }
    cur.push(l);
  }
  return units.map((u) => u.map((x) => x.trim()).join(" "));
}
/** R84: what differs between README.md and one of rows.json's r84 entries (its words at its place). */
function r84Misses(md, v) {
  const u = readmeUnits(md, v.step);
  const i = u.indexOf(v.words);
  const bullets = u.filter((x) => x.startsWith("- "));
  if (v.where === "first bullet") return bullets[0] === v.words && !u.some((x) => x.startsWith(`- ${v.replaces}`)) ? [] : [`step ${v.step}'s first bullet is not R84's (or "${v.replaces}" is still there)`];
  if (v.where === "second bullet") return bullets[1] === v.words ? [] : [`step ${v.step}'s second bullet is not R84's`];
  if (v.kind === "sentence") return u.some((x) => x.includes(`${v.anchor} ${v.words}`)) ? [] : [`step ${v.step}: R84's sentence does not follow "${v.anchor}"`];
  if (i < 0) return [`step ${v.step}: R84's ${v.kind} is not there word for word`];
  const next = v.where === "after" ? u[i - 1] : u[i + 1];
  const want = v.kind === "bullet" ? `- ${v.anchor}` : v.anchor;
  return next !== undefined && next.startsWith(want) ? [] : [`step ${v.step}: R84's ${v.kind} is not ${v.where} "${v.anchor}"`];
}
// The cells R81 changes (row 2's command; ssh-keyscan.exe out of PF4's command and N1's words) and R82's PF10 words.
const RULED12 = [
  { table: "run", row: "2", column: "command", ruling: "R81", words: "R81's \"Row 2's command cell becomes\"", from: "(local) `ssh-keyscan.exe -t ed25519 <RS>`, retried; `ssh-keygen.exe -lf` on the line", to: R1F.r81.cell },
  { table: "PF", row: "PF4", column: "command", ruling: "R81", words: "R81's list of what leaves with row 2's old key read (PF4's command cell loses it)", from: "ssh-keygen.exe, ssh-keyscan.exe, curl.exe", to: "ssh-keygen.exe, curl.exe" },
  { table: "N", row: "N1", column: "what", ruling: "R81", words: "R81's list of what leaves with row 2's old key read (rows.json's matching words lose it)", from: "ssh-keygen.exe, ssh-keyscan.exe and curl.exe", to: "ssh-keygen.exe and curl.exe" },
  { table: "PF", row: "PF10", column: "pass", ruling: "R82", words: "R82's PF10 words, right after its \" (R48).\"", from: R1F.r82.pf10.after, to: `${R1F.r82.pf10.after}${R1F.r82.pf10.words}` },
];
assert.ok(deepBullet(S.rulingR1, "- **ssh-keyscan goes:**").startsWith("- **ssh-keyscan goes:** its line leaves `$Programs`; `ssh-keyscan.exe` leaves run.signed (PF4 and row 0 then check seven programs) and d1's signature list; PF4's command cell and rows.json's matching words lose it."), "R81: ssh-keyscan goes");
for (const rule of RULED12) applyCell(rule.table, { run: runById, PF: pfById, N: nById }[rule.table], rule);

// ---- R1-FIX set 2: R86 (preflight again on the run day), read in place: its words, its README block and his minutes --
// R86 is README words only ("No script part either way"): its block goes to rows.json's readme (`r86_step9_preflight`),
// his minutes and the map line's id to `r86_minutes`; both are asserted against README.md (no output of this
// generator), and R86 is listed in commands.json's ruling_u8_changes.
const R1F86 = (() => {
  const s = S.rulingR1;
  const r86 = deepBullet(s, "- **R86 (preflight again on the run day: his pick, since it changes his 2a):**").match(/^- \*\*R86 \(preflight again on the run day: his pick, since it changes his 2a\):\*\* "(On the run day, before he creates LG, he runs preflight again, and creates no machine unless its last line starts with 'Preflight passed'\. This closes the gap between his preflight day and the run day: a Windows update to ssh\.exe in between is caught before any paid machine\. It adds about (1) minute to his time per run: (\d+) minutes in all, against his 2a's (\d+)\.)" - \*\*His README, on keep:\*\* step (\d+)'s first bullet, before R84's Ubuntu bullet, as rows\.json's readme entry `(r86_step9_preflight)` \(its step \5, the ruling R86\):$/);
  assert.ok(r86, "R86: its words, its minute, his 29 and 28, its step and its readme entry");
  assert.equal(Number(r86[3]), Number(r86[4]) + Number(r86[2]), "R86: 29 = his 2a's 28 + about 1 minute");
  const at = s.lines.findIndex((l) => l.startsWith("- **R86 (preflight again on the run day"));
  const b = s.lines.indexOf("```text", at);
  const e = s.lines.indexOf("```", b + 1);
  assert.ok(b > at && s.lines.slice(at + 1, b).every((l) => !l.trim() || /^ {2,}\S/.test(l)) && e === b + 2, "R86: its one-line README block follows it");
  const words = s.lines[b + 1];
  const mins = deepBullet(s, "- **His minutes, on keep:**").match(/^- \*\*His minutes, on keep:\*\* step (\d+)'s title ends "(\(about (\d+) minutes\))"; the run day's when-you-start heading ends "(\(about (\d+) minutes\))"; the intro says "(about \5 minutes when you start)" and "(About (\d+) minutes of yours in all\.)"\. The coverage test's figures become (\d+), (\d+) and (\d+) \((\d+) in all\), and its list's step \1 entry becomes (\d+); Step \1's map line also adds `(ruling R86)`\.$/);
  assert.ok(mins, "R86: his minutes on keep, the coverage test's figures and the map line's id");
  // mins: 1 the step, 2-3 its title's end and figure, 4-5 the start heading's end and figure, 6-7 the intro's two
  // phrases (8 its total), 9-11 the coverage test's three figures (12 their total), 13 the step's list entry, 14 the id.
  const parts = [Number(mins[9]), Number(mins[10]), Number(mins[11])];
  assert.deepEqual([parts.reduce((a, x) => a + x, 0), Number(mins[12]), Number(mins[8])], [Number(r86[3]), Number(r86[3]), Number(r86[3])], "R86: 3 + 18 + 8 = 29, the figure its words give");
  assert.deepEqual([mins[1], Number(mins[3]), Number(mins[5])], [r86[5], Number(mins[13]), parts[1]], "R86: its step is step 9; step 9's title figure is its list entry; the start heading's figure is the run day's start part");
  assert.equal(deepBullet(s, "- **On drop:**"), "- **On drop:** no README change; his figures stay 3, 17 and 8 (28); the gap stays, and point 6 tells him so.", "R86: on drop");
  assert.equal(deepBullet(s, "- **No script part either way.**"), "- **No script part either way.** Row 0 cannot do it: it runs after the machines exist.", "R86: no script part");
  const readme = {
    r86_step9_preflight: { step: mins[1], ruling: "R86", kind: "bullet", where: "first bullet", before: "**Ubuntu 24.04 for both.**", words },
    r86_minutes: { ruling: "R86", step: mins[1], title: mins[2], heading: mins[4], intro: [mins[6], mins[7]], parts, total: Number(mins[12]), step_entry: Number(mins[13]), map: mins[14] },
  };
  // Against README.md, word for word: the bullet first in step 9, R84's Ubuntu bullet right after it; the title, the
  // heading, the intro's two phrases and step 9's map line.
  const md = readFileSync(README_PATH, "utf8");
  assert.deepEqual(r86Misses(md, readme), [], "R86 in README.md");
  return { words: r86[1], minute: Number(r86[2]), total: Number(r86[3]), was: Number(r86[4]), readme, minutes_words: mins[0] };
})();
/** R86: what differs between README.md and rows.json's R86 entries (its bullet at its place, his minutes, the map id). */
function r86Misses(md, rd) {
  const out = [];
  const v = rd.r86_step9_preflight;
  const m = rd.r86_minutes;
  const u = readmeUnits(md, v.step);
  const bullets = u.filter((x) => x.startsWith("- "));
  if (bullets[0] !== v.words) out.push(`step ${v.step}'s first bullet is not R86's`);
  else if (!(bullets[1] ?? "").startsWith(`- ${v.before}`)) out.push(`R86's bullet is not right before "${v.before}"`);
  const ls = md.split("\n");
  const title = ls.filter((l) => l.startsWith(`### Step ${m.step}. `));
  if (title.length !== 1 || !title[0].endsWith(` ${m.title}`)) out.push(`step ${m.step}'s title does not end ${m.title}`);
  if (ls.filter((l) => l === `## The run day: when you start ${m.heading}`).length !== 1) out.push(`the run day's when-you-start heading does not end ${m.heading}`);
  const flatMd = md.replace(/\s+/g, " ");
  for (const p of m.intro) if (!flatMd.includes(p)) out.push(`the intro does not say "${p}"`);
  const map = ls.filter((l) => l.startsWith(`- Step ${m.step}: `));
  if (map.length !== 1 || !map[0].includes(`\`${m.map}\``)) out.push(`step ${m.step}'s map line does not add ${m.map}`);
  return out;
}

// ---- R1-FIX set 3: "Ruling: R1-FIX's review pass" (R87) and the builder's set 3 addendum, read in place ---------------
// R87's words, its anchor, the line after it and its two lines; the section's one json block (run.fetch, the ruling
// R87), which becomes the embed's run.fetch. The chain keeps the config traced to the ask's proved block: R87's config is
// R81's (asserted above, unchanged, equal to the ask's block) with the two lines inserted right after ConnectTimeout 10,
// and the two lines are the two after ConnectTimeout 10 in R82's npt-rs block (R48's pair). R81's record keeps R81's
// fetch, as history; R87's record and the set 3 addendum's precedence record join ruling_u8_changes.
const R1F87 = (() => {
  const prec = join1(bullet(S.r1fix3, "Which text wins:")).match(/^- \*\*Which text wins:\*\* (.+? then C1-C12)\.$/);
  assert.ok(prec && prec[1] === `"Ruling: R1-FIX's review pass", ${R1F.precedence}`, "R1-FIX set 3's precedence: its ruling first, then set 1's list as it stands");
  assert.equal(join1(bullet(S.r1fix3, "The generator's precedence")), "- **The generator's precedence** comes from the bullet above from now on.", "R1-FIX set 3: the generator takes its precedence from the addendum's bullet");
  const s = S.rulingReview;
  const r87 = deepBullet(s, "- **R87 (row 2's key read gets a time limit):**").match(/^- \*\*R87 \(row 2's key read gets a time limit\):\*\* "(Row 2's fetch config, and PF15 \(a\)'s with it, gains two lines right after `([^`]+)` and before `([^`]+)`: `([^`]+)`, then `([^`]+)`, each indented two spaces as the config's other lines \(R48's pair, as npt-rs's block holds them\)\. Once the two sides have exchanged their greetings, ssh then gives up when the server has sent nothing for (\d+) s, and that attempt ends as any other failed attempt does: retried every 30 s inside row 2's 15 minutes, ending in row 2's own text\. This replaces R81's line '([^']+)'\. Nothing else in R81 changes\.)" - \*\*The config, byte for byte:\*\* /);
  assert.ok(r87, "R87: its words, its anchor, the line after it, its two lines, its 60 s and the line it replaces");
  const [anchor, following, line1, line2] = [r87[2], r87[3], r87[4], r87[5]];
  assert.deepEqual([anchor, following, line1, line2], ["ConnectTimeout 10", "ConnectionAttempts 1", "ServerAliveInterval 15", "ServerAliveCountMax 4"], "R87: the anchor, the following line and its two lines, in order");
  assert.equal(Number(line1.split(" ")[1]) * Number(line2.split(" ")[1]), Number(r87[6]), "R87: 15 s times 4 is its 60 s");
  assert.ok(deepBullet(S.rulingR1, "- ConnectTimeout 10 also bounds the key exchange").startsWith(`- ${r87[7]};`), "R87: the R81 line it replaces is R81's own (that ruling stays as written)");
  assert.equal(deepBullet(s, "- **The fetch data, byte for byte.**"), "- **The fetch data, byte for byte.** gen-data asserts it as the embed's whole run.fetch value. It is this section's one json block.", "R87: the fetch data bullet");
  assert.equal(s.lines.filter((l) => l === "```json").length, 1, "R87: the section's one json block");
  const block = jsonBlock(s).value;
  assert.deepEqual(Object.keys(block), ["run"], "R87's block: its keys are exactly run");
  assert.deepEqual(Object.keys(block.run), ["fetch"], "R87's block: run's exactly fetch");
  assert.deepEqual(Object.keys(block.run.fetch), ["config", "ruling"], "R87's block: fetch's exactly config and ruling");
  assert.equal(block.run.fetch.ruling, "R87", "R87's block: the ruling R87");
  // The chain: R81's config with the two lines inserted right after the anchor, nothing else differing.
  const r81 = R1F.block.run.fetch.config;
  const at = r81.indexOf(`  ${anchor}`);
  assert.ok(at >= 0 && r81[at + 1] === `  ${following}`, "R87: R81's config holds the anchor, then the following line");
  assert.deepEqual(block.run.fetch.config, [...r81.slice(0, at + 1), `  ${line1}`, `  ${line2}`, ...r81.slice(at + 1)], "R87: its config is R81's with the two lines right after ConnectTimeout 10");
  const b82 = R1F.r82.block;
  const at82 = b82.indexOf(`  ${anchor}`);
  assert.deepEqual(b82.slice(at82 + 1, at82 + 3), [`  ${line1}`, `  ${line2}`], "R87: the two lines are R48's pair after ConnectTimeout 10 in R82's npt-rs block");
  return { precedence: prec[1], words: r87[1], anchor, following, lines: [line1, line2], seconds: Number(r87[6]), replaces: r87[7], fetch: block.run.fetch };
})();

// ---- R1-FIX set 4: R85 (the image check; his Advisor's pick: keep), read in place --------------------------------------
// R85's words (its command, its two keys and where each runs, 24.04, x3-image, lg-checks.txt), x3-image's text, LG's
// miss, its three walks, its counts both ways, why it is offered and its proof. Its command goes into rows 3 and 9's
// command cells (their third and eighth spans: 'run 3 #3' and 'run 9 #7', the table RULED13), its words into their
// pass cells; x3-image to run.script_texts, the version to run.image; the first walk to the replay (R50: 97 walks).
// R84's ruled step 3 block says "Its 96 practice walks": R85's "README step 3 says 97" wins, and the R84 check takes
// the count from the transcript (in build()), every other word of R84's block byte for byte.
const R1F85 = (() => {
  const s = S.rulingR1;
  const r85 = deepBullet(s, "- **R85 (the image check:").match(/^- \*\*R85 \(the image check: a follow-on in its own commit after R81 to R84's head; his Advisor picks \(a\) keep or \(b\) drop\):\*\* "(RS's and LG's Ubuntu version is read once each, by `([^`]+)`: as '(run 3 #3)' on RS, right after '(run 3 #1)' passes, and as '(run 9 #7)' on LG, last in row 9's loop\. On RS, exit 0 with the one line `([^`]+)` passes, exit 0 with any other one line stops with (x3-image), and any other result stops with row 3's own text\. On LG, exit 0 with the one line `\6` joins row 9's pass rule; a miss is row 9's second case, with its block in (lg-checks\.txt)\.)" - \*\*x3-image\*\*, a new script text \("new": true, "ruling": "R85"\): "([^"]+)" (LG's miss uses row 9's second text as it stands: it says LG is not the machine the plan built\.) - \*\*Walks:\*\* "([^"]+)" \((\d+\.\d+): x3-image\); "([^"]+)" \(exit (\d+): row 3's text\); "([^"]+)" \(\12: row 9's second text, with `(--- run 9 #7, exit 0)` and `\12` in lg-checks\.txt\)\. R50 puts the first in the replay\. - \*\*The counts both ways:\*\* without R85, the replay holds (\d+) walks and the SAMPLE's lines are today's\. With it, the replay holds (\d+) walks, SAMPLE-branches\.txt gains that walk's line, RAW-SHA256SUMS and RS-LINES stay, README step 3 says \18, and PF9 checks the two new commands\. - \*\*Why it is offered:\*\* (.+?) - \*\*Its proof:\*\* (.+)$/);
  assert.ok(r85, "R85: its words, x3-image's text, LG's miss, its three walks, its counts, why and its proof");
  const [command, rsKey, afterKey, lgKey, version, x3id, lgFile, x3text, lgMiss, walkRs, other, walkUnread, unreadExit, walkLg, lgBlock, without, withIt] = r85.slice(2, 19);
  assert.deepEqual([rsKey, afterKey, lgKey, x3id, lgFile, version, other], ["run 3 #3", "run 3 #1", "run 9 #7", "x3-image", "lg-checks.txt", "24.04", "26.04"], "R85: its keys, its text's id, LG's file, the version and the other");
  assert.ok(!command.includes('"') && !command.includes("\\") && isAscii(command), "R85: its command holds no double quote and no backslash (N30), ASCII");
  assert.ok(x3text.includes(`Ubuntu ${version} (README step 9)`) && x3text.endsWith(" Delete LG, then RS."), "R85: x3-image names the version and README step 9, and ends with the delete");
  assert.equal(Number(withIt), Number(without) + 1, "R85: one walk more in the replay");
  assert.equal(lgBlock, `--- ${lgKey}, exit 0`, "R85: LG's block in lg-checks.txt is run 9 #7's heading, as row 9 saves each output");
  assert.ok(deepBullet(s, "- R85 only:").startsWith("- R85 only: Invoke-Row3, Invoke-Row9, the commands 'run 3 #3' and 'run 9 #7', and run.script_texts' x3-image."), "R85: its symbols");
  return {
    words: r85[1], command, keys: { rs: rsKey, after: afterKey, lg: lgKey }, version, other, x3: { id: x3id, text: x3text }, lg: { file: lgFile, miss: lgMiss, block: lgBlock },
    walks: { rs: walkRs, unread: walkUnread, unread_exit: Number(unreadExit), lg: walkLg, replay: walkRs }, counts: { without: Number(without), with: Number(withIt) }, why: r85[19], proof: r85[20],
  };
})();
// R85's cells: its command after row 3's role read and last in row 9's command cell (their third and eighth code spans,
// PICK below), its words appended to both pass cells.
const RULED13 = [
  { table: "run", row: "3", column: "command", ruling: "R85", words: "R85's command, read right after the role check passes ('run 3 #3')", append: `; R85: right after the first passes, \`${R1F85.command}\` (run 3 #3)` },
  { table: "run", row: "9", column: "command", ruling: "R85", words: "R85's command, last in row 9's loop ('run 9 #7')", append: `; R85: last, \`${R1F85.command}\` (run 9 #7)` },
  { table: "run", row: "3", column: "pass", ruling: "R85", words: "R85's words, appended", append: `; R85: "${R1F85.words}" \`[R85]\`` },
  { table: "run", row: "9", column: "pass", ruling: "R85", words: "R85's words, appended", append: `; R85: "${R1F85.words}" \`[R85]\`` },
];
for (const rule of RULED13) applyCell(rule.table, runById, rule);

// ---- R1-FIX2: "Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal" (R88-R93) and the builder's addendum ------
// The ruling's words, each string of its data block (FIX2B) asserted against them, and the precedence. R88: row 11's
// host, its summary line and no stop text (run.row11). R89: the retried calls (run.retry) and the two commands' prefixes
// (rows 16 and 19's command cells). R90: rows 1a and 2's asked-again lines (run.lines 1a and 2). R91: x3-login
// (run.script_texts) and row 3's line (run.lines 3). R92: README.md's six changes (rows.json's readme r92, read with
// FIX2B above). R93: PF15's (c) and (d) and PF9's (e). R94 (the rehearsal) puts nothing in the data.
const FIX2 = (() => {
  const prec = join1(bullet(S.r1fix2, "Which text wins:")).match(/^- \*\*Which text wins:\*\* (.+? then C1-C12)\.$/);
  assert.ok(prec && prec[1] === `"Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal", ${R1F87.precedence}`, "R1-FIX2's precedence: its ruling first, then set 3's list as it stands");
  assert.equal(join1(bullet(S.r1fix2, "The generator's precedence")), "- **The generator's precedence** comes from the bullet above from now on.", "R1-FIX2: the generator takes its precedence from the addendum's bullet");
  const s = S.rulingFix2;
  const b = FIX2B;
  const grab = (start, re, what) => { const m = deepBullet(s, start).match(re); assert.ok(m, `R1-FIX2: ${what}`); return m; };
  // R88
  const r88 = grab("- **R88 (row 11 records, never stops):**", /^- \*\*R88 \(row 11 records, never stops\):\*\* (Row 11 makes its one call, once, and goes on whatever comes back, exit 255 included\. Its stop text leaves run\.rows\. The host becomes (raw\.githubusercontent\.com), since (github\.com) has no AAAA record [^.]+?\([^)]+\)\.) - \*\*What it keeps:\*\* (one line in summary\.txt through `\$State\.Named`: `(IPv6 fetch from LG: )` and the code when the answer is one line of exactly three digits, else `(no answer)`\. No other text from LG is ever written\.)/, "R88's words, its host, its summary line's two forms");
  assert.deepEqual(b.row11, { command_from: `https://${r88[3]}`, command_to: `https://${r88[2]}`, stop_gone: "LG cannot reach the internet over IPv6. Delete LG, then RS.", summary: r88[5], code: "^[0-9]{3}$", none: r88[6] }, "R88's data: its host, the text that leaves, its line and its code's three digits");
  // R89
  const r89 = grab("- **R89 (one lost connection):**", /^- \*\*R89 \(one lost connection\):\*\* (`Invoke-RemoteRetry -State -Key -HostAlias \[-Values\] \[-Options\] \[-InputText\] \[-Send\]` makes every call named in run\.retry's `calls`; it throws on a key that is not there\. With -Send each try goes through Send-Remote \(so each try has its own `sent` and `done` lines\), else through Invoke-Remote\.) - \*\*The rule:\*\* /, "R89's words");
  const rule89 = grab("- **The rule:**", /^- \*\*The rule:\*\* (any status but (\d+) returns at once and clears the budget\. On \2 it waits (\d+) s and tries again, while the next try starts within the budget, counted from the first \2 since the last answered call\. Then it returns the \2, and the row's own rule applies as today\.)$/, "R89's rule");
  const budget89 = grab("- **The budget**", /^- \*\*The budget\*\* (is (\d+) s, and (\d+) s for row 3's first call\. Its end is held in a new state field, `(RetryEnd)`, so rows 6 and 9 on a dead line stop after about 5 minutes in all, not 5 minutes per call\. A send that returns 255 clears it too, since the run may go on after it\.)$/, "R89's budget");
  const row8 = grab("- **Row 8**", /^- \*\*Row 8\*\* (keeps its code: its before-list is read once, before the function is called, so a try that saved LG's key and then dropped still counts as one new line\.)$/, "R89's row 8");
  const one18 = grab("- **18 #1 stays one try:**", /^- \*\*18 #1 stays one try:\*\* (.+)$/, "R89's 18 #1");
  assert.deepEqual([b.retry.status, b.retry.every_s, b.retry.budget_s, b.retry.first, b.retry.ruling], [Number(rule89[2]), Number(rule89[3]), Number(budget89[2]), { key: "run 3 #1", budget_s: Number(budget89[3]) }, "R89"], "R89's data: the status, its wait, its two budgets");
  assert.deepEqual(Object.keys(b.retry), ["status", "every_s", "budget_s", "first", "calls", "ruling"], "R89's data: its six fields");
  assert.equal(new Set(b.retry.calls).size, 25, "R89: 25 calls, each once");
  assert.ok(b.retry.calls.includes(b.retry.first.key), "R89: row 3's first call is one of them");
  const prefix = grab("- **Two commands gain a prefix**", /^- \*\*Two commands gain a prefix\*\* \(the block's `command_prefix`\), and neither ever refuses a first send: - 19 #1 gains `(set -C; )`: (.+?) - 16 #2 gains a test that (server\.chain\.log) is absent: (.+)$/, "R89's two prefixes");
  assert.deepEqual(b.command_prefix, { "run 16 #2": `[ ! -e ${EXPAND.OUT}/r1/chain/${prefix[3]} ] && `, "run 19 #1": prefix[1] }, "R89's prefixes: the block's two");
  for (const k of Object.keys(b.command_prefix)) assert.ok(b.retry.calls.includes(k), `R89: ${k} is retried`);
  // R90
  const row1a = grab("- **Row 1a:**", /^- \*\*Row 1a:\*\* (the answer, trimmed: `y` or `Y` goes on; `n` or `N` stops with today's text; anything else prints run\.lines `1a` and asks again, with no limit\.)$/, "R90's row 1a");
  const row2 = grab("- **Row 2:**", /^- \*\*Row 2:\*\* (three tries\. After each answer the 15 minutes are checked first: past them, row 2's stop at once\. A match \(today's compare, unchanged\) goes on\. The first and the second miss print run\.lines `2`; the third stops with row 2's text\.) /, "R90's row 2");
  assert.ok(b.lines["2"].endsWith("Three tries in all."), "R90: row 2's line says its three tries");
  // R91
  const r91 = grab("- **R91 (row 3 when it cannot log in):**", /^- \*\*R91 \(row 3 when it cannot log in\):\*\* (any of row 3's three calls that still ends in 255 stops with a new run\.script_texts entry, `(x3-login)`\. Every other failure keeps today's text; x3-image and the clock texts do not change\. When row 3 passes, run\.lines `3` is printed once, at its end\.) - Why /, "R91's words");
  assert.deepEqual([Object.keys(b.script_texts), Object.keys(b.lines).sort()], [[r91[2]], ["1a", "2", "3"]], "R90, R91: one new script text and three new lines");
  assert.ok(b.script_texts[r91[2]].includes("'Permission denied (publickey)'"), "R91: its text names ssh's own words");
  // R92: his README's step 12 quotes run.lines 3 word for word.
  once(b.readme.find((x) => x.step === "12").to, `'${b.lines["3"]}'`, "R92: step 12's quote");
  // R93
  const conf = grab("- **The config:**", /^- \*\*The config:\*\* (PF15 writes one more file, `(pf15-jump-config)`: run\.fetch\.config filled for github\.com, then the block's `jump_lines`\. Both hosts name PF15's fetch known_hosts\.) /, "R93's config");
  const cd = grab("- **(c) the jump, (d) the copy:**", /^- \*\*\(c\) the jump, \(d\) the copy:\*\* (before each, the fetch known_hosts is deleted\. The arguments are the block's `c_args` and `d_args`\. The exit status is not read \(255 or 1 is normal\)\. The part passes when that file then holds exactly one line and it is GitHub's published line \(pf15\.line, `-ceq`\)\.) /, "R93's (c) and (d)");
  const fail = grab("- **A failure**", /^- \*\*A failure\*\* (prints PF15's own text once per failing part, with `what`'s `c` or `d`\. Both run whatever \(a\) and \(b\) gave\. Nothing ssh prints is read\.)$/, "R93's failure");
  const e = grab("- **(e) row 10 #2's stdin,**", /^- \*\*\(e\) row 10 #2's stdin,\*\* (in PF9: Invoke-Native sends one sample key line \(`ssh-ed25519 ` and the last field of pf15\.line\) to node on its stdin\. node must get exactly those bytes and one CR LF or LF\.) .+ A (failure prints PF9's text with `<command>` as the block's `stdin_name`\.)$/, "R93's (e)");
  const p = b.preflight;
  assert.deepEqual(Object.keys(p), ["jump_config", "copy", "jump_lines", "c_args", "d_args", "what", "stdin_args", "stdin_name"], "R93's data: its eight fields");
  assert.equal(p.jump_config, conf[2], "R93: the jump config's name");
  const jumpHost = p.jump_lines[0].match(/^Host (\S+)$/)[1];
  assert.deepEqual([p.c_args, p.d_args], [["-F", "<jump-config>", jumpHost, "exit"], ["-F", "<jump-config>", `${R1F.block.replay.key.split(" ")[0]}:x`, "<copy>"]], "R93: (c) goes to the jump's second host, (d) copies from the fetch's host");
  assert.ok(p.jump_lines.includes(`  ProxyJump ${R1F.block.replay.key.split(" ")[0]}`), "R93: the jump goes through R81's fetch host");
  assert.deepEqual(p.jump_lines.filter((l) => /<[^>]+>/.test(l)), ["  HostName <LG>", "  UserKnownHostsFile <known_hosts>", "  GlobalKnownHostsFile <known_hosts>"], "R93: the jump lines' three places to fill");
  assert.deepEqual(Object.keys(p.what), ["c", "d"], "R93: its two <what> phrases");
  assert.deepEqual([p.stdin_args[0], p.stdin_args.length, p.stdin_name], ["-e", 2, "the input line of run 10 #2"], "R93 (e): node's script and the name it prints");
  for (const x of [...p.jump_lines, ...p.c_args, ...p.d_args, ...p.stdin_args]) assert.ok(isAscii(x) && !x.includes('"') && !x.includes("\\"), `R93: no double quote and no backslash: ${x}`);
  return {
    precedence: prec[1],
    r88: { words: `${r88[1]} It keeps ${r88[4]}` },
    r89: { words: r89[1], rule: rule89[1], budget: `The budget ${budget89[1]}`, field: budget89[4], row8: `Row 8 ${row8[1]}`, one_try: `18 #1 stays one try: ${one18[1]}`, prefix_why: { "run 19 #1": prefix[2], "run 16 #2": prefix[4] } },
    r90: { row1a: row1a[1], row2: row2[1] },
    r91: { words: r91[1], id: r91[2] },
    r93: { config: conf[1], cd: cd[1], failure: `A failure ${fail[1]}`, e: `${e[1]} A ${e[2]}` },
  };
})();
// The cells R1-FIX2 changes: row 11's command, pass and stop (R88: no quoted text is left in its stop cell, so run.rows
// loses it), rows 16 and 19's sends (R89's prefixes, in addenda 2 and 3's rows), rows 1a, 2 and 3's pass cells (R90,
// R91; x3-login is a script text, as x3-image is) and PF9's (R93 (e)).
const RULED14 = [
  { table: "run", row: "11", column: "command", ruling: "R88", words: "R88's host", from: FIX2B.row11.command_from, to: FIX2B.row11.command_to },
  { table: "run", row: "11", column: "pass", ruling: "R88", words: "R88's, the whole cell", from: "`200`; **a failure stops** `[rev 3]`", to: `R88: "${FIX2.r88.words}" \`[R88]\`` },
  { table: "run", row: "11", column: "stop", ruling: "R88", words: "R88's \"Its stop text leaves run.rows\"", from: `"${FIX2B.row11.stop_gone}" \`[rev 3]\``, to: "none: the run goes on (R88) `[R88]`" },
  { table: "ruled", row: "16", column: "command", ruling: "R89", words: "R89's prefix (command_prefix)", from: "`R1SH chain server`", to: `\`${FIX2B.command_prefix["run 16 #2"]}R1SH chain server\`` },
  { table: "ruled3", row: "19", column: "command", ruling: "R89", words: "R89's prefix (command_prefix)", from: "`setsid nohup R1SH collect < /dev/null > OUT/run-collect.out 2>&1 &`", to: `\`${FIX2B.command_prefix["run 19 #1"]}setsid nohup R1SH collect < /dev/null > OUT/run-collect.out 2>&1 &\`` },
  { table: "run", row: "1a", column: "pass", ruling: "R90", words: "R90's row 1a words, appended", append: `; R90: "${FIX2.r90.row1a}" \`[R90]\`` },
  { table: "run", row: "2", column: "pass", ruling: "R90", words: "R90's row 2 words, appended", append: `; R90: "${FIX2.r90.row2}" \`[R90]\`` },
  { table: "run", row: "3", column: "pass", ruling: "R91", words: "R91's words, appended", append: `; R91: "${FIX2.r91.words}" \`[R91]\`` },
  { table: "PF", row: "PF9", column: "pass", ruling: "R93", words: "R93 (e)'s words, appended", append: `; R93 (e): "${FIX2.r93.e}" \`[R93]\`` },
];
for (const rule of RULED14) applyCell(rule.table, { run: runById, ruled: ruledById, ruled3: ruled3ById, PF: pfById }[rule.table], rule);

// ---- C2's texts, C3's and C6's words -------------------------------------------------------------------------------
const C = (n) => join1(bullet(S.rev4, `C${n} (`));
const c2 = C(2);
const C2_TEXTS = { "19": c2.match(/Row 19 reads: '(.+?)' - Row 21/)[1], "21": c2.match(/Row 21 reads: '(.+)'"$/)[1] };
const C3_LINE = C(3).match(/The dropped list says: '([^']+)'\./)[1];
const c6 = C(6);
const C6_1 = c6.match(/- \(1\) '(.+?)' - \(2\)/)[1];
const C6_2 = c6.match(/- \(2\) '(.+?)' - \(3\)/)[1];
const C6_3 = c6.match(/- \(3\) (T2 \(v\), whole)\./)[1];

// ---- stop texts ----------------------------------------------------------------------------------------------------
const unmd = (s) => s.replaceAll("**", "").replace(/\s+/g, " ").trim();
/** Who speaks a quoted text: r1.sh (cited inside a parenthesis that names r1.sh's lines), a summary line, the
 * README, or the script itself (a stop or the end line it prints). */
function role(cell, at, label) {
  // The cell's parentheses, matched with the quoted texts blanked (a quote may hold one, as "bring-up stopped (C5)").
  const masked = cell.replace(/"[^"]*"/g, (q) => " ".repeat(q.length));
  const open = [];
  let inR1 = false;
  for (let i = 0; i < masked.length; i++) {
    if (masked[i] === "(") open.push(i);
    if (masked[i] === ")") {
      const a = open.pop();
      if (a < at && i > at && /r1\.sh:\d/.test(cell.slice(a, i))) inR1 = true;
    }
  }
  if (inR1) return "r1.sh's message";
  if (/is a summary line \($/.test(label)) return "summary line";
  if (/the README's$/.test(label)) return "README";
  return "printed";
}
/** A stop cell's quoted texts, each with the cell's words before it; "Both end" composes the texts before it. */
function stopTexts(cell) {
  const out = [];
  let last = 0;
  for (const m of cell.matchAll(/"([^"]*)"/g)) {
    const label = unmd(cell.slice(last, m.index)).replace(/[:/]\s*$/, "").trim();
    last = m.index + m[0].length;
    if (label === "Both end") {
      for (const t of out) t.full = `${t.text} ${m[1]}`;
      continue;
    }
    out.push({ label, text: m[1], full: m[1], role: role(cell, m.index, label) });
  }
  for (const t of out) {
    t.placeholders = [...t.full.matchAll(/<[^>]+>/g)].map((m) => m[0]);
    if (!isAscii(t.full)) t.non_ascii = nonAscii(t.full);
  }
  return out;
}

// ---- which spans are commands, and their sides -----------------------------------------------------------------------
// [span index in the column, side, flag]: flag "fragment" (a call's part, not a whole call) or "README" (his step).
const PICK = {
  run: {
    // R85 (set 4): row 3's third span is 'run 3 #3' (RS's version) and row 9's eighth 'run 9 #7' (LG's), RULED13's.
    1: [[0, "laptop"]], 2: [[0, "laptop"], [1, "laptop", "fragment"]], 3: [[0, "RS"], [1, "RS"], [2, "RS"]], 4: [[0, "RS"]],
    6: [[0, "RS"], [1, "RS"]], 7: [[0, "RS"]], 8: [[0, "laptop"]],
    9: [[1, "LG"], [2, "LG"], [3, "LG"], [4, "LG"], [5, "LG"], [6, "LG"], [7, "LG"]],
    10: [[0, "RS"], [2, "LG"], [3, "RS"]], 11: [[0, "LG"]], 12: [[0, "RS"], [1, "RS"]], 13: [[0, "LG"], [1, "RS"]],
    14: [[0, "RS"], [1, "RS"]], "14s": [[0, "RS"]], 15: [[0, "RS"]], "15b": [[0, "RS"]],
    16: [[0, "RS"], [1, "RS"], [1, "RS", "polled", "pass"]], 17: [[0, "laptop"]], 18: [[1, "RS"]], "19a": [[0, "RS"]],
    19: [[0, "RS"]], 20: [[0, "RS"]], 21: [[0, "laptop"], [1, "laptop"]], 22: [[0, "laptop"]], 23: [[0, "laptop"]],
    // U3m's reads: one command each, on RS.
    "10r": [[0, "RS"]], "12r": [[0, "RS"]], "13r": [[0, "RS"]], "14r": [[0, "RS"]], "16r": [[0, "RS"]], "18r": [[0, "RS"]], "19r": [[0, "RS"]],
  },
  pf: {
    PF0: [[0, "laptop", "README"], [1, "laptop", "README"]], PF1: [[0, "laptop"], [1, "laptop"]], PF2: [[0, "laptop"]],
    PF3: [[0, "laptop", "fragment"]], PF4: [[0, "laptop", "fragment"]], PF6: [[0, "laptop"], [1, "laptop"], [2, "laptop"]],
    PF8: [[0, "laptop"]], PF9: [[0, "laptop"]], PF10: [[0, "laptop"], [1, "laptop", "fragment"]],
  },
};
/** The side the cell's own words give the span: "(local)", or the last "on RS" / "on LG" / "on `npt-lg`" before it. */
function sideInCell(tableName, cell, sp) {
  if (tableName === "pf") return "laptop";
  const before = cell.slice(0, sp.start);
  if (/^\(local\)/.test(cell)) return "laptop";
  const on = [...before.matchAll(/\bon (RS|LG|`npt-lg`)/g)].at(-1);
  return on ? (on[1] === "RS" ? "RS" : "LG") : "RS";
}
const SECTION1 = new Set(S.u14.lines.join("\n").match(/"id": "([A-Z]\d{1,2})"/g).map((m) => m.slice(7, -1)));
/** Section-1 row ids a cell names as `row X` / `rows X, Y and Z` / `rows X-Y` (never C1-C12 tags or N ids). */
function rowRefs(text) {
  const out = [];
  for (const m of text.matchAll(/\brows? ((?:[A-Z]\d{1,2}(?:-[A-Z]?\d{1,2})?)(?:(?:, and |, | and |\/)[A-Z]\d{1,2}(?:-[A-Z]?\d{1,2})?)*)/g)) {
    for (const part of m[1].split(/, and |, | and |\//)) {
      const r = part.match(/^([A-Z])(\d{1,2})(?:-[A-Z]?(\d{1,2}))?$/);
      for (let k = Number(r[2]); k <= Number(r[3] ?? r[2]); k++) out.push(`${r[1]}${k}`);
    }
  }
  for (const id of out) assert.ok(SECTION1.has(id), `a section-1 row: ${id}`);
  return [...new Set(out)];
}
const nRefs = (text) => [...new Set([...text.matchAll(/\bN(\d{1,2})\b/g)].map((m) => `N${m[1]}`))].filter((n) => nById.has(n));
const expand = (t) => t.replace(/\bR1SH\b/g, EXPAND.R1SH).replace(/\bOUT\b/g, EXPAND.OUT);

const commands = {};
const rowsOut = {};
// Addendum 2's rows: [span index, side, flag, column, key number]; a call that left keeps its number unused.
const PICK2 = {
  5: [], 12: [[1, "RS", null, null, 2]], 14: [[1, "RS", null, null, 2]], "14s": [[0, "RS"]], 15: [[0, "RS"]],
  16: [[1, "RS", null, null, 2], [1, "RS", "polled", "pass", 3]], 19: [[0, "RS", null, null, 1], [2, "RS", null, null, 2]],
  "19a": [], "20m": [[0, "RS"]], 21: [[0, "laptop"], [1, "laptop"]], 24: [],
  "10r": [[0, "RS"]], "12r": [[0, "RS"]], "13r": [[0, "RS"]], "14r": [[0, "RS"]], "16r": [[0, "RS"]], "18r": [[0, "RS"]], "19r": [[0, "RS"]],
};
function addRow(tableName, row, cols, label = tableName === "run" ? "U1.1" : "U1.3") {
  const key0 = tableName === "run" ? `run ${row.id}` : row.id;
  const ruledRun = tableName === "run" && /^U3m addendum [23]$/.test(label);
  const picks = (ruledRun ? PICK2 : PICK[tableName])[row.id] ?? [];
  assert.ok(!ruledRun || PICK2[row.id], `${label}'s row ${row.id} has its picks`);
  const cmdKeys = [];
  for (const [n, [idx, side, flag, column, num]] of picks.entries()) {
    const col = column ?? "command";
    const all = spans(row[col]);
    const sp = all[idx];
    assert.ok(sp, `${key0}: span ${idx} of ${col}`);
    if (col === "command") assert.equal(sideInCell(tableName, row[col], sp), side, `${key0} #${n + 1}: the cell's words give side ${side}`);
    const next = all[idx + 1]?.start ?? row[col].length;
    const after = row[col].slice(sp.end, next);
    const before = row[col].slice(all[idx - 1]?.end ?? 0, sp.start);
    const key = `${key0} #${num ?? n + 1}`;
    assert.ok(!commands[key], `${key}: one command per key`);
    const e = { row: row.id, table: label, side, from_column: col, span: idx, template: sp.text };
    if (side === "RS" || side === "LG") {
      e.command = expand(sp.text);
      e.placeholders = [...new Set([...e.command.matchAll(/<[A-Za-z][A-Za-z0-9._-]*>/g)].map((m) => m[0]))];
      for (const p of e.placeholders) assert.ok(VALUES[p] && p !== "<publine>", `${key}: placeholder ${p} is one of the fourth pass's values`);
      const stdin = before.match(/with `(<[^>]+>)` as stdin/);
      if (stdin) e.stdin = stdin[1];
      assert.ok(!e.command.includes('"'), `${key}: no double quote (N30)`);
      assert.ok(!e.command.includes("\\"), `${key}: no backslash (N30)`);
      assert.ok(isAscii(e.command), `${key}: ASCII`);
      if (label.startsWith("U3m addendum") && /r$/.test(row.id)) {
        // A read: its closing token's id and answers come from its own text (`a=<answer>`, `echo read <id>: $a`).
        const id = e.command.match(/; echo read ([0-9]+r): \$a$/);
        assert.ok(id && id[1] === row.id, `${key}: it closes with its own token, read ${row.id}`);
        assert.ok(!/r1\.sh/.test(e.command), `${key}: never the literal text of r1.sh's name (the pgrep self-match)`);
        e.read = { id: id[1], answers: [...new Set([...e.command.matchAll(/\ba=([a-z-]+)/g)].map((m) => m[1]))], token: `read ${id[1]}: <answer>` };
      }
    } else if (tableName === "run" && /^ssh\.exe /.test(sp.text) && sp.text !== R1F.r81.call) {
      // A laptop ssh.exe call whose words after the host alias are a remote command (row 8): that command is the entry.
      // R81's fetch call (row 2) is no remote command: a laptop call, as row 1's curl is ($Commands gains no key for it).
      const m = sp.text.match(/ npt-(rs|lg) (.+)$/);
      assert.ok(m, `${key}: ssh.exe call with a remote command`);
      Object.assign(e, { side: m[1].toUpperCase(), command: m[2], placeholders: [], laptop_call: sp.text, derived: "the words after the host alias in U1's laptop call" });
    } else {
      e.elided = sp.text.includes("…");
      if (!isAscii(sp.text)) e.non_ascii = nonAscii(sp.text);
    }
    if (flag === "fragment") e.fragment = true;
    if (flag === "README") e.readme = true;
    if (flag === "polled") e.polled = true;
    const ns = nRefs(after.split(";")[0]);
    if (ns.length) e.n_ids = ns;
    commands[key] = e;
    cmdKeys.push(key);
  }
  const text = Object.values(row).join(" ");
  const out = { table: label };
  for (const c of cols.slice(1)) out[c] = row[c];
  out.rows = rowRefs(`${row.step} ${row.command}`);
  out.n_ids = nRefs(text);
  out.commands = cmdKeys;
  out.stop_texts = stopTexts(tableName === "run" ? row.stop : row.fail);
  // A step that is his README step alone (PF0: he checks the script's hash before it runs) has its text in the README.
  if (picks.length && picks.every((p) => p[2] === "README")) for (const t of out.stop_texts) t.role = "README";
  const path = (tableName === "run" ? row.stop : "").match(/^a miss: path (M\d) below/);
  if (path) out.stop_path = `path ${path[1]}`;
  rowsOut[key0] = out;
}
// Addendum 2's rows win by id over U1.1 (after the U3a ruling's edits) and over the first addendum; 20m comes after 20.
const byIdRuled = new Map(ruled.map((r) => [r.id, r]));
const RULED3_IDS = new Set(ruled3.map((r) => r.id));
for (const r of ruled3) byIdRuled.set(r.id, r);
const labelOf = (id, base) => (RULED3_IDS.has(id) ? "U3m addendum 3" : RULED_IDS.has(id) ? "U3m addendum 2" : base);
const finalRun = [];
for (const r of runRows) {
  finalRun.push(byIdRuled.get(r.id) ?? r);
  if (r.id === "20") finalRun.push(byIdRuled.get("20m"));
}
for (const r of finalRun) addRow("run", r, RUN_COLS, labelOf(r.id, "U1.1"));
for (const r of readRows) addRow("run", byIdRuled.get(r.id) ?? r, RUN_COLS, labelOf(r.id, "U3m addendum"));
// The ruled strings, byte for byte against the ruling's blocks.
const tplOf = (k) => commands[k].template;
const RULED_STRINGS = [
  ["run 19 #2", "R14", tplOf("run 19 #2") === B_R14[0]],
  ["run 14s #1", "R21 (replacing R17's)", tplOf("run 14s #1") === B_R21[0]],
  ["run 20m #1", "R21 (replacing R15's)", tplOf("run 20m #1") === B_R21[1]],
  ["run 19r #1", "R13", tplOf("run 19r #1").includes(B_R13[1]) && !tplOf("run 19r #1").includes(B_R13[0]) && tplOf("run 19r #1").includes("for f in run-collect.out run-collect-2.out r1/collect")],
  ["run 13r #1", "point 10 (13r)", tplOf("run 13r #1").includes(B_13R[1]) && !tplOf("run 13r #1").includes(B_13R[0])],
  ...B_R18.map((l) => {
    const m = l.match(/^(run \S+ #1):\s+(.+?)\s+->\s+(.+)$/);
    return [m[1], "R18", tplOf(m[1]).includes(m[3]) && !tplOf(m[1]).includes(m[2])];
  }),
  ["run 14r #1", "R8", tplOf("run 14r #1").includes("ls -Ap r1/probe") && !tplOf("run 14r #1").includes("ls -A r1/probe ")],
];
for (const [k, r, ok] of RULED_STRINGS) assert.ok(ok, `${k}: the ruling's ${r} string, byte for byte`);
for (const k of ["run 12 #1", "run 14 #1", "run 16 #1", "run 19a #1"]) assert.ok(!commands[k], `${k} has left the command list (point 1)`);
for (const r of pfRows) addRow("pf", ruled3Pf.find((x) => x.id === r.id) ?? r, PF_COLS, ruled3Pf.some((x) => x.id === r.id) ? "U3m addendum 3" : "U1.3");
// PF13 runs row 1's call (its cell: "row 1's `curl.exe` call").
assert.match(pfById.get("PF13").command, /^row 1's `curl\.exe` call$/);
rowsOut.PF13.same_as = "run 1 #1";
// R83: PF15's row, the ruling's (no N id, no row tag, no command of U1's tables: its calls are R81's function and
// Write-SshConfig's own output); its printed text is the JSON block's.
rowsOut.PF15 = {
  table: "Ruling: R1's first attempt, row 2's key read and PF15 (R83)",
  step: R1F.block.preflight.steps.PF15.name[0].toUpperCase() + R1F.block.preflight.steps.PF15.name.slice(1),
  // R93 ("Ruling: R1-FIX2, ..."): two more parts, the jump and the copy, each after a fresh known_hosts.
  rule: `${R1F.r83.words} R93: "${FIX2.r93.config} (c) the jump, (d) the copy: ${FIX2.r93.cd} ${FIX2.r93.failure}"`,
  rows: [], n_ids: [], commands: [],
  stop_texts: [{ label: "", text: R1F.block.preflight.steps.PF15.text, full: R1F.block.preflight.steps.PF15.text, role: "printed", placeholders: R1F.block.preflight.steps.PF15.placeholders, words: "R83's", ruling: "R83" }],
};
// ---- R23: the decision table, written out per context (reads.decide), its texts and its limits ----------------------
const DECIDE_HEAD = "| Read (for step) | Answer | A: never sent | B: sent now | C: sent before |";
const decideRows = table(S.rulingOpens, DECIDE_HEAD, 5);
const ANSWERS = Object.fromEntries(readRows.map((r) => [r.id, commands[`run ${r.id} #1`].read.answers]));
const CTX = ["A", "B", "C"];
const raw = [];
let last = null;
for (const [readCell, answerCell, a, b, c] of decideRows) {
  const m = readCell.match(/^(\d+r)(?: \((row [^)]+)\))?$/);
  assert.ok(m && ANSWERS[m[1]], `a read: ${readCell}`);
  const step = m[2] ? m[2].replace(/ #.*$/, "") : (last?.read === m[1] ? last.step : null);
  assert.ok(step, `${readCell}: its step`);
  last = { read: m[1], step };
  raw.push({ read: m[1], step, readCell, answerCell, cells: { A: a, B: b, C: c } });
}
// R31: 19r's `live` limit, in R23's table: "until D - 0:10" becomes "until D - 0:03" (its one cell; B and C copy A).
{
  const hits = raw.flatMap((r) => CTX.filter((x) => r.read === "19r" && r.cells[x].includes(`poll ${U4B1.from31};`)).map((x) => [r, x]));
  assert.equal(hits.length, 1, "R31: 19r's live cell, once");
  for (const [r, x] of hits) r.cells[x] = r.cells[x].replace(`poll ${U4B1.from31};`, `poll ${U4B1.to31};`);
}
const listed = (read, step) => raw.filter((r) => r.read === read && r.step === step).flatMap((r) => (r.answerCell === "any other" ? [] : answersOf(r)));
function answersOf(r) {
  if (r.answerCell === "any other") return ANSWERS[r.read].filter((x) => !listed(r.read, r.step).includes(x));
  const as = r.answerCell.split(/ \/ | or /);
  for (const x of as) assert.ok(ANSWERS[r.read].includes(x), `${r.read}: answer ${x}`);
  return as;
}
const TEXTS = (() => {
  const at = opensLines.findIndex((l) => l.startsWith("**The texts, exact**"));
  const out = {};
  const items = [];
  for (const l of opensLines.slice(at + 1)) {
    if (l.startsWith("- \`x")) items.push([l]);
    else if (/^ {2}\S/.test(l) && items.length) items.at(-1).push(l.trim());
    else if (items.length && l.trim() === "") break;
  }
  for (const it of items.map((x) => x.join(" "))) {
    const m = it.match(/^- \`(x[0-9a-z-]+)\`(?: \((new|R20)\))?: "(.+)"$/);
    assert.ok(m, `a text: ${it.slice(0, 60)}`);
    out[m[1]] = { text: m[3], ...(m[2] === "new" ? { new: true } : {}), ...(m[2] === "R20" ? { ruling: "R20" } : {}) };
  }
  return out;
})();
// "Ruling: X14-19A" (addendum 4): its one new text, and where the answer uses it (a read at a step), word for word.
const X1419A = (() => {
  const ls = S.rulingX.lines;
  const at = ls.findIndex((l) => l.startsWith("- **The text, exact**"));
  assert.ok(at > 0, "X14-19A: its text bullet");
  const item = [ls[at + 1]];
  for (let j = at + 2; j < ls.length && /^ {4}\S/.test(ls[j]); j++) item.push(ls[j].trim());
  const m = item.map((l) => l.trim()).join(" ").match(/^- `(x[0-9a-z-]+)` \(new\): "(.+)"$/);
  assert.ok(m, "X14-19A: `<id>` (new): \"<text>\"");
  const answer = join1(bullet(S.rulingX, "The answer, its words"));
  const use = answer.match(/Your new text `(x[0-9a-z-]+)`, "(.+?)", is used for every could-not-read and unlisted (\d+r) answer at (row \d+[a-z]?), and the stop path is unchanged\./);
  assert.ok(use, "X14-19A: the answer's sentence of use");
  assert.equal(use[1], m[1], "X14-19A: the answer names the text's id");
  assert.equal(use[2], m[2], "X14-19A: the answer's text equals the exact text, word for word");
  return { id: m[1], text: m[2], read: use[3], step: use[4] };
})();
assert.ok(!TEXTS[X1419A.id], `${X1419A.id} is new`);
TEXTS[X1419A.id] = { text: X1419A.text, new: true, ruling: "X14-19A" };
const cnrText = (read, step) => {
  if (read === X1419A.read && step === X1419A.step) return X1419A.id;
  return TEXTS[`x${read.slice(0, -1)}-cnr`] ? `x${read.slice(0, -1)}-cnr` : `x${read.slice(0, -1)}`;
};
const resolveCell = (cells, ctx) => {
  const t = cells[ctx];
  if (t === "the same" || t === "as A") return { text: cells.A, copied_from: "A" };
  if (t === "as B" || t === "(as B)") return { text: cells.B, copied_from: "B" };
  return { text: t };
};
const fields = (read, step, action) => {
  const texts = [...action.matchAll(/\`(x[0-9a-z-]+)\`/g)].map((x) => x[1]);
  for (const t of texts) assert.ok(TEXTS[t], `${read} ${step}: the text ${t}`);
  const sends = [...action.matchAll(/send (row \d+[a-z]? #\d+)/g)].map((x) => x[1].replace(/^row /, "run "));
  if (/send it again, once/.test(action)) sends.push(`run ${step.slice(4)} #1`);
  return { texts, sends, never_again: /never again/.test(action) };
};
const DECIDE = [];
const push = (e) => DECIDE.push({ read: e.read, step: e.step, answer: e.answer, context: e.context, any_block: e.any_block ?? "any", ...e });
for (const r of raw) {
  const answers = answersOf(r);
  for (const ctx of CTX) {
    const { text, copied_from } = resolveCell(r.cells, ctx);
    assert.ok(!/^(the same|as [AB]|\(as B\))$/.test(text), `${r.read} ${ctx}: written out`);
    for (const answer of answers) {
      const base = { read: r.read, step: r.step, answer, context: ctx, table_row: `${r.readCell} | ${r.answerCell}`, ...(copied_from ? { copied_from } : {}) };
      if (text === "\u2014" || /^\(.+\)$/.test(text)) {
        push({ ...base, applies: false, action: text });
        continue;
      }
      // One cell for several answers: "once: pass. none or more: stop `x10`".
      let action = text;
      const clauses = text.split(/\. (?=[a-z-]+(?: or [a-z-]+)*: )/);
      if (answers.length > 1 && clauses.length > 1) {
        const mine = clauses.find((cl) => cl.split(": ")[0].split(" or ").includes(answer));
        assert.ok(mine, `${r.read} ${ctx} ${answer}: its clause`);
        action = mine.slice(mine.indexOf(": ") + 2).replace(/\.$/, "");
      }
      const ab = answer === "none" ? action.match(/^any-block none: (.+?)\. any-block live: (.+)$/) : null;
      if (ab) {
        push({ ...base, any_block: "none", applies: true, action: ab[1], ...fields(r.read, r.step, ab[1]) });
        push({ ...base, any_block: "live", applies: true, action: ab[2], ...fields(r.read, r.step, ab[2]) });
      } else push({ ...base, applies: true, action, ...fields(r.read, r.step, action) });
    }
  }
}
// The rest of each read's answers at each step, and could-not-read: the table's own rules for every cell.
const CELL_RULES = RULED3_RULES[2].replace(/^\*\*The table's rules for every cell \(R23\):\*\* /, "").split(/ (?=[A-Z"][^ ]* )/);
void CELL_RULES;
const steps = [...new Set(raw.map((r) => `${r.read}|${r.step}`))].map((k) => k.split("|"));
for (const [read, step] of steps) {
  const done = new Set(raw.filter((r) => r.read === read && r.step === step).flatMap(answersOf));
  for (const ctx of CTX) {
    const applies = DECIDE.some((e) => e.read === read && e.step === step && e.context === ctx && e.applies);
    for (const answer of ANSWERS[read].filter((x) => !done.has(x))) {
      const by = `R23: an answer a cell does not list is could-not-read${cnrText(read, step) === X1419A.id && applies ? "; X14-19A" : ""}`;
      push({ read, step, answer, context: ctx, applies, action: applies ? `could-not-read (an answer a cell does not list), then stop \`${cnrText(read, step)}\`` : "\u2014", by, ...(applies ? fields(read, step, `\`${cnrText(read, step)}\``) : {}) });
    }
    // R36: for 18r, could-not-read at its limit prints x18-cnr and goes on to rows 19a-24; it is no stop.
    const r36 = read === "18r" && applies;
    const by = `R23: could-not-read${cnrText(read, step) === X1419A.id && applies ? "; X14-19A" : ""}${r36 ? "; R36" : ""}`;
    const then = r36 ? `then \`${cnrText(read, step)}\`, rows 19a-24; no stop (R36)` : `then stop \`${cnrText(read, step)}\``;
    push({ read, step, answer: "could-not-read", context: ctx, applies, action: applies ? `retried every 30 s inside the cell's limit (5 minutes where the row says "the script's own"), ${then}` : "\u2014", by, ...(applies ? fields(read, step, `\`${cnrText(read, step)}\``) : {}) });
  }
}
{
  const keys = DECIDE.map((e) => `${e.read}|${e.step}|${e.answer}|${e.context}|${e.any_block}`);
  assert.equal(new Set(keys).size, keys.length, "reads.decide: one entry per read, step, answer, context and any-block");
  assert.ok(!JSON.stringify(DECIDE).includes("the same"), "reads.decide holds no \"the same\"");
  const used = new Set(DECIDE.flatMap((e) => e.texts ?? []));
  for (const id of Object.keys(TEXTS)) assert.ok(used.has(id), `the text ${id} is used`);
}
// Every text not marked new is a row's own stop text, word for word.
const allStop = new Set(Object.values(rowsOut).flatMap((r) => (r.stop_texts ?? []).map((t) => t.full)));
for (const [id, t] of Object.entries(TEXTS)) if (!t.new) assert.ok(allStop.has(t.text), `${id} is a row's own text`);
// And the converse: every text a read row prints is one of the table's (a cell may not carry a text the table never gives).
const tableTexts = new Set(Object.values(TEXTS).map((t) => t.text));
for (const r of readRows) for (const t of rowsOut[`run ${r.id}`].stop_texts) if (t.role === "printed") assert.ok(tableTexts.has(t.full), `run ${r.id}'s text is the table's: ${t.full.slice(0, 50)}`);
// The limits: the builder list's line, the cell rule on B and C, and the anchor for A.
const limLine = (() => {
  const ls = S.rulingOpens.lines;
  const i = ls.findIndex((l) => l.trimStart().startsWith("- \`reads.limits\`: "));
  assert.ok(i > 0, "the ruling's reads.limits line");
  const out = [ls[i].trim()];
  for (let j = i + 1; j < ls.length && /^ {4,}\S/.test(ls[j]) && !/^\s*- /.test(ls[j]); j++) out.push(ls[j].trim());
  const line = out.join(" ").replace(/^- \`reads\.limits\`: /, "");
  // R31: reads.limits' 19r, as in the table.
  assert.equal(line.split(`19r ${U4B1.from31};`).length, 2, "R31: reads.limits' 19r, once");
  return line.replace(`19r ${U4B1.from31};`, `19r ${U4B1.to31};`);
})();
const LIM = Object.fromEntries(limLine.replace(/\.$/, "").split("; ").map((x) => {
  const m = x.match(/^(\d+r|could-not-read) (.+)$/);
  assert.ok(m, `a limit: ${x}`);
  return [m[1], m[2]];
}));
const anchorReads = ANCHOR.match(/the (\d+r), (\d+r) and (\d+r) \`live\` limits count from (this start's first read of that step)\./);
assert.ok(anchorReads, "the anchor's reads");
const READS_LIMITS = {
  live: Object.fromEntries(Object.entries(LIM).filter(([k]) => k !== "could-not-read")),
  could_not_read: LIM["could-not-read"],
  retry: "every 30 s",
  counted_from: {
    A: { reads: anchorReads.slice(1, 4), from: anchorReads[4], also: ANCHOR.split(". ").slice(1).join(". ") },
    B: "this start's send",
    C: "the journal's send time",
  },
  source: [limLine, RULED3_RULES[2].includes("Limits count from this start's send in B, and from the journal's send time in C.") ? "Limits count from this start's send in B, and from the journal's send time in C." : null, ANCHOR],
};
assert.ok(READS_LIMITS.source[1], "the table's rule on B and C");
const toAscii = (t) => t.replace(/[\u0080-\uffff]/g, (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, "0")}`);
const READS_EMBED = toAscii(JSON.stringify({ decide: DECIDE, texts: TEXTS, limits: READS_LIMITS }));
assert.ok(/^[\x20-\x7e]+$/.test(READS_EMBED), "reads.embed is printable ASCII");
// U1.3's replay branch for a resume, its steps as R14 rules them.
const u13Resume = S.u13.lines.find((l) => l.startsWith("- **Resume, in T4's three states**"));
assert.ok(u13Resume && u13Resume.includes("(bringup, the trial, a chain, collect)"), "U1.3's resume branch");
rowsOut.PF12.resume_steps = { u13: "(bringup, the trial, a chain, collect)", ruled: RULED_U13, source: "U3m addendum 2 (R14)" };
for (const p0 of pathRows) {
  const p = ruled3Paths.find((x) => x.id === p0.id) ?? p0;
  rowsOut[`path ${p.id}`] = { table: p === p0 ? "U1.1 (C4's miss paths)" : "U3m addendum 3", at: p.at, follows: p.follows, stop: p.stop, stop_texts: stopTexts(p.stop) };
}

// The stop texts C2 words: rows 19 and 21 hold them exactly.
for (const [row, text] of Object.entries(C2_TEXTS)) {
  assert.deepEqual(rowsOut[`run ${row}`].stop_texts.map((t) => t.full), [text], `run ${row}'s stop text is C2's`);
  rowsOut[`run ${row}`].stop_texts[0].words = "C2's";
}
// R44: row 20's one text is the ruling's new `x20-cnr`.
{
  const t20 = rowsOut["run 20"].stop_texts;
  assert.deepEqual(t20.map((t) => [t.label, t.full, t.role]), [["", U4B2.r44.text, "printed"]], "run 20: R44's text, printed");
  Object.assign(t20[0], { id: U4B2.r44.id, words: "R44's", ruling: "R44" });
}
for (const r of Object.values(rowsOut)) for (const t of r.stop_texts) t.words ??= "the table's";
// R62 and R64: run 6 #1 and run 9 #5 are R62's command; `run 6 #2` and `run 9 #6` are unchanged (a tag written as a
// code span in a command cell would become a command: none is).
for (const k of ["run 6 #1", "run 9 #5"]) assert.equal(commands[k].command, U8.r62, `${k}: R62's command`);
for (const k of ["run 6 #2", "run 9 #6"]) assert.equal(commands[k].command, "sudo -n /usr/local/sbin/npt-userdata head", `${k}: unchanged (R64)`);
// R67: rows 4, 6, 7 and 9's five texts are the ruling's, each whole (row 9's "Both end" is gone), printed.
for (const [row, want] of [["4", [U8Q2.r67[4]]], ["6", [U8Q2.r67[6]]], ["7", [U8Q2.r67[7]]], ["9", [U8Q2.r67["9a"], U8Q2.r67["9b"]]]]) {
  const ts = rowsOut[`run ${row}`].stop_texts;
  assert.deepEqual(ts.map((t) => [t.full, t.text, t.role]), want.map((w) => [w, w, "printed"]), `run ${row}: R67's text(s), byte for byte`);
  for (const t of ts) Object.assign(t, { words: "R67's", ruling: "R67" });
}
// R73: row 21's two tarball copies stay its two commands (R73's words, written after them in the cell, add no
// command), and its cells now hold R73's and R72's words.
for (const [k, f] of [["run 21 #1", "r1.tar.gz"], ["run 21 #2", "trial.tar.gz"]]) assert.equal(commands[k].template, `scp.exe -F … npt-rs:/var/lib/npt/results/${f} <run>\\raw`, `${k}: unchanged (R73)`);
assert.deepEqual(rowsOut["run 21"].commands, ["run 21 #1", "run 21 #2"], "run 21: its two commands, no more (R73)");
assert.ok(rowsOut["run 21"].command.includes(U8Q5.r73.words) && !rowsOut["run 21"].command.includes("by `scp -r`") && rowsOut["run 21"].pass.includes(U8Q5.r72.words), "run 21: R73's and R72's words in its cells");
// R68 and R69: row 2's two commands, and its pass cell holds R68's prompt and R69's compare; R81: its first is the fetch
// call, a laptop call with no remote command, and its command cell is R81's.
assert.deepEqual([rowsOut["run 2"].commands, commands["run 2 #1"].template, commands["run 2 #1"].side, commands["run 2 #1"].command, rowsOut["run 2"].command], [["run 2 #1", "run 2 #2"], R1F.r81.call, "laptop", undefined, R1F.r81.cell], "run 2: its commands (R68, R69, R81)");
assert.ok(rowsOut["run 2"].pass.startsWith(`R68: he is asked "${U8Q3.prompt}"; R69: "${U8Q3.compare.words}"`) && rowsOut["run 2"].pass.includes("(rs.yaml:116-120)"), "run 2: R68's and R69's words in its pass cell");
// R77: row 17's one command is unchanged, and its pass cell is R77's words.
assert.deepEqual([rowsOut["run 17"].commands, commands["run 17 #1"].template, rowsOut["run 17"].pass], [["run 17 #1"], "ping.exe -n 100 <LG>", `R77: "${U8Q67.r77.words}" \`[R77]\``], "run 17: its command, and R77's words");

// ---- U1.4 rows.json, U1.2's N ids (R2's places) ------------------------------------------------------------------------
const u14 = jsonBlock(S.u14).value;
const rowsJson = structuredClone(u14);
const g4 = RULING.find((r) => r.row === "G4");
const g4at = rowsJson.rows.findIndex((r) => r.id === "G4");
assert.deepEqual(rowsJson.rows[g4at], g4.from, "U1.4's G4 entry is the one R3 replaces");
rowsJson.rows[g4at] = g4.to;
const partialsRule = RULING.find((r) => r.row === "partials");
assert.deepEqual(rowsJson.partials, partialsRule.from);
rowsJson.partials = partialsRule.to;
assert.deepEqual(rowsJson.rows.filter((r) => r.kind === "partial").map((r) => r.id), rowsJson.partials, "partials: rows.json's partial rows (R1)");
assert.deepEqual(rowsJson.rows.filter((r) => r.kind === "moved").map((r) => r.id), ["H5"]);
assert.deepEqual(rowsJson.moved, ["H5", "W9 (its person event)"]);
assert.ok(rowsJson.rows.find((r) => r.id === "W9").moved, "W9's moved part (R1)");
for (const id of ["W2", "W12"]) assert.equal(rowsJson.rows.find((r) => r.id === id).kind, "dropped", `${id}: a whole drop (R1)`);
const KINDS = new Set(["kept", "his", "dropped", "moved", "partial"]);
assert.ok(rowsJson.rows.every((r) => KINDS.has(r.kind)), "no row is open");
assert.equal(rowsJson.rows.length, 96);
assert.deepEqual(new Set(rowsJson.rows.map((r) => r.id)), SECTION1);
// Section 1's tables, 1A to 1H, end where section 2 starts.
const sec1Lines = readLines("#### 1A. to ### 2. (section 1's tables)", L.slice(lineOf("#### 1A."), lineOf("### 2. The hard design questions")));
const sec1List = sec1Lines.join("\n").match(/^\| [A-Z]\d{1,2} \|/gm).map((m) => m.slice(2, -2));
assert.equal(sec1List.length, 96, "section 1: 96 rows, each once");
const sec1Ids = new Set(sec1List);
assert.deepEqual(new Set(rowsJson.rows.map((r) => r.id)), sec1Ids, "rows.json's ids are section 1's 96");
rowsJson.basis = `${u14.basis}; the ruling R1-R7 (2026-12-08) applied: G4 partial (R3), the partials R1 names`;

/** U1.2's third column, read into places: the .ps1 at a PF step, a run row or a miss path; the README; tests/. */
for (const n of ruledN) {
  const i = nRows.findIndex((x) => x.id === n.id);
  assert.ok(i >= 0, `${n.id} is a U1.2 row`);
  nRows[i] = n;
  nById.set(n.id, n);
}
function places(where) {
  const p = { ps1: [], readme: [], tests: false, notes: [] };
  const runList = (s) => s.split(/, and |, | and /);
  for (const part of where.split("; ")) {
    let m;
    if ((m = part.match(/^preflight (PF\d+)(?:-(PF\d+))?(?: \(.+\))?$/))) {
      const [a, b] = [Number(m[1].slice(2)), Number((m[2] ?? m[1]).slice(2))];
      for (let k = a; k <= b; k++) (k === 0 ? p.readme : p.ps1).push(`PF${k}`);
    } else if ((m = part.match(/^run rows? ([0-9a-z, ]+?)(?: and (every never-re-issue step))?$/)) || (m = part.match(/^run rows ([0-9a-z, ]+ and [0-9a-z]+)$/))) {
      for (const r of runList(m[1])) p.ps1.push(`run row ${r}`);
      if (m[2]) p.notes.push(m[2]);
    } else if ((m = part.match(/^the stop paths (M\d) and (M\d) and row (\d+[a-z]?)$/))) {
      p.ps1.push(`path ${m[1]}`, `path ${m[2]}`, `run row ${m[3]}`);
    } else if ((m = part.match(/^paths M(\d)-M(\d)$/))) {
      for (let k = Number(m[1]); k <= Number(m[2]); k++) p.ps1.push(`path M${k}`);
    } else if (/^the README/.test(part)) {
      p.readme.push("README");
      if (part !== "the README") p.notes.push(part);
    } else if (/tests\//.test(part)) {
      p.tests = true;
      if (part !== "tests/ only") p.notes.push(part);
    } else p.notes.push(part);
  }
  for (const a of p.ps1) if (a.startsWith("run row ")) assert.ok(rowsOut[`run ${a.slice(8)}`], `a run row: ${a}`);
  return p;
}
rowsJson.n_ids = nRows.map((n) => ({ id: n.id, what: n.what, where: n.where, places: places(n.where), ...(ruledN.some((r) => r.id === n.id) ? { source: "U3m addendum 2" } : {}) }));
// Each step's N ids by U1.2's places (beside those its own cells name), for the .ps1's builder.
for (const n of rowsJson.n_ids) for (const a of [...n.places.ps1, ...n.places.readme]) {
  const key = a.startsWith("run row ") ? `run ${a.slice(8)}` : a;
  if (rowsOut[key]) (rowsOut[key].n_ids_placed ??= []).push(n.id);
}
// R2's words, checked against that reading: N10 and N29 in tests/; N30 in tests/ and PF9; N31 in the README and PF0;
// every other N id in the script.
const P = Object.fromEntries(rowsJson.n_ids.map((n) => [n.id, n.places]));
assert.ok(P.N10.tests && !P.N10.ps1.length && !P.N10.readme.length, "R2: N10 a source rule in tests/");
assert.ok(P.N29.tests && !P.N29.ps1.length && !P.N29.readme.length, "R2: N29 a test in tests/");
assert.ok(P.N30.tests && P.N30.ps1.join() === "PF9" && !P.N30.readme.length, "R2: N30 in tests/ and PF9");
assert.ok(!P.N31.tests && !P.N31.ps1.length && P.N31.readme.join() === "README,PF0", "R2: N31 in the README and PF0");
for (const n of rowsJson.n_ids) if (!["N10", "N29", "N30", "N31"].includes(n.id)) assert.ok(n.places.ps1.length > 0 && !n.places.tests, `R2: ${n.id} in the script`);
// R35 ("Ruling: U4b1's points"): a new step of his, for the README unit, before the step it names.
rowsJson.readme_steps = [{ ruling: "R35", before: U4B1.before35, text: U4B1.r35, note: "a new step of his (about half a minute); to his Advisor with READY's board post, not a drop" }];
assert.ok(rowsJson.rows.some((r) => r.kind === "his" && (r.note ?? "").startsWith(`${U4B1.before35},`)), "R35: the step it goes before is a his row");
// The README unit, set 2: the words and links his README is tested against (README_DATA).
rowsJson.readme = { ...README_DATA, r76: { words: U8Q67.r76.words, step: U8Q67.r76.step, ruling: "R76" },
  // R92: R70's paragraph with R1-FIX2's words in the place of its last sentence.
  r70: { step: U8Q3.readme.step, prompt: U8Q3.prompt, block: U8Q3.readme.block, paragraph: r92Words(U8Q3.readme.step, U8Q3.readme.paragraph), ruling: "R68, R70" },
  // R84 ("Ruling: R1's first attempt, row 2's key read and PF15"): its six blocks, each with its step, its place and
  // the ruling, and the map lines' added ids.
  ...R1F.r84.readme, r84_map: { adds: R1F.r84.map, ruling: "R84" },
  // R86 (set 2): his README's step 9 bullet and his minutes on keep, with the map line's added id.
  ...R1F86.readme,
  // R92 (R1-FIX2): its six changes, each with its step, and the line of the script's that step 12 quotes.
  r92: { ruling: "R92", entries: FIX2B.readme, quote: { step: "12", line: "3", words: FIX2B.lines["3"] } } };
// R70 and R92 against README.md: step 11's paragraph word for word; each `to` once in its step, no `from` left, and the
// new bullet first in its step.
{
  const md = readFileSync(README_PATH, "utf8");
  assert.ok(readmeUnits(md, rowsJson.readme.r70.step).includes(rowsJson.readme.r70.paragraph), "R70 and R92 in README.md: step 11's paragraph");
  const flatMd = md.replace(/\s+/g, " ");
  for (const x of FIX2B.readme) {
    const u = readmeUnits(md, x.step);
    assert.equal(u.join("\n").split(x.to).length - 1, 1, `R92 in README.md: step ${x.step}'s words, once: ${x.to.slice(0, 60)}`);
    if (x.from) assert.ok(!flatMd.split(x.to).join("").includes(x.from), `R92 in README.md: the old words are gone: ${x.from.slice(0, 60)}`);
    else assert.equal(u.filter((l) => l.startsWith("- "))[0], x.to, `R92 in README.md: step ${x.step}'s first bullet`);
  }
}
rowsJson.n_ids_rule = "R2: every N id is where U1.2's third column puts it: N10 as a source rule and N29 as a test, both in tests/; N30 in tests/ and in preflight's PF9; N31 in the README and PF0; every other N id in the script. places.ps1 lists the .ps1's anchors (PF1-PF14, `run row <id>`, `path M<n>`), places.readme the README's (PF0 is his README step), places.tests a test title in tests/; places.notes holds the column's words that name no single place, kept, not checked.";

// ---- U1.5: d1.json ---------------------------------------------------------------------------------------------------
const u15 = jsonBlock(S.u15);
const d1Items = structuredClone(u15.value);
const lm = RULING.find((r) => r.row === "results_selected.laptop_made");
assert.deepEqual(d1Items.results_selected.laptop_made, lm.from);
d1Items.results_selected.laptop_made = lm.to;
// R38 ("Ruling: U4b1's points"): N1's list adds whoami.exe and PING.EXE, the expected signer Microsoft.
const SIGNED_FROM = [...d1Items.trusted_programs.signature_checked];
for (const p of U4B1.signed) assert.ok(!SIGNED_FROM.map((x) => x.toLowerCase()).includes(p.toLowerCase()), `R38: ${p} is new to N1's list`);
d1Items.trusted_programs.signature_checked.push(...U4B1.signed);
// R81 ("ssh-keyscan goes"): ssh-keyscan.exe leaves d1's signature list, so run.signed is the JSON block's seven names.
const KEYSCAN_AT = d1Items.trusted_programs.signature_checked.indexOf("ssh-keyscan.exe");
assert.ok(KEYSCAN_AT >= 0, "R81: ssh-keyscan.exe was on N1's list");
d1Items.trusted_programs.signature_checked.splice(KEYSCAN_AT, 1);
assert.deepEqual(d1Items.trusted_programs.signature_checked, R1F.block.run.signed, "R81: run.signed is the JSON block's, byte for byte");
// R55 ("Ruling: U5's readings"): RS-LINES is a file of the folder he drops, made by the laptop at row 24.
assert.ok(!d1Items.results_selected.laptop_made.includes(U5R.r55.file), "R55: RS-LINES is new to U1.5's list");
d1Items.results_selected.laptop_made.push(U5R.r55.file);
const intro = S.u15.lines.slice(1, S.u15.lines.indexOf("```json")).join(" ").replace(/\s+/g, " ").trim();
const r7rule = RULING.find((r) => r.ruling === "R7");
once(intro, r7rule.from, "U1.5's intro");
const afterBlock = S.u15.lines.slice(u15.after + 1).join(" ").replace(/\s+/g, " ").trim();
const dep = d1Items.rows_dependent;
assert.deepEqual([...dep].sort(), rowsJson.rows.filter((r) => r.d1).map((r) => r.id).sort(), "U1.5's rows_dependent are rows.json's d1 rows");
// The index by row id, from what the block itself states: an item's `source` names a condition a row cites (C7, C6 (2));
// dropped_list_groups' keys name a T2 group or a row's part; and an item that names a row (`row X`, `rows X, Y`).
const byRow = {};
const link = (id, path, how) => ((byRow[id] ??= { kind: rowsJson.rows.find((r) => r.id === id).kind, items: [] }).items.push({ item: path, how }));
const rowText = (r) => JSON.stringify(r);
for (const [k, v] of Object.entries(d1Items)) {
  if (typeof v !== "object" || Array.isArray(v)) continue;
  for (const m of (v.source ?? "").matchAll(/\bC(\d+)(?: \((\d)\))?/g)) {
    const cond = m[2] ? `C${m[1]} (${m[2]})` : `C${m[1]}`;
    for (const r of rowsJson.rows) {
      if (!dep.includes(r.id)) continue;
      const t = rowText(r);
      if (r.group === cond || new RegExp(`\\(${cond.replace(/[()]/g, "\\$&")}\\)`).test(t)) link(r.id, k, `its source names ${cond}, which row ${r.id} cites`);
    }
  }
  for (const s of JSON.stringify(v).match(/\brows? [A-Z]\d{1,2}(?:(?:, | and )[A-Z]\d{1,2})*/g) ?? []) {
    for (const id of rowRefs(s)) if (dep.includes(id)) link(id, k, `it names row ${id}`);
  }
}
for (const r of rowsJson.rows) {
  if (!dep.includes(r.id)) continue;
  if (/\(iv\)/.test(r.group ?? "")) link(r.id, "dropped_list_groups.T2 (iv)", `row ${r.id}'s group is ${r.group}`);
}
link("W9", "dropped_list_groups.W9 PC half", "the key names row W9's PC half");
for (const id of dep) assert.ok(byRow[id]?.items.length, `d1.json: row ${id} has an item`);
const d1Json = {
  schema: 1,
  basis: "U1.5's block, R4 and R7 applied",
  note: intro.replace(r7rule.from, r7rule.to),
  cannot_change_by_data: afterBlock,
  items: d1Items,
  by_row: Object.fromEntries(dep.map((id) => [id, byRow[id]])),
  by_row_rule: "each of rows_dependent's 30 ids, linked to the items of the block that name it: by an item's source condition that the row cites in rows.json (C7, C6 (2)), by dropped_list_groups' keys (the T2 (iv) group; W9's PC half), or by the item's own words `row X`",
};

// ---- U4a: run.embed, the data rows 0 to 13 print and check (a second here-string in r1-run.ps1) ---------------------
// "Ruling: x-unexpected": its one text, checked word for word against the answer's quote.
const X_UNEXPECTED = (() => {
  const ls = S.rulingXU.lines;
  const at = ls.findIndex((l) => l.startsWith("- **The text, exact**"));
  assert.ok(at > 0, "x-unexpected: its text bullet");
  const item = [ls[at + 1]];
  for (let j = at + 2; j < ls.length && /^ {4}\S/.test(ls[j]); j++) item.push(ls[j].trim());
  const m = item.map((l) => l.trim()).join(" ").match(/^- `(x-unexpected)` \(new\): "(.+)"$/);
  assert.ok(m, "x-unexpected: `x-unexpected` (new): \"<text>\"");
  const answer = join1(bullet(S.rulingXU, "The answer, its words"));
  const q = answer.match(/Word for word: `x-unexpected`: "(.+?)" The catch writes the journal's last line first and contacts neither machine\. On screen it prints only "Last step: <row id>", plus the error's first line on his console, never into any file\. Every row's own stop text still wins inside its row\."$/);
  assert.ok(q, "x-unexpected: the answer's words, as U4a reads them");
  assert.equal(q[1], m[2], "x-unexpected: the answer's text equals the exact text, word for word");
  return { id: m[1], text: m[2] };
})();
// Rows 0 to 19a (and 1a; U4b1 adds 14 to 19a): each printed stop text, with its label and placeholders, from the
// generated rows. The rows with no printed text (14a, 14s, 16a, 17, 17b, 18a) have none here.
// Row 20 prints R44's `x20-cnr` (hand-back 3), its id kept beside its text. Row 11 prints none any more (R88).
assert.deepEqual(rowsOut["run 11"].stop_texts, [], "R88: row 11 has no stop text");
const RUN_ROW_IDS = ["0", "1", "1a", "2", "3", "4", "5", "6", "7", "8", "9", "10", "12", "13", "14", "15", "15b", "16", "18", "19", "19a", "20", "21", "22", "23", "24", "25"];
const RUN_TEXTS = Object.fromEntries(RUN_ROW_IDS.map((id) => {
  const r = rowsOut[`run ${id}`];
  assert.ok(r, `run ${id}`);
  const ts = r.stop_texts.filter((t) => t.role === "printed").map((t) => ({ label: t.label, text: t.full, placeholders: t.placeholders, ...(t.id ? { id: t.id } : {}) }));
  assert.ok(ts.length >= 1, `run ${id}: a printed stop text`);
  return [id, ts];
}));
// N28's values: each pattern, and npt_valid_ipv4's refusals as data ("a == 0 || ..." or "a == 100 && b >= 64 && ...").
const refusal = (s) => {
  const m = s.match(/^\(\((.+)\)\) && return 1$/);
  assert.ok(m, `a refusal: ${s}`);
  const any = m[1].includes(" || ");
  assert.ok(!(any && m[1].includes(" && ")), `one operator per refusal: ${s}`);
  const terms = m[1].split(any ? " || " : " && ").map((t) => {
    const x = t.match(/^([ab]) (==|>=|<=) (\d+)$/);
    assert.ok(x, `a refusal term: ${t}`);
    return { octet: x[1], cmp: x[2], n: Number(x[3]) };
  });
  return { join: any ? "any" : "all", terms };
};
// The frozen files row 0 hashes (A4, A7; U1.5's trusted_programs), found by name in the pinned tree, with their
// SHA-256s; redact-check's must be the pre-push hook's EXPECTED (the value Stop B recorded).
const SPIKE = join(REPO, "spikes", "netcode-proof");
const spikeFiles = (() => {
  const out = [];
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) { if (e.name !== "node_modules" && e.name !== "target") walk(p); } else out.push(relative(SPIKE, p).split("\\").join("/")); } };
  walk(join(SPIKE, "ops"));
  return out;
})();
const FROZEN = d1Items.trusted_programs.hash_checked_frozen_files.map((name) => {
  const hits = spikeFiles.filter((f) => f === `ops/${name}` || f.endsWith(`/${name}`));
  assert.equal(hits.length, 1, `the frozen file ${name}: found once in the pinned tree (${hits.join(", ")})`);
  const bytes = readFileSync(join(SPIKE, hits[0]));
  return { name, path: `spikes\\netcode-proof\\${hits[0].split("/").join("\\")}`, sha256: createHash("sha256").update(bytes).digest("hex") };
});
// Every pinned file run.embed is made from, with its SHA-256 (source.pinned), beside npt-lib.sh.
const PINNED_RUN = Object.fromEntries([...FROZEN.map((f) => `spikes/netcode-proof/${f.path.split("\\").slice(2).join("/")}`), "spikes/netcode-proof/ops/operator/pre-push", "spikes/netcode-proof/ops/runs/r1.sh"]
  .map((rel) => [rel, createHash("sha256").update(readFileSync(join(REPO, rel))).digest("hex")]));
{
  const expected = readFileSync(join(SPIKE, "ops", "operator", "pre-push"), "utf8").match(/^EXPECTED=([0-9a-f]{64})$/m)[1];
  assert.equal(FROZEN.find((f) => f.name === "redact-check.mjs").sha256, expected, "redact-check.mjs's SHA-256 is the pre-push hook's EXPECTED");
}
// The laptop calls rows 1 and 2 make, as U1.1 writes them: the program, then each argument (single quotes read as
// one argument). A program is named by its .exe file; the script calls it by a fixed full path.
const laptopArgs = (key) => {
  const t = commands[key].template;
  const toks = [...t.matchAll(/'([^']*)'|(\S+)/g)].map((m) => (m[1] !== undefined ? m[1] : m[2]));
  const prog = toks[0].replace(/\.exe$/, "");
  // R81: ssh for row 2's fetch call only.
  assert.ok(["curl", "ssh-keygen", "ping"].includes(prog) || (prog === R1F.r81.program && key === "run 2 #1"), `${key}: a program the script calls by full path (${toks[0]})`);
  return { program: prog, args: toks.slice(1) };
};
// U4b1: the lines the rows print that are no stop: row 16's summary line (a stopped server block, rev 3) and 17b's
// "LG is free" (C1), the words the README quotes ("LG at once when the screen says 'LG is free'").
const RUN_LINES = (() => {
  const sum = rowsOut["run 16"].stop_texts.filter((t) => t.role === "summary line");
  assert.equal(sum.length, 1, "run 16: one summary line");
  const readme = rowsOut["run 17b"].stop_texts.filter((t) => t.role === "README");
  assert.equal(readme.length, 1, "run 17b: the README's quote");
  const free = readme[0].full.match(/^LG at once when the screen says '([^']+)'$/);
  assert.ok(free, "run 17b: the screen's words inside the README's quote");
  assert.ok(rowsOut["run 17b"].pass.includes(`printed once the ping has run and every LG block of the server chain reads done or stopped`), "run 17b: when it is printed");
  // R90 and R91: the lines rows 1a and 2 print before they ask again, and row 3's once it has passed.
  return { "16": sum[0].full, "17b": free[1], ...FIX2B.lines };
})();
// R88 and R89: row 11's command asks raw.githubusercontent.com and is no retried call; every call of run.retry is one
// of the table's remote commands, and every other remote command of rows 0 to 25 is a marker read or one of the ruling's
// own exceptions (rows 4 and 9 #1, 16 #3's poll, 14s, 20 and 20m retry by themselves; 11 and 18 #1 stay one try).
assert.ok(commands["run 11 #1"].command.endsWith(` ${FIX2B.row11.command_to}`), "R88: row 11's command, its host");
{
  const remote = Object.entries(commands).filter(([k, e]) => /^run /.test(k) && (e.side === "RS" || e.side === "LG")).map(([k]) => k);
  for (const k of FIX2B.retry.calls) assert.ok(remote.includes(k), `R89: ${k} is a remote command of the table`);
  assert.deepEqual(remote.filter((k) => !FIX2B.retry.calls.includes(k) && !/^run \d+r #1$/.test(k)).sort(), ["run 11 #1", "run 14s #1", "run 16 #3", "run 18 #1", "run 20 #1", "run 20m #1", "run 4 #1", "run 9 #1"], "R89: the remote commands that stay outside the retry");
  assert.equal(commands["run 16 #2"].command, `${FIX2B.command_prefix["run 16 #2"]}${EXPAND.R1SH} chain server`, "R89: 16 #2 and its prefix");
  assert.equal(commands["run 19 #1"].command, `${FIX2B.command_prefix["run 19 #1"]}setsid nohup ${EXPAND.R1SH} collect < /dev/null > ${EXPAND.OUT}/run-collect.out 2>&1 &`, "R89: 19 #1 and its prefix");
}
// U4b1: the server chain's blocks (r1.sh:35 at the pin, the order chain-status prints) and the LG blocks row 17 waits
// for (its command cell: "every LG block (headers, probe, calibrate, ds-selftest)"), each one of the chain's.
const RUN_CHAIN = (() => {
  const sh = readFileSync(join(REPO, "spikes", "netcode-proof", "ops", "runs", "r1.sh"), "utf8");
  const server = sh.match(/^readonly SERVER_CHAIN="([a-z0-9 -]+)"$/m);
  assert.ok(server, "r1.sh: SERVER_CHAIN");
  const lg = rowsOut["run 17"].command.match(/every LG block \(([a-z0-9, -]+)\)/);
  assert.ok(lg, "run 17: the LG blocks it waits for");
  const out = { server: server[1].split(" "), lg: lg[1].split(", ") };
  for (const b of out.lg) assert.ok(out.server.includes(b), `run 17's LG block ${b} is a server-chain block`);
  return out;
})();
// R72's three names are U1.5's selected files, and its two folders U1.5's two folders, in their order.
assert.deepEqual(U8Q5.r72.fixed, d1Items.results_selected.from_rs.filter((x) => !x.endsWith("/")), "R72: its three names are U1.5's selected files");
assert.deepEqual(U8Q5.r72.pattern.match(/^\^\(([a-z0-9|]+)\)\//)[1].split("|"), d1Items.results_selected.from_rs.filter((x) => x.endsWith("/")).map((x) => x.slice(0, -1)), "R72: its two folders are U1.5's");
// R75's journal keys and 'LG is free': row 17's laptop call and 17b's screen words.
assert.equal(U8Q67.r75.free, RUN_LINES["17b"], "R75: 'LG is free' is 17b's line");
assert.ok(U8Q67.r75.done[17] === "run 17 #1" && commands["run 17 #1"], "R75: row 17's journal key is its laptop call's");
const RUN_DATA = {
  rows: RUN_TEXTS,
  // R85 (set 4): x3-image, a new script text, as the ruling writes it.
  script_texts: { [X_UNEXPECTED.id]: { text: X_UNEXPECTED.text, new: true, ruling: "x-unexpected" }, "x3-reboot": { text: U4A.x3, new: true, ruling: "R25" }, [R1F85.x3.id]: { text: R1F85.x3.text, new: true, ruling: "R85" },
    // R91: any of row 3's three calls that still ends in 255.
    [FIX2.r91.id]: { text: FIX2B.script_texts[FIX2.r91.id], new: true, ruling: "R91" },
    "x3-clock-fast": { text: U4B1.fast, new: true, ruling: "R33", placeholders: ["<m>"], when: "F above 0" }, "x3-clock-slow": { text: U4B1.slow, new: true, ruling: "R33", placeholders: ["<m>"], when: "F below 0" } },
  ruleset: U4A.ruleset,
  lines: RUN_LINES,
  chain: RUN_CHAIN,
  // U4b2: what rows 20 to 24 copy and make (U1.5's results_selected, R4): RS's selected files, the laptop-made ones,
  // the trial's two files and the never-sent tarballs.
  results: { from_rs: d1Items.results_selected.from_rs, laptop_made: d1Items.results_selected.laptop_made, trial_sent: d1Items.results_selected.trial_sent, raw_never_sent: d1Items.results_selected.raw_never_sent,
    // R55: row 24's RS-LINES, RS's printed lines for the two tarballs, each of this exact form (the brief's R55's
    // file), the trial's first; the container's name for a tarball with no RS line.
    rs_lines: { file: U5R.r55.file, names: U5R.r55.names, form: `^[0-9a-f]{64}  (?:${U5R.r55.names.map((n) => n.replaceAll(".", "\\.")).join("|")})$`, not_compared: U5R.r55.notCompared, ruling: "R55" } },
  // R41 ("Ruling: U4b2's readings"): the four stops after row 16's call that the short path follows too, by their
  // reads.texts ids; the could-not-read ones are not added, and x16-cnr stays followed as every row 16 stop is
  // ("Ruling: hand-back 3 set 1's two readings", point 1).
  short_path: { added: U4B2.r41.stops, not_added: U4B2.r41.not, followed_as_built: [U4B2.r41.also], ruling: "R41 and \"Ruling: hand-back 3 set 1's two readings\"" },
  // R49 and "Ruling: R49's five minutes": row 21's copy budget, counted as R74 ("Ruling: U8's two reviews", Q5) words
  // it, which replaces "row 21's first failed copy", and bounded by D. R73's remote form is not embedded (run.embed
  // names no RS path): the script writes it, as it writes each scp source, and a test holds it equal to R73's.
  copies: { ...U4B2.r49n, from: U8Q5.r74.from, ends_by: U8Q5.r74.until, ruling: "R49, R74" },
  // R72: the names a row 20 line may carry (its three files, or its pattern under U1.5's two folders), the parts no
  // name may hold, the address form no name may hold, and summary.txt's line for a name refused, by its number. R80
  // ("Ruling: F1, Windows names in R72"): the Windows device names no part's text before its first dot may be,
  // upper-cased; its final-dot and twin rules are the script's code, and its summary line is R72's.
  names: { fixed: U8Q5.r72.fixed, pattern: U8Q5.r72.pattern, parts: U8Q5.r72.parts, devices: U8F1.devices, ipv4: U8Q5.r72.ipv4, summary: U8Q5.r72.summary, ruling: "R72, R80" },
  // R75: the journal line that skips rows 8 to 11 and 13 on a later start, the rows, and the one line printed instead.
  lg_skip: { kind: U8Q67.r75.when.kind, key: U8Q67.r75.when.key, rows: U8Q67.r75.rows, line: U8Q67.r75.line, ruling: "R75" },
  // R75: the journal's done lines rows 17 and 17b write, which a later start reads before running each.
  journal_done: { ...U8Q67.r75.done, ruling: "R75" },
  // R77: the lines row 17 keeps (two or more matches of its form), the address form a kept line may hold only as LG's
  // (the builder's reading: R72's form), the character written for one outside 7-bit ASCII, and the summary's line.
  ping: { stat: U8Q67.r77.stat, min: U8Q67.r77.min, ipv4: U8Q5.r72.ipv4, ascii: U8Q67.r77.ascii, none: U8Q67.r77.none, ruling: "R77" },
  // R63 and R64 ("Ruling: U8's two reviews", Q1): rows 6 and 9 decode the user data's one base64 line (R62), and N27's
  // save heads a line that does not decode with R64's heading.
  userdata: { commands: ["run 6 #1", "run 9 #5"], heading: U8.r64.heading, ruling: "R62, R63, R64" },
  // R66 and Q2 (a) ("Ruling: U8's two reviews"): the rows whose stop takes the early path (rows 23 and 24 on the
  // results folder as it stands), row 24's results line as R66 words it, and each stop's file set.
  early: { rows: U8Q2.r66.rows, results_line: U8Q2.r66.results, always: U8Q2.set.always, saved: U8Q2.set.saved, saved_when: U8Q2.set.when, ruling: "R66 and Q2 (a)" },
  values: Object.fromEntries(Object.entries(VALUES).map(([k, v]) => [k, { pattern: v.pattern, ...(v.refuses ? { refuses: v.refuses.map(refusal) } : {}) }])),
  frozen: FROZEN,
  signed: d1Items.trusted_programs.signature_checked,
  laptop: Object.fromEntries(["run 1 #1", "run 2 #1", "run 2 #2", "run 17 #1"].map((k) => [k, laptopArgs(k)])),
  // R81: row 2's fetch config (its <host> and <known_hosts> filled by the script); R87 ("Ruling: R1-FIX's review
  // pass"): its block's run.fetch, R81's config with R48's pair after ConnectTimeout 10.
  fetch: R1F87.fetch,
  // R85 (set 4): the one line RS's and LG's version read must print (exit 0), and the two commands that read it.
  image: { version: R1F85.version, rs: R1F85.keys.rs, lg: R1F85.keys.lg, ruling: "R85" },
  // R88: row 11's one line in summary.txt: its head, the code's form, and the words when the answer is not one code.
  row11: { summary: FIX2B.row11.summary, code: FIX2B.row11.code, none: FIX2B.row11.none, ruling: "R88" },
  // R89: the calls Invoke-RemoteRetry makes, the one status it retries, its wait and its two budgets.
  retry: FIX2B.retry,
};
// R85: its two commands are the table's, each on its host, its command as the ruling writes it.
assert.deepEqual([commands[R1F85.keys.rs]?.side, commands[R1F85.keys.rs]?.command, commands[R1F85.keys.lg]?.side, commands[R1F85.keys.lg]?.command], ["RS", R1F85.command, "LG", R1F85.command], "R85: 'run 3 #3' on RS and 'run 9 #7' on LG, its command");
assert.deepEqual([rowsOut["run 3"].commands, rowsOut["run 9"].commands.at(-1)], [["run 3 #1", "run 3 #2", "run 3 #3"], "run 9 #7"], "R85: row 3's three commands, row 9's last");
// R81: the embed values the ruling's JSON block gives, byte for byte.
assert.deepEqual(RUN_DATA.laptop["run 2 #1"], R1F.block.run.laptop["run 2 #1"], "R81: run.laptop's 'run 2 #1' is the JSON block's");
assert.deepEqual(RUN_DATA.signed, R1F.block.run.signed, "R81: run.signed is the JSON block's");
assert.deepEqual(RUN_DATA.fetch.config.filter((l) => /<[a-z_]+>/.test(l)), ["  HostName <host>", "  UserKnownHostsFile <known_hosts>", "  GlobalKnownHostsFile <known_hosts>"], "R81: the fetch config's two places to fill");
// Hand-back 3, set 2: C4's miss paths, each its one printed text (M1 and M2 as addendum 3 rules them, R22; M3 as U1.1
// has it), by the path's id; the script prints M3's and stops with M1's or M2's, the short path following.
RUN_DATA.paths = Object.fromEntries(["M1", "M2", "M3"].map((id) => {
  const ts = rowsOut[`path ${id}`].stop_texts.filter((t) => t.role === "printed");
  assert.equal(ts.length, 1, `path ${id}: one printed text`);
  return [id, { text: ts[0].full }];
}));
const RUN_EMBED = toAscii(JSON.stringify(RUN_DATA));
assert.ok(/^[\x20-\x7e]+$/.test(RUN_EMBED), "run.embed is printable ASCII");

// ---- U5: preflight.embed, the data preflight prints and checks (a third here-string, $PreflightJson) ---------------
// Parsed inside preflight only, never at the top level, so run's start does not depend on it. Each built step's
// printed text from U1.3's merged rows (its name with the table's tags taken off), R54's steps that stop at once, its
// not-run line and its two closing lines, R52's text, R53's call, PF9's node call and samples, and PF10's keys.
// Every step: set 1 built PF1 to PF11 and PF13, set 2 PF12 (the replay walk), set 3 PF14 (the SAMPLE).
const PRE_BUILT = ["PF1", "PF2", "PF3", "PF4", "PF5", "PF6", "PF7", "PF8", "PF9", "PF10", "PF11", "PF12", "PF13", "PF14"];
const PRE_STEPS = Object.fromEntries(PRE_BUILT.map((id) => {
  const r = rowsOut[id];
  const ts = r.stop_texts.filter((t) => t.role === "printed");
  assert.equal(ts.length, 1, `${id}: one printed text`);
  const name = r.step.replace(/ \((?:N\d+(?:, N\d+)*|rows? [A-Z]\d+(?:, [A-Z]\d+)*)\)$/, "");
  assert.ok(name !== r.step && !/\(|\bN\d+\b|\brow\b/.test(name), `${id}: its name with its tags taken off (${r.step})`);
  return [id, { name: name[0].toLowerCase() + name.slice(1), text: ts[0].full, placeholders: ts[0].placeholders }];
}));
// PF9: node's argv echo, its arguments as U1.3 writes them (single quotes read as one argument).
const PF9_ARGS = (() => {
  const toks = [...commands["PF9 #1"].template.matchAll(/'([^']*)'|(\S+)/g)].map((m) => (m[1] !== undefined ? m[1] : m[2]));
  assert.deepEqual(toks.slice(0, 2), ["node.exe", "-e"], "PF9: node.exe -e <script>");
  assert.equal(toks.length, 3, "PF9: one script after -e");
  return toks.slice(1);
})();
// PF10: the keys `ssh -G` must print, as its merged pass cell (R48's two included) names them: `key value` spans, the
// two known-hosts keys "both the run's file", `proxyjump npt-rs` "for `npt-lg`" only, and stricthostkeychecking's
// "yes (true)" (ssh -G prints the yes of the config as true).
const PF10_KEYS = (() => {
  const pass = rowsOut.PF10.pass;
  const head = pass.slice(0, pass.indexOf(" (R48)."));
  assert.ok(head.length > 0 && head.endsWith("`serveralivecountmax 4`"), "PF10: the keys before R48's mark");
  const spans = [...head.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  assert.deepEqual(spans, ["identitiesonly yes", "forwardagent no", "stricthostkeychecking yes", "userknownhostsfile", "globalknownhostsfile", "proxyjump npt-rs", "npt-lg", "batchmode yes", "connecttimeout 10", "serveraliveinterval 15", "serveralivecountmax 4"], "PF10: its spans");
  assert.ok(head.includes("`stricthostkeychecking yes` (true)") && head.includes("`userknownhostsfile` and `globalknownhostsfile` both the run's file") && head.includes("`proxyjump npt-rs` for `npt-lg`"), "PF10: the three spans' own words");
  const pairs = spans.filter((x) => / /.test(x) && !x.startsWith("proxyjump ")).map((x) => x.split(" "));
  // R82: the spans between its two marks, appended in that order after serveralivecountmax (the JSON block's
  // pf10_added).
  const a = pass.indexOf(" R82: ");
  const b = pass.indexOf(" (R82).");
  assert.ok(a > 0 && b > a && pass.slice(pass.indexOf(" (R48).") + " (R48).".length).startsWith(" R82: "), "PF10: R82's words right after R48's mark");
  const added = [...pass.slice(a, b).matchAll(/`([^`]+)`/g)].map((m) => m[1].split(" "));
  const both = [...pairs, ...added].map(([k, v]) => ({ key: k, values: k === "stricthostkeychecking" ? [v, "true"] : [v] }));
  assert.deepEqual(both.slice(-2), R1F.block.preflight.pf10_added, "R82: pf10_added is the last two entries of pf10.both");
  return { both, files: ["userknownhostsfile", "globalknownhostsfile"], lg: [{ key: "proxyjump", values: ["npt-rs"] }] };
})();
// R83: PF15's name and text, and its data, from the ruling's JSON block (it has no row in U1.3's table: its row in
// commands.json is the ruling's, with no N id and no row tag); the order is the block's, PF15 before PF14.
assert.deepEqual(Object.keys(R1F.block.preflight.steps), ["PF15"], "R83: the block's one new step");
PRE_STEPS.PF15 = R1F.block.preflight.steps.PF15;
assert.deepEqual(PRE_STEPS.PF15.placeholders, [...PRE_STEPS.PF15.text.matchAll(/<[^>]+>/g)].map((m) => m[0]), "R83: PF15's placeholders are its text's");
assert.deepEqual(Object.keys(R1F.block.preflight.pf15.what), ["a_line", "a_key", "a_fingerprint", "b"], "R83: PF15's four <what> phrases");
const PRE_DATA = {
  steps: PRE_STEPS,
  order: R1F.block.preflight.order,
  stop_at_once: U5.r54.stopAtOnce,
  not_run: U5.r54.notRun,
  sample_needs: U5.r54.sampleNeeds,
  closing: { passed: U5.r54.passed, failed: U5.r54.failed },
  unexpected: { id: U5.r52.id, text: U5.r52.text, last: U5.r52.last, last_replay: U5.r52.lastReplay },
  folder: U5.r51.folder,
  pf8: { file: U5.r53.file, args: U5.r53.args, status: U5.r53.status },
  // R93 (e): node's script that prints its stdin's bytes, and the words PF9's text names that check with.
  pf9: { args: PF9_ARGS, values: Object.fromEntries(["<RS>", "<LG>", "<s>", "<hostline>"].map((k) => [k, VALUES[k].sample])), stdin_args: FIX2B.preflight.stdin_args, stdin_name: FIX2B.preflight.stdin_name },
  pf10: PF10_KEYS,
  // R57 ("Ruling: U5's readings"): N14's lock already held, the text preflight stops with.
  lock_held: { text: U5R.r57.text, ruling: "R57" },
  // R83: PF15's data (GitHub's line and fingerprint, (b)'s pinned line, call and denied line, its files and texts); R93:
  // its jump config's file, the copy's name, the jump's lines, (c) and (d)'s arguments and their two phrases.
  pf15: (({ files, what, ruling, ...rest }) => ({ ...rest, files: { ...files, jump_config: FIX2B.preflight.jump_config, copy: FIX2B.preflight.copy }, jump_lines: FIX2B.preflight.jump_lines, c_args: FIX2B.preflight.c_args, d_args: FIX2B.preflight.d_args, what: { ...what, ...FIX2B.preflight.what }, ruling: `${ruling}, R93` }))(R1F.block.preflight.pf15),
};
assert.deepEqual(Object.keys(PRE_DATA.pf15.what), ["a_line", "a_key", "a_fingerprint", "b", "c", "d"], "R83 and R93: PF15's six <what> phrases");
assert.equal(new Set(Object.values(PRE_DATA.pf15.files)).size, 9, "R83 and R93: PF15's nine file names, all different");
assert.deepEqual(PRE_DATA.order, [...Array.from({ length: 13 }, (_, i) => `PF${i + 1}`), "PF15", "PF14"], "preflight's steps PF1 to PF13, PF15, PF14 in order (R83)");
assert.deepEqual([...PRE_DATA.order].sort(), Object.keys(rowsOut).filter((k) => /^PF\d+$/.test(k) && k !== "PF0").sort(), "preflight's order: every PF row of commands.json, once");
assert.deepEqual(Object.keys(PRE_DATA.steps).sort(), [...PRE_DATA.order].sort(), "every step of the order has its name and text");
// preflight.embed, with R56's bound (pathBound, computed in build() once the transcript is made).
function preEmbed(pre) {
  const e = toAscii(JSON.stringify(pre));
  assert.ok(/^[\x20-\x7e]+$/.test(e), "preflight.embed is printable ASCII");
  assert.doesNotMatch(e, /(?<![\w-])N\d+(?![\w-])|(?<![\w-])row [A-Z]\d+(?![\w-])/, "preflight.embed holds no N id and no row tag (coverage.test reads those in the .ps1)");
  return e;
}

// ---- T2: DROPPED.md ----------------------------------------------------------------------------------------------------
const t2 = S.t2.lines;
const t2At = (head) => {
  const i = t2.findIndex((l) => l.startsWith(head));
  assert.ok(i >= 0, `T2: ${head}`);
  return i;
};
const t2Table = (head, header) => {
  const sub = { lines: t2.slice(t2At(head)) };
  return table(sub, header, 3);
};
const T2I = t2Table("**(i) Dropped by his own words.**", "| Row | What is lost | Why |");
const T2I_INTRO = t2[t2At("**(i) Dropped by his own words.**")].replace("**(i) Dropped by his own words.** ", "")
  + " " + t2.slice(t2At("**(i) Dropped by his own words.**") + 1, t2At("| Row | What is lost | Why |")).filter((l) => l.trim()).join(" ");
const T2II = t2.slice(t2At("**(ii) Moved to the main session (not lost).**") + 1, t2At("**(iii) Partial drops inside kept rows.**")).filter((l) => l.startsWith("- "));
assert.equal(T2II.length, 2);
const T2III = t2Table("**(iii) Partial drops inside kept rows.**", "| Row | The part dropped | Why |");
const T2IV = t2Table("**(iv) Dropped by D1 (a): no certificate and no browser legs in R1**", "| Row | What is lost | Why (and where it goes) |");
const T2V = t2Table("**(v) Dropped by rev 1's other picks.**", "| Row | What is lost | Why |");
assert.deepEqual(T2III.map((r) => r[0]), ["A4", "A7", "T4", "B12", "B14", "W2", "W12"]);
const T2III_R = [...T2III.filter((r) => !["W2", "W12"].includes(r[0])), R3_ROW];
assert.ok(T2IV.some((r) => /^W2, W12, /.test(r[0])), "W2 and W12 stand in (iv)");
const tagRow = (cell) => cell.replace(/\b([ABCDGHTW]\d{1,2})\b/g, (m, id) => (SECTION1.has(id) ? `row ${id}` : m));
const tagIds = (cell) => [...cell.matchAll(/\b([ABCDGHTW]\d{1,2})\b/g)].map((m) => m[1]).filter((id) => SECTION1.has(id));
const placed = new Map();
const place = (ids, where) => ids.forEach((id) => placed.set(id, [...(placed.get(id) ?? []), where]));
const mdTable = (head, rows, where) => {
  rows.forEach((r) => place(tagIds(r[0]), where));
  return [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${[tagRow(r[0]), r[1], r[2]].map((c) => c.replaceAll("|", "\\|")).join(" | ")} |`)];
};
const t2ii = T2II.map((l) => {
  place(tagIds(l.split(":")[0]), "(ii)");
  return l.replace(/^- ([A-Z]\d{1,2})(:|'s)/, (m, id, p) => `- row ${id}${p}`);
});
const h2 = rowsJson.rows.filter((r) => r.group === "C6 (2)");
assert.deepEqual(h2.map((r) => r.id), ["H2"]);
place(["H2"], "(vi)");
const c61Rows = rowsJson.rows.filter((r) => (r.why ?? "").includes("C6 (1)")).map((r) => r.id);
const SRC = "run-script-plan.md at COMMIT (the sections it reads, each hashed in data/commands.json's source)";
function droppedMd(commit) {
  const md = [
    "# What R1 leaves out: the list for his Advisor",
    "",
    `Generated by \`tools/gen-data.mjs\` from ${SRC.replace("COMMIT", commit)}: the third pass's T2 (i) to (v), the plan review's C6 additions and C3's line, with the ruling's R1 and R3 applied (R1: W2 and W12 are whole drops in (iv); R3: G4's dropped part in (iii)). Under D1 (a). Do not edit by hand: change the plan, then run the generator. \`tests/rows.json\` is the count (R1).`,
    "",
    "## (i) Dropped by his own words",
    "",
    T2I_INTRO,
    "",
    ...mdTable(["Row", "What is lost", "Why"], T2I, "(i)"),
    "",
    "## (ii) Moved to the main session (not lost)",
    "",
    ...t2ii,
    "",
    "## (iii) Partial drops inside kept rows",
    "",
    ...mdTable(["Row", "The part dropped", "Why"], T2III_R, "(iii)"),
    "",
    "Row W2 and row W12 are whole drops under D1 (a), in (iv) (the ruling's R1). Row H2's dropped part is C6 (2)'s, in (vi); row W9's dropped half is in (iv), and its person event in (ii).",
    "",
    "## (iv) Dropped by D1 (a): no certificate and no browser legs in R1",
    "",
    ...mdTable(["Row", "What is lost", "Why (and where it goes)"], T2IV, "(iv)"),
    "",
    "## (v) Dropped by rev 1's other picks",
    "",
    ...mdTable(["Row", "What is lost", "Why"], T2V, "(v)"),
    "",
    "## (vi) The plan review's additions (C6), and C3's line",
    "",
    `- C6 (1): '${C6_1}' (row ${c61Rows.join(", row ")}'s why cites it)`,
    `- C6 (2), row H2: '${C6_2}'`,
    `- C6 (3): ${C6_3}: section (v) above.`,
    `- C3: '${C3_LINE}'`,
    "",
    "## Every row rows.json marks dropped, moved or partial, and where it stands here",
    "",
    "| Row | Kind (rows.json) | Where in this list |",
    "|---|---|---|",
  ];
  for (const r of rowsJson.rows.filter((x) => ["dropped", "moved", "partial"].includes(x.kind))) {
    const w = placed.get(r.id);
    assert.ok(w?.length, `DROPPED.md places row ${r.id}`);
    md.push(`| row ${r.id} | ${r.kind} | ${[...new Set(w)].join(", ")} |`);
  }
  return `${md.join("\n")}\n`;
}

// ---- writing ---------------------------------------------------------------------------------------------------------
function build(commit) {
  const source = { plan: PLAN_LABEL, commit, sections: Object.fromEntries(READ), pinned: { [relative(REPO, LIB_PATH)]: sha256(LIB), ...PINNED_RUN }, generator: relative(REPO, fileURLToPath(import.meta.url)) };
  const superseded = (t, row) => (t === "run" && (RULED_IDS.has(row) || RULED3_IDS.has(row))) || (t === "N" && ruledN.some((n) => n.id === row)) || (t === "PF" && ruled3Pf.some((x) => x.id === row));
  const changes = RULING.map(({ table: t, row, column, ruling, words, from, to, append, question }) => ({ table: t, row, column, ruling, words, ...(append ? { append } : { from, to }), ...(question ? { question } : {}), ...(superseded(t, row) ? { superseded_by: "U3m addendum 2 (its whole row)" } : {}) }));
  const commandsJson = {
    schema: 1,
    basis: "U1.1's run table and C4's miss paths, U1.3's preflight table; the ruling R1-R7 applied cell by cell (ruling_changes)",
    source,
    // R1-FIX2: its addendum's "Which text wins:" ("Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal" first,
    // then R1-FIX set 3's list as it stands).
    precedence: FIX2.precedence,
    expand: EXPAND,
    values: VALUES,
    contract: [
      "Each RS or LG command reaches ssh.exe as one single-quoted PowerShell literal (a ' inside is written ''), so PowerShell expands nothing in it (T6).",
      "In r1-run.ps1 each one stands on a line of its own as `'<key>' = '<literal>'`, <key> being this file's key (for example `run 14 #2`); un-doubling '' gives this file's `command` byte for byte, its <RS>, <LG>, <s> and <hostline> tokens included. The script puts each value in only after its N28 pattern holds.",
      "Laptop entries are U1's text: templates (`elided` where U1 writes an ellipsis, `fragment` where it names only a part of a call), not strings the .ps1 must hold byte for byte.",
    ],
    rows: rowsOut,
    commands,
    ruling_changes: changes,
    ruling_unchanged: UNCHANGED,
    slips: [],
    counts: { ruled: RULED_COUNT, step_rows: runRows.length, with_20m: runRows.length + 1, reads: readRows.length, closed: COUNT_SLIP },
    reads: {
      source: "U3m addendum",
      rules: readsBullets,
      could_not_read: join1(bullet(S.u3m, "Could not read:")).replace(/^- \*\*Could not read:\*\* /, ""),
      refused_resend: join1(bullet(S.u3m, "A refused re-send")).replace(/^- \*\*A refused re-send\*\* /, ""),
      rows: readRows.map((r) => `run ${r.id}`),
      ruled: [...RULED_RULES.filter((r) => !/^\*\*R1[16]:\*\* /.test(r)), ...RULED3_RULES, `**R36 (R23's rules, one line added; "Ruling: U4b1's points"):** ${U4B1.r36}`,
        `**R41 (the short path's range, replacing R15's and R16's "${U4B2.r41.replaces}"; "Ruling: U4b2's readings", its second sub-bullet as "Ruling: hand-back 3 set 1's two readings" words it):** ${U4B2.r41.words}`],
      decide: DECIDE,
      texts: TEXTS,
      limits: READS_LIMITS,
      embed: READS_EMBED,
      embed_contract: "r1-run.ps1 holds reads.embed byte for byte as the whole body of one single-quoted here-string (@' on its own line, the text, then '@ at the start of the next line), between the two marker lines tools/gen-data.mjs writes and --check compares: decide, texts and limits, non-ASCII written \\uXXXX.",
    },
    run: { ...RUN_DATA, embed: RUN_EMBED, embed_contract: "r1-run.ps1 holds run.embed byte for byte as the whole body of a second single-quoted here-string ($RunJson), after reads.embed's, between the same two marker lines: rows 0 to 25's printed stop texts, the lines rows 1a, 2, 3, 16 and 17b print, the script's own texts (x-unexpected, x3-reboot, x3-image, x3-login, x3-clock), R29's ruleset, the chain's blocks, the results' selected files (U1.5), the stops the short path follows after row 16's call (R41), row 21's copy budget (R49), C4's miss paths' texts (M1-M3), the values' patterns and refusals (N28), the frozen files' SHA-256s (row 0: A4, A7), the programs whose signatures row 0 checks (N1), the laptop calls' arguments, row 11's summary line (R88) and the retried calls with their budgets (R89); non-ASCII written \\uXXXX." },
    closed: {
      u3m_blocking: U3M_BLOCKING.map((id) => ({ id, by: "Ruling: U3m (2026-12-08)" })),
      u3m2_clashes: U3M2_OPEN.map((c, i) => ({ clash: c, by: `Ruling: U3m opens (2026-12-08), point ${[1, 2, 3][i]}` })),
      history: "the changed-cells lists stay in the plan's three addenda",
    },
    u3m3_changes: U3M3_CHANGES,
    ruling_u4a_changes: RULED4.map(({ table: t, row, column, ruling, words, from, to, append }) => ({ table: t, row, column, ruling, words, ...(append ? { append } : { from, to }) })),
    ruling_u4b1_changes: [
      ...RULED5.map(({ table: t, row, column, ruling, words, from, to }) => ({ table: { ruled3: "U3m addendum 3", ruled: "U3m addendum 2" }[t] ?? t, row, column, ruling, words, from, to })),
      { table: "reads.decide and reads.limits", row: "19r live", ruling: "R31", from: U4B1.from31, to: U4B1.to31 },
      { table: "reads.decide", row: "18r could-not-read", ruling: "R36", to: "then `x18-cnr`, rows 19a-24; no stop (R36)" },
      { table: "reads.ruled", ruling: "R36", append: U4B1.r36 },
      { table: "run.script_texts", ruling: "R33", append: "x3-clock-fast, x3-clock-slow" },
      { table: "d1 trusted_programs.signature_checked", ruling: "R38", append: U4B1.signed.join(", ") },
      { table: "rows.json readme_steps", ruling: "R35", append: U4B1.r35 },
    ],
    // Hand-back 3's first commit: "Ruling: U4b2's readings" (R39-R49) and "Ruling: R49's five minutes".
    ruling_u4b2_changes: [
      ...RULED6.map(({ table: t, row, column, ruling, words, from, to, append }) => ({ table: { ruled3: "U3m addendum 3", ruled: "U3m addendum 2" }[t] ?? t, row, column, ruling, words, ...(append ? { append } : { from, to }) })),
      { table: "reads.ruled", ruling: "R41", append: U4B2.r41.words },
      { table: "run.short_path", ruling: "R41", added: U4B2.r41.stops, not_added: U4B2.r41.not, followed_as_built: [U4B2.r41.also] },
      { table: "reads.ruled and run.short_path", ruling: "the readings ruling, point 1", from: U4B2.r41.notLineAsRuled, to: U4B2.r41.notLine },
      { table: "the script (no data)", ruling: "the readings ruling, point 2 (R40's last clause)", words: U4B2.r40last.words, name: U4B2.r40last.name },
      { table: "run.rows 20", ruling: "R44", append: `${U4B2.r44.id}: ${U4B2.r44.text}`, note: U4B2.r44.not },
      { table: "run.copies", ruling: "R49", words: U4B2.r49, five: U4B2.five },
      { table: "the script (no data)", ruling: "R42", words: U4B2.r42.words, journal: U4B2.r42.line },
      { table: "the script (no data)", ruling: "R43", words: U4B2.r43 },
      { table: "the script (no data)", ruling: "R45", words: U4B2.r45 },
      { table: "the script (no data)", ruling: "R47", words: U4B2.r47.words, paths: U4B2.r47.paths, row24: U4B2.r47.row24 },
      { table: "the script (no data)", ruling: "R48", after: U4B2.r48.after, lines: U4B2.r48.lines },
      { table: "tests/", ruling: "R46", checks: [U4B2.r46.g7, U4B2.r46.g8, U4B2.r46.g11], g7_first: U4B2.r46.g7First },
      { table: "the script (no data)", ruling: "R39", words: `row 22 reads ${U4B2.r39.to}` },
      { table: "the script (no data)", ruling: "R40", words: U4B2.r40 },
    ],
    ruled_strings: RULED_STRINGS.map(([key, ruling]) => ({ key, ruling, equal: true })),
    u3m_blocking: [],
    // U5: preflight's data, and "Ruling: U5's five points" (R50-R54); no cell of U1.3's table changes.
    // Its pf3_length (R56) and embed are set below, once the transcript is made.
    preflight: null,
    ruling_u5_changes: [
      { table: "commands.json precedence", ruling: "U5's brief", words: U5.precedence },
      { table: "preflight (PF12)", ruling: "R50", items: U5.r50 },
      { table: "preflight (the folder)", ruling: "R51", words: U5.r51.words },
      { table: "preflight.unexpected", ruling: "R52", id: U5.r52.id, text: U5.r52.text, last: U5.r52.last, last_replay: U5.r52.lastReplay, console: U5.r52.console },
      { table: "preflight.pf8 (PF8's second call)", ruling: "R53", call: U5.r53.call, pass: U5.r53.pass, decide_walk: U5.r53.decideWalk },
      { table: "preflight (stop at once, not run, the SAMPLE, the closing lines)", ruling: "R54", stop_at_once: U5.r54.stopAtOnce, not_run: U5.r54.notRun, sample: U5.r54.sample, passed: U5.r54.passed, failed: U5.r54.failed },
    ],
    // The README unit's first commit: "Ruling: U5's readings" (R55-R61).
    ruling_u5r_changes: [
      { table: "commands.json precedence", ruling: "the README unit's brief", words: U5R.precedence },
      { table: "run.results.rs_lines and d1 results_selected.laptop_made", ruling: "R55", words: U5R.r55.words, file: U5R.r55.form, append: U5R.r55.file },
      { table: "preflight.pf3_length (PF3's first check)", ruling: "R56", words: U5R.r56.words },
      { table: "preflight.lock_held", ruling: "R57", words: U5R.r57.words, kept: "whoami unreadable stays x-preflight-unexpected" },
      { table: "rows.json readme (his README, set 2)", ruling: "R58", words: U5R.r58.words },
      { table: "rows.json readme (his README, set 2)", ruling: "R59", words: U5R.r59 },
      { table: "the script (no data): the replay's fault reasons", ruling: "R60", words: U5R.r60 },
      { table: "tools/check-results.mjs (no data)", ruling: "R61", words: U5R.r61.words, rule: U5R.r61.rule },
    ],
    // U8's fix pass, set 1: "Ruling: U8's two reviews" Q1 (R62-R65).
    ruling_u8_changes: [
      { table: "commands.json precedence", ruling: "the U8 fix pass's addendum", words: U8.precedence },
      ...RULED7.map(({ table: t, row, column, ruling, words, from, to, append }) => ({ table: t, row, column, ruling, words, ...(append ? { append } : { from, to }) })),
      { table: "run.userdata (the script reads the heading)", ruling: "R64", words: U8.r64.words, heading: U8.r64.heading, unchanged: U8.r64.unchanged },
      { table: "tests/run-rows.test.mjs's walks (data/replay.json's replies, through tests/walks.mjs)", ruling: "R65", words: U8.r65.words, added: U8.r65.added },
      // Set 1b: Q2 (R66, the file set, R67).
      { table: "run.early (the script's early path)", ruling: "R66", words: U8Q2.r66.words },
      { table: "run.early (the file set, the container's checker's tests)", ruling: "Q2 (a)", always: U8Q2.set.always, saved: U8Q2.set.saved, saved_when: U8Q2.set.when, earlier: U8Q2.set.earlier },
      ...RULED8.map(({ table: t, row, column, ruling, words, from, to }) => ({ table: t, row, column, ruling, words, from, to })),
      { table: "tools/check-results.mjs's tests (no data)", ruling: "Q2 (b)", words: U8Q2.q2b },
      { table: "his README (no change)", ruling: "Q2 (d)", words: U8Q2.q2d },
      // Set 2a: Q5 (R72-R74, Q5 (c), (d) and (f)).
      { table: "run.names (the script's check of each row 20 line's name)", ruling: "R72", words: U8Q5.r72.words, admits: U8Q5.r72.admits, why: U8Q5.r72.why },
      { table: "the script's row 21 (one scp per file; its source written as each scp source is)", ruling: "R73", words: U8Q5.r73.words, remote: U8Q5.r73.remote },
      { table: "run.copies (the script's budget)", ruling: "R74", words: U8Q5.r74.words, replaces: U8Q5.r74.replaces, gone: U8Q5.r74.gone, partway: U8Q5.r74.partway },
      ...RULED9.map(({ table: t, row, column, ruling, words, from, to, append }) => ({ table: { ruled: "U3m addendum 2" }[t] ?? t, row, column, ruling, words, ...(append ? { append } : { from, to }) })),
      { table: "tools/check-results.mjs (no change)", ruling: "Q5 (c)", words: U8Q5.q5c },
      { table: "run.rows (no new stop text)", ruling: "Q5 (d)", words: U8Q5.q5d },
      { table: "tests/run-rows.test.mjs's walks (data/replay.json's replies, through tests/walks.mjs)", ruling: "Q5 (f)", words: U8Q5.q5f.words, on_time: U8Q5.q5f.onTime, split: U8Q5.q5f.split, planted: U8Q5.q5f.planted },
      { table: "preflight.pf3_length (L computed from the replay data, m from it)", ruling: "R56's bound under R73's real layout (set 2's addendum)", words: R56B.words, formula: R56B.formula, today: R56B.today },
      // Set 2b: Q6 (R75, R76, its test) and Q7 (R77).
      { table: "run.lg_skip and run.journal_done (the script's rows 8 to 13, 17 and 17b)", ruling: "R75", words: U8Q67.r75.words },
      { table: "rows.json's readme (his README's step 12)", ruling: "R76", words: U8Q67.r76.words, step: U8Q67.r76.step },
      { table: "tests/run-rows.test.mjs's walks (data/replay.json)", ruling: "Q6's test", words: U8Q67.test },
      { table: "run.ping (the script's row 17)", ruling: "R77", words: U8Q67.r77.words },
      ...RULED10.map(({ table: t, row, column, ruling, words, from, to }) => ({ table: t, row, column, ruling, words, from, to })),
      { table: "tests/run-rows.test.mjs (no data)", ruling: "Q7", words: U8Q67.english },
      // Set 2c: Q3 (R68-R70, the plan's bit count).
      { table: "the script's row 2 (its Read-OperatorLine prompt, which the README's tests read)", ruling: "R68", words: U8Q3.prompt },
      { table: "the script's row 2 (its compare)", ruling: "R69", words: U8Q3.compare.words, expression: U8Q3.compare.expr, operator: U8Q3.compare.op, bound: U8Q3.compare.bound },
      ...RULED11.map(({ table: t, row, column, ruling, words, from, to }) => ({ table: t, row, column, ruling, words, from, to })),
      { table: "rows.json's readme (his README's step 11)", ruling: "R70", step: U8Q3.readme.step, block: U8Q3.readme.block, paragraph: U8Q3.readme.paragraph },
      { table: "the plan (the set 2 addendum corrects its lines)", ruling: "Q3's bit count", from: U8Q3.bits.from, to: U8Q3.bits.to },
      // Set 3a: Q4 (R71, the container's checker; tests/preflight.test.mjs holds the checker's R71 constant equal to this).
      { table: "tools/check-results.mjs (its R71 constant; no data of the script's)", ruling: "R71", order: U8Q4.order, listing: U8Q4.listing, texts: U8Q4.texts, caps: U8Q4.caps, spawn: U8Q4.spawn, line_form: U8Q4.line_form, names: U8Q4.names, tests: U8Q4.tests },
      // F1: R80 ("Ruling: F1, Windows names in R72"), with R72: run.names.devices, the script's part and twin rules, its
      // reading and its proof's names (tests/run-rows.test.mjs holds its lists equal to these).
      { table: "run.names (its devices) and the script's row 21 (Test-RsName's part rules, Test-RsNameSet's twin rule)", ruling: "R80", words: U8F1.words, devices: U8F1.devices, data: U8F1.data, read: U8F1.read, proof: U8F1.proof },
      // R1-FIX set 1: "Ruling: R1's first attempt, row 2's key read and PF15" (R81-R84).
      { table: "commands.json precedence", ruling: "R1-FIX set 1's addendum", words: R1F.precedence },
      { table: "commands.json precedence", ruling: "R1-FIX set 3's addendum", words: R1F87.precedence },
      { table: "run.fetch, run.laptop's 'run 2 #1', run.signed and the script's row 2 (Get-RunPaths' two fields, Read-HostKeyLine, Get-HostKeyFingerprint)", ruling: "R81", words: R1F.r81.words, call: R1F.r81.call, files: R1F.r81.files, fields: R1F.r81.fields, fetch: R1F.block.run.fetch },
      ...RULED12.map(({ table: t, row, column, ruling, words, from, to }) => ({ table: t, row, column, ruling, words, from, to })),
      { table: "d1 trusted_programs.signature_checked and run.signed", ruling: "R81", words: "R81's list of what leaves with row 2's old key read (d1's signature list)", removed: "ssh-keyscan.exe", signed: R1F.block.run.signed },
      { table: "data/replay.json (run-rows' walks, through tests/walks.mjs: row 2's reply) and the script's replay stand-in and New-ReplayClone", ruling: "R81 (the replay, point 3)", words: R1F.replay, key: R1F.block.replay.key, field: R1F.block.replay.field, replaces: "ssh-keyscan" },
      { table: "the script's Write-SshConfig (its common lines) and preflight.pf10", ruling: "R82", words: R1F.r82.words, after: R1F.r82.after, lines: R1F.r82.lines, lg: R1F.r82.lg, block: R1F.r82.block, pf10: R1F.r82.pf10, pf10_added: R1F.block.preflight.pf10_added },
      { table: "preflight.order, preflight.steps.PF15 and preflight.pf15 (the script's PF15)", ruling: "R83", words: R1F.r83.words, order: R1F.block.preflight.order, step: R1F.block.preflight.steps.PF15, pf15: R1F.block.preflight.pf15 },
      { table: "rows.json's readme (his README's steps 3, 7, 9, 11 and 14) and its map lines", ruling: "R84", entries: Object.keys(R1F.r84.readme), map: R1F.r84.map, stale: R1F.r84.stale },
      { table: "the JSON block (gen-data's assert)", ruling: "R81-R83's data", words: R1F.data },
      // R1-FIX set 2: R86 (README words and his minutes only; no script part).
      { table: "rows.json's readme (his README's step 9, his minutes and step 9's map line) and the coverage test's figures; no script part", ruling: "R86", words: R1F86.words, minute: R1F86.minute, total: R1F86.total, was: R1F86.was, block: R1F86.readme.r86_step9_preflight.words, minutes: R1F86.minutes_words, figures: R1F86.readme.r86_minutes.parts },
      // R1-FIX set 3: R87 ("Ruling: R1-FIX's review pass"), after the last R1-FIX record: run.fetch's two new lines.
      { table: "run.fetch (the script's row 2 and PF15 (a): Read-HostKeyLine's fetch config)", ruling: "R87", words: R1F87.words, anchor: R1F87.anchor, following: R1F87.following, lines: R1F87.lines, replaces: R1F87.replaces, fetch: R1F87.fetch },
      // R1-FIX set 4: R85 ("Ruling: R1's first attempt, row 2's key read and PF15"; his Advisor's pick: keep).
      { table: "the script's rows 3 and 9 (run 3 #3, run 9 #7: Invoke-Row3, Invoke-Row9), run.script_texts' x3-image, run.image, and the replay's walk", ruling: "R85", words: R1F85.words, command: R1F85.command, keys: R1F85.keys, version: R1F85.version, x3: R1F85.x3, lg: R1F85.lg, walks: R1F85.walks, counts: R1F85.counts, why: R1F85.why, proof: R1F85.proof,
        readme_step3: `R84's ruled step 3 block says "Its ${R1F.r84.count} practice walks"; R85 says README step 3 says ${R1F85.counts.with}: rows.json's r84_step3 takes the transcript's count, every other word R84's (the ruled sections stay as written)` },
      ...RULED13.map(({ table: t, row, column, ruling, words, append }) => ({ table: t, row, column, ruling, words, append })),
      // R1-FIX2: "Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal" (R88 to R93).
      { table: "commands.json precedence", ruling: "R1-FIX2's addendum", words: FIX2.precedence },
      ...RULED14.map(({ table: t, row, column, ruling, words, from, to, append }) => ({ table: { ruled: "U3m addendum 2", ruled3: "U3m addendum 3" }[t] ?? t, row, column, ruling, words, ...(append ? { append } : { from, to }) })),
      { table: "run.row11 and run.rows (the script's row 11: Invoke-Row11)", ruling: "R88", words: FIX2.r88.words, row11: FIX2B.row11 },
      { table: "run.retry (the script's Invoke-RemoteRetry and the state's RetryEnd)", ruling: "R89", words: FIX2.r89.words, rule: FIX2.r89.rule, budget: FIX2.r89.budget, field: FIX2.r89.field, row8: FIX2.r89.row8, one_try: FIX2.r89.one_try, prefixes: FIX2B.command_prefix, why: FIX2.r89.prefix_why },
      { table: "run.lines 1a and 2 (the script's rows 1a and 2)", ruling: "R90", row1a: FIX2.r90.row1a, row2: FIX2.r90.row2, lines: { "1a": FIX2B.lines["1a"], "2": FIX2B.lines["2"] } },
      { table: "run.script_texts' x3-login and run.lines 3 (the script's row 3)", ruling: "R91", words: FIX2.r91.words, id: FIX2.r91.id, text: FIX2B.script_texts[FIX2.r91.id], line: FIX2B.lines["3"] },
      { table: "rows.json's readme (his README's steps 3, 10, 11, 12 and 13)", ruling: "R92", entries: FIX2B.readme },
      { table: "preflight.pf15 and preflight.pf9 (the script's PF15 (c) and (d), and PF9)", ruling: "R93", config: FIX2.r93.config, cd: FIX2.r93.cd, failure: FIX2.r93.failure, e: FIX2.r93.e, data: FIX2B.preflight },
    ],
  };
  // U5 set 2: PF12's transcript, built on the commands.json this run writes (never on the file on disk); then R56's
  // bound from it, into preflight.embed.
  const replay = replayData(commandsJson, commit);
  // R80's proof: the planted-names walk gains its eight lines and no new walk ("The walk count stays 96"); R85 (set 4)
  // adds one walk: R80's 96 is R85's count without it, and the replay holds R85's count with it.
  const walksN = JSON.parse(replay.embed).walks.length;
  assert.equal(U8F1.proof.walks, R1F85.counts.without, "R80's walk count is R85's count without R85");
  assert.equal(walksN, R1F85.counts.with, "R85: the replay holds its count with R85");
  assert.ok(JSON.parse(replay.embed).walks.some((w) => w.name === R1F85.walks.replay), "R85: R50 puts its first walk in the replay");
  // R84: README step 3's walk count is the transcript's ("82" was stale). R85 settles the clash between R84's ruled
  // block ("Its 96 practice walks") and its own "README step 3 says 97": rows.json's r84_step3 is R84's block with the
  // transcript's count in place of the block's, every other word byte for byte, and README.md is checked against it.
  const from3 = ` Its ${R1F.r84.count} practice walks `;
  assert.equal(R1F.r84.step3.split(from3).length - 1, 1, "R84: step 3's ruled count, once");
  assert.equal(R1F.r84.count, R1F85.counts.without, "R84's ruled count is R85's count without R85");
  R1F.r84.readme.r84_step3.words = R1F.r84.step3.replace(from3, ` Its ${walksN} practice walks `);
  assert.ok(R1F.r84.readme.r84_step3.words.includes(` Its ${walksN} practice walks `) && R1F.r84.stale !== String(walksN), "R84: step 3's walk count is the transcript's");
  assert.deepEqual(r84Misses(readFileSync(README_PATH, "utf8"), R1F.r84.readme.r84_step3), [], "R84 in README.md: step 3's first bullet, its count the transcript's");
  // R81 (the replay, point 3): the fetch's key replaces ssh-keyscan's in replay.embed's keys.
  assert.ok(JSON.parse(replay.embed).keys.includes(R1F.block.replay.key) && !JSON.parse(replay.embed).keys.includes("ssh-keyscan"), "R81: the replay's key for the fetch");
  const pre = { ...PRE_DATA, pf3_length: pathBound(commandsJson, replay) };
  commandsJson.preflight = { ...pre, embed: preEmbed(pre), embed_contract: "r1-run.ps1 holds preflight.embed byte for byte as the whole body of a third single-quoted here-string ($PreflightJson), after run.embed's, between the same two marker lines; preflight parses it, the top level never does: each built step's name and printed text, R54's steps that stop at once, its not-run line, the SAMPLE's preconditions and the two closing lines, R52's x-preflight-unexpected, R51's folder, R53's call, PF9's node calls and their samples, PF10's keys, PF15's data (R83, R93), R57's text for a held lock and R56's bound (pf3_length); non-ASCII written \\uXXXX." };
  return {
    commands: `${JSON.stringify(commandsJson, null, 2)}\n`,
    d1: `${JSON.stringify({ ...d1Json, source }, null, 2)}\n`,
    rows: `${JSON.stringify({ ...rowsJson, source }, null, 2)}\n`,
    dropped: droppedMd(commit),
    // R29: a test input only (the .ps1 holds the same lines in run.embed); its first line, a comment, is skipped.
    ruleset: `# rs-ruleset.txt (R29, "Ruling: U4a's four points"): ${U4A.provenance}, LG's address written <LG>; normalized by R28; generated by tools/gen-data.mjs, never edit it by hand\n${U4A.ruleset.join("\n")}\n`,
    replay: `${JSON.stringify(replay, null, 2)}\n`,
  };
}

// ---- U5 set 2: PF12's transcript, run-rows' walks R50 names (data/replay.json, and a fourth here-string) ---------------
// The walks are run-rows.test.mjs's own (tests/walks.mjs builds them on the data this run writes, never on the file
// on disk), so the replay and the test walks are the same data. Each walk the table names carries its declared end, by
// text id, never recorded from a run: its exit code (0 Done, 1 a row's stop, 2 x-unexpected), the row it ended in, its
// last screen line, the lines it must also print, and for the short paths R50 names, the files in its raw folder.
// The embed keeps the base world once and each walk as its difference from it; replies and their keys (host and
// command) are interned in two pools. R50's coverage is asserted here from the declared ends: every printed stop text
// (the set run-rows' coverage test computes), Done, the short path's ends, M3, R49 both ways, T4's states, the lock.
const { world } = await import(pathToFileURL(join(BASE, "tests", "walks.mjs")).href);
const REPLAY_BOTH = ["bringup.tar.gz", "trial.tar.gz"];
const rStop = (item, row, last, more = {}) => ({ item, code: 1, row, last, ...more });
const rDone = (item, more = {}) => ({ item, code: 0, row: "25", last: { row: "25" }, ...more });
// R66: a stop at row 4, 6, 7 or 9 prints its own text, then row 24's results line last (declared by its form).
const rEarly = (row, text) => ({ item: "texts", code: 1, row, last: { results: true }, prints: [text] });
const REPLAY_TABLE = [
  // R91: row 3's line once it has passed.
  ["on time", rDone("done", { prints: [{ line: "3" }, { line: "17b" }] })],
  ["0: the lock held", rStop("lock", "0", { row: "0", fill: { "<the check>": "another start of the script is running" } })],
  ["1: rs.nt points elsewhere", rStop("texts", "1", { row: "1" })],
  ["1a: he types n", rStop("texts", "1a", { row: "1a" })],
  // R90: one empty answer at row 1a, then a wrong one three times at row 2, so both asked-again lines run on his 5.1.
  ["2: the last two groups differ", rStop("texts", "2", { row: "2" }, { prints: [{ line: "1a" }, { line: "2" }] })],
  ["3: not RS", rStop("texts", "3", { row: "3" })],
  // R91: run 3 #1 at 255 until its budget ends (it takes row 11's old walk's place: 97 walks stay).
  ["3: no login", rStop("texts", "3", { script: FIX2.r91.id })],
  ["3: RS restarted (T0 61 s later)", rStop("texts", "3", { script: "x3-reboot" })],
  ["3: the laptop 61 s fast", rStop("texts", "3", { script: "x3-clock-fast", fill: { "<m>": "2" } })],
  ["3: the laptop 61 s slow", rStop("texts", "3", { script: "x3-clock-slow", fill: { "<m>": "2" } })],
  // R85 (set 4): "R50 puts the first in the replay" (its 97th walk).
  ["3: RS runs another Ubuntu", rStop("texts", "3", { script: "x3-image" })],
  ["4: FAILED", rEarly("4", { row: "4" })],
  ["5: confirmed after T0 + 15", rStop("texts", "5", { row: "5" })],
  ["6: user data differs", rEarly("6", { row: "6" })],
  // U8's fix pass, set 1 (R63): a user-data line that does not decode is a mismatch, so its try and catch run on his 5.1.
  ["6: user data not base64", rEarly("6", { row: "6" })],
  ["9: user data not UTF-8", rEarly("9", { row: "9", index: 1 })],
  // Set 1b (R66): the frozen rs.yaml itself saved (its section sign included), through the frozen redact-check on his
  // 5.1; an address in a saved output stops row 23 on the early path, its text after row 7's.
  ["6: head differs", rEarly("6", { row: "6" })],
  ["7: an address in the saved rs-peers.txt (the early path's row 23)", { item: "texts", code: 1, row: "23", last: { row: "23" }, prints: [{ row: "7" }] }],
  ["7: a key differs", rEarly("7", { row: "7" })],
  ["8: LG not reached", rStop("texts", "8", { row: "8" })],
  ["9: FAILED", rEarly("9", { row: "9", index: 0 })],
  ["9: not lg", rEarly("9", { row: "9", index: 1 })],
  ["10: 10r none", rStop("texts", "10", { row: "10" })],
  ["12: C5", rStop("short", "12", { row: "12", label: "C5" }, { raw: ["bringup.tar.gz"] })],
  ["12: DIFFERS", rStop("texts", "12", { row: "12", label: "DIFFERS" })],
  ["12: alone 0", rStop("texts", "12", { row: "12", label: "`alone` 0" })],
  ["12: other (no c5.txt, no STOP)", rStop("texts", "12", { row: "12", label: "Other" })],
  ["12: another block runs", rStop("texts", "12", { read: "x12-busy" })],
  ["12: live past 10 min", rStop("texts", "12", { read: "x12-limit" })],
  ["12: cut before any send", rStop("texts", "12", { read: "x12-cut" })],
  ["12: none after this start's send", rStop("t4", "12", { read: "x12-cnr" })],
  ["13: none after the send", rStop("texts", "13", { row: "13" })],
  ["14: P1 trip", rStop("texts", "14", { row: "14", label: "P1 trip" }, { raw: REPLAY_BOTH })],
  ["14: the probe exited non-zero", rStop("texts", "14", { row: "14", index: 1 })],
  ["14: another block runs", rStop("texts", "14", { read: "x14-busy" })],
  ["14: none after the send", rStop("t4", "14", { read: "x14-cnr" })],
  ["14: live past 25 min", rStop("texts", "14", { read: "x14-cut" })],
  ["14: move-cut before any send (A)", rStop("texts", "14", { read: "x14-movecut" })],
  ["15: the read finds the trial not moved", rStop("texts", "15", { row: "15" })],
  ["15b: the tar fails", rStop("texts", "15b", { row: "15b" })],
  ["16: the call refused", rStop("texts", "16", { row: "16" })],
  ["16: another block runs", rStop("short", "16", { read: "x16-busy" }, { raw: REPLAY_BOTH })],
  ["16: none after an exit-0 call", rStop("t4", "16", { read: "x16-cnr" })],
  ["16: live past D - 0:20", rStop("short", "16", { read: "x16-limit" }, { raw: REPLAY_BOTH })],
  ["16: cut before any send (A)", rDone("texts", { prints: [{ read: "x16-cut" }] })],
  ["16: a server block stopped", rDone("texts", { prints: [{ line: "16" }] })],
  ["18: another block runs", rStop("texts", "18", { read: "x18-busy" })],
  ["18: live past 15 min", rStop("short", "18", { read: "x18-limit" }, { raw: REPLAY_BOTH })],
  ["18: the call refused", rDone("texts", { prints: [{ read: "x18-call" }] })],
  ["18: none after an exit-0 call", rDone("t4", { prints: [{ read: "x18-cnr" }] })],
  ["18: cut after the call", rDone("texts", { prints: [{ read: "x18-cut" }] })],
  ["19: another block runs", rStop("texts", "19", { read: "x19-busy" })],
  ["19: none after the send", rStop("t4", "19", { read: "x19-cnr" })],
  ["boundary: collect 7 minutes over its figure", rStop("short", "19", { read: "x19" }, { raw: REPLAY_BOTH })],
  ["19a: a trial file left", rStop("short", "19a", { read: "x19a" }, { raw: REPLAY_BOTH })],
  ["19a: unread", rStop("texts", "19a", { read: "x19a-cnr" })],
  ["20: RS unread", rStop("texts", "20", { row: "20" })],
  ["21: a copied file differs from RS's line", rStop("texts", "21", { row: "21" })],
  ["22: an address planted in s14/", rStop("texts", "22", { row: "22" })],
  ["23: an address planted in collect/", rStop("texts", "23", { row: "23" })],
  ["24: the results file cannot be written", rStop("texts", "24", { row: "24" })],
  ["x: the peers call breaks", { item: "texts", code: 2, row: "7", last: { literal: "Last step: 7" }, prints: [{ script: "x-unexpected" }] }],
  ["14a: past D - 2:30", rStop("short", "14a", { path: "M1" }, { raw: ["bringup.tar.gz"] })],
  ["16a: past E - 1:00 after a wait (R12)", rStop("short", "16a", { path: "M2" }, { raw: REPLAY_BOTH })],
  ["18a: the server chain ends after D - 0:30", rDone("m3", { prints: [{ path: "M3" }] })],
  ["R49: an scp that fails twice, then copies", rDone("r49")],
  // U8's fix pass, set 2a: R74 replaces R49's one budget (a copy that succeeds ends it), and bounds row 21 by D.
  ["R74: a later copy fails for 5 minutes after a success", rStop("r49", "21", { row: "21" })],
  ["R74: failures spread between successes, more than 5 minutes in all, finish", rDone("r74")],
  ["R74: D reached part-way through row 21's copies", rStop("r74", "21", { row: "21" }, { raw: ["r1.tar.gz"] })],
  // R72 and R73 (Q5 (f)): the real layout's two ends, and five planted names in row 20's lines, each not copied.
  ["21: a split judge read and an S14 re-run (53 copies)", rDone("r73")],
  ["R72: five planted names in row 20's lines", rDone("r72")],
  // Set 2b: R75's restart once the server chain has started (Q6's test: every LG call failing reaches Done), with and
  // without the earlier start's ping and 'LG is free' journalled; R77's lines in another language, and none.
  ["R75: a restart after the server chain's call, LG deleted (every LG call fails)", rDone("r75", { prints: [{ literal: U8Q67.r75.line }, { line: "17b" }] })],
  ["R75: the same, the earlier start's ping and 'LG is free' journalled", rDone("r75", { prints: [{ literal: U8Q67.r75.line }] })],
  ["R77: ping.exe in Turkish", rDone("r77")],
  ["R77: no statistics lines", rDone("r77")],
  // Set 2c: R68 and R69, row 2's two groups typed with spaces (they pass) and the last group alone (typed three times,
  // R90, it stops).
  ["2: the two groups typed with spaces", rDone("r69")],
  ["2: only the last group typed", rStop("r69", "2", { row: "2" })],
  // T4's three states at each never-re-issue step's read, as the journal's contexts: a resume whose earlier start sent
  // nothing reaches every step in A, then reads it in B after its own send; the C walks resume after an earlier send.
  ["3: T0 1 s later", rDone("t4")],
  ...["12", "14", "16", "18"].flatMap((n) => [
    [`resume: ${n} sent before, ended`, rDone("t4")],
    [`resume: ${n} sent before, live then ended`, rDone("t4")],
    [`resume: ${n} sent before, none`, n === "18" ? rDone("t4", { prints: [{ read: "x18-cnr" }] }) : rStop("t4", n, { read: `x${n}-cnr` })],
    [`resume: ${n} sent before, cut`, n === "16" || n === "18" ? rDone("t4", { prints: [{ read: `x${n}-cut` }] }) : rStop("t4", n, { read: `x${n}-cut` })],
  ]),
  ["resume: 19 sent before, live then ended", rDone("t4")],
  ["resume: 19 sent before, cut, re-run", rDone("t4")],
  ["resume: 19 sent before, none", rStop("t4", "19", { read: "x19-cnr" })],
];
/** A declared text, from the data: a row's (by label, index or its one text), a read's, a script's, a path's, a line. */
function replayText(data, r) {
  const fill = (t) => Object.entries(r.fill ?? {}).reduce((x, [k, v]) => x.split(k).join(v), t);
  if (r.literal !== undefined) return r.literal;
  if (r.results) return data.run.early.results_line;
  if (r.read) return data.reads.texts[r.read].text;
  if (r.script) return fill(data.run.script_texts[r.script].text);
  if (r.path) return data.run.paths[r.path].text;
  if (r.line) return data.run.lines[r.line];
  const ts = data.run.rows[r.row];
  const t = r.index !== undefined ? ts[r.index] : r.label !== undefined ? ts.find((x) => x.label === r.label) : ts.length === 1 ? ts[0] : undefined;
  assert.ok(t, `a declared text: ${JSON.stringify(r)}`);
  return fill(t.text);
}
function replayData(data, commit) {
  const { WALKS, base } = world(data);
  const keys = [];
  const keyAt = new Map();
  const pool = [];
  const poolAt = new Map();
  const key = (k) => { if (!keyAt.has(k)) { keyAt.set(k, keys.length); keys.push(k); } return keyAt.get(k); };
  const reply = (x) => { const j = JSON.stringify(x); if (!poolAt.has(j)) { poolAt.set(j, pool.length); pool.push(x); } return poolAt.get(j); };
  const pairs = (replies, skip) => Object.entries(replies).filter(([k, v]) => !skip || JSON.stringify(v) !== JSON.stringify(skip[k])).map(([k, v]) => [key(k), v.map(reply)]);
  // A walk's start as epoch seconds: 7.7's ConvertFrom-Json reads a bare ISO date string as a DateTime, 5.1's does not.
  const epoch = (iso) => { const t = Date.parse(iso) / 1000; assert.ok(Number.isInteger(t) && /Z$/.test(iso), `a walk's start in UTC whole seconds: ${iso}`); return t; };
  const b = base();
  const FIELDS = ["start", "typed", "replies", "signatures", "firewall", "awake", "vms", "journals", "env", "jumps", "frozenEdit", "lockHeld", "throwAt", "journalDir", "nodeExit", "results", "zipDir", "runFiles", "fast"];
  const baseOut = { ...b, start: epoch(b.start), replies: pairs(b.replies) };
  const walks = REPLAY_TABLE.map(([name, expect]) => {
    const w = WALKS.filter((x) => x.name === name);
    assert.equal(w.length, 1, `the replay's walk ${name}: one run-rows walk of that name`);
    const diff = {};
    for (const [k, v] of Object.entries(w[0])) {
      if (k === "name") continue;
      assert.ok(FIELDS.includes(k), `${name}: a field the replay carries (${k}; a walk in an earlier walk's clone, R43's, is not carried)`);
      if (k === "replies") { const p = pairs(v, b.replies); if (p.length) diff.replies = p; } else if (JSON.stringify(v) !== JSON.stringify(b[k])) diff[k] = k === "start" ? epoch(v) : v;
    }
    for (const j of Object.values(w[0].journals)) assert.ok(Array.isArray(j), `${name}: its journals are whole lines (the write helper writes them)`);
    for (const k of Object.keys(w[0].env)) assert.ok(["NODE_OPTIONS", "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY"].includes(k), `${name}: a walk sets only N9's four removed variables (never PATH: N9 sets it once, before the first native call)`);
    return { name, item: expect.item, expect: { code: expect.code, row: expect.row, last: expect.last, prints: expect.prints ?? [], ...(expect.raw ? { raw: [...expect.raw].sort() } : {}) }, w: diff };
  });
  // R50's coverage, from the declared ends: run-rows' coverage set of printed texts, each some walk's last line or one
  // of its printed lines (a text with placeholders by its parts, as that test reads it).
  const ROW_IDS = ["0", "1", "1a", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14a", "14", "14s", "15", "15b", "16a", "16", "17", "17b", "18a", "18", "19a", "19", "20", "20m", "21", "22", "23", "24", "25"];
  const READ_IDS = ["10r", "12r", "13r", "14r", "16r", "18r", "19r"];
  const set = [];
  for (const id of [...ROW_IDS, ...READ_IDS]) for (const t of data.rows[`run ${id}`].stop_texts.filter((x) => x.role === "printed" || x.role === "summary line")) set.push(t.full);
  for (const id of ["M1", "M2", "M3"]) for (const t of data.rows[`path ${id}`].stop_texts.filter((x) => x.role === "printed")) set.push(t.full);
  for (const e of data.reads.decide.filter((x) => READ_IDS.includes(x.read) && x.applies)) for (const id of e.texts) set.push(data.reads.texts[id].text);
  for (const v of Object.values(data.run.script_texts)) set.push(v.text);
  for (const v of Object.values(data.run.lines)) set.push(v);
  const said = walks.flatMap((w) => [w.expect.last, ...w.expect.prints].map((r) => replayText(data, r)));
  const texts = [...new Set(set)];
  for (const t of texts) {
    const parts = t.split(/<[^<>]+>/).map((p) => p.trim()).filter(Boolean);
    assert.ok(said.some((l) => parts.every((p) => l.includes(p))), `R50: the replay reaches ${t}`);
  }
  // R50's other items, each by its walks' declared ends.
  const by = (item) => walks.filter((w) => w.item === item);
  const ends = (w) => replayText(data, w.expect.last);
  assert.ok(by("done").some((w) => w.expect.code === 0), "R50: Done on the normal path");
  for (const [what, t] of [["M1", data.run.paths.M1.text], ["M2", data.run.paths.M2.text], ...["x16-limit", "x18-limit", "x19", "x19a"].map((id) => [id, data.reads.texts[id].text])]) assert.ok(by("short").some((w) => ends(w) === t && w.expect.raw), `R50: the short path's end after ${what}, its raw folder declared`);
  assert.ok(by("short").some((w) => ["12", "13", "14", "15", "15b", "16"].includes(w.expect.row) && JSON.stringify(w.expect.raw) === JSON.stringify(REPLAY_BOTH)), "R50: a row 12-16 stop's short path, both tarballs in raw");
  assert.ok(by("m3").some((w) => w.expect.code === 0 && w.expect.prints.some((p) => p.path === "M3")), "R50: M3");
  assert.deepEqual(by("r49").map((w) => w.expect.code).sort(), [0, 1], "R50: R49's budget both ways");
  assert.ok(by("r49").some((w) => w.expect.code === 1 && ends(w) === data.run.rows["21"][0].text), "R50: a spent budget stops with row 21's text");
  for (const n of ["12", "14", "16", "18"]) for (const s of ["ended", "live then ended", "none", "cut"]) assert.ok(by("t4").some((w) => w.name === `resume: ${n} sent before, ${s}`), `R50: T4 at row ${n} in C: ${s}`);
  assert.equal(by("lock").length, 1, "R50: N14's lock refusing a second start");
  const embedObj = { keys, pool, base: baseOut, walks };
  const bare = [];
  const scan = (o) => { if (typeof o === "string") { if (/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(o) && !/\s/.test(o)) bare.push(o); } else if (Array.isArray(o)) o.forEach(scan); else if (o && typeof o === "object") Object.values(o).forEach(scan); };
  scan(embedObj);
  assert.deepEqual(bare, [], "replay.embed holds no bare date string (7.7 would read it as a DateTime)");
  const embed = toAscii(JSON.stringify(embedObj));
  assert.ok(/^[\x20-\x7e]+$/.test(embed), "replay.embed is printable ASCII");
  // The SAMPLE's expected lines (PF14, N21): it is made from the on-time walk ("done"), whose raw folder holds the
  // two tarballs its scp replies write; RAW-SHA256SUMS must hold exactly their lines, in sha256sum's form, raw/ paths.
  const done = walks.filter((w) => w.item === "done");
  assert.equal(done.length, 1, "PF14: one on-time walk to make the SAMPLE from");
  const onTime = WALKS.find((x) => x.name === done[0].name);
  const sampleRaw = ["r1.tar.gz", "trial.tar.gz"].map((f) => {
    const rs = onTime.replies[`scp npt-rs:/var/lib/npt/results/${f}`];
    assert.ok(rs && rs.length === 1 && typeof rs[0].file === "string", `PF14: the on-time walk copies ${f}`);
    return `${sha256(rs[0].file)}  raw/${f}`;
  });
  return {
    schema: 1,
    source: { plan: PLAN_LABEL, commit, walks: "tests/walks.mjs (run-rows.test.mjs's own walks)", ruling: "R50 (\"Ruling: U5's five points\")" },
    items: U5.r50,
    texts: texts.length,
    walks: walks.map(({ name, item, expect }) => ({ name, item, expect })),
    // R55: the SAMPLE's RS-LINES, RS's line for the trial's tarball (its copy was checked against it, so its hash is
    // the copied file's); the on-time walk packs no bring-up.
    sample: { walk: done[0].name, raw: sampleRaw, rs_lines: sampleRaw.filter((l) => l.endsWith("  raw/trial.tar.gz")).map((l) => l.replace("  raw/", "  ")), branches: walks.length, mark: "SAMPLE.txt", lists: ["SAMPLE.txt", "SAMPLE-branches.txt"] },
    embed,
    embed_contract: "r1-run.ps1 holds replay.embed byte for byte as the whole body of a fourth single-quoted here-string ($ReplayJson), after preflight.embed's, between the same two marker lines; PF12 parses it, nothing else does: keys (each reply's host and command, or a laptop program), pool (the replies), base (run-rows' base world, its replies as [key, [reply...]] pairs) and walks (each one's name, R50 item, declared end and its difference from the base); non-ASCII written \\uXXXX.",
  };
}

// ---- R56: L, the longest path below the clone that the script writes or reads, computed from the data -----------------
// The run's own layout below a clone: the frozen files it reads (.gate\npt-run\), N14's lock, the pair's journal, the
// SSH folder's files (Get-RunPaths' and row 2's names), and the pair's run folder (R47): results\ with every file of
// U1.5's list (RS's selected files, the laptop's, the trial's two, r1-run.ps1's ping and N27 names: the checker's
// SCRIPT_NAMES), raw\ with the tarballs, and the results file. Preflight's below .gate\<R51's folder>\<start id>\:
// PF8's empty file, PF10's config, the replay's screen file, the SAMPLE's folder (its two SAMPLE files too) and
// archive, and each walk's clone (walks\w<nn>\clone\, the run's layout again, with the transcript's own file names) and
// its vms.txt. A start id is s, 16 characters of UTC time, a dash and the process id, at its widest (10 digits: a
// Windows process id is a 32-bit number); a pair's key is 16 hex digits (R30). On the run day, RS's own names in
// collect\ and s14\ are R56's 40; here only the folder's name counts for them.
const { SCRIPT_NAMES } = await import(pathToFileURL(join(BASE, "tools", "check-results.mjs")).href);
function pathBound(data, replay) {
  const t = JSON.parse(replay.embed);
  const W = (p) => p.replaceAll("/", "\\");
  const key = "0123456789abcdef";
  const id = `s20261209T100000Z-${"4".repeat(10)}`;
  const R = data.run.results;
  const resultsNames = [...R.from_rs, ...R.laptop_made.map((x) => (x === "the laptop ping lines" ? SCRIPT_NAMES.ping : x)), ...R.trial_sent, ...SCRIPT_NAMES.saved];
  assert.ok(resultsNames.includes(U5R.r55.file), "R56: the results' list holds RS-LINES (R55)");
  const rawNames = [...new Set([...R.raw_never_sent, ...R.rs_lines.names])];
  // The transcript's own names: each row 20 line's file that R72 lets row 21 copy into results\ (R73: one scp per
  // line, to its own relative name), its results and runFiles, its journals. R80's part rules too (a device name as a
  // part's text before its first dot, upper-cased; a part that ends in a dot); its twin rule only drops names, so
  // leaving it out keeps L an upper bound.
  const n = data.run.names;
  const nameOk = (x) => (n.fixed.includes(x) || new RegExp(n.pattern).test(x)) && !x.split("/").some((p) => n.parts.includes(p) || n.devices.includes(p.split(".")[0].toUpperCase()) || p.endsWith(".")) && !new RegExp(n.ipv4).test(x);
  const row20 = t.keys.map((k, i) => [k, i]).filter(([k]) => k === `npt-rs ${data.commands["run 20 #1"].command}`).map(([, i]) => i);
  assert.equal(row20.length, 1, "R56: the transcript's one key for row 20's call");
  const tree = [...new Set([t.base, ...t.walks.map((w) => w.w)].flatMap((w) => (w.replies ?? []).filter(([k]) => k === row20[0]).flatMap(([, rs]) => rs.flatMap((j) => t.pool[j].lines ?? []))))]
    .filter((l) => /^[0-9a-f]{64} {2}\S/.test(l)).map((l) => l.slice(66)).filter(nameOk);
  const worlds = [t.base, ...t.walks.map((w) => w.w)];
  const tResults = worlds.flatMap((w) => Object.keys(w.results ?? {}));
  const tRun = worlds.flatMap((w) => Object.keys(w.runFiles ?? {}));
  const tJournals = worlds.flatMap((w) => Object.keys(w.journals ?? {}));
  const run = (names) => [
    ...data.run.frozen.map((f) => `.gate\\npt-run\\${f.path}`),
    ".gate\\npt-run.lock", `.gate\\npt-run-journal-${key}.txt`, ...tJournals.map((j) => `.gate\\${W(j)}`),
    ...["config", "known_hosts", "npt_r1", "npt_r1.pub", "rs-scan.pub"].map((f) => `.gate\\npt-run-ssh\\${f}`), ...R1F.r81.files,
    ...names.map((n) => `.gate\\npt-results-raw\\${key}\\results\\${W(n)}`), ...rawNames.map((n) => `.gate\\npt-results-raw\\${key}\\raw\\${n}`),
    `.gate\\npt-results-raw\\${key}\\npt-r1-results.zip`, ...tRun.map((n) => `.gate\\npt-results-raw\\${W(n)}`),
  ];
  const nn = `w${"9".repeat(Math.max(2, String(t.walks.length).length))}`;
  const pre = `.gate\\${PRE_DATA.folder}\\${id}\\`;
  const all = [
    ...run(resultsNames),
    ...[PRE_DATA.pf8.file, "ssh_config", "replay-screen.txt", "npt-r1-SAMPLE.zip"].map((f) => pre + f), ...Object.values(PRE_DATA.pf15.files).map((f) => pre + f),
    ...[...resultsNames, ...replay.sample.lists].map((n) => `${pre}sample\\results\\${W(n)}`), ...rawNames.map((n) => `${pre}sample\\raw\\${n}`),
    `${pre}walks\\${nn}\\vms.txt`, ...run([...resultsNames, ...tree, ...tResults]).map((p) => `${pre}walks\\${nn}\\clone\\${p}`),
  ];
  const longest = all.reduce((a, b) => (b.length > a.length ? b : a));
  const L = longest.length;
  const max = U5R.r56.limit - U5R.r56.sep - L - U5R.r56.rsNames;
  // R56's bound (set 2's addendum): m = 259 - 1 - 40 - L, from the L computed here.
  assert.equal(max, R56B.formula[0] - R56B.formula[1] - R56B.formula[2] - L, "R56's bound: m = 259 - 1 - 40 - L");
  assert.ok(max > 40, `R56: a clone path of at most ${max} characters is one he can have`);
  return { text: U5R.r56.text, placeholders: ["<n>", "<m>"], limit: U5R.r56.limit, sep: U5R.r56.sep, rs_names: U5R.r56.rsNames, below: L, max_clone: max, longest, pid_digits: 10, below_gate: L - ".gate\\".length, ruling: "R56, and R56's bound under R73's real layout (set 2's addendum)" };
}

if (args.includes("--changes")) {
  for (const c of RULING) {
    const what = c.append ? `append "${c.append.trim()}"` : c.to === null ? `kept, a question: ${c.question}` : `"${typeof c.from === "string" ? c.from : JSON.stringify(c.from)}" -> "${typeof c.to === "string" ? c.to : JSON.stringify(c.to)}"`;
    console.log(`${c.ruling}: ${c.table} ${c.row} (${c.column}): ${what}`);
  }
  for (const u of UNCHANGED) console.log(`unchanged, ${u.ruling}: ${u.cell}: ${u.why}`);
  process.exit(0);
}
// ---- r1-run.ps1's generated block (U3's item 6) -----------------------------------------------------------------------
const PS1 = resolve(opt("--ps1") ?? join(BASE, "r1-run.ps1"));
const PS1_BEGIN = "# ---- begin: written by tools/gen-data.mjs from data/commands.json (the RS and LG commands, and reads.embed); --check compares it; never edit it by hand ----";
const PS1_END = "# ---- end: written by tools/gen-data.mjs ----";
const psQuote = (s) => `'${s.replaceAll("'", "''")}'`;
/** The lines between the markers: `$Commands` (every RS and LG command, in commands.json's order), `$ReadsJson`,
 * `$RunJson`, `$PreflightJson` and `$ReplayJson` (U5: PF12's transcript, data/replay.json's embed). */
function ps1Block(commandsText, replayText) {
  const data = JSON.parse(commandsText);
  const replay = JSON.parse(replayText);
  const remote = Object.entries(data.commands).filter(([, e]) => e.side === "RS" || e.side === "LG");
  assert.ok(remote.length >= 30, `the RS and LG commands: ${remote.length}`);
  const lines = ["$Commands = [ordered]@{"];
  for (const [k, e] of remote) {
    assert.match(k, /^(?:run [0-9a-z]+|PF\d+) #\d+$/, `${k}: a key the .ps1's tag form reads`);
    assert.match(e.command, /^[\x20-\x7e]+$/, `${k}: printable ASCII`);
    lines.push(`  ${psQuote(k)} = ${psQuote(e.command)}`);
  }
  lines.push("}", "$ReadsJson = @'", data.reads.embed, "'@", "$RunJson = @'", data.run.embed, "'@", "$PreflightJson = @'", data.preflight.embed, "'@", "$ReplayJson = @'", replay.embed, "'@");
  assert.match(data.reads.embed, /^[\x20-\x7e]+$/, "reads.embed: one printable ASCII line");
  assert.match(data.run.embed, /^[\x20-\x7e]+$/, "run.embed: one printable ASCII line");
  assert.match(data.preflight.embed, /^[\x20-\x7e]+$/, "preflight.embed: one printable ASCII line");
  assert.match(replay.embed, /^[\x20-\x7e]+$/, "replay.embed: one printable ASCII line");
  assert.deepEqual(lines.flatMap((l, i) => (l.startsWith("'@") ? [i] : [])), [lines.length - 10, lines.length - 7, lines.length - 4, lines.length - 1], "no generated line but the four here-strings' last ones starts with '@");
  return lines;
}
/** The .ps1 with its block replaced; a file without exactly one begin and one end marker line, in that order, is refused. */
function ps1With(text, block) {
  const ls = text.split("\n");
  const b = ls.flatMap((l, i) => (l === PS1_BEGIN ? [i] : []));
  const e = ls.flatMap((l, i) => (l === PS1_END ? [i] : []));
  if (b.length !== 1 || e.length !== 1 || b[0] > e[0]) throw new Error(`r1-run.ps1's marker lines: ${b.length} begin and ${e.length} end line(s)${b.length === 1 && e.length === 1 ? ", the end before the begin" : ""}; nothing written`);
  return [...ls.slice(0, b[0] + 1), ...block, ...ls.slice(e[0])].join("\n");
}

if (args.includes("--check")) {
  const recorded = existsSync(OUTPUTS.commands) ? JSON.parse(readFileSync(OUTPUTS.commands, "utf8")).source : undefined;
  assert.ok(recorded, "data/commands.json exists");
  for (const [k, v] of Object.entries(recorded.sections ?? {})) if (READ.get(k) !== v) console.log(`a section read changed since generation: ${k}`);
  for (const k of READ.keys()) if (!(k in (recorded.sections ?? {}))) console.log(`a section read is new since generation: ${k}`);
  const want = build(opt("--commit") ?? recorded.commit);
  let bad = 0;
  for (const [k, p] of Object.entries(OUTPUTS)) {
    const same = existsSync(p) && readFileSync(p, "utf8") === want[k];
    console.log(`${same ? "same" : "DIFFERS"}  ${relative(REPO, p)}`);
    if (!same) bad++;
  }
  // The .ps1's block, against the commands.json this run would write.
  let ps1Same = false;
  let why = "";
  if (!existsSync(PS1)) why = " (missing)";
  else {
    const text = readFileSync(PS1, "utf8");
    try {
      ps1Same = ps1With(text, ps1Block(want.commands, want.replay)) === text;
    } catch (err) {
      why = ` (${err.message})`;
    }
  }
  console.log(`${ps1Same ? "same" : "DIFFERS"}  ${relative(REPO, PS1)}, its generated block${why}`);
  if (!ps1Same) bad++;
  process.exit(bad ? 1 : 0);
}
const commit = opt("--commit");
assert.match(commit ?? "", /^[0-9a-f]{40}$/, "--commit <the plan's commit, 40 hex>");
const out = build(commit);
assert.ok(existsSync(PS1), `${relative(REPO, PS1)} exists (the generator writes only its block)`);
const ps1Out = ps1With(readFileSync(PS1, "utf8"), ps1Block(out.commands, out.replay));
for (const [k, p] of Object.entries(OUTPUTS)) {
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, out[k]);
  console.log(`wrote ${relative(REPO, p)}`);
}
writeFileSync(PS1, ps1Out);
console.log(`wrote ${relative(REPO, PS1)}, its generated block`);
