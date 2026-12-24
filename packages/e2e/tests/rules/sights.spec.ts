// The sights' cases in the browsers' own engines, Chromium's and Firefox's (change-set 4d, the aim line):
// crates/devtools/vectors/sights-cases.txt is what the simulation answers to 3,651 cases (443 among standing bodies:
// the dummy and the hit), each input and each answer by its bits. Both sides are held to it here as they are under
// Node. The simulation's: the test-only module's
// `sights_cases` in its release profile (under Node: packages/sim-worker/boundary/sights.test.mjs). And the page's
// copy of the cast, the aim and the shot: `checkCases` (packages/client/src/cast/check.ts) over cast.ts, world.ts and
// f32.ts, the text's two map files read by the page's own reader, `readMap` of app/content.ts (under Node:
// cast/cast.test.mjs). The copy's arithmetic runs in the browser's engine on a player's machine, never in Node's:
// this is where its f32 steps are shown to give the simulation's bits there.
//
// No server hands these out: this spec answers a made-up address. The copy's five files are served as TypeScript's
// own `transpileModule` leaves them under the type check's options, which only erases their types: each must give no
// diagnostic and keep exactly the imports listed here. (engine-architect's read named Node's
// `module.stripTypeScriptTypes` for this. It is an experimental API, and it needs a Node name that the specs' shared
// declarations file does not hold; tests/node/sources.spec.ts already reads code with this package.) The reader's one
// import that is no file of the five, `@shamble/sim-worker`, is answered through an import map by a module of the
// two names it takes, with the package's own values.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, type Page, test } from "@playwright/test";
import ts from "typescript";
import { readPlainFile } from "../../../sim-worker/boundary/plain-file.ts";
import { LOCAL_MAP } from "../../../sim-worker/src/local-map.ts";
import { MAX_BUNDLE_BYTES } from "../../../sim-worker/src/messages.ts";

const root = fileURLToPath(new URL("../../../..", import.meta.url));
const ORIGIN = "http://rules.invalid";
const VECTOR = "sights-cases.txt";
/**
 * How the copy's files lose their types: the options of the page's own type check (the toolchain job's type-check
 * lines: target es2023, module preserve, verbatimModuleSyntax, isolatedModules). Under them a file of erasable syntax
 * comes out as it is written, less its types.
 */
const ERASE: ts.CompilerOptions = { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.Preserve, verbatimModuleSyntax: true, isolatedModules: true };
/** The copy's files under packages/client/src, each with exactly what it imports once its types are gone. */
const COPY: Readonly<Record<string, readonly string[]>> = {
  "cast/check.ts": ["./cast.ts", "./world.ts"],
  "cast/cast.ts": ["./f32.ts", "./world.ts"],
  "cast/world.ts": [],
  "cast/f32.ts": [],
  "app/content.ts": [`import { LOCAL_MAP, MAX_BUNDLE_BYTES } from "@shamble/sim-worker";`],
};
/** The module the import map answers `@shamble/sim-worker` with: the two names the reader's file takes, the package's own values. */
const STAND_IN = `export const LOCAL_MAP = ${JSON.stringify(LOCAL_MAP)};\nexport const MAX_BUNDLE_BYTES = ${MAX_BUNDLE_BYTES};\n`;
const PAGE = `<!doctype html><title>the sights' cases</title><script type="importmap">{"imports":{"@shamble/sim-worker":"/sim-worker.js"}}</script>`;

/** A committed file's text, read only when it is a plain file in a plain folder (plain-file.ts), never through a link. */
const plain = (folder: string, name: string): string => new TextDecoder("utf-8", { fatal: true }).decode(readPlainFile(path.join(root, folder), name));

/** A file of the copy with its types erased, and nothing else: no diagnostic, and exactly the imports `COPY` lists for it. */
function erased(name: string): string {
  const at = name.indexOf("/");
  const out = ts.transpileModule(plain(`packages/client/src/${name.slice(0, at)}`, name.slice(at + 1)), { compilerOptions: ERASE, reportDiagnostics: true, fileName: name });
  expect(out.diagnostics ?? [], name).toEqual([]);
  const code = ts.createSourceFile(name, out.outputText, ts.ScriptTarget.ES2023);
  // Each `from` a statement names, in order: a file of the copy by its path, a package by its whole statement.
  const imports = code.statements.flatMap((statement): string[] => {
    if (!(ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement)) || statement.moduleSpecifier === undefined) return [];
    const from = ts.isStringLiteral(statement.moduleSpecifier) ? statement.moduleSpecifier.text : "";
    return [from.startsWith("./") ? from : statement.getText(code)];
  });
  expect(imports, name).toEqual(COPY[name]);
  expect(out.outputText, `${name} asks for a module while it runs`).not.toMatch(/\bimport\s*\(/);
  return out.outputText;
}

/** Answers the made-up address and opens its page: the test-only module, the text, the copy's files and the stand-in, and nothing else. */
async function serve(page: Page): Promise<void> {
  const copy = new Map(Object.keys(COPY).map((name) => [`src/${name}`, erased(name)]));
  await page.route(`${ORIGIN}/**`, (route) => {
    const name = new URL(route.request().url()).pathname.slice(1);
    if (name === "") return route.fulfill({ contentType: "text/html", body: PAGE });
    if (name === "devtools.js" || name === "devtools_bg.wasm") {
      const contentType = name.endsWith(".js") ? "text/javascript" : "application/wasm";
      return route.fulfill({ contentType, path: path.join(root, ".gate/rules-module/release", name) });
    }
    if (name === VECTOR) return route.fulfill({ contentType: "text/plain", body: plain("crates/devtools/vectors", VECTOR) });
    if (name === "sim-worker.js") return route.fulfill({ contentType: "text/javascript", body: STAND_IN });
    const code = copy.get(name);
    return code === undefined ? route.fulfill({ status: 404, body: "" }) : route.fulfill({ contentType: "text/javascript", body: code });
  });
  await page.goto(`${ORIGIN}/`);
}

/** What one side says of the text: as it is, and with each of two lines changed (the line, the changed line, the side's answer). */
interface Outcome {
  first: string;
  counts: number[];
  same: string;
  ray: [string, string, string];
  shot: [string, string, string];
  tookMs: number;
}

/** In the page: the text asked of the test-only module's check or of the copy's, three times. */
const asked = (page: Page, side: "module" | "copy"): Promise<Outcome> =>
  page.evaluate(async (which): Promise<Outcome> => {
    const text = await (await fetch("/sights-cases.txt")).text();
    const lines = text.split("\n");
    // Not names the type checker can follow: the module exists only once the build has made it, and the copy's
    // files are this spec's to hand out.
    const [glueAt, checkAt, readerAt] = ["/devtools.js", "/src/cast/check.ts", "/src/app/content.ts"];
    let ask: (given: string) => string;
    if (which === "module") {
      const glue = await import(glueAt);
      await glue.default({ module_or_path: "/devtools_bg.wasm" });
      ask = (given) => glue.sights_cases(given);
    } else {
      const [{ checkCases }, { readMap }] = await Promise.all([import(checkAt), import(readerAt)]);
      // The page's own reader on a map file's text, as cast.test.mjs hands it over.
      const read = (file: string): unknown => {
        const map = readMap(JSON.parse(file));
        return map.ok ? map.value : null;
      };
      ask = (given) => checkCases(given, read);
    }
    const started = performance.now();
    const same = ask(text);
    // The compare bites, as under Node: one centimetre of one named ray's answer, and one bit of one seeded shot's `t`.
    const ray = lines.find((line) => line.startsWith("ray made box-top ")) ?? "";
    const moved = ray.replace("-> hit -100 300 0", "-> hit -100 301 0");
    const shot = lines.find((line) => line.startsWith("shot scene seed-shot-0500 ")) ?? "";
    const words = shot.split(" ");
    const at = words.indexOf("->") + 8;
    words[at] = (Number.parseInt(words[at] ?? "", 16) ^ 1).toString(16).padStart(8, "0");
    const count = (kind: string): number => lines.filter((line) => line.startsWith(`${kind} `) && line.includes(" -> ")).length;
    return {
      first: lines[0] ?? "",
      counts: ["cast", "ray", "floor", "facing", "shot", "body-ray", "body-shot"].map(count),
      same,
      ray: [ray, moved, ask(text.replace(ray, moved))],
      shot: [shot, words.join(" "), ask(text.replace(shot, words.join(" ")))],
      tookMs: Math.round(performance.now() - started),
    };
  }, side);

/** Every line of the text is the side's own, and each changed line is named: the side's line, then the file's. */
function holds(side: string, outcome: Outcome): void {
  console.log(`the sights' cases, ${side}: ${JSON.stringify({ counts: outcome.counts, same: outcome.same, tookMs: outcome.tookMs })}`);
  expect(outcome.first).toBe("shamble-sights 2");
  expect(outcome.counts).toEqual([18, 1086, 5, 1024, 1075, 221, 222]);
  expect(outcome.same).toBe("");
  for (const [line, changed, said] of [outcome.ray, outcome.shot]) {
    expect(line).not.toBe("");
    expect(changed).not.toBe(line);
    expect(said).toBe(`this build gives\n  ${line}\nand the file has\n  ${changed}`);
  }
  expect(outcome.tookMs).toBeLessThan(60_000);
}

test("the sights' cases in the browser's WebAssembly: every answer is the native build's, and a changed line is named", async ({ page }) => {
  await serve(page);
  holds("the test-only module", await asked(page, "module"));
});

test("the page's copy of the cast, the aim and the shot in the browser's own engine: it gives every line of the sights' cases, and a changed line is named", async ({ page }) => {
  await serve(page);
  holds("the page's copy", await asked(page, "copy"));
});
