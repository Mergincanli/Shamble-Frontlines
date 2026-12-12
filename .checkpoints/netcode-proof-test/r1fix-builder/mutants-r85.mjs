// R1-FIX set 4 (R85): one mutant per new check, each run through the test that should catch it (and gen-data where
// named). Script mutants are copies of r1-run.ps1 with one change (asserted to apply once), run with NPT_PS1 naming the
// copy (set in the spawn's options). The 97th walk's gen-data mutant runs on a copy of the two spike folders whose
// gen-data.mjs lost the walk from its REPLAY_TABLE, against the worktree's plan (`--check --plan`). The worktree is only
// read. Usage: node mutants-r85.mjs <worktree root> <out folder (must not exist)>
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [ROOT, OUT] = process.argv.slice(2);
assert.ok(ROOT && OUT && !existsSync(OUT), "usage: node mutants-r85.mjs <worktree root> <new out folder>");
mkdirSync(OUT, { recursive: true });
const RUN = join(ROOT, "spikes", "netcode-proof-run");
const PS1 = readFileSync(join(RUN, "r1-run.ps1"), "utf8");
const PLAN = join(ROOT, ".checkpoints", "netcode-proof-test", "run-script-plan.md");
const once = (t, from, id) => { const n = t.split(from).length - 1; assert.equal(n, 1, `${id}: the anchor occurs ${n} times`); return t.replace(from, () => "\u0000"); };
const toAscii = (s) => s.replace(/[\u0080-￿]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);
const lines = [];
const testRun = (id, ps1Text, file, pattern) => {
  const f = join(OUT, `${id.replace(/[^A-Za-z0-9]+/g, "-")}.ps1`);
  writeFileSync(f, ps1Text);
  const r = spawnSync(process.execPath, ["--test", "--test-concurrency=1", "--test-name-pattern", pattern, file], { cwd: join(RUN, "tests"), encoding: "utf8", env: { ...process.env, NPT_PS1: f }, maxBuffer: 64 * 1024 * 1024 });
  writeFileSync(f.replace(/\.ps1$/, ".tap"), r.stdout + r.stderr);
  const failed = [...r.stdout.matchAll(/^not ok \d+ - (.+)$/gm)].map((x) => x[1].slice(0, 60));
  const err = r.stdout.match(/^ {2}error: (?:\|-\n {4}(.+)|'?(.+?)'?)$/m);
  lines.push(`${r.status !== 0 && failed.length ? "BITES" : "MISSED"}: ${id} [${file} /${pattern}/] failed: ${failed.join(" | ") || "none"}; reason: ${err ? (err[1] ?? err[2]).trim().slice(0, 160) : "no error line"}`);
  return f;
};
const genCheck = (id, ps1File) => {
  const g = spawnSync(process.execPath, [join(RUN, "tools", "gen-data.mjs"), "--check", "--ps1", ps1File], { cwd: RUN, encoding: "utf8" });
  const differs = g.stdout.split("\n").filter((l) => l.startsWith("DIFFERS")).map((l) => l.replace(/\S*\/([^/\s]+\.ps1)/, "$1"));
  lines.push(`${g.status !== 0 && differs.length ? "BITES" : "MISSED"}: ${id} [gen-data --check --ps1 <copy>] exit ${g.status}; ${differs.join("; ") || "no DIFFERS line"}`);
};
const R85 = "R85 \\(R1-FIX set 4\\): RS";

// 1. RS's version check: the x3-image stop dropped (another version passes row 3).
testRun("RS's version check dropped", once(PS1, "  if ([string]@($v.Lines)[0] -cne [string]$script:Run.image.version) { Stop-RunStep -Row '3' -Text ([string]$script:Run.script_texts.'x3-image'.text) }\n", "RS check").replace("\u0000", ""), "run-rows.test.mjs", R85);
// 2. LG's check in row 9's pass rule dropped (another version passes row 9).
testRun("LG's version check dropped from row 9's pass rule", once(PS1, "  $ok = $ok -and $ver.Status -eq 0 -and @($ver.Lines).Count -eq 1 -and [string]@($ver.Lines)[0] -ceq [string]$script:Run.image.version\n", "LG check").replace("\u0000", ""), "run-rows.test.mjs", R85);
// 3. x3-image's text changed in the script's run embed.
const f3 = testRun("x3-image's text changed in the run embed", once(PS1, "\"RS does not run Ubuntu 24.04 (README step 9). Delete LG, then RS.\"", "x3 text").replace("\u0000", "\"RS does not run Ubuntu 24.04. Delete LG, then RS.\""), "run-rows.test.mjs", R85);
genCheck("x3-image's text changed in the run embed", f3);
// 4a. The 97th walk dropped from the script's replay embed: preflight's PF12 replays 96.
const ls = PS1.split("\n");
const at = ls.indexOf("$ReplayJson = @'");
assert.ok(at > 0 && ls[at + 2] === "'@", "the $ReplayJson here-string");
const e = JSON.parse(ls[at + 1]);
const before = e.walks.length;
e.walks = e.walks.filter((w) => w.name !== "3: RS runs another Ubuntu");
assert.equal(e.walks.length, before - 1, "the 97th walk is in the embed once");
ls[at + 1] = toAscii(JSON.stringify(e));
const f4 = testRun("the 97th walk dropped from the script's replay embed", ls.join("\n"), "preflight.test.mjs", "PF12: every walk of the transcript");
genCheck("the 97th walk dropped from the script's replay embed", f4);
// 4b. The 97th walk dropped from gen-data's REPLAY_TABLE (a copy of the two spike folders, the worktree's plan).
const copy = join(OUT, "spikes-copy");
for (const d of ["netcode-proof-run", "netcode-proof"]) cpSync(join(ROOT, "spikes", d), join(copy, "spikes", d), { recursive: true });
const gd = join(copy, "spikes", "netcode-proof-run", "tools", "gen-data.mjs");
writeFileSync(gd, once(readFileSync(gd, "utf8"), "  [\"3: RS runs another Ubuntu\", rStop(\"texts\", \"3\", { script: \"x3-image\" })],\n", "REPLAY_TABLE").replace("\u0000", ""));
const g = spawnSync(process.execPath, [gd, "--check", "--plan", PLAN], { cwd: join(copy, "spikes", "netcode-proof-run"), encoding: "utf8" });
const why = (g.stderr.match(/AssertionError[^:]*: (.+)/) ?? [])[1] ?? g.stderr.trim().split("\n").slice(-1)[0] ?? "";
lines.push(`${g.status !== 0 && /AssertionError/.test(g.stderr) ? "BITES" : "MISSED"}: the 97th walk dropped from gen-data's REPLAY_TABLE [gen-data --check --plan <worktree plan>, on a copy] ${why.slice(0, 200)}`);
rmSync(copy, { recursive: true, force: true });
for (const l of lines) console.log(l);
writeFileSync(join(OUT, "mutants-r85.txt"), `${lines.join("\n")}\n`);
