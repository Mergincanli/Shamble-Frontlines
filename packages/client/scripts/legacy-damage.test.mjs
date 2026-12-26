// The old game's damage table: the committed file is what the script makes from the old game's own source, and a source
// that no longer has a piece, or has it twice, stops the script.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, test } from "vitest";
import { cut, DAMAGE, damageFile, run } from "./legacy-damage.mjs";

const old = (name) => readFileSync(new URL(`../../../legacy/${name}`, import.meta.url), "utf8");
const [core, game] = [old("shamble-core.js"), old("shamble-game.js")];

test("the committed table is what the old game's own code takes, and a changed one is found", () => {
  expect(run(true)).toBe("crates/devtools/vectors/legacy-damage.txt (42 shots) is what this script makes");
  const dir = mkdtempSync(path.join(tmpdir(), "shamble-damage-"));
  try {
    const file = path.join(dir, "table.txt");
    writeFileSync(file, readFileSync(DAMAGE, "utf8").replace("shot\tsmg\t10\thead\t20.8", "shot\tsmg\t10\thead\t20.9"));
    expect(() => run(true, file)).toThrow("is not what this script makes");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the points come from the old source: another number or another curve there gives another table", () => {
  const rows = (text) => text.split("\n").filter((line) => line.startsWith("shot\tsmg\t25"));
  expect(rows(damageFile(core, game))).toEqual(["shot\tsmg\t25\thead\t12.48", "shot\tsmg\t25\tbody\t4.8", "shot\tsmg\t25\tlegs\t3.12"]);
  expect(rows(damageFile(core.replace("headMult:2.6,", "headMult:2,"), game))[0]).toBe("shot\tsmg\t25\thead\t9.6");
  expect(rows(damageFile(core, game.replace("w.damage*falloffMult(", "w.damage/falloffMult(")))[1]).toBe("shot\tsmg\t25\tbody\t13.333333333333334");
});

test("a piece the old source does not have once is no table", () => {
  expect(cut("a {b} c {b}", "a {", "}")).toBe("a {b}");
  expect(() => cut("a {b} a {b}", "a {", "}")).toThrow("does not have this once: a {");
  expect(() => cut("a b", "a", "}")).toThrow("does not end this: a");
  expect(() => damageFile(core, game.replace("\nfunction castShot(", "\nfunction castShots("))).toThrow("does not have this once: function castShot(");
});
