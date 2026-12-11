// R1-FIX set 1: the recorded real-OpenSSH run ("Ruling: R1's first attempt, row 2's key read and PF15", the proof set's
// last item). The real functions are loaded from r1-run.ps1 under pwsh 7.7 (as tests/pwsh.mjs loads them), with only
// $script:Programs' ssh and ssh-keygen pointed at this container's own (OpenSSH 9.6p1); a real sshd listens on
// 127.0.0.1 port 22 (the template's port) with scratch host keys, and every sshd this script starts is stopped by its
// pid (from its PidFile). Usage: node ossh-run.mjs <ps1> <work folder> (the work folder must not exist yet).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [PS1, WORK] = process.argv.slice(2);
assert.ok(PS1 && WORK && !existsSync(WORK), "usage: node ossh-run.mjs <ps1> <new work folder>");
mkdirSync(WORK, { recursive: true });
const out = [];
const log = (s) => { out.push(s); console.log(s); };
const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", ...opts });
  log(`$ ${[cmd, ...args].join(" ")}\n  exit ${r.status}${r.stdout ? `\n  stdout: ${r.stdout.trimEnd().split("\n").join("\n          ")}` : ""}${r.stderr ? `\n  stderr: ${r.stderr.trimEnd().split("\n").join("\n          ")}` : ""}`);
  return r;
};
// Port 22 must be free (/proc/net/tcp, listening sockets: state 0A, local port 0016), else stop and report.
const listening22 = () => readFileSync("/proc/net/tcp", "utf8").split("\n").slice(1).some((l) => { const f = l.trim().split(/\s+/); return f[3] === "0A" && f[1]?.endsWith(":0016"); });
assert.ok(!listening22(), "port 22 is taken: stop and report");

// Scratch host keys: the server's ed25519 and RSA keys, and another ed25519 key (item 7's wrong pin).
for (const [t, n] of [["ed25519", "host_ed25519"], ["rsa", "host_rsa"], ["ed25519", "other_ed25519"]]) run("/usr/bin/ssh-keygen", ["-q", "-t", t, "-N", "", "-C", n, "-f", join(WORK, n)]);
const serverPub = readFileSync(join(WORK, "host_ed25519.pub"), "utf8").trim().split(" ").slice(0, 2).join(" ");
const otherPub = readFileSync(join(WORK, "other_ed25519.pub"), "utf8").trim().split(" ").slice(0, 2).join(" ");

/** Starts an sshd on 127.0.0.1:22 with the given host keys and extra lines; returns its pid. */
function startSshd(name, keys, extra = []) {
  const cfg = join(WORK, `sshd-${name}.conf`);
  const pid = join(WORK, `sshd-${name}.pid`);
  writeFileSync(cfg, [`ListenAddress 127.0.0.1`, `Port 22`, ...keys.map((k) => `HostKey ${join(WORK, k)}`), `PidFile ${pid}`, "UsePAM no", "StrictModes no", "PermitRootLogin no",
    "PubkeyAuthentication yes", "PasswordAuthentication no", "KbdInteractiveAuthentication no", "AuthorizedKeysFile none", "LogLevel VERBOSE", ...extra, ""].join("\n"));
  const r = run("/usr/sbin/sshd", ["-f", cfg, "-E", join(WORK, `sshd-${name}.log`)]);
  assert.equal(r.status, 0, `sshd ${name} started`);
  for (let i = 0; i < 100 && !existsSync(pid); i++) spawnSync("sleep", ["0.05"]);
  const p = Number(readFileSync(pid, "utf8").trim());
  assert.ok(p > 1 && listening22(), `sshd ${name}: pid ${p}, listening on 22`);
  log(`  sshd ${name}: pid ${p}`);
  return p;
}
function stopSshd(name, p) {
  process.kill(p, "SIGTERM");
  for (let i = 0; i < 100 && listening22(); i++) spawnSync("sleep", ["0.05"]);
  assert.ok(!listening22(), `sshd ${name} (pid ${p}) stopped`);
  log(`  sshd ${name}: pid ${p} stopped (SIGTERM by its pid); port 22 free`);
}

// The pwsh side: the .ps1's functions and data, as tests/pwsh.mjs loads them, ssh and ssh-keygen the container's.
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
// (b)'s call, as PF15 makes it, through Write-SshConfig's own output with HostName 127.0.0.1 and the pinned line given.
const B = (pinned) => String.raw`$paths = [pscustomobject]@{ SshConfig = [System.IO.Path]::Combine($d, 'pf15-ssh_config'); KnownHosts = [System.IO.Path]::Combine($d, 'pf15-known_hosts'); Key = [System.IO.Path]::Combine($d, 'pf15-no-key') }
Write-SshConfig -State ([pscustomobject]@{ Paths = $paths; RS = '127.0.0.1'; LG = [string]$Pre.pf9.values.'<LG>' })
Write-RunFile -Path $paths.KnownHosts -Lines @('npt-rs ${pinned}')
$log = [System.IO.Path]::Combine($d, 'pf15-ssh.log')
$r = Invoke-Native -Program 'ssh' -Arguments ([string[]]@(foreach ($x in @($Pre.pf15.b_args)) { ([string]$x).Replace('<config>', $paths.SshConfig).Replace('<log>', $log) }))
[System.Console]::Out.WriteLine('STATUS=' + $r.Status)
[System.Console]::Out.WriteLine('STDOUTLINES=' + @($r.Lines).Count)
`;
const pw = (item, body) => {
  const f = join(WORK, `${item}.ps1`);
  writeFileSync(f, HEAD + body);
  return run("pwsh", ["-NoProfile", "-NonInteractive", "-File", f, "-Ps1", PS1, "-Work", WORK, "-Item", item]);
};
const kv = (r) => Object.fromEntries(r.stdout.trimEnd().split("\n").filter((l) => /^[A-Z]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const results = {};
let p;

// Items 1, 2, 6, 7: one sshd with the ed25519 host key.
p = startSshd("ed25519", ["host_ed25519"]);
try {
  const r1 = kv(pw("item1", READ));
  const fpWant = run("/usr/bin/ssh-keygen", ["-lf", join(WORK, "host_ed25519.pub")]).stdout.match(/^256 SHA256:([A-Za-z0-9+/]{43}) /)[1];
  results[1] = { line: r1.LINE, want: `127.0.0.1 ${serverPub}`, hostline: r1.HOSTLINE, ok: r1.LINE === `127.0.0.1 ${serverPub}` && r1.HOSTLINE === "True" };
  results[2] = { fp: r1.FP, want: fpWant, ok: r1.FP === fpWant };
  const r6 = pw("item6", B(serverPub));
  const l6 = readFileSync(join(WORK, "item6", "pf15-ssh.log"), "utf8");
  results[6] = { status: kv(r6).STATUS, stderr: r6.stderr, log: l6, ok: l6.split("\n").map((l) => l.replace(/\r$/, "")).includes("npt@127.0.0.1: Permission denied (publickey).") && r6.stderr === "" };
  const r7 = pw("item7", B(otherPub));
  const l7 = readFileSync(join(WORK, "item7", "pf15-ssh.log"), "utf8");
  results[7] = { status: kv(r7).STATUS, stderr: r7.stderr, log: l7, ok: !l7.includes("Permission denied (publickey).") && l7.includes("Host key verification failed.") && r7.stderr === "" };
} finally {
  stopSshd("ed25519", p);
}
const sl = readFileSync(join(WORK, "sshd-ed25519.log"), "utf8");
log(`--- sshd-ed25519.log (scratch keys, 127.0.0.1)\n${sl.trimEnd()}`);
results[1].sshd = { closedPreauth: /Connection closed by invalid user npt 127\.0\.0\.1 port \d+ \[preauth\]/.test(sl), noSession: !/session opened|Accepted /.test(sl) };
results[1].ok = results[1].ok && results[1].sshd.closedPreauth && results[1].sshd.noSession;

// Item 3: sshd stopped (port 22 refused): nothing comes back.
const r3 = kv(pw("item3", READ));
results[3] = { null: r3.NULL, ok: r3.NULL === "True" };
// Item 4: an sshd offering only sntrup761x25519-sha512@openssh.com: nothing comes back.
p = startSshd("sntrup", ["host_ed25519"], ["KexAlgorithms sntrup761x25519-sha512@openssh.com"]);
try { const r4 = kv(pw("item4", READ)); results[4] = { null: r4.NULL, ok: r4.NULL === "True" }; } finally { stopSshd("sntrup", p); }
// Item 5: an sshd with only an RSA host key: nothing comes back.
p = startSshd("rsa", ["host_rsa"]);
try { const r5 = kv(pw("item5", READ)); results[5] = { null: r5.NULL, ok: r5.NULL === "True" }; } finally { stopSshd("rsa", p); }
for (const n of ["sntrup", "rsa"]) log(`--- sshd-${n}.log\n${readFileSync(join(WORK, `sshd-${n}.log`), "utf8").trimEnd()}`);
for (const i of ["item1", "item3", "item4", "item5"]) log(`--- ${i}/fetch-known_hosts: ${existsSync(join(WORK, i, "fetch-known_hosts")) ? JSON.stringify(readFileSync(join(WORK, i, "fetch-known_hosts"), "utf8")) : "(no file)"}`);
log(`--- item1/fetch-config\n${readFileSync(join(WORK, "item1", "fetch-config"), "utf8").trimEnd()}`);
log(`--- item6/pf15-ssh_config\n${readFileSync(join(WORK, "item6", "pf15-ssh_config"), "utf8").trimEnd()}`);
log(`--- results\n${JSON.stringify(results, null, 2)}`);
writeFileSync(join(WORK, "transcript.txt"), `${out.join("\n")}\n`);
assert.ok(!listening22(), "no sshd of this run is left listening");
process.exit(Object.values(results).every((r) => r.ok) ? 0 : 1);
