// C9's row coverage, as the ruling's R1 and R2 word it (run-script-plan.md, "Ruling: U1.6 and U2's facts"):
//   - every kept row is in the script (r1-run.ps1), tagged `row A4`; a partial row's kept part too;
//   - every N id is where U1.2's third column puts it (R2): N10 and N29 in tests/, N30 in tests/ and at PF9, N31 in
//     the README and at PF0, every other N id in the script, at each place that column names;
//   - every "his" row is in README.md;
//   - every dropped, moved or partial row is in DROPPED.md, above its index (the index is printed from rows.json, so a
//     tag there proves nothing);
//   - no row is open; rows.json is the count (R1).
// The places, as the .ps1 and README.md must write them (the bar for the .ps1 and README units):
//   - a row: `row A4`, matched whole (`row A1` is not `row A10`), so it cannot be read as D1, T1 or P1;
//   - an N id at a place: one line holding both the place's anchor and the id, each matched whole (`N1` is not `N12`).
//     The anchors: `PF1` ... `PF14` for preflight's steps, `run row 14a` for run's steps, `path M1` for C4's miss paths;
//     in README.md, `PF0` for his check-and-start step, and any line for "the README";
//   - tests/: a test title in a tests/*.test.mjs file other than this one.
// README.md (the README unit): his steps carry no row id and no N id (the fetch ruling's word-for-word line, which
// names row G14, aside). They are `### Step <n>. <title> (<rough minutes>)` headings, numbered 1 to N in order across
// both days; one closing section (MAP_HEADING) maps each step to its ids, one `- Step <n>: <ids>` line per step, each
// id in a code span. So a his row and N31's PF0 are read from the map lines, each of which must name a step that
// exists, and R35's step is placed by step number (the step whose words hold R35's text, against the step the map gives
// the his row it goes before), never by where an id sits on the page.
// rows.json's own subtests and DROPPED.md's pass now; the .ps1's and the README's fail until those files exist.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { world } from "./walks.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const BASE = resolve(HERE, "..");
const ROWS = JSON.parse(readFileSync(join(HERE, "rows.json"), "utf8"));
const PS1 = join(BASE, "r1-run.ps1");
const README = join(BASE, "README.md");
const DROPPED = join(BASE, "DROPPED.md");
const ANSWERS = join(BASE, "rehearsal", "answers.json");
const INDEX_HEADING = "## Every row rows.json marks dropped, moved or partial";

const whole = (s) => new RegExp(`(?<![\\w-])${s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`);
const hasRow = (text, id) => whole(`row ${id}`).test(text);
const lineWith = (text, a, b) => text.split("\n").some((l) => whole(a).test(l) && whole(b).test(l));
/** The test titles of the files in tests/ other than this one. */
function titles(dir = HERE) {
  const out = [];
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".test.mjs") && f !== basename(fileURLToPath(import.meta.url)))) {
    for (const m of readFileSync(join(dir, f), "utf8").matchAll(/\btest\(\s*(["'`])((?:\\.|(?!\1)[\s\S])*?)\1/g)) out.push({ file: f, title: m[2] });
  }
  return out;
}
/** DROPPED.md above its index. */
function droppedBody(md) {
  const at = md.indexOf(INDEX_HEADING);
  assert.ok(at > 0, "DROPPED.md has its index heading");
  return md.slice(0, at);
}

const byKind = (...kinds) => ROWS.rows.filter((r) => kinds.includes(r.kind)).map((r) => r.id);

// ---- README.md's form: its steps, and the closing map tied to them ------------------------------------------------------
const MAP_HEADING = "## The checks behind each step";
/** README's steps in page order: { n, title, minutes (null when not counted), part (its `## ` heading), body, text }. */
function stepsOf(md) {
  const out = [];
  let part = null;
  let cur = null;
  for (const l of md.split("\n")) {
    const s = l.match(/^### Step (\d+)\. (.+)$/);
    if (s) { cur = { n: Number(s[1]), title: s[2], part, body: [] }; out.push(cur); continue; }
    if (/^## /.test(l)) part = l.slice(3);
    if (/^#{1,3} /.test(l)) { cur = null; continue; }
    if (cur) cur.body.push(l);
  }
  for (const s of out) {
    s.text = s.body.join("\n");
    const m = s.title.match(/\(about (half a minute|1 minute|(\d+) minutes)\)$/);
    s.minutes = !m ? null : m[1] === "half a minute" ? 0.5 : m[1] === "1 minute" ? 1 : Number(m[2]);
  }
  return out;
}
/** The closing map's lines, `- Step <n>: <ids>`: { n, ids (its code spans), line }. */
function mapOf(md) {
  const ls = md.split("\n");
  const at = ls.findIndex((l) => l === MAP_HEADING || l.startsWith(`${MAP_HEADING} (`));
  if (at < 0) return [];
  const end = ls.findIndex((l, i) => i > at && /^#{1,3} /.test(l));
  return ls.slice(at + 1, end < 0 ? ls.length : end).filter((l) => /^- Step \d+: /.test(l))
    .map((l) => ({ n: Number(l.match(/^- Step (\d+): /)[1]), ids: [...l.matchAll(/`([^`]+)`/g)].map((x) => x[1]), line: l }));
}
/** The map lines whose step is one of README's steps. */
const tiedMap = (md) => { const ns = new Set(stepsOf(md).map((s) => s.n)); return mapOf(md).filter((m) => ns.has(m.n)); };
/** Each miss, as text: the checks C9, R1 and R2 name. */
const misses = {
  script: (ps1) => byKind("kept", "partial").filter((id) => !hasRow(ps1, id)).map((id) => `row ${id} is not in r1-run.ps1`),
  // A his row is in the README when a map line of a step that exists names it.
  readme: (md) => byKind("his").filter((id) => !tiedMap(md).some((m) => m.ids.includes(`row ${id}`))).map((id) => `row ${id} (his) is not in README.md`),
  // The map is tied to the steps: steps numbered 1 to N in page order, and each map line naming one of them.
  readmeMap: (md) => {
    const ns = stepsOf(md).map((s) => s.n);
    const out = ns.every((n, i) => n === i + 1) && ns.length > 0 ? [] : [`README.md's steps are not numbered 1 to N in order: ${ns.join(", ")}`];
    for (const m of mapOf(md)) if (!ns.includes(m.n)) out.push(`the map names step ${m.n}, which is not a step of README.md`);
    return out;
  },
  dropped: (md) => byKind("dropped", "moved", "partial").filter((id) => !hasRow(droppedBody(md), id)).map((id) => `row ${id} is not in DROPPED.md above its index`),
  nScript: (ps1) => ROWS.n_ids.flatMap((n) => n.places.ps1.filter((a) => !lineWith(ps1, a, n.id)).map((a) => `${n.id} is not at ${a} in r1-run.ps1`)),
  // An N id is in the README when a map line of a step names it; at PF0, when that line names PF0 too.
  nReadme: (md) => ROWS.n_ids.flatMap((n) => n.places.readme.filter((a) => !tiedMap(md).some((m) => m.ids.includes(n.id) && (a === "README" || m.ids.includes(a))))
    .map((a) => `${n.id} is not ${a === "README" ? "in" : `at ${a} in`} README.md`)),
  // A step a ruling adds to his README (R35), word for word, in a step whose number comes before the step the map gives
  // the his row it names (by step number: the map's place on the page says nothing).
  readmeSteps: (md) => ROWS.readme_steps.filter((st) => {
    const his = ROWS.rows.find((r) => r.kind === "his" && (r.note ?? "").startsWith(`${st.before},`));
    const own = stepsOf(md).find((s) => s.text.includes(st.text));
    const target = tiedMap(md).find((m) => m.ids.includes(`row ${his.id}`));
    return !own || !target || own.n >= target.n;
  }).map((st) => `${st.ruling}'s step is not in README.md before "${st.before}"`),
  nTests: (ts) => ROWS.n_ids.filter((n) => n.places.tests && !ts.some((t) => whole(n.id).test(t.title))).map((n) => `${n.id} is in no test title in tests/`),
};

// ---- a conforming .ps1, README and test list, made from rows.json, to show each check can pass -----------------------
function conforming() {
  const ps1 = [...byKind("kept", "partial").map((id) => `# row ${id}`),
    ...ROWS.n_ids.flatMap((n) => n.places.ps1.map((a) => `# ${a}: ${n.id}`))].join("\n");
  // His README's form: R35's step first, a fetch step, one step per his row, a check-and-start step; the map ties each
  // to its ids (N2 and N31 at the README, N31 at PF0 too).
  const his = byKind("his");
  const md = ["## A day", "### Step 1. the R35 step (about half a minute)", ...ROWS.readme_steps.map((st) => st.text), "### Step 2. the fetch (about 1 minute)", "words",
    ...his.flatMap((id, i) => [`### Step ${i + 3}. a his step (about 1 minute)`, "words"]), `### Step ${his.length + 3}. check and start (about 1 minute)`, "words",
    MAP_HEADING, "- Step 1: `ruling R35`", "- Step 2: `N31`", ...his.map((id, i) => `- Step ${i + 3}: \`row ${id}\``), `- Step ${his.length + 3}: \`PF0\`, \`N31\`, \`N2\``, ""].join("\n");
  const ts = ROWS.n_ids.filter((n) => n.places.tests).map((n) => ({ file: "x.test.mjs", title: `${n.id}: its check` }));
  return { ps1, md, ts };
}

test("the checks pass a conforming .ps1, README and test list, and each catches its mutation", () => {
  const { ps1, md, ts } = conforming();
  const dropped = readFileSync(DROPPED, "utf8");
  for (const [k, f] of Object.entries(misses)) assert.deepEqual(f(k === "dropped" ? dropped : k.startsWith("nT") ? ts : /readme/i.test(k) ? md : ps1), [], `${k} passes`);
  assert.deepEqual(misses.script(ps1.replace("# row A5\n", "")), ["row A5 is not in r1-run.ps1"]);
  assert.deepEqual(misses.script(ps1.replace("# row A10\n", "# row A100\n")), ["row A10 is not in r1-run.ps1"], "row A10 is not row A100");
  assert.ok(misses.script(ps1.replace(/^# row T1$/m, "# row T10")).includes("row T1 is not in r1-run.ps1"), "row T1 is not row T10");
  assert.ok(misses.nScript(ps1.replace("# PF4: N1\n", "# PF4: N12\n")).includes("N1 is not at PF4 in r1-run.ps1"), "N1 is not N12");
  assert.ok(misses.nScript(ps1.replace("# run row 14: N16", "# run row 14a: N16")).includes("N16 is not at run row 14 in r1-run.ps1"), "run row 14 is not run row 14a");
  assert.ok(misses.nScript(ps1.replace("# run row 14r: N15", "# run row 14: N15")).includes("N15 is not at run row 14r in r1-run.ps1"), "N15 is at the reads (point 1): run row 14r is not run row 14");
  assert.ok(misses.nScript(ps1.replace("# PF1: N3", "# PF10: N3")).includes("N3 is not at PF1 in r1-run.ps1"), "PF1 is not PF10");
  assert.deepEqual(misses.readme(md.replace("- Step 3: `row B1`\n", "")), ["row B1 (his) is not in README.md"]);
  assert.deepEqual(misses.readme(md.replace("- Step 3: `row B1`\n", "- Step 99: `row B1`\n")), ["row B1 (his) is not in README.md"], "a map line naming no step ties nothing");
  assert.deepEqual(misses.nReadme(md.replace("`PF0`, `N31`, `N2`", "`PF0`, `N2`")), ["N31 is not at PF0 in README.md"]);
  const r35 = `${ROWS.readme_steps[0].text}\n`;
  assert.deepEqual(misses.readmeSteps(md.replace(r35, "")), ["R35's step is not in README.md before \"create LG\""]);
  const moved = md.replace(r35, "").replace("check and start (about 1 minute)\nwords", `check and start (about 1 minute)\n${r35.trimEnd()}`);
  assert.deepEqual(misses.readmeSteps(moved), ["R35's step is not in README.md before \"create LG\""], "R35's words in a step numbered after create LG's are a miss, wherever its map line sits");
  // The map tied to the steps: a step deleted while its map line stays, and two steps out of order.
  const gone = md.replace("### Step 4. a his step (about 1 minute)\nwords\n", "");
  assert.ok(misses.readmeMap(gone).includes("the map names step 4, which is not a step of README.md"), misses.readmeMap(gone).join("; "));
  assert.deepEqual(misses.readme(gone), [`row ${byKind("his")[1]} (his) is not in README.md`], "its his row is no longer tied to a step");
  const swapped = md.replace("### Step 3.", "### Step X.").replace("### Step 4.", "### Step 3.").replace("### Step X.", "### Step 4.");
  assert.equal(misses.readmeMap(swapped).length, 1, "steps numbered out of page order are a miss");
  assert.deepEqual(misses.nTests(ts.slice(1)), [`${ts[0].title.split(":")[0]} is in no test title in tests/`]);
  // A row that DROPPED.md names only in its index is a miss.
  const cut = dropped.replace(/\| row A1 \| the check that the laptop session ran[^\n]*\n/, "");
  assert.notEqual(cut, dropped);
  assert.deepEqual(misses.dropped(cut), ["row A1 is not in DROPPED.md above its index"]);
});

test("rows.json: the 96 rows, each with rev 4's kind after R1, none open; its partial and moved lists are its own rows'", () => {
  const ids = ROWS.rows.map((r) => r.id);
  const want = Object.entries({ A: 16, B: 18, C: 8, D: 6, G: 15, H: 5, T: 13, W: 15 }).flatMap(([l, n]) => Array.from({ length: n }, (_, i) => `${l}${i + 1}`));
  assert.deepEqual([...ids].sort(), [...want].sort(), "section 1's 96 row ids, once each");
  for (const r of ROWS.rows) assert.ok(["kept", "his", "dropped", "moved", "partial"].includes(r.kind), `row ${r.id} is not open: ${r.kind}`);
  assert.deepEqual(ROWS.partials, byKind("partial"), "partials: the rows marked partial (R1: A4, A7, B12, B14, G4, H2, T4, W9)");
  assert.deepEqual(ROWS.partials, ["A4", "A7", "B12", "B14", "G4", "H2", "T4", "W9"], "R1's eight");
  assert.deepEqual(ROWS.moved, ["H5", "W9 (its person event)"], "R1's moved items");
  assert.ok(ROWS.rows.find((r) => r.id === "W9").moved, "W9's person event is its moved part");
  for (const id of ["W2", "W12"]) assert.equal(ROWS.rows.find((r) => r.id === id).kind, "dropped", `row ${id}: a whole drop (R1)`);
  const g4 = ROWS.rows.find((r) => r.id === "G4");
  assert.deepEqual([g4.kind, g4.group, g4.dropped], ["partial", "T2 (iii)", "the results worktree on claude/npt-results, and the clone's role"], "R3");
  for (const r of ROWS.rows.filter((x) => x.kind === "partial")) assert.ok(r.kept && r.dropped, `row ${r.id}: its kept and dropped parts`);
  assert.deepEqual(ROWS.n_ids.map((n) => n.id), Array.from({ length: 31 }, (_, i) => `N${i + 1}`), "U1.2's 31 N ids");
});

test("every dropped, moved or partial row is in DROPPED.md, above its index", () => {
  const v = misses.dropped(readFileSync(DROPPED, "utf8"));
  assert.deepEqual(v, [], v.join("\n"));
});

test("R2: N10, N29 and N30 are in tests/, each in a test title of another file", () => {
  const v = misses.nTests(titles());
  assert.deepEqual(v, [], v.join("\n"));
});

test("every kept row, and each partial row's kept part, is in r1-run.ps1, tagged `row X`", () => {
  assert.ok(existsSync(PS1), "r1-run.ps1 does not exist yet (expected to fail until the .ps1 unit)");
  const v = misses.script(readFileSync(PS1, "utf8"));
  assert.deepEqual(v, [], v.join("\n"));
});

test("R2: every N id is at each place U1.2's third column gives it in r1-run.ps1", () => {
  assert.ok(existsSync(PS1), "r1-run.ps1 does not exist yet (expected to fail until the .ps1 unit)");
  const v = misses.nScript(readFileSync(PS1, "utf8"));
  assert.deepEqual(v, [], v.join("\n"));
});

test("every his row is in README.md, and N2 and N31 at their README places (R2), and R35's clock step before create LG; each read from the map, which is tied to the steps", () => {
  assert.ok(existsSync(README), "README.md does not exist yet (expected to fail until the README unit)");
  const md = readFileSync(README, "utf8");
  const v = [...misses.readme(md), ...misses.nReadme(md), ...misses.readmeSteps(md), ...misses.readmeMap(md)];
  assert.deepEqual(v, [], v.join("\n"));
  assert.equal(mapOf(md).length, stepsOf(md).length, "one map line per step");
});

// ---- README.md: his words, his commands, the ruled lines at their places, his minutes (the README unit) --------------
// Fable's three tests for his words, each with a mutation that bites: every prompt the script asks him is in the
// README word for word; every screen line the README quotes is the script's own text byte for byte; the hash command
// and both start commands are PF0's cells with the script's own modes. Beside them: the fetch ruling's commands and
// line, R58's words beside the preflight start, PF0's failure text, his minutes against R86's 29 (his 2a's 28 and R86's
// minute), and no id in his steps.
// The README's command boxes are ```powershell fences; its screen boxes, the script's own words, are ```text fences.
const DATA = JSON.parse(readFileSync(join(BASE, "data", "commands.json"), "utf8"));
const RDATA = ROWS.readme;
/** The lines of a document's fences of one language, their indentation taken off. */
function fenced(md, lang) {
  const out = [];
  let open = null;
  for (const l of md.split("\n")) {
    const f = l.match(/^(\s*)```(\w*)\s*$/);
    if (f && open === null) { open = { indent: f[1].length, lang: f[2] }; continue; }
    if (f && open !== null) { open = null; continue; }
    if (open !== null && open.lang === lang) out.push(l.slice(open.indent));
  }
  return out;
}
/** A document's fences of one language, each as its lines (indentation taken off). */
function fencedBlocks(md, lang) {
  const out = [];
  let open = null;
  for (const l of md.split("\n")) {
    const f = l.match(/^(\s*)```(\w*)\s*$/);
    if (f && open === null) { open = { indent: f[1].length, lang: f[2], lines: [] }; continue; }
    if (f && open !== null) { if (open.lang === lang) out.push(open.lines); open = null; continue; }
    if (open !== null) open.lines.push(l.slice(open.indent));
  }
  return out;
}
const psLiteral = (s) => s.replaceAll("''", "'");
/** The .ps1's words for him: its prompts (each Read-OperatorLine call's literal), N3's refusal (R59), its modes (the
 * ValidateSet, replay aside: it refuses to run on its own), its program table and the run key's file name. */
function ps1Words(ps1) {
  const n3 = ps1.match(/^# N3: [^\n]*\n[^\n]*\n\s*throw '((?:[^']|'')*)'\n/m);
  const modes = ps1.match(/\[ValidateSet\(((?:'[a-z]+'(?:, )?)+)\)\]/);
  const table = ps1.match(/^\$Programs = \[ordered\]@\{\n((?:  '[^']+' = '[^']+'\n)+)\}$/m);
  const ssh = ps1.match(/\$ssh = \[System\.IO\.Path\]::Combine\(\$gate, '([^']+)'\)/);
  const key = ps1.match(/Key = \[System\.IO\.Path\]::Combine\(\$ssh, '([^']+)'\)/);
  return {
    prompts: [...ps1.matchAll(/Read-OperatorLine -Prompt '((?:[^']|'')*)'/g)].map((m) => psLiteral(m[1])),
    n3: n3 ? psLiteral(n3[1]) : null,
    modes: modes ? [...modes[1].matchAll(/'([a-z]+)'/g)].map((m) => m[1]).filter((m) => m !== "replay") : [],
    programs: table ? [...table[1].matchAll(/= '([^']+)'/g)].map((m) => m[1]) : [],
    keyPath: ssh && key ? `.gate\\${ssh[1]}\\${key[1]}` : null,
  };
}
/** Every text the script prints that the README may quote: preflight.embed's and run's, his prompts and N3's refusal. */
function screenTexts(w) {
  const P = DATA.preflight;
  const R = DATA.run;
  return new Set([...Object.values(P.steps).map((s) => s.text), P.closing.passed, P.closing.failed, P.unexpected.text, P.unexpected.last, P.not_run, P.lock_held.text, P.pf3_length.text,
    ...Object.values(R.rows).flat().map((t) => t.text), ...Object.values(R.script_texts).map((t) => t.text), ...Object.values(R.lines), ...Object.values(R.paths).map((t) => t.text),
    ...Object.values(DATA.reads.texts).map((t) => t.text), ...w.prompts, w.n3]);
}
const SCRIPT_AT = "'<your clone>\\spikes\\netcode-proof-run\\r1-run.ps1'";
const PLACEHOLDERS = ["<your clone>", "<commit>"];
// His 2a's figures (3, 17 and 8: 28), with R86 kept (R1-FIX set 2, "Ruling: R1's first attempt, row 2's key read and
// PF15"): preflight again on the run day adds about 1 minute to the start, 3, 18 and 8 (29 in all).
const PART_MINUTES = [["The preflight day", 3], ["The run day: when you start", 18], ["The run day: when you come back", 8]];
const TOTAL_MINUTES = 29;
const readmeMisses = {
  prompts: (md, w) => (w.prompts.length === 2 ? [] : [`the script asks ${w.prompts.length} prompts, not rows 1a's and 2's`]).concat(w.prompts.filter((p) => !fenced(md, "text").includes(p)).map((p) => `the prompt is not in README.md word for word: ${p}`)),
  quoted: (md, w) => { const set = screenTexts(w); return fenced(md, "text").filter((l) => !set.has(l)).map((l) => `a quoted screen line is not the script's text: ${l}`); },
  closing: (md, w) => [DATA.preflight.closing.passed, DATA.preflight.closing.failed, DATA.run.rows["25"][0].text, DATA.preflight.lock_held.text, DATA.preflight.unexpected.text,
    DATA.preflight.unexpected.last, DATA.run.script_texts["x-unexpected"].text, DATA.run.lines["17b"], w.n3].filter((t) => !t || !fenced(md, "text").includes(t)).map((t) => `not quoted in a screen box: ${t}`),
  commands: (md, w) => {
    const cmds = fenced(md, "powershell");
    const out = [];
    if (!cmds.includes(DATA.commands["PF0 #1"].template.replace("<path>", SCRIPT_AT))) out.push("the hash command is not PF0's cell with the script's path");
    const start = DATA.commands["PF0 #2"].template.replace("<path>", SCRIPT_AT);
    const want = w.modes.map((m) => start.replace(/ preflight$/, ` ${m}`)).sort();
    const got = cmds.filter((c) => c.startsWith("powershell ")).sort();
    if (w.modes.length !== 2 || JSON.stringify(got) !== JSON.stringify(want)) out.push(`the start commands are not PF0's cell with the modes ${w.modes.join(" and ")}: ${got.join(" | ")}`);
    for (const c of cmds) {
      for (const p of c.match(/<[^<>]+>/g) ?? []) if (!PLACEHOLDERS.includes(p)) out.push(`a command's placeholder is not one the page explains: ${p}`);
      const exe = c.match(/^([A-Za-z]:\\[^ ']+\.exe) /);
      if (exe && !w.programs.includes(exe[1])) out.push(`a program the README calls by path is not in the script's table: ${exe[1]}`);
      if (!exe && !/^(?:powershell |\(?Microsoft\.PowerShell\.(?:Utility|Management)\\[A-Z][a-z]+-[A-Za-z]+ )/.test(c)) out.push(`a command is not a module-qualified cmdlet, a program by its path or PF0's start: ${c}`);
      for (const k of c.match(/'[^']*npt_r1[^']*'/g) ?? []) if (!k.startsWith(`'<your clone>\\${w.keyPath}`)) out.push(`the key's path is not Get-RunPaths' own: ${k}`);
    }
    if (!w.keyPath || !cmds.some((c) => c.includes(`'<your clone>\\${w.keyPath}'`))) out.push("no command makes the key at Get-RunPaths' path");
    // The window runs each pasted line as it lands: a command that asks him something (ssh-keygen's passphrase) stands
    // alone in its box, so no later line is read as his answer.
    for (const b of fencedBlocks(md, "powershell")) if (b.some((c) => /ssh-keygen\.exe /.test(c)) && b.length !== 1) out.push("ssh-keygen, which asks for a passphrase, shares its box with another line");
    if (/\\Users\\/i.test(md)) out.push("README.md names a Windows user folder");
    for (const m of md.matchAll(/[A-Za-z]:\\[^\s'`]*/g)) if (!m[0].startsWith("C:\\Windows\\System32\\")) out.push(`a drive path that is not System32's: ${m[0]}`);
    return out;
  },
  fetch: (md) => {
    const f = RDATA.fetch;
    const curl = f.commands[1].replace("'<that folder>\\r1-run.ps1'", `'${f.folder}\\r1-run.ps1'`).replace("'<raw link at READY's commit>'", `'${RDATA.raw.script}'`);
    const out = [];
    if (!fenced(md, "powershell").includes(f.commands[0])) out.push("the fetch ruling's New-Item command is not in a command box");
    const s = stepsOf(md).find((x) => fenced(x.text, "powershell").includes(curl));
    if (!s) out.push("the fetch ruling's curl command, at READY's commit in R1.md:18's form, is not in a step's command box");
    else if (!s.body.includes(f.line)) out.push("the fetch ruling's line is not a line of the fetch step, word for word");
    for (const c of RDATA.raw.cloud) if (!md.split("\n").some((l) => l.trim() === c)) out.push(`a cloud-config link is not R1.md:18's form at the frozen commit, on a line of its own: ${c}`);
    return out;
  },
  placed: (md) => {
    const out = [];
    const pre = stepsOf(md).find((x) => fenced(x.text, "powershell").includes(DATA.commands["PF0 #2"].template.replace("<path>", SCRIPT_AT)));
    if (!pre || !pre.body.some((l) => l.replace(/^- /, "") === RDATA.r58.words)) out.push("R58's words are not a line of the preflight start's step, word for word");
    const chk = stepsOf(md).find((x) => fenced(x.text, "powershell").includes(DATA.commands["PF0 #1"].template.replace("<path>", SCRIPT_AT)));
    if (!chk || !chk.text.replace(/\s+/g, " ").includes(DATA.rows.PF0.stop_texts[0].text)) out.push("PF0's failure text is not in the check step, word for word");
    return out;
  },
  minutes: (md) => {
    const out = [];
    const steps = stepsOf(md);
    const sum = (part) => steps.filter((s) => s.part?.startsWith(part)).reduce((a, s) => a + (s.minutes ?? 0), 0);
    for (const [part, m] of PART_MINUTES) {
      if (sum(part) !== m) out.push(`${part}: its steps' minutes sum to ${sum(part)}, not the ruled ${m}`);
      if (!md.includes(`\n## ${part} (about ${m} minutes`)) out.push(`${part}: its heading does not say about ${m} minutes`);
    }
    const total = PART_MINUTES.reduce((a, [, m]) => a + m, 0);
    if (total !== TOTAL_MINUTES || !md.includes(`About ${total} minutes of yours in all.`)) out.push(`the intro does not say R86's ${TOTAL_MINUTES} minutes (his 2a's 28 and R86's minute)`);
    if (!md.replace(/\s+/g, " ").includes(`about ${PART_MINUTES[1][1]} minutes when you start`)) out.push(`the intro does not say about ${PART_MINUTES[1][1]} minutes when he starts`);
    for (const s of steps) if (s.minutes === null && !/\(.*not counted in .*minutes\)$/.test(s.title)) out.push(`step ${s.n} gives no rough minutes and is not marked as not counted`);
    for (const s of steps) if (s.minutes !== null && !PART_MINUTES.some(([p]) => s.part?.startsWith(p))) out.push(`step ${s.n}'s minutes are in a part 2a does not count`);
    return out;
  },
  noIds: (md) => stepsOf(md).flatMap((s) => s.body.filter((l) => l !== RDATA.fetch.line && /(?<![\w-])row [A-Z]\d+(?![\w-])|(?<![\w-])N\d+(?![\w-])|(?<![\w-])PF0(?![\w-])/.test(l)).map((l) => `step ${s.n} carries an id: ${l.trim()}`)),
};
const realReadme = () => { assert.ok(existsSync(README), "README.md exists (the README unit)"); return readFileSync(README, "utf8"); };
const realWords = () => ps1Words(readFileSync(PS1, "utf8"));
/** A copy of the text with one exact piece replaced (asserted to occur once). */
const changed = (t, from, to) => { assert.equal(t.split(from).length - 1, 1, `the piece occurs once: ${from.slice(0, 60)}`); return t.replace(from, to); };

test("README: every prompt the script asks him (each Read-OperatorLine call in r1-run.ps1: rows 1a and 2) is in README.md word for word, in a screen box; a prompt changed by one character is a miss", () => {
  const md = realReadme();
  const w = realWords();
  assert.deepEqual(readmeMisses.prompts(md, w), []);
  // U8's fix pass, set 2c: row 2's prompt is R68's (rows.json's readme holds it from the ruling's words).
  assert.deepEqual(w.prompts, ["Type y if Hetzner's Primary IPs page shows this address for npt-lg", RDATA.r70.prompt]);
  assert.equal(RDATA.r70.prompt, "Type the last two groups of four of the fingerprint on RS's Hetzner console (8 characters)");
  assert.equal(readmeMisses.prompts(changed(md, "Type y if Hetzner's", "Type Y if Hetzner's"), w).length, 1);
  assert.equal(readmeMisses.prompts(md, { ...w, prompts: [...w.prompts.slice(0, 1), `${w.prompts[1]}.`] }).length, 1, "a prompt the script changed is a miss too");
});

test("README: every line it quotes in a screen box is the script's own text byte for byte (the data's printed texts, his prompts, N3's refusal as R59 keeps it); R54's two closing lines, Done's, R57's, R52's two, x-unexpected's, 'LG is free' and N3's refusal are among them; one changed character is a miss", () => {
  const md = realReadme();
  const w = realWords();
  assert.equal(w.n3, "This PowerShell is not Windows PowerShell 5.1. Start it from the plain 'Windows PowerShell' window.", "R59: N3's refusal keeps its own text");
  assert.equal(w.n3, DATA.preflight.steps.PF1.text, "and it is PF1's text");
  assert.deepEqual([...readmeMisses.quoted(md, w), ...readmeMisses.closing(md, w)], []);
  assert.ok(fenced(md, "text").length >= 10, `screen boxes: ${fenced(md, "text").length} lines`);
  const bad = changed(md, "\n  LG is free\n", "\n  LG is free.\n");
  assert.deepEqual([readmeMisses.quoted(bad, w).length, readmeMisses.closing(bad, w).length], [1, 1]);
  assert.equal(readmeMisses.quoted(changed(md, "Preflight passed. Drop this file", "Preflight passed! Drop this file"), w).length, 1);
});

test("README: the hash command and both start commands are PF0's cells with the script's path and its two modes (its ValidateSet, replay aside); every program a command calls by path is in the script's table, every cmdlet module-qualified, the key at Get-RunPaths' path, every placeholder one the page explains; no Windows user folder, no drive path but System32's; each change is a miss", () => {
  const md = realReadme();
  const w = realWords();
  assert.deepEqual(w.modes, ["run", "preflight"]);
  assert.equal(w.keyPath, ".gate\\npt-run-ssh\\npt_r1");
  assert.deepEqual(readmeMisses.commands(md, w), []);
  for (const [from, to] of [["-NoProfile -ExecutionPolicy Bypass -File '<your clone>\\spikes\\netcode-proof-run\\r1-run.ps1' run", "-NoProfile -ExecutionPolicy Bypass -File '<your clone>\\spikes\\netcode-proof-run\\r1-run.ps1' start"],
    ["powershell -NoProfile -ExecutionPolicy Bypass -File '<your clone>\\spikes\\netcode-proof-run\\r1-run.ps1' preflight", "powershell -NoLogo -ExecutionPolicy Bypass -File '<your clone>\\spikes\\netcode-proof-run\\r1-run.ps1' preflight"],
    ["(Microsoft.PowerShell.Utility\\Get-FileHash '<your clone>", "(Get-FileHash '<your clone>"],
    ["C:\\Windows\\System32\\OpenSSH\\ssh-keygen.exe", "C:\\Windows\\System32\\ssh-keygen.exe"],
    ["-f '<your clone>\\.gate\\npt-run-ssh\\npt_r1'", "-f '<your clone>\\.ssh\\npt_r1'"],
    ["Microsoft.PowerShell.Management\\Get-Content '<your clone>", "Get-Content '<your clone>"],
    ["-C npt-r1\n  ```\n- Its public half, one line: copy it. In Hetzner, Security, SSH keys, Add SSH key: paste it and name it npt-r1.\n  ```powershell\n", "-C npt-r1\n"],
    ["- Its public half, one line: copy it.", "- Its public half (C:\\Users\\someone), one line: copy it."]]) {
    assert.ok(readmeMisses.commands(changed(md, from, to), w).length > 0, `caught: ${to.slice(0, 70)}`);
  }
  assert.ok(readmeMisses.commands(md.replace("'<your clone>\\.gate\\npt-run-ssh'", "'<your folder>\\.gate\\npt-run-ssh'"), w).length > 0, "a placeholder the page does not explain");
});

test("README: the fetch step is the fetch ruling's: its two commands (curl's link in R1.md:18's form at READY's commit), then its one line word for word; the cloud-config links are R1.md:18's form at the frozen commit; R58's words beside the preflight start command; PF0's failure text in the check step; each moved or changed is a miss", () => {
  const md = realReadme();
  assert.ok(RDATA.raw.script.startsWith(RDATA.raw.form.split("<X>")[0]) && RDATA.raw.cloud.every((c) => c.startsWith(RDATA.raw.form.split("<X>")[0])), "the links' form is R1.md:18's");
  assert.equal(RDATA.raw.frozen, "d17acc97da3af789dce9dca7742add5a6d30ae80", "the frozen commit, as the run copy is pinned (the first act's check)");
  assert.deepEqual([...readmeMisses.fetch(md), ...readmeMisses.placed(md)], []);
  assert.equal(readmeMisses.fetch(changed(md, "never add it to git, and delete it", "never add it to git, and remove it")).length, 1, "the fetch line changed");
  assert.equal(readmeMisses.fetch(changed(md, "Shamble-Frontlines/<commit>/spikes/netcode-proof-run/r1-run.ps1'", "Shamble-Frontlines/main/spikes/netcode-proof-run/r1-run.ps1'")).length, 1, "the link not at READY's commit");
  assert.equal(readmeMisses.fetch(md.replace(`${RDATA.raw.cloud[1]}\n`, `${RDATA.raw.cloud[1].replace(RDATA.raw.frozen, "main")}\n`)).length, 1, "a cloud-config link at another commit");
  const r58 = `- ${RDATA.r58.words}\n`;
  assert.equal(readmeMisses.placed(changed(md, r58, "").replace("### Step 2. Check it (about half a minute)\n", `### Step 2. Check it (about half a minute)\n${r58}`)).length, 1, "R58's words moved to another step");
  assert.equal(readmeMisses.placed(changed(md, "Do not run it; tell me.", "Do not run it.")).length, 1, "PF0's failure text changed");
});

test("README: his minutes, summed by part, are R86's 29 (his 2a's 28 and R86's minute: 3 on the preflight day, 18 when he starts, 8 when he comes back), each part's heading and the intro say the same, every counted step gives its rough minutes and the others say they are not counted; a changed figure is a miss", () => {
  const md = realReadme();
  assert.deepEqual(readmeMisses.minutes(md), []);
  assert.deepEqual(stepsOf(md).map((s) => s.minutes), [1, 0.5, 1, 0.5, null, 0.5, 3, 2, 9, 1, 2, 0.5, 4, 2, 1, 1, null, null]);
  assert.equal(readmeMisses.minutes(changed(md, "### Step 6. Set the clock (about half a minute)", "### Step 6. Set the clock (about 2 minutes)")).length, 1);
  assert.equal(readmeMisses.minutes(changed(md, "About 29 minutes of yours in all.", "About 25 minutes of yours in all.")).length, 1);
});

test("README: his steps carry no row id, no N id and no PF0 (the fetch ruling's word-for-word line, which names row G14, aside); every id the map names is the plan's (a his row, N2, N31, PF0, a ruling or a condition); an id put into a step is a miss", () => {
  const md = realReadme();
  assert.deepEqual(readmeMisses.noIds(md), []);
  // R84's map lines add `ruling R83` and `ruling R84` (rows.json's readme, from the ruling's words).
  const known = new Set([...byKind("his").map((id) => `row ${id}`), "N2", "N31", "PF0", "the script's fetch", "ruling R5", "ruling R35", "ruling R54", "ruling R57", "ruling R58", "ruling R59", "C7", "C8 (c)", ...Object.values(RDATA.r84_map.adds).flat(), RDATA.r86_minutes.map]);
  for (const m of mapOf(md)) for (const id of m.ids) assert.ok(known.has(id), `step ${m.n}'s map names ${id}`);
  assert.equal(readmeMisses.noIds(changed(md, "A new key for this run only;", "A new key for this run only (row B2);")).length, 1);
  assert.equal(readmeMisses.noIds(changed(md, "Write down S.", "Write down S (N2).")).length, 1);
});

// U8's fix pass, set 2b (R76): README step 12's restart bullet ends with R76's sentence (rows.json's readme, from the
// ruling's words), its line breaks read as spaces.
const restartBullet = (md) => {
  const s = stepsOf(md).find((x) => x.n === Number(RDATA.r76.step));
  const at = s.body.findIndex((l) => l.startsWith("- If the window closed"));
  if (at < 0) return null;
  const out = [s.body[at]];
  for (let i = at + 1; i < s.body.length && /^ {2}\S/.test(s.body[i]); i++) out.push(s.body[i]);
  return out.map((l) => l.trim()).join(" ");
};
test("README (R76): step 12's restart bullet ends with R76's sentence word for word; a changed word, or the sentence moved out of the bullet, is a miss", () => {
  assert.equal(RDATA.r76.words, "If you have already deleted LG, start it again all the same: once the server chain has started, the run needs only RS.");
  assert.equal(RDATA.r76.step, "12");
  const ends = (md) => (restartBullet(md) ?? "").endsWith(` ${RDATA.r76.words}`);
  const md = realReadme();
  assert.ok(ends(md), restartBullet(md));
  assert.ok(restartBullet(md).startsWith("- If the window closed, or the laptop slept or lost its connection before the end: start the run again with step 10's command."), "the bullet's own words before it stay");
  assert.equal(ends(changed(md, "the run needs only RS.", "the run needs RS only.")), false, "a changed word");
  assert.equal(ends(changed(md, " If you have already deleted LG, start it again all the same: once the server\n  chain has started, the run needs only RS.", "")), false, "the sentence gone");
});

// U8's fix pass, set 2c (R70): README step 11's prompt block shows R68's line, and the paragraph under it is R70's, its
// line breaks read as spaces.
const step11 = (md) => {
  const st = stepsOf(md).find((x) => x.n === Number(RDATA.r70.step));
  const at = st.body.indexOf("```text");
  const end = st.body.indexOf("```", at + 1);
  return { block: st.body.slice(at + 1, end), paragraph: st.body.slice(end + 1).filter((l) => l.trim()).map((l) => l.trim()).join(" ") };
};
test("README (R70): step 11's prompt block shows R68's line, the script's own prompt, and the paragraph under it is R70's word for word; a changed word or the old last-group words are a miss", () => {
  const md = realReadme();
  const w = realWords();
  assert.equal(RDATA.r70.block, "the prompt block shows R68's line");
  assert.deepEqual(step11(md).block, [RDATA.r70.prompt]);
  assert.equal(RDATA.r70.prompt, w.prompts[1], "R68's line is the script's own prompt");
  assert.equal(step11(md).paragraph, RDATA.r70.paragraph);
  assert.notEqual(step11(changed(md, "Type the last eight characters", "Type the last four characters")).paragraph, RDATA.r70.paragraph, "a changed word");
  assert.ok(!md.includes("Type the last group of four") && !md.includes("the script's last group,"), "the old words are gone");
});

// U8's fix pass, set 3b (Q8, drafts 1 and 2, as "Ruling: U8's two reviews" approves them): the board's READY post
// becomes my preflight-day message (the <commit> bullet and step 2), and step 7's counts keep C7's words with a plain
// gloss, whose rules are the frozen fw-rs and fw-lg rule lines (spikes/netcode-proof/ops/firewall/rs.txt and lg.txt)
// and whose last sentence is the ruling's. Line breaks read as spaces. Draft 3 (row 0's words) is held for a ruling.
const flat = (s) => s.replace(/\s+/g, " ");
const Q8_D1_COMMIT = "- `<commit>` stands for the commit my preflight-day message names. That message also gives the script's SHA-256: its checksum, a long code that changes if one byte of the file changes.";
const Q8_D1_STEP2 = "It prints one long code. It must equal the SHA-256 in my preflight-day message, character for character; capital and small letters count as the same here.";
const Q8_D2 = "- Then count each rule's sources: fw-rs 1, 1, 1, 1 and fw-lg 1, 1. Each number is one rule's count of sources: fw-rs's four rules are UDP 30001-30032, TCP 31000-31032, TCP 9100 and TCP 22; fw-lg's two are TCP 22 and ICMP. Your address is the one source of fw-rs's TCP 22 and of fw-lg's ICMP; each other rule keeps its one machine address (LG's in fw-rs, RS's in fw-lg). If a count differs, or a rule shows Any, create no machine and tell me.";
const frozenRules = (name) => readFileSync(resolve(BASE, "..", "netcode-proof", "ops", "firewall", name), "utf8").split("\n").filter((l) => /^in\s/.test(l)).map((l) => l.trim().split(/\s+/)).map(([, proto, port]) => (proto === "icmp" ? "ICMP" : `${proto.toUpperCase()} ${port}`));
test("README (Q8, drafts 1 and 2): no READY post on the board; the <commit> bullet and step 2 name my preflight-day message; step 7's counts with their gloss word for word, its rules the frozen fw-rs and fw-lg lines; a changed word is a miss", () => {
  const md = realReadme();
  assert.ok(!md.includes("READY post") && !md.includes("on the board"), "the board's READY post is gone from his steps");
  assert.ok(flat(md).includes(Q8_D1_COMMIT), "the <commit> bullet");
  assert.ok(flat(md).includes(Q8_D1_STEP2), "step 2's compare sentence");
  assert.ok(flat(md).includes(Q8_D2), "step 7's count bullet with its gloss");
  const rs = frozenRules("rs.txt");
  const lg = frozenRules("lg.txt");
  assert.deepEqual(rs, ["UDP 30001-30032", "TCP 31000-31032", "TCP 9100", "TCP 22"], "fw-rs's four rule lines, in the frozen file's order");
  assert.deepEqual(lg, ["TCP 22", "ICMP"], "fw-lg's two rule lines");
  assert.ok(Q8_D2.includes(`fw-rs's four rules are ${rs.slice(0, -1).join(", ")} and ${rs.at(-1)}`), "the gloss names fw-rs's rules as the frozen file has them");
  assert.ok(Q8_D2.includes(`fw-lg's two are ${lg.join(" and ")}`), "the gloss names fw-lg's rules as the frozen file has them");
  assert.ok(Q8_D2.includes(`fw-rs ${rs.map(() => 1).join(", ")} and fw-lg ${lg.map(() => 1).join(", ")}`), "one count per frozen rule");
  assert.equal(flat(changed(md, "If a count differs, or a rule shows Any,", "If a count differs or a rule shows Any,")).includes(Q8_D2), false, "a changed word");
});

// The plan's "Ruling: row 0's README words (2026-12-10)": beside step 10, the line he reads is row 0's data text with
// the check filled into its middle (Stop-Row0), so his README says "names", never "ends". Its two quoted checks are the
// script's own Stop-Row0 literals, and its quoted prefix is row 0's text up to the check.
const ROW0_README = "If the last line starts with 'The laptop is not as your preflight left it': if it names 'this window runs as administrator', close this window and open a plain Windows PowerShell window; if it names 'another start of the script is running', close the other window. Then start the run again at once with step 10's command. If it names anything else, change nothing: delete LG, then RS, and tell me what it names.";
const ROW0_FIXABLE = ["this window runs as administrator", "another start of the script is running"];
test("README (row 0's words): step 10 holds the ruling's words word for word; its two checks are the script's Stop-Row0 literals and its prefix row 0's text, the line composed through the template with the check mid-line; a changed word is a miss", () => {
  const md = realReadme();
  const ps1 = readFileSync(PS1, "utf8");
  const texts = [];
  const walk = (o) => { if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) { if (k === "text" && typeof v === "string") texts.push(v); else walk(v); } };
  walk(JSON.parse(readFileSync(join(BASE, "data", "commands.json"), "utf8")));
  const row0 = texts.find((t) => t.startsWith("The laptop is not as your preflight left it: <the check>."));
  assert.ok(row0, "row 0's text in the data");
  const literals = [...ps1.matchAll(/Stop-Row0 -Check '((?:[^']|'')*)'/g)].map((m) => m[1].replace(/''/g, "'"));
  for (const c of ROW0_FIXABLE) {
    assert.ok(literals.includes(c), `the script's own literal: ${c}`);
    const line = row0.replace("<the check>", c);
    assert.ok(line.startsWith("The laptop is not as your preflight left it") && line.includes(c), "the composed line holds the quoted prefix and the check");
    assert.ok(!line.endsWith(c) && !line.endsWith(`${c}.`), "the check sits mid-line, so 'ends' would never match it");
  }
  assert.ok(flat(stepsOf(md).find((x) => x.n === 10).body.join("\n")).includes(ROW0_README), "step 10 holds the row 0 words");
  assert.ok(!flat(md).includes("if it ends '"), "no 'if it ends' wording");
  assert.equal(flat(changed(md, "if it names 'this window runs as administrator',", "if it ends 'this window runs as administrator',")).includes(ROW0_README), false, "a changed word");
});

// R1-FIX set 1 (R84, "Ruling: R1's first attempt, row 2's key read and PF15"): his README's six new blocks, each word for
// word at its place (rows.json's readme, from the ruling's words; runs of white space read as one space, a bullet's
// wrapped lines indented two), step 3's walk count the transcript's, the map lines' added rulings; his minutes 2a's.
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
/** What differs between README.md and one of rows.json's R84 entries: its words, at its place. */
function r84Misses(md, v) {
  const u = readmeUnits(md, v.step);
  const i = u.indexOf(v.words);
  const bullets = u.filter((x) => x.startsWith("- "));
  if (v.where === "first bullet") return bullets[0] === v.words && !u.some((x) => x.startsWith(`- ${v.replaces}`)) ? [] : [`step ${v.step}'s first bullet is not R84's`];
  if (v.where === "second bullet") return bullets[1] === v.words ? [] : [`step ${v.step}'s second bullet is not R84's`];
  if (v.kind === "sentence") return u.some((x) => x.includes(`${v.anchor} ${v.words}`)) ? [] : [`step ${v.step}: R84's sentence does not follow "${v.anchor}"`];
  if (i < 0) return [`step ${v.step}: R84's ${v.kind} is not there word for word`];
  const nb = v.where === "after" ? u[i - 1] : u[i + 1];
  return nb !== undefined && nb.startsWith(v.kind === "bullet" ? `- ${v.anchor}` : v.anchor) ? [] : [`step ${v.step}: R84's ${v.kind} is not ${v.where} "${v.anchor}"`];
}
const R84_KEYS = ["r84_step3", "r84_step3_pf15", "r84_step7", "r84_step9_ubuntu", "r84_step11", "r84_step14"];
test("README (R84, R1-FIX test 16): the six new blocks word for word at their places (step 3's two bullets, steps 7, 9, 11 and 14); step 3's walk count is the transcript's; the map lines add the ruled ids; his minutes 3, 18 and 8 (29 in all, R86 kept: set 2); a changed word or a moved block is a miss", () => {
  const md = realReadme();
  assert.deepEqual(R84_KEYS.filter((k) => RDATA[k]?.ruling === "R84"), R84_KEYS, "rows.json's readme: the six R84 entries");
  assert.deepEqual(R84_KEYS.map((k) => RDATA[k].step), ["3", "3", "7", "9", "11", "14"]);
  for (const k of R84_KEYS) assert.deepEqual(r84Misses(md, RDATA[k]), [], k);
  assert.ok(!flat(md).includes("touches no machine. Each check") && !md.includes("82 practice walks") && !flat(md).includes("(PF1 to PF14)"), "the old words are gone");
  const walks = JSON.parse(readFileSync(join(BASE, "data", "replay.json"), "utf8")).walks.length;
  assert.ok(RDATA.r84_step3.words.includes(` Its ${walks} practice walks `), `step 3's count is the transcript's (${walks})`);
  for (const [n, ids] of Object.entries(RDATA.r84_map.adds)) {
    const m = mapOf(md).find((x) => x.n === Number(n));
    for (const id of ids) assert.ok(m.ids.includes(id), `step ${n}'s map line names ${id}`);
  }
  assert.deepEqual(readmeMisses.minutes(md), [], "his minutes, R86's 29");
  assert.deepEqual(stepsOf(md).map((s) => s.minutes), [1, 0.5, 1, 0.5, null, 0.5, 3, 2, 9, 1, 2, 0.5, 4, 2, 1, 1, null, null]);
  // Each block, one word changed: a miss.
  for (const [k, from, to] of [["r84_step3", "touches no Hetzner machine", "touches no machine"], ["r84_step3_pf15", "sends no key of yours", "sends no key"], ["r84_step7", "Inbound, ICMP,", "Inbound ICMP,"],
    ["r84_step9_ubuntu", "pick 24.04, for LG and again for RS,", "pick 24.04 for LG and again for RS,"], ["r84_step11", "or 'Connection timed out';", "or 'Connection timed out',"], ["r84_step14", "adds it again on the next run day.", "adds it again."]]) {
    assert.equal(r84Misses(changed(md, from, to), RDATA[k]).length, 1, `${k}: a changed word`);
  }
  // Moved: step 9's bullet after LG's, step 7's before the rule bullet, step 11's paragraph after the prompt line.
  const lgFirst = "- **LG first.**";
  const ubuntu = md.split("\n").filter((l, i, a) => i >= a.findIndex((x) => x.startsWith("- **Ubuntu 24.04 for both.**")) && i < a.findIndex((x) => x.startsWith(lgFirst))).join("\n");
  assert.equal(r84Misses(changed(md, `${ubuntu}\n${lgFirst}`, `${lgFirst}`).replace("  Write down L, the clock time you click Create.\n", `  Write down L, the clock time you click Create.\n${ubuntu}\n`), RDATA.r84_step9_ubuntu).length, 1, "step 9's bullet moved after LG's");
  const p11 = "Just before the fingerprint, SSH prints";
  const at11 = md.indexOf(p11);
  const para = md.slice(at11, md.indexOf("\n\n", at11) + 2);
  assert.equal(r84Misses(changed(md, para, "").replace("In Hetzner, open npt-rs's console", `${para}In Hetzner, open npt-rs's console`), RDATA.r84_step11).length, 1, "step 11's paragraph moved");
});

// R1-FIX set 2 (R86, "preflight again on the run day", his pick; built while his answer is open): step 9's first
// bullet word for word, right before R84's Ubuntu bullet; his minutes on keep (step 9's title, the run day's start
// heading, the intro's two phrases) and step 9's map line, each from rows.json's readme (gen-data reads them from the
// ruling). No script part.
/** What differs between README.md and rows.json's R86 entries. */
function r86Misses(md) {
  const out = [];
  const v = RDATA.r86_step9_preflight;
  const m = RDATA.r86_minutes;
  const bullets = readmeUnits(md, v.step).filter((x) => x.startsWith("- "));
  if (bullets[0] !== v.words) out.push(`step ${v.step}'s first bullet is not R86's`);
  else if (!(bullets[1] ?? "").startsWith(`- ${v.before}`)) out.push(`R86's bullet is not right before "${v.before}"`);
  const ls = md.split("\n");
  const title = ls.filter((l) => l.startsWith(`### Step ${m.step}. `));
  if (title.length !== 1 || !title[0].endsWith(` ${m.title}`)) out.push(`step ${m.step}'s title does not end ${m.title}`);
  if (ls.filter((l) => l === `## The run day: when you start ${m.heading}`).length !== 1) out.push(`the start heading does not end ${m.heading}`);
  for (const p of m.intro) if (!flat(md).includes(p)) out.push(`the intro does not say "${p}"`);
  const map = mapOf(md).find((x) => x.n === Number(m.step));
  if (!map || !map.ids.includes(m.map)) out.push(`step ${m.step}'s map line does not add ${m.map}`);
  return out;
}
test("README (R86, R1-FIX set 2): step 9's first bullet is R86's word for word, right before R84's Ubuntu bullet; step 9 is about 9 minutes, the run day's start about 18, the intro says about 18 when he starts and 29 in all, and step 9's map line adds `ruling R86`; the coverage figures are 3, 18 and 8; each word block changed or moved is a miss", () => {
  const md = realReadme();
  const v = RDATA.r86_step9_preflight;
  const m = RDATA.r86_minutes;
  assert.deepEqual([v.ruling, v.step, m.ruling, m.map], ["R86", "9", "R86", "ruling R86"], "rows.json's R86 entries");
  assert.equal(v.words, "- **First, preflight again.** Run step 3's command once more (about 1 minute). Go on only if its last line starts with 'Preflight passed'; this time you need not send its file. If it ends any other way, create no machine, and do what step 4 says for that last line.", "R86's block, the ruling's");
  assert.deepEqual(r86Misses(md), []);
  assert.deepEqual([m.parts, m.total, m.step_entry], [PART_MINUTES.map(([, x]) => x), TOTAL_MINUTES, stepsOf(md).find((s) => s.n === 9).minutes], "the coverage test's figures are R86's");
  assert.deepEqual([m.title, m.heading, m.intro], ["(about 9 minutes)", "(about 18 minutes)", ["about 18 minutes when you start", "About 29 minutes of yours in all."]]);
  assert.ok(DATA.ruling_u8_changes.some((c) => c.ruling === "R86" && c.block === v.words), "R86 in ruling_u8_changes");
  // One mutant per new word block, each a miss (and the minutes ones a miss of the minutes check too).
  const bullet9 = "- **First, preflight again.** Run step 3's command once more (about 1 minute). Go on only if its last line starts with\n  'Preflight passed'; this time you need not send its file. If it ends any other way, create no machine, and do what\n  step 4 says for that last line.\n";
  for (const [what, mut] of [
    ["R86's bullet, a word changed", changed(md, "this time you need not send its file", "this time you send its file")],
    ["R86's bullet moved after the Ubuntu bullet", changed(md, bullet9, "").replace("  pick 24.04, for LG and again for RS, before each Create.\n", `  pick 24.04, for LG and again for RS, before each Create.\n${bullet9}`)],
    ["step 9's title back to 8 minutes", changed(md, "### Step 9. Create LG, then RS (about 9 minutes)", "### Step 9. Create LG, then RS (about 8 minutes)")],
    ["the start heading back to 17 minutes", changed(md, "## The run day: when you start (about 18 minutes)", "## The run day: when you start (about 17 minutes)")],
    ["the intro's start back to 17 minutes", changed(md, "about 18 minutes when you start", "about 17 minutes when you start")],
    ["the intro's total back to 28", changed(md, "About 29 minutes of yours in all.", "About 28 minutes of yours in all.")],
    ["step 9's map line without ruling R86", changed(md, ", `ruling R84`, `ruling R86`", ", `ruling R84`")],
  ]) assert.equal(r86Misses(mut).length, 1, what);
  for (const [what, mut] of [
    ["step 9's title back to 8 minutes", changed(md, "### Step 9. Create LG, then RS (about 9 minutes)", "### Step 9. Create LG, then RS (about 8 minutes)")],
    ["the start heading back to 17 minutes", changed(md, "## The run day: when you start (about 18 minutes)", "## The run day: when you start (about 17 minutes)")],
    ["the intro's start back to 17 minutes", changed(md, "about 18 minutes when you start", "about 17 minutes when you start")],
    ["the intro's total back to 28", changed(md, "About 29 minutes of yours in all.", "About 28 minutes of yours in all.")],
  ]) assert.ok(readmeMisses.minutes(mut).length >= 1, `the minutes check: ${what}`);
});

// ---- R1-FIX2 ("Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal"), the ruling's test 12: R92's README words
// from rows.json's readme (r92), and R88's rehearsal/answers.json against the on-time walk's own reply keys.
/** What differs between README.md and R92's entries: each `to` once in its step (step 13's new bullet first in it), no
 * `from` left anywhere once the `to` words are taken out (step 10's `to` begins with its `from`), and the quote. */
function r92Misses(md) {
  const out = [];
  const v = RDATA.r92;
  let rest = flat(md);
  for (const [i, e] of v.entries.entries()) {
    const u = readmeUnits(md, e.step);
    if (e.place === "first bullet" ? u.find((x) => x.startsWith("- ")) !== e.to : u.filter((x) => x.includes(e.to)).length !== 1) out.push(`entry ${i + 1}: step ${e.step} does not hold its words${e.place ? ` as its ${e.place}` : ""}`);
    rest = rest.split(e.to).join(" ");
  }
  for (const [i, e] of v.entries.entries()) if (e.from && rest.includes(e.from)) out.push(`entry ${i + 1}: the old words are still there`);
  if (!readmeUnits(md, v.quote.step).some((x) => x.includes(`'${DATA.run.lines[v.quote.line]}'`))) out.push(`step ${v.quote.step} does not quote run.lines ${v.quote.line}`);
  return out;
}
test("README (R92, R1-FIX2 test 12): each of the ruling's six changes is in its step word for word (steps 3, 10, 11, 12 and 13, step 13's new bullet first), no old words are left, and step 12's quote is run.lines 3; a changed word, old words put back, the bullet moved or another quote is a miss", () => {
  const md = realReadme();
  const v = RDATA.r92;
  assert.deepEqual([v.ruling, v.entries.map((e) => e.step), v.quote.step, v.quote.line], ["R92", ["3", "10", "11", "12", "13", "13"], "12", "3"]);
  assert.equal(v.quote.words, DATA.run.lines["3"], "the quote is run.lines 3");
  assert.deepEqual(r92Misses(md), []);
  const look = "- **Look at the window first.** Before you delete anything,";
  const lg = "- **LG** at once when the screen shows this,";
  const at = md.indexOf(look);
  const bullet = md.slice(at, md.indexOf(lg));
  const moved = changed(md, bullet, "").replace("- Before each delete, check in the delete dialog", `${bullet}- Before each delete, check in the delete dialog`);
  for (const [what, mut] of [
    ["step 3: twice", changed(md, "PF15 connects four times to github.com", "PF15 connects twice to github.com")],
    ["step 10: without the new sentence (its old words alone)", changed(md, " After any other\nanswer it asks again.", "")],
    ["step 11: the old sentence put back beside it", changed(md, "Type the last eight characters", "If they differ from the script's last two groups, the script stops and trusts nothing. Type the last eight characters")],
    ["step 12: a changed word", changed(md, "a minute or two later on a poor", "a minute later on a poor")],
    ["step 13: the new bullet after LG's and RS's", moved],
    ["step 13: a changed word in the last-line bullet", changed(md, "- Any other last line, after that check, means", "- Any other last line means")],
  ]) assert.ok(r92Misses(mut).length >= 1, what);
  assert.deepEqual(r92Misses(moved), ["entry 5: step 13 does not hold its words as its first bullet"]);
  assert.ok(r92Misses(changed(md, "'RS answers. You can go now; be back by the times of README step 12.'", "'RS answers. You can go now.'")).includes("step 12 does not quote run.lines 3"), "another quote");
});

/** What is wrong with rehearsal/answers.json: one entry for each reply key of the on-time walk from row 3 on, each
 * "rehearsal" (a real run gave an answer that the script passed) or "typed: " and a reason of a few words; no other. */
function answersMisses(answers, keys) {
  if (answers === null || typeof answers !== "object" || Array.isArray(answers)) return ["not one object of keys"];
  const said = (x) => x === "rehearsal" || (typeof x === "string" && /^typed: \S+( \S+)+$/.test(x));
  return [...keys.filter((k) => !Object.hasOwn(answers, k)).map((k) => `no entry: ${k}`), ...keys.filter((k) => Object.hasOwn(answers, k) && !said(answers[k])).map((k) => `neither rehearsal nor typed with its reason: ${k}`),
    ...Object.keys(answers).filter((k) => !keys.includes(k)).map((k) => `not a key of the on-time walk from row 3 on: ${k}`)];
}
test("R88 (R1-FIX2 test 12): rehearsal/answers.json names, for each reply key of the on-time walk (walks.mjs's base()) from row 3 on, `rehearsal` or `typed: ` and its reason, and no other key; a missing file, a missing key, a key too many or a reason left out fails", () => {
  const all = Object.keys(world(DATA).base().replies);
  // Rows 0 to 2's four keys come first; every key after them is of row 3 or later.
  assert.deepEqual(all.slice(0, 4), ["whoami", "curl", "npt-fetch exit", "ssh-keygen"], "rows 0 to 2's keys, first");
  const keys = all.slice(4);
  assert.ok(keys[0] === `npt-rs ${DATA.commands["run 3 #1"].command}` && keys.length > 60, `row 3's first key next, ${keys.length} keys in all`);
  // The check itself, on a sample made here: whole, then with one fault each.
  const sample = Object.fromEntries(keys.map((k, i) => [k, i % 3 ? "rehearsal" : "typed: no netem here"]));
  assert.deepEqual(answersMisses(sample, keys), []);
  const [k1, k2] = [keys[7], keys.at(-1)];
  const without = { ...sample };
  delete without[k1];
  assert.deepEqual(answersMisses(without, keys), [`no entry: ${k1}`]);
  for (const bad of ["typed", "typed: ", "Rehearsal", "", true]) assert.deepEqual(answersMisses({ ...sample, [k2]: bad }, keys), [`neither rehearsal nor typed with its reason: ${k2}`], String(bad));
  assert.deepEqual(answersMisses({ ...sample, whoami: "rehearsal" }, keys), ["not a key of the on-time walk from row 3 on: whoami"]);
  // The file itself (Builder A's): this fails until it is there.
  assert.ok(existsSync(ANSWERS), `${relative(BASE, ANSWERS)} exists (the rehearsal's own file)`);
  assert.deepEqual(answersMisses(JSON.parse(readFileSync(ANSWERS, "utf8")), keys), []);
});
