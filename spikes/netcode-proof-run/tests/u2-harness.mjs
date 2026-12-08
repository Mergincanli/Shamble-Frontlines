// U2's harness (trial-sequence.test.mjs: prepare(), its stand-ins and the frozen r1.sh with its four swaps), for the
// tests that run commands inside its root. It is read from that file's own text, cut before its sequence (asserted),
// imported from a temporary copy, and nothing of it is written in the repository; importing the test file itself would
// run its tests.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

/** U2's own functions and constants. */
export const U2 = await (async () => {
  const src = readFileSync(join(HERE, "trial-sequence.test.mjs"), "utf8");
  const cut = src.indexOf("\n// ---- the sequence ----");
  assert.ok(cut > 0, "trial-sequence.test.mjs has its sequence section");
  const here = "const HERE = dirname(fileURLToPath(import.meta.url));";
  assert.equal(src.slice(0, cut).split(here).length - 1, 1, "U2's HERE, once");
  const head = src.slice(0, cut).replace(here, `const HERE = ${JSON.stringify(HERE)};`);
  const dir = mkdtempSync(join(tmpdir(), "npt-u2-harness-"));
  try {
    const f = join(dir, "harness.mjs");
    writeFileSync(f, `${head}\nexport { prepare, sh, files, ROW15, ROW15B, norm, NOW, FIXTURES };\n`);
    return await import(pathToFileURL(f).href);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
})();

/** One bash call with the root as its folder, as an SSH command runs in npt's home (U2's sh has no cwd). */
export function shIn(root, now, cmd) {
  const r = spawnSync("bash", ["-c", cmd], { cwd: root, env: { ...process.env, NPT_ROOT: root, NPT_NOW: String(now) }, encoding: "utf8" });
  return { cmd, status: r.status, stdout: r.stdout, stderr: r.stderr };
}
const rootPattern = (root) => {
  assert.match(root, /^[\w/-]+$/, "a root path with no regex character");
  return `${root}/stand-ins/r1[.]sh`;
};
/** Whether any process of the root's stand-in r1.sh lives (the real pgrep, a direct call). */
export const live = (root) => spawnSync("pgrep", ["-f", rootPattern(root)]).status === 0;
const stop = (root) => spawnSync("pkill", ["-f", rootPattern(root)]);
/** Waits for the root's detached r1.sh to end and `done()` to hold; on the bound, stops it and fails. */
export async function waitEnd(root, done, ms = 60000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (done() && !live(root)) return;
    await new Promise((r) => setTimeout(r, 50));
  }
  stop(root);
  assert.fail(`the detached r1.sh did not end within ${ms} ms`);
}
/** A fresh harness root for `fn(root, vm)`; removed only once no process of it lives. */
export async function withRoot(fn) {
  const root = mkdtempSync(join(tmpdir(), "npt-cmd-"));
  try {
    return await fn(root, U2.prepare(root));
  } finally {
    for (let i = 0; i < 200 && live(root); i++) await new Promise((r) => setTimeout(r, 50));
    if (live(root)) stop(root);
    rmSync(root, { recursive: true, force: true });
  }
}
