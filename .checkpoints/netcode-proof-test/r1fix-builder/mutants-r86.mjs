// R1-FIX set 2 (R86): one README mutant per new word block, each run through the README tests on a copy. The spike's two
// folders (spikes/netcode-proof-run and the frozen spikes/netcode-proof, which the coverage test reads) are copied
// into a fresh folder, the copy's README.md gets one change (asserted to apply once), and tests/coverage.test.mjs runs
// there; a mutant bites when that run fails. The worktree is only read.
// Usage: node mutants-r86.mjs <worktree root> <out folder (must not exist)>
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [ROOT, OUT] = process.argv.slice(2);
assert.ok(ROOT && OUT && !existsSync(OUT), "usage: node mutants-r86.mjs <worktree root> <new out folder>");
mkdirSync(OUT, { recursive: true });
const README = readFileSync(join(ROOT, "spikes", "netcode-proof-run", "README.md"), "utf8");
const BULLET = "- **First, preflight again.** Run step 3's command once more (about 1 minute). Go on only if its last line starts with\n  'Preflight passed'; this time you need not send its file. If it ends any other way, create no machine, and do what\n  step 4 says for that last line.\n";
const UBUNTU_END = "  pick 24.04, for LG and again for RS, before each Create.\n";
const MUTANTS = [
  ["R86's bullet: a word changed", [["this time you need not send its file", "this time you send its file"]]],
  ["R86's bullet: gone", [[BULLET, ""]]],
  ["R86's bullet: moved after R84's Ubuntu bullet", [[BULLET, ""], [UBUNTU_END, `${UBUNTU_END}${BULLET}`]]],
  ["step 9's title: back to about 8 minutes", [["### Step 9. Create LG, then RS (about 9 minutes)", "### Step 9. Create LG, then RS (about 8 minutes)"]]],
  ["the run day's start heading: back to about 17 minutes", [["## The run day: when you start (about 18 minutes)", "## The run day: when you start (about 17 minutes)"]]],
  ["the intro: back to about 17 minutes when you start", [["about 18 minutes when you start", "about 17 minutes when you start"]]],
  ["the intro: back to About 28 minutes of yours in all.", [["About 29 minutes of yours in all.", "About 28 minutes of yours in all."]]],
  ["step 9's map line: without ruling R86", [[", `ruling R84`, `ruling R86`", ", `ruling R84`"]]],
];
const lines = [];
for (const [id, edits] of MUTANTS) {
  const at = join(OUT, id.replace(/[^A-Za-z0-9]+/g, "-"));
  for (const d of ["netcode-proof-run", "netcode-proof"]) cpSync(join(ROOT, "spikes", d), join(at, "spikes", d), { recursive: true });
  let md = README;
  for (const [from, to] of edits) {
    assert.equal(md.split(from).length - 1, 1, `${id}: the anchor occurs once: ${from.slice(0, 50)}`);
    md = md.replace(from, () => to);
  }
  writeFileSync(join(at, "spikes", "netcode-proof-run", "README.md"), md);
  const r = spawnSync(process.execPath, ["--test", "--test-concurrency=1", "coverage.test.mjs"], { cwd: join(at, "spikes", "netcode-proof-run", "tests"), encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  writeFileSync(`${at}.tap`, r.stdout + r.stderr);
  const failed = [...r.stdout.matchAll(/^not ok \d+ - (.+)$/gm)].map((x) => x[1].slice(0, 70));
  const line = `${r.status !== 0 && failed.length ? "BITES" : "MISSED"}: ${id}; failed: ${failed.join(" | ") || "none"}`;
  console.log(line);
  lines.push(line);
  rmSync(at, { recursive: true, force: true });
}
writeFileSync(join(OUT, "mutants-r86.txt"), `${lines.join("\n")}\n`);
process.exit(lines.every((l) => l.startsWith("BITES")) ? 0 : 1);
