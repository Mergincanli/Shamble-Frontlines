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
// rows.json's own subtests and DROPPED.md's pass now; the .ps1's and the README's fail until those files exist.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const BASE = resolve(HERE, "..");
const ROWS = JSON.parse(readFileSync(join(HERE, "rows.json"), "utf8"));
const PS1 = join(BASE, "r1-run.ps1");
const README = join(BASE, "README.md");
const DROPPED = join(BASE, "DROPPED.md");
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
/** Each miss, as text: the checks C9, R1 and R2 name. */
const misses = {
  script: (ps1) => byKind("kept", "partial").filter((id) => !hasRow(ps1, id)).map((id) => `row ${id} is not in r1-run.ps1`),
  readme: (md) => byKind("his").filter((id) => !hasRow(md, id)).map((id) => `row ${id} (his) is not in README.md`),
  dropped: (md) => byKind("dropped", "moved", "partial").filter((id) => !hasRow(droppedBody(md), id)).map((id) => `row ${id} is not in DROPPED.md above its index`),
  nScript: (ps1) => ROWS.n_ids.flatMap((n) => n.places.ps1.filter((a) => !lineWith(ps1, a, n.id)).map((a) => `${n.id} is not at ${a} in r1-run.ps1`)),
  nReadme: (md) => ROWS.n_ids.flatMap((n) => n.places.readme.filter((a) => (a === "README" ? !whole(n.id).test(md) : !lineWith(md, a, n.id)))
    .map((a) => `${n.id} is not ${a === "README" ? "in" : `at ${a} in`} README.md`)),
  // A step a ruling adds to his README (R35), word for word, before the his row it names.
  readmeSteps: (md) => ROWS.readme_steps.filter((st) => {
    const his = ROWS.rows.find((r) => r.kind === "his" && (r.note ?? "").startsWith(`${st.before},`));
    const at = md.indexOf(st.text);
    const row = md.search(whole(`row ${his.id}`));
    return at < 0 || row < 0 || at > row;
  }).map((st) => `${st.ruling}'s step is not in README.md before "${st.before}"`),
  nTests: (ts) => ROWS.n_ids.filter((n) => n.places.tests && !ts.some((t) => whole(n.id).test(t.title))).map((n) => `${n.id} is in no test title in tests/`),
};

// ---- a conforming .ps1, README and test list, made from rows.json, to show each check can pass -----------------------
function conforming() {
  const ps1 = [...byKind("kept", "partial").map((id) => `# row ${id}`),
    ...ROWS.n_ids.flatMap((n) => n.places.ps1.map((a) => `# ${a}: ${n.id}`))].join("\n");
  const md = [...ROWS.readme_steps.map((st) => `- ${st.text}`), ...byKind("his").map((id) => `- (row ${id}) his step`),
    ...ROWS.n_ids.flatMap((n) => n.places.readme.map((a) => (a === "README" ? `- ${n.id}` : `- ${a} (${n.id})`)))].join("\n");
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
  assert.deepEqual(misses.readme(md.replace("- (row B1) his step\n", "")), ["row B1 (his) is not in README.md"]);
  assert.deepEqual(misses.nReadme(md.replace("- PF0 (N31)", "- PF0")), ["N31 is not at PF0 in README.md"]);
  const r35 = `- ${ROWS.readme_steps[0].text}\n`;
  assert.deepEqual(misses.readmeSteps(md.replace(r35, "")), ["R35's step is not in README.md before \"create LG\""]);
  assert.deepEqual(misses.readmeSteps(`${md.replace(r35, "")}\n${r35}`), ["R35's step is not in README.md before \"create LG\""], "after the step it goes before is a miss");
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

test("every his row is in README.md, and N2 and N31 at their README places (R2), and R35's clock step before create LG", () => {
  assert.ok(existsSync(README), "README.md does not exist yet (expected to fail until the README unit)");
  const md = readFileSync(README, "utf8");
  const v = [...misses.readme(md), ...misses.nReadme(md), ...misses.readmeSteps(md)];
  assert.deepEqual(v, [], v.join("\n"));
});
