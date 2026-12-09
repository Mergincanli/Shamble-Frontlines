// U5's proof by execution (run-script-plan.md, "U5: preflight, the replay walk and the SAMPLE", and "Ruling: U5's five
// points", R50-R54): pwsh 7.7 runs r1-run.ps1's preflight, the real Invoke-PreflightMode with its steps, over fake
// laptops. What is replaced, by name, after loading the .ps1's functions from their AST (tests/pwsh.mjs):
// Get-PreflightHost (PF1's host: 7.7 is not 5.1), Get-ProgramSignature, Get-FirewallFindings, Request-StayAwake
// (Windows only), Get-VmsPath (his profile) and Get-RunClock. Invoke-Native is NOT replaced: the program table points
// ssh, curl and whoami at fake programs written here (node scripts in their programs' forms: ssh -V's version and
// -G's refusal on stderr, -G's resolved lines from the -F file), and node at this test's own node, so the one wrapper's
// real form under 'Stop' runs (U3's hand-back: stderr not captured, the status read). What a 7.7 run shows is logic;
// 5.1's native stderr and argument passing are his preflight's to show (PF8, PF9), and this container has no ssh.
// Set 1 builds PF1 to PF11 and PF13; its walks run those steps (PF12 and PF14 are sets 2 and 3).
import assert from "node:assert/strict";
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { PS1, runPwsh } from "./pwsh.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const BASE = resolve(HERE, "..");
const DATA = JSON.parse(readFileSync(join(BASE, "data", "commands.json"), "utf8"));
const PRE = DATA.preflight;
const RUN = DATA.run;
const SET1 = ["PF1", "PF2", "PF3", "PF4", "PF5", "PF6", "PF7", "PF8", "PF9", "PF10", "PF11", "PF13"];
// Set 2 adds PF12, the replay walk (82 walks, about 13 s each time in 7.7): only the walks about it run it.
const SET2 = ["PF1", "PF2", "PF3", "PF4", "PF5", "PF6", "PF7", "PF8", "PF9", "PF10", "PF11", "PF12", "PF13"];
const REPLAY = JSON.parse(readFileSync(join(BASE, "data", "replay.json"), "utf8"));
const RS = PRE.pf9.values["<RS>"];
const LG = PRE.pf9.values["<LG>"];
const text = (id, fill = {}) => Object.entries(fill).reduce((t, [k, v]) => t.split(k).join(v), PRE.steps[id].text);
const name = (id) => PRE.steps[id].name;
const passed = (id) => `${id} passed: ${name(id)}.`;
const failed = (id) => `${id} failed: ${name(id)}.`;
const notRun = (id, because) => PRE.not_run.replace("<PF id>, because <PF id>", `${id}, because ${because}`);
const closingFailed = (n, path) => PRE.closing.failed.replace("<n>", String(n)).replace("<path>", path);

// ---- the fake programs (node scripts; NPT_FAKE, set by the harness per walk, says how each behaves) ----------------
const FAKES = (() => {
  const dir = mkdtempSync(join(tmpdir(), "npt-pf-fakes-"));
  const head = `#!${process.execPath}\nconst f = JSON.parse(process.env.NPT_FAKE || "{}");\nconst a = process.argv.slice(2);\n`;
  const progs = {
    // ssh: -V prints its version on stderr; -G npt-check with an option ssh refuses prints its refusal on stderr
    // (or, as a fault, on stdout) and exits 255; -G <host> prints the -F file's Host block resolved, as OpenSSH's
    // dump does (lower-case keys, yes as true for stricthostkeychecking, quotes gone), with the walk's edits.
    ssh: `${head}const fs = require("fs");
if (a.includes("-V")) { process.stderr.write("OpenSSH_for_Windows_9.5p1, LibreSSL 3.8.2\\n"); process.exit(f.sshV ?? 0); }
const host = a[a.length - 1];
if (a.includes("-G") && host === "npt-check") {
  const m = "command-line line 0: Bad configuration option: nosuchoption\\n";
  if (f.msgOut) process.stdout.write(m); else process.stderr.write(m);
  process.exit(f.gCheck ?? 255);
}
if (a.includes("-G")) {
  if (f.gExit && f.gExit[host] !== undefined) process.exit(f.gExit[host]);
  const cfg = fs.readFileSync(a[a.indexOf("-F") + 1], "utf8").split("\\n");
  const out = []; let on = false;
  for (const l of cfg) {
    const m = l.trim().match(/^(\\S+)\\s+(.*)$/); if (!m) continue;
    if (m[1] === "Host") { on = m[2] === host; continue; }
    if (!on) continue;
    let [k, v] = [m[1].toLowerCase(), m[2].replace(/^"|"$/g, "")];
    if (k === "stricthostkeychecking" && v === "yes") v = "true";
    out.push([k, v]);
  }
  out.push(["port", "22"], ["addressfamily", "any"]);
  const ed = (f.gEdit && f.gEdit[host]) || {};
  for (const [k, v] of out) { if (k in ed) { if (ed[k] !== null) for (const x of [].concat(ed[k])) console.log(k + " " + x); } else console.log(k + " " + v); }
  for (const [k, v] of Object.entries(ed)) if (v !== null && !out.some(([x]) => x === k)) for (const y of [].concat(v)) console.log(k + " " + y);
  process.exit(0);
}
process.exit(2);
`,
    curl: `${head}for (const l of (f.curl && f.curl.lines) || []) console.log(l); process.exit((f.curl && f.curl.status) ?? 0);\n`,
    whoami: `${head}for (const l of (f.whoami && f.whoami.lines) || []) console.log(l); process.exit((f.whoami && f.whoami.status) ?? 0);\n`,
    // A node that changes what it receives (PF9's fault: an argument that reaches the program changed).
    "node-changes": `${head}const x = a.slice(2); if (x.length && x[0].includes("'")) x[0] = x[0].replace("'", ""); console.log(JSON.stringify(x));\n`,
    // A node that receives the command twice (one argument more: only the count tells it from the right one).
    "node-doubles": `${head}const x = a.slice(2); console.log(JSON.stringify(x.length ? [x[0], x[0]] : x));\n`,
    // A node that splits an argument in two (PF9's fault: one command reaching it as two arguments).
    "node-splits": `${head}const x = a.slice(2); console.log(JSON.stringify(x.length ? x[0].split(" ") : x));\n`,
  };
  // The other programs of N1's list, each at a path of its own (PF4's stand-in names a program by its path).
  for (const k of ["scp", "ssh-keyscan", "ssh-keygen", "ping"]) progs[k] = progs.ssh;
  const out = {};
  for (const [k, src] of Object.entries(progs)) { out[k] = join(dir, k); writeFileSync(out[k], src); chmodSync(out[k], 0o755); }
  return out;
})();

const CURL_OK = { lines: [JSON.stringify({ Status: 0, Answer: [{ name: "rs.nt.shamblefrontlines.com.", type: 1, TTL: 300, data: RS }] })] };
const WHOAMI_OK = { lines: ["GROUP INFORMATION", "Mandatory Label\\Medium Mandatory Level Label S-1-16-8192"] };
/** A laptop as preflight expects it: 5.1, not elevated, every program signed, the frozen files as pinned, no firewall
 * finding, vms.txt with the two kept addresses, the environment as built, kept awake, ssh and curl as they answer. */
function laptop() {
  return { host: { Edition: "Desktop", Major: 5, Minor: 1 }, signatures: {}, firewall: [], awake: 1, vms: `# the two kept addresses\n${LG}\n${RS}\n`, env: {}, node: process.execPath,
    fake: { whoami: WHOAMI_OK, curl: CURL_OK }, steps: SET1, start: "2026-12-09T10:00:00Z" };
}
const walk = (name, f = () => {}) => { const s = laptop(); f(s); return { name, ...s }; };

// ---- running them ------------------------------------------------------------------------------------------------------
const HARNESS = String.raw`function Get-PreflightHost { return [pscustomobject]@{ Edition = [string]$script:Sc.host.Edition; Major = [int]$script:Sc.host.Major; Minor = [int]$script:Sc.host.Minor } }
function Get-ProgramSignature { param([string]$Path)
  $name = [System.IO.Path]::GetFileName($Path.Replace('\', '/'))
  foreach ($k in $script:Programs.Keys) { if ($script:Programs[$k] -ceq $Path) { $name = $script:Names[$k] } }
  $o = $script:Sc.signatures.PSObject.Properties[$name]
  if ($null -ne $o) { return [pscustomobject]@{ Status = [string]$o.Value.Status; Subject = [string]$o.Value.Subject } }
  $subject = 'CN=Microsoft Windows, O=Microsoft Corporation, L=Redmond, S=Washington, C=US'
  if ($name -eq 'node.exe') { $subject = 'CN=OpenJS Foundation, O=OpenJS Foundation, L=San Francisco, S=California, C=US' }
  return [pscustomobject]@{ Status = 'Valid'; Subject = $subject }
}
function Get-FirewallFindings { return @($script:Sc.firewall) }
function Request-StayAwake { return [uint32]$script:Sc.awake }
function Get-VmsPath { return $script:VmsPath }
function Get-RunClock { return $script:Now }
$script:Names = @{ ssh = 'ssh.exe'; scp = 'scp.exe'; 'ssh-keyscan' = 'ssh-keyscan.exe'; 'ssh-keygen' = 'ssh-keygen.exe'; curl = 'curl.exe'; node = 'node.exe'; whoami = 'whoami.exe'; ping = 'PING.EXE' }
$results = [System.Collections.Generic.List[object]]::new()
foreach ($sc in @($In.walks)) {
  $script:Sc = $sc
  $script:PreflightPrinted = [System.Collections.Generic.List[string]]::new()
  $script:Printed = [System.Collections.Generic.List[string]]::new()
  $script:ConsoleOnly = [System.Collections.Generic.List[string]]::new()
  $script:Now = [System.DateTime]::Parse($sc.start, [System.Globalization.CultureInfo]::InvariantCulture, [System.Globalization.DateTimeStyles]::AdjustToUniversal)
  $script:ScriptPath = [System.IO.Path]::Combine($sc.clone, 'spikes', 'netcode-proof-run', 'r1-run.ps1')
  $script:VmsPath = $sc.vmsPath
  $script:Programs = [ordered]@{ ssh = $In.fakes.ssh; scp = $In.fakes.scp; 'ssh-keyscan' = $In.fakes.'ssh-keyscan'; 'ssh-keygen' = $In.fakes.'ssh-keygen'; curl = $In.fakes.curl; node = $sc.node; whoami = $In.fakes.whoami; ping = $In.fakes.ping }
  if ($null -ne $sc.PSObject.Properties['noSsh']) { $script:Programs['ssh'] = [System.IO.Path]::Combine($sc.clone, 'no-such-ssh') }
  # The steps this walk runs: preflight.embed's order, cut to the walk's list (set 1 builds PF1-PF11 and PF13).
  $pre = $PreflightJson | ConvertFrom-Json
  $pre.order = @($sc.steps)
  $script:PreflightJson = ConvertTo-Json -InputObject $pre -Depth 20 -Compress
  if ($null -ne $sc.PSObject.Properties['commandEdit']) { $script:Commands[[string]$sc.commandEdit.key] = [string]$sc.commandEdit.command }
  # A walk about one part of PF12 may cut the transcript to the replay walks it names (the mutation runs).
  $script:ReplayJson = $In.replay
  if ($null -ne $sc.PSObject.Properties['replayOnly']) {
    $tr = $In.replay | ConvertFrom-Json
    $tr.walks = @($tr.walks | Where-Object { @($sc.replayOnly) -contains $_.name })
    $script:ReplayJson = ConvertTo-Json -InputObject $tr -Depth 40 -Compress
  }
  $env:PATH = $RunPath
  foreach ($n in 'NODE_OPTIONS', 'HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY') { Remove-Item -LiteralPath ('Env:\' + $n) -ErrorAction SilentlyContinue }
  foreach ($e in $sc.env.PSObject.Properties) { [System.Environment]::SetEnvironmentVariable($e.Name, [string]$e.Value) }
  $env:NPT_FAKE = ConvertTo-Json -InputObject $sc.fake -Depth 20 -Compress
  $held = $null
  if ($null -ne $sc.PSObject.Properties['lockHeld']) { $held = [System.IO.FileStream]::new([System.IO.Path]::Combine($sc.clone, '.gate', 'npt-run.lock'), [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None) }
  $script:PreflightState = $null
  $script:PreflightLock = $null
  $lockedDuring = $false
  $code = Invoke-PreflightMode
  if ($null -ne $script:PreflightLock) {
    try { $probe = [System.IO.FileStream]::new([System.IO.Path]::Combine($sc.clone, '.gate', 'npt-run.lock'), [System.IO.FileMode]::Open, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None); $probe.Dispose() } catch { $lockedDuring = $true }
    $script:PreflightLock.Dispose()
  }
  if ($null -ne $held) { $held.Dispose() }
  foreach ($e in $sc.env.PSObject.Properties) { [System.Environment]::SetEnvironmentVariable($e.Name, $null) }
  if ($null -ne $sc.PSObject.Properties['commandEdit']) { $script:Commands[[string]$sc.commandEdit.key] = [string]$sc.commandEdit.was }
  $files = @()
  $gate = [System.IO.Path]::Combine($sc.clone, '.gate')
  foreach ($f in [System.IO.Directory]::GetFiles($gate, '*', [System.IO.SearchOption]::AllDirectories)) { $rel = $f.Substring($gate.Length + 1).Replace('\', '/'); if (-not $rel.StartsWith('npt-run/')) { $files += $rel } }
  $st = $script:PreflightState
  $verdicts = [ordered]@{}; $failures = $null; $folder = $null; $startId = $null; $replay = @(); $screen = $null; $starts = @()
  if ($null -ne $st) {
    foreach ($k in $st.Verdicts.Keys) { $verdicts[$k] = $st.Verdicts[$k] }; $failures = $st.Failures; $folder = $st.Folder.Substring($gate.Length + 1).Replace('\', '/'); $startId = $st.StartId
    $replay = @($st.Replay | ForEach-Object { [ordered]@{ name = $_.Name; code = $_.Code; row = $_.Row; why = @($_.Why); last = @($_.Printed)[-1]; raw = @($_.Raw) } })
    $starts = @()
    $wd = [System.IO.Path]::Combine($st.Folder, 'walks')
    if ([System.IO.Directory]::Exists($wd)) { foreach ($jf in [System.IO.Directory]::GetFiles($wd, 'npt-run-journal-*.txt', [System.IO.SearchOption]::AllDirectories)) { foreach ($l in [System.IO.File]::ReadAllLines($jf)) { $f5 = $l.Split([char]9); if ($f5.Count -eq 5 -and $f5[2] -eq 'start') { $starts += ($f5[1] + ' ' + $f5[3]) } } } }
    $sf = [System.IO.Path]::Combine($st.Folder, 'replay-screen.txt')
    if ([System.IO.File]::Exists($sf)) { $screen = [System.IO.File]::ReadAllText($sf) }
  }
  $results.Add([ordered]@{ name = $sc.name; code = $code; printed = @($script:PreflightPrinted); runPrinted = @($script:Printed); console = @($script:ConsoleOnly); verdicts = $verdicts; failures = $failures; folder = $folder; startId = $startId; files = @($files); lockedDuring = $lockedDuring; replay = $replay; screen = $screen; starts = @($starts); pid = $PID; tzMinutes = [System.TimeZoneInfo]::Local.GetUtcOffset([System.DateTime]::UtcNow).TotalMinutes; envAfter = [ordered]@{ path = $env:PATH; node = $env:NODE_OPTIONS } })
}
Out-Result @($results)`;

/** The .ps1's own replay.embed (a mutated copy's, when the walks run one): the body of its $ReplayJson here-string. */
function readReplay(ps1) {
  const ls = readFileSync(ps1, "utf8").split("\n");
  const at = ls.indexOf("$ReplayJson = @'");
  assert.ok(at > 0 && ls[at + 2] === "'@", "the .ps1's $ReplayJson here-string");
  return ls[at + 1];
}
/** Runs walks in pwsh 7.7: each in a clone of its own with the frozen tree copied in (one edited if the walk says). */
function runWalks(walks, ps1 = PS1, tz = "UTC") {
  const dir = mkdtempSync(join(tmpdir(), "npt-pf-walks-"));
  try {
    const ready = walks.map((w, i) => {
      const clone = join(dir, `w${i}`, "clone");
      mkdirSync(join(clone, ".gate"), { recursive: true });
      for (const f of w.noFrozen ? [] : RUN.frozen) {
        const to = join(clone, ".gate", "npt-run", ...f.path.split("\\"));
        mkdirSync(dirname(to), { recursive: true });
        cpSync(join(BASE, "..", "..", ...f.path.split("\\")), to);
        if (w.frozenEdit === f.name) writeFileSync(to, `${readFileSync(to, "utf8")}# changed\n`);
      }
      const vmsPath = join(dir, `w${i}`, "vms.txt");
      if (w.vms !== null) writeFileSync(vmsPath, w.vms);
      return { ...w, clone, vmsPath };
    });
    const got = runPwsh(HARNESS, { walks: ready, fakes: FAKES, replay: readReplay(ps1) }, { ps1, tz });
    assert.equal(got.length, walks.length);
    return Object.fromEntries(got.map((g, i) => [walks[i].name, { ...g, clonePath: ready[i].clone }]));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// ---- set 1's walks: PF1 to PF11 and PF13 -------------------------------------------------------------------------------
const SIG_OTHER = { Status: "Valid", Subject: "CN=Someone, O=Someone Else, C=US" };
const WALKS1 = [
  walk("as expected"),
  // the steps that stop at once (R54)
  walk("PF1: PowerShell 7", (s) => { s.host = { Edition: "Core", Major: 7, Minor: 4 }; }),
  walk("PF2: elevated", (s) => { s.fake.whoami = { lines: ["Mandatory Label\\High Mandatory Level Label S-1-16-12288"] }; }),
  walk("PF3: a frozen file differs", (s) => { s.frozenEdit = "lg.yaml"; }),
  walk("PF4: two programs not signed as expected", (s) => { s.signatures = { "node.exe": { Status: "NotSigned", Subject: "" }, "PING.EXE": SIG_OTHER }; }),
  // HTTPS_PROXY, not NODE_OPTIONS: this test's fake programs are node scripts, and NODE_OPTIONS would break them first.
  walk("PF7: HTTPS_PROXY set", (s) => { s.env = { HTTPS_PROXY: "http://proxy.example:8080" }; }),
  // the steps that list their failure and go on
  walk("PF5: vms.txt missing (PF13 not run)", (s) => { s.vms = null; }),
  walk("PF5: vms.txt with a private address", (s) => { s.vms = `${RS}\n10.0.0.5\n`; }),
  walk("PF6: two firewall findings", (s) => { s.firewall = ["the Public profile does not block inbound", "an inbound allow rule for C:\\Program Files\\nodejs\\node.exe"]; }),
  walk("PF8: ssh -V exits 1", (s) => { s.fake.sshV = 1; }),
  walk("PF8: the failing call exits 1", (s) => { s.fake.gCheck = 1; }),
  walk("PF8: ssh's message among the returned lines", (s) => { s.fake.msgOut = true; }),
  // A wrapper call that throws (no ssh program at its path): PF8's own text. Its walk stops after PF8, since PF10's
  // ssh -G would throw too, an error PF10 does not handle.
  walk("PF8: a terminating error (no ssh program)", (s) => { s.noSsh = true; s.steps = SET1.slice(0, SET1.indexOf("PF8") + 1); }),
  walk("PF9: a command reaches node changed", (s) => { s.node = FAKES["node-changes"]; }),
  walk("PF9: a command reaches node as two arguments", (s) => { s.node = FAKES["node-splits"]; }),
  walk("PF9: every command reaches node with one argument more", (s) => { s.node = FAKES["node-doubles"]; }),
  walk("PF9: a command holding a double quote (N30)", (s) => { s.commandEdit = { key: "run 3 #1", command: 'cat "/etc/npt/role"', was: DATA.commands["run 3 #1"].command }; }),
  walk("PF10: forwardagent yes on npt-rs", (s) => { s.fake.gEdit = { "npt-rs": { forwardagent: "yes" } }; }),
  walk("PF10: npt-lg's proxyjump missing", (s) => { s.fake.gEdit = { "npt-lg": { proxyjump: null } }; }),
  walk("PF10: the known-hosts file another one", (s) => { s.fake.gEdit = { "npt-rs": { userknownhostsfile: "C:/Users/someone/.ssh/known_hosts" } }; }),
  walk("PF10: a key twice", (s) => { s.fake.gEdit = { "npt-lg": { connecttimeout: ["10", "30"] } }; }),
  walk("PF10: R48's keepalive missing", (s) => { s.fake.gEdit = { "npt-rs": { serveralivecountmax: null } }; }),
  walk("PF10: ssh -G exits 255", (s) => { s.fake.gExit = { "npt-lg": 255 }; }),
  walk("PF11: not kept awake", (s) => { s.awake = 0; }),
  walk("PF13: rs.nt points elsewhere", (s) => { s.fake.curl = { lines: [JSON.stringify({ Status: 0, Answer: [{ type: 1, data: "203.0.113.9" }] })] }; }),
  walk("PF13: the DoH read fails", (s) => { s.fake.curl = { status: 22, lines: [] }; }),
  walk("PF13: two A records", (s) => { s.fake.curl = { lines: [JSON.stringify({ Status: 0, Answer: [{ type: 1, data: RS }, { type: 1, data: LG }] })] }; }),
  // R52: errors no step handles
  walk("R52: whoami unread", (s) => { s.fake.whoami = { status: 1, lines: [] }; }),
  walk("R52: N14's lock held", (s) => { s.lockHeld = true; }),
  walk("R52: the frozen tree missing", (s) => { s.noFrozen = true; }),
];
let R1;
const results1 = () => (R1 ??= runWalks(WALKS1));

/** A walk's end: its code and lines; the last line is R54's, and no x-unexpected text ever prints. */
function ends(name, code) {
  const r = results1()[name];
  assert.ok(r, `a walk named ${name}`);
  assert.equal(r.code, code, `${name}: exit ${code}\n${r.printed.join("\n")}\n${r.console.join("\n")}`);
  assert.ok(!r.printed.includes(RUN.script_texts["x-unexpected"].text) && !r.runPrinted.includes(RUN.script_texts["x-unexpected"].text), `${name}: x-unexpected never prints in preflight (R52)`);
  return r;
}
/** The SAMPLE's path R54's lines name: in this start's folder, as the script prints it (the clone's own path). */
const samplePath = (r) => `${r.clonePath}/.gate/${r.folder}/npt-r1-SAMPLE.zip`;

test("preflight PF1-PF11 and PF13 as expected (set 1): every step prints its verdict line in order, none fails, and the last line is R54's failure line only because PF12 and PF14 are not built yet", () => {
  const r = ends("as expected", 1);
  const lines = r.printed;
  const want = [];
  for (const id of SET1) {
    if (id === "PF7") want.push(`PATH=C:\\Windows\\System32;C:\\Windows\\System32\\OpenSSH;C:\\Program Files\\nodejs`);
    want.push(passed(id));
  }
  assert.deepEqual(lines.slice(0, -1), want);
  assert.deepEqual(r.verdicts, Object.fromEntries(SET1.map((id) => [id, "passed"])));
  assert.equal(r.failures, 0);
  assert.equal(lines.at(-1), closingFailed(0, samplePath(r)), "set 1: no SAMPLE yet, so R54's first line cannot print");
  assert.match(r.folder, /^npt-replay\/s20261209T100000Z-\d+$/, "R51: this start's folder, .gate\\npt-replay\\<start id>");
  assert.deepEqual(r.console, [], "nothing on the console only");
});

test("R54: PF1, PF2, PF3, PF4 and PF7 each stop preflight at once with their text (each failing item named), no later step runs, and the last line counts the one failure", () => {
  const cases = [
    ["PF1: PowerShell 7", "PF1", [text("PF1")]],
    ["PF2: elevated", "PF2", [text("PF2")]],
    ["PF3: a frozen file differs", "PF3", [text("PF3", { "<file>": "lg.yaml" })]],
    ["PF4: two programs not signed as expected", "PF4", [text("PF4", { "<program>": "node.exe" }), text("PF4", { "<program>": "PING.EXE" })]],
    ["PF7: HTTPS_PROXY set", "PF7", [text("PF7")]],
  ];
  for (const [w, id, texts] of cases) {
    const r = ends(w, 1);
    const at = SET1.indexOf(id);
    const before = SET1.slice(0, at).flatMap((x) => (x === "PF7" ? [`PATH=${r.printed.find((l) => l.startsWith("PATH="))?.slice(5)}`, passed(x)] : [passed(x)]));
    const own = id === "PF7" ? [r.printed.find((l) => l.startsWith("PATH="))] : [];
    assert.deepEqual(r.printed, [...before, ...own, failed(id), ...texts, closingFailed(1, samplePath(r))], w);
    assert.deepEqual(Object.keys(r.verdicts), SET1.slice(0, at + 1), `${w}: no step after ${id}`);
    assert.equal(r.verdicts[id], "failed");
    assert.equal(r.failures, 1);
  }
  // A step before the folder opens leaves nothing behind: no lock file, no folder (a failure costs nothing).
  for (const w of ["PF1: PowerShell 7", "PF2: elevated", "PF3: a frozen file differs", "PF4: two programs not signed as expected", "PF7: HTTPS_PROXY set"]) assert.deepEqual(results1()[w].files, [], `${w}: nothing written`);
});

test("R54: every other step runs and each failure prints its text after its id; a step whose input an earlier failure took away prints 'Not run' and counts; the last line counts the failed steps", () => {
  const listed = (w, id, texts, n = 1, extra = {}) => {
    const r = ends(w, 1);
    const i = r.printed.indexOf(failed(id));
    assert.ok(i >= 0, `${w}: ${id}'s failed line\n${r.printed.join("\n")}`);
    assert.deepEqual(r.printed.slice(i + 1, i + 1 + texts.length), texts, `${w}: ${id}'s texts`);
    const steps = WALKS1.find((x) => x.name === w).steps;
    assert.deepEqual(Object.keys(r.verdicts), steps, `${w}: every step ran or was named`);
    for (const [k, v] of Object.entries({ ...Object.fromEntries(steps.map((x) => [x, "passed"])), [id]: "failed", ...extra })) assert.equal(r.verdicts[k], v, `${w}: ${k}`);
    assert.equal(r.failures, n, w);
    assert.equal(r.printed.at(-1), closingFailed(n, samplePath(r)), w);
    return r;
  };
  const r5 = listed("PF5: vms.txt missing (PF13 not run)", "PF5", [text("PF5")], 2, { PF13: "not run" });
  assert.ok(r5.printed.includes(notRun("PF13", "PF5")), "PF13 is not run: its input (vms.txt's addresses) is PF5's");
  assert.ok(!r5.printed.includes(passed("PF13")) && !r5.printed.includes(failed("PF13")));
  listed("PF5: vms.txt with a private address", "PF5", [text("PF5")], 2, { PF13: "not run" });
  listed("PF6: two firewall findings", "PF6", [text("PF6", { "<rule>": "the Public profile does not block inbound" }), text("PF6", { "<rule>": "an inbound allow rule for C:\\Program Files\\nodejs\\node.exe" })]);
  for (const w of ["PF8: ssh -V exits 1", "PF8: the failing call exits 1", "PF8: ssh's message among the returned lines", "PF8: a terminating error (no ssh program)"]) {
    const r = listed(w, "PF8", [text("PF8")]);
    assert.deepEqual(r.console, [], `${w}: PF8's own text, never R52's`);
  }
  // PF9: every key once on node's echo; a changed argument, a split one and a double quote each name their command.
  const quoted = Object.entries(DATA.commands).filter(([, e]) => (e.side === "RS" || e.side === "LG") && e.command.includes("'")).map(([k]) => k);
  const r9 = listed("PF9: a command reaches node changed", "PF9", quoted.map((k) => text("PF9", { "<command>": k })));
  assert.ok(quoted.length >= 8, `commands holding a single quote: ${quoted.length}`);
  const spaced = Object.entries(DATA.commands).filter(([, e]) => (e.side === "RS" || e.side === "LG") && e.command.includes(" ")).map(([k]) => k);
  listed("PF9: a command reaches node as two arguments", "PF9", spaced.map((k) => text("PF9", { "<command>": k })));
  listed("PF9: every command reaches node with one argument more", "PF9", Object.entries(DATA.commands).filter(([, e]) => e.side === "RS" || e.side === "LG").map(([k]) => text("PF9", { "<command>": k })));
  listed("PF9: a command holding a double quote (N30)", "PF9", [text("PF9", { "<command>": "run 3 #1" })]);
  assert.ok(r9.printed.length > 0);
  listed("PF10: forwardagent yes on npt-rs", "PF10", [text("PF10", { "<key>": "npt-rs forwardagent" })]);
  listed("PF10: npt-lg's proxyjump missing", "PF10", [text("PF10", { "<key>": "npt-lg proxyjump" })]);
  listed("PF10: the known-hosts file another one", "PF10", [text("PF10", { "<key>": "npt-rs userknownhostsfile" })]);
  listed("PF10: a key twice", "PF10", [text("PF10", { "<key>": "npt-lg connecttimeout" })]);
  listed("PF10: R48's keepalive missing", "PF10", [text("PF10", { "<key>": "npt-rs serveralivecountmax" })]);
  listed("PF10: ssh -G exits 255", "PF10", [text("PF10", { "<key>": "npt-lg, ssh -G exited 255" })]);
  listed("PF11: not kept awake", "PF11", [text("PF11")]);
  for (const w of ["PF13: rs.nt points elsewhere", "PF13: the DoH read fails", "PF13: two A records"]) listed(w, "PF13", [text("PF13")]);
});

test("R52: an error no step handles prints x-preflight-unexpected and the last step the screen names (PF2's unread whoami, N14's lock held at PF8, the frozen tree missing at PF3), the error's first line on his console only; x-unexpected never prints", () => {
  const cases = [["R52: whoami unread", "PF2", "whoami could not read this window's groups."], ["R52: N14's lock held", "PF8", "N14's lock is held: another start of the script is running."],
    ["R52: the frozen tree missing", "PF3", "The frozen tree .gate\\npt-run is not in the clone two folders above the script."]];
  for (const [w, step, first] of cases) {
    const r = ends(w, 2);
    assert.deepEqual(r.printed.slice(-2), [PRE.unexpected.text, PRE.unexpected.last.replace("PF<n>", step)], w);
    assert.deepEqual(r.console, [first], `${w}: the error's first line, on the console only`);
    assert.ok(!r.printed.includes(first), `${w}: never among the screen's recorded lines`);
    assert.ok(!r.printed.some((l) => l.startsWith("Preflight found ") || l.startsWith("Preflight passed.")), `${w}: R52's lines end it`);
    assert.equal(r.printed.at(-3), SET1.indexOf(step) > 0 ? passed(SET1[SET1.indexOf(step) - 1]) : undefined, `${w}: the step before ran`);
  }
  // The lock another start holds: nothing of this start is written (its folder comes after the lock).
  assert.deepEqual(results1()["R52: N14's lock held"].files, ["npt-run.lock"], "only the other start's lock file");
});

test("R51: preflight writes only N14's lock and this start's own new folder .gate\\npt-replay\\<start id>\\ (PF8's empty file, PF10's config); it holds the lock while it runs; no pair journal, .gate\\npt-results-raw or .gate\\npt-run-ssh", () => {
  const r = ends("as expected", 1);
  assert.deepEqual([...r.files].sort(), ["npt-run.lock", `${r.folder}/ssh_config`, `${r.folder}/${PRE.pf8.file}`].sort());
  assert.equal(r.lockedDuring, true, "the lock is held until preflight ends");
  for (const x of Object.values(results1())) {
    for (const f of x.files) assert.ok(f === "npt-run.lock" || f.startsWith(`${PRE.folder}/`), `${x.name}: ${f} is preflight's`);
    assert.ok(!x.files.some((f) => /^npt-run-journal|^npt-results-raw\/|^npt-run-ssh\//.test(f)), `${x.name}: no run file`);
  }
});

test("PF2 to PF7, PF10, PF11 and PF13 call the same functions as run's rows 0, 1 and 2 (Fable's read: row 0's text says 'not as your preflight left it'), by AST: each step's checks are row 0's own, never copies", () => {
  const got = runPwsh(String.raw`$calls = [ordered]@{}
foreach ($f in $Ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] }, $false)) {
  if ($f.Name -match '^Invoke-PreflightPF\d+$' -or $f.Name -eq 'Invoke-Row0') {
    $calls[$f.Name] = @($f.Body.FindAll({ param($n) $n -is [System.Management.Automation.Language.CommandAst] }, $true) | ForEach-Object { $_.GetCommandName() } | Where-Object { $_ } | Sort-Object -Unique)
  }
}
Out-Result $calls`);
  const want = {
    "Invoke-PreflightPF2": ["Test-RunElevated"], "Invoke-PreflightPF3": ["Get-FileSha256", "Get-FrozenPath", "Get-RunPaths"], "Invoke-PreflightPF4": ["Get-ProgramSignature", "Test-ProgramSigner"],
    "Invoke-PreflightPF5": ["Read-Vms"], "Invoke-PreflightPF6": ["Get-FirewallFindings"], "Invoke-PreflightPF7": ["Test-RunEnvironment"], "Invoke-PreflightPF10": ["Write-SshConfig", "Invoke-Native"],
    "Invoke-PreflightPF11": ["Request-StayAwake"], "Invoke-PreflightPF13": ["Invoke-Row1"], "Invoke-PreflightPF8": ["Invoke-Native", "Write-RunFile"], "Invoke-PreflightPF9": ["Format-RemoteCommand", "Invoke-Native"],
  };
  for (const [f, cs] of Object.entries(want)) for (const c of cs) assert.ok(got[f].includes(c), `${f} calls ${c}: ${got[f].join(", ")}`);
  for (const c of ["Test-RunElevated", "Get-FileSha256", "Get-FrozenPath", "Get-ProgramSignature", "Test-ProgramSigner", "Read-Vms", "Get-FirewallFindings", "Test-RunEnvironment", "Request-StayAwake"]) assert.ok(got["Invoke-Row0"].includes(c), `row 0 calls ${c} too`);
  // No preflight step reads Windows or the clone by a path of its own: no Get-FileHash, Get-AuthenticodeSignature, Get-NetFirewall*, whoami call or SetThreadExecutionState of its own.
  for (const [f, cs] of Object.entries(got)) if (f !== "Invoke-Row0") for (const c of cs) assert.doesNotMatch(c, /Get-FileHash|Get-AuthenticodeSignature|Get-NetFirewall|Get-NetConnectionProfile|Add-Type/, `${f}: ${c} is row 0's to call`);
});

// Mutations: one rule's code changed in a copy of the .ps1; the walks that rule's test reads end otherwise.
const MUTATIONS = [
  { rule: "R54: the steps that stop at once", from: "    if (@($script:Pre.stop_at_once) -ccontains $id) { return }\n", to: "", walk: "PF2: elevated", bites: (r) => Object.keys(r.verdicts).length > 2 },
  { rule: "R54: not run when the input is gone", from: "  if ($Step -ceq 'PF13') { return @('PF5') }\n", to: "", walk: "PF5: vms.txt missing (PF13 not run)", bites: (r) => r.verdicts.PF13 !== "not run" },
  { rule: "R54: the last line counts the failures", from: ".Replace('<n>', [string]$Pf.Failures)", to: ".Replace('<n>', '0')", walk: "PF6: two firewall findings", bites: (r) => r.printed.at(-1) !== closingFailed(1, samplePath(r)) },
  { rule: "R52: the error's first line on his console only", from: "[string]$Record.Exception.Message }\n  Write-ConsoleOnly (", to: "[string]$Record.Exception.Message }\n  Write-PreflightLine (", walk: "R52: whoami unread", bites: (r) => r.console.length === 0 },
  { rule: "R52: the last step named", from: "  $last = ([string]$u.last).Replace('PF<n>', $step)", to: "  $last = ([string]$u.last)", walk: "R52: whoami unread", bites: (r) => r.printed.at(-1) !== "Last step: PF2" },
  { rule: "R53: PF8's terminating error is PF8's text", from: "  } catch {\n    return $text\n  }", to: "  } finally {\n  }", walk: "PF8: a terminating error (no ssh program)", bites: (r) => r.code !== 1 || r.verdicts.PF8 !== "failed" },
  { rule: "R53: ssh's message among the lines fails", from: "  foreach ($l in @($g.Lines)) { if ([string]$l -match 'nosuchoption') { return $text } }\n", to: "", walk: "PF8: ssh's message among the returned lines", bites: (r) => r.verdicts.PF8 === "passed" },
  { rule: "R53: status 255", from: "$g.Status -ne [int]$script:Pre.pf8.status", to: "$g.Status -eq 0", walk: "PF8: the failing call exits 1", bites: (r) => r.verdicts.PF8 === "passed" },
  { rule: "PF9: node receives the text unchanged", from: "[string]$got[0] -cne $cmd", to: "$false", walk: "PF9: a command reaches node changed", bites: (r) => r.verdicts.PF9 === "passed" },
  { rule: "PF9: one argument each", from: "$got.Count -ne 1 -or ", to: "", walk: "PF9: every command reaches node with one argument more", bites: (r) => r.verdicts.PF9 === "passed" },
  { rule: "N30: no double quote", from: "$bad = $cmd.Contains('\"') -or $cmd.Contains('\\')", to: "$bad = $false", walk: "PF9: a command holding a double quote (N30)", bites: (r) => r.verdicts.PF9 === "passed" },
  { rule: "PF10: the known-hosts files are the run's", from: "$norm.InvokeReturnAsIs($vs[0]) -cne $kh", to: "$false", walk: "PF10: the known-hosts file another one", bites: (r) => r.verdicts.PF10 === "passed" },
  { rule: "PF10: each key once", from: "$ok = $vs.Count -eq 1 -and ", to: "$ok = $vs.Count -ge 1 -and ", walk: "PF10: a key twice", bites: (r) => r.verdicts.PF10 === "passed" },
  { rule: "PF13: row 1's stop is PF13's text", from: "if ($null -ne $_.Exception -and $_.Exception.Data.Contains('npt-stop')) { return (Get-PreflightText -Step 'PF13') }", to: "if ($null -ne $_.Exception -and $_.Exception.Data.Contains('npt-stop')) { return }", walk: "PF13: rs.nt points elsewhere", bites: (r) => r.verdicts.PF13 === "passed" },
  { rule: "R51: this start's folder under .gate\\npt-replay", from: "return [System.IO.Path]::Combine($clone, '.gate', [string]$script:Pre.folder, $StartId)", to: "return [System.IO.Path]::Combine($clone, '.gate', 'npt-results-raw', $StartId)", walk: "as expected", bites: (r) => !r.files.every((f) => f === "npt-run.lock" || f.startsWith(`${PRE.folder}/`)) },
  { rule: "R51: N14's lock held while preflight runs", from: "  if (-not (Lock-RunStart -Path $Pf.Paths.Lock)) { throw 'N14''s lock is held: another start of the script is running.' }\n", to: "", walk: "R52: N14's lock held", bites: (r) => r.console[0] !== "N14's lock is held: another start of the script is running." },
];
test("each preflight rule's check bites: a copy of r1-run.ps1 with that rule's code changed ends its walk otherwise (R51-R54, PF8 to PF10, PF13, N30)", () => {
  const dir = mkdtempSync(join(tmpdir(), "npt-pf-mut-"));
  try {
    const src = readFileSync(PS1, "utf8");
    const missed = [];
    MUTATIONS.forEach((m, i) => {
      assert.equal(src.split(m.from).length - 1, 1, `${m.rule}: its code occurs once`);
      const copy = join(dir, `m${i}.ps1`);
      writeFileSync(copy, src.replace(m.from, m.to));
      const w = WALKS1.find((x) => x.name === m.walk);
      const r = runWalks([w], copy)[m.walk];
      if (!m.bites(r)) missed.push(`${m.rule} (${m.walk}): not caught`);
    });
    assert.deepEqual(missed, []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// ---- set 2: the replay walk (PF12) -------------------------------------------------------------------------------------
const NAMES = REPLAY.walks.map((w) => w.name);
const WALKS2 = [
  walk("PF12: as expected", (s) => { s.steps = SET2; }),
];
let R2;
const results2 = () => (R2 ??= runWalks(WALKS2));

test("PF12: every walk of the transcript (82, R50's items) ends as declared; one line stamped REPLAY per walk on his screen, the walks' own lines only in replay-screen.txt, each stamped REPLAY; x-unexpected's text never on his screen (R52); PF13 after it runs on the real wrapper again", () => {
  const r = results2()["PF12: as expected"];
  assert.equal(r.verdicts.PF12, "passed", `${r.printed.filter((l) => l.includes("FAULT") || l.startsWith("The script's own walk")).join("\n")}\n${r.console.join("\n")}`);
  assert.equal(r.failures, 0);
  assert.equal(r.replay.length, NAMES.length);
  assert.deepEqual(r.replay.map((x) => x.name), NAMES);
  for (const x of r.replay) assert.deepEqual(x.why, [], `${x.name}: as declared`);
  const stamped = r.printed.filter((l) => l.startsWith("REPLAY "));
  assert.deepEqual(stamped, NAMES.map((n, i) => `REPLAY ${i + 1}/${NAMES.length} as expected: ${n}`), "one stamped line per walk, in order");
  const at = r.printed.indexOf(passed("PF11"));
  assert.deepEqual(r.printed.slice(at + 1, at + 1 + NAMES.length), stamped, "right after PF11, before PF12's verdict");
  assert.equal(r.printed[at + 1 + NAMES.length], passed("PF12"));
  assert.equal(r.printed.at(-2), passed("PF13"), "PF13 after the replay: the fake curl through the real wrapper (the stand-ins are gone)");
  // R52: x-unexpected's text (its walk, "x: the peers call breaks", reaches it) is in the replay's file, never on screen.
  const xu = RUN.script_texts["x-unexpected"].text;
  assert.ok(!r.printed.includes(xu) && !r.printed.some((l) => l.includes(xu)), "never on his screen");
  const screen = r.screen.replace(/\n$/, "").split("\n");
  assert.ok(screen.length > 500, `replay-screen.txt: ${screen.length} lines`);
  assert.deepEqual(screen.filter((l) => !l.startsWith("REPLAY ")), [], "every line of the replay's screen stamped REPLAY");
  assert.ok(screen.includes(`REPLAY ${xu}`), "the replay reached x-unexpected's text (R50), in its file");
  assert.equal(screen.filter((l) => /^REPLAY walk \d+: /.test(l)).length, NAMES.length, "each walk headed");
  assert.ok(!r.screen.includes("the fake connection broke"), "the error's first line (console only) is in no file");
  assert.deepEqual(r.console, [], "and nothing on preflight's console for a walk that ended as declared");
  assert.deepEqual(r.envAfter, { path: "C:\\Windows\\System32;C:\\Windows\\System32\\OpenSSH;C:\\Program Files\\nodejs", node: null }, "the environment as built after the walks");
});

test("R51 for PF12: every walk's journal, run folder, SSH config and known_hosts are under this start's folder (walks\\w01 to w82); preflight writes nothing else but N14's lock; each walk's journal starts with a `replay` start line (N22)", () => {
  const r = results2()["PF12: as expected"];
  for (const f of r.files) assert.ok(f === "npt-run.lock" || f.startsWith(`${r.folder}/`), `${f} is this start's`);
  const walkDirs = [...new Set(r.files.filter((f) => f.startsWith(`${r.folder}/walks/`)).map((f) => f.split("/")[3]))].sort();
  assert.deepEqual(walkDirs, NAMES.map((_, i) => `w${String(i + 1).padStart(2, "0")}`));
  for (const k of ["npt-run-ssh/config", "npt-results-raw/"]) assert.ok(r.files.some((f) => f.includes(`/clone/.gate/${k}`)), `a walk's ${k}`);
  assert.ok(r.files.some((f) => /\/clone\/\.gate\/npt-run-journal-[0-9a-f]{16}\.txt$/.test(f)), "a walk's pair journal");
  assert.ok(r.files.includes(`${r.folder}/replay-screen.txt`));
  // N22: the start lines this replay wrote (its walks' ids end in this process's id) are all `replay`; the earlier
  // starts a walk's journal holds before it begins keep their own `run`.
  const mine = r.starts.filter((x) => x.split(" ")[0].endsWith(`-${r.pid}`));
  const past2 = REPLAY.walks.filter((w) => !["0", "1", "1a", "2"].includes(w.expect.row)).length;
  assert.equal(mine.length, past2, "one start line for each walk past row 2 (the journal opens there, R30)");
  assert.deepEqual([...new Set(mine.map((x) => x.split(" ")[1]))], ["replay"]);
  assert.ok(r.starts.some((x) => !x.split(" ")[0].endsWith(`-${r.pid}`) && x.endsWith(" run")), "an earlier start's run line, kept");
});

test("PF12 under another time zone (Pacific/Chatham, UTC+13:45 or +12:45): every walk still ends as declared; the ends are compared by their ids, never as whole screens (rows 5 and 13 print local time)", () => {
  const r = runWalks([walk("PF12: as expected, in Chatham", (s) => { s.steps = ["PF1", "PF2", "PF3", "PF4", "PF5", "PF6", "PF7", "PF8", "PF12"]; })], PS1, "Pacific/Chatham")["PF12: as expected, in Chatham"];
  assert.ok(r.tzMinutes >= 765, `the zone took effect: UTC${r.tzMinutes >= 0 ? "+" : ""}${r.tzMinutes} min`);
  assert.equal(r.verdicts.PF12, "passed", r.printed.filter((l) => l.includes("FAULT")).join("\n"));
  for (const x of r.replay) assert.deepEqual(x.why, [], x.name);
});

// PF12's own faults: each a copy of the .ps1 changed in one place, its walks cut to the ones that show it.
const mutant = (from, to) => { const src = readFileSync(PS1, "utf8"); assert.equal(src.split(from).length - 1, 1, `the code occurs once: ${from.slice(0, 50)}`); return src.replace(from, to); };
function runMutant(text, w) {
  const dir = mkdtempSync(join(tmpdir(), "npt-pf12-mut-"));
  try {
    const copy = join(dir, "r1-run.ps1");
    writeFileSync(copy, text);
    return runWalks([w], copy)[w.name];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const pf12Walk = (name, only) => walk(name, (s) => { s.steps = ["PF1", "PF2", "PF3", "PF4", "PF5", "PF6", "PF7", "PF8", "PF12"]; s.replayOnly = only; });

test("PF12 finds a fault: a run whose row 11 changed makes the on-time walk end otherwise, named in PF12's text; a decision table that lost an entry is the decide walk's fault (R53: Test-DecideWalk is PF12's first step, with PF12's text)", () => {
  const r11 = runMutant(mutant("$r.Lines[0] -cne '200') { Stop-RunStep -Row '11'", "$r.Lines[0] -cne '201') { Stop-RunStep -Row '11'"), pf12Walk("row 11 changed", ["on time", "11: no IPv6", "1a: he types n"]));
  assert.equal(r11.verdicts.PF12, "failed");
  assert.deepEqual(r11.replay.map((x) => [x.name, x.why.length > 0]), [["on time", true], ["1a: he types n", false], ["11: no IPv6", false]]);
  assert.deepEqual(r11.replay[0].why, ["exit 1", "ended at row 11", "another last line", "a line it must print is missing"]);
  assert.ok(r11.printed.includes(text("PF12", { "<branch>": "on time (exit 1; ended at row 11; another last line; a line it must print is missing)" })));
  assert.ok(r11.printed.includes("REPLAY 1/3 FAULT: on time (exit 1; ended at row 11; another last line; a line it must print is missing)"));
  assert.equal(r11.printed.at(-1), closingFailed(1, samplePath(r11)));
  // The decide walk: one entry of reads.embed's table given another context, so row 10's B entry is missing.
  const one = '"read":"10r","step":"row 10","answer":"once","context":"B"';
  const dw = runMutant(mutant(one, one.replace('"context":"B"', '"context":"Q"')), pf12Walk("a decide entry lost", ["1: rs.nt points elsewhere"]));
  assert.equal(dw.verdicts.PF12, "failed");
  const faults = dw.printed.filter((l) => l.startsWith(text("PF12", { "<branch>": "the decide walk: " }).split(". Tell me")[0]));
  assert.ok(faults.length >= 1 && faults.every((l) => l.includes("10r row 10 once B")), faults.join("\n"));
});

test("R52 inside the replay: an error no step handles while a walk runs (a stand-in that throws in run's own stop) prints x-preflight-unexpected and 'Last step: PF12, row <id>', the error's first line on his console only; a stand-in that did not take over stops PF12 before any walk", () => {
  const r = runMutant(mutant("    param([AllowEmptyString()][string]$Line)\n    $script:ConsoleOnly.Add($Line)\n  }", "    param([AllowEmptyString()][string]$Line)\n    throw 'a stand-in broke'\n  }"), pf12Walk("a stand-in throws", ["x: the peers call breaks"]));
  assert.equal(r.code, 2);
  assert.deepEqual(r.printed.slice(-2), [PRE.unexpected.text, `Last step: ${PRE.unexpected.last_replay.replace("<id>", "7")}`]);
  assert.deepEqual(r.console, ["a stand-in broke"]);
  assert.ok(!r.printed.includes(RUN.script_texts["x-unexpected"].text));
  const g = runMutant(mutant("  function Get-RunClock { return $script:ReplayNow }", "  function Get-RunClockNot { return $script:ReplayNow }"), pf12Walk("the clock not replaced", ["1: rs.nt points elsewhere"]));
  assert.equal(g.code, 2);
  assert.deepEqual(g.printed.slice(-2), [PRE.unexpected.text, "Last step: PF12"]);
  assert.deepEqual(g.console, ["The replay's stand-ins did not take over; no walk was run."]);
  assert.deepEqual(g.replay, [], "no walk ran");
});

test("PF12's stamps bite: a replay line written without REPLAY, or written to his screen, is caught (N22, R52)", () => {
  const plain = runMutant(mutant("    $script:ReplayLog.Add('REPLAY ' + $Line)", "    $script:ReplayLog.Add($Line)"), pf12Walk("unstamped", ["1: rs.nt points elsewhere"]));
  assert.ok(plain.screen.replace(/\n$/, "").split("\n").some((l) => !l.startsWith("REPLAY ")), "an unstamped line in replay-screen.txt");
  const shown = runMutant(mutant("    $script:ReplayLog.Add('REPLAY ' + $Line)", "    $script:ReplayLog.Add('REPLAY ' + $Line)\n    Write-PreflightLine $Line"), pf12Walk("on screen", ["x: the peers call breaks"]));
  assert.ok(shown.printed.includes(RUN.script_texts["x-unexpected"].text), "x-unexpected's text reached his screen: the check in PF12's first test would fail");
});

test("N22 by source: run never replays. The stand-ins are defined only inside Invoke-ReplayWalks; nothing run's mode reaches calls a replay or preflight function; $ReplayJson is parsed only in PF12; the replay folder's name is preflight.embed's alone; and the check catches a run row that calls into the replay", () => {
  const check = String.raw`function Test-N22([string]$Text) {
  $tk = $null; $er = $null
  $a = [System.Management.Automation.Language.Parser]::ParseInput($Text, [ref]$tk, [ref]$er)
  $top = @{}
  foreach ($f in $a.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] }, $false)) { $top[$f.Name] = $f }
  $nested = @(foreach ($f in $a.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] }, $true)) { $p = $f.Parent; while ($null -ne $p -and $p -isnot [System.Management.Automation.Language.FunctionDefinitionAst]) { $p = $p.Parent }; if ($null -ne $p) { $p.Name + '>' + $f.Name } })
  $seen = [System.Collections.Generic.HashSet[string]]::new()
  $todo = [System.Collections.Generic.Queue[string]]::new()
  $todo.Enqueue('Invoke-RunMode')
  while ($todo.Count -gt 0) {
    $n = $todo.Dequeue()
    if (-not $seen.Add($n) -or -not $top.ContainsKey($n)) { continue }
    foreach ($c in $top[$n].Body.FindAll({ param($x) $x -is [System.Management.Automation.Language.CommandAst] }, $true)) { $cn = $c.GetCommandName(); if ($cn -and $top.ContainsKey($cn)) { $todo.Enqueue($cn) } }
  }
  $uses = @(foreach ($v in $a.FindAll({ param($n) $n -is [System.Management.Automation.Language.VariableExpressionAst] -and $n.VariablePath.UserPath -match '^(script:)?ReplayJson$' }, $true)) { $p = $v.Parent; while ($null -ne $p -and $p -isnot [System.Management.Automation.Language.FunctionDefinitionAst]) { $p = $p.Parent }; if ($null -eq $p) { '(top level)' } else { $p.Name } })
  $folder = @(foreach ($s in $a.FindAll({ param($n) $n -is [System.Management.Automation.Language.StringConstantExpressionAst] -and ([string]$n.Value).Contains('npt-replay') }, $true)) { $p = $s.Parent; while ($null -ne $p -and $p -isnot [System.Management.Automation.Language.AssignmentStatementAst] -and $p -isnot [System.Management.Automation.Language.FunctionDefinitionAst]) { $p = $p.Parent }; if ($p -is [System.Management.Automation.Language.AssignmentStatementAst]) { $p.Left.Extent.Text } elseif ($null -ne $p) { $p.Name } else { '(top level)' } })
  return [ordered]@{ nested = $nested; reached = @($seen | Sort-Object); uses = $uses; folder = $folder }
}
$real = Test-N22 ([System.IO.File]::ReadAllText($Ps1))
$bad = Test-N22 ([System.IO.File]::ReadAllText($Ps1).Replace("  Write-RunLine (Get-RowText -Row '25')", "  Write-RunLine (Get-RowText -Row '25')" + [char]10 + '  $null = Get-ReplayProbe'))
Out-Result @{ real = $real; bad = $bad }`;
  const got = runPwsh(check, {}, { load: false });
  const replayFns = ["Invoke-ReplayWalks", "Invoke-PreflightPF12", "Get-ReplayWorld", "New-ReplayClone", "Write-ReplayText", "Get-ReplayText", "Get-ReplayProbe"];
  assert.deepEqual(got.real.nested.map((x) => x.split(">")[0]).filter((v, i, a) => a.indexOf(v) === i), ["Invoke-ReplayWalks"], "every function defined in a function is the replay's");
  assert.deepEqual(got.real.nested.map((x) => x.split(">")[1]).sort(), ["Add-JournalLine", "Get-FirewallFindings", "Get-ProgramSignature", "Get-RunClock", "Get-VmsPath", "Invoke-Native", "Read-OperatorLine", "Request-StayAwake", "Wait-RunSeconds", "Write-ConsoleOnly", "Write-RunLine"]);
  for (const f of got.real.reached) assert.ok(!replayFns.includes(f) && !/Preflight/.test(f), `run reaches ${f}`);
  assert.ok(got.real.reached.includes("Invoke-Row25") && got.real.reached.length > 80, `run's reach is computed: ${got.real.reached.length} functions`);
  assert.deepEqual(got.real.uses.filter((u) => u !== "(top level)"), ["Invoke-PreflightPF12"], "$ReplayJson parsed in PF12 only");
  assert.deepEqual(got.real.folder, ["$PreflightJson"], "the one string naming npt-replay is preflight.embed (R51's folder): no code line names it, run's least of all");
  assert.ok(got.bad.reached.includes("Get-ReplayProbe"), "a run row calling into the replay is caught");
});
