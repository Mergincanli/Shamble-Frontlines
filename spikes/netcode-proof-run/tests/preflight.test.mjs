// U5's proof by execution (run-script-plan.md, "U5: preflight, the replay walk and the SAMPLE", and "Ruling: U5's five
// points", R50-R54): pwsh 7.7 runs r1-run.ps1's preflight, the real Invoke-PreflightMode with its steps, over fake
// laptops. What is replaced, by name, after loading the .ps1's functions from their AST (tests/pwsh.mjs):
// Get-PreflightHost (PF1's host: 7.7 is not 5.1), Get-ProgramSignature, Get-FirewallFindings, Request-StayAwake
// (Windows only), Get-VmsPath (his profile) and Get-RunClock. Invoke-Native is NOT replaced: the program table points
// ssh, curl and whoami at fake programs written here (node scripts in their programs' forms: ssh -V's version and
// -G's refusal on stderr, -G's resolved lines from the -F file), and node at this test's own node, so the one wrapper's
// real form under 'Stop' runs (U3's hand-back: stderr not captured, the status read). What a 7.7 run shows is logic;
// 5.1's native stderr and argument passing are his preflight's to show (PF8, PF9), and this container has no ssh.
// Set 1's walks run PF1 to PF11 and PF13; set 2's add PF12 (the replay walk), set 3's the whole order with PF14.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { check, R71, SCRIPT_NAMES, WINDOWS_PATH } from "../tools/check-results.mjs";
import { PS1, runPwsh } from "./pwsh.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const BASE = resolve(HERE, "..");
const DATA = JSON.parse(readFileSync(join(BASE, "data", "commands.json"), "utf8"));
const PRE = DATA.preflight;
const RUN = DATA.run;
const SET1 = ["PF1", "PF2", "PF3", "PF4", "PF5", "PF6", "PF7", "PF8", "PF9", "PF10", "PF11", "PF13"];
// Set 2 adds PF12, the replay walk (96 walks since U8's fix pass, set 2c, 97 since R1-FIX's set 4, R85; about 13 s each time in 7.7): only the walks about it run it.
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
  const head = `#!${process.execPath}\nconst f = JSON.parse(process.env.NPT_FAKE || "{}");\nconst a = process.argv.slice(2);\nconst isStdin = JSON.stringify(a) === ${JSON.stringify(JSON.stringify(PRE.pf9.stdin_args))};\n`;
  // PF9's (e) (R93), as the data's own command does it: stdin's bytes in hex.
  const STDIN_HEX = `if (isStdin) { process.stdout.write(require("fs").readFileSync(0).toString("hex")); process.exit(0); }\n`;
  const progs = {
    // ssh: -V prints its version on stderr; -G npt-check with an option ssh refuses prints its refusal on stderr
    // (or, as a fault, on stdout) and exits 255; -G <host> prints the -F file's Host block resolved, as OpenSSH's
    // dump does (lower-case keys, yes as true for stricthostkeychecking, quotes gone), with the walk's edits.
    ssh: `${head}const fs = require("fs");
if (a.includes("-V")) { process.stderr.write("OpenSSH_for_Windows_9.5p1, LibreSSL 3.8.2\\n"); process.exit(f.sshV ?? 0); }
// R83 (PF15): every call of the live read is recorded (its arguments and the -F file's text) when the walk names a file.
const rec = (o) => { if (f.record) fs.appendFileSync(f.record, JSON.stringify(o) + "\\n"); };
// ssh-keygen -lf <file>: the key line's real SHA-256 fingerprint, in ssh-keygen's form (or the walk's own answer).
if (a[0] === "-lf") {
  rec({ prog: "ssh-keygen", args: a, file: fs.existsSync(a[1]) ? fs.readFileSync(a[1], "utf8") : null });
  if (f.keygen) { for (const l of f.keygen.lines || []) console.log(l); process.exit(f.keygen.status ?? 0); }
  const p = fs.readFileSync(a[1], "utf8").trim().split(" ");
  console.log("256 SHA256:" + require("crypto").createHash("sha256").update(Buffer.from(p[2], "base64")).digest("base64").replace(/=+$/, "") + " " + p[0] + " (ED25519)");
  process.exit(0);
}
const cfgText = a.includes("-F") && fs.existsSync(a[a.indexOf("-F") + 1]) ? fs.readFileSync(a[a.indexOf("-F") + 1], "utf8") : null;
// R81's fetch (PF15 (a)): the -F file's known_hosts gets the walk's text (GitHub's line by default; null: no file).
if (a[a.length - 2] === "npt-fetch" && a[a.length - 1] === "exit") {
  rec({ prog: "ssh", args: a, config: cfgText });
  const kh = cfgText.match(/^  UserKnownHostsFile "([^"]+)"$/m)[1];
  const t = f.fetchText !== undefined ? f.fetchText : ${JSON.stringify(`${PRE.pf15.line}\n`)};
  if (t !== null) fs.writeFileSync(kh, t);
  process.exit(f.fetchExit ?? 255);
}
// R93 (PF15 (c), the jump, and (d), the copy): the program by its own path, whether the fetch known_hosts was there
// before it, then the walk's text written there (GitHub's line by default; null: no file) and the walk's exit status.
const last2 = a[a.length - 2];
if ((last2 === "npt-fetch-lg" && a[a.length - 1] === "exit") || last2 === "npt-fetch:x") {
  const kh = cfgText.match(/^  UserKnownHostsFile "([^"]+)"$/m)[1];
  rec({ prog: require("path").basename(process.argv[1]), args: a, config: cfgText, khBefore: fs.existsSync(kh) });
  const [t, st] = last2 === "npt-fetch:x" ? [f.copyText, f.copyExit ?? 1] : [f.jumpText, f.jumpExit ?? 255];
  const w = t !== undefined ? t : ${JSON.stringify(`${PRE.pf15.line}\n`)};
  if (w !== null) fs.writeFileSync(kh, w);
  process.exit(st);
}
// PF15 (b): -E's log gets the walk's text (R83's denied line by default; null: no log); nothing on stderr.
if (a.includes("-E")) {
  rec({ prog: "ssh", args: a, config: cfgText, known_hosts: fs.readFileSync(cfgText.match(/^  UserKnownHostsFile "([^"]+)"$/m)[1], "utf8") });
  const t = f.logBytes !== undefined ? Buffer.from(f.logBytes, "base64") : f.logText !== undefined ? f.logText : ${JSON.stringify(`${PRE.pf15.denied}\r\n`)};
  if (t !== null) fs.writeFileSync(a[a.indexOf("-E") + 1], t);
  process.exit(255);
}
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
    // A node that changes what it receives (PF9's fault: an argument that reaches the program changed). Each of these
    // reads its stdin right (R93's (e)), so its walk shows the arguments' fault alone.
    "node-changes": `${head}${STDIN_HEX}const x = a.slice(2); if (x.length && x[0].includes("'")) x[0] = x[0].replace("'", ""); console.log(JSON.stringify(x));\n`,
    // A node that receives the command twice (one argument more: only the count tells it from the right one).
    "node-doubles": `${head}${STDIN_HEX}const x = a.slice(2); console.log(JSON.stringify(x.length ? [x[0], x[0]] : x));\n`,
    // A node that splits an argument in two (PF9's fault: one command reaching it as two arguments).
    "node-splits": `${head}${STDIN_HEX}const x = a.slice(2); console.log(JSON.stringify(x.length ? x[0].split(" ") : x));\n`,
    // R93's (e): a node whose arguments arrive right and whose stdin is the walk's (f.stdinEdit): a byte-order mark in
    // front, or another change; f.stdinExit is its exit status.
    "node-stdin": `${head}if (isStdin) {\n  let b = require("fs").readFileSync(0);\n  if (f.record) require("fs").appendFileSync(f.record, JSON.stringify({ prog: "node", args: a, stdin: b.toString("hex") }) + "\\n");\n  const e = f.stdinEdit;\n  if (e === "bom") b = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), b]);\n  if (e === "crlf") b = Buffer.from(b.toString("latin1").replace(/\\r?\\n$/, "\\r\\n"), "latin1");\n  if (e === "no line end") b = Buffer.from(b.toString("latin1").replace(/\\r?\\n$/, ""), "latin1");\n  if (e === "two line ends") b = Buffer.concat([b, Buffer.from("\\n")]);\n  if (e === "a changed byte") b[b.length - 3] ^= 0x20;\n  if (e !== "nothing") process.stdout.write(b.toString("hex"));\n  process.exit(f.stdinExit ?? 0);\n}\nconsole.log(JSON.stringify(a.slice(2)));\n`,
  };
  // The other programs of N1's list, each at a path of its own (PF4's stand-in names a program by its path).
  for (const k of ["scp", "ssh-keygen", "ping"]) progs[k] = progs.ssh;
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
$script:Names = @{ ssh = 'ssh.exe'; scp = 'scp.exe'; 'ssh-keygen' = 'ssh-keygen.exe'; curl = 'curl.exe'; node = 'node.exe'; whoami = 'whoami.exe'; ping = 'PING.EXE' }
$results = [System.Collections.Generic.List[object]]::new()
$script:OwnPreflightJson = $PreflightJson
foreach ($sc in @($In.walks)) {
  $script:Sc = $sc
  $script:PreflightPrinted = [System.Collections.Generic.List[string]]::new()
  $script:Printed = [System.Collections.Generic.List[string]]::new()
  $script:ConsoleOnly = [System.Collections.Generic.List[string]]::new()
  $script:Now = [System.DateTime]::Parse($sc.start, [System.Globalization.CultureInfo]::InvariantCulture, [System.Globalization.DateTimeStyles]::AdjustToUniversal)
  $script:ScriptPath = [System.IO.Path]::Combine($sc.clone, 'spikes', 'netcode-proof-run', 'r1-run.ps1')
  $script:VmsPath = $sc.vmsPath
  $script:Programs = [ordered]@{ ssh = $In.fakes.ssh; scp = $In.fakes.scp; 'ssh-keygen' = $In.fakes.'ssh-keygen'; curl = $In.fakes.curl; node = $sc.node; whoami = $In.fakes.whoami; ping = $In.fakes.ping }
  if ($null -ne $sc.PSObject.Properties['noSsh']) { $script:Programs['ssh'] = [System.IO.Path]::Combine($sc.clone, 'no-such-ssh') }
  # The steps this walk runs: preflight.embed's order, cut to the walk's list (PF12's walk takes about 13 s, so most
  # walks leave PF12 and PF14 out; the walks about them, and the whole preflight, run them).
  # R83: a walk with ownOrder keeps the script's own order (preflight.embed's, as the .ps1 holds it), never a cut list.
  $pre = $script:OwnPreflightJson | ConvertFrom-Json
  if ($null -eq $sc.PSObject.Properties['ownOrder']) { $pre.order = @($sc.steps) }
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
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  $code = Invoke-PreflightMode
  $sw.Stop()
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
  $results.Add([ordered]@{ name = $sc.name; code = $code; printed = @($script:PreflightPrinted); runPrinted = @($script:Printed); console = @($script:ConsoleOnly); verdicts = $verdicts; failures = $failures; folder = $folder; startId = $startId; files = @($files); lockedDuring = $lockedDuring; replay = $replay; screen = $screen; starts = @($starts); pid = $PID; ms = $sw.ElapsedMilliseconds; sampleMade = ($null -ne $st -and $st.SampleMade); sampleSum = $(if ($null -ne $st) { $st.SampleSum } else { $null }); tzMinutes = [System.TimeZoneInfo]::Local.GetUtcOffset([System.DateTime]::UtcNow).TotalMinutes; envAfter = [ordered]@{ path = $env:PATH; node = $env:NODE_OPTIONS } })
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
function runWalks(walks, ps1 = PS1, tz = "UTC", post = () => {}) {
  const dir = mkdtempSync(join(tmpdir(), "npt-pf-walks-"));
  try {
    const ready = walks.map((w, i) => {
      // R56's walks: a clone path of exactly cloneLength characters (a padding folder above the clone).
      const pad = w.cloneLength ? w.cloneLength - join(dir, `w${i}`, "clone").length - 1 : 0;
      assert.ok(!w.cloneLength || pad >= 1, "R56: the walk's clone path can be made that long");
      const clone = pad ? join(dir, `w${i}`, "p".repeat(pad), "clone") : join(dir, `w${i}`, "clone");
      if (w.cloneLength) assert.equal(clone.length, w.cloneLength);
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
    const out = Object.fromEntries(got.map((g, i) => [walks[i].name, { ...g, clonePath: ready[i].clone }]));
    // Before the folder goes: what a test reads of a walk's files (the SAMPLE, a replayed walk's results file).
    post(out);
    return out;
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
  walk("R52: the frozen tree missing", (s) => { s.noFrozen = true; }),
  // R57: N14's lock held by another start (R52's before "Ruling: U5's readings")
  walk("R57: N14's lock held", (s) => { s.lockHeld = true; }),
  // R56: the clone's path at its most, and one character longer
  walk("R56: the clone path at its most", (s) => { s.cloneLength = PRE.pf3_length.max_clone; }),
  walk("R56: the clone path one character longer", (s) => { s.cloneLength = PRE.pf3_length.max_clone + 1; }),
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

test("preflight PF1-PF11 and PF13 as expected: every step prints its verdict line in order, none fails, and with PF12 and PF14 left out of this walk (their own tests run them) no SAMPLE is made, so the last line is R54's failure line with 0 failures", () => {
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
  assert.equal(lines.at(-1), closingFailed(0, samplePath(r)), "no SAMPLE without PF14, so R54's first line cannot print");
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

test("R52: an error no step handles prints x-preflight-unexpected and the last step the screen names (PF2's unread whoami, the frozen tree missing at PF3; N14's lock held is R57's now), the error's first line on his console only; x-unexpected never prints", () => {
  const cases = [["R52: whoami unread", "PF2", "whoami could not read this window's groups."],
    ["R52: the frozen tree missing", "PF3", "The frozen tree .gate\\npt-run is not in the clone two folders above the script."]];
  for (const [w, step, first] of cases) {
    const r = ends(w, 2);
    assert.deepEqual(r.printed.slice(-2), [PRE.unexpected.text, PRE.unexpected.last.replace("PF<n>", step)], w);
    assert.deepEqual(r.console, [first], `${w}: the error's first line, on the console only`);
    assert.ok(!r.printed.includes(first), `${w}: never among the screen's recorded lines`);
    assert.ok(!r.printed.some((l) => l.startsWith("Preflight found ") || l.startsWith("Preflight passed.")), `${w}: R52's lines end it`);
    assert.equal(r.printed.at(-3), SET1.indexOf(step) > 0 ? passed(SET1[SET1.indexOf(step) - 1]) : undefined, `${w}: the step before ran`);
  }
});

test("R57: N14's lock held by another start stops preflight with R57's text as its last line, at the first step that opens this start's folder (PF8): no failed line, no R54 closing line, no R52 line, nothing on his console only, exit 1; nothing of this start is written (its folder comes after the lock)", () => {
  const r = ends("R57: N14's lock held", 1);
  assert.equal(r.printed.at(-1), PRE.lock_held.text);
  assert.equal(PRE.lock_held.text, "Another start of the script is running. Close the other window, or wait for it to end, then start preflight again. No machine was touched.");
  assert.equal(r.printed.at(-2), passed("PF7"), "the steps before PF8 ran");
  assert.ok(!r.printed.some((l) => l === failed("PF8") || l.startsWith("Preflight found ") || l.startsWith("Preflight passed.") || l === PRE.unexpected.text || l.startsWith("Last step:")), "R57's text alone ends it");
  assert.deepEqual(r.console, []);
  assert.deepEqual(r.files, ["npt-run.lock"], "only the other start's lock file");
});

test("R56: PF3 first checks the clone's path: its full path plus 1 plus L plus 40 at most 259; a clone path of m characters passes, one of m + 1 fails at once with R56's text naming the two lengths only (no path); m and L are the data's, L computed from the data at build time", () => {
  const b = PRE.pf3_length;
  assert.deepEqual([b.limit, b.sep, b.rs_names, b.pid_digits], [259, 1, 40, 10]);
  assert.equal(b.max_clone, b.limit - b.sep - b.below - b.rs_names, "m = 259 - 1 - L - 40");
  assert.equal(b.longest.length, b.below, "L is its longest path's length");
  const ok = results1()["R56: the clone path at its most"];
  assert.equal(ok.verdicts.PF3, "passed", ok.printed.join("\n"));
  assert.equal(ok.verdicts.PF13, "passed", "every step after it ran");
  const no = ends("R56: the clone path one character longer", 1);
  const t = b.text.replace("<n>", String(b.max_clone + 1)).replace("<m>", String(b.max_clone));
  assert.deepEqual(no.printed.slice(-3), [failed("PF3"), t, closingFailed(1, samplePath(no))]);
  assert.deepEqual(Object.keys(no.verdicts), ["PF1", "PF2", "PF3"], "it stops at once, as PF3 does");
  assert.ok(!t.includes(no.clonePath) && !t.includes("/"), "the text names lengths, never the path");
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
  { rule: "R51: N14's lock held while preflight runs", from: "  if (-not (Lock-RunStart -Path $Pf.Paths.Lock)) {\n", to: "  if ($false) {\n", walk: "R57: N14's lock held", bites: (r) => r.printed.at(-1) !== PRE.lock_held.text },
  { rule: "R57: a held lock ends with R57's text, not R52's", from: "    if ($null -ne $_.Exception -and $_.Exception.Data.Contains('npt-lock-held')) {\n", to: "    if ($false) {\n", walk: "R57: N14's lock held", bites: (r) => r.printed.at(-1) !== PRE.lock_held.text },
  { rule: "R56: PF3's length check", from: "  if ($n + [int]$b.sep + [int]$b.below + [int]$b.rs_names -gt [int]$b.limit) {\n", to: "  if ($false) {\n", walk: "R56: the clone path one character longer", bites: (r) => r.verdicts.PF3 === "passed" },
  { rule: "R56: the bound counts every part (L)", from: "  if ($n + [int]$b.sep + [int]$b.below + [int]$b.rs_names -gt [int]$b.limit) {\n", to: "  if ($n + [int]$b.sep + [int]$b.rs_names -gt [int]$b.limit) {\n", walk: "R56: the clone path one character longer", bites: (r) => r.verdicts.PF3 === "passed" },
];
test("each preflight rule's check bites: a copy of r1-run.ps1 with that rule's code changed ends its walk otherwise (R51-R54, R56, R57, PF8 to PF10, PF13, N30)", () => {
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

test("PF12: every walk of the transcript (97, R50's items and R85's walk) ends as declared; one line stamped REPLAY per walk on his screen, the walks' own lines only in replay-screen.txt, each stamped REPLAY; x-unexpected's text never on his screen (R52); PF13 after it runs on the real wrapper again", () => {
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

test("R51 for PF12: every walk's journal, run folder, SSH config and known_hosts are under this start's folder (walks\\w01 to w96); preflight writes nothing else but N14's lock; each walk's journal starts with a `replay` start line (N22)", () => {
  const r = results2()["PF12: as expected"];
  for (const f of r.files) assert.ok(f === "npt-run.lock" || f.startsWith(`${r.folder}/`), `${f} is this start's`);
  const walkDirs = [...new Set(r.files.filter((f) => f.startsWith(`${r.folder}/walks/`)).map((f) => f.split("/")[3]))].sort();
  assert.deepEqual(walkDirs, NAMES.map((_, i) => `w${String(i + 1).padStart(2, "0")}`));
  for (const k of ["npt-run-ssh/config", "npt-results-raw/"]) assert.ok(r.files.some((f) => f.includes(`/clone/.gate/${k}`)), `a walk's ${k}`);
  assert.ok(r.files.some((f) => /\/clone\/\.gate\/npt-run-journal-[0-9a-f]{16}\.txt$/.test(f)), "a walk's pair journal");
  assert.ok(r.files.includes(`${r.folder}/replay-screen.txt`));
  // Windows' 260-character limit (5.1 runs on .NET Framework): the longest path below the clone (.gate\ counted in),
  // which his clone's own path then lengthens. (U5 printed it as "below .gate", the figure R56 quotes: R56's test.)
  const longest = r.files.reduce((m, f) => (f.length > m.length ? f : m), "");
  console.log(`# the longest path below the clone, .gate/ counted in: ${longest.length + ".gate/".length} characters (.gate/${longest})`);
  assert.ok(longest.length + ".gate/".length <= 160, `the longest path below .gate: ${longest.length + 6} characters`);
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

// R88 (R1-FIX2): row 11 has no stop any more, so the run that changed is row 9's: LG's role read against another word.
// The on-time walk's LG says `lg` and stops there; "9: not lg" stops there as declared.
const ROW9_CHANGED = ["$role.Lines[0] -ceq 'lg'\n", "$role.Lines[0] -ceq 'lx'\n"];
test("PF12 finds a fault: a run whose row 9 changed makes the on-time walk end otherwise, named in PF12's text; a decision table that lost an entry is the decide walk's fault (R53: Test-DecideWalk is PF12's first step, with PF12's text)", () => {
  const r9 = runMutant(mutant(...ROW9_CHANGED), pf12Walk("row 9 changed", ["on time", "9: not lg", "1a: he types n"]));
  assert.equal(r9.verdicts.PF12, "failed");
  assert.deepEqual(r9.replay.map((x) => [x.name, x.why.length > 0]), [["on time", true], ["1a: he types n", false], ["9: not lg", false]]);
  // R60: each reason names what differs (the exit status and the row with their expected ones, the last line by its
  // number and the text id it should be, the text id not printed), never a line's text.
  // The on-time walk declares lines 3 and 17b (R91, R77): row 3 passed, so only 17b is missing.
  const why = r9.replay[0].why;
  assert.equal(why.length, 4, why.join("; "));
  assert.deepEqual([why[0], why[1], why[3]], ["exit 1, expected 0", "ended at row 9, expected row 25", "line 17b not printed"]);
  assert.match(why[2], /^last line \(line \d+\) is not row 25$/);
  assert.ok(r9.printed.includes(text("PF12", { "<branch>": `on time (${why.join("; ")})` })));
  assert.ok(r9.printed.includes(`REPLAY 1/3 FAULT: on time (${why.join("; ")})`));
  assert.equal(r9.printed.at(-1), closingFailed(1, samplePath(r9)));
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
  // The probe's other half: Invoke-Native's stand-in not in force (renamed), the clock's still is. The probe calls the
  // wrapper by a name only the stand-in answers, and the real wrapper refuses it before running anything.
  const STAND_IN = "  function Invoke-Native {\n    param([Parameter(Mandatory = $true)][string]$Program, [Parameter(Mandatory = $true)][AllowEmptyCollection()][string[]]$Arguments, [AllowNull()][object]$InputText = $null)\n    # The probe's call";
  const NOT = STAND_IN.replace("function Invoke-Native {", "function Invoke-NativeNot {");
  const n = runMutant(mutant(STAND_IN, NOT), pf12Walk("the wrapper not replaced", ["1: rs.nt points elsewhere"]));
  assert.equal(n.code, 2);
  assert.deepEqual(n.printed.slice(-2), [PRE.unexpected.text, "Last step: PF12"]);
  assert.deepEqual(n.console, ["The replay's stand-ins did not take over; no walk was run."]);
  assert.deepEqual(n.replay, [], "no walk ran");
  // The mutation bites only through the probe's wrapper call: with the probe reading the clock alone (as before the
  // README unit), the same renamed stand-in is not caught by it.
  const PROBE = "  $native = $null\n  try { $native = Invoke-Native -Program 'replay-probe' -Arguments @() } catch { $native = $null }\n  $clock = Get-RunClock\n  return ($clock -eq $Now -and $null -ne $native -and $native.Status -eq 0 -and @($native.Lines).Count -eq 1 -and [string]@($native.Lines)[0] -ceq 'replay')";
  const clockOnly = mutant(PROBE, "  return ((Get-RunClock) -eq $Now)");
  assert.equal(clockOnly.split(STAND_IN).length - 1, 1);
  const o = runMutant(clockOnly.replace(STAND_IN, NOT), pf12Walk("the wrapper not replaced, the clock alone probed", ["1: rs.nt points elsewhere"]));
  assert.notDeepEqual(o.console, ["The replay's stand-ins did not take over; no walk was run."], "the clock alone does not see the wrapper");
  assert.equal(o.replay.length, 1, "the walk ran on the real wrapper (the probe let it through)");
  assert.ok(o.replay[0].why.length > 0, `and it ended otherwise than declared: ${o.replay[0].why.join("; ")}`);
});

test("PF12's stamps bite: a replay line written without REPLAY, or written to his screen, is caught (N22, R52)", () => {
  const plain = runMutant(mutant("    $script:ReplayLog.Add('REPLAY ' + $Line)", "    $script:ReplayLog.Add($Line)"), pf12Walk("unstamped", ["1: rs.nt points elsewhere"]));
  assert.ok(plain.screen.replace(/\n$/, "").split("\n").some((l) => !l.startsWith("REPLAY ")), "an unstamped line in replay-screen.txt");
  const shown = runMutant(mutant("    $script:ReplayLog.Add('REPLAY ' + $Line)", "    $script:ReplayLog.Add('REPLAY ' + $Line)\n    Write-PreflightLine $Line"), pf12Walk("on screen", ["x: the peers call breaks"]));
  assert.ok(shown.printed.includes(RUN.script_texts["x-unexpected"].text), "x-unexpected's text reached his screen: the check in PF12's first test would fail");
});

test("N22 by source: run never replays. The stand-ins are defined only inside Invoke-ReplayWalks (and PF14's SAMPLE stamp inside Invoke-SampleRows); nothing run's mode reaches calls a replay or preflight function; $ReplayJson is parsed only in PF12; the replay folder's name is preflight.embed's alone; and the check catches a run row that calls into the replay", () => {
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
  const replayFns = ["Invoke-ReplayWalks", "Invoke-PreflightPF12", "Get-ReplayWorld", "New-ReplayClone", "Write-ReplayText", "Get-ReplayText", "Get-ReplayTextId", "Get-ReplayProbe", "Invoke-SampleRows", "Invoke-PreflightPF14"];
  assert.deepEqual(got.real.nested.map((x) => x.split(">")[0]).filter((v, i, a) => a.indexOf(v) === i), ["Invoke-ReplayWalks", "Invoke-SampleRows"], "every function defined in a function is the replay's or the SAMPLE's");
  assert.deepEqual(got.real.nested.filter((x) => x.startsWith("Invoke-ReplayWalks>")).map((x) => x.split(">")[1]).sort(), ["Add-JournalLine", "Get-FirewallFindings", "Get-ProgramSignature", "Get-RunClock", "Get-VmsPath", "Invoke-Native", "Read-OperatorLine", "Request-StayAwake", "Wait-RunSeconds", "Write-ConsoleOnly", "Write-RunLine"]);
  assert.deepEqual(got.real.nested.filter((x) => x.startsWith("Invoke-SampleRows>")), ["Invoke-SampleRows>Write-RunLine"], "PF14's one stand-in: run's lines stamped SAMPLE");
  for (const f of got.real.reached) assert.ok(!replayFns.includes(f) && !/Preflight/.test(f), `run reaches ${f}`);
  assert.ok(got.real.reached.includes("Invoke-Row25") && got.real.reached.length > 80, `run's reach is computed: ${got.real.reached.length} functions`);
  assert.deepEqual(got.real.uses.filter((u) => u !== "(top level)"), ["Invoke-PreflightPF12"], "$ReplayJson parsed in PF12 only");
  assert.deepEqual(got.real.folder, ["$PreflightJson"], "the one string naming npt-replay is preflight.embed (R51's folder): no code line names it, run's least of all");
  assert.ok(got.bad.reached.includes("Get-ReplayProbe"), "a run row calling into the replay is caught");
});

// ---- set 3: the SAMPLE (PF14), the container's check, R54's last lines ------------------------------------------------
const ALL = PRE.order;
/** The archives a walk left, and the container's verdicts on them in both modes, read before its folder goes; plus
 * changed copies of the SAMPLE (each rezipped, SHA256SUMS recomputed where the change is meant to pass -c). */
function verdicts(out) {
  for (const r of Object.values(out)) {
    r.checks = {};
    const sample = join(r.clonePath, ".gate", r.folder ?? "none", "npt-r1-SAMPLE.zip");
    if (existsSync(sample)) {
      r.checks.sample = { sample: check("sample", sample), results: check("results", sample) };
      r.checks.changed = changedSamples(sample);
      r.checks.files = unpacked(sample);
      r.checks.ps51 = ps51Checks(sample);
    }
    // The replay's on-time walk made a real results file with run's own row 24: the run day's kind of file.
    const pairs = join(r.clonePath, ".gate", r.folder ?? "none", "walks", "w01", "clone", ".gate", "npt-results-raw");
    if (existsSync(pairs)) for (const k of readdirSync(pairs)) {
      const z = join(pairs, k, "npt-r1-results.zip");
      if (existsSync(z)) r.checks.run = { results: check("results", z), sample: check("sample", z), changed: changedSamples(z, RESULTS_EDITS), files: unpacked(z), ps51: ps51Checks(z) };
    }
  }
}
/** An archive's files, by name, with their text. */
function unpacked(zip) {
  const d = mkdtempSync(join(tmpdir(), "npt-unpacked-"));
  try {
    assert.equal(spawnSync("unzip", ["-q", zip, "-d", d]).status, 0);
    const out = {};
    const walkD = (x) => { for (const e of readdirSync(x, { withFileTypes: true })) { const p = join(x, e.name); if (e.isDirectory()) walkD(p); else out[relative(d, p)] = readFileSync(p, "utf8"); } };
    walkD(d);
    return out;
  } finally {
    rmSync(d, { recursive: true, force: true });
  }
}
/** A line added to one of a folder's text files, after its first line. */
const plant = (d, f, line) => { const p = join(d, f); const ls = readFileSync(p, "utf8").split("\n"); ls.splice(1, 0, line); writeFileSync(p, ls.join("\n")); };
// The run's own results file, changed (R55's no-RS-line name, R61 in results mode), SHA256SUMS recomputed.
const RESULTS_EDITS = {
  "RS-LINES empty, SHA256SUMS recomputed": (d) => { writeFileSync(join(d, "RS-LINES"), ""); resum(d); },
  "collect/tarball.sha256 taken out, SHA256SUMS recomputed": (d) => { rmSync(join(d, "collect", "tarball.sha256")); resum(d); },
  "\\Users\\ planted in collect/judge.txt, SHA256SUMS recomputed": (d) => { plant(d, join("collect", "judge.txt"), "home: \\Users\\someone"); resum(d); },
};
function changedSamples(zip, edits = SAMPLE_EDITS) {
  const out = {};
  for (const [name, f] of Object.entries(edits)) {
    const d = mkdtempSync(join(tmpdir(), "npt-sample-edit-"));
    try {
      assert.equal(spawnSync("unzip", ["-q", zip, "-d", d]).status, 0);
      f(d);
      const z = join(d, "..", `${d.split("/").at(-1)}.zip`);
      assert.equal(spawnSync("zip", ["-q", "-r", "-X", "-D", z, "."], { cwd: d }).status, 0);
      out[name] = { sample: check("sample", z), results: check("results", z) };
      rmSync(z, { force: true });
    } finally {
      rmSync(d, { recursive: true, force: true });
    }
  }
  return out;
}
const SAMPLE_EDITS = {
    "a file changed, its line not": (d) => { writeFileSync(join(d, "collect", "judge.txt"), "judge: R1, 41 marks read, 1 FAIL\n"); },
    "a branch made a fault, SHA256SUMS recomputed": (d) => { const f = join(d, "SAMPLE-branches.txt"); writeFileSync(f, readFileSync(f, "utf8").replace(" as expected: 1a: he types n\n", " FAULT: 1a: he types n (exit 2)\n")); resum(d); },
    "a RAW line changed, SHA256SUMS recomputed": (d) => { const f = join(d, "RAW-SHA256SUMS"); const t = readFileSync(f, "utf8"); writeFileSync(f, `${t[0] === "a" ? "b" : "a"}${t.slice(1)}`); resum(d); },
    "RAW-SHA256SUMS's lines in another order, SHA256SUMS recomputed": (d) => { const f = join(d, "RAW-SHA256SUMS"); writeFileSync(f, `${readFileSync(f, "utf8").trimEnd().split("\n").reverse().join("\n")}\n`); resum(d); },
    "a step's verdict changed, SHA256SUMS recomputed": (d) => { const f = join(d, "summary.txt"); writeFileSync(f, readFileSync(f, "utf8").replace("\nPF6: passed\n", "\nPF6: failed\n")); resum(d); },
    // R83 (R1-FIX test 15): PF15's verdict failed (check-results' step list is the order less PF14, so it ends at PF15).
    "PF15's verdict failed, SHA256SUMS recomputed": (d) => { const f = join(d, "summary.txt"); writeFileSync(f, readFileSync(f, "utf8").replace("\nPF15: passed\n", "\nPF15: failed\n")); resum(d); },
    "SAMPLE.txt taken out, SHA256SUMS recomputed": (d) => { rmSync(join(d, "SAMPLE.txt"), { force: true }); resum(d); },
    "a file added, SHA256SUMS recomputed": (d) => { writeFileSync(join(d, "notes.txt"), "a file no row makes\n"); resum(d); },
    // R55: RS-LINES, changed three ways.
    "RS-LINES' trial line changed, SHA256SUMS recomputed": (d) => { const f = join(d, "RS-LINES"); const t = readFileSync(f, "utf8"); writeFileSync(f, `${t[0] === "a" ? "b" : "a"}${t.slice(1)}`); resum(d); },
    "RS-LINES with a line of another form, SHA256SUMS recomputed": (d) => { const f = join(d, "RS-LINES"); writeFileSync(f, readFileSync(f, "utf8").replace("  trial.tar.gz\n", "  /var/lib/npt/results/trial.tar.gz\n")); resum(d); },
    "RS-LINES taken out, SHA256SUMS recomputed": (d) => { rmSync(join(d, "RS-LINES")); resum(d); },
    // R61: a Windows drive path, and \Users\ alone, each planted in a text file of the SAMPLE.
    "a drive path planted in summary.txt, SHA256SUMS recomputed": (d) => { plant(d, "summary.txt", "the clone: D:\\work\\Shamble-Frontlines"); resum(d); },
    "\\Users\\ planted in SAMPLE-branches.txt, SHA256SUMS recomputed": (d) => { plant(d, "SAMPLE-branches.txt", "seen under \\Users\\someone"); resum(d); },
};
/** SHA256SUMS of a folder written again, in sha256sum's form, every file but itself. */
function resum(d) {
  const files = [];
  const walkD = (x) => { for (const e of readdirSync(x, { withFileTypes: true })) { const p = join(x, e.name); if (e.isDirectory()) walkD(p); else files.push(relative(d, p)); } };
  walkD(d);
  const lines = files.filter((f) => f !== "SHA256SUMS").sort().map((f) => `${createHashHex(readFileSync(join(d, f)))}  ${f}`);
  writeFileSync(join(d, "SHA256SUMS"), `${lines.join("\n")}\n`);
}
const createHashHex = (b) => createHash("sha256").update(b).digest("hex");
const passedLine = (r) => PRE.closing.passed.replace("<path>", samplePath(r)).replace("<hex>", r.sampleSum);
// A run whose row 1a takes his `n` as a `y`: the walk "1a: he types n" ends otherwise; every other walk is unchanged.
const ONE_FAULT = ["    if ($a -ceq 'y' -or $a -ceq 'Y') { return }\n", "    if ($a -ceq 'y' -or $a -ceq 'Y' -or $a -ceq 'n') { return }\n"];
const WALKS3 = [
  walk("preflight as expected", (s) => { s.steps = ALL; }),
  walk("PF5 failed: the SAMPLE not run", (s) => { s.steps = ALL; s.vms = null; }),
  walk("PF6 failed: the SAMPLE made, one failure", (s) => { s.steps = ALL; s.firewall = ["the Public profile does not block inbound"]; }),
  walk("vms.txt holds neither walk address", (s) => { s.steps = ALL; s.vms = "203.0.113.5\n198.51.100.77\n"; }),
];
let R3;
const results3 = () => (R3 ??= runWalks(WALKS3, PS1, "UTC", verdicts));

test("preflight as expected, PF1 to PF14: every step passes, the SAMPLE is made from run's own rows 22 to 24 (its lines stamped SAMPLE on screen), and the last line is R54's passed line with the archive's path and SHA-256", () => {
  const r = results3()["preflight as expected"];
  assert.equal(r.code, 0, `${r.printed.filter((l) => /failed|FAULT|Not run/.test(l)).join("\n")}\n${r.console.join("\n")}`);
  assert.deepEqual(r.verdicts, Object.fromEntries(ALL.map((id) => [id, "passed"])));
  assert.equal(r.sampleMade, true);
  assert.match(r.sampleSum, /^[0-9a-f]{64}$/);
  assert.equal(r.printed.at(-1), passedLine(r));
  assert.equal(r.printed.at(-2), passed("PF14"));
  assert.ok(r.printed.includes(`SAMPLE Your results file: ${samplePath(r)} (SHA-256 ${r.sampleSum}).`), "row 24's own line, stamped SAMPLE");
  assert.ok(!r.printed.some((l) => l.startsWith("Your results file:")), "never unstamped");
  for (const f of r.files) assert.ok(f === "npt-run.lock" || f.startsWith(`${r.folder}/`), `R51: ${f}`);
  assert.ok(r.files.includes(`${r.folder}/npt-r1-SAMPLE.zip`) && r.files.includes(`${r.folder}/sample/results/SAMPLE.txt`) && r.files.includes(`${r.folder}/sample/raw/r1.tar.gz`));
  console.log(`# preflight PF1-PF14 in pwsh 7.7 here: ${(r.ms / 1000).toFixed(1)} s`);
});

test("N21: the container's check passes the SAMPLE in sample mode and refuses it as a results file; it passes a real run's results file (the replay's on-time walk's, made by run's own row 24) and refuses it as a SAMPLE", () => {
  const r = results3()["preflight as expected"];
  const c = r.checks;
  assert.equal(c.sample.sample.ok, true, c.sample.sample.line);
  assert.match(c.sample.sample.line, new RegExp(`^SAMPLE: PASS: ${r.sampleSum}; sha256sum -c SHA256SUMS: \\d+ files OK; RAW-SHA256SUMS: 2 lines as expected; equal to RS's: r1\\.tar\\.gz, trial\\.tar\\.gz; 97 of 97 branches as expected; PF1-PF15 passed$`));
  assert.deepEqual(c.sample.results, { ok: false, line: "RESULTS: FAIL: this is a SAMPLE, not a run's results file" });
  assert.equal(c.run.results.ok, true, c.run.results.line);
  assert.match(c.run.results.line, /^RESULTS: PASS: [0-9a-f]{64}; sha256sum -c SHA256SUMS: \d+ files OK; RAW-SHA256SUMS: r1\.tar\.gz, trial\.tar\.gz; equal to RS's: r1\.tar\.gz, trial\.tar\.gz$/);
  assert.deepEqual(c.run.sample, { ok: false, line: "SAMPLE: FAIL: no SAMPLE mark (SAMPLE.txt): this is not preflight's SAMPLE" });
});

test("R55: row 24 writes RS-LINES, RS's printed line for the trial's tarball (the on-time walk packs no bring-up), listed in SHA256SUMS, in the SAMPLE and in the run's results file; the container compares raw/trial.tar.gz with it and raw/r1.tar.gz with collect/tarball.sha256 in both modes; a changed, malformed or missing RS-LINES fails; a tarball with no RS line is named 'not compared: no RS line' and passes", () => {
  const r = results3()["preflight as expected"];
  const RL = RUN.results.rs_lines;
  assert.deepEqual([RL.file, RL.names, RL.not_compared], ["RS-LINES", ["trial.tar.gz", "bringup.tar.gz"], "not compared: no RS line"]);
  for (const files of [r.checks.files, r.checks.run.files]) {
    assert.equal(files["RS-LINES"], `${REPLAY.sample.rs_lines.join("\n")}\n`, "RS-LINES: the trial's line, as RS printed it");
    assert.ok(files.SHA256SUMS.split("\n").some((l) => l.endsWith("  RS-LINES")), "SHA256SUMS lists it");
    assert.equal(files["RS-LINES"].slice(0, 64), files["RAW-SHA256SUMS"].split("\n").find((l) => l.endsWith("  raw/trial.tar.gz")).slice(0, 64));
  }
  const c = r.checks.changed;
  assert.equal(c["RS-LINES' trial line changed, SHA256SUMS recomputed"].sample.line, "SAMPLE: FAIL: RAW-SHA256SUMS's trial.tar.gz line differs from RS's (RS-LINES)");
  assert.equal(c["RS-LINES with a line of another form, SHA256SUMS recomputed"].sample.line, "SAMPLE: FAIL: RS-LINES line 1 is not of its form (64 hex digits, two spaces, trial.tar.gz or bringup.tar.gz)");
  assert.equal(c["RS-LINES taken out, SHA256SUMS recomputed"].sample.line, "SAMPLE: FAIL: no RS-LINES");
  for (const k of ["RS-LINES' trial line changed, SHA256SUMS recomputed", "RS-LINES with a line of another form, SHA256SUMS recomputed", "RS-LINES taken out, SHA256SUMS recomputed"]) assert.equal(c[k].results.ok, false, `${k}: refused in results mode too`);
  const e = r.checks.run.changed;
  assert.match(e["RS-LINES empty, SHA256SUMS recomputed"].results.line, /^RESULTS: PASS: [0-9a-f]{64}; .*; RAW-SHA256SUMS: r1\.tar\.gz, trial\.tar\.gz; equal to RS's: r1\.tar\.gz; not compared: no RS line: trial\.tar\.gz$/);
  assert.match(e["collect/tarball.sha256 taken out, SHA256SUMS recomputed"].results.line, /; equal to RS's: trial\.tar\.gz; not compared: no RS line: r1\.tar\.gz$/);
});

test("R61: the checker refuses, in both modes, an archive any of whose text files holds a Windows drive path or \\Users\\, naming the file and line number, never the text: a drive path and \\Users\\ planted in a SAMPLE, \\Users\\ in the run's own results file; the real SAMPLE and results file hold neither, nor this walk's clone path", () => {
  const r = results3()["preflight as expected"];
  const c = r.checks.changed;
  const drive = c["a drive path planted in summary.txt, SHA256SUMS recomputed"];
  assert.equal(drive.sample.line, "SAMPLE: FAIL: a file holds a Windows drive path or \\Users\\ (R61): summary.txt, line 2");
  assert.equal(drive.results.line, "RESULTS: FAIL: a file holds a Windows drive path or \\Users\\ (R61): summary.txt, line 2");
  assert.equal(c["\\Users\\ planted in SAMPLE-branches.txt, SHA256SUMS recomputed"].sample.line, "SAMPLE: FAIL: a file holds a Windows drive path or \\Users\\ (R61): SAMPLE-branches.txt, line 2");
  assert.equal(r.checks.run.changed["\\Users\\ planted in collect/judge.txt, SHA256SUMS recomputed"].results.line, "RESULTS: FAIL: a file holds a Windows drive path or \\Users\\ (R61): collect/judge.txt, line 2");
  for (const v of [drive.sample, drive.results]) assert.ok(!v.line.includes("D:\\work") && !v.line.includes("someone"), "the planted text is never quoted");
  for (const [what, files] of [["the SAMPLE", r.checks.files], ["the run's results file", r.checks.run.files]]) {
    for (const [f, t] of Object.entries(files)) {
      assert.ok(!/[A-Za-z]:\\/.test(t) && !t.includes("\\Users\\"), `${what}: ${f} holds no drive path`);
      assert.ok(!t.includes(r.clonePath), `${what}: ${f} holds no laptop path (this walk's clone)`);
    }
  }
});

test("N21: the check fails a changed SAMPLE: a file changed (sha256sum -c), a branch turned fault, a RAW line, a step's verdict, the SAMPLE mark taken out (refused in both modes), a file added", () => {
  const c = results3()["preflight as expected"].checks.changed;
  assert.match(c["a file changed, its line not"].sample.line, /^SAMPLE: FAIL: sha256sum -c SHA256SUMS: collect\/judge\.txt: FAILED$/);
  assert.equal(c["a branch made a fault, SHA256SUMS recomputed"].sample.line, `SAMPLE: FAIL: 1 branch(es) not as expected, the first: SAMPLE ${NAMES.indexOf("1a: he types n") + 1}/${NAMES.length} FAULT: 1a: he types n (exit 2)`);
  assert.equal(NAMES.length, 97, "R85 (set 4): 97 walks");
  // R55: a changed RAW line now meets RS's own line first (r1.tar.gz's, collect/tarball.sha256); the expected lines
  // are still checked: the same two lines in another order.
  assert.equal(c["a RAW line changed, SHA256SUMS recomputed"].sample.line, "SAMPLE: FAIL: RAW-SHA256SUMS's r1.tar.gz line differs from RS's (collect/tarball.sha256)");
  assert.equal(c["RAW-SHA256SUMS's lines in another order, SHA256SUMS recomputed"].sample.line, "SAMPLE: FAIL: RAW-SHA256SUMS's lines are not the expected ones");
  assert.equal(c["a step's verdict changed, SHA256SUMS recomputed"].sample.line, "SAMPLE: FAIL: step(s) not passed in summary.txt: PF6 failed");
  assert.equal(c["SAMPLE.txt taken out, SHA256SUMS recomputed"].sample.line, "SAMPLE: FAIL: no SAMPLE mark (SAMPLE.txt): this is not preflight's SAMPLE");
  assert.equal(c["SAMPLE.txt taken out, SHA256SUMS recomputed"].results.line, "RESULTS: FAIL: this is a SAMPLE, not a run's results file", "its other SAMPLE files and lines still refuse it as a results file");
  assert.equal(c["a file added, SHA256SUMS recomputed"].sample.line, "SAMPLE: FAIL: a file not on the SAMPLE's list: notes.txt");
  for (const [k, v] of Object.entries(c)) assert.equal(v.results.ok, false, `${k}: never a results file`);
});

test("R54 and PF14: the SAMPLE needs PF1 to PF5 and PF7 and a walk that ran to its end; PF5 failed prints 'Not run: PF14, because PF5 failed.' and no file; PF6 failed still makes it, and the last line counts one failure and names it; row 23's redaction with a vms.txt holding neither walk address passes (the SAMPLE holds none)", () => {
  const r5 = results3()["PF5 failed: the SAMPLE not run"];
  assert.equal(r5.code, 1);
  assert.ok(r5.printed.includes(notRun("PF14", "PF5")) && r5.printed.includes(notRun("PF13", "PF5")));
  assert.equal(r5.verdicts.PF14, "not run");
  assert.equal(r5.sampleMade, false);
  assert.equal(r5.failures, 3, "PF5, PF13 and PF14");
  assert.equal(r5.printed.at(-1), closingFailed(3, samplePath(r5)));
  assert.ok(!r5.files.some((f) => f.endsWith("npt-r1-SAMPLE.zip")), "no SAMPLE file");
  const r6 = results3()["PF6 failed: the SAMPLE made, one failure"];
  assert.equal(r6.code, 1);
  assert.equal(r6.verdicts.PF14, "passed");
  assert.equal(r6.sampleMade, true);
  assert.equal(r6.printed.at(-1), closingFailed(1, samplePath(r6)));
  assert.equal(r6.checks.sample.sample.line, "SAMPLE: FAIL: step(s) not passed in summary.txt: PF6 failed", "the container names the failed step from the SAMPLE itself");
  const rv = results3()["vms.txt holds neither walk address"];
  assert.equal(rv.verdicts.PF14, "passed", "row 23 with his own list: the SAMPLE holds none of the walk's addresses");
  assert.equal(rv.verdicts.PF13, "failed", "his list is not the DoH answer's");
  assert.equal(rv.checks.sample.sample.line, "SAMPLE: FAIL: step(s) not passed in summary.txt: PF13 failed");
});

test("a fault the replay finds goes through to the container: a run whose row 1a takes `n` makes PF12 fail on that walk alone, the SAMPLE is still made (the walk ran to its end, R54), and the check names that branch", () => {
  const dir = mkdtempSync(join(tmpdir(), "npt-pf14-fault-"));
  try {
    const copy = join(dir, "r1-run.ps1");
    writeFileSync(copy, mutant(ONE_FAULT[0], ONE_FAULT[1]));
    const r = runWalks([walk("one walk's fault", (s) => { s.steps = ALL; })], copy, "UTC", verdicts)["one walk's fault"];
    assert.equal(r.verdicts.PF12, "failed");
    assert.deepEqual(r.replay.filter((x) => x.why.length).map((x) => x.name), ["1a: he types n"]);
    assert.equal(r.verdicts.PF14, "passed");
    assert.equal(r.printed.at(-1), closingFailed(1, samplePath(r)));
    assert.match(r.checks.sample.sample.line, /^SAMPLE: FAIL: 1 branch\(es\) not as expected, the first: SAMPLE \d+\/97 FAULT: 1a: he types n \(/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("R60: a fault's reason names what differs, never a line's text: a walk whose last screen line is row 24's 'Your results file: <path>' (row 25's Done left out when row 21 copied again) faults with 'last line (line <n>) is not row 25', and neither SAMPLE-branches.txt nor PF12's text holds the path", () => {
  const dir = mkdtempSync(join(tmpdir(), "npt-r60-"));
  try {
    const copy = join(dir, "r1-run.ps1");
    // U8's fix pass, set 2a: R74 ends the budget at the copy that succeeds, so this mutant also keeps it (R74's reset
    // taken out): a copy copied again still leaves Done out.
    const kept = mutant("  Remove-RunKnownHosts -State $State\n  Write-RunLine (Get-RowText -Row '25')\n", "  Remove-RunKnownHosts -State $State\n  if ($null -eq $State.CopyBudget) { Write-RunLine (Get-RowText -Row '25') }\n");
    const reset = "      $State.CopyBudget = $null\n      return\n";
    assert.equal(kept.split(reset).length - 1, 1, "R74's reset occurs once");
    writeFileSync(copy, kept.replace(reset, "      return\n"));
    const r49 = "R49: an scp that fails twice, then copies";
    const r = runWalks([walk("a Done left out", (s) => { s.steps = ALL; s.replayOnly = ["on time", r49]; })], copy, "UTC", verdicts)["a Done left out"];
    const x = r.replay.find((y) => y.name === r49);
    assert.ok(x.last.startsWith("Your results file: "), `its last screen line is row 24's: ${x.last}`);
    assert.ok(x.last.includes(r.clonePath), "that line holds the clone's path");
    assert.equal(x.why.length, 1, x.why.join("; "));
    assert.match(x.why[0], /^last line \(line \d+\) is not row 25$/);
    assert.equal(r.verdicts.PF14, "passed", "the on-time walk is fine, so the SAMPLE is made");
    const branches = r.checks.files["SAMPLE-branches.txt"];
    assert.ok(branches.includes(`FAULT: ${r49} (${x.why[0]})`), branches);
    assert.ok(!branches.includes(r.clonePath) && !branches.includes("Your results file"), "SAMPLE-branches.txt holds no screen line and no path");
    const pf12 = r.printed.filter((l) => l.startsWith(PRE.steps.PF12.text.split("<branch>")[0]));
    assert.ok(pf12.length >= 1 && pf12.every((l) => !l.includes(r.clonePath)), `PF12's text holds no path: ${pf12.join("\n")}`);
    for (const [f, t] of Object.entries(r.checks.files)) assert.ok(!t.includes(r.clonePath), `the SAMPLE's ${f} holds no laptop path`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("R56's L, measured: the longest path a whole preflight (PF1 to PF14, the 97 walks and the SAMPLE) writes below the clone, its start id's process id widened to the data's 10 digits, is exactly the data's L (its longest path's form); m = 259 - 1 - 40 - L from that measured L (R56's bound under R73's real layout, set 2's addendum: no fixed figure), and the ruling's three numbers are R56's", () => {
  const r = results3()["preflight as expected"];
  const b = PRE.pf3_length;
  const pid = r.startId.split("-").at(-1);
  const all = r.files.map((f) => `.gate/${f}`);
  const longest = all.reduce((a, c) => (c.length > a.length ? c : a));
  const widened = longest.length + (b.pid_digits - pid.length);
  assert.ok(all.filter((f) => f.includes(r.startId)).every((f) => f.length + (b.pid_digits - pid.length) <= b.below), "every path of this start, widened, within L");
  assert.equal(widened, b.below, `measured ${longest} (${longest.length} with a ${pid.length}-digit process id)`);
  assert.equal(longest.replace(r.startId, "<id>").replace(/\/w\d\d\//, "/w<nn>/").replace(/npt-results-raw\/[0-9a-f]{16}\//, "npt-results-raw/<k>/"), b.longest.replaceAll("\\", "/").replace(/s20261209T100000Z-4{10}/, "<id>").replace("/w99/", "/w<nn>/").replace("npt-results-raw/0123456789abcdef/", "npt-results-raw/<k>/"), "the measured longest path is the data's");
  // R56's bound under R73's real layout (the advisor agent's ruling, set 2's addendum): R56's "128 below .gate\\" is
  // replaced by the computed L; m = 259 - 1 - 40 - L from it, never a fixed number. The formula's numbers are the
  // ruling's own (commands.json's ruling_u8_changes) and R56's (the data's limit, sep and rs_names).
  const ruled = DATA.ruling_u8_changes.find((c) => c.ruling === "R56's bound under R73's real layout (set 2's addendum)");
  assert.deepEqual(ruled.formula, [b.limit, b.sep, b.rs_names], "the ruling's 259, 1 and 40 are R56's");
  assert.equal(b.max_clone, ruled.formula[0] - ruled.formula[1] - ruled.formula[2] - widened, "m = 259 - 1 - 40 - L, L the measured one");
  console.log(`# R56: L = ${b.below} below the clone (${b.below_gate} below .gate\\) with a 10-digit process id, its longest ${b.longest}; measured here ${longest.length} with a ${pid.length}-digit id; m = ${b.max_clone} (259 - 1 - 40 - L)`);
});

test("the checker's own names are r1-run.ps1's: the ping lines' file and N27's four saved outputs are exactly its Save-RunOutput names", () => {
  const names = [...readFileSync(PS1, "utf8").matchAll(/Save-RunOutput -State \$State -Name '([^']+)'/g)].map((m) => m[1]).sort();
  assert.deepEqual(names, [SCRIPT_NAMES.ping, ...SCRIPT_NAMES.saved].sort());
});

test("each SAMPLE rule's check bites: a copy of r1-run.ps1 with PF14's preconditions, its mark, its verdict lines, its archive name or its SAMPLE stamp changed ends otherwise (R54, N21, N22)", () => {
  const onTime = (name, more = (s) => s) => walk(name, (s) => { s.steps = ALL; s.replayOnly = ["on time"]; more(s); });
  const cases = [
    { rule: "R54: PF14 needs PF1-PF5 and PF7", from: "  if ($Step -ceq 'PF14') { return @(@($script:Pre.sample_needs) + @('PF12')) }\n", to: "", w: onTime("PF5 failed", (s) => { s.vms = null; }), bites: (r) => r.verdicts.PF14 !== "not run" },
    { rule: "R54: PF14 needs the walk to have run to its end", from: "if ($n -ceq 'PF12' -and $id -ceq 'PF14') { $fine = $Pf.WalkEnded }", to: "if ($n -ceq 'PF12' -and $id -ceq 'PF14') { $fine = $true }", w: walk("PF12 left out", (s) => { s.steps = ALL.filter((x) => x !== "PF12"); }), bites: (r) => r.verdicts.PF14 !== "not run" },
    { rule: "N21: the SAMPLE mark", from: "  Write-RunFile -Path ([System.IO.Path]::Combine($st.Results, 'SAMPLE.txt')) -Lines ([string[]]$mark)\n", to: "", w: onTime("no mark"), bites: (r) => r.checks.sample.sample.line === "SAMPLE: FAIL: no SAMPLE mark (SAMPLE.txt): this is not preflight's SAMPLE" && r.checks.sample.results.ok === false },
    { rule: "R54: the SAMPLE's archive by its own name", from: "  Invoke-Row24 -State $State -ArchiveName 'npt-r1-SAMPLE.zip'", to: "  Invoke-Row24 -State $State", w: onTime("run's archive name"), bites: (r) => r.sampleMade && !r.files.includes(`${r.folder}/npt-r1-SAMPLE.zip`) },
    { rule: "N22: run's lines in the SAMPLE stamped", from: "    Write-PreflightLine ('SAMPLE ' + $Line)", to: "    Write-PreflightLine $Line", w: onTime("unstamped"), bites: (r) => r.printed.some((l) => l.startsWith("Your results file:")) },
    { rule: "R54: summary.txt carries every step's verdict", from: "  foreach ($k in $Pf.Verdicts.Keys) { $named.Add([string]$k + ': ' + [string]$Pf.Verdicts[$k]) }\n", to: "", w: walk("no verdicts", (s) => { s.steps = ALL; }), bites: (r) => r.checks.sample.sample.ok === false && /step\(s\) not passed in summary\.txt: PF1 missing/.test(r.checks.sample.sample.line) },
  ];
  const missed = [];
  for (const m of cases) {
    const dir = mkdtempSync(join(tmpdir(), "npt-pf14-mut-"));
    try {
      const copy = join(dir, "r1-run.ps1");
      writeFileSync(copy, mutant(m.from, m.to));
      const r = runWalks([m.w], copy, "UTC", verdicts)[m.w.name];
      if (!m.bites(r)) missed.push(`${m.rule}: not caught`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
  assert.deepEqual(missed, []);
});

test("PF14's own failure prints its text: an on-time walk that ended otherwise (run's row 9 changed) leaves nothing to make the SAMPLE from; a SAMPLE row that stops (row 24's archive in a folder that is not there) is PF14's text, and run's delete texts never reach his screen", () => {
  const onTime = (name) => walk(name, (s) => { s.steps = ALL; s.replayOnly = ["on time"]; });
  const delText = /Delete LG/;
  const a = runMutant(mutant(...ROW9_CHANGED), onTime("the on-time walk ended otherwise"));
  assert.equal(a.code, 1);
  assert.deepEqual([a.verdicts.PF12, a.verdicts.PF14], ["failed", "failed"]);
  const i = a.printed.indexOf(failed("PF14"));
  assert.ok(i > 0 && a.printed[i + 1] === text("PF14"), "PF14's text after its failed line");
  assert.equal(a.failures, 2);
  assert.equal(a.printed.at(-1), closingFailed(2, samplePath(a)));
  assert.ok(!a.files.some((f) => f.endsWith("npt-r1-SAMPLE.zip")), "no SAMPLE file");
  const b = runMutant(mutant("  Invoke-Row24 -State $State -ArchiveName 'npt-r1-SAMPLE.zip'", "  Invoke-Row24 -State $State -ArchiveName ('no-such-folder' + [string][System.IO.Path]::DirectorySeparatorChar + 'npt-r1-SAMPLE.zip')"), onTime("a SAMPLE row stops"));
  assert.equal(b.code, 1);
  assert.deepEqual([b.verdicts.PF12, b.verdicts.PF14], ["passed", "failed"]);
  assert.equal(b.printed[b.printed.indexOf(failed("PF14")) + 1], text("PF14"));
  assert.equal(b.failures, 1);
  assert.equal(b.printed.at(-1), closingFailed(1, samplePath(b)));
  for (const r of [a, b]) assert.ok(!r.printed.some((l) => delText.test(l)), "no line telling him to delete a machine");
  assert.deepEqual(b.console, [], "a row's stop is PF14's, never R52's");
});

// ---- U8's fix pass, set 3a: the container's checker's four guards (R71, Q4 = SEC-U8-2) -------------------------------
// Each archive is built as the tests above build theirs: real files in a folder, SHA256SUMS written by resum() (or by
// hand where a link must not be read), then Info-ZIP's zip (-X -D; -y keeps a link as a link). The forms zip cannot
// write (another "made by" host, the PowerShell 5.1 form, a declared size) are its central directory changed in place
// (cdPatch). The cases that turn on the unzip on PATH or on the temporary folder run the checker as a program, PATH
// and TMPDIR set in the test's own spawn options: the plain Info-ZIP /usr/bin/unzip first (this container's
// /usr/local/bin/unzip wrapper saves an outside link as a plain file), and, where nothing may be unpacked, a TMPDIR
// that does not exist (the checker's one temporary folder is its unpack folder, made just before the unpack: a checker
// that reached it would stop with an error, never with a verdict). The checker is the one beside these tests.
const CHECKER = join(BASE, "tools", "check-results.mjs");
const R71D = DATA.ruling_u8_changes.find((c) => c.ruling === "R71");
const T71 = R71D.texts;
const PLAIN_PATH = `/usr/bin:${process.env.PATH}`;
const MIN71 = { "summary.txt": "builds: x\n", "RAW-SHA256SUMS": "", "RS-LINES": "" };
const sha71 = (t) => createHashHex(Buffer.from(t));
/** A verdict line: the mode's FAIL, then the text with its <name>, <n> or <program> put in. */
const refused = (mode, t, fill = {}) => `${mode === "sample" ? "SAMPLE" : "RESULTS"}: FAIL: ${Object.entries(fill).reduce((s, [k, v]) => s.split(k).join(v), t)}`;
/** A new folder holding `files` (relative name: text); SHA256SUMS written over them unless `sums` is false. */
function folder71(files, sums = true) {
  const d = mkdtempSync(join(tmpdir(), "npt-r71-"));
  for (const [f, t] of Object.entries(files)) { mkdirSync(dirname(join(d, f)), { recursive: true }); writeFileSync(join(d, f), t); }
  if (sums) resum(d);
  return d;
}
/** zip -q -r -X -D (and -y: a link kept as a link) of a folder, into `<folder>.zip` beside it. */
function zip71(d, y = false) {
  const z = `${d}.zip`;
  const r = spawnSync("zip", ["-q", "-r", "-X", "-D", ...(y ? ["-y"] : []), z, "."], { cwd: d, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return z;
}
/** An archive's central directory changed in place: f(its bytes, the offset of an entry's header, the entry's name). */
function cdPatch(z, f) {
  const b = readFileSync(z);
  let e = b.length - 22;
  while (e >= 0 && b.readUInt32LE(e) !== 0x06054b50) e--;
  assert.ok(e >= 0, "the end of central directory record");
  let p = b.readUInt32LE(e + 16);
  for (let i = 0; i < b.readUInt16LE(e + 10); i++) {
    assert.equal(b.readUInt32LE(p), 0x02014b50, "a central directory header");
    const nl = b.readUInt16LE(p + 28);
    f(b, p, b.toString("latin1", p + 46, p + 46 + nl));
    p += 46 + nl + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32);
  }
  writeFileSync(z, b);
  return z;
}
/** The checker as a program (node check-results.mjs <mode> <zip>), PATH and TMPDIR given in its spawn options. */
function cli71(zip, { mode = "results", path, tmp } = {}) {
  const env = { ...process.env };
  if (path) env.PATH = path;
  if (tmp) env.TMPDIR = tmp;
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [CHECKER, mode, zip], { encoding: "utf8", env, timeout: 150000 });
  return { status: r.status, out: (r.stdout ?? "").replace(/\n$/, ""), err: r.stderr ?? "", ms: Date.now() - t0 };
}
/** unzip -Z -l's entry lines (its header and trailer cut). */
const listing71 = (z) => spawnSync("unzip", ["-Z", "-l", z], { encoding: "utf8" }).stdout.replace(/\n$/, "").split("\n").slice(2, -1);
const both71 = (z) => ({ results: check("results", z).line, sample: check("sample", z).line });
const tidy71 = (...ds) => { for (const d of ds) { rmSync(d, { recursive: true, force: true }); rmSync(`${d}.zip`, { force: true }); } };
/** The PowerShell 5.1 form of an archive r1-run.ps1's Write-ResultsArchive wrote here under pwsh 7.7 (.NET on Linux:
 * "made by" Unix 2.0, mode bits 0100644): .NET Framework's ZipArchive, which his 5.1 runs, writes the same entries
 * "made by" FAT (host 0, its version needed) with no attributes (0). Its listing before and after, and its verdicts
 * in both modes, in process and as a program with the plain unzip first on PATH. */
function ps51Checks(zip) {
  const d = mkdtempSync(join(tmpdir(), "npt-ps51-"));
  try {
    const z = join(d, "npt-r1-ps51.zip");
    writeFileSync(z, readFileSync(zip));
    const before = listing71(z);
    cdPatch(z, (b, p) => { b.writeUInt16LE(b.readUInt16LE(p + 6) & 0xff, p + 4); b.writeUInt32LE(0, p + 38); });
    return { before, listing: listing71(z), sample: check("sample", z), results: check("results", z), plain: { sample: cli71(z, { mode: "sample", path: PLAIN_PATH }), results: cli71(z, { path: PLAIN_PATH }) } };
  } finally {
    rmSync(d, { recursive: true, force: true });
  }
}

test("R71 binds byte for byte: the checker's texts, caps and spawn bounds are commands.json's R71 record (gen-data reads them from the ruling), and its one spawnSync carries both bounds, so every program it runs (unzip three times, sha256sum once) has them", () => {
  assert.deepEqual(R71, { texts: R71D.texts, caps: R71D.caps, spawn: R71D.spawn });
  assert.deepEqual([R71D.caps, R71D.spawn], [{ entries: 2000, bytes: 268435456 }, { timeout: 60000, maxBuffer: 16777216 }]);
  assert.equal(R71D.listing, "unzip -Z");
  const src = readFileSync(CHECKER, "utf8");
  assert.equal([...src.matchAll(/spawnSync\(/g)].length, 1, "one spawnSync call");
  assert.ok(src.includes('spawnSync(program, args, { ...opts, timeout: R71.spawn.timeout, maxBuffer: R71.spawn.maxBuffer, killSignal: "SIGKILL" })'), "both bounds, after the caller's options");
  assert.deepEqual([...src.matchAll(/\brun\("(unzip|sha256sum)", \[([^\]]*)\]/g)].map((m) => `${m[1]} ${m[2]}`), ['unzip "-Z1", zip', 'unzip "-Z", "-l", zip', 'unzip "-q", zip, "-d", at', 'sha256sum "-c", "SHA256SUMS"']);
});

test("R71 (a): a link entry is refused before any unpack, in both modes, with either unzip (u8-security.md's out-abs.zip: RAW-SHA256SUMS a link to an outside file whose hash SHA256SUMS holds): with a TMPDIR that does not exist, the verdict is the link's text and nothing else (no unpack folder was ever made), and the outside file's text is never quoted. The control, a VMS-host link the listing cannot show (its first column is VMS's own), gives (b)'s text under the plain unzip and passes under the wrapper (saved as a plain file holding its target): the PATH setting took", () => {
  const dir = mkdtempSync(join(tmpdir(), "npt-r71-link-"));
  const canary = join(dir, "secret.txt");
  const secret = "TOPSECRET-canary-1234 not a sum line\n";
  const d = folder71({ "summary.txt": "builds: x\n", "RS-LINES": "" }, false);
  const v = folder71({ ...MIN71, "collect/.keep-folder": "" }, false);
  try {
    writeFileSync(canary, secret);
    symlinkSync(canary, join(d, "RAW-SHA256SUMS"));
    writeFileSync(join(d, "SHA256SUMS"), `${[`${sha71(secret)}  RAW-SHA256SUMS`, `${sha71("")}  RS-LINES`, `${sha71("builds: x\n")}  summary.txt`].join("\n")}\n`);
    const z = zip71(d, true);
    assert.ok(listing71(z).some((l) => l.startsWith("lrwxrwxrwx") && l.endsWith(" RAW-SHA256SUMS")), "zip -y stored the link as a link");
    const none = join(dir, "no-tmp-here");
    for (const mode of ["results", "sample"]) for (const [unzip, path] of [["the plain unzip", PLAIN_PATH], ["the wrapper", undefined]]) {
      const r = cli71(z, { mode, path, tmp: none });
      assert.deepEqual([r.status, r.out, r.err], [1, refused(mode, T71.link), ""], `${mode}, ${unzip}`);
      assert.ok(!existsSync(none) && !r.out.includes("TOPSECRET"), `${mode}, ${unzip}: nothing unpacked, nothing quoted`);
    }
    // The control: collect/judge.txt a link to the canary file, stored with VMS as its "made by" host.
    rmSync(join(v, "collect", ".keep-folder"));
    symlinkSync(canary, join(v, "collect", "judge.txt"));
    writeFileSync(join(v, "SHA256SUMS"), `${[`${sha71("")}  RAW-SHA256SUMS`, `${sha71("")}  RS-LINES`, `${sha71(canary)}  collect/judge.txt`, `${sha71("builds: x\n")}  summary.txt`].join("\n")}\n`);
    const vz = cdPatch(zip71(v, true), (b, p, n) => { if (n === "collect/judge.txt") b.writeUInt8(2, p + 5); });
    assert.match(listing71(vz).find((l) => l.endsWith(" collect/judge.txt")), /^RWED,RWED,RWED +vms /, "the listing's first column is VMS's own: no `l` to see");
    const plain = cli71(vz, { path: PLAIN_PATH });
    assert.deepEqual([plain.status, plain.out], [1, refused("results", T71.not_regular, { "<name>": "collect/judge.txt" })], "the plain unzip restored the link");
    assert.ok(!plain.out.includes("TOPSECRET"));
    // The unzip first on this process's PATH, read by what it does: this container's wrapper saves the outside link as
    // a plain file holding its target (then the archive passes); a plain Info-ZIP unzip restores the link ((b)'s text).
    const x = join(dir, "default-unzip");
    assert.equal(spawnSync("unzip", ["-q", vz, "-d", x], { encoding: "utf8" }).status, 0);
    const saved = lstatSync(join(x, "collect", "judge.txt")).isFile();
    const wrap = cli71(vz);
    if (saved) assert.match(wrap.out, /^RESULTS: PASS: [0-9a-f]{64}; sha256sum -c SHA256SUMS: 4 files OK; RAW-SHA256SUMS: no tarball$/, "the wrapper saved it as a plain file holding its target");
    else assert.deepEqual([wrap.status, wrap.out], [1, plain.out], "the default unzip is a plain one: the link restored, (b)'s text");
    assert.notEqual(saved, lstatSync(join(x, "collect", "judge.txt")).isSymbolicLink(), "a plain file or a link, nothing else");
  } finally {
    tidy71(d, v);
    rmSync(dir, { recursive: true, force: true });
  }
});

test("R71 (a): more than 2,000 entries is refused before any unpack, in both modes; exactly 2,000 passes", () => {
  const n71 = (n) => { const f = { ...MIN71 }; for (let i = 0; i < n - 4; i++) f[`collect/f${String(i).padStart(4, "0")}.txt`] = `${i}\n`; return f; };
  const over = folder71(n71(2001));
  const at = folder71(n71(2000));
  try {
    const zo = zip71(over);
    const za = zip71(at);
    assert.deepEqual([listing71(zo).length, listing71(za).length], [2001, 2000]);
    assert.deepEqual(both71(zo), { results: refused("results", T71.entries), sample: refused("sample", T71.entries) });
    const none = join(over, "no-tmp-here");
    const r = cli71(zo, { path: PLAIN_PATH, tmp: none });
    assert.deepEqual([r.status, r.out, r.err, existsSync(none)], [1, refused("results", T71.entries), "", false], "before any unpack");
    assert.match(check("results", za).line, /^RESULTS: PASS: [0-9a-f]{64}; sha256sum -c SHA256SUMS: 1999 files OK; RAW-SHA256SUMS: no tarball$/);
  } finally {
    tidy71(over, at);
  }
});

test("R71 (a): a declared total over 256 MB (268,435,456 bytes) is refused before any unpack, in both modes, from the central directory's sizes (nothing near 256 MB is written): two entries each declaring about 128 MB, together one byte over; a total of exactly 268,435,456 is not the cap's refusal", () => {
  const made = [];
  const declare = (total) => {
    const d = folder71({ ...MIN71, "collect/a.bin": "a\n", "collect/b.bin": "b\n" });
    made.push(d);
    const rest = readdirSync(d, { recursive: true }).filter((f) => statSync(join(d, f)).isFile() && !/^collect\/[ab]\.bin$/.test(f)).reduce((s, f) => s + statSync(join(d, f)).size, 0);
    const a = Math.floor((total - rest) / 2);
    const size = { "collect/a.bin": a, "collect/b.bin": total - rest - a };
    assert.ok(size["collect/a.bin"] < R71D.caps.bytes && size["collect/b.bin"] < R71D.caps.bytes, "each entry under the cap");
    return cdPatch(zip71(d), (b, p, n) => { if (n in size) b.writeUInt32LE(size[n], p + 24); });
  };
  try {
    const over = declare(R71D.caps.bytes + 1);
    const atCap = declare(R71D.caps.bytes);
    const total = (z) => Number(spawnSync("unzip", ["-Z", "-l", z], { encoding: "utf8" }).stdout.trimEnd().split("\n").at(-1).match(/^\d+ files, (\d+) bytes uncompressed/)[1]);
    assert.deepEqual([total(over), total(atCap)], [268435457, 268435456]);
    assert.deepEqual(both71(over), { results: refused("results", T71.bytes), sample: refused("sample", T71.bytes) });
    const none = join(made[0], "no-tmp-here");
    const r = cli71(over, { path: PLAIN_PATH, tmp: none });
    assert.deepEqual([r.status, r.out, r.err, existsSync(none)], [1, refused("results", T71.bytes), "", false], "before any unpack");
    const v = both71(atCap);
    assert.ok(v.results !== refused("results", T71.bytes) && v.sample !== refused("sample", T71.bytes), `at the cap: ${v.results}`);
    console.log(`# R71 (a) at exactly 268,435,456 declared bytes (two stored entries declaring more than they hold): ${v.results}`);
  } finally {
    tidy71(...made);
  }
});

test("R71 (b): after the unpack, lstat on every path: a link the listing cannot show (a VMS-host entry whose attributes say link, restored by both unzips; its target inside the folder) is refused as no regular file, in both modes, with either unzip, and is never read through; with R61's drive path planted in another file, R61's refusal comes first, so the name waits for it", () => {
  const mk = (summary) => {
    const d = folder71({ ...MIN71, "summary.txt": summary, "collect/.keep-folder": "" }, false);
    rmSync(join(d, "collect", ".keep-folder"));
    symlinkSync(join("..", "summary.txt"), join(d, "collect", "judge.txt"));
    writeFileSync(join(d, "SHA256SUMS"), `${[`${sha71("")}  RAW-SHA256SUMS`, `${sha71("")}  RS-LINES`, `${sha71(summary)}  collect/judge.txt`, `${sha71(summary)}  summary.txt`].join("\n")}\n`);
    return d;
  };
  const d = mk("builds: x\n");
  const d61 = mk("builds: x\nthe clone: D:\\work\\Shamble-Frontlines\n");
  try {
    const vms = (x) => cdPatch(zip71(x, true), (b, p, n) => { if (n === "collect/judge.txt") b.writeUInt8(2, p + 5); });
    const z = vms(d);
    const z61 = vms(d61);
    assert.match(listing71(z).find((l) => l.endsWith(" collect/judge.txt")), /^RWED,RWED,RWED +vms /, "(a) has no `l` to see");
    const want = (mode) => refused(mode, T71.not_regular, { "<name>": "collect/judge.txt" });
    assert.deepEqual(both71(z), { results: want("results"), sample: want("sample") }, "the wrapper keeps an inside link: (b)");
    const r = cli71(z, { path: PLAIN_PATH });
    assert.deepEqual([r.status, r.out], [1, want("results")], "the plain unzip");
    const r61 = "a file holds a Windows drive path or \\Users\\ (R61): summary.txt, line 2";
    assert.deepEqual(both71(z61), { results: `RESULTS: FAIL: ${r61}`, sample: `SAMPLE: FAIL: ${r61}` }, "R61 first: the link's name is not printed before it");
  } finally {
    tidy71(d, d61);
  }
});

test("R71 (c): a SHA256SUMS line that is not one hash and one name is refused by its number, in both modes, before sha256sum -c: one space, a binary-mode `*`, capital hex digits, a hash with no name, an empty line, a CR at the end", () => {
  const base71 = folder71(MIN71);
  const ls = readFileSync(join(base71, "SHA256SUMS"), "utf8").trimEnd().split("\n");
  assert.deepEqual(ls.map((l) => l.slice(66)), ["RAW-SHA256SUMS", "RS-LINES", "summary.txt"]);
  const cases = [
    ["one space", 2, (x) => { x[1] = x[1].replace("  ", " "); }],
    ["a binary-mode *", 3, (x) => { x[2] = x[2].replace("  ", " *"); }],
    ["capital hex digits", 1, (x) => { x[0] = x[0].slice(0, 64).toUpperCase() + x[0].slice(64); }],
    ["a hash with no name", 3, (x) => { x[2] = `${x[2].slice(0, 64)}  `; }],
    ["an empty line", 2, (x) => { x.splice(1, 0, ""); }],
    ["a CR at the end", 1, (x) => { x[0] = `${x[0]}\r`; }],
  ];
  const made = [base71];
  try {
    for (const [what, n, edit] of cases) {
      const d = folder71(MIN71, false);
      made.push(d);
      const x = [...ls];
      edit(x);
      writeFileSync(join(d, "SHA256SUMS"), `${x.join("\n")}\n`);
      assert.deepEqual(both71(zip71(d)), { results: refused("results", T71.line, { "<n>": String(n) }), sample: refused("sample", T71.line, { "<n>": String(n) }) }, what);
    }
  } finally {
    tidy71(...made);
  }
});

test("R71 (c): SHA256SUMS naming a file the archive does not hold is refused by its line, in both modes, before sha256sum -c reads anything (u8-security.md's o-* archives): /etc/hostname with its real hash and with a guess, an absent absolute container path and /dev/zero all give the same text, so no answer tells what the container holds, and /dev/zero's within seconds (no hang); a folder of the archive is no file either", () => {
  const recipe = (path, claim) => {
    const files = { "summary.txt": "builds: x\n", "RS-LINES": "", "RAW-SHA256SUMS": "" };
    const d = folder71(files, false);
    writeFileSync(join(d, "SHA256SUMS"), `${[...Object.entries(files).map(([n, t]) => `${sha71(t)}  ${n}`), `${claim}  ${path}`].join("\n")}\n`);
    return d;
  };
  const zero = "0".repeat(64);
  const cases = { "o-real": ["/etc/hostname", createHashHex(readFileSync("/etc/hostname"))], "o-guess": ["/etc/hostname", zero], "o-none": ["/root/no-such-file-here", zero], "o-zero": ["/dev/zero", zero] };
  const made = [];
  try {
    for (const [name, [path, claim]] of Object.entries(cases)) {
      const d = recipe(path, claim);
      made.push(d);
      const z = zip71(d);
      assert.deepEqual(both71(z), { results: refused("results", T71.not_held, { "<n>": "4" }), sample: refused("sample", T71.not_held, { "<n>": "4" }) }, name);
      const r = cli71(z, { path: PLAIN_PATH });
      assert.deepEqual([r.status, r.out], [1, refused("results", T71.not_held, { "<n>": "4" })], `${name}, as a program`);
      assert.ok(r.ms < 20000, `${name}: answered in ${r.ms} ms`);
    }
    const f = folder71({ ...MIN71, "collect/judge.txt": "judge\n" });
    made.push(f);
    writeFileSync(join(f, "SHA256SUMS"), `${readFileSync(join(f, "SHA256SUMS"), "utf8")}${zero}  collect\n`);
    assert.equal(check("results", zip71(f)).line, refused("results", T71.not_held, { "<n>": "5" }), "a folder");
  } finally {
    tidy71(...made);
  }
});

test("R71 (c): an archive file SHA256SUMS does not list is refused by its name, in both modes, before sha256sum -c; with R61's \\Users\\ in that file, R61's refusal comes first (the name is printed only after it)", () => {
  const d = folder71(MIN71);
  const d61 = folder71(MIN71);
  try {
    mkdirSync(join(d, "collect"));
    writeFileSync(join(d, "collect", "judge.txt"), "judge\n");
    mkdirSync(join(d61, "collect"));
    writeFileSync(join(d61, "collect", "judge.txt"), "home: \\Users\\someone\n");
    const want = (mode) => refused(mode, T71.not_listed, { "<name>": "collect/judge.txt" });
    assert.deepEqual(both71(zip71(d)), { results: want("results"), sample: want("sample") });
    const r61 = "a file holds a Windows drive path or \\Users\\ (R61): collect/judge.txt, line 1";
    assert.deepEqual(both71(zip71(d61)), { results: `RESULTS: FAIL: ${r61}`, sample: `SAMPLE: FAIL: ${r61}` });
  } finally {
    tidy71(d, d61);
  }
});

test("R71 (d): a program that does not finish in 60 s (a stand-in sha256sum first on PATH, which never ends on its own) is ended at 60 s and refused with its text; the stand-in is gone after it (SIGKILL), and the checker answered between 60 and 90 s", () => {
  const dir = mkdtempSync(join(tmpdir(), "npt-r71-late-"));
  const d = folder71(MIN71);
  try {
    const bin = join(dir, "bin");
    mkdirSync(bin);
    const pidFile = join(dir, "pid");
    writeFileSync(join(bin, "sha256sum"), `#!${process.execPath}\nrequire("fs").writeFileSync(${JSON.stringify(pidFile)}, String(process.pid));\nsetTimeout(() => {}, 600000);\n`);
    chmodSync(join(bin, "sha256sum"), 0o755);
    const r = cli71(zip71(d), { path: `${bin}:${process.env.PATH}` });
    assert.deepEqual([r.status, r.out], [1, refused("results", T71.timeout, { "<program>": "sha256sum" })], r.err);
    assert.ok(r.ms >= 60000 && r.ms < 90000, `answered in ${r.ms} ms`);
    const pid = Number(readFileSync(pidFile, "utf8"));
    assert.throws(() => process.kill(pid, 0), { code: "ESRCH" }, "the stand-in was ended");
    console.log(`# R71 (d): the stand-in sha256sum ended, the checker answered in ${(r.ms / 1000).toFixed(1)} s`);
  } finally {
    tidy71(d);
    rmSync(dir, { recursive: true, force: true });
  }
});

test("R71 (d)'s maxBuffer: a program's output up to 16 MiB is read whole (a stand-in sha256sum printing 2 MiB of OK lines passes, where Node's default 1 MiB would end it), and one over 16 MiB ends that program without the timeout's text (17 MiB: sha256sum -c's own failure)", () => {
  const dir = mkdtempSync(join(tmpdir(), "npt-r71-buf-"));
  const d = folder71(MIN71);
  try {
    const z = zip71(d);
    const out = {};
    for (const mib of [2, 17]) {
      const bin = join(dir, `bin${mib}`);
      mkdirSync(bin);
      writeFileSync(join(bin, "sha256sum"), `#!${process.execPath}\nprocess.stdout.write("summary.txt: OK\\n".repeat(${mib} * 65536));\n`);
      chmodSync(join(bin, "sha256sum"), 0o755);
      out[mib] = cli71(z, { path: `${bin}:${process.env.PATH}` });
    }
    assert.match(out[2].out, /^RESULTS: PASS: [0-9a-f]{64}; sha256sum -c SHA256SUMS: 3 files OK; RAW-SHA256SUMS: no tarball$/, out[2].err);
    assert.equal(out[17].status, 1);
    assert.ok(out[17].out.startsWith("RESULTS: FAIL: sha256sum -c SHA256SUMS: ") && !out[17].out.includes("did not finish"), out[17].out);
  } finally {
    tidy71(d);
    rmSync(dir, { recursive: true, force: true });
  }
});

test("R71's names rule before the unpack: an entry whose name is no plain relative path and holds R61's drive path or \\Users\\ is named by its number in unzip -Z1's list, never by its name; any other bad name is printed as before", () => {
  const d = folder71({ ...MIN71, "C:\\Users\\someone\\notes.txt": "x\n" });
  const u = folder71({ ...MIN71, "home\\Users\\someone.txt": "x\n" });
  const s = folder71({ ...MIN71, "a b.txt": "x\n" });
  try {
    for (const [x, name] of [[d, "C:\\Users\\someone\\notes.txt"], [u, "home\\Users\\someone.txt"]]) {
      const z = zip71(x);
      const n = spawnSync("unzip", ["-Z1", z], { encoding: "utf8" }).stdout.split("\n").indexOf(name) + 1;
      assert.ok(n > 0, `zip kept the name as it is: ${name}`);
      const v = both71(z);
      assert.deepEqual(v, { results: `RESULTS: FAIL: an entry is no plain relative path: entry ${n}, whose name holds a Windows drive path or \\Users\\ (R61)`, sample: `SAMPLE: FAIL: an entry is no plain relative path: entry ${n}, whose name holds a Windows drive path or \\Users\\ (R61)` });
      assert.ok(!v.results.includes("someone"), "the name is never printed");
    }
    assert.equal(check("results", zip71(s)).line, "RESULTS: FAIL: an entry is no plain relative path: a b.txt");
  } finally {
    tidy71(d, u, s);
  }
});

test("reading (R71 (a)): the cap reads the declared sizes. An entry whose declared size lies low (5 MiB of zeros, deflated, declaring 10 bytes in its central and local headers) passes the cap, and Debian's unzip 6.0 still writes all of it (exit 0, its CRC holds), so the archive passes: the cap bounds an honest archive, not a lying one (the time bound still ends a long unpack at 60 s)", () => {
  const d = folder71({ ...MIN71, "collect/z.bin": Buffer.alloc(5 * 1024 * 1024) });
  const x = mkdtempSync(join(tmpdir(), "npt-r71-lie-"));
  try {
    const z = cdPatch(zip71(d), (b, p, n) => { if (n === "collect/z.bin") { b.writeUInt32LE(10, p + 24); b.writeUInt32LE(10, b.readUInt32LE(p + 42) + 22); } });
    assert.match(listing71(z).find((l) => l.endsWith(" collect/z.bin")), /^-rw-r--r-- +3\.0 unx +10 /, "its listing declares 10 bytes");
    const un = spawnSync("/usr/bin/unzip", ["-q", z, "-d", x], { encoding: "utf8" });
    assert.deepEqual([un.status, statSync(join(x, "collect", "z.bin")).size], [0, 5 * 1024 * 1024], "the plain unzip writes all of it");
    const v = check("results", z).line;
    assert.match(v, /^RESULTS: PASS: [0-9a-f]{64}; sha256sum -c SHA256SUMS: 4 files OK; RAW-SHA256SUMS: no tarball$/);
    console.log(`# reading (R71 (a)): an entry declaring 10 bytes unpacks to ${5 * 1024 * 1024}; the verdict: ${v}`);
  } finally {
    tidy71(d);
    rmSync(x, { recursive: true, force: true });
  }
});

test("R71 and his PowerShell 5.1's archives: the SAMPLE and the run's results file as r1-run.ps1's Write-ResultsArchive wrote them, put in the form .NET Framework writes (made by FAT, no attributes, so unzip -Z prints each entry's first column otherwise), pass in their modes, in process and with the plain unzip; the SAMPLE is still refused as a results file and the results file as a SAMPLE", () => {
  const r = results3()["preflight as expected"];
  for (const [what, p, mode] of [["the SAMPLE", r.checks.ps51, "sample"], ["the run's results file", r.checks.run.ps51, "results"]]) {
    const M = mode === "sample" ? "SAMPLE" : "RESULTS";
    assert.ok(p.before.length > 4 && p.before.every((l) => /^-rw-r--r-- +2\.0 unx /.test(l)), `${what}: pwsh 7.7 wrote Unix's form`);
    assert.ok(p.listing.length === p.before.length && p.listing.every((l) => /^-rw---- +2\.0 fat /.test(l)), `${what}: now FAT's form (${p.listing[0]})`);
    assert.equal(p[mode].ok, true, `${what}: ${p[mode].line}`);
    assert.match(p[mode].line, new RegExp(`^${M}: PASS: [0-9a-f]{64}; `));
    assert.deepEqual([p.plain[mode].status, p.plain[mode].out], [0, p[mode].line], `${what}: the plain unzip, as a program`);
  }
  assert.equal(r.checks.ps51.results.line, "RESULTS: FAIL: this is a SAMPLE, not a run's results file");
  assert.equal(r.checks.run.ps51.sample.line, "SAMPLE: FAIL: no SAMPLE mark (SAMPLE.txt): this is not preflight's SAMPLE");
});

// ---- R1-FIX set 1 ("Ruling: R1's first attempt, row 2's key read and PF15"): PF15 and R82's PF10 keys, on fakes --------
// The proof set R1-FIX's preflight tests (9 to 14) and check-results' (15). PF15 runs on the fake ssh and ssh-keygen
// above: R81's fetch writes the walk's text into its config's known_hosts (GitHub's line by default), (b)'s call writes
// the walk's log (R83's denied line with a CR LF by default), ssh-keygen prints the line's real fingerprint; each call
// is recorded with the config it read, in a file of the test's own outside the clone.
const P15 = PRE.pf15;
const ROWS_JSON = JSON.parse(readFileSync(join(HERE, "rows.json"), "utf8"));
const pf15Text = (k) => text("PF15", { "<what>": P15.what[k] });
const UP_TO_PF15 = ["PF1", "PF2", "PF3", "PF4", "PF5", "PF6", "PF7", "PF8", "PF15"];
const REC = mkdtempSync(join(tmpdir(), "npt-pf15-rec-"));
const recPath = (name) => join(REC, `${name.replace(/[^A-Za-z0-9]+/g, "-")}.jsonl`);
const recOf = (name) => (existsSync(recPath(name)) ? readFileSync(recPath(name), "utf8").trimEnd().split("\n").map((l) => JSON.parse(l)) : []);
const pf15Walk = (name, f = () => {}) => walk(name, (s) => { s.steps = UP_TO_PF15; s.fake.record = recPath(name); f(s); });
const OTHER_GH = `${P15.host} ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI${"QrSt".repeat(10)}Qr1`;
assert.equal(P15.line.split("Vzrm0").length, 2, "one letter of GitHub's key to change the case of");
assert.equal(P15.fingerprint.split("wvvV").length, 2, "one letter of GitHub's fingerprint to change the case of");
// Each failing case, with the <what> texts it must print, in order ((a)'s first).
const PF15_FAILS = {
  "PF15 (a): no file": [(s) => { s.fake.fetchText = null; }, ["a_line"]],
  "PF15 (a): two lines": [(s) => { s.fake.fetchText = `${P15.line}\n${P15.line}\n`; }, ["a_line"]],
  "PF15 (a): another key": [(s) => { s.fake.fetchText = `${OTHER_GH}\n`; }, ["a_key"]],
  "PF15 (a): GitHub's key with one letter's case changed": [(s) => { s.fake.fetchText = `${P15.line.replace("Vzrm0", "VZrm0")}\n`; }, ["a_key"]],
  "PF15 (a): ssh-keygen exits 1": [(s) => { s.fake.keygen = { status: 1, lines: [`256 SHA256:${P15.fingerprint} github.com (ED25519)`] }; }, ["a_fingerprint"]],
  "PF15 (a): another fingerprint": [(s) => { s.fake.keygen = { status: 0, lines: [`256 SHA256:${"B".repeat(43)} github.com (ED25519)`] }; }, ["a_fingerprint"]],
  "PF15 (a): GitHub's fingerprint with one letter's case changed": [(s) => { s.fake.keygen = { status: 0, lines: [`256 SHA256:${P15.fingerprint.replace("wvvV", "wVvV")} github.com (ED25519)`] }; }, ["a_fingerprint"]],
  "PF15 (b): no log": [(s) => { s.fake.logText = null; }, ["b"]],
  "PF15 (b): a log without the denied line": [(s) => { s.fake.logText = "Host key verification failed.\r\n"; }, ["b"]],
  "PF15 (b): a log holding only git@github.com's denied line": [(s) => { s.fake.logText = "git@github.com: Permission denied (publickey).\r\n"; }, ["b"]],
  "PF15: both parts fail": [(s) => { s.fake.fetchText = null; s.fake.logText = null; }, ["a_line", "b"]],
  // R93 (R1-FIX2 test 11): (c), the jump, and (d), the copy, each judged by the fetch known_hosts alone. "No file": the
  // call wrote nothing, so a line left by the part before would pass it; exit 0 never does.
  ...Object.fromEntries([["c", "jump", 255], ["d", "copy", 1]].flatMap(([k, p, st]) => [
    [`PF15 (${k}): no file`, [(s) => { s.fake[`${p}Text`] = null; }, [k]]],
    [`PF15 (${k}): no file, exit 0`, [(s) => { s.fake[`${p}Text`] = null; s.fake[`${p}Exit`] = 0; }, [k]]],
    [`PF15 (${k}): two lines, exit ${st}`, [(s) => { s.fake[`${p}Text`] = `${P15.line}\n${P15.line}\n`; }, [k]]],
    [`PF15 (${k}): another key`, [(s) => { s.fake[`${p}Text`] = `${OTHER_GH}\n`; }, [k]]],
    [`PF15 (${k}): GitHub's key with one letter's case changed`, [(s) => { s.fake[`${p}Text`] = `${P15.line.replace("Vzrm0", "VZrm0")}\n`; }, [k]]],
  ])),
  "PF15: all four parts fail": [(s) => { s.fake.fetchText = null; s.fake.logText = null; s.fake.jumpText = null; s.fake.copyText = null; }, ["a_line", "b", "c", "d"]],
};
const PF15_BAD_BYTE = "PF15 (b): a log with a bad UTF-8 byte, then the denied line";
const PF15_WALKS = [
  pf15Walk("PF15: passes"),
  ...Object.entries(PF15_FAILS).map(([n, [f]]) => pf15Walk(n, f)),
  pf15Walk(PF15_BAD_BYTE, (s) => { s.fake.logBytes = Buffer.concat([Buffer.from([0xff, 0xfe, 0x0a]), Buffer.from(`${P15.denied}\r\n`)]).toString("base64"); }),
  // Test 11: PF8 fails (ssh -V exits 1): PF15 is not run, and PF14 still runs (the whole order, the replay included).
  pf15Walk("PF15 after a PF8 failure", (s) => { s.steps = ALL; s.fake.sshV = 1; }),
  // Test 13: PF10 (R82's two keys), on the run's own config.
  walk("R82: PF10 passes with the two keys", (s) => { s.steps = SET1; }),
  walk("R82: npt-rs's kexalgorithms another", (s) => { s.steps = SET1; s.fake.gEdit = { "npt-rs": { kexalgorithms: "sntrup761x25519-sha512@openssh.com,curve25519-sha256" } }; }),
  walk("R82: npt-lg's hostkeyalgorithms another", (s) => { s.steps = SET1; s.fake.gEdit = { "npt-lg": { hostkeyalgorithms: "ecdsa-sha2-nistp256,ssh-ed25519" } }; }),
  walk("R82: npt-rs's kexalgorithms missing", (s) => { s.steps = SET1; s.fake.gEdit = { "npt-rs": { kexalgorithms: null } }; }),
];
let RPF15;
const pf15Results = () => (RPF15 ??= runWalks(PF15_WALKS));
// Test 12: the whole preflight in the script's own order (preflight.embed's, as the .ps1 holds it), its SAMPLE read.
let RPF15O;
const pf15Order = () => (RPF15O ??= runWalks([pf15Walk("PF15 in the script's own order", (s) => { s.steps = ALL; s.ownOrder = true; })], PS1, "UTC", verdicts));
const PF15_HEAD = PRE.steps.PF15.text.split("<what>")[0];
const PF15_LINES = (r) => r.printed.filter((l) => l.startsWith(PF15_HEAD));

test("R83 (R1-FIX test 9): PF15 passes on fakes that write GitHub's line for (a), print its fingerprint, and write the denied line into -E's file for (b), then GitHub's line for (c) and (d) (R93); four connections and one ssh-keygen; nothing of PF15's lands outside this start's preflight folder (R51), and its key file is never made", () => {
  const r = pf15Results()["PF15: passes"];
  assert.equal(r.verdicts.PF15, "passed", r.printed.join("\n"));
  assert.deepEqual(r.printed.filter((l) => l.startsWith("PF15")), [passed("PF15")]);
  assert.deepEqual(PF15_LINES(r), [], "no PF15 text");
  for (const f of r.files) assert.ok(f === "npt-run.lock" || f.startsWith(`${r.folder}/`), `R51: ${f}`);
  const mine = Object.values(P15.files).map((n) => `${r.folder}/${n}`);
  assert.equal(mine.length, 9, "PF15's files: R83's seven, R93's jump config and copy");
  assert.deepEqual(mine.filter((f) => r.files.includes(f)), mine.filter((f) => ![P15.files.key, P15.files.copy].some((n) => f === `${r.folder}/${n}`)), "PF15's seven files in the folder, its key file and (d)'s copy never made");
  const rec = recOf("PF15: passes");
  assert.deepEqual(rec.map((x) => x.prog), ["ssh", "ssh-keygen", "ssh", "ssh", "scp"], "(a)'s read, its fingerprint, (b)'s one call, then (c)'s and (d)'s (R93)");
  const folder = `${r.clonePath}/.gate/${r.folder}`;
  assert.deepEqual(rec[0].args, ["-F", `${folder}/${P15.files.fetch_config}`, "npt-fetch", "exit"], "(a): R81's own call, with the preflight folder's fetch config");
  assert.equal(rec[0].config, `${RUN.fetch.config.map((l) => l.replace("<host>", P15.host).replace("<known_hosts>", `"${folder}/${P15.files.fetch_known_hosts}"`)).join("\n")}\n`, "(a): R81's fetch config with HostName github.com, byte for byte");
  assert.deepEqual([rec[1].args, rec[1].file], [["-lf", `${folder}/${P15.files.scan}`], `${P15.line}\n`], "(a): ssh-keygen -lf on the line read");
});

test("R83 (R1-FIX test 10): PF15 fails, printing its text once per failing part with the right <what>, (a)'s first: (a) no file, two lines, another key, GitHub's key with one letter's case changed, ssh-keygen's exit 1, another fingerprint, GitHub's fingerprint with one letter's case changed; (b) no log, a log without the denied line, a log holding only git@github.com's; both parts; a log with a bad UTF-8 byte and the denied line passes", () => {
  for (const [n, [, whats]] of Object.entries(PF15_FAILS)) {
    const r = pf15Results()[n];
    assert.equal(r.verdicts.PF15, "failed", `${n}: ${r.printed.join(" | ")}`);
    assert.ok(r.printed.includes(failed("PF15")), `${n}: PF15's failed line`);
    assert.deepEqual(PF15_LINES(r), whats.map(pf15Text), `${n}: ${whats.join(" then ")}`);
    assert.equal(r.failures, 1, `${n}: one failure (PF15's)`);
  }
  assert.equal(pf15Results()[PF15_BAD_BYTE].verdicts.PF15, "passed", "a bad byte becomes a replacement character and never stops preflight");
  assert.deepEqual(Object.keys(P15.what).map((k) => P15.what[k]), ["the key read left no single key line", "the key it read is not GitHub's published key", "the key's fingerprint is not GitHub's published one", "the run's own SSH settings did not reach GitHub's login step", "the jump through a first server did not reach GitHub (a space in the clone folder's path also causes this)", "the file copy program did not reach GitHub"], "the six <what> phrases, the two rulings' (R83's four, R93's (c) and (d))");
  assert.equal(PRE.steps.PF15.text, "Your laptop's SSH failed a live check on a real server (github.com): <what>. Create no machine; tell me.", "PF15's text, the ruling's");
});

test("R83 (R1-FIX test 11): after a PF8 failure PF15 prints 'Not run: PF15, because PF8 failed.' and counts as a failure; nothing of PF15's runs, and PF14 still runs", () => {
  const r = pf15Results()["PF15 after a PF8 failure"];
  assert.equal(r.verdicts.PF8, "failed");
  assert.ok(r.printed.includes(notRun("PF15", "PF8")), r.printed.filter((l) => /PF15|PF8/.test(l)).join("\n"));
  assert.equal(r.verdicts.PF15, "not run");
  assert.equal(r.failures, 2, "PF8 and PF15");
  assert.equal(r.verdicts.PF14, "passed", "PF14 still runs (sample_needs unchanged: PF15 is not among them)");
  assert.deepEqual(recOf("PF15 after a PF8 failure"), [], "no call of PF15's");
  assert.deepEqual(PRE.sample_needs, ["PF1", "PF2", "PF3", "PF4", "PF5", "PF7"], "sample_needs unchanged");
});

test("R83 (R1-FIX test 12): in the script's own order PF15's verdict line comes between PF13's and PF14's, and the SAMPLE's summary.txt holds 'PF15: passed' before 'PF14: this file'", () => {
  const r = pf15Order()["PF15 in the script's own order"];
  assert.equal(r.code, 0, r.printed.filter((l) => /failed|FAULT|Not run/.test(l)).join("\n"));
  const at = (l) => r.printed.indexOf(l);
  assert.ok(at(passed("PF13")) >= 0 && at(passed("PF13")) < at(passed("PF15")) && at(passed("PF15")) < at(passed("PF14")), "PF13, PF15, PF14 on screen");
  assert.deepEqual(r.printed.filter((l) => /^PF\d+ (passed|failed): /.test(l)).map((l) => l.split(" ")[0]), PRE.order, "every verdict line in the order");
  assert.deepEqual(PRE.order.slice(-3), ["PF13", "PF15", "PF14"]);
  const summary = r.checks.files["summary.txt"].split("\n");
  const s15 = summary.indexOf("PF15: passed");
  assert.ok(summary.indexOf("PF13: passed") < s15 && s15 >= 0 && s15 < summary.indexOf("PF14: this file"), "summary.txt: PF13, PF15, then PF14's file");
});

test("R82 (R1-FIX test 13): PF10 checks R82's two keys: it passes when ssh -G resolves both as written, and names `kexalgorithms` or `hostkeyalgorithms` when ssh -G resolves either one otherwise or not at all", () => {
  assert.deepEqual(PRE.pf10.both.slice(-2), [{ key: "kexalgorithms", values: ["curve25519-sha256"] }, { key: "hostkeyalgorithms", values: ["ssh-ed25519"] }], "pf10.both ends with pf10_added");
  assert.ok(DATA.rows.PF10.pass.includes(" (R48). R82: `kexalgorithms curve25519-sha256`, `hostkeyalgorithms ssh-ed25519` (R82)."), "PF10's pass cell, R82's words right after R48's mark");
  const ok = pf15Results()["R82: PF10 passes with the two keys"];
  assert.equal(ok.verdicts.PF10, "passed", ok.printed.join("\n"));
  for (const [n, key] of [["R82: npt-rs's kexalgorithms another", "npt-rs kexalgorithms"], ["R82: npt-lg's hostkeyalgorithms another", "npt-lg hostkeyalgorithms"], ["R82: npt-rs's kexalgorithms missing", "npt-rs kexalgorithms"]]) {
    const r = pf15Results()[n];
    assert.equal(r.verdicts.PF10, "failed", n);
    assert.deepEqual(r.printed.filter((l) => l.startsWith(text("PF10").split("<key>")[0])), [text("PF10", { "<key>": key })], `${n}: names ${key}`);
  }
});

test("R83 (R1-FIX test 14): PF15's (b) is Write-SshConfig's own output with HostName github.com (R82's lines in it, the key file the folder's never-made one); its known_hosts holds `pinned`; the call's arguments are `b_args`, filled", () => {
  const r = pf15Results()["PF15: passes"];
  const folder = `${r.clonePath}/.gate/${r.folder}`;
  const b = recOf("PF15: passes").find((x) => x.prog === "ssh" && x.args.includes("-E"));
  assert.deepEqual(b.args, P15.b_args.map((x) => x.replace("<config>", `${folder}/${P15.files.ssh_config}`).replace("<log>", `${folder}/${P15.files.log}`)), "b_args, filled");
  assert.equal(b.known_hosts, `${P15.pinned}\n`, "the pinned line, GitHub's key under npt-rs");
  const R82 = DATA.ruling_u8_changes.find((c) => c.ruling === "R82" && c.block);
  const q = (p) => `"${p}"`;
  const rs = R82.block.map((l) => l.replace("<RS>", P15.host).replace("<key>", q(`${folder}/${P15.files.key}`)).replace("<known_hosts>", q(`${folder}/${P15.files.known_hosts}`)));
  const lg = rs.map((l) => ({ "Host npt-rs": "Host npt-lg", [`  HostName ${P15.host}`]: `  HostName ${LG}`, "  HostKeyAlias npt-rs": "  HostKeyAlias npt-lg" })[l] ?? l);
  lg.splice(lg.indexOf("  HostKeyAlias npt-lg") + 1, 0, R82.lg);
  assert.equal(b.config, `${[...rs, ...lg].join("\n")}\n`, "Write-SshConfig's own output, byte for byte");
  assert.equal(P15.pinned, `npt-rs ${P15.line.slice(P15.host.length + 1)}`);
});

test("R61 over R1-FIX's and R1-FIX2's new texts: PF15's text and its six <what> phrases, its data, R81's fetch config, run.lines and x3-login, R81's to R84's and R88's to R93's records and R84's and R92's README words hold no Windows drive path and no \\Users\\ (the checker's own pattern), so none can reach a SAMPLE or a results file and trip R61", () => {
  const texts = [];
  const all = (o) => { if (typeof o === "string") texts.push(o); else if (Array.isArray(o)) o.forEach(all); else if (o && typeof o === "object") Object.values(o).forEach(all); };
  all([PRE.steps.PF15, PRE.pf15, RUN.fetch, RUN.laptop["run 2 #1"], RUN.lines, RUN.row11, RUN.script_texts["x3-login"], DATA.ruling_u8_changes.filter((c) => /^R(8[1-4689]|9[0-3])\b|^R1-FIX/.test(c.ruling)), Object.entries(ROWS_JSON.readme).filter(([k]) => k.startsWith("r84_") || k.startsWith("r86_") || k === "r92").map(([, v]) => v)]);
  assert.deepEqual(["R88", "R89", "R90", "R91", "R93"].filter((x) => !DATA.ruling_u8_changes.some((c) => c.ruling === x)), [], "R1-FIX2's records are among them (R92's are rows.json's r92)");
  assert.ok(texts.length > 40, `the new texts: ${texts.length}`);
  assert.deepEqual(texts.filter((t) => WINDOWS_PATH.test(t) || t.includes("\\Users\\")), [], "no drive path, no \\Users\\");
  assert.ok(WINDOWS_PATH.test("C:\\x") && !WINDOWS_PATH.test(PRE.steps.PF15.text), "the pattern bites a drive path");
});

test("R83 (R1-FIX test 15): check-results: a SAMPLE whose summary.txt says 'PF15: failed' fails with 'step(s) not passed in summary.txt: PF15 failed'; with 'PF15: passed' it passes, its line ending 'PF1-PF15 passed'", () => {
  const r = results3()["preflight as expected"];
  assert.ok(r.checks.files["summary.txt"].split("\n").includes("PF15: passed"), "the SAMPLE's summary.txt names PF15 passed");
  assert.ok(r.checks.sample.sample.ok && r.checks.sample.sample.line.endsWith("; PF1-PF15 passed"), r.checks.sample.sample.line);
  assert.deepEqual(r.checks.changed["PF15's verdict failed, SHA256SUMS recomputed"].sample, { ok: false, line: "SAMPLE: FAIL: step(s) not passed in summary.txt: PF15 failed" });
});

// ---- R1-FIX2 ("Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal"): R93, by the ruling's test 11 ------------
// PF9's (e) on a node of its own whose stdin the walk changes; PF15's (c) and (d) on the fakes above, their failing
// cases in PF15_FAILS (R1-FIX test 10 runs them too). The recorded run against a real local sshd is in the builder's
// report (r1fix2/b2-report.md), as R83's was in its own.
test("R93 (R1-FIX2 test 11, PF9): (e) one sample key line goes to node's stdin: PF9 passes when node gets exactly its bytes and one LF or CR LF; a byte-order mark in front, no line end, two, a changed byte, nothing, or exit 1 fail with PF9's text naming run 10 #2's input line, alone", () => {
  const KEY = `ssh-ed25519 ${P15.line.split(" ").at(-1)}`;
  const steps = ["PF1", "PF2", "PF3", "PF4", "PF5", "PF6", "PF7", "PF9"];
  const pf9e = (n, f = () => {}) => walk(`PF9 (e): ${n}`, (s) => { s.steps = steps; s.node = FAKES["node-stdin"]; s.fake.record = recPath(`PF9 (e): ${n}`); f(s); });
  const bad = ["bom", "no line end", "two line ends", "a changed byte", "nothing"];
  const got = runWalks([pf9e("plain"), pf9e("CR LF", (s) => { s.fake.stdinEdit = "crlf"; }), ...bad.map((b) => pf9e(b, (s) => { s.fake.stdinEdit = b; })), pf9e("exit 1", (s) => { s.fake.stdinExit = 1; })]);
  for (const n of ["plain", "CR LF"]) assert.equal(got[`PF9 (e): ${n}`].verdicts.PF9, "passed", `${n}: ${got[`PF9 (e): ${n}`].printed.join("\n")}`);
  // What node got: the line's own bytes and one line end, handed over as row 10 hands RS's line to loadkey.
  const rec = recOf("PF9 (e): plain");
  assert.equal(rec.length, 1, "one call with stdin");
  assert.deepEqual([rec[0].args, Buffer.from(rec[0].stdin, "hex").toString("latin1").replace(/\r?\n$/, "<end>")], [PRE.pf9.stdin_args, `${KEY}<end>`]);
  assert.equal(PRE.pf9.stdin_name, "the input line of run 10 #2", "the words PF9's text gets, the ruling's");
  for (const b of [...bad, "exit 1"]) {
    const r = got[`PF9 (e): ${b}`];
    assert.equal(r.verdicts.PF9, "failed", b);
    assert.deepEqual(r.printed.filter((l) => l.startsWith(PRE.steps.PF9.text.split("<command>")[0])), [text("PF9", { "<command>": PRE.pf9.stdin_name })], `${b}: PF9's text, once, for the input line alone`);
  }
});
test("R93 (R1-FIX2 test 11, PF15): (c), the jump, then (d), the copy: the fetch known_hosts is gone before each; both read `pf15-jump-config` (R87's fetch config for github.com, then jump_lines, byte for byte) with c_args and d_args on ssh and scp; each fails alone with its own words, by that file alone, whatever its exit status", () => {
  const r = pf15Results()["PF15: passes"];
  const folder = `${r.clonePath}/.gate/${r.folder}`;
  const [c, d] = recOf("PF15: passes").slice(-2);
  const jump = `${folder}/${P15.files.jump_config}`;
  assert.deepEqual([c.prog, c.args], ["ssh", ["-F", jump, "npt-fetch-lg", "exit"]], "(c): c_args, filled, on ssh");
  assert.deepEqual([d.prog, d.args], ["scp", ["-F", jump, "npt-fetch:x", `${folder}/${P15.files.copy}`]], "(d): d_args, filled, on scp");
  assert.deepEqual([P15.c_args, P15.d_args], [["-F", "<jump-config>", "npt-fetch-lg", "exit"], ["-F", "<jump-config>", "npt-fetch:x", "<copy>"]], "the data's arguments");
  assert.deepEqual([c.khBefore, d.khBefore], [false, false], "the fetch known_hosts deleted before (c) and before (d)");
  const kh = `"${folder}/${P15.files.fetch_known_hosts}"`;
  const want = [...RUN.fetch.config, ...P15.jump_lines].map((l) => l.replace("<host>", P15.host).replace("<LG>", LG).replace("<known_hosts>", kh));
  assert.deepEqual([c.config, d.config], [`${want.join("\n")}\n`, `${want.join("\n")}\n`], "the jump config, byte for byte");
  assert.deepEqual(P15.jump_lines.slice(0, 3), ["Host npt-fetch-lg", "  HostName <LG>", "  ProxyJump npt-fetch"], "the second host behind the first");
  assert.equal(want.filter((l) => l === `  UserKnownHostsFile ${kh}`).length, 2, "both hosts name PF15's fetch known_hosts");
  // Each failing alone, with its own words, and passing by the file alone: (c) ended in 255 and (d) in 1 above.
  const names = Object.keys(PF15_FAILS).filter((n) => /^PF15 \([cd]\): /.test(n));
  assert.equal(names.length, 10, "five failing cases for each");
  for (const n of names) {
    const x = pf15Results()[n];
    const part = n.slice(6, 7);
    assert.equal(x.verdicts.PF15, "failed", n);
    assert.deepEqual(PF15_LINES(x), [`Your laptop's SSH failed a live check on a real server (github.com): ${part === "c" ? "the jump through a first server did not reach GitHub (a space in the clone folder's path also causes this)" : "the file copy program did not reach GitHub"}. Create no machine; tell me.`], `${n}: (${part})'s words alone`);
    assert.deepEqual(recOf(n).slice(-2).map((y) => y.args.at(-2)), ["npt-fetch-lg", "npt-fetch:x"], `${n}: both parts run`);
  }
  assert.deepEqual(PF15_LINES(pf15Results()["PF15: all four parts fail"]), ["a_line", "b", "c", "d"].map(pf15Text), "all four fail: four texts, in order");
});

// R1-FIX set 4 (R85): "PF9 checks the two new commands". PF9 hands every embedded command to node's argv echo, so it
// passes 'run 3 #3' and 'run 9 #7' as they are, and names each when it is edited to hold a double quote (N30) or when
// node receives it changed.
test("R85 (R1-FIX set 4): PF9 checks the two new commands, 'run 3 #3' and 'run 9 #7': both reach node whole and pass; each is named when it holds a double quote, or when node receives it changed", () => {
  const R85 = DATA.ruling_u8_changes.find((c) => c.ruling === "R85");
  assert.deepEqual([DATA.commands[R85.keys.rs].command, DATA.commands[R85.keys.lg].command], [R85.command, R85.command]);
  const pf9 = ["PF1", "PF2", "PF3", "PF4", "PF5", "PF6", "PF7", "PF9"];
  const quoted = '. /etc/os-release; echo "$VERSION_ID"';
  const got = runWalks([
    walk("R85: PF9 with the two commands", (s) => { s.steps = pf9; }),
    walk("R85: PF9, run 3 #3 with a double quote", (s) => { s.steps = pf9; s.commandEdit = { key: R85.keys.rs, command: quoted, was: R85.command }; }),
    walk("R85: PF9, run 9 #7 with a double quote", (s) => { s.steps = pf9; s.commandEdit = { key: R85.keys.lg, command: quoted, was: R85.command }; }),
    walk("R85: PF9, node changes what it receives", (s) => { s.steps = pf9; s.node = FAKES["node-changes"]; s.commandEdit = { key: R85.keys.rs, command: ". /etc/os-release; echo 'x' $VERSION_ID", was: R85.command }; }),
  ]);
  assert.equal(got["R85: PF9 with the two commands"].verdicts.PF9, "passed", got["R85: PF9 with the two commands"].printed.join("\n"));
  for (const [name, key] of [["R85: PF9, run 3 #3 with a double quote", R85.keys.rs], ["R85: PF9, run 9 #7 with a double quote", R85.keys.lg], ["R85: PF9, node changes what it receives", R85.keys.rs]]) {
    const r = got[name];
    assert.equal(r.verdicts.PF9, "failed", name);
    assert.ok(r.printed.includes(text("PF9", { "<command>": key })), `${name}: PF9 names ${key}`);
  }
});
