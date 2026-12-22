// U3's frame of r1-run.ps1 (run-script-plan.md, "U3: the .ps1 frame"), checked with PowerShell 7.7 (his 4a): the
// .ps1 parses with no error; 7-only syntax is found by AST node type, not by text; the pure functions are tested from
// their AST definitions (tests/pwsh.mjs loads them, never a mode); the generated block is the generator's, and
// --check covers it. 7.7 shows logic, not 5.1's behaviour: cmdlets, native argument passing and native stderr differ
// on 5.1 (ConvertFrom-Json, for one), and PF8, PF9 and his preflight show those there. A test that needs pwsh fails
// when pwsh is missing; it never skips. The text rules for 5.1 are tests/ps51-rules.test.mjs's; this file adds none.
// NPT_PLAN names the plan for the generator runs when the repository's own copy is not the plan (a builder's copy).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { PS1, runPwsh } from "./pwsh.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const BASE = resolve(HERE, "..");
const GEN = join(BASE, "tools", "gen-data.mjs");
const DATA = JSON.parse(readFileSync(join(BASE, "data", "commands.json"), "utf8"));
const REPLAY = JSON.parse(readFileSync(join(HERE, "..", "data", "replay.json"), "utf8"));
const DECIDE = DATA.reads.decide;
const TEXTS = DATA.reads.texts;
const REMOTE = Object.entries(DATA.commands).filter(([, e]) => e.side === "RS" || e.side === "LG");
const ANSWERS = Object.fromEntries(Object.values(DATA.commands).filter((e) => e.read).map((e) => [e.read.id, e.read.answers]));
// The recorded read states (tests/reads.test.mjs's replay fixtures), each with its output.
const FIXDIR = join(HERE, "fixtures", "marker-reads");
const FIX = JSON.parse(readFileSync(join(FIXDIR, "index.json"), "utf8"));
for (const r of FIX.reads) r.stdout = readFileSync(join(FIXDIR, r.file), "utf8");
const psQuote = (s) => `'${s.replaceAll("'", "''")}'`;
const keyOf = (e) => `${e.read}|${e.step}|${e.answer}|${e.context}|${e.any_block}`;
/** A native program's stdout as PowerShell hands it over: its lines, the last line end dropped, CRs not kept. */
const asLines = (stdout) => (stdout === "" ? [] : stdout.replace(/\r?\n$/, "").split(/\r?\n/));
const planArgs = () => (process.env.NPT_PLAN ? ["--plan", process.env.NPT_PLAN] : []);
const gen = (...a) => spawnSync("node", [GEN, ...planArgs(), ...a], { encoding: "utf8" });

test("pwsh: the helper throws when its binary is missing, so a frame test fails without PowerShell 7 and never skips", () => {
  assert.throws(() => runPwsh("Out-Result 1", {}, { bin: "pwsh-missing-npt-u3", load: false }), /could not be started \(ENOENT\).*never skip/s);
  const v = runPwsh("Out-Result $PSVersionTable.PSVersion.ToString()", {}, { load: false });
  assert.match(v, /^7\.\d+\.\d+/, `pwsh's version: ${v}`);
});

test("r1-run.ps1 parses with no error in PowerShell 7.7, and is 7-bit ASCII with LF line ends only (no CR, no byte-order mark)", () => {
  const got = runPwsh(String.raw`Out-Result @{
  errors = @($parseErrors | ForEach-Object { [string]$_.Extent.StartLineNumber + ': ' + $_.Message })
  functions = @($Ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] }, $false) | ForEach-Object { $_.Name })
}`, {}, { load: false });
  assert.deepEqual(got.errors, []);
  assert.ok(got.functions.length >= 20, `functions: ${got.functions.join(", ")}`);
  const bytes = readFileSync(PS1);
  assert.equal(bytes.filter((b) => b === 0x0d).length, 0, "no CR");
  assert.equal(bytes.filter((b) => b >= 0x80).length, 0, "7-bit ASCII (no byte-order mark either)");
  assert.equal(bytes.at(-1), 0x0a, "the last line ends with LF");
});

// The four 7-only syntax forms the brief names, as the 7.7 parser builds them (each sample's AST dumped first).
const SEVEN_ONLY = String.raw`function Find-SevenOnly($ast) {
  $found = [System.Collections.Generic.List[string]]::new()
  foreach ($n in $ast.FindAll({ param($x) $true }, $true)) {
    if ($n -is [System.Management.Automation.Language.TernaryExpressionAst]) { $found.Add('ternary') }
    if ($n -is [System.Management.Automation.Language.PipelineChainAst]) { $found.Add('pipeline chain') }
    if ($n -is [System.Management.Automation.Language.BinaryExpressionAst] -and $n.Operator -eq [System.Management.Automation.Language.TokenKind]::QuestionQuestion) { $found.Add('null-coalescing') }
    if ($n -is [System.Management.Automation.Language.AssignmentStatementAst] -and $n.Operator -eq [System.Management.Automation.Language.TokenKind]::QuestionQuestionEquals) { $found.Add('null-coalescing assignment') }
    if ($n -is [System.Management.Automation.Language.MemberExpressionAst] -and $n.NullConditional) { $found.Add('null-conditional member') }
    if ($n -is [System.Management.Automation.Language.IndexExpressionAst] -and $n.NullConditional) { $found.Add('null-conditional index') }
  }
  return $found.ToArray()
}
`;
test("7-only syntax, found by AST node type (ternary, pipeline chain, null-coalescing, null-conditional): each detector fires on its sample, and r1-run.ps1 holds none", () => {
  const d = "$";
  const samples = {
    ternary: `${d}a = ${d}b ? 1 : 2`,
    "pipeline chain": "Get-Date && Get-Date",
    "pipeline chain (or)": "Get-Date || Get-Date",
    "null-coalescing": `${d}a = ${d}b ?? 3`,
    "null-coalescing assignment": `${d}a ??= 3`,
    "null-conditional member": `${d}a = ${d}{b}?.Length`,
    "null-conditional method": `${d}a = ${d}{b}?.ToString()`,
    "null-conditional index": `${d}a = ${d}{b}?[0]`,
    plain: `${d}a = ${d}b.Length; ${d}c = ${d}d[0]; ${d}e = ${d}f.ToString(); if (${d}x) { 1 } else { 2 }; ${d}g = ${d}h -and ${d}i; ${d}j = ${d}k -or ${d}l`,
  };
  const got = runPwsh(`${SEVEN_ONLY}$out = [ordered]@{}
foreach ($p in $In.samples.PSObject.Properties) {
  $t = $null; $e = $null
  $a = [System.Management.Automation.Language.Parser]::ParseInput($p.Value, [ref]$t, [ref]$e)
  if ($e.Count -gt 0) { throw ('sample ' + $p.Name + ' does not parse') }
  $out[$p.Name] = @(Find-SevenOnly $a)
}
$out['r1-run.ps1'] = @(Find-SevenOnly $Ast)
Out-Result $out`, { samples }, { load: false });
  const want = {
    ternary: ["ternary"], "pipeline chain": ["pipeline chain"], "pipeline chain (or)": ["pipeline chain"], "null-coalescing": ["null-coalescing"],
    "null-coalescing assignment": ["null-coalescing assignment"], "null-conditional member": ["null-conditional member"],
    "null-conditional method": ["null-conditional member"], "null-conditional index": ["null-conditional index"], plain: [],
  };
  for (const [k, v] of Object.entries(want)) assert.deepEqual(got[k], v, k);
  assert.deepEqual(got["r1-run.ps1"], [], "r1-run.ps1 holds no 7-only syntax");
});

// ---- the generated block ------------------------------------------------------------------------------------------
const BEGIN_RE = /^# ---- begin: written by tools\/gen-data\.mjs /;
const END_LINE = "# ---- end: written by tools/gen-data.mjs ----";
test("the generated block: one begin and one end marker line, between them the RS and LG commands, reads.embed, run.embed, preflight.embed and replay.embed (U5) exactly; no line in it starts with '@ but the here-strings' ends", () => {
  const ls = readFileSync(PS1, "utf8").split("\n");
  const b = ls.flatMap((l, i) => (BEGIN_RE.test(l) ? [i] : []));
  const e = ls.flatMap((l, i) => (l === END_LINE ? [i] : []));
  assert.equal(b.length, 1, "one begin marker line");
  assert.equal(e.length, 1, "one end marker line");
  const block = ls.slice(b[0] + 1, e[0]);
  const want = ["$Commands = [ordered]@{", ...REMOTE.map(([k, x]) => `  ${psQuote(k)} = ${psQuote(x.command)}`), "}", "$ReadsJson = @'", DATA.reads.embed, "'@", "$RunJson = @'", DATA.run.embed, "'@",
    "$PreflightJson = @'", DATA.preflight.embed, "'@", "$ReplayJson = @'", REPLAY.embed, "'@"];
  assert.deepEqual(block, want);
  assert.deepEqual(block.map((l, i) => [i, l]).filter(([, l]) => l.startsWith("'@")).map(([i]) => i), [block.length - 10, block.length - 7, block.length - 4, block.length - 1]);
  // Everything else in the file is outside the block: the commands and the embed stand nowhere else.
  const outside = [...ls.slice(0, b[0]), ...ls.slice(e[0] + 1)].join("\n");
  assert.ok(!outside.includes(DATA.reads.embed.slice(0, 40)), "the embed only inside the block");
  assert.ok(!outside.includes(DATA.run.embed.slice(0, 40)), "run.embed only inside the block");
  assert.ok(!outside.includes(DATA.preflight.embed.slice(0, 40)), "preflight.embed only inside the block");
  assert.ok(!outside.includes(REPLAY.embed.slice(0, 40)), "replay.embed only inside the block");
  for (const t of Object.values(DATA.run.rows).flat()) assert.ok(!outside.includes(t.text.slice(0, 30)), `a row's text only inside the block: ${t.text.slice(0, 30)}`);
  // Three step texts also stand once outside, by U3's and U4's design: PF1's at the N3 refusal (that check runs first,
  // before any data is assigned), and PF5's and PF11's words as row 0's own check names ("not as your preflight left
  // it: <the check>").
  const elsewhere = { PF1: "the N3 refusal", PF5: "row 0's check name", PF11: "row 0's check name" };
  for (const [id, s] of Object.entries(DATA.preflight.steps)) assert.equal(outside.split(s.text.slice(0, 30)).length - 1, elsewhere[id] ? 1 : 0, `a preflight step's text only inside the block${elsewhere[id] ? ` and at ${elsewhere[id]}` : ""}: ${s.text.slice(0, 30)}`);
  // The rows name a command by its key (Format-RemoteCommand -Key ...); its text stands only in the block.
  for (const [k, x] of REMOTE) if (x.command.length >= 12) assert.ok(!outside.includes(x.command), `${k}'s text only inside the block`);
});

test("--check covers the block: the file as written is the same; one byte changed inside it DIFFERS by the comparison; a file without its markers is refused, not rewritten", () => {
  const dir = mkdtempSync(join(tmpdir(), "npt-frame-"));
  try {
    const text = readFileSync(PS1, "utf8");
    const copy = join(dir, "r1-run.ps1");
    writeFileSync(copy, text);
    const same = gen("--check", "--ps1", copy);
    assert.equal(same.status, 0, same.stdout + same.stderr);
    assert.match(same.stdout, /^same {2}.*r1-run\.ps1, its generated block$/m);
    // One byte inside the block: a letter of reads.embed.
    const at = text.indexOf(DATA.reads.embed) + 100;
    const one = `${text.slice(0, at)}${text[at] === "a" ? "b" : "a"}${text.slice(at + 1)}`;
    writeFileSync(copy, one);
    const differs = gen("--check", "--ps1", copy);
    assert.equal(differs.status, 1);
    assert.match(differs.stdout, /^DIFFERS {2}.*r1-run\.ps1, its generated block$/m);
    assert.doesNotMatch(differs.stderr, /AssertionError/, "the comparison found it, not an assertion");
    // A byte outside the block is not the generator's: --check still says the block is the same.
    writeFileSync(copy, text.replace("# r1-run.ps1: R1's run script", "# r1-run.ps1: R1's run script."));
    assert.equal(gen("--check", "--ps1", copy).status, 0);
    // No end marker: --check DIFFERS, naming the markers; a write refuses and leaves the file as it was.
    const noEnd = text.replace(`${END_LINE}\n`, "");
    writeFileSync(copy, noEnd);
    const c = gen("--check", "--ps1", copy);
    assert.equal(c.status, 1);
    assert.match(c.stdout, /DIFFERS {2}.*r1-run\.ps1, its generated block \(r1-run\.ps1's marker lines: 1 begin and 0 end line\(s\); nothing written\)/);
    const before = { commands: readFileSync(join(BASE, "data", "commands.json"), "utf8") };
    const w = gen("--commit", DATA.source.commit, "--ps1", copy);
    assert.notEqual(w.status, 0, "a write without the markers fails");
    assert.match(w.stderr, /marker lines: 1 begin and 0 end line\(s\); nothing written/);
    assert.equal(readFileSync(copy, "utf8"), noEnd, "the file is not rewritten");
    assert.equal(readFileSync(join(BASE, "data", "commands.json"), "utf8"), before.commands, "and no other output was written");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("reads.embed (and run.embed, preflight.embed and replay.embed): no object in it holds two keys that differ only by case (5.1's ConvertFrom-Json refuses them), and 7.7 parses it into decide, texts and limits", () => {
  const clashes = [];
  const walk = (o, at) => {
    if (Array.isArray(o)) return o.forEach((x, i) => walk(x, `${at}[${i}]`));
    if (o && typeof o === "object") {
      const seen = new Map();
      for (const k of Object.keys(o)) {
        if (seen.has(k.toLowerCase())) clashes.push(`${at}: ${seen.get(k.toLowerCase())} and ${k}`);
        seen.set(k.toLowerCase(), k);
        walk(o[k], `${at}.${k}`);
      }
    }
  };
  walk(JSON.parse(DATA.reads.embed), "embed");
  walk(JSON.parse(DATA.run.embed), "run.embed");
  walk(JSON.parse(DATA.preflight.embed), "preflight.embed");
  walk(JSON.parse(REPLAY.embed), "replay.embed");
  assert.deepEqual(clashes, []);
  const got = runPwsh(String.raw`Out-Result @{ decide = @($Reads.decide).Count; texts = @($Reads.texts.PSObject.Properties).Count; live = @($Reads.limits.live.PSObject.Properties | ForEach-Object { $_.Name }); commands = $Commands.Count; x19a = $Reads.texts.'x19a-cnr'.text }`);
  assert.equal(got.decide, DECIDE.length);
  assert.equal(got.texts, Object.keys(TEXTS).length);
  assert.deepEqual(got.live, Object.keys(DATA.reads.limits.live));
  assert.equal(got.commands, REMOTE.length);
  assert.equal(got.x19a, TEXTS["x19a-cnr"].text, "the embed's \\u escapes read back to the same text");
});

test("run.embed: the texts and data rows 0 to 25 use, and none of the words commands.test reads as a remote command or coverage.test reads as a tag (row X, an N id, a .ps1 place)", () => {
  const E = DATA.run.embed;
  assert.match(E, /^[\x20-\x7e]+$/);
  assert.deepEqual(JSON.parse(E), { rows: DATA.run.rows, script_texts: DATA.run.script_texts, ruleset: DATA.run.ruleset, lines: DATA.run.lines, chain: DATA.run.chain, results: DATA.run.results, short_path: DATA.run.short_path, copies: DATA.run.copies, userdata: DATA.run.userdata, early: DATA.run.early, names: DATA.run.names, lg_skip: DATA.run.lg_skip, journal_done: DATA.run.journal_done, ping: DATA.run.ping, paths: DATA.run.paths, values: DATA.run.values, frozen: DATA.run.frozen, signed: DATA.run.signed, laptop: DATA.run.laptop, fetch: DATA.run.fetch, image: DATA.run.image, row11: DATA.run.row11, retry: DATA.run.retry });
  // U8's fix pass, set 1 (R62-R64): rows 6 and 9's two user-data commands and R64's heading, the ruling's own words.
  assert.deepEqual(DATA.run.userdata, { commands: ["run 6 #1", "run 9 #5"], heading: "--- not valid base64 or UTF-8", ruling: "R62, R63, R64" });
  // U4b1: row 16's summary line and 17b's screen words; the server chain's blocks (r1.sh:35) and row 17's LG blocks.
  // R1-FIX2: rows 1a and 2's lines (R90) and row 3's (R91), the ruling's own words from its two records.
  const R90 = DATA.ruling_u8_changes.find((c) => c.ruling === "R90" && c.lines).lines;
  const R91 = DATA.ruling_u8_changes.find((c) => c.ruling === "R91" && c.id === "x3-login");
  assert.deepEqual([R90["1a"], R91.line], ["Type y for yes or n for no.", "RS answers. You can go now; be back by the times of README step 12."], "rows 1a and 3's lines as ruled");
  assert.deepEqual(DATA.run.lines, { "1a": R90["1a"], 2: R90["2"], 3: R91.line, 16: DATA.rows["run 16"].stop_texts.find((t) => t.role === "summary line").full, "17b": "LG is free" });
  assert.deepEqual(DATA.run.chain, { server: ["headers", "probe", "calibrate", "starts", "ds-selftest", "s14"], lg: ["headers", "probe", "calibrate", "ds-selftest"] });
  assert.deepEqual(DATA.run.laptop["run 17 #1"], { program: "ping", args: ["-n", "100", "<LG>"] });
  // R29: the embedded ruleset is data/rs-ruleset.txt's lines (its first line the provenance comment, which the compare skips).
  const rsr = readFileSync(join(BASE, "data", "rs-ruleset.txt"), "utf8").replace(/\n$/, "").split("\n");
  assert.match(rsr[0], /^# rs-ruleset\.txt \(R29, "Ruling: U4a's four points"\): this ruling's rendering from nftables 1\.0\.9-1ubuntu0\.2, LG's address written <LG>;/);
  assert.deepEqual(DATA.run.ruleset, rsr.slice(1));
  assert.equal(DATA.run.ruleset.length, 42);
  assert.doesNotMatch(E, /\/var\/lib\/npt|\/opt\/npt|\bsudo -n\b|\bnpt-ctl\b|\bnpt-userdata\b|\bsetsid\b|\bpgrep\b/);
  const R = JSON.parse(readFileSync(join(HERE, "rows.json"), "utf8"));
  const whole = (s) => new RegExp(`(?<![\\w-])${s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`);
  const words = [...R.rows.map((r) => `row ${r.id}`), ...R.n_ids.map((n) => n.id), ...new Set(R.n_ids.flatMap((n) => n.places.ps1))];
  assert.deepEqual(words.filter((w) => whole(w).test(E)), []);
  // Row 11 prints no stop text since R88 (R1-FIX2).
  assert.deepEqual(Object.keys(DATA.run.rows).sort(), ["0", "1", "10", "12", "13", "14", "15", "15b", "16", "18", "19", "19a", "1a", "2", "20", "21", "22", "23", "24", "25", "3", "4", "5", "6", "7", "8", "9"], "rows 0 to 25's texts only (the rows that print one)");
  assert.deepEqual(DATA.run.results.from_rs, ["collect/", "probe/presence.txt", "ds-selftest/ws_split.txt", "bringup/facts.txt", "s14/"], "U1.5's results_selected: what row 21 copies");
  // Set 2: C4's miss paths, each its one printed text as commands.json's path rows hold it (M1 and M2 addendum 3's).
  assert.deepEqual(DATA.run.paths, Object.fromEntries(["M1", "M2", "M3"].map((id) => [id, { text: DATA.rows[`path ${id}`].stop_texts.find((t) => t.role === "printed").full }])));
  assert.deepEqual(["M1", "M2", "M3"].map((id) => DATA.rows[`path ${id}`].table), ["U3m addendum 3", "U3m addendum 3", "U1.1 (C4's miss paths)"]);
  assert.equal(DATA.run.frozen.find((f) => f.name === "redact-check.mjs").sha256, "2609bc87c9248558f8334731a07b0ce82479ced427f18d70af1ee7e130519d31", "redact-check's SHA-256, Stop B's recorded value");
});

// ---- the write helper ---------------------------------------------------------------------------------------------
test("the write helper: UTF-8 with no byte-order mark and LF line ends, byte for byte (5.1's Out-File -Encoding utf8 writes a mark and CRLF); append adds; a line break in a line and a relative path are refused", () => {
  const got = runPwsh(String.raw`$lines = @('a', '', ('caf' + [char]0x00E9), ('dash ' + [char]0x2014 + ' end'))
function ConvertTo-Hex([byte[]]$b) { return ([System.BitConverter]::ToString($b) -replace '-', '').ToLowerInvariant() }
$p = [System.IO.Path]::Combine($Work, 'out.txt')
Write-RunFile -Path $p -Lines $lines
$first = ConvertTo-Hex ([System.IO.File]::ReadAllBytes($p))
Write-RunFile -Path $p -Lines @('more') -Append
$second = ConvertTo-Hex ([System.IO.File]::ReadAllBytes($p))
$e = [System.IO.Path]::Combine($Work, 'empty.txt')
Write-RunFile -Path $e -Lines @()
$refused = @()
foreach ($bad in ('x' + [char]13 + 'y'), ('x' + [char]10 + 'y')) { try { $null = ConvertTo-RunFileBytes -Lines @($bad); $refused += 'no' } catch { $refused += 'yes' } }
try { Write-RunFile -Path 'relative.txt' -Lines @('x'); $refused += 'no' } catch { $refused += 'yes' }
$bytes = ConvertTo-RunFileBytes -Lines $lines
Out-Result @{ type = $bytes.GetType().Name; bytes = (ConvertTo-Hex $bytes); first = $first; second = $second; empty = [System.IO.File]::ReadAllBytes($e).Length; refused = $refused }`);
  assert.equal(got.type, "Byte[]", "the helper hands back the bytes as one byte array");
  const want = Buffer.from("a\n\ncaf\u00e9\ndash \u2014 end\n", "utf8").toString("hex");
  assert.equal(got.bytes, want);
  assert.ok(!got.bytes.startsWith("efbbbf"), "no byte-order mark");
  assert.ok(!got.bytes.includes("0d"), "no CR");
  assert.equal(got.first, want, "the file holds exactly those bytes");
  assert.equal(got.second, want + Buffer.from("more\n").toString("hex"), "append adds after them");
  assert.equal(got.empty, 0, "no lines, no bytes");
  assert.deepEqual(got.refused, ["yes", "yes", "yes"]);
});

// ---- the journal ----------------------------------------------------------------------------------------------------
test("the journal maps its states to the contexts A, B and C, keys matched exactly; R42's `done run 25` reads and is no send; a cut, unreadable or CRLF journal throws and never reads as A", () => {
  const got = runPwsh(String.raw`$t0 = [datetime]::new(2026, 12, 8, 10, 0, 0, [System.DateTimeKind]::Utc)
$me = New-StartId -Now $t0.AddHours(1) -ProcessId 4242
$old = New-StartId -Now $t0 -ProcessId 17
function L($at, $who, $kind, $key) { return ConvertTo-JournalLine -Time $t0.AddMinutes($at) -StartId $who -Kind $kind -Key $key -Detail '' }
function Join-JournalText([string[]]$lines) { if ($lines.Count -eq 0) { return '' }; return ($lines -join [string][char]10) + [char]10 }
$cases = [ordered]@{
  empty = @{ lines = @(); keys = @('run 14 #2') }
  'started only' = @{ lines = @((L 0 $old 'start' 'run')); keys = @('run 14 #2') }
  'this start sent' = @{ lines = @((L 61 $me 'sent' 'run 14 #2')); keys = @('run 14 #2') }
  'an earlier start sent' = @{ lines = @((L 5 $old 'sent' 'run 14 #2'), (L 6 $old 'done' 'run 14 #2')); keys = @('run 14 #2') }
  'both sent' = @{ lines = @((L 5 $old 'sent' 'run 13 #2'), (L 62 $me 'sent' 'run 13 #2')); keys = @('run 13 #2') }
  'row 19: #1 before' = @{ lines = @((L 7 $old 'sent' 'run 19 #1')); keys = @('run 19 #1', 'run 19 #2') }
  'row 19: #1 before, #2 now' = @{ lines = @((L 7 $old 'sent' 'run 19 #1'), (L 63 $me 'sent' 'run 19 #2')); keys = @('run 19 #1', 'run 19 #2') }
  'another key only' = @{ lines = @((L 7 $old 'sent' 'run 19 #1')); keys = @('run 19 #2') }
  'a longer key' = @{ lines = @((L 7 $old 'sent' 'run 14s #1')); keys = @('run 14 #2') }
  'no keys (row 19a)' = @{ lines = @((L 7 $old 'sent' 'run 14 #2')); keys = @() }
  'Done''s line (R42)' = @{ lines = @((L 5 $old 'sent' 'run 14 #2'), (L 90 $old 'done' 'run 25')); keys = @('run 14 #2') }
}
$out = [ordered]@{ me = $me; old = $old }
foreach ($k in $cases.Keys) {
  $entries = @(ConvertFrom-JournalText -Text (Join-JournalText -lines ([string[]]@($cases[$k].lines))))
  $c = Get-SendContext -Entries $entries -StartId $me -SendKeys ([string[]]@($cases[$k].keys))
  $at = $null
  if ($null -ne $c.SentAt) { $at = $c.SentAt.ToString('o') }
  $out[$k] = @{ context = $c.Context; sentAt = $at; key = $c.Key; entries = $entries.Count }
}
$good = Join-JournalText -lines @((L 5 $old 'sent' 'run 14 #2'))
$bad = [ordered]@{
  cut = $good.Substring(0, $good.Length - 1)
  'half a line' = $good + $good.Substring(0, 20)
  'four fields' = ($good -replace "\t[^\t]*\n$", [string][char]10)
  'CRLF' = $good.Replace([string][char]10, [string][char]13 + [char]10)
  'a mode as a key' = Join-JournalText -lines @((L 5 $old 'sent' 'run'))
  'a capital key' = $good.Replace('run 14 #2', 'Run 14 #2')
  'an unknown kind' = $good.Replace([char]9 + 'sent' + [char]9, [char]9 + 'issued' + [char]9)
  'a bad start id' = $good.Replace($old, 'someone')
  'garbage' = 'not a journal' + [char]10
  'R42: run 25 sent' = Join-JournalText -lines @((L 90 $old 'sent' 'run 25'))
  'R42: done run 25 with a detail' = Join-JournalText -lines @((ConvertTo-JournalLine -Time $t0 -StartId $old -Kind 'done' -Key 'run 25' -Detail 'exit 0'))
  'R42: done run 24' = Join-JournalText -lines @((L 90 $old 'done' 'run 24'))
}
$thrown = [ordered]@{}
foreach ($k in $bad.Keys) {
  try { $null = @(ConvertFrom-JournalText -Text $bad[$k]); $thrown[$k] = 'read' } catch { $thrown[$k] = $_.Exception.Message }
}
$out['thrown'] = $thrown
$out['missing file'] = @(Read-RunJournal -Path ([System.IO.Path]::Combine($Work, 'none.txt'))).Count
Out-Result $out`);
  assert.match(got.me, /^s20261208T110000Z-4242$/);
  const ctx = (k) => [got[k].context, got[k].key];
  assert.deepEqual(ctx("empty"), ["A", null]);
  assert.deepEqual(ctx("started only"), ["A", null]);
  assert.deepEqual(ctx("this start sent"), ["B", "run 14 #2"]);
  assert.equal(got["this start sent"].sentAt, "2026-12-08T11:01:00.0000000Z", "B counts from this start's send");
  assert.deepEqual(ctx("an earlier start sent"), ["C", "run 14 #2"]);
  assert.equal(got["an earlier start sent"].sentAt, "2026-12-08T10:05:00.0000000Z", "C counts from the journal's send time");
  assert.deepEqual(ctx("both sent"), ["B", "run 13 #2"], "this start's send makes it B");
  assert.deepEqual(ctx("row 19: #1 before"), ["C", "run 19 #1"]);
  assert.deepEqual(ctx("row 19: #1 before, #2 now"), ["B", "run 19 #2"]);
  assert.deepEqual(ctx("another key only"), ["A", null], "run 19 #1 is not run 19 #2");
  assert.deepEqual(ctx("a longer key"), ["A", null], "run 14s #1 is not run 14 #2");
  assert.deepEqual(ctx("no keys (row 19a)"), ["A", null]);
  assert.deepEqual([...ctx("Done's line (R42)"), got["Done's line (R42)"].entries], ["C", "run 14 #2", 2], "R42: Done's `done run 25` line (no detail) reads, and is no send");
  for (const [k, why] of Object.entries(got.thrown)) assert.notEqual(why, "read", `${k}: it must throw, never read as A`);
  assert.match(got.thrown.cut, /last line is cut/);
  for (const k of ["R42: run 25 sent", "R42: done run 25 with a detail", "R42: done run 24"]) assert.match(got.thrown[k], /line 1 is not a journal line/, `${k}: only Done's own line, as R42 words it, reads`);
  assert.equal(got["missing file"], 0);
});

// U8's fix pass, set 2b (R75): row 17's `done run 17 #1` (the ping's exit status) and 17b's `done run 17b` (no detail)
// read, and neither is a send; 17b's line as a send, or with a detail, is no journal line, as R42's `run 25` is not.
test("R75's two journal lines: `done run 17 #1` with the ping's exit status and `done run 17b` with no detail read, and neither is a send; `done run 17b` with a detail, `sent run 17b` and `done run 17c` throw", () => {
  const got = runPwsh(String.raw`$t0 = [datetime]::new(2026, 12, 8, 10, 0, 0, [System.DateTimeKind]::Utc)
$old = New-StartId -Now $t0 -ProcessId 17
function J([string[]]$lines) { return ($lines -join [string][char]10) + [char]10 }
$good = J @((ConvertTo-JournalLine -Time $t0 -StartId $old -Kind 'sent' -Key 'run 16 #2'), (ConvertTo-JournalLine -Time $t0 -StartId $old -Kind 'done' -Key 'run 17 #1' -Detail 'exit 1'), (ConvertTo-JournalLine -Time $t0 -StartId $old -Kind 'done' -Key 'run 17b'))
$e = @(ConvertFrom-JournalText -Text $good)
$c = Get-SendContext -Entries $e -StartId 'sme-1' -SendKeys @('run 17 #1', 'run 17b')
$out = [ordered]@{ read = @($e | ForEach-Object { $_.Kind + ' ' + $_.Key + ' ' + $_.Detail }); context = $c.Context }
$thrown = [ordered]@{}
foreach ($k in @('done run 17b with a detail', 'sent run 17b', 'done run 17c')) {
  $line = switch ($k) {
    'done run 17b with a detail' { ConvertTo-JournalLine -Time $t0 -StartId $old -Kind 'done' -Key 'run 17b' -Detail 'exit 0' }
    'sent run 17b' { ConvertTo-JournalLine -Time $t0 -StartId $old -Kind 'sent' -Key 'run 17b' }
    'done run 17c' { ConvertTo-JournalLine -Time $t0 -StartId $old -Kind 'done' -Key 'run 17c' }
  }
  try { $null = @(ConvertFrom-JournalText -Text (J @($line))); $thrown[$k] = 'read' } catch { $thrown[$k] = $_.Exception.Message }
}
$out['thrown'] = $thrown
Out-Result $out`);
  assert.deepEqual(got.read, ["sent run 16 #2 ", "done run 17 #1 exit 1", "done run 17b "]);
  assert.equal(got.context, "A", "neither line is a send");
  for (const [k, why] of Object.entries(got.thrown)) assert.match(why, /line 1 is not a journal line/, `${k}: no journal line`);
});

test("a send is journalled before it goes out: a crash after the journal line reads as B in that start and C in the next; a failed journal write sends nothing", () => {
  const got = runPwsh(String.raw`$script:calls = 0
$script:fail = $true
$script:Paths = [pscustomobject]@{ SshConfig = 'C:\run\config' }
function Invoke-Native { param($Program, $Arguments, $InputText) $script:calls++; if ($script:fail) { throw 'the connection dropped' }; [pscustomobject]@{ Status = 0; Lines = @() } }
$j = [System.IO.Path]::Combine($Work, 'journal.txt')
$s1 = 's20261208T100000Z-1'
$s2 = 's20261208T120000Z-2'
$out = [ordered]@{}
try { Send-Remote -Key 'run 14 #2' -HostAlias 'npt-rs' -Command 'x' -JournalPath $j -StartId $s1; $out.crash = 'no throw' } catch { $out.crash = $_.Exception.Message }
$entries = @(Read-RunJournal -Path $j)
$out.afterCrash = @($entries | ForEach-Object { $_.Kind + ' ' + $_.Key })
$out.thatStart = (Get-SendContext -Entries $entries -StartId $s1 -SendKeys @('run 14 #2')).Context
$out.nextStart = (Get-SendContext -Entries $entries -StartId $s2 -SendKeys @('run 14 #2')).Context
$before = $script:calls
try { Send-Remote -Key 'run 14 #2' -HostAlias 'npt-rs' -Command 'x' -JournalPath ([System.IO.Path]::Combine($Work, 'no-such-folder', 'journal.txt')) -StartId $s2; $out.noJournal = 'sent' } catch { $out.noJournal = 'refused' }
$out.callsWithoutJournal = $script:calls - $before
try { Send-Remote -Key 'run 99 #1' -HostAlias 'npt-rs' -Command 'x' -JournalPath $j -StartId $s2; $out.unknown = 'sent' } catch { $out.unknown = $_.Exception.Message }
$script:fail = $false
$r = Send-Remote -Key 'run 16 #2' -HostAlias 'npt-rs' -Command 'x' -JournalPath $j -StartId $s2
$out.ok = @(Read-RunJournal -Path $j | ForEach-Object { $_.StartId + ' ' + $_.Kind + ' ' + $_.Key + ' ' + $_.Detail })
$out.calls = $script:calls
Out-Result $out`);
  assert.equal(got.crash, "the connection dropped");
  assert.deepEqual(got.afterCrash, ["sent run 14 #2"], "the journal line was written before the call");
  assert.equal(got.thatStart, "B");
  assert.equal(got.nextStart, "C");
  assert.equal(got.noJournal, "refused");
  assert.equal(got.callsWithoutJournal, 0, "no journal line, no call");
  assert.match(got.unknown, /No embedded command has the key run 99 #1/);
  assert.deepEqual(got.ok, ["s20261208T100000Z-1 sent run 14 #2 ", "s20261208T120000Z-2 sent run 16 #2 ", "s20261208T120000Z-2 done run 16 #2 exit 0"]);
  assert.equal(got.calls, 2);
});

// ---- the reads ------------------------------------------------------------------------------------------------------
/** Every recorded state's output, and its bad forms: failed, empty, doubled, another read's closing line, and cut. */
function readCases() {
  const cases = [];
  for (const r of FIX.reads) {
    cases.push({ id: r.id, state: r.state, form: "as recorded", status: r.status, lines: asLines(r.stdout), want: r.answer });
    const lines = asLines(r.stdout);
    const bad = [["exit 255", 255, lines], ["exit 1", 1, lines], ["no exit", null, lines], ["empty", 0, []], ["one blank line", 0, [""]],
      ["doubled", 0, [...lines, ...lines]], ["the closing line twice", 0, [...lines, lines.at(-1)]],
      ["another read's line", 0, [...lines.slice(0, -1), lines.at(-1).replace(/^read (\d+r):/, (m, id) => `read ${id === "14r" ? "12r" : "14r"}:`)]],
      ["a line after the closing line", 0, [...lines, lines[0]]]];
    for (let k = 0; k < lines.length - 1; k++) bad.push([`cut after line ${k + 1}`, 0, lines.slice(0, k + 1)]);
    const last = lines.at(-1);
    for (let c = 0; c < last.length; c++) bad.push([`cut inside the closing line at ${c}`, 0, [...lines.slice(0, -1), last.slice(0, c)]]);
    for (const [form, status, ls] of bad) cases.push({ id: r.id, state: r.state, form, status, lines: ls, want: null });
  }
  return cases;
}
test("the read parse: every recorded state reads as its recorded answer, and none of its failed, empty, doubled or cut forms can be read", () => {
  const cases = readCases();
  const got = runPwsh(String.raw`$answers = @{}
$res = foreach ($c in $In.cases) {
  if (-not $answers.ContainsKey($c.id)) { $answers[$c.id] = Get-ReadAnswers -Reads $Reads -ReadId $c.id }
  $p = ConvertFrom-ReadOutput -ReadId $c.id -Answers $answers[$c.id] -Status $c.status -Lines ([string[]]@($c.lines))
  if ($p.Ok) { $p.Answer } else { 'could-not-read: ' + $p.Why }
}
Out-Result @($res)`, { cases });
  assert.equal(got.length, cases.length);
  let read = 0;
  cases.forEach((c, i) => {
    if (c.want) {
      assert.equal(got[i], c.want, `${c.id} ${c.state}, ${c.form}`);
      read++;
    } else assert.match(got[i], /^could-not-read: /, `${c.id} ${c.state}, ${c.form}: ${got[i]}`);
    // Each failure names the rule it breaks.
    const why = { "exit 255": "exit 255", "exit 1": "exit 1", empty: "empty output", "one blank line": "empty output", doubled: "2 closing lines",
      "the closing line twice": "2 closing lines", "another read's line": "another read's or a malformed closing line", "a line after the closing line": "the closing line is not last" }[c.form];
    if (why) assert.equal(got[i], `could-not-read: ${why}`, `${c.id} ${c.state}, ${c.form}`);
  });
  assert.equal(read, FIX.reads.length);
  assert.ok(cases.length > 500, `cases: ${cases.length}`);
});

test("the decide lookup returns the table's own entry for every entry, from recorded states (or a failed read), and each read's answers are commands.json's", () => {
  const cases = [];
  for (const e of DECIDE) {
    const recs = e.answer === "could-not-read" ? [{ status: 255, stdout: "" }]
      : FIX.reads.filter((r) => r.id === e.read && r.answer === e.answer && (e.any_block === "any" || r.stdout.includes(`any-block: ${e.any_block}\n`)));
    if (!recs.length) {
      // An answer no state records (as the walk in tests/reads.test.mjs shows, every applying one has a state): a
      // synthetic output with the any-block line the entry needs.
      assert.equal(e.applies, false, `${keyOf(e)}: an applying entry with no recorded state`);
      recs.push({ status: 0, stdout: `any-block: ${e.any_block === "live" ? "live" : "none"}\nread ${e.read}: ${e.answer}\n` });
    }
    for (const r of recs) cases.push({ read: e.read, step: e.step, context: e.context, status: r.status, lines: asLines(r.stdout), want: keyOf(e) });
  }
  const got = runPwsh(String.raw`$res = foreach ($c in $In.cases) {
  $p = ConvertFrom-ReadOutput -ReadId $c.read -Answers (Get-ReadAnswers -Reads $Reads -ReadId $c.read) -Status $c.status -Lines ([string[]]@($c.lines))
  $e = Get-DecideEntry -Reads $Reads -ReadId $c.read -Step $c.step -Parsed $p -Context $c.context
  $e.read + '|' + $e.step + '|' + $e.answer + '|' + $e.context + '|' + $e.any_block
}
$answers = [ordered]@{}
foreach ($id in @($In.reads)) { $answers[$id] = @(Get-ReadAnswers -Reads $Reads -ReadId $id) }
Out-Result @{ keys = @($res); answers = $answers }`, { cases, reads: Object.keys(ANSWERS) });
  cases.forEach((c, i) => assert.equal(got.keys[i], c.want, `case ${i}: ${c.want}`));
  assert.ok(new Set(cases.map((c) => c.want)).size === DECIDE.length, "every entry reached");
  for (const [id, as] of Object.entries(ANSWERS)) assert.deepEqual([...got.answers[id]].sort(), [...as].sort(), `${id}'s answers`);
});

test("the read loop: could-not-read retried every 30 s while the next try starts by the deadline, on a fake clock; an answer ends it; at the limit the table's could-not-read entry and its text", () => {
  const ended12 = FIX.reads.find((r) => r.id === "12r" && r.state === "ended");
  const live12 = FIX.reads.find((r) => r.id === "12r" && r.state === "live");
  const got = runPwsh(String.raw`$script:now = [datetime]::new(2026, 12, 8, 10, 0, 0, [System.DateTimeKind]::Utc)
$script:waits = [System.Collections.Generic.List[int]]::new()
$script:at = [System.Collections.Generic.List[string]]::new()
$script:queue = [System.Collections.Generic.Queue[object]]::new()
function Get-RunClock { return $script:now }
function Wait-RunSeconds { param([int]$Seconds) $script:waits.Add($Seconds); $script:now = $script:now.AddSeconds($Seconds) }
$script:Paths = [pscustomobject]@{ SshConfig = 'C:\run\config' }
function Invoke-Native { param($Program, $Arguments, $InputText)
  $script:at.Add($script:now.ToString('HH:mm:ss'))
  if ($script:queue.Count -gt 0) { return $script:queue.Dequeue() }
  return [pscustomobject]@{ Status = 255; Lines = @() }
}
$fail = [pscustomobject]@{ Status = 255; Lines = @() }
function Run-Case($read, $step, $ctx, $seconds, $results) {
  $script:now = [datetime]::new(2026, 12, 8, 10, 0, 0, [System.DateTimeKind]::Utc)
  $script:waits.Clear(); $script:at.Clear(); $script:queue.Clear()
  foreach ($r in $results) { $script:queue.Enqueue($r) }
  $m = Invoke-MarkerRead -Reads $Reads -ReadId $read -Step $step -Context $ctx -Command 'the read' -Deadline $script:now.AddSeconds($seconds)
  return @{ tries = $m.Tries; waits = @($script:waits); at = @($script:at); ok = $m.Parsed.Ok; answer = $m.Parsed.Answer; action = $m.Entry.action; texts = @($m.Texts) }
}
$ended = [pscustomobject]@{ Status = 0; Lines = [string[]]@($In.ended) }
$live = [pscustomobject]@{ Status = 0; Lines = [string[]]@($In.live) }
Out-Result ([ordered]@{
  'two failures, then an answer' = Run-Case '12r' 'row 12' 'A' 600 @($fail, $fail, $ended)
  'never read, 100 s' = Run-Case '12r' 'row 12' 'B' 100 @()
  'never read, 90 s' = Run-Case '12r' 'row 12' 'B' 90 @()
  'past the deadline' = Run-Case '12r' 'row 12' 'C' (-1) @()
  'live comes back at once' = Run-Case '12r' 'row 12' 'B' 600 @($live)
  'row 19a, never read' = Run-Case '14r' 'row 19a' 'C' 300 @()
})`, { ended: asLines(ended12.stdout), live: asLines(live12.stdout) });
  const a = got["two failures, then an answer"];
  assert.deepEqual([a.tries, a.waits, a.at, a.ok, a.answer], [3, [30, 30], ["10:00:00", "10:00:30", "10:01:00"], true, "ended"]);
  assert.equal(a.action, DECIDE.find((e) => e.read === "12r" && e.step === "row 12" && e.answer === "ended" && e.context === "A").action);
  const b = got["never read, 100 s"];
  assert.deepEqual([b.tries, b.waits, b.at, b.ok], [4, [30, 30, 30], ["10:00:00", "10:00:30", "10:01:00", "10:01:30"], false], "the last try starts by the deadline");
  const cnr12 = DECIDE.find((e) => e.read === "12r" && e.step === "row 12" && e.answer === "could-not-read" && e.context === "B");
  assert.equal(b.action, cnr12.action);
  assert.deepEqual(b.texts, [TEXTS["x12-cnr"].text]);
  assert.deepEqual(got["never read, 90 s"].at, ["10:00:00", "10:00:30", "10:01:00", "10:01:30"], "a try at the deadline itself still runs");
  assert.deepEqual([got["past the deadline"].tries, got["past the deadline"].waits], [1, []]);
  const l = got["live comes back at once"];
  assert.deepEqual([l.tries, l.answer, l.action], [1, "live", DECIDE.find((e) => e.read === "12r" && e.step === "row 12" && e.answer === "live" && e.context === "B").action]);
  assert.deepEqual(got["row 19a, never read"].texts, [TEXTS["x19a-cnr"].text], "addendum 4's text, through the script");
});

test("the decide walk: on the embedded table every read at every step, for each answer and could-not-read, in A, B and C, resolves, with no fault; a lost text, an unknown send, a lost entry and a doubled one are found", () => {
  const steps = [...new Set(DECIDE.map((e) => `${e.read}|${e.step}`))].map((k) => k.split("|"));
  const want = steps.reduce((n, [read]) => n + (ANSWERS[read].length + 1) * 3 * 2, 0);
  const embed = JSON.parse(DATA.reads.embed);
  const mutate = (f) => { const m = structuredClone(embed); f(m); return JSON.stringify(m); };
  const mutants = {
    "a lost text": mutate((m) => { delete m.texts["x12-cnr"]; }),
    "an unknown send": mutate((m) => { m.decide.find((e) => (e.sends ?? []).includes("run 14 #2")).sends = ["run 99 #1"]; }),
    "a lost entry": mutate((m) => { m.decide.splice(m.decide.findIndex((e) => e.read === "16r" && e.answer === "ended" && e.context === "C"), 1); }),
    "a doubled entry": mutate((m) => { m.decide.push(m.decide.find((e) => e.read === "18r" && e.answer === "cut" && e.context === "A")); }),
    "an action naming a text the entry does not": mutate((m) => { const e = m.decide.find((x) => x.read === "19r" && x.answer === "ended" && x.context === "A"); e.action += "; else stop `x19`"; }),
    "a stop with no text": mutate((m) => { const e = m.decide.find((x) => x.read === "13r" && x.answer === "cut" && x.context === "A"); e.action = "stop"; e.texts = []; }),
  };
  const got = runPwsh(String.raw`$w = Test-DecideWalk -Reads $Reads -Commands $Commands
$m = [ordered]@{}
foreach ($p in $In.mutants.PSObject.Properties) { $m[$p.Name] = @((Test-DecideWalk -Reads (ConvertFrom-Json -InputObject $p.Value) -Commands $Commands).Faults) }
Out-Result @{ faults = @($w.Faults); resolved = $w.Resolved; entries = $w.Entries; withText = $w.WithText; mutants = $m }`, { mutants });
  assert.deepEqual(got.faults, []);
  assert.equal(got.resolved, want, "every read, step, answer, context and any-block line resolves");
  assert.equal(got.entries, DECIDE.length);
  assert.equal(got.withText, DECIDE.filter((e) => e.applies && (e.texts ?? []).length).length);
  for (const [k, faults] of Object.entries(got.mutants)) assert.ok(faults.length > 0, `${k} is found`);
  assert.ok(got.mutants["a lost text"].some((f) => f.includes("x12-cnr is not held")));
  assert.ok(got.mutants["an unknown send"].some((f) => f.includes("run 99 #1, which is not embedded")));
  assert.ok(got.mutants["a lost entry"].some((f) => f.includes("16r row 16 ended C") && f.includes("0 entries")));
  assert.ok(got.mutants["a doubled entry"].some((f) => f.includes("18r row 18 cut A") && f.includes("2 entries")));
  assert.ok(got.mutants["an action naming a text the entry does not"].some((f) => f.includes("names x19")));
  assert.ok(got.mutants["a stop with no text"].some((f) => f.includes("13r row 13 cut A any: it stops with no text")));
  // The walk's reading of "every entry resolves to an action and a text": every applying entry has an action, and
  // the ones that stop name their text; an action that passes, sends or goes on has none (these, on today's table).
  assert.ok(DECIDE.filter((e) => e.applies && !(e.texts ?? []).length).every((e) => !/\bstops?\b/.test(e.action)));
});

test("the file's own top-level statements, run in 7.7 from the AST with only the N3 refusal left out: N9's PATH and the four variables, the data parsed (preflight.embed left as text), each mode reaching its function, and the real wait", () => {
  const got = runPwsh(String.raw`foreach ($n in 'NODE_OPTIONS', 'HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY') { [System.Environment]::SetEnvironmentVariable($n, 'set by the test') }
$ran = [System.Collections.Generic.List[string]]::new()
$switch = $null
foreach ($s in $Ast.EndBlock.Statements) {
  if ($s -is [System.Management.Automation.Language.IfStatementAst] -and $s.Extent.Text -match 'PSEdition') { $ran.Add('skipped: the N3 refusal'); continue }
  if ($s -is [System.Management.Automation.Language.SwitchStatementAst]) { $switch = $s; continue }
  . ([scriptblock]::Create($s.Extent.Text))
  $ran.Add($s.GetType().Name)
}
$vars = [ordered]@{}
foreach ($n in 'NODE_OPTIONS', 'HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY') { $vars[$n] = [System.Environment]::GetEnvironmentVariable($n) }
# The run mode is the walks' (tests/run-rows.test.mjs), preflight's is tests/preflight.test.mjs's; here only that the
# switch reaches them.
function Invoke-RunMode { throw 'the run mode was reached' }
function Invoke-PreflightMode { throw 'the preflight mode was reached' }
$preflightText = $PreflightJson -is [string]
$replayText = $ReplayJson -is [string]
$modes = [ordered]@{}
foreach ($m in 'run', 'preflight', 'replay') {
  $Mode = $m
  try { . ([scriptblock]::Create($switch.Extent.Text)); $modes[$m] = 'returned' } catch { $modes[$m] = $_.Exception.Message }
}
$sw = [System.Diagnostics.Stopwatch]::StartNew()
Wait-RunSeconds -Seconds 1
$sw.Stop()
Out-Result @{ ran = @($ran); path = $env:PATH; vars = $vars; decide = @($Reads.decide).Count; ssh = $Programs['ssh']; runRows = @($Run.rows.PSObject.Properties).Count; printed = $Printed.Count; scriptFrom = @($Ast.EndBlock.Statements | Where-Object { $_ -is [System.Management.Automation.Language.AssignmentStatementAst] -and $_.Left.Extent.Text -eq '$ScriptPath' } | ForEach-Object { $_.Right.Extent.Text }); paths = $Paths; modes = $modes; waitedMs = $sw.ElapsedMilliseconds; preflightText = $preflightText; replayText = $replayText; pre = @(Get-Variable -Name Pre -Scope Script -ErrorAction SilentlyContinue).Count }`);
  assert.equal(got.ran[2], "skipped: the N3 refusal", `the statements in order: ${got.ran.join(", ")}`);
  assert.equal(got.ran.filter((x) => x === "FunctionDefinitionAst").length >= 20, true);
  assert.equal(got.path, "C:\\Windows\\System32;C:\\Windows\\System32\\OpenSSH;C:\\Program Files\\nodejs", "PATH is the three fixed folders, nothing of the environment's");
  assert.deepEqual(got.vars, { NODE_OPTIONS: null, HTTP_PROXY: null, HTTPS_PROXY: null, ALL_PROXY: null }, "the four variables are gone");
  assert.equal(got.decide, DECIDE.length);
  assert.equal(got.ssh, "C:\\Windows\\System32\\OpenSSH\\ssh.exe");
  assert.equal(got.runRows, Object.keys(DATA.run.rows).length, "run.embed parsed");
  assert.equal(got.printed, 0, "nothing printed at the top level");
  assert.equal(got.paths, null, "no folder is found at the top level");
  assert.deepEqual(got.scriptFrom, ["$PSCommandPath"], "the top level only takes the script's own path; the folders are found inside the mode");
  assert.deepEqual(got.modes, {
    run: "the run mode was reached",
    preflight: "the preflight mode was reached",
    replay: "replay runs only inside preflight (PF12): it stopped before contacting any machine.",
  });
  assert.equal(got.preflightText, true, "preflight.embed is assigned as text at the top level");
  assert.equal(got.pre, 0, "and never parsed there (preflight parses it: $Pre is not set at the top level)");
  assert.equal(got.replayText, true, "replay.embed too is text at the top level (PF12 parses it)");
  assert.ok(got.waitedMs >= 900 && got.waitedMs < 5000, `Wait-RunSeconds 1 waited ${got.waitedMs} ms`);
});

// ---- the run's folders (U4a's first commit: the plan's P7) ----------------------------------------------------------
test("the run's folders: under the clone's .gate, the clone two folders above the script's folder; the lock beside the results (the pair's journal: R30's test); nothing under the script's own folder; refused without .gate\\npt-run", () => {
  const got = runPwsh(String.raw`$clone = [System.IO.Path]::Combine($Work, 'his clone')
$script = [System.IO.Path]::Combine($clone, 'spikes', 'netcode-proof-run', 'r1-run.ps1')
$out = [ordered]@{}
try { $null = Get-RunPaths -ScriptPath $script; $out.without = 'found' } catch { $out.without = $_.Exception.Message }
$null = [System.IO.Directory]::CreateDirectory([System.IO.Path]::Combine($clone, '.gate', 'npt-run'))
$p = Get-RunPaths -ScriptPath $script
$rel = [ordered]@{}
foreach ($q in $p.PSObject.Properties) { $rel[$q.Name] = $q.Value.Substring($Work.Length) }
$out.paths = $rel
try { $null = Get-RunPaths -ScriptPath ([System.IO.Path]::Combine($Work, 'r1-run.ps1')); $out.shallow = 'found' } catch { $out.shallow = $_.Exception.Message }
Out-Result $out`);
  const j = (...p) => ["", ...p].join(sep);
  assert.equal(got.without, "The frozen tree .gate\\npt-run is not in the clone two folders above the script.");
  assert.deepEqual(got.paths, {
    ScriptDir: j("his clone", "spikes", "netcode-proof-run"),
    Clone: j("his clone"),
    Gate: j("his clone", ".gate"),
    Frozen: j("his clone", ".gate", "npt-run"),
    // R47: Get-RunPaths names only .gate\npt-results-raw\; the pair's results\ and raw\ come with the journal (below).
    RunDir: j("his clone", ".gate", "npt-results-raw"),
    SshDir: j("his clone", ".gate", "npt-run-ssh"),
    SshConfig: j("his clone", ".gate", "npt-run-ssh", "config"),
    KnownHosts: j("his clone", ".gate", "npt-run-ssh", "known_hosts"),
    // R81: row 2's two fetch files, beside the run's config.
    FetchConfig: j("his clone", ".gate", "npt-run-ssh", "fetch-config"),
    FetchKnownHosts: j("his clone", ".gate", "npt-run-ssh", "fetch-known_hosts"),
    Key: j("his clone", ".gate", "npt-run-ssh", "npt_r1"),
    Lock: j("his clone", ".gate", "npt-run.lock"),
  });
  for (const [k, v] of Object.entries(got.paths)) if (k !== "ScriptDir") assert.ok(!v.startsWith(got.paths.ScriptDir), `${k} is not under the script's folder`);
  assert.notEqual(got.shallow, "found", "a script with no clone two folders up is refused");
});

// ---- the journal per machine pair (R30, "Ruling: U4a's four points") ------------------------------------------------
test("R30: the pair's journal is .gate\\npt-run-journal-<k>.txt, <k> the first 16 lower-case hex digits of the SHA-256 of RS's key field; beside the results, not in them; a field that is not one ed25519 key is refused", () => {
  const a = `AAAAC3NzaC1lZDI1NTE5AAAAI${"QrSt".repeat(10)}Qr1`;
  const b = `AAAAC3NzaC1lZDI1NTE5AAAAI${"WxYz".repeat(10)}Wx2`;
  const got = runPwsh(String.raw`$gate = [System.IO.Path]::Combine($Work, 'his clone', '.gate')
$state = [pscustomobject]@{ Paths = [pscustomobject]@{ Gate = $gate; RunDir = [System.IO.Path]::Combine($gate, 'npt-results-raw') } }
$out = [ordered]@{}
$out.a = (Get-PairJournalPath -State $state -KeyField $In.a).Substring($Work.Length)
$out.b = (Get-PairJournalPath -State $state -KeyField $In.b).Substring($Work.Length)
$out.refused = @(foreach ($f in @($In.short, ('ssh-ed25519 ' + $In.a), ($In.a + ' '))) { try { $null = Get-PairJournalPath -State $state -KeyField $f; 'taken' } catch { $_.Exception.Message } })
$state | Add-Member -NotePropertyName Journal -NotePropertyValue $null
try { $null = @(Get-PairJournal -State $state); $out.unopened = 'read' } catch { $out.unopened = $_.Exception.Message }
Out-Result $out`, { a, b, short: a.slice(0, -1) });
  const k = (f) => createHash("sha256").update(f, "ascii").digest("hex").slice(0, 16);
  const j = (...p) => ["", ...p].join(sep);
  assert.equal(got.a, j("his clone", ".gate", `npt-run-journal-${k(a)}.txt`));
  assert.equal(got.b, j("his clone", ".gate", `npt-run-journal-${k(b)}.txt`));
  assert.notEqual(got.a, got.b, "another RS key, another journal");
  assert.ok(!got.a.startsWith(j("his clone", ".gate", "npt-results-raw")), "the journal is outside the results folder, so outside anything he drops");
  assert.deepEqual(got.refused, Array(3).fill("RS's confirmed key field is not one ed25519 key."));
  assert.equal(got.unopened, "The pair's journal is read before row 2 opened it.");
});

// ---- the run folder per machine pair (R47, "Ruling: U4b2's readings") ------------------------------------------------
test("R47: the pair's run folder is .gate\\npt-results-raw\\<k>\\, <k> the journal's; it holds results\\ and raw\\; another RS key, another folder; nothing is saved into it before row 2 resolved it; a field that is not one ed25519 key is refused", () => {
  const a = `AAAAC3NzaC1lZDI1NTE5AAAAI${"QrSt".repeat(10)}Qr1`;
  const b = `AAAAC3NzaC1lZDI1NTE5AAAAI${"WxYz".repeat(10)}Wx2`;
  const got = runPwsh(String.raw`$gate = [System.IO.Path]::Combine($Work, 'his clone', '.gate')
$paths = [pscustomobject]@{ Gate = $gate; RunDir = [System.IO.Path]::Combine($gate, 'npt-results-raw') }
$out = [ordered]@{}
$s = [pscustomobject]@{ Paths = $paths; PairDir = $null; Results = $null; Raw = $null }
try { Save-RunOutput -State $s -Name 'x.txt' -Lines @('x'); $out.early = 'saved' } catch { $out.early = $_.Exception.Message }
$out.earlyFiles = [System.IO.Directory]::Exists($gate)
Set-PairRunFolder -State $s -KeyField $In.a
$out.a = @($s.PairDir.Substring($Work.Length), $s.Results.Substring($Work.Length), $s.Raw.Substring($Work.Length))
$out.journal = (Get-PairJournalPath -State $s -KeyField $In.a).Substring($Work.Length)
$t = [pscustomobject]@{ Paths = $paths; PairDir = $null; Results = $null; Raw = $null }
Set-PairRunFolder -State $t -KeyField $In.b
$out.b = $t.PairDir.Substring($Work.Length)
try { Set-PairRunFolder -State $t -KeyField ('ssh-ed25519 ' + $In.a); $out.refused = 'taken' } catch { $out.refused = $_.Exception.Message }
Out-Result $out`, { a, b });
  const k = (f) => createHash("sha256").update(f, "ascii").digest("hex").slice(0, 16);
  const j = (...p) => ["", ...p].join(sep);
  assert.equal(got.early, "The pair's run folder is written before row 2 resolved it.");
  assert.equal(got.earlyFiles, false, "nothing written before row 2");
  assert.deepEqual(got.a, [j("his clone", ".gate", "npt-results-raw", k(a)), j("his clone", ".gate", "npt-results-raw", k(a), "results"), j("his clone", ".gate", "npt-results-raw", k(a), "raw")]);
  assert.equal(got.journal, j("his clone", ".gate", `npt-run-journal-${k(a)}.txt`), "the journal's <k>");
  assert.equal(got.b, j("his clone", ".gate", "npt-results-raw", k(b)), "another RS key, another folder");
  assert.equal(got.refused, "RS's confirmed key field is not one ed25519 key.");
});

// ---- the native wrapper and the modes -------------------------------------------------------------------------------
test("the native wrapper: each program by its fixed full path; ssh with -F and the run's config, its stdout as lines and its exit status; its stderr is not captured; stdin for one line; the file's only two native-call statements, both in Invoke-Native", () => {
  const dir = mkdtempSync(join(tmpdir(), "npt-frame-"));
  try {
    const fake = join(dir, "fake-ssh");
    writeFileSync(fake, "#!/bin/bash\nfor a in \"$@\"; do printf '%s\\n' \"$a\"; done\necho 'on stderr' >&2\nexit \"${NPT_FAKE_EXIT:-3}\"\n");
    chmodSync(fake, 0o755);
    const quiet = join(dir, "fake-quiet");
    writeFileSync(quiet, "#!/bin/bash\nexit 0\n");
    chmodSync(quiet, 0o755);
    const got = runPwsh(String.raw`$script:Paths = [pscustomobject]@{ SshConfig = 'C:\run\ssh_config' }
$table = $script:Programs
$script:Programs = [ordered]@{ ssh = $In.fake; cat = $In.cat }
$a = Invoke-Remote -HostAlias 'npt-rs' -Command $In.command
$o = Invoke-Remote -HostAlias 'npt-lg' -Command 'true' -Options @('-o', 'StrictHostKeyChecking=accept-new')
$i = Invoke-Native -Program 'cat' -Arguments @() -InputText 'ssh-ed25519 AAAA one line'
$unknown = ''
try { $null = Invoke-Native -Program 'git' -Arguments @('status') } catch { $unknown = $_.Exception.Message }
$script:Programs = [ordered]@{ ssh = $In.quiet }
$b = Invoke-Remote -HostAlias 'npt-lg' -Command 'true'
$calls = @($Ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.CommandAst] -and $n.InvocationOperator -eq [System.Management.Automation.Language.TokenKind]::Ampersand }, $true))
Out-Result @{
  lines = @($a.Lines); status = $a.Status; quietLines = @($b.Lines).Count; quietStatus = $b.Status; options = @($o.Lines); stdin = @($i.Lines); unknown = $unknown
  table = $table
  calls = @($calls | ForEach-Object { $_.Extent.Text })
  inFunction = @($calls | ForEach-Object { $p = $_.Parent; while ($null -ne $p -and $p -isnot [System.Management.Automation.Language.FunctionDefinitionAst]) { $p = $p.Parent }; if ($null -ne $p) { $p.Name } else { '(top level)' } })
}`, { fake, quiet, cat: "/bin/cat", command: "set -euo pipefail; cd OUT; echo 'read 12r: none'" });
    assert.deepEqual(got.lines, ["-F", "C:\\run\\ssh_config", "npt-rs", "set -euo pipefail; cd OUT; echo 'read 12r: none'"], "the arguments as 7.7 passes them on Linux (5.1's passing is PF9's to show)");
    assert.deepEqual(got.options, ["-F", "C:\\run\\ssh_config", "-o", "StrictHostKeyChecking=accept-new", "npt-lg", "true"], "options before the host");
    assert.deepEqual(got.stdin, ["ssh-ed25519 AAAA one line"], "one line on stdin");
    assert.match(got.unknown, /The script runs no program called git\./);
    assert.deepEqual(got.table, {
      ssh: "C:\\Windows\\System32\\OpenSSH\\ssh.exe", scp: "C:\\Windows\\System32\\OpenSSH\\scp.exe",
      "ssh-keygen": "C:\\Windows\\System32\\OpenSSH\\ssh-keygen.exe",
      curl: "C:\\Windows\\System32\\curl.exe", node: "C:\\Program Files\\nodejs\\node.exe", whoami: "C:\\Windows\\System32\\whoami.exe",
      ping: "C:\\Windows\\System32\\PING.EXE",
    }, "the fixed table of full paths (U4b1 adds row 17's ping, at R38's path; R81 takes ssh-keyscan out)");
    assert.equal(got.status, 3);
    assert.ok(!got.lines.includes("on stderr"), "stderr is not among the lines");
    assert.deepEqual([got.quietLines, got.quietStatus], [0, 0], "no output, no lines");
    assert.deepEqual(got.calls, ["& $exe @Arguments", "& $exe @Arguments"]);
    assert.deepEqual(got.inFunction, ["Invoke-Native", "Invoke-Native"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("N3 on PowerShell 7.7: the whole script, started in each mode, refuses with PF1's text before anything else runs (the one run of the file itself here; 5.1's pass is his preflight's)", () => {
  const pf1 = DATA.rows.PF1.stop_texts[0].full;
  for (const mode of ["run", "preflight", "replay"]) {
    const r = spawnSync(process.env.NPT_PWSH ?? "pwsh", ["-NoProfile", "-NonInteractive", "-File", PS1, mode], { encoding: "utf8" });
    assert.ok(!r.error, `pwsh could not be started: ${r.error?.code}`);
    assert.notEqual(r.status, 0, `${mode}: refused`);
    assert.ok(r.stderr.replace(/\x1b\[[0-9;]*m/g, "").replace(/\s+/g, " ").includes(pf1), `${mode}: PF1's text\n${r.stderr}`);
    assert.equal(r.stdout, "", `${mode}: nothing else printed`);
  }
});

test("the modes: run, preflight and replay; the switch is the script's last statement, run and preflight exit with their mode's code (preflight's own tests: tests/preflight.test.mjs), replay on its own refuses before any machine is touched (U5: the walk runs only inside preflight, PF12)", () => {
  const got = runPwsh(String.raw`$param = $Ast.ParamBlock.Parameters | Where-Object { $_.Name.VariablePath.UserPath -eq 'Mode' }
$set = @($param.Attributes | Where-Object { $_.TypeName.Name -eq 'ValidateSet' } | ForEach-Object { $_.PositionalArguments | ForEach-Object { $_.Value } })
$last = $Ast.EndBlock.Statements[$Ast.EndBlock.Statements.Count - 1]
$clauses = @($last.Clauses | ForEach-Object { $_.Item1.Value + ' ' + $_.Item2.Extent.Text })
$stubs = [ordered]@{}
foreach ($n in @('Invoke-ReplayMode')) {
  try { & $n; $stubs[$n] = 'returned' } catch { $stubs[$n] = $_.Exception.Message }
}
Out-Result @{ set = $set; last = $last.GetType().Name; clauses = $clauses; stubs = $stubs }`);
  assert.deepEqual(got.set, ["run", "preflight", "replay"]);
  assert.equal(got.last, "SwitchStatementAst");
  assert.deepEqual(got.clauses, ["run { exit (Invoke-RunMode) }", "preflight { exit (Invoke-PreflightMode) }", "replay { Invoke-ReplayMode }"]);
  assert.equal(got.stubs["Invoke-ReplayMode"], "replay runs only inside preflight (PF12): it stopped before contacting any machine.");
});

// ---- R46 ("Ruling: U4b2's readings", P12): C9's three source checks for G7, G8 and G11 --------------------------------
// G7: the program table ($script:Programs) holds none of git, gh, npm, npx, and no code line of the .ps1 calls one of
// them by name. G8: the key's path is used only in Write-SshConfig's IdentityFile line, with no read of the key file.
// G11: no Invoke-Expression, iex or [scriptblock]::Create anywhere. Each check runs on the AST of a text, so it is shown
// to catch its mutation as well as to pass the file.
const R46_CHECKS = String.raw`function Test-R46([string]$Text) {
  $tk = $null; $er = $null
  $a = [System.Management.Automation.Language.Parser]::ParseInput($Text, [ref]$tk, [ref]$er)
  $out = [ordered]@{ g7 = [System.Collections.Generic.List[string]]::new(); g8 = [System.Collections.Generic.List[string]]::new(); g11 = [System.Collections.Generic.List[string]]::new() }
  $banned = @('git', 'gh', 'npm', 'npx')
  $isBanned = { param($s) $b = [System.IO.Path]::GetFileNameWithoutExtension(([string]$s).Replace('\', '/').Split('/')[-1]); return ($banned -contains $b.ToLowerInvariant()) }
  $fnOf = { param($n) $p = $n.Parent; while ($null -ne $p -and $p -isnot [System.Management.Automation.Language.FunctionDefinitionAst]) { $p = $p.Parent }; if ($null -eq $p) { return '(top level)' }; return $p.Name }
  # G7: the table's keys and paths, then every command a code line calls, and every string a code line hands over whole.
  foreach ($as in @($a.FindAll({ param($n) $n -is [System.Management.Automation.Language.AssignmentStatementAst] -and $n.Left.Extent.Text -match '^\$(script:)?Programs$' }, $true))) {
    foreach ($h in @($as.FindAll({ param($n) $n -is [System.Management.Automation.Language.HashtableAst] }, $true))) {
      foreach ($kv in $h.KeyValuePairs) { foreach ($x in @($kv.Item1.Extent.Text.Trim("'"), $kv.Item2.Extent.Text.Trim().Trim("'"))) { if (& $isBanned $x) { $out.g7.Add('the program table holds ' + $x) } } }
    }
  }
  foreach ($c in @($a.FindAll({ param($n) $n -is [System.Management.Automation.Language.CommandAst] }, $true))) {
    $name = $c.GetCommandName()
    if ($null -ne $name -and (& $isBanned $name)) { $out.g7.Add('a code line calls ' + $name) }
    foreach ($e in $c.CommandElements) { if ($e -is [System.Management.Automation.Language.StringConstantExpressionAst] -and $e -ne $c.CommandElements[0] -and ($banned -contains ([string]$e.Value).ToLowerInvariant())) { $out.g7.Add('a code line hands ' + $e.Value + ' to ' + $name) } }
  }
  # G8: every use of the run's key path, and the key file's name.
  foreach ($m in @($a.FindAll({ param($n) $n -is [System.Management.Automation.Language.MemberExpressionAst] -and [string]$n.Member.Extent.Text -eq 'Key' -and $n.Expression.Extent.Text -match 'Paths$' }, $true))) {
    $f = & $fnOf $m
    if ($f -ne 'Write-SshConfig') { $out.g8.Add('the key path is used in ' + $f) }
  }
  foreach ($w in @($a.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq 'Write-SshConfig' }, $true))) {
    foreach ($v in @($w.FindAll({ param($n) $n -is [System.Management.Automation.Language.VariableExpressionAst] -and $n.VariablePath.UserPath -eq 'key' }, $true))) {
      $p = $v.Parent
      if ($p -is [System.Management.Automation.Language.AssignmentStatementAst] -and $p.Left -eq $v) { continue }
      if ($p.Extent.Text -notmatch '^\(?\s*''  IdentityFile '' \+ \$key\s*\)?$') { $out.g8.Add('Write-SshConfig uses the key path in ' + $p.Extent.Text) }
    }
  }
  foreach ($s in @($a.FindAll({ param($n) $n -is [System.Management.Automation.Language.StringConstantExpressionAst] -and ([string]$n.Value).Contains('npt_r1') }, $true))) {
    $f = & $fnOf $s
    if ($f -ne 'Get-RunPaths') { $out.g8.Add('the key file is named in ' + $f) }
  }
  # G11: by command name and by type member, and in the code's own tokens (comments aside).
  foreach ($c in @($a.FindAll({ param($n) $n -is [System.Management.Automation.Language.CommandAst] }, $true))) {
    $name = [string]$c.GetCommandName()
    if (@('invoke-expression', 'iex', 'microsoft.powershell.utility\invoke-expression') -contains $name.ToLowerInvariant()) { $out.g11.Add('a call of ' + $name) }
  }
  foreach ($m in @($a.FindAll({ param($n) $n -is [System.Management.Automation.Language.InvokeMemberExpressionAst] -and $n.Static -and [string]$n.Member.Extent.Text -eq 'Create' -and $n.Expression.Extent.Text -match '^\[(System\.Management\.Automation\.)?scriptblock\]$' }, $true))) { $out.g11.Add('a call of ' + $m.Extent.Text) }
  foreach ($t in $tk) { if ($t.Kind -ne 'Comment' -and $t.Text -match '(?i)^(Invoke-Expression|iex)$') { $out.g11.Add('a token ' + $t.Text) } }
  return $out
}
`;
test("R46 (P12): G7, the program table holds none of git, gh, npm, npx and no code line calls one of them by name; G8, the key's path is used only in Write-SshConfig's IdentityFile line, with no read of the key file; G11, no Invoke-Expression, iex or [scriptblock]::Create anywhere; each check catches its mutation", () => {
  const ps1 = readFileSync(PS1, "utf8");
  // The script-level clock (U5's replay defines a stand-in of the same name inside Invoke-ReplayWalks).
  const CLOCK = "function Get-RunClock {\n  return [System.DateTime]::UtcNow\n}";
  const at = (anchor, line) => { assert.equal(ps1.split(anchor).length, 2, `the mutation's anchor, once: ${anchor}`); return ps1.replace(anchor, `${anchor}\n${line}`); };
  const muts = {
    "G7: git in the table": ps1.replace("  'ping' = 'C:\\Windows\\System32\\PING.EXE'", "  'ping' = 'C:\\Windows\\System32\\PING.EXE'\n  'git' = 'C:\\Program Files\\Git\\cmd\\git.exe'"),
    "G7: npm install on a code line": at(CLOCK, "  npm install"),
    "G7: gh by its full path": at(CLOCK, "  & 'C:\\Program Files\\GitHub CLI\\gh.exe' auth status"),
    "G8: the key file read": at(CLOCK, "  $k = [System.IO.File]::ReadAllText($script:Paths.Key)"),
    "G8: the key path in another line of Write-SshConfig": ps1.replace("$common = @('  User npt',", "$common = @(('  CertificateFile ' + $key), '  User npt',"),
    "G11: Invoke-Expression": at(CLOCK, "  Invoke-Expression 'Get-Date'"),
    "G11: iex": at(CLOCK, "  iex 'Get-Date'"),
    "G11: [scriptblock]::Create": at(CLOCK, "  $b = [scriptblock]::Create('Get-Date')"),
  };
  for (const [k, v] of Object.entries(muts)) assert.notEqual(v, ps1, `${k}: the mutation applies`);
  const got = runPwsh(`${R46_CHECKS}
$o = [ordered]@{ file = (Test-R46 -Text ([System.IO.File]::ReadAllText($Ps1))) }
foreach ($p in $In.muts.PSObject.Properties) { $o[$p.Name] = Test-R46 -Text ([string]$p.Value) }
Out-Result $o`, { muts });
  assert.deepEqual(got.file, { g7: [], g8: [], g11: [] }, "r1-run.ps1 passes G7, G8 and G11");
  for (const k of Object.keys(muts)) {
    const g = k.split(":")[0].toLowerCase();
    assert.ok(got[k][g].length > 0, `${k}: caught by ${g.toUpperCase()}`);
  }
});
