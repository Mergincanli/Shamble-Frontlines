// run-rows.test.mjs's walks (its world and its WALKS list), for the replay's transcript (U5, PF12): the generator
// (tools/gen-data.mjs) writes the walks PF12 replays from these, and the tests compare the replay's ends with
// run-rows' own for the same walks. Read from run-rows.test.mjs's own text, cut before its "running them" section
// (asserted), with its one read of data/commands.json replaced by the data handed in, so the generator's in-memory
// data and the tests' file give the same walks; imported from a temporary copy, and nothing of it is written in the
// repository (importing the test file itself would run its tests). The pattern is u2-harness.mjs's.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const CUT = "\n// ---- running them ";
const DATA_LINE = 'const DATA = JSON.parse(readFileSync(join(BASE, "data", "commands.json"), "utf8"));';
const HERE_LINE = "const HERE = dirname(fileURLToPath(import.meta.url));";

/** `world(data)`: run-rows' walks built on `data` (commands.json's object): { WALKS, base }. */
export const { world } = await (async () => {
  const src = readFileSync(join(HERE, "run-rows.test.mjs"), "utf8");
  const cut = src.indexOf(CUT);
  assert.ok(cut > 0, "run-rows.test.mjs has its running-them section");
  const head = src.slice(0, cut);
  const lines = head.split("\n");
  const imports = lines.filter((l) => l.startsWith("import "));
  const body = lines.filter((l) => !l.startsWith("import ")).join("\n");
  assert.equal(body.split(DATA_LINE).length - 1, 1, "run-rows' one read of commands.json");
  assert.equal(body.split(HERE_LINE).length - 1, 1, "run-rows' HERE, once");
  // Every relative import (./pwsh.mjs, ../tools/check-results.mjs) read against this folder, from the copy's place.
  const imp = imports.map((l) => l.replace(/from "(\.\.?\/[^"]+)"/, (_, rel) => `from ${JSON.stringify(pathToFileURL(resolve(HERE, rel)).href)}`));
  const fn = body.replace(HERE_LINE, `const HERE = ${JSON.stringify(HERE)};`).replace(DATA_LINE, "");
  const dir = mkdtempSync(join(tmpdir(), "npt-walks-module-"));
  try {
    const f = join(dir, "walks.mjs");
    writeFileSync(f, `${imp.join("\n")}\nexport function world(DATA) {\n${fn}\nreturn { WALKS, base };\n}\n`);
    return await import(pathToFileURL(f).href);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
})();
