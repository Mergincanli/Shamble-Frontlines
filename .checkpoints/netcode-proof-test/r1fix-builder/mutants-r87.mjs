// R1-FIX set 3 (R87): the two ruled mutants, each made in r1-run.ps1's run embed ($RunJson's run.fetch.config): one
// line dropped, asserted to apply once. Each copy is kept (item 8's legs B and C run on them) and is run through R1-FIX
// test 1 (run-rows, NPT_PS1 naming the copy, set in the spawn's options) and through `gen-data.mjs --check --ps1 <copy>`
// (the generated block against the data); each bites when that run fails.
// Usage: node mutants-r87.mjs <worktree root> <out folder>
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [ROOT, OUT] = process.argv.slice(2);
const RUN = join(ROOT, "spikes", "netcode-proof-run");
const PS1 = readFileSync(join(RUN, "r1-run.ps1"), "utf8");
mkdirSync(OUT, { recursive: true });
const MUTANTS = [
  ["ServerAliveInterval 15 dropped", "\"  ServerAliveInterval 15\",", "mutant-no-serveraliveinterval.ps1"],
  ["ServerAliveCountMax 4 dropped", "\"  ServerAliveCountMax 4\",", "mutant-no-serveralivecountmax.ps1"],
];
const lines = [];
for (const [id, from, file] of MUTANTS) {
  const n = PS1.split(from).length - 1;
  if (n !== 1) throw new Error(`${id}: the anchor occurs ${n} times`);
  const f = join(OUT, file);
  writeFileSync(f, PS1.replace(from, ""));
  const t = spawnSync(process.execPath, ["--test", "--test-concurrency=1", "--test-name-pattern", "R1-FIX test 1\\)", "run-rows.test.mjs"], { cwd: join(RUN, "tests"), encoding: "utf8", env: { ...process.env, NPT_PS1: f }, maxBuffer: 64 * 1024 * 1024 });
  writeFileSync(f.replace(/\.ps1$/, "-test1.tap"), t.stdout + t.stderr);
  const failed = [...t.stdout.matchAll(/^not ok \d+ - (.+)$/gm)].map((x) => x[1].slice(0, 50));
  const err = t.stdout.match(/^ {2}error: (?:\|-\n {4}(.+)|'?(.+?)'?)$/m);
  const diff = (t.stdout.match(/^ {4}- {3}'(.+)\\n' \+$/m) ?? [])[1] ?? "";
  lines.push(`${t.status !== 0 && failed.length ? "BITES" : "MISSED"}: ${id} [test 1] failed: ${failed.join(" | ") || "none"}; reason: ${err ? (err[1] ?? err[2]).trim() : "no error line"}${diff ? `; the expected line missing: '${diff}'` : ""}`);
  const g = spawnSync(process.execPath, [join(RUN, "tools", "gen-data.mjs"), "--check", "--ps1", f], { cwd: RUN, encoding: "utf8" });
  const differs = g.stdout.split("\n").filter((l) => l.startsWith("DIFFERS"));
  lines.push(`${g.status !== 0 && differs.length ? "BITES" : "MISSED"}: ${id} [gen-data --check --ps1 <copy>] exit ${g.status}; ${differs.join("; ") || "no DIFFERS line"}`);
}
for (const l of lines) console.log(l);
writeFileSync(join(OUT, "mutants-r87.txt"), `${lines.join("\n")}\n`);
