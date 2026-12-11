// R1-FIX set 1: every mutant the ruling lists, each shown with the test that catches it. A script mutant is a copy of
// r1-run.ps1 with one change (asserted to apply once), run through the named test file with NPT_PS1 naming the copy
// (tests/pwsh.mjs reads it; set in the spawn's options, never as a shell prefix) and the named tests only; it bites
// when that run fails. A plan mutant is a copy of the plan with one change in the ruling's JSON block, read by
// `gen-data.mjs --check --plan <copy>`; it bites when the generator refuses it (an assertion, exit not 0).
// Usage: node mutants.mjs <worktree root> <out folder> [mutant id ...]
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [ROOT, OUT, ...only] = process.argv.slice(2);
const RUN = join(ROOT, "spikes", "netcode-proof-run");
const PS1 = readFileSync(join(RUN, "r1-run.ps1"), "utf8");
const PLAN_PATH = join(ROOT, ".checkpoints", "netcode-proof-test", "run-script-plan.md");
const PLAN = readFileSync(PLAN_PATH, "utf8");
mkdirSync(OUT, { recursive: true });
const once = (text, from, id) => { const n = text.split(from).length - 1; if (n !== 1) throw new Error(`${id}: the anchor occurs ${n} times: ${from}`); return text.replace(from, () => "\u0000"); };
const apply = (text, edits, id) => edits.reduce((t, [from, to]) => once(t, from, id).replace("\u0000", () => to), text);
const T = (n) => `R1-FIX test ${n}\\)`;
const S = [
  // Test 1: the fetch config's lines (run.fetch in the script's embed).
  { id: "fetch: KexAlgorithms dropped", edits: [["\"  KexAlgorithms curve25519-sha256\",", ""]], file: "run-rows.test.mjs", tests: [1] },
  { id: "fetch: HostKeyAlgorithms dropped", edits: [["\"  HostKeyAlgorithms ssh-ed25519\",", ""]], file: "run-rows.test.mjs", tests: [1] },
  { id: "fetch: accept-new turned to yes", edits: [["\"  StrictHostKeyChecking accept-new\"", "\"  StrictHostKeyChecking yes\""]], file: "run-rows.test.mjs", tests: [1] },
  { id: "fetch: HashKnownHosts no dropped", edits: [["\"  HashKnownHosts no\",", ""]], file: "run-rows.test.mjs", tests: [1] },
  { id: "fetch: CheckHostIP no dropped", edits: [["\"  CheckHostIP no\",", ""]], file: "run-rows.test.mjs", tests: [1] },
  { id: "fetch: User npt dropped", edits: [["\"  User npt\",", ""]], file: "run-rows.test.mjs", tests: [1] },
  // Test 2: the delete before each attempt.
  { id: "the delete before each attempt dropped", edits: [["  if ([System.IO.File]::Exists($KnownHosts)) { [System.IO.File]::Delete($KnownHosts) }\n", ""]], file: "run-rows.test.mjs", tests: [2] },
  // Test 4: exactly one line.
  { id: "\"exactly one line\" loosened to \"a line\"", edits: [["  if ($ls.Count -ne 1) { return }", "  if ($ls.Count -lt 1) { return }"]], file: "run-rows.test.mjs", tests: [4] },
  // Test 3: the exit status ignored.
  { id: "the exit status required to be 0", edits: [["  $null = Invoke-Native -Program ([string]$call.program)", "  $st = Invoke-Native -Program ([string]$call.program)"], ["  if (-not [System.IO.File]::Exists($KnownHosts)) { return }", "  if ($st.Status -ne 0 -or -not [System.IO.File]::Exists($KnownHosts)) { return }"]], file: "run-rows.test.mjs", tests: [3] },
  // Tests 6 and 13: R82's lines in Write-SshConfig.
  { id: "R82's lines dropped from Write-SshConfig (run-rows)", edits: [["'  KexAlgorithms curve25519-sha256', '  HostKeyAlgorithms ssh-ed25519', ", ""]], file: "run-rows.test.mjs", tests: [6] },
  { id: "R82's lines dropped from Write-SshConfig (preflight)", edits: [["'  KexAlgorithms curve25519-sha256', '  HostKeyAlgorithms ssh-ed25519', ", ""]], file: "preflight.test.mjs", tests: [13] },
  // Test 10: the compares and (b)'s rule.
  { id: "PF15's key compared with -eq", edits: [["elseif ([string]$line -cne [string]$d.line)", "elseif ([string]$line -ne [string]$d.line)"]], file: "preflight.test.mjs", tests: [10] },
  { id: "PF15's fingerprint compared with -eq", edits: [["[string]$fp -cne [string]$d.fingerprint", "[string]$fp -ne [string]$d.fingerprint"]], file: "preflight.test.mjs", tests: [10] },
  { id: "(b)'s rule loosened to 'Permission denied' anywhere in the log", edits: [["if ($l.TrimEnd([char]13) -ceq [string]$d.denied)", "if ($l.Contains('Permission denied'))"]], file: "preflight.test.mjs", tests: [10] },
  // Test 9: PF15's key changed in the script's data (the fakes answer with commands.json's line).
  { id: "PF15's key changed in the script's embed", edits: [["\"line\":\"github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0", "\"line\":\"github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm1"]], file: "preflight.test.mjs", tests: [9] },
  // Test 11: PF15's need of PF8.
  { id: "PF15's need of PF8 dropped", edits: [["  if ($Step -ceq 'PF15') { return @('PF8') }\n", ""]], file: "preflight.test.mjs", tests: [11] },
  // Test 12: PF15 after PF14 (the script's own order).
  { id: "PF15 run after PF14 (the script's embedded order)", edits: [["\"PF13\",\"PF15\",\"PF14\"", "\"PF13\",\"PF14\",\"PF15\""]], file: "preflight.test.mjs", tests: [12] },
];
const P = [
  { id: "plan: the fetch config's KexAlgorithms line dropped", edits: [["        \"  KexAlgorithms curve25519-sha256\",\n", ""]] },
  { id: "plan: the fetch config's HostKeyAlgorithms line dropped", edits: [["        \"  HostKeyAlgorithms ssh-ed25519\",\n        \"  StrictHostKeyChecking accept-new\",", "        \"  StrictHostKeyChecking accept-new\","]] },
  { id: "plan: PF15's key changed", edits: [["\"line\": \"github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0", "\"line\": \"github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm1"]] },
  { id: "plan: PF15's key changed in both its line and its pinned line", edits: [["\"line\": \"github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0", "\"line\": \"github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm1"], ["\"pinned\": \"npt-rs ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0", "\"pinned\": \"npt-rs ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm1"]] },
  { id: "plan: PF15's fingerprint changed", edits: [["\"fingerprint\": \"+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU\"", "\"fingerprint\": \"+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqV\""]] },
  { id: "plan: PF15 after PF14 in the order", edits: [["\"PF13\", \"PF15\", \"PF14\"]", "\"PF13\", \"PF14\", \"PF15\"]"]] },
];
const report = [];
const pick = (m) => only.length === 0 || only.includes(m.id);
for (const m of S.filter(pick)) {
  const f = join(OUT, `${m.id.replace(/[^A-Za-z0-9]+/g, "-")}.ps1`);
  writeFileSync(f, apply(PS1, m.edits, m.id));
  const pattern = m.tests.map(T).join("|");
  const t0 = Date.now();
  const r = spawnSync(process.execPath, ["--test", "--test-concurrency=1", "--test-name-pattern", pattern, m.file], { cwd: join(RUN, "tests"), encoding: "utf8", env: { ...process.env, NPT_PS1: f }, maxBuffer: 64 * 1024 * 1024 });
  writeFileSync(f.replace(/\.ps1$/, ".tap"), r.stdout + r.stderr);
  const failed = [...r.stdout.matchAll(/^not ok \d+ - (.+)$/gm)].map((x) => x[1].slice(0, 60));
  const passed = [...r.stdout.matchAll(/^ok \d+ - (.+)$/gm)].map((x) => x[1].slice(0, 60));
  // The failure's reason: the first message line after the first `error:` of the TAP output (the assertion's words).
  const err = r.stdout.match(/^ {2}error: (?:\|-\n {4}(.+)|'?(.+?)'?)$/m);
  const reason = err ? (err[1] ?? err[2]).trim().slice(0, 160) : "no error line";
  const line = `${r.status !== 0 && failed.length ? "BITES" : "MISSED"}: ${m.id} [${m.file} ${m.tests.map((n) => `test ${n}`).join(", ")}] failed: ${failed.join(" | ") || "none"}; passed: ${passed.length} (${Math.round((Date.now() - t0) / 1000)} s); reason: ${reason}`;
  console.log(line);
  report.push(line);
}
for (const m of P.filter(pick)) {
  const f = join(OUT, `${m.id.replace(/[^A-Za-z0-9]+/g, "-")}.md`);
  writeFileSync(f, apply(PLAN, m.edits, m.id));
  const r = spawnSync(process.execPath, [join(RUN, "tools", "gen-data.mjs"), "--check", "--plan", f], { cwd: RUN, encoding: "utf8" });
  const why = (r.stderr.match(/AssertionError[^:]*: (.+)/) ?? [])[1] ?? r.stderr.trim().split("\n").slice(-1)[0] ?? "";
  const line = `${r.status !== 0 && /AssertionError/.test(r.stderr) ? "BITES" : "MISSED"}: ${m.id} [gen-data --check] ${why.slice(0, 200)}`;
  console.log(line);
  report.push(line);
}
writeFileSync(join(OUT, "mutants.txt"), `${report.join("\n")}\n`);
