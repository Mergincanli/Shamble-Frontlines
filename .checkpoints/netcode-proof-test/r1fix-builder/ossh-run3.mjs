// R1-FIX set 3: the recorded real-OpenSSH run at set 3's head, items 1 to 8 ("Ruling: R1-FIX's review pass", its proof
// set). Items 1 to 7 are set 1's (ossh-run.mjs's), on the head's r1-run.ps1. Item 8: after item 7, sshd stopped, a
// listener of this run's own takes 127.0.0.1 port 22 (the fetch config's own port): on each connection it sends
// `SSH-2.0-nptstall` and CR LF, reads and discards what comes, never writes again and never closes. Read-HostKeyLine
// runs with HostName 127.0.0.1, timed inside pwsh from its call to its return:
//   leg A, the head's script: returns nothing, no earlier than 55 s and no later than 75 s, ssh's "timed out" line in
//     the record;
//   leg B, the first mutant's script (no ServerAliveInterval): ssh still running at 90 s after the call, its pid shown
//     alive, then stopped by that pid (the probe's own limit);
//   leg C, the second mutant's script (no ServerAliveCountMax): returns nothing no earlier than 40 s and in under 55 s,
//     and `ssh -G` on its config shows `serveralivecountmax 3`.
// A leg outside its window is a stop: the run records it and ends with exit 1; the windows are never widened. Every
// process this run starts is stopped by its pid (sshd, the listener, leg B's ssh); pwsh ends on its own.
// Usage: node ossh-run3.mjs <head ps1> <mutant B ps1> <mutant C ps1> <work folder (must not exist)>
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [PS1, MUT_B, MUT_C, WORK] = process.argv.slice(2);
assert.ok(PS1 && MUT_B && MUT_C && WORK && !existsSync(WORK), "usage: node ossh-run3.mjs <head ps1> <mutant B ps1> <mutant C ps1> <new work folder>");
mkdirSync(WORK, { recursive: true });
const out = [];
const log = (s) => { out.push(s); console.log(s); };
const save = () => writeFileSync(join(WORK, "transcript.txt"), `${out.join("\n")}\n`);
const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", ...opts });
  log(`$ ${[cmd, ...args].join(" ")}\n  exit ${r.status}${r.stdout ? `\n  stdout: ${r.stdout.trimEnd().split("\n").join("\n          ")}` : ""}${r.stderr ? `\n  stderr: ${r.stderr.trimEnd().split("\n").join("\n          ")}` : ""}`);
  return r;
};
const listening22 = () => readFileSync("/proc/net/tcp", "utf8").split("\n").slice(1).some((l) => { const f = l.trim().split(/\s+/); return f[3] === "0A" && f[1]?.endsWith(":0016"); });
const nap = (s) => spawnSync("sleep", [String(s)]);
assert.ok(!listening22(), "port 22 is taken: stop and report");

for (const [t, n] of [["ed25519", "host_ed25519"], ["rsa", "host_rsa"], ["ed25519", "other_ed25519"]]) run("/usr/bin/ssh-keygen", ["-q", "-t", t, "-N", "", "-C", n, "-f", join(WORK, n)]);
const serverPub = readFileSync(join(WORK, "host_ed25519.pub"), "utf8").trim().split(" ").slice(0, 2).join(" ");
const otherPub = readFileSync(join(WORK, "other_ed25519.pub"), "utf8").trim().split(" ").slice(0, 2).join(" ");

function startSshd(name, keys, extra = []) {
  const cfg = join(WORK, `sshd-${name}.conf`);
  const pid = join(WORK, `sshd-${name}.pid`);
  writeFileSync(cfg, ["ListenAddress 127.0.0.1", "Port 22", ...keys.map((k) => `HostKey ${join(WORK, k)}`), `PidFile ${pid}`, "UsePAM no", "StrictModes no", "PermitRootLogin no",
    "PubkeyAuthentication yes", "PasswordAuthentication no", "KbdInteractiveAuthentication no", "AuthorizedKeysFile none", "LogLevel VERBOSE", ...extra, ""].join("\n"));
  assert.equal(run("/usr/sbin/sshd", ["-f", cfg, "-E", join(WORK, `sshd-${name}.log`)]).status, 0, `sshd ${name} started`);
  for (let i = 0; i < 100 && !existsSync(pid); i++) nap(0.05);
  const p = Number(readFileSync(pid, "utf8").trim());
  assert.ok(p > 1 && listening22(), `sshd ${name}: pid ${p}, listening on 22`);
  log(`  sshd ${name}: pid ${p}`);
  return p;
}
function stopPid(what, p) {
  process.kill(p, "SIGTERM");
  for (let i = 0; i < 100 && listening22(); i++) nap(0.05);
  assert.ok(!listening22(), `${what} (pid ${p}) stopped`);
  log(`  ${what}: pid ${p} stopped (SIGTERM by its pid); port 22 free`);
}

const HEAD = String.raw`param([string]$Ps1, [string]$Work, [string]$Item)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$tokens = $null
$parseErrors = $null
$Ast = [System.Management.Automation.Language.Parser]::ParseFile($Ps1, [ref]$tokens, [ref]$parseErrors)
if ($parseErrors.Count -gt 0) { throw 'r1-run.ps1 does not parse' }
foreach ($f in $Ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] }, $false)) { . ([scriptblock]::Create($f.Extent.Text)) }
foreach ($s in $Ast.EndBlock.Statements) {
  if ($s -is [System.Management.Automation.Language.AssignmentStatementAst] -and @('$Commands', '$RunJson', '$PreflightJson', '$Programs') -contains $s.Left.Extent.Text) { . ([scriptblock]::Create($s.Extent.Text)) }
}
$Run = ConvertFrom-Json -InputObject $RunJson
$Pre = ConvertFrom-Json -InputObject $PreflightJson
$script:Programs['ssh'] = '/usr/bin/ssh'
$script:Programs['ssh-keygen'] = '/usr/bin/ssh-keygen'
$d = [System.IO.Path]::Combine($Work, $Item)
$null = [System.IO.Directory]::CreateDirectory($d)
`;
const READ = String.raw`$line = Read-HostKeyLine -HostName '127.0.0.1' -Config ([System.IO.Path]::Combine($d, 'fetch-config')) -KnownHosts ([System.IO.Path]::Combine($d, 'fetch-known_hosts'))
$fp = $null
if ($null -ne $line) { $fp = Get-HostKeyFingerprint -Line $line -File ([System.IO.Path]::Combine($d, 'rs-scan.pub')) }
[System.Console]::Out.WriteLine('LINE=' + [string]$line)
[System.Console]::Out.WriteLine('NULL=' + ($null -eq $line))
[System.Console]::Out.WriteLine('HOSTLINE=' + (Test-RunValue -Name '<hostline>' -Value $line -With @{ '<LG>' = '127.0.0.1' }))
[System.Console]::Out.WriteLine('FP=' + [string]$fp)
`;
// Item 8: the call timed inside pwsh, a CALL marker printed (and flushed) right before it.
const TIMED = String.raw`[System.Console]::Out.WriteLine('CALL')
[System.Console]::Out.Flush()
$sw = [System.Diagnostics.Stopwatch]::StartNew()
$line = Read-HostKeyLine -HostName '127.0.0.1' -Config ([System.IO.Path]::Combine($d, 'fetch-config')) -KnownHosts ([System.IO.Path]::Combine($d, 'fetch-known_hosts'))
$sw.Stop()
[System.Console]::Out.WriteLine('ELAPSED=' + $sw.Elapsed.TotalSeconds.ToString('0.000', [System.Globalization.CultureInfo]::InvariantCulture))
[System.Console]::Out.WriteLine('NULL=' + ($null -eq $line))
`;
const B = (pinned) => String.raw`$paths = [pscustomobject]@{ SshConfig = [System.IO.Path]::Combine($d, 'pf15-ssh_config'); KnownHosts = [System.IO.Path]::Combine($d, 'pf15-known_hosts'); Key = [System.IO.Path]::Combine($d, 'pf15-no-key') }
Write-SshConfig -State ([pscustomobject]@{ Paths = $paths; RS = '127.0.0.1'; LG = [string]$Pre.pf9.values.'<LG>' })
Write-RunFile -Path $paths.KnownHosts -Lines @('npt-rs ${pinned}')
$log = [System.IO.Path]::Combine($d, 'pf15-ssh.log')
$r = Invoke-Native -Program 'ssh' -Arguments ([string[]]@(foreach ($x in @($Pre.pf15.b_args)) { ([string]$x).Replace('<config>', $paths.SshConfig).Replace('<log>', $log) }))
[System.Console]::Out.WriteLine('STATUS=' + $r.Status)
[System.Console]::Out.WriteLine('STDOUTLINES=' + @($r.Lines).Count)
`;
const script = (item, body) => { const f = join(WORK, `${item}.ps1`); writeFileSync(f, HEAD + body); return f; };
const pw = (item, body, ps1 = PS1) => run("pwsh", ["-NoProfile", "-NonInteractive", "-File", script(item, body), "-Ps1", ps1, "-Work", WORK, "-Item", item]);
const kv = (t) => Object.fromEntries(t.trimEnd().split("\n").filter((l) => /^[A-Z]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const results = {};
let p;

// Items 1, 2, 6, 7.
p = startSshd("ed25519", ["host_ed25519"]);
try {
  const r1 = kv(pw("item1", READ).stdout);
  const fpWant = run("/usr/bin/ssh-keygen", ["-lf", join(WORK, "host_ed25519.pub")]).stdout.match(/^256 SHA256:([A-Za-z0-9+/]{43}) /)[1];
  results[1] = { line: r1.LINE, want: `127.0.0.1 ${serverPub}`, hostline: r1.HOSTLINE, ok: r1.LINE === `127.0.0.1 ${serverPub}` && r1.HOSTLINE === "True" };
  results[2] = { fp: r1.FP, want: fpWant, ok: r1.FP === fpWant };
  const r6 = pw("item6", B(serverPub));
  const l6 = readFileSync(join(WORK, "item6", "pf15-ssh.log"), "utf8");
  results[6] = { status: kv(r6.stdout).STATUS, stderr: r6.stderr, log: l6, ok: l6.split("\n").map((l) => l.replace(/\r$/, "")).includes("npt@127.0.0.1: Permission denied (publickey).") && r6.stderr === "" };
  const r7 = pw("item7", B(otherPub));
  const l7 = readFileSync(join(WORK, "item7", "pf15-ssh.log"), "utf8");
  results[7] = { status: kv(r7.stdout).STATUS, stderr: r7.stderr, log: l7.split("\n").filter((l) => /verification failed|Permission denied/.test(l)).join("\n"), ok: !l7.includes("Permission denied (publickey).") && l7.includes("Host key verification failed.") && r7.stderr === "" };
} finally {
  stopPid("sshd ed25519", p);
}
const sl = readFileSync(join(WORK, "sshd-ed25519.log"), "utf8");
log(`--- sshd-ed25519.log\n${sl.trimEnd()}`);
results[1].sshd = { closedPreauth: /Connection closed by invalid user npt 127\.0\.0\.1 port \d+ \[preauth\]/.test(sl), noSession: !/session opened|Accepted /.test(sl) };
results[1].ok = results[1].ok && results[1].sshd.closedPreauth && results[1].sshd.noSession;
// Item 3: sshd stopped. Item 4: sntrup761 only. Item 5: an RSA host key only.
results[3] = (({ NULL }) => ({ null: NULL, ok: NULL === "True" }))(kv(pw("item3", READ).stdout));
p = startSshd("sntrup", ["host_ed25519"], ["KexAlgorithms sntrup761x25519-sha512@openssh.com"]);
try { results[4] = (({ NULL }) => ({ null: NULL, ok: NULL === "True" }))(kv(pw("item4", READ).stdout)); } finally { stopPid("sshd sntrup", p); }
p = startSshd("rsa", ["host_rsa"]);
try { results[5] = (({ NULL }) => ({ null: NULL, ok: NULL === "True" }))(kv(pw("item5", READ).stdout)); } finally { stopPid("sshd rsa", p); }
for (const n of ["sntrup", "rsa"]) log(`--- sshd-${n}.log\n${readFileSync(join(WORK, `sshd-${n}.log`), "utf8").trimEnd()}`);
log(`--- item1/fetch-config\n${readFileSync(join(WORK, "item1", "fetch-config"), "utf8").trimEnd()}`);
save();

// Item 8: the stall listener on 127.0.0.1:22, then the three legs.
assert.ok(!listening22(), "item 8: port 22 is taken after item 7: stop and report");
const L = join(WORK, "stall-listener.mjs");
writeFileSync(L, `import net from "node:net";
const s = net.createServer((c) => { c.write("SSH-2.0-nptstall\\r\\n"); c.on("data", () => {}); c.on("error", () => {}); });
s.listen(22, "127.0.0.1", () => console.log("listening"));
`);
const listener = spawn(process.execPath, [L], { stdio: ["ignore", "pipe", "pipe"] });
for (let i = 0; i < 200 && !listening22(); i++) nap(0.05);
assert.ok(listening22(), "item 8: the listener listens on 127.0.0.1:22");
log(`  stall listener: pid ${listener.pid}, listening on 127.0.0.1:22`);
const sshChildren = (ppid) => readdirSync("/proc").filter((x) => /^\d+$/.test(x)).map(Number).filter((x) => {
  try { const st = readFileSync(`/proc/${x}/stat`, "utf8"); const f = st.slice(st.lastIndexOf(")") + 2).split(" "); return Number(f[1]) === ppid && st.includes("(ssh)"); } catch { return false; }
});
/** One leg: pwsh runs Read-HostKeyLine on the given script; with killAt, the ssh child still alive that many seconds
 * after the CALL marker is shown and stopped by its pid. Resolves with pwsh's output and what was seen. */
function leg(item, ps1, killAt) {
  return new Promise((resolve) => {
    const f = script(item, TIMED);
    const args = ["-NoProfile", "-NonInteractive", "-File", f, "-Ps1", ps1, "-Work", WORK, "-Item", item];
    const c = spawn("pwsh", args, { stdio: ["ignore", "pipe", "pipe"] });
    let so = "";
    let se = "";
    let t0 = null;
    const seen = {};
    c.stdout.on("data", (d) => {
      so += d;
      if (t0 === null && so.includes("CALL\n")) {
        t0 = Date.now();
        if (killAt) setTimeout(() => {
          const kids = sshChildren(c.pid);
          seen.at = (Date.now() - t0) / 1000;
          seen.pids = kids;
          seen.alive = kids.map((k) => ({ pid: k, state: (readFileSync(`/proc/${k}/status`, "utf8").match(/^State:\s+(.+)$/m) ?? [])[1], cmdline: readFileSync(`/proc/${k}/cmdline`, "utf8").split("\0").filter(Boolean).join(" ") }));
          for (const k of kids) process.kill(k, "SIGTERM");
          nap(0.5);
          seen.goneAfter = kids.map((k) => ({ pid: k, gone: !existsSync(`/proc/${k}`) || /^State:\s+Z/m.test(readFileSync(`/proc/${k}/status`, "utf8")) }));
        }, killAt * 1000);
      }
    });
    c.stderr.on("data", (d) => { se += d; });
    c.on("exit", (code) => resolve({ code, stdout: so, stderr: se, seen, wall: t0 === null ? null : (Date.now() - t0) / 1000, cmd: `pwsh ${args.join(" ")}` }));
  });
}
const showLeg = (name, r) => log(`$ ${r.cmd}\n  exit ${r.code}\n  stdout: ${r.stdout.trimEnd().split("\n").join("\n          ")}${r.stderr ? `\n  stderr: ${r.stderr.trimEnd().split("\n").join("\n          ")}` : ""}${Object.keys(r.seen).length ? `\n  seen: ${JSON.stringify(r.seen)}` : ""}\n  ${name}: wall time from CALL to pwsh's exit ${r.wall?.toFixed(1)} s`);
try {
  const a = await leg("item8-legA", PS1, null);
  showLeg("leg A", a);
  const ka = kv(a.stdout);
  results["8A"] = { elapsed: Number(ka.ELAPSED), null: ka.NULL, timedOut: /timed out/.test(a.stderr), ok: ka.NULL === "True" && Number(ka.ELAPSED) >= 55 && Number(ka.ELAPSED) <= 75 && /timed out/.test(a.stderr) };
  save();
  if (!results["8A"].ok) throw new Error("item 8 leg A outside its window or without its line: stop and report");
  const b = await leg("item8-legB", MUT_B, 90);
  showLeg("leg B", b);
  const kb = kv(b.stdout);
  results["8B"] = { killedAt: b.seen.at, alive: b.seen.alive, gone: b.seen.goneAfter, elapsed: Number(kb.ELAPSED), null: kb.NULL, ok: (b.seen.pids ?? []).length === 1 && b.seen.at >= 90 && /^[RS]/.test(b.seen.alive?.[0]?.state ?? "") && b.seen.goneAfter?.[0]?.gone === true && kb.NULL === "True" };
  save();
  if (!results["8B"].ok) throw new Error("item 8 leg B: ssh not alive at 90 s, or not stopped: stop and report");
  const c = await leg("item8-legC", MUT_C, null);
  showLeg("leg C", c);
  const kc = kv(c.stdout);
  const g = run("/usr/bin/ssh", ["-G", "-F", join(WORK, "item8-legC", "fetch-config"), "npt-fetch"]);
  const sacm = (g.stdout.match(/^serveralivecountmax (\S+)$/m) ?? [])[1];
  const sai = (g.stdout.match(/^serveraliveinterval (\S+)$/m) ?? [])[1];
  results["8C"] = { elapsed: Number(kc.ELAPSED), null: kc.NULL, timedOut: /timed out/.test(c.stderr), serveralivecountmax: sacm, serveraliveinterval: sai, ok: kc.NULL === "True" && Number(kc.ELAPSED) >= 40 && Number(kc.ELAPSED) < 55 && sacm === "3" };
  save();
  if (sacm !== "3") throw new Error(`item 8 leg C: ssh -G shows serveralivecountmax ${sacm}: stop and report`);
  if (!results["8C"].ok) throw new Error("item 8 leg C outside its window: stop and report");
  log(`--- item8-legA/fetch-config\n${readFileSync(join(WORK, "item8-legA", "fetch-config"), "utf8").trimEnd()}`);
  for (const x of ["B", "C"]) log(`--- item8-leg${x}/fetch-config less the head's: ${JSON.stringify(readFileSync(join(WORK, "item8-legA", "fetch-config"), "utf8").split("\n").filter((l) => !readFileSync(join(WORK, `item8-leg${x}`, "fetch-config"), "utf8").split("\n").includes(l)))}`);
} catch (e) {
  log(`STOP: ${e.message}`);
} finally {
  const lp = listener.pid;
  process.kill(lp, "SIGTERM");
  for (let i = 0; i < 100 && listening22(); i++) nap(0.05);
  log(`  stall listener: pid ${lp} stopped (SIGTERM by its pid); port 22 ${listening22() ? "STILL TAKEN" : "free"}`);
}
log(`--- results\n${JSON.stringify(results, null, 2)}`);
save();
process.exit(Object.keys(results).length === 10 && Object.values(results).every((r) => r.ok) ? 0 : 1);
