// The economy scene's wall, source side (engine-architect's Low 1 on the scene's first pull request): no package but the
// scene's own and these specs names the scene in its sources or its pages, so the game's code never reaches the test
// bench. A text rule, stricter than an import rule (a comment counts) and with no parser: the scene's folder and
// package, its bridge's glue, its page and its assets, by name. It reads every package's src folder and every file of
// a package's own folder (its pages and its build config), so a package added later is read too. It needs no build.
// The crate side is crates/economy-bridge/tests/no_dependents.rs.
import { lstatSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";

const packages = new URL("../../../", import.meta.url);

/** The scene's names: its folder and package, its bridge (the crate and its glue), its assets and its page. */
const NAMES = /economy[-_](?:scene|bridge|assets)|economy\.html/gi;

/** The packages the rule does not read: the scene itself, and the specs, which test it. */
const OWN = new Set(["economy-scene", "e2e"]);

/** Whether `url` names a folder. */
const isFolder = (url: URL): boolean => lstatSync(fileURLToPath(url)).isDirectory();

/** Every file under `dir`, by its path from the packages folder (`under`). */
function filesUnder(dir: URL, under: string): string[] {
  return readdirSync(dir).flatMap((name) =>
    isFolder(new URL(name, dir)) ? filesUnder(new URL(`${name}/`, dir), `${under}/${name}`) : [`${under}/${name}`],
  );
}

/** The files the rule reads: each other package's src folder and every file of its own folder (pages, build config). */
function walled(): string[] {
  const found: string[] = [];
  for (const name of readdirSync(packages)) {
    if (OWN.has(name) || !isFolder(new URL(name, packages))) continue;
    const root = new URL(`${name}/`, packages);
    const inside = readdirSync(root);
    for (const file of inside) if (!isFolder(new URL(file, root))) found.push(`${name}/${file}`);
    if (inside.includes("src")) found.push(...filesUnder(new URL("src/", root), `${name}/src`));
  }
  return found;
}

/** The scene's names that a text holds. */
const named = (text: string): string[] => text.match(NAMES) ?? [];

test("the wall reads every other package's sources, pages and build config, and none of the scene's or the specs'", () => {
  const read = walled();
  for (const name of ["client", "editor", "net", "sim-worker", "types"]) {
    expect(read.some((file) => file.startsWith(`${name}/src/`)), name).toBe(true);
  }
  expect(read.some((file) => file.startsWith("client/src/") && file.split("/").length > 3), "a file in a folder of client/src").toBe(true);
  expect(read).toEqual(expect.arrayContaining(["client/index.html", "editor/editor.html", "client/vite.config.mjs"]));
  expect(read.filter((file) => OWN.has(file.split("/")[0] ?? ""))).toEqual([]);
});

test("no other package's source or page names the economy scene", () => {
  const naming = walled().flatMap((file) => named(readFileSync(new URL(file, packages), "utf8")).map((name) => `${file}: ${name}`));
  expect(naming).toEqual([]);
});

test("the wall refuses each way of naming the scene, and not the game's own economy", () => {
  for (const text of [
    'import { STARTING } from "@shamble/economy-scene/src/view.ts";',
    'import { runHost } from "../../economy-scene/src/bridge-host.ts";',
    'new Worker(new URL("./pkg/economy_bridge.js", import.meta.url));',
    '<a href="economy.html">the scene</a>',
    "// the scene's files are in economy-assets/",
    'fetch("/Economy-Scene/")',
  ]) {
    expect(named(text), text).not.toEqual([]);
  }
  for (const text of ["the economy's rules", "loop_rules/economy.rs", "const economyView = 1;"]) {
    expect(named(text), text).toEqual([]);
  }
});
